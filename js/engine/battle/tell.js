// The battle in words, all of it read from what is really there: who a company is, how each lane stands, one sentence for this
// moment, and afterwards why it ended as it did (from B.tale, which the rules write down as things happen).
import { K, XP, TPS, G } from '../data/combat.js';
import { NOW, WHY, MOMENT, WHO, GREY, companyName, companyKind, fill } from '../data/battle-lines.js';
import { front, inMelee, reserves, laneHas, worth, onWall, inYard, keeps, wallOf, gateOpen, depth } from './core.js';

export function titleOf(B, u) {
  const kind = companyKind(u.type);
  let n = 0;
  for (const v of B.units) { if (v === u) break; if (v.side === u.side && companyKind(v.type) === kind) n++; }
  return companyName(B.sides[u.side].owner, u.type, n, B.set.turn || 0);
}

// ---------- lane by lane ----------
export function weight(B, s, l) {
  let v = 0;
  for (const u of B.units) if (u.side === s && u.lane === l && u.st === 'ok' && u.row !== 2 && u.row !== 4) v += worth(u) * (1 + XP.atk * u.xp) * (onWall(B, u) ? 1.4 : inYard(B, u) ? 1.2 : 1);
  v *= Math.sqrt(B.sides[s].atk * B.sides[s].def);
  return v > 0 ? Math.max(1, Math.round(v / 10)) : 0;
}
export function edge(a, b) { return a > b * 1.2 ? 'ours' : b > a * 1.2 ? 'theirs' : 'even'; }

const LANES = [0, 1, 2], isDead = (B) => B.sides[1].persona === 'grey';
const NOW_GREY = Object.assign({}, NOW, GREY.NOW);
export function sayOf(B) {
  return sayWith(B, isDead(B) ? NOW_GREY : NOW);
}
function sayWith(B, NOW) {
  if (B.res) return NOW.over;
  if (B.phase !== 'fight' || B.tick < K.FORM) return NOW.forming;
  // who can be sent now, and whether more are on their way: nobody is told to send men they do not have
  const can = reserves(B, 0).length, soon = !can && (B.sides[0].wait.length > 0 || B.units.some((u) => u.side === 0 && u.st === 'ok' && u.row === 2));
  if (B.sides[0].going) return can ? NOW.mineGoing : NOW.mineGoingNone;
  if (B.sides[1].going) return NOW.theirsGoing;
  const my = LANES.map((l) => front(B, 0, l)), foe = LANES.map((l) => front(B, 1, l));
  const say = (t, l, m) => fill(t, l, m);
  const L = B.set.lines, W = B.set.wall, gone = L ? LANES.filter((l) => L[l] === 2) : [];
  if (B.wave && B.wave.hush > B.tick) return NOW.hush;
  if (gateOpen(B, 1) && !L) return W.side === 0 ? (W.yard ? NOW.yardMine : NOW.gateMine) : W.yard ? NOW.yardTheirs : NOW.gateTheirs;
  for (const l of LANES) if (gone.indexOf(l) < 0 && !my[l] && !laneHas(B, 0, l) && laneHas(B, 1, l)) return say(can ? NOW.empty : soon ? NOW.emptySoon : NOW.emptyNone, l);
  const weak = LANES.filter((l) => my[l] && my[l].wav);
  if (weak.length > 1) return say(can ? NOW.wavers2Help : NOW.wavers2, weak[0], weak[1]);
  if (weak.length) return say(can ? NOW.waverHelp : NOW.waver, weak[0]);
  if (gone.length) return say(NOW.lost, gone[0]);
  for (const l of LANES) if (foe[l] && foe[l].wav) return say(my[l] && inMelee(B, my[l]) ? NOW.theirsPress : NOW.theirs, l);
  for (const l of LANES) if (my[l] && !laneHas(B, 1, l) && !keeps(B, 0) && !(B.set.wall && B.set.wall.hp[l] > 0)) return say(NOW.gap, l);
  const met = LANES.some((l) => my[l] && inMelee(B, my[l])), w = B.set.wall;
  if (w && met && w.hp[1] > 0 && w.hp[1] <= w.max[1] * K.GATE_CRACKS) return w.side === 0 ? NOW.crackMine : NOW.crackTheirs;
  if (L && my[1] && LANES.some((l) => L[l] === 1) && w) return say(NOW.back, LANES.find((l) => L[l] === 1));
  for (const l of LANES) if (my[l] && my[l].fat >= 65) return say(can ? NOW.tired : soon ? NOW.tiredSoon : NOW.tiredNone, l);
  if (!met) {
    if (w && LANES.some((l) => { const f = front(B, 1 - w.side, l); return f && w.hp[l] > 0 && depth(f) >= G.LEN - G.FRONT - 1; })) return w.side === 0 ? NOW.wall : NOW.wallOurs;
    return B.units.some((u) => u.st === 'ok' && u.mvT >= B.tick - 1 && u.row === 0) ? NOW.closing : NOW.apart;
  }
  const at = LANES.map((l) => (my[l] && foe[l] ? edge(weight(B, 0, l), weight(B, 1, l)) : my[l] ? 'ours' : 'even')), up = LANES.filter((l) => at[l] === 'ours'), down = LANES.filter((l) => at[l] === 'theirs');
  if (up.length && down.length) return say(NOW.mixed, up[0], down[0]);
  if (up.length === 3) return NOW.win3;
  if (down.length === 3) return NOW.lose3;
  if (up.length) return up.length > 1 ? say(NOW.win2, up[0], up[1]) : say(NOW.win, up[0]);
  if (down.length) return down.length > 1 ? say(NOW.lose2, down[0], down[1]) : say(NOW.lose, down[0]);
  return NOW.even;
}

