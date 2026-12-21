// Knightfall Chess — game server: serves the website, matches players, checks moves,
// runs the clocks and keeps Elo ratings + a leaderboard. Run with: npm install && npm start
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { Chess } = require('chess.js');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'players.json');
const TCS = { '1+0': [1, 0], '2+1': [2, 1], '3+0': [3, 0], '3+2': [3, 2], '5+0': [5, 0], '10+0': [10, 0], '15+10': [15, 10], '30+0': [30, 0] };
const RECONNECT_MS = 30000;
// Power Week: limited-time event. Change the end with the POWER_EVENT_END environment variable (any date, e.g. 2027-02-01T23:59:59+01:00)
const EVENT_END = Date.parse(process.env.POWER_EVENT_END || '2027-01-04T23:59:59+01:00');
const eventActive = () => Date.now() < EVENT_END;
const POWERS = ['blackhole', 'thunder', 'inferno', 'beam', 'meteor', 'possess', 'freeze'];
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// ---------------- players & ratings (saved to disk) ----------------
let players = {};
try { players = JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch (e) { players = {}; }
let saveT = null;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { fs.mkdirSync(path.dirname(DATA), { recursive: true }); fs.writeFileSync(DATA + '.tmp', JSON.stringify(players)); fs.renameSync(DATA + '.tmp', DATA); } catch (e) { console.error('save failed', e.message); }
  }, 500);
}
const hash = s => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 24);
const cleanName = s => String(s || '').replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, '').trim().slice(0, 18) || 'Player';
function pub(p) { return { id: p.id, name: p.name, rating: Math.round(p.rating), games: p.games }; }
function expected(a, b) { return 1 / (1 + Math.pow(10, (b - a) / 400)); }
function kFactor(p) { return p.games < 20 ? 40 : p.rating >= 2400 ? 10 : 20; }
function rate(pw, pb, score) { // score for white: 1, .5, 0
  const ew = expected(pw.rating, pb.rating);
  const dw = Math.round(kFactor(pw) * (score - ew)), db = Math.round(kFactor(pb) * ((1 - score) - (1 - ew)));
  const out = { w: { old: Math.round(pw.rating), delta: dw }, b: { old: Math.round(pb.rating), delta: db } };
  pw.rating = Math.max(100, pw.rating + dw); pb.rating = Math.max(100, pb.rating + db);
  pw.games++; pb.games++;
  if (score === 1) { pw.w++; pb.l++; } else if (score === 0) { pw.l++; pb.w++; } else { pw.d++; pb.d++; }
  out.w.new = Math.round(pw.rating); out.b.new = Math.round(pb.rating);
  save(); return out;
}
function leaderboard() {
  return Object.values(players).filter(p => p.games > 0).sort((a, b) => b.rating - a.rating).slice(0, 25).map(p => ({ name: p.name, rating: Math.round(p.rating), games: p.games, w: p.w, l: p.l, d: p.d }));
}

// ---------------- powers ----------------
function turnFen(c, side) { const f = c.fen().split(' '); const was = f[1]; f[1] = side; f[3] = '-'; f[4] = String(+f[4] + 1); if (was === 'b' && side === 'w') f[5] = String(+f[5] + 1); return f.join(' '); }
function okFen(fen) { const v = new Chess(); if (!v.validate_fen(fen).valid) return false; const f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; return !new Chess(f.join(' ')).in_check(); }
function applyPower(chess, side, kind, sq) {
  const vic = side === 'w' ? 'b' : 'w', c = new Chess(chess.fen());
  let sqs = [];
  if (['blackhole', 'thunder', 'inferno', 'beam', 'possess'].includes(kind)) {
    if (!/^[a-h][1-8]$/.test(sq)) return null;
    const p = c.get(sq); if (!p || p.color !== vic || p.type === 'k') return null;
    c.remove(sq); if (kind === 'possess') c.put({ type: p.type, color: side }, sq); sqs = [sq];
  } else if (kind === 'meteor') {
    const pawns = []; c.board().forEach((row, r) => row.forEach((p, f) => { if (p && p.color === vic && p.type === 'p') pawns.push('abcdefgh'[f] + (8 - r)); }));
    if (!pawns.length) return null;
    sqs = pawns.sort(() => Math.random() - .5).slice(0, 2); sqs.forEach(x => c.remove(x));
  } else return null;
  const fen = turnFen(c, vic);
  return okFen(fen) ? { fen, sqs } : null;
}

