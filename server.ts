import http from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface PlayerState {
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
  lastUpdated: number;
}

interface ClientSession {
  ws: WebSocket;
  player: PlayerState | null;
  msgCount: number;
  msgWindowStart: number;
}

const rooms = new Map<string, Map<string, ClientSession>>();

function sanitizeRoomId(raw: unknown): string {
  if (typeof raw !== 'string') return 'HUSS-WIFI';
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
  return cleaned || 'HUSS-WIFI';
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'HussPlayer';
  const cleaned = raw.trim().replace(/[^\w\s.-]/g, '').slice(0, 18);
  return cleaned || 'HussPlayer';
}

function sanitizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw : fallback;
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function getLocalLanIps(): string[] {
  const ips: string[] = [];
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    if (!list) continue;
    for (const info of list) {
      if (info.family === 'IPv4' && !info.internal) {
        ips.push(info.address);
      }
    }
  }
  return ips;
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(roomId: string, payload: Record<string, unknown>, excludeId?: string): void {
  const room = rooms.get(roomId);
  if (!room) return;
  const serialized = JSON.stringify(payload);
  for (const [id, session] of room.entries()) {
    if (excludeId && id === excludeId) continue;
    if (session.ws.readyState === WebSocket.OPEN) {
      session.ws.send(serialized);
    }
  }
}

