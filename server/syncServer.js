// Cadence sync server: static dist + operation-based WebSocket rooms.
// Rooms live in memory on Render free tier (₹0) and expire 2h after the
// last person leaves. No database is configured (no DATABASE_URL on the
// service), so nothing here pretends to be durable: clients cache their
// board + past retros in localStorage and export Markdown for records.
// Facilitator rights come from an unguessable token issued at room
// creation; guests join name-only with the room code/link.
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const ROOT_INDEX = path.resolve(__dirname, '../index.html');
const PORT = process.env.PORT || 5176;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const PHASES = ['previous', 'icebreaker', 'silent', 'group', 'vote', 'discuss', 'actions', 'star', 'summary'];
const MAX_NOTES = 500, MAX_SECTIONS = 40, MAX_IMAGES = 6, MAX_IMAGE_CHARS = 480000, VOTE_LIMIT = 5;

const rooms = new Map(); // code -> room
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const rand = (n) => crypto.randomBytes(n).toString('hex');
function roomCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let c = ''; const bytes = crypto.randomBytes(8);
  for (const b of bytes) c += alphabet[b % alphabet.length];
  return 'CAD-' + c;
}
const str = (v, max) => String(v ?? '').slice(0, max);
const num = (v, lo, hi, dflt) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt; };

function emptyState(title, template, sections, prevActions) {
  return {
    title: str(title || 'Team retrospective', 80), template: str(template || 'went-well', 40),
    phase: 'previous', timer: { endsAt: 0, pausedRemaining: 0, label: '' },
    icebreaker: { prompt: 'One word for this sprint?', answers: [] },
    prevActions: (Array.isArray(prevActions) ? prevActions : []).slice(0, 30).map(a => ({
      id: str(a.id, 40) || rand(6), text: str(a.text, 300), owner: str(a.owner, 60), due: str(a.due, 20), done: !!a.done,
    })).filter(a => a.text),
    sections: (Array.isArray(sections) ? sections : []).slice(0, MAX_SECTIONS).map(s => ({
      id: str(s.id, 40) || rand(6), title: str(s.title, 60) || 'Section',
      x: num(s.x, -4000, 8000, 0), y: num(s.y, -4000, 8000, 0),
      w: num(s.w, 220, 1600, 420), h: num(s.h, 200, 1600, 520),
    })),
    notes: [], clusters: [], images: [], actions: [],
    discuss: { safety: 0, whys: ['', '', '', '', ''], fishbone: { People: [], Process: [], Tools: [], Environment: [] }, rootCause: '' },
    star: { nominations: [], votesBy: {}, revealed: false },
    settings: { anonVote: true, sound: true, carryForward: true },
    finished: false,
  };
}

// Privacy transforms: during silent brainstorm other people's stickies are
// masked placeholders (position/colour only). Anonymous votes expose only
// totals + the recipient's own count.
function transformNote(n, state, clientId) {
  const voteCount = Object.values(n.votesBy || {}).reduce((a, b) => a + b, 0);
  const myVotes = (n.votesBy || {})[clientId] || 0;
  if (state.phase === 'silent' && n.authorId !== clientId) {
    return { id: n.id, text: '', x: n.x, y: n.y, color: n.color, author: '', authorId: 'private', masked: true, voteCount: 0, myVotes: 0, clusterId: null };
  }
  const out = { ...n, voteCount, myVotes };
  if (state.settings?.anonVote) delete out.votesBy;
  return out;
}
function transformState(state, clientId) {
  if (!state) return null;
  const copy = JSON.parse(JSON.stringify(state));
  copy.notes = copy.notes.map(n => transformNote(n, state, clientId));
  if (copy.settings?.anonVote) {
    const counts = {};
    for (const v of Object.values(copy.star.votesBy || {})) counts[v] = (counts[v] || 0) + 1;
    copy.star.voteCounts = counts;
    copy.star.myVote = (copy.star.votesBy || {})[clientId] || null;
    delete copy.star.votesBy;
  } else {
    copy.star.voteCounts = {};
    for (const v of Object.values(copy.star.votesBy || {})) copy.star.voteCounts[v] = (copy.star.voteCounts[v] || 0) + 1;
    copy.star.myVote = (copy.star.votesBy || {})[clientId] || null;
  }
  return copy;
}