// ---------------- static website ----------------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/health') { res.writeHead(200); return res.end('ok'); }
  if (p === '/api/leaderboard') { res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); return res.end(JSON.stringify(leaderboard())); }
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
});

// ---------------- realtime ----------------
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });
const conns = new Set();          // live sockets
const seeks = new Map();          // seekId -> {id, pid, tc, col, at}
const games = new Map();          // gid -> game
let nextId = 1;
const uid = p => p + (nextId++).toString(36) + crypto.randomBytes(3).toString('hex');

function send(ws, msg) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function sendTo(pid, msg) { for (const c of conns) if (c.pid === pid) send(c, msg); }
function online(pid) { for (const c of conns) if (c.pid === pid) return true; return false; }
function lobbyState() {
  return {
    t: 'lobby', event: { active: eventActive(), ends: EVENT_END }, online: new Set([...conns].map(c => c.pid).filter(Boolean)).size,
    seeks: [...seeks.values()].map(s => ({ ...pub(players[s.pid]), id: s.id, tc: s.tc, col: s.col, power: !!s.power, pid: s.pid })),
    games: [...games.values()].filter(g => !g.result).slice(0, 30).map(g => ({ id: g.id, tc: g.tc, power: !!g.power, w: pub(players[g.w]), b: pub(players[g.b]), ply: g.moves.length }))
  };
}
let lobbyT = null;
function lobbyChanged() { clearTimeout(lobbyT); lobbyT = setTimeout(() => { const m = lobbyState(); for (const c of conns) if (c.pid) send(c, Object.assign({}, m, { seeks: m.seeks.map(s => Object.assign({}, s, { mine: s.pid === c.pid, pid: undefined })) })); }, 50); }

function clockNow(g) {
  const c = { w: g.clock.w, b: g.clock.b };
  if (g.moves.length >= 2 && !g.result) c[g.chess.turn()] -= Date.now() - g.clock.at;
  return { w: Math.max(0, Math.round(c.w)), b: Math.max(0, Math.round(c.b)) };
}
function gameMsg(g, pid) {
  return { t: 'start', gid: g.id, tc: g.tc, w: pub(players[g.w]), b: pub(players[g.b]), you: pid === g.w ? 'w' : pid === g.b ? 'b' : null, moves: g.moves, fens: g.fens, clock: clockNow(g), result: g.result || null, gn: g.gn, power: !!g.power, used: g.used, freeze: g.freeze };
}
function toGame(g, msg) { for (const pid of [g.w, g.b, ...g.watchers]) sendTo(pid, msg); }

function startGame(wid, bid, tc, gn, power) {
  const [m, inc] = TCS[tc] || TCS['5+0'];
  const g = { id: uid('g'), w: wid, b: bid, tc, chess: new Chess(), moves: [], clock: { w: m * 60000, b: m * 60000, inc: inc * 1000, at: Date.now() }, watchers: new Set(), result: null, drawBy: null, rematch: new Set(), gone: {}, gn: gn || 1, started: Date.now(), fens: [], power: !!power, used: { w: {}, b: {} }, freeze: {} };
  games.set(g.id, g);
  for (const [sid, s] of seeks) if (s.pid === wid || s.pid === bid) seeks.delete(sid);
  for (const pid of [wid, bid]) sendTo(pid, gameMsg(g, pid));
  lobbyChanged();
  return g;
}
function endGame(g, w, why) {
  if (g.result) return;
  const score = w === 'w' ? 1 : w === 'b' ? 0 : .5;
  // games with fewer than 2 moves are not rated (aborted)
  const rated = g.moves.length >= 2 && !g.power; // power matches are just for fun
  const ratings = rated ? rate(players[g.w], players[g.b], score) : null;
  g.result = { w, why, ratings, aborted: !rated };
  toGame(g, { t: 'end', gid: g.id, result: g.result, clock: clockNow(g) });
  lobbyChanged();
  setTimeout(() => { if (games.get(g.id) === g) games.delete(g.id); }, 10 * 60000);
}
function activeGameOf(pid) { for (const g of games.values()) if (!g.result && (g.w === pid || g.b === pid)) return g; return null; }

