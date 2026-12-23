import express from 'express';
import {relayVoice} from './voice-server.js';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express(), http = createServer(app), io = new Server(http);
app.use(express.static('public'));
app.get('/config', (q, r) => r.json({ clientId: process.env.DISCORD_CLIENT_ID || '' }));

const CHARS = 12, rand = a => a[Math.floor(Math.random() * a.length)];
const gold = () => 3 + Math.floor(Math.random() * 3);
let G, timer;
const reset = () => { clearTimeout(timer); G = { phase: 'lobby', players: [], pot: [], log: [], round: 0, ends: 0 }; };
reset();
const alive = () => G.players.filter(p => p.alive);
const byId = id => G.players.find(p => p.id === id);
const say = t => { G.log.push(t); G.log = G.log.slice(-40); };

const hostP = () => { const on = new Set([...io.sockets.sockets.values()].map(s => s.data.token)); return G.players.find(p => on.has(p.token)); };
function send() {
  for (const s of io.sockets.sockets.values()) {
    const me = G.players.find(p => p.token === s.data.token);
    s.emit('state', {
      phase: G.phase, round: G.round, pot: G.pot.length, log: G.log, ends: G.ends ? G.ends - Date.now() : 0,
      me: me && { id: me.id, gold: me.gold.reduce((a, b) => a + b, 0), bars: me.gold.length, vote: me.vote,
        show: me.show, choices: me.choices || [] },
      players: G.players.map(p => ({ id: p.id, name: p.name, char: p.char, look: p.look, alive: p.alive, bot: p.bot,
        host: p === hostP(), bars: p.gold.length, done: p.vote !== null || !!p.show }))
    });
  }
}
function wait(sec, fn) { clearTimeout(timer); G.ends = Date.now() + sec * 1000; timer = setTimeout(() => { fn(); send(); }, sec * 1000); }

function newRound() {
  G.round++;
  while (G.pot.length < 4) G.pot.push(gold());
  G.players.forEach(p => p.alive = true);
  say(`— รอบที่ ${G.round} เริ่ม —`);
  newVote();
}
function newVote() {
  G.phase = 'vote';
  G.players.forEach(p => { p.vote = null; p.show = null; p.choices = []; });
  wait(alive().every(p => p.bot) ? 4 : 100, reveal);
  alive().filter(p => p.bot).forEach(b => {
    const others = alive().filter(p => p !== b);
    b.vote = Math.random() < .12 ? 'ambush' : rand(others).id;
  });
}
let votes = {}, targets = [], queue = [];
function reveal() {
  const a = alive();
  votes = Object.fromEntries(a.map(p => [p.id, p.vote]));
  const count = {};
  a.forEach(p => { if (p.vote && p.vote !== 'ambush') count[p.vote] = (count[p.vote] || 0) + 1; });
  const max = Math.max(0, ...Object.values(count));
  targets = a.filter(p => max && count[p.id] === max).map(p => p.id);
  a.forEach(p => say(`${p.name} → ${p.vote === 'ambush' ? 'ซุ่มโจมตี' : p.vote ? byId(p.vote).name : 'ไม่ได้โหวต'}`));
  queue = a.filter(p => p.vote === 'ambush' && targets.includes(p.id));
  nextAmbush();
}
function nextAmbush() {
  const p = queue.shift();
  if (!p) return resolve();
  G.phase = 'ambush';
  p.choices = alive().filter(x => votes[x.id] === p.id).map(x => x.id);
  wait(p.bot ? 3 : 30, () => strike(p, rand(p.choices)));
}
let struck = [];
function strike(p, id) {
  struck.push(id); p.choices = [];
  say(`${p.name} สวนกลับใส่ ${byId(id).name}`);
  nextAmbush();
}
function resolve() {
  const dead = alive().filter(p => {
    if (struck.includes(p.id)) return true;
    const v = votes[p.id], t = targets.includes(p.id);
    if (v === 'ambush') return !t;
    return t || !targets.includes(v);
  });
  struck = [];
  dead.forEach(p => p.alive = false);
  say(dead.length ? `ถูกกำจัด: ${dead.map(p => p.name).join(', ')}` : 'ไม่มีใครถูกกำจัด');
  const a = alive();
  if (a.length > 2) return newVote();
  if (a.length === 2) return showdown();
  if (a.length === 1) { a[0].gold.push(...G.pot); G.pot = []; say(`${a[0].name} รอดคนสุดท้าย ได้ทองทั้งกอง`); }
  else {
    G.players.filter(p => !(p.id in votes)).forEach(p => p.gold.push(gold()));
    say('ตายหมด คนที่ไม่ได้ร่วมโหวตครั้งล่าสุดได้ทองคนละ 1 แท่ง');
  }
  endRound();
}
function showdown() {
  G.phase = 'showdown';
  G.players.forEach(p => { p.vote = null; p.show = null; });
  alive().forEach(p => { if (p.bot) p.show = rand(['split', 'steal', 'grab']); });
  wait(alive().every(p => p.bot) ? 4 : 60, settle);
}
const NAME = { split: 'แบ่งครึ่ง', steal: 'ฮุบหมด', grab: 'หยิบหนึ่งแล้วไป' };
function settle() {
  const [a, b] = alive(), x = a.show || 'split', y = b.show || 'split';
  say(`ดวล: ${a.name} ${NAME[x]} / ${b.name} ${NAME[y]}`);
  const take = (p, n) => p.gold.push(...G.pot.splice(0, n));
  if (x === 'grab') take(a, 1);
  if (y === 'grab') take(b, 1);
  if (x === 'split' && y === 'split') { take(a, 2); take(b, 2); }
  else if (x === 'steal' && y === 'steal') G.players.filter(p => !p.alive).forEach(p => p.gold.push(gold()));
  else if (x === 'steal') take(a, 4);
  else if (y === 'steal') take(b, 4);
  else if (x === 'split') take(a, 3);
  else if (y === 'split') take(b, 3);
  endRound();
}
function endRound() {
  const goal = G.players.length >= 10 ? 24 : 25;
  const score = p => p.gold.reduce((s, v) => s + v, 0);
  const best = Math.max(...G.players.map(score));
  const top = G.players.filter(p => score(p) === best);
  if (best >= goal && top.length === 1) {
    G.phase = 'end'; G.ends = 0; clearTimeout(timer);
    return say(`${top[0].name} ชนะด้วยทอง ${best} แต้ม`);
  }
  G.phase = 'between';
  wait(8, newRound);
}
const SIZES = [6, 6, 6, 5, 4];
const fix = l => SIZES.map((n, i) => Number.isInteger(l?.[i]) && l[i] >= 0 && l[i] < n ? l[i] : Math.floor(Math.random() * n));
function add(name, token, bot, look) {
  if (G.players.length >= CHARS) return;
  const used = G.players.map(p => p.char);
  const char = [...Array(CHARS).keys()].find(i => !used.includes(i));
  G.players.push({ id: 'p' + char, char, name, look: fix(look), token, bot, alive: true, gold: [], vote: null, show: null });
}
function checkDone() {
  if (G.phase === 'vote' && alive().every(p => p.vote)) reveal();
  else if (G.phase === 'showdown' && alive().every(p => p.show)) settle();
}

