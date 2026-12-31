// Behind a wall: the gate that cracks and breaks, the yard behind it, and on the last evening the streets behind every part of
// the wall, and the waves in which they come. Who stands where is told by lineAt (core.js); here is what happens when it changes.
// B.set.wall: open (until this tick the gate has only just gone), yard (1: its defenders stand in the yard behind it).
// B.set.lines, last stand only: per lane 0 at the wall, 1 at the second line, 2 lost. B.wave: { n, of, val, hush }.
import { K, G, WALL } from '../data/combat.js';
import { T, front, laneHas, worth, morCap, setDepth, blow, note } from './core.js';
import { shock } from './morale.js';

const STALE = ['ram', 'pitch', 'sally', 'crowd', 'drums'];      // moves that made sense only while the gate stood
const lift = (u, n) => { if (T(u).mor && u.row !== 2) u.mor = Math.min(morCap(u), u.mor + n); };

// Those who stand in this lane walk back to the second line, and turn round there.
export function giveGround(B, l, ev) {
  const w = B.set.wall, L = B.set.lines, d = L ? 1 - B.set.attacker : w.side;
  if (L) L[l] = 1; else w.yard = 1;
  const f = front(B, d, l), ef = front(B, 1 - d, l);
  if (f) { f.post = 'fall'; f.fell = 0; f.run = 0; f.fallT = B.tick; f.again = 0; f.self = 0; }
  if (ef && ef.post !== 'charge') ef.hes = B.tick + K.COME_ON;
  note(B, 'back', d, l, f ? f.type : ''); ev.push({ k: 'lane', s: d, l, what: 'back' });
}
// A piece of the wall has gone, or the gate.
export function breach(B, l, ev) {
  const w = B.set.wall, d = w.side, t = B.tick, gate = l === 1;
  note(B, gate ? 'gate' : 'wall', d, l); blow(B, d, l, gate ? 'gate' : 'wall');
  ev.push(gate ? { k: 'gate', what: 'breaks', side: d, l } : { k: 'wall', l, hp: 0, breached: true });
  for (const v of B.units) if (v.lane === l && v.st === 'ok') { if (v.side === d) shock(B, v, WALL.BREACH_SHOCK, true, 'wall'); else lift(v, 5); }
  if (B.set.lines) { giveGround(B, l, ev); return; }
  if (!gate) return;
  // the turning point of a storm: for a while the way in is open, everybody on the wall knows it, and the ladders are easier too
  w.open = t + K.GATE_T;
  for (const a of [0, 2]) if (w.hp[a] > 0) w.climb[a] = Math.max(w.climb[a], t + K.GATE_T);
  for (const v of B.units) if (v.st === 'ok' && v.lane !== 1) { if (v.side === d) shock(B, v, K.GATE_SHOCK, false, 'gate'); else lift(v, K.GATE_LIFT); }
  const f = front(B, d, 1);
  if (f) { f.open = t + K.GATE_STUN; f.post = 'adv'; f.pt = t; f.self = 0; }          // thrown out of order: they must be told what to do now
  for (const s of [0, 1]) {                                                          // what was being said about this wall has been overtaken
    const A = B.sides[s].ai, I = A && A.intent;
    if (!A) continue;
    if (I && I.l === 1 && STALE.indexOf(I.kind) >= 0) { A.intent = null; ev.push({ k: 'intent', s, id: I.id, intent: I.kind, l: 1, ok: false }); }
    A.next = Math.min(A.next, t + 5);
  }
}
// The way in is shut again: shields in the gap, or a line in the yard behind it. What the broken gate did to people's hearts is undone.
export function shut(B) {
  const w = B.set.wall, d = w.side, t = B.tick;
  if (w.open <= t) return;
  w.open = 0;
  for (const a of [0, 2]) w.climb[a] = Math.min(w.climb[a], t);
  for (const v of B.units) if (v.st === 'ok' && v.side === d) lift(v, v.lane === 1 ? K.GATE_SHUT[1] : K.GATE_SHUT[0]);
}
export function crack(B, ev) {
  const w = B.set.wall, f = front(B, w.side, 1);
  ev.push({ k: 'gate', what: 'cracks', side: w.side, l: 1 });
  if (f) shock(B, f, K.CRACK_SHOCK, true, 'gate');
}

// The last stand: a lane where nobody is left at the second line is lost, and it stays lost.
export function keepLanes(B, ev) {
  const L = B.set.lines, a = B.set.attacker, d = 1 - a;
  if (!L) return;
  for (let l = 0; l < 3; l++) {
    const x = B.lanes[l];
    if (L[l] === 2) continue;
    if (L[l] === 0 || laneHas(B, d, l) || !laneHas(B, a, l)) { x.empty = 0; continue; }
    x.empty = (x.empty || 0) + 1;
    if (x.empty < K.LOST_T) continue;
    L[l] = 2; note(B, 'lost', d, l); ev.push({ k: 'lane', s: d, l, what: 'lost' });
    for (const v of B.units) if (v.side === d && v.st === 'ok') { shock(B, v, K.LANE_LOST, false, 'lost'); blow(B, d, v.lane, 'lost'); }
  }
}
export const lanesLost = (B) => (B.set.lines ? B.set.lines.filter((x) => x === 2).length : 0);

// When a wave is nearly spent, or its hour is over, what is left of it stops and goes back a little way, and there is time to bring people up. The next
// one comes K.WAVE_T after that, or at its hour, whichever is first; everything that was to come later comes sooner by as much.
export function waves(B, ev) {
  const W = B.wave, t = B.tick, a = B.set.attacker;
  if (!W || W.hush) return;
  const next = B.script.find((x) => x.kind === 'wave' && x.at > t);
  if (!next) return;
  let v = 0;
  for (const u of B.units) if (u.side === a && u.st === 'ok') v += worth(u);
  if (v > W.val * K.WAVE_LEFT && t < next.at - K.WAVE_T) return;
  const by = next.at - (t + K.WAVE_T);
  for (const x of B.script) if (x.at > t && (x.kind === 'wave' || x.kind === 'help')) x.at = Math.max(t + 5, x.at - by);
  B.set.tMax -= by; W.hush = next.at;
  const A = B.sides[a].ai;
  if (A && A.intent) { ev.push({ k: 'intent', s: a, id: A.intent.id, intent: A.intent.kind, l: A.intent.l, ok: false }); A.intent = null; }
  for (const u of B.units) {
    if (u.side !== a || u.st !== 'ok') continue;
    if (u.row === 0) { u.post = 'fall'; u.fell = 0; u.run = 0; u.surge = 0; } else if (u.row > 2) { u.row = 2; u.lane = -1; u.q = 0; u.post = 'hold'; u.tgt = -1; setDepth(u, G.RESERVE); }
  }
  ev.push({ k: 'mark', what: 'breath', s: a });
}
export const hushed = (B, s) => !!B.wave && B.wave.hush > B.tick && s === B.set.attacker;