// flag fall + abandonment checks
setInterval(() => {
  const now = Date.now();
  for (const g of games.values()) {
    if (g.result) continue;
    const c = clockNow(g), side = g.chess.turn();
    if (g.moves.length >= 2 && c[side] <= 0) {
      const other = side === 'w' ? 'b' : 'w';
      const onlyKing = g.chess.board().flat().filter(p => p && p.color === other).length === 1;
      endGame(g, onlyKing ? 'd' : other, onlyKing ? 'material' : 'timeout');
      continue;
    }
    for (const s of ['w', 'b']) { const t = g.gone[s]; if (t && now - t > RECONNECT_MS) { if (g.moves.length < 2) endGame(g, 'd', 'aborted'); else endGame(g, s === 'w' ? 'b' : 'w', 'abandon'); break; } }
    // first move must come within 30 s
    if (g.moves.length < 2 && now - g.clock.at > 30000) endGame(g, 'd', 'aborted');
  }
}, 200);

wss.on('connection', ws => {
  conns.add(ws); ws.alive = true; ws.msgs = 0;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    if (++ws.msgs > 40) return; // simple flood guard (per second, reset below)
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    try { handle(ws, m); } catch (e) { console.error(e); }
  });
  ws.on('close', () => {
    conns.delete(ws);
    const pid = ws.pid; if (!pid || online(pid)) return;
    for (const [sid, s] of seeks) if (s.pid === pid) seeks.delete(sid);
    const g = activeGameOf(pid); if (g) { const side = g.w === pid ? 'w' : 'b'; g.gone[side] = Date.now(); toGame(g, { t: 'gone', gid: g.id, side, ms: RECONNECT_MS }); }
    for (const gg of games.values()) gg.watchers.delete(pid);
    lobbyChanged();
  });
});
setInterval(() => { for (const ws of conns) { ws.msgs = 0; } }, 1000);
setInterval(() => { for (const ws of conns) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; try { ws.ping(); } catch (e) {} } }, 25000);