let vid = 0;
io.on('connection', s => {
  // เสียงไมค์: ส่งต่อให้ทุกคนในห้องยกเว้นคนพูด
  const voiceFrom = { vid: ++vid };
  s.on('v', raw => {
    if (!Buffer.isBuffer(raw)) return;
    relayVoice(voiceFrom, raw, [...io.sockets.sockets.values()].filter(o => o !== s).map(o => ({ bufferedAmount: 0, send: d => o.volatile.emit('v', d) })));
  });
  s.data.token = String(s.handshake.auth.token || s.id);
  const me = () => G.players.find(p => p.token === s.data.token);
  const host = () => me() && me() === hostP();
  const on = (ev, fn) => s.on(ev, d => { fn(d); send(); });
  on('join', d => { if (!me() && G.phase === 'lobby') add(String(d?.name || 'ผู้เล่น').slice(0, 16), s.data.token, false, d?.look); });
  on('look', l => { const p = me(); if (p) p.look = fix(l); });
  on('bot', () => { if (host() && G.phase === 'lobby') add(`บอท ${G.players.length + 1}`, 'bot' + Math.random(), true); });
  on('start', () => { if (host() && G.phase === 'lobby' && G.players.length >= 6) newRound(); });
  on('lobby', () => {
    if (!host()) return;
    const keep = G.players; reset(); votes = {}; targets = []; queue = []; struck = [];
    G.players = keep.map(p => ({ ...p, alive: true, gold: [], vote: null, show: null, choices: [] }));
  });
  on('vote', v => {
    const p = me();
    if (G.phase !== 'vote' || !p?.alive) return;
    if (v === 'ambush' || alive().some(x => x.id === v && x !== p)) { p.vote = v; checkDone(); }
  });
  on('strike', id => { const p = me(); if (G.phase === 'ambush' && p?.choices?.includes(id)) strike(p, id); });
  on('show', c => { const p = me(); if (G.phase === 'showdown' && p?.alive && Object.hasOwn(NAME, c)) { p.show = c; checkDone(); } });
  s.on('chat', ({ to, text } = {}) => {
    const p = me(); text = String(text || '').slice(0, 200);
    if (!p || !text) return;
    const t = byId(to), msg = { id: p.id, from: p.name, to: t?.name, text };
    if (!t) return io.emit('chat', msg);
    for (const k of io.sockets.sockets.values()) if ([t.token, p.token].includes(k.data.token)) k.emit('chat', msg);
  });
  send();
  s.on('disconnect', send);
});
http.listen(process.env.PORT || 3000);
