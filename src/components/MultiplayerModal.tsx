import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Headphones,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Send,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import {
  MultiplayerChatMessage,
  MultiplayerLobbyInfo,
  RemotePlayerState,
} from '../game/multiplayerClient';

interface MultiplayerModalProps {
  connected: boolean;
  roomId: string | null;
  playerName: string;
  remotePlayers: RemotePlayerState[];
  chatMessages: MultiplayerChatMessage[];
  voiceEnabled: boolean;
  micMuted: boolean;
  speakerMuted: boolean;
  speakingSelf: boolean;
  voiceError: string | null;
  lobbyInfo: MultiplayerLobbyInfo | null;
  onRefreshLobby: () => void;
  onJoinRoom: (roomId: string) => void;
  onLeaveRoom: () => void;
  onEnableVoice: () => void;
  onStopVoice: () => void;
  onToggleMicMute: () => void;
  onToggleSpeakerMute: () => void;
  onSendChat: (text: string) => void;
  onClose: () => void;
}

export function MultiplayerModal({
  connected,
  roomId,
  playerName,
  remotePlayers,
  chatMessages,
  voiceEnabled,
  micMuted,
  speakerMuted,
  speakingSelf,
  voiceError,
  lobbyInfo,
  onRefreshLobby,
  onJoinRoom,
  onLeaveRoom,
  onEnableVoice,
  onStopVoice,
  onToggleMicMute,
  onToggleSpeakerMute,
  onSendChat,
  onClose,
}: MultiplayerModalProps) {
  const [roomInput, setRoomInput] = useState(roomId || 'HUSS-WIFI');
  const [chatText, setChatText] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    onRefreshLobby();
  }, [onRefreshLobby]);

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const lanUrls = (lobbyInfo?.lanIps ?? []).map((ip) => `http://${ip}:${lobbyInfo?.port ?? 3000}`);

  const copyText = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedUrl(text);
    window.setTimeout(() => setCopiedUrl(null), 1800);
  };

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    onJoinRoom(roomInput.trim() || 'HUSS-WIFI');
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendChat(chatText);
    setChatText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5">
      <div className="w-full max-w-2xl max-h-[88dvh] rounded-2xl bg-[#0d121f] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#111827]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white leading-tight">
                WiFi Multiplayer &amp; Voice Chat
              </h2>
              <p className="text-[11px] text-slate-400">
                Join the same WiFi lobby to roam HUSS TOWN together &amp; talk live on mic
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Multiplayer"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Connection & Room Controls */}
          <div className="rounded-xl bg-slate-900/95 border border-white/10 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Radio
                  className={`w-4 h-4 ${connected && roomId ? 'text-emerald-400' : 'text-slate-500'}`}
                />
                <span className="text-xs font-extrabold text-white">
                  {connected && roomId
                    ? `Connected · Room ${roomId} (${remotePlayers.length + 1} players)`
                    : 'Not in a Multiplayer Room'}
                </span>
              </div>
              {connected && roomId && (
                <button
                  type="button"
                  onClick={onLeaveRoom}
                  className="px-2.5 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-[11px] font-extrabold cursor-pointer"
                >
                  Leave Room
                </button>
              )}
            </div>

            <form onSubmit={handleJoinSubmit} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                maxLength={16}
                placeholder="Room code (e.g. HUSS-WIFI)"
                className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-mono-num font-bold text-white uppercase focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                {connected && roomId === roomInput.trim().toUpperCase() ? 'Rejoin Room' : 'Join Room'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoomInput('HUSS-WIFI');
                  onJoinRoom('HUSS-WIFI');
                }}
                className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                Same-WiFi Auto Lobby
              </button>
            </form>

            {/* Same-WiFi Invite Links */}
            <div className="rounded-xl bg-slate-950/90 border border-white/10 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-300">
                  Invite Friends on the Same WiFi (open this link &amp; join room {roomId || 'HUSS-WIFI'}):
                </span>
                <button
                  type="button"
                  onClick={onRefreshLobby}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Refresh
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[currentUrl, ...lanUrls.filter((u) => u !== currentUrl)].slice(0, 3).map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => copyText(url)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-[11px] font-mono-num text-sky-300 cursor-pointer"
                  >
                    <span>{url}</span>
                    {copiedUrl === url ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-slate-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Active WiFi Rooms List */}
            {lobbyInfo && lobbyInfo.rooms.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-400">Active Rooms Right Now:</div>
                <div className="flex flex-wrap gap-1.5">
                  {lobbyInfo.rooms.map((r) => (
                    <button
                      key={r.roomId}
                      type="button"
                      onClick={() => {
                        setRoomInput(r.roomId);
                        onJoinRoom(r.roomId);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-bold text-emerald-200 cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>{r.roomId}</span>
                      <span className="font-mono-num text-[10px] text-emerald-300">
                        ({r.players})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Live Voice Chat Panel */}
          <div className="rounded-xl bg-slate-900/95 border border-sky-400/30 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-sky-400" />
                <div>
                  <div className="text-xs font-extrabold text-white">
                    Live Voice Over Chat (WebRTC Mic)
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {voiceEnabled
                      ? micMuted
                        ? 'Mic muted — tap Unmute Mic to speak'
                        : speakingSelf
                          ? 'LIVE: Your voice is transmitting!'
                          : 'Voice chat active — speak into your mic!'
                      : 'Turn on Voice Chat to talk directly with friends in this room'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {!voiceEnabled ? (
                  <button
                    type="button"
                    disabled={!connected || !roomId}
                    onClick={onEnableVoice}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                      connected && roomId
                        ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Turn On Voice Chat
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onToggleMicMute}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                        micMuted
                          ? 'bg-rose-600 text-white'
                          : speakingSelf
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      {micMuted ? 'Unmute' : 'Mic Live'}
                    </button>
                    <button
                      type="button"
                      onClick={onToggleSpeakerMute}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      {speakerMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-sky-400" />}
                      {speakerMuted ? 'Muted' : 'Audio'}
                    </button>
                    <button
                      type="button"
                      onClick={onStopVoice}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-bold cursor-pointer"
                    >
                      Leave Voice
                    </button>
                  </>
                )}
              </div>
            </div>

            {voiceError && (
              <div className="px-3 py-2 rounded-lg bg-rose-950/90 border border-rose-500/50 text-[11px] font-semibold text-rose-200">
                {voiceError}
              </div>
            )}
          </div>

          {/* Connected Players + Room Chat */}
          {connected && roomId && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Players in Room */}
              <div className="rounded-xl bg-slate-900/95 border border-white/10 p-3 space-y-2">
                <div className="text-xs font-extrabold text-white">
                  Players in {roomId} ({remotePlayers.length + 1})
                </div>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {/* Self */}
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-400/15 border border-amber-400/40">
                    <span className="text-xs font-extrabold text-amber-200 truncate">
                      {playerName} (You)
                    </span>
                    <span className="text-[10px] font-bold text-emerald-300">
                      {voiceEnabled ? (micMuted ? 'Mic Muted' : speakingSelf ? 'Speaking' : 'Voice Ready') : 'Online'}
                    </span>
                  </div>
                  {remotePlayers.length === 0 ? (
                    <div className="text-[11px] text-slate-400 px-1 py-2">
                      Waiting for friends on the same WiFi to join room <span className="text-amber-300 font-bold">{roomId}</span>...
                    </div>
                  ) : (
                    remotePlayers.map((p) => (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border ${
                          p.speaking
                            ? 'bg-emerald-500/20 border-emerald-400'
                            : 'bg-slate-950 border-white/10'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{p.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {p.mode === 'drive' && p.carName
                              ? `Driving ${p.carName}`
                              : p.isSwimming
                                ? 'Swimming'
                                : p.isDancing
                                  ? 'Dancing'
                                  : 'Walking'}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-extrabold ${
                            p.speaking
                              ? 'text-emerald-300'
                              : p.voiceEnabled
                                ? 'text-sky-300'
                                : 'text-slate-500'
                          }`}
                        >
                          {p.speaking ? 'SPEAKING' : p.voiceEnabled ? 'MIC ON' : 'ONLINE'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Room Chat */}
              <div className="rounded-xl bg-slate-900/95 border border-white/10 p-3 flex flex-col justify-between gap-2">
                <div className="text-xs font-extrabold text-white">Room Text Chat</div>
                <div className="flex-1 min-h-[110px] max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {chatMessages.length === 0 ? (
                    <div className="text-[11px] text-slate-500">
                      Messages also show as speech bubbles above players in HUSS TOWN!
                    </div>
                  ) : (
                    chatMessages.map((m) => (
                      <div key={m.id} className="text-[11px] leading-snug">
                        <span className="font-extrabold text-amber-300">{m.name}: </span>
                        <span className="text-slate-200">{m.text}</span>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleChatSubmit} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    maxLength={120}
                    placeholder="Say something to room..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    aria-label="Send Room Chat"
                    className="p-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