function handle(ws, m) {
  if (m.t === 'hello') {
    const token = String(m.token || ''); if (token.length < 16 || token.length > 80) return send(ws, { t: 'error', msg: 'bad token' });
    const id = hash(token);
    const p = players[id] || (players[id] = { id, name: cleanName(m.name), rating: 1200, games: 0, w: 0, l: 0, d: 0, created: Date.now() });
    if (m.name) p.name = cleanName(m.name);
    ws.pid = id; save();
    send(ws, { t: 'welcome', me: pub(p), stats: { w: p.w, l: p.l, d: p.d }, leaderboard: leaderboard() });
    const g = activeGameOf(id);
    if (g) { const side = g.w === id ? 'w' : 'b'; delete g.gone[side]; send(ws, gameMsg(g, id)); toGame(g, { t: 'back', gid: g.id, side }); }
    lobbyChanged(); return;
  }
  const pid = ws.pid; if (!pid) return;
  const p = players[pid];
  switch (m.t) {
    case 'name': p.name = cleanName(m.name); save(); send(ws, { t: 'me', me: pub(p) }); lobbyChanged(); break;
    case 'seek': {
      if (activeGameOf(pid)) return;
      for (const [sid, s] of seeks) if (s.pid === pid) seeks.delete(sid);
      const tc = TCS[m.tc] ? m.tc : '5+0', col = ['w', 'b', 'r'].includes(m.col) ? m.col : 'r';
      const s = { id: uid('s'), pid, tc, col, at: Date.now(), power: !!m.power && eventActive() }; seeks.set(s.id, s); lobbyChanged(); break;
    }
    case 'cancel': for (const [sid, s] of seeks) if (s.pid === pid) seeks.delete(sid); lobbyChanged(); break;
    case 'accept': {
      const s = seeks.get(String(m.id)); if (!s || s.pid === pid || activeGameOf(pid) || activeGameOf(s.pid)) return;
      seeks.delete(s.id);
      const hostWhite = s.col === 'w' || (s.col === 'r' && Math.random() < .5);
      startGame(hostWhite ? s.pid : pid, hostWhite ? pid : s.pid, s.tc, 1, s.power); break;
    }
    case 'watch': { const g = games.get(String(m.gid)); if (!g) return; g.watchers.add(pid); send(ws, gameMsg(g, pid)); break; }
    case 'unwatch': { const g = games.get(String(m.gid)); if (g) g.watchers.delete(pid); break; }
    case 'move': {
      const g = games.get(String(m.gid)); if (!g || g.result) return;
      const side = g.w === pid ? 'w' : g.b === pid ? 'b' : null; if (!side || g.chess.turn() !== side) return;
      const u = String(m.uci || ''); if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) return;
      if (g.moves.length !== (m.ply | 0)) return send(ws, gameMsg(g, pid)); // out of sync: resend
      const now = Date.now();
      if (g.moves.length >= 2 && g.clock[side] - (now - g.clock.at) <= 0) return; // flag already fell
      const mv = g.chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
      if (!mv) return send(ws, gameMsg(g, pid));
      if (g.moves.length >= 2) g.clock[side] += g.clock.inc - (now - g.clock.at);
      g.clock.at = now; g.moves.push(u); g.drawBy = null;
      let c = g.chess;
      const over = c.in_checkmate() || c.in_stalemate() || c.in_threefold_repetition() || c.insufficient_material() || c.in_draw();
      if (!over && g.freeze[side] && !c.in_check()) { delete g.freeze[side]; g.chess = c = new Chess(turnFen(c, side)); } // Time Freeze: move again
      g.fens.push(c.fen());
      toGame(g, { t: 'move', gid: g.id, uci: u, ply: g.moves.length, clock: clockNow(g), fen: c.fen() });
      if (c.in_checkmate()) endGame(g, side, 'checkmate');
      else if (c.in_stalemate()) endGame(g, 'd', 'stalemate');
      else if (c.in_threefold_repetition()) endGame(g, 'd', 'repetition');
      else if (c.insufficient_material()) endGame(g, 'd', 'material');
      else if (c.in_draw()) endGame(g, 'd', 'fifty');
      break;
    }
    case 'resign': { const g = games.get(String(m.gid)); if (!g || g.result) return; const side = g.w === pid ? 'w' : g.b === pid ? 'b' : null; if (!side) return; if (g.moves.length < 2) endGame(g, 'd', 'aborted'); else endGame(g, side === 'w' ? 'b' : 'w', 'resignation'); break; }
    case 'draw': {
      const g = games.get(String(m.gid)); if (!g || g.result) return; const side = g.w === pid ? 'w' : g.b === pid ? 'b' : null; if (!side) return;
      if (g.drawBy && g.drawBy !== side) endGame(g, 'd', 'agreed');
      else { g.drawBy = side; toGame(g, { t: 'drawOffer', gid: g.id, by: side }); }
      break;
    }
    case 'decline': { const g = games.get(String(m.gid)); if (g) { g.drawBy = null; toGame(g, { t: 'drawDeclined', gid: g.id }); } break; }
    case 'rematch': {
      const g = games.get(String(m.gid)); if (!g || !g.result) return; if (pid !== g.w && pid !== g.b) return;
      if (g.rematched) return;
      g.rematch.add(pid);
      if (g.rematch.size === 2) { g.rematched = true; startGame(g.b, g.w, g.tc, g.gn + 1, g.power); }
      else toGame(g, { t: 'rematchOffer', gid: g.id, by: pid === g.w ? 'w' : 'b' });
      break;
    }
    case 'leaderboard': send(ws, { t: 'leaderboard', list: leaderboard() }); break;
    case 'power': {
      const g = games.get(String(m.gid)); if (!g || g.result || !g.power) return;
      const side = g.w === pid ? 'w' : g.b === pid ? 'b' : null; if (!side || g.chess.turn() !== side) return;
      const kind = String(m.kind); if (!POWERS.includes(kind) || g.used[side][kind]) return;
      if ((m.ply | 0) !== g.moves.length) return send(ws, gameMsg(g, pid));
      const now = Date.now();
      if (g.moves.length >= 2 && g.clock[side] - (now - g.clock.at) <= 0) return;
      if (kind === 'freeze') { g.used[side].freeze = true; g.freeze[side] = true; toGame(g, { t: 'fx', gid: g.id, kind, by: side }); break; }
      const res = applyPower(g.chess, side, kind, String(m.sq || ''));
      if (!res) return send(ws, { t: 'powerFail', gid: g.id });
      if (g.moves.length >= 2) g.clock[side] += g.clock.inc - (now - g.clock.at);
      g.used[side][kind] = true; g.chess = new Chess(res.fen); g.clock.at = now; g.drawBy = null;
      const u = '!' + kind + ':' + res.sqs.join(',');
      g.moves.push(u); g.fens.push(res.fen);
      toGame(g, { t: 'move', gid: g.id, uci: u, ply: g.moves.length, clock: clockNow(g), fen: res.fen, fx: { kind, sqs: res.sqs, by: side } });
      const c = g.chess;
      if (c.in_checkmate()) endGame(g, side, 'checkmate');
      else if (c.in_stalemate()) endGame(g, 'd', 'stalemate');
      else if (c.insufficient_material()) endGame(g, 'd', 'material');
      break;
    }
  }
}

server.listen(PORT, () => console.log('Knightfall Chess running on http://localhost:' + PORT));