function removeFromCurrentRoom(session: ClientSession): void {
  if (!session.player) return;
  const { id, roomId } = session.player;
  const room = rooms.get(roomId);
  if (room) {
    room.delete(id);
    if (room.size === 0) {
      rooms.delete(roomId);
    } else {
      broadcastRoom(roomId, { type: 'player:left', id });
    }
  }
  session.player = null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Same-WiFi & Active Rooms Discovery API
  app.get('/api/multiplayer/info', (_req, res) => {
    const activeRooms = Array.from(rooms.entries()).map(([roomId, members]) => ({
      roomId,
      players: members.size,
      names: Array.from(members.values())
        .map((m) => m.player?.name)
        .filter((n): n is string => Boolean(n))
        .slice(0, 6),
    }));
    res.json({
      lanIps: getLocalLanIps(),
      port: PORT,
      defaultRoom: 'HUSS-WIFI',
      rooms: activeRooms,
    });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 64 * 1024,
  });

  server.on('upgrade', (request, socket, head) => {
    const urlPath = (request.url ?? '').split('?')[0];
    if (urlPath === '/ws/multiplayer') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  let nextClientSeq = 1;

  wss.on('connection', (ws: WebSocket) => {
    const clientId = `p_${Date.now().toString(36)}_${nextClientSeq++}`;
    const session: ClientSession = {
      ws,
      player: null,
      msgCount: 0,
      msgWindowStart: Date.now(),
    };

    sendJson(ws, { type: 'welcome', id: clientId });

    ws.on('message', (rawBuf) => {
      const now = Date.now();
      if (now - session.msgWindowStart > 1000) {
        session.msgWindowStart = now;
        session.msgCount = 0;
      }
      session.msgCount += 1;
      if (session.msgCount > 60) {
        return; // basic flood protection
      }

      let msg: Record<string, unknown>;
      try {
        const parsed = JSON.parse(rawBuf.toString());
        if (!parsed || typeof parsed !== 'object') return;
        msg = parsed as Record<string, unknown>;
      } catch {
        return;
      }

      const type = msg.type;
      if (type === 'room:join') {
        removeFromCurrentRoom(session);
        const roomId = sanitizeRoomId(msg.roomId);
        let room = rooms.get(roomId);
        if (!room) {
          room = new Map<string, ClientSession>();
          rooms.set(roomId, room);
        }
        if (room.size >= 16) {
          sendJson(ws, { type: 'error', message: 'Room is full (max 16 players).' });
          return;
        }

        const player: PlayerState = {
          id: clientId,
          name: sanitizeName(msg.name),
          roomId,
          x: clampNum(msg.x, -125, 125, 0),
          y: clampNum(msg.y, -2, 30, 0),
          z: clampNum(msg.z, -125, 90, 0),
          yaw: clampNum(msg.yaw, -100, 100, 0),
          mode: msg.mode === 'drive' ? 'drive' : msg.mode === 'desk' ? 'desk' : 'walk',
          carName: typeof msg.carName === 'string' ? msg.carName.slice(0, 32) : null,
          isDancing: Boolean(msg.isDancing),
          isSwimming: Boolean(msg.isSwimming),
          isSleeping: Boolean(msg.isSleeping),
          speaking: false,
          voiceEnabled: Boolean(msg.voiceEnabled),
          skinColor: sanitizeHexColor(msg.skinColor, '#e0ac69'),
          hoodieColor: sanitizeHexColor(msg.hoodieColor, '#0f172a'),
          hairColor: sanitizeHexColor(msg.hairColor, '#1f2937'),
          lastUpdated: now,
        };

        session.player = player;
        room.set(clientId, session);

        const existingPlayers = Array.from(room.values())
          .map((s) => s.player)
          .filter((p): p is PlayerState => Boolean(p && p.id !== clientId));

        sendJson(ws, {
          type: 'room:state',
          roomId,
          selfId: clientId,
          players: existingPlayers,
        });

        broadcastRoom(roomId, { type: 'player:joined', player }, clientId);
        return;
      }

      if (!session.player) return;
      const roomId = session.player.roomId;

      if (type === 'player:update') {
        const p = session.player;
        p.x = clampNum(msg.x, -125, 125, p.x);
        p.y = clampNum(msg.y, -2, 30, p.y);
        p.z = clampNum(msg.z, -125, 90, p.z);
        p.yaw = clampNum(msg.yaw, -100, 100, p.yaw);
        p.mode = msg.mode === 'drive' ? 'drive' : msg.mode === 'desk' ? 'desk' : 'walk';
        p.carName = typeof msg.carName === 'string' ? msg.carName.slice(0, 32) : null;
        p.isDancing = Boolean(msg.isDancing);
        p.isSwimming = Boolean(msg.isSwimming);
        p.isSleeping = Boolean(msg.isSleeping);
        p.speaking = Boolean(msg.speaking);
        p.voiceEnabled = Boolean(msg.voiceEnabled);
        p.lastUpdated = now;

        broadcastRoom(
          roomId,
          {
            type: 'player:update',
            id: p.id,
            x: p.x,
            y: p.y,
            z: p.z,
            yaw: p.yaw,
            mode: p.mode,
            carName: p.carName,
            isDancing: p.isDancing,
            isSwimming: p.isSwimming,
            isSleeping: p.isSleeping,
            speaking: p.speaking,
            voiceEnabled: p.voiceEnabled,
          },
          p.id
        );
        return;
      }

      if (type === 'player:chat') {
        const text = typeof msg.text === 'string' ? msg.text.trim().slice(0, 120) : '';
        if (!text) return;
        broadcastRoom(roomId, {
          type: 'player:chat',
          id: session.player.id,
          name: session.player.name,
          text,
          ts: now,
        });
        return;
      }

      if (type === 'rtc:signal') {
        const targetId = typeof msg.targetId === 'string' ? msg.targetId : '';
        const room = rooms.get(roomId);
        const target = room?.get(targetId);
        if (!target || !msg.signal || typeof msg.signal !== 'object') return;
        sendJson(target.ws, {
          type: 'rtc:signal',
          fromId: session.player.id,
          signal: msg.signal,
        });
        return;
      }

      if (type === 'room:leave') {
        removeFromCurrentRoom(session);
      }
    });

    ws.on('close', () => {
      removeFromCurrentRoom(session);
    });

    ws.on('error', () => {
      removeFromCurrentRoom(session);
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`HUSS TOWN server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HUSS TOWN server:', err);
  process.exit(1);
});