function presence(room) {
  return [...room.clients].map(c => ({ id: c.meta.id, name: c.meta.name, role: c.meta.role }));
}
function send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function broadcast(room, make, except) {
  for (const c of room.clients) { if (c !== except) send(c, make(c)); }
}
setInterval(() => {
  const now = Date.now();
  for (const [k, r] of rooms) if (!r.clients.size && r.expires && r.expires < now) rooms.delete(k);
}, 60000);

// Simple per-IP rate limit for room creation / existence checks.
const hits = new Map();
function rateLimited(ip, limit, windowMs) {
  const now = Date.now(); const arr = (hits.get(ip) || []).filter(t => now - t < windowMs);
  arr.push(now); hits.set(ip, arr);
  return arr.length > limit;
}

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const json = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (url.pathname === '/api/health') return json(200, { status: 'ok', service: 'Cadence Sync', rooms: rooms.size, version: 3 });
  if (url.pathname === '/api/rooms' && req.method === 'POST') {
    if (rateLimited(req.socket.remoteAddress || '?', 20, 60000)) return json(429, { error: 'Too many rooms created. Wait a minute and try again.' });
    let body = ''; req.on('data', d => { body += d; if (body.length > 200000) req.destroy(); });
    req.on('end', () => {
      let data; try { data = JSON.parse(body || '{}'); } catch { return json(400, { error: 'Bad request.' }); }
      let code = roomCode(); while (rooms.has(code)) code = roomCode();
      const facilitatorToken = rand(24);
      const room = {
        code, facilitatorHash: sha(facilitatorToken), clients: new Set(), seq: 0, expires: 0,
        state: emptyState(data.title, data.template, data.sections, data.prevActions),
      };
      rooms.set(code, room);
      json(201, { code, facilitatorToken });
    });
    return;
  }
  const roomCheck = url.pathname.match(/^\/api\/rooms\/([A-Za-z0-9-]+)$/);
  if (roomCheck && req.method === 'GET') {
    if (rateLimited(req.socket.remoteAddress || '?', 60, 60000)) return json(429, { error: 'Too many checks. Wait a minute.' });
    const code = roomCheck[1].toUpperCase();
    return rooms.has(code) ? json(200, { exists: true, code }) : json(404, { exists: false, error: 'No retro found with that code. It may have expired (rooms close 2 hours after everyone leaves) or the code is mistyped.' });
  }
  if (url.pathname.startsWith('/api/')) return json(404, { error: 'Not found.' });
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const file = path.join(DIST_DIR, rel);
  if (!file.startsWith(DIST_DIR)) { res.writeHead(403); return res.end('forbidden'); }
  if (fs.existsSync(file) && fs.statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    return res.end(fs.readFileSync(file));
  }
  const index = fs.existsSync(path.join(DIST_DIR, 'index.html')) ? path.join(DIST_DIR, 'index.html') : ROOT_INDEX;
  if (fs.existsSync(index)) { res.writeHead(200, { 'Content-Type': MIME['.html'] }); return res.end(fs.readFileSync(index)); }
  res.writeHead(404); res.end('not found');
});