// ---------- afterwards ----------
const who = (type) => WHO[type] || 'men';
export function whyOf(B) {
  if (!B.res) return null;
  const loser = 1 - B.res.winner, won = loser === 1, reason = B.res.reason, own = won ? 'foe' : 'own', w = B.set.wall;
  const mine = B.tale.filter((x) => x[1] === 'broke' && x[2] === loser), first = mine[0];
  if (!B.units.some((u) => u.side === loser)) return WHY.none[own];
  if (B.set.lines) return standWhy(B, won);
  if (reason === 'dusk') return w ? (won ? WHY.dusk.wall : WHY.dusk.lostWall) : won ? WHY.dusk.won : WHY.dusk.lost;
  if (reason === 'dawn') return won ? WHY.dawn.won : WHY.dawn.lost;
  if (reason === 'retreat' && !won) return backWhy(B, first);
  if (reason === 'retreat' && !first) return WHY.quit;
  if (!first) return won ? WHY.plain.foe : WHY.plain.own;
  const cause = WHY[first[5]] ? first[5] : 'worn', l = first[3], say = (k) => (won && isDead(B) && GREY.WHY[k]) || WHY[k][own];
  let a = fill(say('first'), l), b = fill(say(cause), l, 0, who(first[6])), c = '';
  b = b.charAt(0).toLowerCase() + b.slice(1);
  // what made it final: the truest of these that has not been said yet
  const S = B.sides[loser], V = B.sides[1 - loser], left = B.units.some((u) => u.side === loser && u.row === 2 && u.st === 'ok') || S.wait.length > 0, next = mine.find((x) => x[3] !== l);
  if (V.val0 > S.val0 * 1.35) c = say('numbers');
  else if (cause !== 'struck' && B.tale.some((x) => x[1] === 'struck' && x[2] === loser && x[0] <= first[0] + 150)) c = say('captain');
  else if (won && (V.reads || 0) >= 5) c = say('read');
  else if (!left && (reason === 'rout' || reason === 'destroyed')) c = say('noReserve');
  else if (next) c = fill(say('spread'), next[3]).replace(/^A/, 'a');
  return a + ', ' + b + (c ? ', ' + c : '') + '.';
}
// The worst a dragon or a firestorm did to this side; the dragon before any fire
const burntOf = (B, s) => B.tale.filter((x) => x[1] === 'burnt' && x[2] === s).sort((a, b) => (b[5] === 'drake') - (a[5] === 'drake') || b[6] - a[6])[0] || null;
// You called them back: what had happened by then, and how it stood
function backWhy(B, first) {
  const S = WHY.back, fire = burntOf(B, 0), [r, t] = B.res.resolve, met = B.units.some((u) => u.side === 0 && u.meleeT > 0) || B.sides[0].lost > 0;
  let a = S.plain;
  if (fire) a += fill(S[fire[5]], fire[3]).trimEnd() + (!first || first[0] < fire[0] ? '' : first[3] === fire[3] ? S.andIt : fill(S.andBroke, first[3]));
  else if (first) a += fill(S.broke, first[3]);
  else if (!met) return a + S.early;
  return a + '.' + (r <= B.set.breakAt[0] + 0.15 ? S.late : r > t + 0.08 ? S.ahead : t > r + 0.08 ? S.behind : S.even);
}
// The last stand is told by its lanes: what was held, and how far back.
function standWhy(B, won) {
  const L = B.set.lines, S = WHY.stand, at = (n) => LANES.filter((l) => L[l] === n), wall = at(0), back = at(1), lost = at(2), end = B.res.reason === 'dawn' ? S.light : S.stop, walled = !!B.set.wall;
  if (won) return (lost.length ? fill(S.oneLost, lost[0]) : !walled ? S.noWall : !back.length ? S.wallHeld : back.length === 3 ? S.allBack : back.length === 2 ? fill(S.twoBack, back[0], back[1]) : fill(S.oneBack, back[0])) + end;
  const order = B.tale.filter((x) => x[1] === 'lost').map((x) => x[3]);
  if (order.length > 1) return fill(S.twoLost, order[0], order[1]);
  return order.length ? fill(S.heartLost, order[0]) : S.heart;
}
export function turnsOf(B) {
  if (!B.res) return [];
  const loser = 1 - B.res.winner, T0 = B.tale, out = [], took = {};
  const take = (x) => {
    if (!x || out.length >= 3) return;
    let k = x[1], side = x[2] === 0 ? 'own' : 'foe', w = who(x[4]);
    if (k === 'charge') w = who(x[6]);
    if (k === 'through') w = who(x[6]);
    if (B.set.lines && MOMENT.stand[k]) { const text = fill(MOMENT.stand[k], x[3]); if (!took[text]) { took[text] = 1; out.push({ at: x[0], t: Math.floor(x[0] / TPS), lane: x[3] < 0 ? null : x[3], text }); } return; }
    if (k === 'burnt') { k = x[5]; w = String(x[6]); }
    if (k === 'rebuff') { side = side === 'own' ? 'foe' : 'own'; w = who(x[6]); }
    const text = fill((side === 'foe' && isDead(B) && GREY.MOMENT[k]) || MOMENT[k][side], x[3], x[3], w);
    if (took[text]) return;
    took[text] = 1; out.push({ at: x[0] + (k === 'broke' ? 0.5 : 0), t: Math.floor(x[0] / TPS), lane: x[3] < 0 ? null : x[3], text });
  };
  const broke = T0.filter((x) => x[1] === 'broke' && x[2] === loser), first = broke[0];
  if (B.set.lines) { for (const k of ['lost', 'gate', 'wall', 'struck']) for (const x of T0) if (x[1] === k && x[2] === 1 - B.set.attacker) take(x); take(burntOf(B, 0)); take(burntOf(B, 1)); return out.sort((a, b) => a.at - b.at).map((x) => ({ t: x.t, lane: x.lane, text: x.text })); }
  for (const k of ['through', 'gate', 'struck', 'trap']) if (out.length < 1) take(T0.find((x) => x[1] === k && x[2] === loser));
  take(burntOf(B, loser));
  if (first) take(first);
  take(burntOf(B, 1 - loser));
  if (first) { if (first[5] === 'charge') take(T0.filter((x) => x[1] === 'charge' && x[2] === loser && x[3] === first[3] && x[0] <= first[0]).pop()); }
  take(T0.find((x) => x[1] === 'rebuff' && x[2] === loser));
  take(broke[broke.length - 1]);
  take(T0.find((x) => x[1] === 'last' && x[2] === loser));
  take(T0.find((x) => x[1] === 'wall')); take(T0.find((x) => x[1] === 'broke' || x[1] === 'charge'));
  return out.sort((a, b) => a.at - b.at).map((x) => ({ t: x.t, lane: x.lane, text: x.text }));
}
