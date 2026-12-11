export interface RemotePlayerState {
  id: string;
  name: string;
  roomId: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  mode: 'desk' | 'walk' | 'drive';
  carName: string | null;
  isDancing: boolean;
  isSwimming: boolean;
  isSleeping: boolean;
  speaking: boolean;
  voiceEnabled: boolean;
  skinColor: string;
  hoodieColor: string;
  hairColor: string;
}

export interface MultiplayerChatMessage {
  id: string;
  senderId: string;
  name: string;
  text: string;
  ts: number;
}

export interface MultiplayerLobbyInfo {
  lanIps: string[];
  port: number;
  defaultRoom: string;
  rooms: Array<{ roomId: string; players: number; names: string[] }>;
}

export interface MultiplayerCallbacks {
  onStatusChange: (connected: boolean, roomId: string | null, selfId: string | null) => void;
  onPlayersChange: (players: RemotePlayerState[]) => void;
  onChatMessage: (msg: MultiplayerChatMessage) => void;
  onVoiceStateChange: (voiceOn: boolean, micMuted: boolean, speakingSelf: boolean, error: string | null) => void;
}

interface PeerVoiceSlot {
  pc: RTCPeerConnection;
  audioEl: HTMLAudioElement;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export class HussMultiplayerClient {
  private ws: WebSocket | null = null;
  private selfId: string | null = null;
  private roomId: string | null = null;
  private connected = false;
  private players = new Map<string, RemotePlayerState>();
  private peers = new Map<string, PeerVoiceSlot>();
  private callbacks: MultiplayerCallbacks;

  private localStream: MediaStream | null = null;
  private voiceEnabled = false;
  private micMuted = false;
  private speakerMuted = false;
  private speakingSelf = false;
  private voiceError: string | null = null;

  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private vadTimer: number | null = null;
  private vadBins: Uint8Array<ArrayBuffer> | null = null;

  private lastJoinPayload: Record<string, unknown> | null = null;
  private reconnectTimer: number | null = null;
  private manualDisconnect = false;

  constructor(callbacks: MultiplayerCallbacks) {
    this.callbacks = callbacks;
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public getRoomId(): string | null {
    return this.roomId;
  }

  public getSelfId(): string | null {
    return this.selfId;
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  public isMicMuted(): boolean {
    return this.micMuted;
  }

  public isSpeakingSelf(): boolean {
    return this.speakingSelf;
  }

  public async fetchLobbyInfo(): Promise<MultiplayerLobbyInfo | null> {
    try {
      const res = await fetch('/api/multiplayer/info');
      if (!res.ok) return null;
      return (await res.json()) as MultiplayerLobbyInfo;
    } catch {
      return null;
    }
  }

  public joinRoom(params: {
    roomId: string;
    name: string;
    x: number;
    y: number;
    z: number;
    yaw: number;
    mode: 'desk' | 'walk' | 'drive';
    carName: string | null;
    skinColor: string;
    hoodieColor: string;
    hairColor: string;
  }): void {
    this.manualDisconnect = false;
    this.clearReconnect();
    const cleanRoom = params.roomId.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'HUSS-WIFI';
    this.roomId = cleanRoom;
    this.lastJoinPayload = {
      type: 'room:join',
      roomId: cleanRoom,
      name: params.name || 'HussPlayer',
      x: params.x,
      y: params.y,
      z: params.z,
      yaw: params.yaw,
      mode: params.mode,
      carName: params.carName,
      voiceEnabled: this.voiceEnabled,
      skinColor: params.skinColor,
      hoodieColor: params.hoodieColor,
      hairColor: params.hairColor,
    };

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.cleanupAllPeers();
      this.players.clear();
      this.emitPlayers();
      this.ws.send(JSON.stringify(this.lastJoinPayload));
      return;
    }

    this.connectSocket();
  }

  public leaveRoom(): void {
    this.manualDisconnect = true;
    this.clearReconnect();
    this.stopVoiceChat();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify({ type: 'room:leave' }));
      } catch {
        // ignore
      }
      this.ws.close();
    }
    this.ws = null;
    this.connected = false;
    this.roomId = null;
    this.selfId = null;
    this.cleanupAllPeers();
    this.players.clear();
    this.emitPlayers();
    this.callbacks.onStatusChange(false, null, null);
  }

  public sendPlayerUpdate(update: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    mode: 'desk' | 'walk' | 'drive';
    carName: string | null;
    isDancing: boolean;
    isSwimming: boolean;
    isSleeping: boolean;
  }): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomId) return;
    this.ws.send(
      JSON.stringify({
        type: 'player:update',
        ...update,
        speaking: this.speakingSelf && !this.micMuted && this.voiceEnabled,
        voiceEnabled: this.voiceEnabled,
      })
    );
  }

  public sendChat(text: string): void {
    const clean = text.trim().slice(0, 120);
    if (!clean || !this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomId) return;
    this.ws.send(JSON.stringify({ type: 'player:chat', text: clean }));
  }

  public async enableVoiceChat(): Promise<boolean> {
    if (this.voiceEnabled && this.localStream) return true;
    this.voiceError = null;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.voiceError = 'Microphone voice chat requires a supported browser & HTTPS/localhost.';
      this.emitVoiceState();
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      this.localStream = stream;
      this.voiceEnabled = true;
      this.micMuted = false;
      this.startVadMonitor(stream);

      // Attach local audio track to existing peers & renegotiate
      for (const peerId of this.players.keys()) {
        await this.ensurePeerConnection(peerId, true);
      }

      this.emitVoiceState();
      return true;
    } catch {
      this.voiceError = 'Microphone permission denied — allow mic access to talk with friends.';
      this.voiceEnabled = false;
      this.emitVoiceState();
      return false;
    }
  }

  public stopVoiceChat(): void {
    if (this.vadTimer !== null) {
      window.clearInterval(this.vadTimer);
      this.vadTimer = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    this.analyser = null;
    this.vadBins = null;

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        track.stop();
      }
      this.localStream = null;
    }
    this.voiceEnabled = false;
    this.micMuted = false;
    this.speakingSelf = false;
    this.cleanupAllPeers();
    this.emitVoiceState();
  }

  public toggleMicMute(): boolean {
    if (!this.localStream) return false;
    this.micMuted = !this.micMuted;
    for (const track of this.localStream.getAudioTracks()) {
      track.enabled = !this.micMuted;
    }
    if (this.micMuted) {
      this.speakingSelf = false;
    }
    this.emitVoiceState();
    return this.micMuted;
  }

  public setSpeakerMuted(muted: boolean): void {
    this.speakerMuted = muted;
    for (const slot of this.peers.values()) {
      slot.audioEl.muted = muted;
    }
  }

  public dispose(): void {
    this.leaveRoom();
  }

  private connectSocket(): void {
    if (typeof window === 'undefined') return;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/multiplayer`;

    try {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.onopen = () => {
        this.connected = true;
        if (this.lastJoinPayload) {
          ws.send(JSON.stringify(this.lastJoinPayload));
        }
        this.callbacks.onStatusChange(true, this.roomId, this.selfId);
      };

      ws.onmessage = (ev) => {
        this.handleMessage(ev.data);
      };

      ws.onclose = () => {
        this.connected = false;
        this.ws = null;
        this.cleanupAllPeers();
        this.callbacks.onStatusChange(false, this.roomId, this.selfId);
        if (!this.manualDisconnect && this.lastJoinPayload) {
          this.reconnectTimer = window.setTimeout(() => {
            this.connectSocket();
          }, 2200);
        }
      };

      ws.onerror = () => {
        // handled by onclose
      };
    } catch {
      this.connected = false;
      this.callbacks.onStatusChange(false, this.roomId, this.selfId);
    }
  }

  private clearReconnect(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private handleMessage(raw: unknown): void {
    if (typeof raw !== 'string') return;
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return;
    }

    const type = msg.type;
    if (type === 'welcome' && typeof msg.id === 'string') {
      this.selfId = msg.id;
      this.callbacks.onStatusChange(this.connected, this.roomId, this.selfId);
      return;
    }

    if (type === 'room:state') {
      this.selfId = typeof msg.selfId === 'string' ? msg.selfId : this.selfId;
      this.roomId = typeof msg.roomId === 'string' ? msg.roomId : this.roomId;
      this.players.clear();
      const list = Array.isArray(msg.players) ? (msg.players as RemotePlayerState[]) : [];
      for (const p of list) {
        if (p && p.id && p.id !== this.selfId) {
          this.players.set(p.id, p);
          if (this.voiceEnabled || p.voiceEnabled) {
            void this.ensurePeerConnection(p.id, this.shouldOfferTo(p.id));
          }
        }
      }
      this.emitPlayers();
      this.callbacks.onStatusChange(true, this.roomId, this.selfId);
      return;
    }

    if (type === 'player:joined') {
      const p = msg.player as RemotePlayerState | undefined;
      if (!p || !p.id || p.id === this.selfId) return;
      this.players.set(p.id, p);
      this.emitPlayers();
      if (this.voiceEnabled || p.voiceEnabled) {
        void this.ensurePeerConnection(p.id, this.shouldOfferTo(p.id));
      }
      return;
    }

    if (type === 'player:left' && typeof msg.id === 'string') {
      this.players.delete(msg.id);
      this.cleanupPeer(msg.id);
      this.emitPlayers();
      return;
    }

    if (type === 'player:update' && typeof msg.id === 'string') {
      const cur = this.players.get(msg.id);
      if (!cur) return;
      cur.x = typeof msg.x === 'number' ? msg.x : cur.x;
      cur.y = typeof msg.y === 'number' ? msg.y : cur.y;
      cur.z = typeof msg.z === 'number' ? msg.z : cur.z;
      cur.yaw = typeof msg.yaw === 'number' ? msg.yaw : cur.yaw;
      cur.mode = msg.mode === 'drive' ? 'drive' : msg.mode === 'desk' ? 'desk' : 'walk';
      cur.carName = typeof msg.carName === 'string' ? msg.carName : null;
      cur.isDancing = Boolean(msg.isDancing);
      cur.isSwimming = Boolean(msg.isSwimming);
      cur.isSleeping = Boolean(msg.isSleeping);
      cur.speaking = Boolean(msg.speaking);
      const prevVoice = cur.voiceEnabled;
      cur.voiceEnabled = Boolean(msg.voiceEnabled);
      if (!prevVoice && cur.voiceEnabled && !this.peers.has(cur.id)) {
        void this.ensurePeerConnection(cur.id, this.shouldOfferTo(cur.id));
      }
      this.emitPlayers();
      return;
    }

    if (type === 'player:chat' && typeof msg.text === 'string') {
      this.callbacks.onChatMessage({
        id: `${msg.id ?? 'x'}_${msg.ts ?? Date.now()}`,
        senderId: String(msg.id ?? ''),
        name: String(msg.name ?? 'Player'),
        text: msg.text,
        ts: typeof msg.ts === 'number' ? msg.ts : Date.now(),
      });
      return;
    }

    if (type === 'rtc:signal' && typeof msg.fromId === 'string' && msg.signal && typeof msg.signal === 'object') {
      void this.handleRtcSignal(msg.fromId, msg.signal as Record<string, unknown>);
    }
  }

  private shouldOfferTo(peerId: string): boolean {
    if (!this.selfId) return false;
    return this.selfId < peerId;
  }

  private async ensurePeerConnection(peerId: string, createOffer: boolean): Promise<RTCPeerConnection> {
    let slot = this.peers.get(peerId);
    if (!slot) {
      const pc = new RTCPeerConnection(RTC_CONFIG);
      const audioEl = document.createElement('audio');
      audioEl.autoplay = true;
      audioEl.setAttribute('playsinline', 'true');
      audioEl.muted = this.speakerMuted;
      audioEl.volume = 1.0;

      pc.ontrack = (ev) => {
        if (ev.streams && ev.streams[0]) {
          audioEl.srcObject = ev.streams[0];
          audioEl.play().catch(() => {});
        }
      };

      pc.onicecandidate = (ev) => {
        if (ev.candidate && this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(
            JSON.stringify({
              type: 'rtc:signal',
              targetId: peerId,
              signal: { candidate: ev.candidate.toJSON() },
            })
          );
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          this.cleanupPeer(peerId);
        }
      };

      slot = { pc, audioEl };
      this.peers.set(peerId, slot);
    }

    // Add local mic tracks if voice is active and not yet attached
    if (this.localStream) {
      const existingSenders = slot.pc.getSenders();
      for (const track of this.localStream.getAudioTracks()) {
        if (!existingSenders.some((s) => s.track === track)) {
          slot.pc.addTrack(track, this.localStream);
        }
      }
    }

    if (createOffer && slot.pc.signalingState === 'stable') {
      try {
        const offer = await slot.pc.createOffer({ offerToReceiveAudio: true });
        await slot.pc.setLocalDescription(offer);
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(
            JSON.stringify({
              type: 'rtc:signal',
              targetId: peerId,
              signal: { sdp: slot.pc.localDescription },
            })
          );
        }
      } catch {
        // ignore transient negotiation errors
      }
    }

    return slot.pc;
  }

  private async handleRtcSignal(fromId: string, signal: Record<string, unknown>): Promise<void> {
    const pc = await this.ensurePeerConnection(fromId, false);
    try {
      if (signal.sdp && typeof signal.sdp === 'object') {
        const desc = signal.sdp as RTCSessionDescriptionInit;
        if (desc.type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(desc));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(
              JSON.stringify({
                type: 'rtc:signal',
                targetId: fromId,
                signal: { sdp: pc.localDescription },
              })
            );
          }
        } else if (desc.type === 'answer') {
          if (pc.signalingState === 'have-local-offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(desc));
          }
        }
      } else if (signal.candidate && typeof signal.candidate === 'object') {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate as RTCIceCandidateInit));
      }
    } catch {
      // ignore stale ICE/SDP errors
    }
  }

  private cleanupPeer(peerId: string): void {
    const slot = this.peers.get(peerId);
    if (!slot) return;
    try {
      slot.pc.close();
    } catch {
      // ignore
    }
    slot.audioEl.srcObject = null;
    this.peers.delete(peerId);
  }

  private cleanupAllPeers(): void {
    for (const id of Array.from(this.peers.keys())) {
      this.cleanupPeer(id);
    }
  }

  private startVadMonitor(stream: MediaStream): void {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      this.audioCtx = ctx;
      this.analyser = analyser;
      this.vadBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

      this.vadTimer = window.setInterval(() => {
        if (!this.analyser || !this.vadBins || this.micMuted || !this.voiceEnabled) {
          if (this.speakingSelf) {
            this.speakingSelf = false;
            this.emitVoiceState();
          }
          return;
        }
        this.analyser.getByteFrequencyData(this.vadBins);
        let sum = 0;
        for (let i = 0; i < this.vadBins.length; i++) sum += this.vadBins[i];
        const avg = sum / this.vadBins.length;
        const nextSpeaking = avg > 16;
        if (nextSpeaking !== this.speakingSelf) {
          this.speakingSelf = nextSpeaking;
          this.emitVoiceState();
        }
      }, 150);
    } catch {
      // ignore if AudioContext fails
    }
  }

  private emitPlayers(): void {
    this.callbacks.onPlayersChange(Array.from(this.players.values()));
  }

  private emitVoiceState(): void {
    this.callbacks.onVoiceStateChange(this.voiceEnabled, this.micMuted, this.speakingSelf, this.voiceError);
  }
}