// --- Operation application. Returns {error} or {op} (sanitised op to relay).
function applyOp(room, meta, rawOp) {
  const s = room.state;
  const kind = str(rawOp?.kind, 40); const p = rawOp?.payload || {};
  const facil = meta.role === 'facilitator';
  const needFacil = () => facil ? null : { error: 'Only the facilitator can do that.' };
  const noteById = (id) => s.notes.find(n => n.id === id);
  const ownOrFacil = (n) => facil || n.authorId === meta.id;

  switch (kind) {
    case 'phase.set': {
      const e = needFacil(); if (e) return e;
      if (!PHASES.includes(p.phase)) return { error: 'Unknown phase.' };
      s.phase = p.phase;
      if (p.phase === 'silent' && !s.timer.endsAt) s.timer = { endsAt: Date.now() + 15 * 60000, pausedRemaining: 0, label: 'Silent brainstorm' };
      if (p.phase === 'discuss') s.timer = { endsAt: Date.now() + 10 * 60000, pausedRemaining: 0, label: 'Discuss' };
      return { op: { kind, payload: { phase: s.phase, timer: s.timer } }, resync: true };
    }
    case 'timer.set': {
      const e = needFacil(); if (e) return e;
      const mins = num(p.minutes, 1, 60, 15);
      s.timer = { endsAt: Date.now() + mins * 60000, pausedRemaining: 0, label: str(p.label, 40) };
      return { op: { kind, payload: { timer: s.timer } } };
    }
    case 'timer.pause': {
      const e = needFacil(); if (e) return e;
      if (s.timer.endsAt) s.timer = { endsAt: 0, pausedRemaining: Math.max(0, s.timer.endsAt - Date.now()), label: s.timer.label };
      return { op: { kind: 'timer.set', payload: { timer: s.timer } } };
    }
    case 'timer.resume': {
      const e = needFacil(); if (e) return e;
      if (s.timer.pausedRemaining) s.timer = { endsAt: Date.now() + s.timer.pausedRemaining, pausedRemaining: 0, label: s.timer.label };
      return { op: { kind: 'timer.set', payload: { timer: s.timer } } };
    }
    case 'timer.extend': {
      const e = needFacil(); if (e) return e;
      const add = num(p.minutes, 1, 30, 1) * 60000;
      if (s.timer.endsAt) s.timer.endsAt += add;
      else if (s.timer.pausedRemaining) s.timer.pausedRemaining += add;
      else s.timer = { endsAt: Date.now() + add, pausedRemaining: 0, label: s.timer.label || '' };
      return { op: { kind: 'timer.set', payload: { timer: s.timer } } };
    }
    case 'title.set': {
      const e = needFacil(); if (e) return e;
      s.title = str(p.title, 80) || s.title;
      return { op: { kind, payload: { title: s.title } } };
    }
    case 'settings.set': {
      const e = needFacil(); if (e) return e;
      s.settings = { anonVote: !!p.anonVote, sound: !!p.sound, carryForward: !!p.carryForward };
      return { op: { kind, payload: { settings: s.settings } }, resync: true };
    }
    case 'icebreaker.prompt': {
      const e = needFacil(); if (e) return e;
      s.icebreaker.prompt = str(p.prompt, 160) || s.icebreaker.prompt;
      return { op: { kind, payload: { prompt: s.icebreaker.prompt } } };
    }
    case 'icebreaker.answer': {
      const text = str(p.text, 200).trim(); if (!text) return { error: 'Write an answer first.' };
      const existing = s.icebreaker.answers.find(a => a.authorId === meta.id);
      if (existing) { existing.text = text; existing.author = meta.name; }
      else s.icebreaker.answers.push({ id: rand(6), authorId: meta.id, author: meta.name, text });
      return { op: { kind, payload: { answers: s.icebreaker.answers } } };
    }
    case 'prevAction.toggle': {
      const a = s.prevActions.find(x => x.id === p.id); if (!a) return { error: 'Action not found.' };
      a.done = !!p.done;
      return { op: { kind, payload: { id: a.id, done: a.done } } };
    }
    case 'prevAction.add': {
      const text = str(p.text, 300).trim(); if (!text) return { error: 'Write the action first.' };
      const a = { id: str(p.id, 40) || rand(6), text, owner: str(p.owner, 60), due: str(p.due, 20), done: false };
      s.prevActions.push(a);
      return { op: { kind, payload: { action: a } } };
    }
    case 'note.create': {
      if (s.notes.length >= MAX_NOTES) return { error: 'Board is full (500 stickies).' };
      const text = str(p.text, 500).trim(); if (!text) return { error: 'Write something on the sticky first.' };
      const n = {
        id: str(p.id, 40) || rand(8), text, x: num(p.x, -4000, 8000, 40), y: num(p.y, -4000, 8000, 40),
        color: ['yellow', 'green', 'pink', 'blue', 'orange'].includes(p.color) ? p.color : 'yellow',
        authorId: meta.id, author: meta.name, clusterId: null, votesBy: {},
      };
      if (noteById(n.id)) return { error: 'Duplicate sticky.' };
      s.notes.push(n);
      return { op: { kind, payload: { note: n } }, noteOp: n };
    }
    case 'note.update': {
      const n = noteById(p.id); if (!n) return { error: 'Sticky not found.' };
      if (!ownOrFacil(n)) return { error: 'You can only edit your own stickies.' };
      if (p.text !== undefined) { const t = str(p.text, 500).trim(); if (!t) return { error: 'Sticky cannot be empty.' }; n.text = t; }
      if (p.color !== undefined && ['yellow', 'green', 'pink', 'blue', 'orange'].includes(p.color)) n.color = p.color;
      if (p.clusterId !== undefined) n.clusterId = p.clusterId && s.clusters.some(c => c.id === p.clusterId) ? p.clusterId : null;
      return { op: { kind, payload: { note: n } }, noteOp: n };
    }
    case 'note.move': {
      const n = noteById(p.id); if (!n) return { error: 'Sticky not found.' };
      if (s.phase === 'silent' && !ownOrFacil(n)) return { error: 'Private stickies cannot be moved by others.' };
      n.x = num(p.x, -4000, 8000, n.x); n.y = num(p.y, -4000, 8000, n.y);
      if (p.clusterId !== undefined) n.clusterId = p.clusterId && s.clusters.some(c => c.id === p.clusterId) ? p.clusterId : null;
      return { op: { kind, payload: { id: n.id, x: n.x, y: n.y, clusterId: n.clusterId } } };
    }
    case 'note.delete': {
      const n = noteById(p.id); if (!n) return { error: 'Sticky not found.' };
      if (!ownOrFacil(n)) return { error: 'You can only delete your own stickies.' };
      s.notes = s.notes.filter(x => x.id !== n.id);
      return { op: { kind, payload: { id: n.id } } };
    }
    case 'note.merge': {
      const e = needFacil(); if (e) return e;
      const a = noteById(p.intoId), b = noteById(p.fromId);
      if (!a || !b || a === b) return { error: 'Pick two different stickies to merge.' };
      a.text = (a.text + ' · ' + b.text).slice(0, 500);
      for (const [k, v] of Object.entries(b.votesBy || {})) a.votesBy[k] = (a.votesBy[k] || 0) + v;
      s.notes = s.notes.filter(x => x.id !== b.id);
      return { op: { kind, payload: { note: a, removedId: b.id } }, noteOp: a };
    }
    case 'section.create': {
      if (s.sections.length >= MAX_SECTIONS) return { error: 'Too many sections.' };
      const sec = { id: str(p.id, 40) || rand(8), title: str(p.title, 60) || 'New section', x: num(p.x, -4000, 8000, 40), y: num(p.y, -4000, 8000, 40), w: num(p.w, 220, 1600, 420), h: num(p.h, 200, 1600, 520) };
      s.sections.push(sec);
      return { op: { kind, payload: { section: sec } } };
    }
    case 'section.update': {
      const sec = s.sections.find(x => x.id === p.id); if (!sec) return { error: 'Section not found.' };
      if (p.title !== undefined) sec.title = str(p.title, 60) || sec.title;
      if (p.x !== undefined) sec.x = num(p.x, -4000, 8000, sec.x);
      if (p.y !== undefined) sec.y = num(p.y, -4000, 8000, sec.y);
      if (p.w !== undefined) sec.w = num(p.w, 220, 1600, sec.w);
      if (p.h !== undefined) sec.h = num(p.h, 200, 1600, sec.h);
      return { op: { kind, payload: { section: sec } } };
    }
    case 'section.delete': {
      const e = needFacil(); if (e) return e;
      s.sections = s.sections.filter(x => x.id !== p.id);
      return { op: { kind, payload: { id: p.id } } };
    }
    case 'cluster.create': {
      const c = { id: str(p.id, 40) || rand(8), title: str(p.title, 80) || 'Theme', x: num(p.x, -4000, 8000, 40), y: num(p.y, -4000, 8000, 40) };
      s.clusters.push(c);
      return { op: { kind, payload: { cluster: c } } };
    }
    case 'cluster.update': {
      const c = s.clusters.find(x => x.id === p.id); if (!c) return { error: 'Theme not found.' };
      if (p.title !== undefined) c.title = str(p.title, 80) || c.title;
      if (p.x !== undefined) c.x = num(p.x, -4000, 8000, c.x);
      if (p.y !== undefined) c.y = num(p.y, -4000, 8000, c.y);
      return { op: { kind, payload: { cluster: c } } };
    }
    case 'cluster.delete': {
      s.clusters = s.clusters.filter(x => x.id !== p.id);
      for (const n of s.notes) if (n.clusterId === p.id) n.clusterId = null;
      return { op: { kind, payload: { id: p.id } }, resync: true };
    }
    case 'image.create': {
      if (s.images.length >= MAX_IMAGES) return { error: 'Image limit reached (6 per board, free tier).' };
      const dataUrl = String(p.dataUrl || '');
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl)) return { error: 'Only PNG/JPG/WebP screenshots.' };
      if (dataUrl.length > MAX_IMAGE_CHARS) return { error: 'Screenshot too large after compression. Crop it smaller.' };
      const img = { id: str(p.id, 40) || rand(8), dataUrl, x: num(p.x, -4000, 8000, 40), y: num(p.y, -4000, 8000, 40), w: num(p.w, 160, 900, 420), author: meta.name };
      s.images.push(img);
      return { op: { kind, payload: { image: img } } };
    }
    case 'image.move': {
      const img = s.images.find(x => x.id === p.id); if (!img) return { error: 'Image not found.' };
      img.x = num(p.x, -4000, 8000, img.x); img.y = num(p.y, -4000, 8000, img.y);
      if (p.w !== undefined) img.w = num(p.w, 160, 900, img.w);
      return { op: { kind, payload: { id: img.id, x: img.x, y: img.y, w: img.w } } };
    }
    case 'image.delete': {
      s.images = s.images.filter(x => x.id !== p.id);
      return { op: { kind, payload: { id: p.id } } };
    }
    case 'vote.cast': {
      if (s.phase !== 'vote') return { error: 'Voting is not open.' };
      const n = noteById(p.id); if (!n) return { error: 'Sticky not found.' };
      const mine = s.notes.reduce((sum, x) => sum + ((x.votesBy || {})[meta.id] || 0), 0);
      const delta = p.delta === -1 ? -1 : 1;
      const cur = (n.votesBy || {})[meta.id] || 0;
      if (delta === 1 && mine >= VOTE_LIMIT) return { error: `Vote limit reached (${VOTE_LIMIT}). Remove a vote first.` };
      if (delta === -1 && cur <= 0) return { error: 'No vote to remove there.' };
      n.votesBy = n.votesBy || {}; n.votesBy[meta.id] = cur + delta;
      if (n.votesBy[meta.id] <= 0) delete n.votesBy[meta.id];
      return { op: { kind, payload: { id: n.id } }, noteOp: n };
    }
    case 'discuss.set': {
      if (p.safety !== undefined) s.discuss.safety = num(p.safety, 0, 5, 0);
      if (Array.isArray(p.whys)) s.discuss.whys = p.whys.slice(0, 5).map(w => str(w, 300));
      if (p.fishbone && typeof p.fishbone === 'object') {
        for (const k of ['People', 'Process', 'Tools', 'Environment']) {
          if (Array.isArray(p.fishbone[k])) s.discuss.fishbone[k] = p.fishbone[k].slice(0, 12).map(v => str(v, 200)).filter(Boolean);
        }
      }
      if (p.rootCause !== undefined) s.discuss.rootCause = str(p.rootCause, 400);
      return { op: { kind, payload: { discuss: s.discuss } } };
    }
    case 'action.create': {
      const text = str(p.text, 300).trim(); if (!text) return { error: 'Write the action first.' };
      const a = { id: str(p.id, 40) || rand(6), text, owner: str(p.owner, 60), due: str(p.due, 20), status: 'open', theme: str(p.theme, 120) };
      s.actions.push(a);
      return { op: { kind, payload: { action: a } } };
    }
    case 'action.update': {
      const a = s.actions.find(x => x.id === p.id); if (!a) return { error: 'Action not found.' };
      if (p.text !== undefined) a.text = str(p.text, 300) || a.text;
      if (p.owner !== undefined) a.owner = str(p.owner, 60);
      if (p.due !== undefined) a.due = str(p.due, 20);
      if (p.status !== undefined && ['open', 'done'].includes(p.status)) a.status = p.status;
      return { op: { kind, payload: { action: a } } };
    }
    case 'action.delete': {
      s.actions = s.actions.filter(x => x.id !== p.id);
      return { op: { kind, payload: { id: p.id } } };
    }
    case 'star.nominate': {
      const name = str(p.name, 60).trim(); if (!name) return { error: 'Who are you nominating?' };
      const nom = { id: str(p.id, 40) || rand(6), name, reason: str(p.reason, 240), by: meta.name };
      s.star.nominations.push(nom);
      return { op: { kind, payload: { nomination: nom } } };
    }
    case 'star.vote': {
      if (!s.star.nominations.some(n => n.id === p.id)) return { error: 'Nomination not found.' };
      s.star.votesBy[meta.id] = p.id;
      return { op: { kind, payload: {} }, resync: true };
    }
    case 'star.reveal': {
      const e = needFacil(); if (e) return e;
      s.star.revealed = true;
      return { op: { kind, payload: {} }, resync: true };
    }
    case 'finish': {
      const e = needFacil(); if (e) return e;
      s.finished = true; s.phase = 'summary';
      return { op: { kind, payload: {} }, resync: true };
    }
    default: return { error: 'Unknown action.' };
  }
}

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1024 * 1024 });
wss.on('connection', (ws, req) => {
  ws.meta = null; ws.opTimes = [];
  ws.on('message', (raw) => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'join') {
      const code = str(msg.room, 24).toUpperCase();
      const room = rooms.get(code);
      if (!room) return send(ws, { type: 'joinError', error: 'No retro found with that code. It may have expired (rooms close 2 hours after everyone leaves) or the code is mistyped.' });
      const clientId = str(msg.clientId, 60); if (!clientId) return send(ws, { type: 'joinError', error: 'Missing client id. Reload and try again.' });
      const isFacil = !!msg.facilitatorToken && sha(msg.facilitatorToken) === room.facilitatorHash;
      ws.meta = { id: clientId, name: str(msg.name, 40).trim() || 'Guest', role: isFacil ? 'facilitator' : 'participant', room: code };
      room.clients.add(ws); room.expires = 0;
      send(ws, { type: 'joined', room: code, role: ws.meta.role, seq: room.seq, state: transformState(room.state, clientId), presence: presence(room) });
      broadcast(room, () => ({ type: 'presence', presence: presence(room) }), ws);
      return;
    }
    if (!ws.meta) return;
    const room = rooms.get(ws.meta.room); if (!room) return send(ws, { type: 'joinError', error: 'This retro has expired.' });
    if (msg.type === 'resync') {
      send(ws, { type: 'sync', seq: room.seq, state: transformState(room.state, ws.meta.id), presence: presence(room) });
      return;
    }
    if (msg.type === 'cursor') {
      broadcast(room, () => ({ type: 'cursor', id: ws.meta.id, name: ws.meta.name, role: ws.meta.role, x: num(msg.x, -4000, 8000, 0), y: num(msg.y, -4000, 8000, 0) }), ws);
      return;
    }
    if (msg.type === 'op') {
      const now = Date.now();
      ws.opTimes = ws.opTimes.filter(t => now - t < 10000);
      if (ws.opTimes.length > 240) return send(ws, { type: 'opError', opId: msg.op?.id, error: 'Too fast — slow down a moment.' });
      ws.opTimes.push(now);
      const result = applyOp(room, ws.meta, msg.op || {});
      if (result.error) return send(ws, { type: 'opError', opId: msg.op?.id, error: result.error });
      room.seq += 1;
      send(ws, { type: 'ack', opId: msg.op?.id, seq: room.seq });
      if (result.resync) {
        broadcast(room, (c) => ({ type: 'sync', seq: room.seq, state: transformState(room.state, c.meta.id), presence: presence(room) }));
      } else {
        broadcast(room, (c) => {
          let op = result.op;
          if (result.noteOp) {
            op = { kind: op.kind, payload: { ...op.payload, note: transformNote(result.noteOp, room.state, c.meta.id) } };
            if (op.kind === 'vote.cast') op = { kind: op.kind, payload: { id: result.noteOp.id, note: transformNote(result.noteOp, room.state, c.meta.id) } };
          }
          return { type: 'op', seq: room.seq, op, from: ws.meta.id };
        }, ws);
        // Sender also needs canonical note (vote totals / merged text).
        if (result.noteOp) send(ws, { type: 'op', seq: room.seq, op: { kind: result.op.kind, payload: { ...result.op.payload, note: transformNote(result.noteOp, room.state, ws.meta.id) } }, from: ws.meta.id });
      }
    }
  });
  ws.on('close', () => {
    if (!ws.meta) return;
    const room = rooms.get(ws.meta.room); if (!room) return;
    room.clients.delete(ws);
    if (!room.clients.size) room.expires = Date.now() + 2 * 3600 * 1000;
    broadcast(room, () => ({ type: 'presence', presence: presence(room) }));
  });
});

server.listen(PORT, '0.0.0.0', () => console.log('Cadence sync on', PORT));
