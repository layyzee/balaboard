// Two-client protocol test: facilitator + name-only guest, private
// silent-brainstorm masking, reveal, vote limit, facilitator-only phase.
import { test, before, after } from 'node:test';
import assert from 'node:assert';
import { spawn } from 'child_process';
import WebSocket from 'ws';

const PORT = 5199;
let server;
before(async () => {
  server = spawn('node', ['server/syncServer.js'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`http://localhost:${PORT}/api/health`); if (r.ok) return; } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('server did not start');
});
after(() => server?.kill());

function client() {
  const ws = new WebSocket(`ws://localhost:${PORT}/ws`);
  const queue = []; const waiters = [];
  ws.on('message', raw => {
    const msg = JSON.parse(raw);
    const i = waiters.findIndex(w => w.pred(msg));
    if (i >= 0) waiters.splice(i, 1)[0].resolve(msg); else queue.push(msg);
  });
  return {
    ws,
    open: () => new Promise(r => ws.on('open', r)),
    send: m => ws.send(JSON.stringify(m)),
    waitFor: (pred, ms = 4000) => new Promise((resolve, reject) => {
      const i = queue.findIndex(pred);
      if (i >= 0) return resolve(queue.splice(i, 1)[0]);
      const w = { pred, resolve }; waiters.push(w);
      setTimeout(() => reject(new Error('timeout waiting for message')), ms);
    }),
  };
}
const op = (kind, payload) => ({ type: 'op', op: { id: Math.random().toString(36).slice(2), kind, payload } });

test('full retro journey, two clients', async () => {
  const res = await fetch(`http://localhost:${PORT}/api/rooms`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Sprint 24 retro', template: 'went-well', sections: [{ id: 's1', title: 'Went well', x: 0, y: 0, w: 430, h: 540 }], prevActions: [{ text: 'Old action', owner: 'A', done: false }] }),
  });
  assert.equal(res.status, 201);
  const { code, facilitatorToken } = await res.json();
  assert.match(code, /^CAD-[A-Z0-9]{8}$/);
  assert.ok(facilitatorToken.length >= 32);

  const bad = await fetch(`http://localhost:${PORT}/api/rooms/CAD-NOPE1234`);
  assert.equal(bad.status, 404);

  const facil = client(), guest = client();
  await Promise.all([facil.open(), guest.open()]);
  facil.send({ type: 'join', room: code, clientId: 'facil-1', name: 'Balaji', facilitatorToken });
  const fj = await facil.waitFor(m => m.type === 'joined');
  assert.equal(fj.role, 'facilitator');
  assert.equal(fj.state.notes.length, 0, 'real retro starts empty');
  assert.equal(fj.state.prevActions.length, 1);

  guest.send({ type: 'join', room: code, clientId: 'guest-1', name: 'Priya' });
  const gj = await guest.waitFor(m => m.type === 'joined');
  assert.equal(gj.role, 'participant');

  // Guest cannot change phase.
  guest.send(op('phase.set', { phase: 'silent' }));
  const gate = await guest.waitFor(m => m.type === 'opError');
  assert.match(gate.error, /facilitator/);

  // Facilitator opens silent brainstorm; timer is set server-side.
  facil.send(op('phase.set', { phase: 'silent' }));
  const sync1 = await guest.waitFor(m => m.type === 'sync' && m.state.phase === 'silent');
  assert.ok(sync1.state.timer.endsAt > Date.now(), 'silent timer running');

  // Guest writes a private sticky; facilitator must receive it masked.
  guest.send(op('note.create', { id: 'n1', text: 'SECRET thought', x: 40, y: 80, color: 'pink' }));
  const masked = await facil.waitFor(m => m.type === 'op' && m.op.kind === 'note.create');
  assert.equal(masked.op.payload.note.masked, true);
  assert.ok(!JSON.stringify(masked).includes('SECRET'), 'private text never leaves server');

  // Reveal: full state sync exposes the note.
  facil.send(op('phase.set', { phase: 'group' }));
  const sync2 = await guest.waitFor(m => m.type === 'sync' && m.state.phase === 'group');
  assert.equal(sync2.state.notes[0].text, 'SECRET thought');

  // Move + theme + vote limit.
  guest.send(op('note.move', { id: 'n1', x: 200, y: 220 }));
  await facil.waitFor(m => m.type === 'op' && m.op.kind === 'note.move');
  facil.send(op('phase.set', { phase: 'vote' }));
  await guest.waitFor(m => m.type === 'sync' && m.state.phase === 'vote');
  for (let i = 0; i < 5; i++) { guest.send(op('vote.cast', { id: 'n1', delta: 1 })); await guest.waitFor(m => m.type === 'ack' || m.type === 'op'); }
  guest.send(op('vote.cast', { id: 'n1', delta: 1 }));
  const limit = await guest.waitFor(m => m.type === 'opError');
  assert.match(limit.error, /Vote limit/);

  // Actions + Star + finish.
  facil.send(op('phase.set', { phase: 'actions' }));
  await guest.waitFor(m => m.type === 'sync' && m.state.phase === 'actions');
  guest.send(op('action.create', { text: 'Review SLA', owner: 'Priya', due: '2027-01-05' }));
  await facil.waitFor(m => m.type === 'op' && m.op.kind === 'action.create');
  facil.send(op('finish', {}));
  const fin = await guest.waitFor(m => m.type === 'sync' && m.state.finished);
  assert.equal(fin.state.actions.length, 1);
  assert.equal(fin.state.notes[0].voteCount, 5);

  facil.ws.close(); guest.ws.close();
});
