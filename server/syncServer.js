// Cadence sync server: static dist + WebSocket rooms.
// Room state is in-memory (Render free tier, zero cost): a room lives while
// people are in it and for 2 hours after the last person leaves.
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const PORT = process.env.PORT || 5176;
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon' };

const rooms = new Map(); // code -> {state, version, facilitatorId, clients:Set, expires}
function getRoom(code) {
  if (!rooms.has(code)) rooms.set(code, { state: null, version: 0, facilitatorId: null, clients: new Set(), expires: 0 });
  return rooms.get(code);
}
setInterval(() => { const now = Date.now(); for (const [k, r] of rooms) if (!r.clients.size && r.expires && r.expires < now) rooms.delete(k); }, 60000);

const server = createServer((req, res) => {
  if (req.url === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok', service: 'Cadence Sync', rooms: rooms.size }));
  }
  const file = path.join(DIST_DIR, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  if (fs.existsSync(file) && fs.statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    return res.end(fs.readFileSync(file));
  }
  const index = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(index)) { res.writeHead(200, { 'Content-Type': MIME['.html'] }); return res.end(fs.readFileSync(index)); }
  res.writeHead(404); res.end('not found');
});

const wss = new WebSocketServer({ server, path: '/ws' });
// Privacy: during Reflect, other people's notes never leave the server.
// Body, author and votes are withheld per-recipient until reveal.
function transformFor(state, clientId) {
  if (!state || state.phase !== 'reflect' || !Array.isArray(state.notes)) return state;
  const copy = JSON.parse(JSON.stringify(state));
  copy.notes = copy.notes.map(n => (n.authorId === clientId || n.authorId === 'me') ? n : {
    ...n, body: 'Private note', text: 'Private note', author: 'Private', authorId: 'private',
    votes: 0, myVotes: 0, baseVotes: 0, votesBy: {}, masked: true,
  });
  return copy;
}
// A client that adopted masked notes must not overwrite the real ones.
function mergeMasked(prev, next) {
  if (!prev || !next || !Array.isArray(prev.notes) || !Array.isArray(next.notes)) return next;
  const real = new Map(prev.notes.map(n => [n.id, n]));
  next.notes = next.notes.map(n => (n.masked && real.has(n.id)) ? real.get(n.id) : n);
  return next;
}
function broadcast(room, msg, except) {
  for (const c of room.clients) {
    if (c === except || c.readyState !== 1) continue;
    const out = msg.state ? { ...msg, state: transformFor(msg.state, c.meta.id) } : msg;
    c.send(JSON.stringify(out));
  }
}
function presence(room) {
  return [...room.clients].map(c => ({ id: c.meta.id, name: c.meta.name, role: c.meta.role }));
}

wss.on('connection', (ws) => {
  ws.meta = null;
  ws.on('message', (raw) => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'join') {
      const code = String(msg.room || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
      if (!code || !msg.clientId) return ws.send(JSON.stringify({ type: 'error', error: 'room_and_client_required' }));
      const room = getRoom(code);
      const wantsFacilitator = String(msg.role||'').toLowerCase().includes('facil');
      const isFacilitator = wantsFacilitator && (!room.facilitatorId || room.facilitatorId === msg.clientId);
      if (isFacilitator) room.facilitatorId = msg.clientId;
      ws.meta = { id: msg.clientId, name: String(msg.name || 'Guest').slice(0, 40), role: isFacilitator ? 'facilitator' : 'participant', room: code };
      room.clients.add(ws); room.expires = 0;
      ws.send(JSON.stringify({ type: 'joined', room: code, role: ws.meta.role, state: transformFor(room.state, msg.clientId), version: room.version, presence: presence(room) }));
      broadcast(room, { type: 'presence', presence: presence(room) }, ws);
      return;
    }
    if (!ws.meta) return;
    const room = getRoom(ws.meta.room);
    if (msg.type === 'state') {
      // Phase/reveal/lock changes are facilitator-only, enforced here.
      const prevPhase = room.state?.phase, nextPhase = msg.state?.phase;
      if (prevPhase && nextPhase && prevPhase !== nextPhase && ws.meta.role !== 'facilitator') {
        return ws.send(JSON.stringify({ type: 'error', error: 'facilitator_only_phase', state: transformFor(room.state, ws.meta.id), version: room.version }));
      }
      room.state = mergeMasked(room.state, msg.state); room.version += 1;
      broadcast(room, { type: 'state', state: room.state, version: room.version, from: ws.meta.id }, ws);
      ws.send(JSON.stringify({ type: 'ack', version: room.version }));
    }
    if (msg.type === 'cursor') broadcast(room, { type: 'cursor', id: ws.meta.id, name: ws.meta.name, x: msg.x, y: msg.y }, ws);
  });
  ws.on('close', () => {
    if (!ws.meta) return;
    const room = getRoom(ws.meta.room);
    room.clients.delete(ws);
    if (!room.clients.size) room.expires = Date.now() + 2 * 3600 * 1000;
    broadcast(room, { type: 'presence', presence: presence(room) });
  });
});

server.listen(PORT, '0.0.0.0', () => console.log('Cadence sync on', PORT));
