// What the screen may know, in words and numbers, so that nothing outside the engine reads B's private fields.
// Times are in seconds at 1x speed. Shares run from 0 to 1. Side 0 is the player's, side 1 the enemy's.
import { TYPES, TPS, G, ORD, SPELLS, INTENT, K } from '../data/combat.js';
import { ORDER, TRAIT, STATE, FEAR, GREY, MOOD, LANE_NAME, GROUND, GROUND_NAME, SKYLINE, SKY_NAME, WALLS, HABIT, SAY, WAVE } from '../data/battle-lines.js';
import { T, front, support, reserves, laneHas, inMelee, isCav, onWall, resolve, morCap } from './core.js';
import { answers } from './moves.js';
import { titleOf, weight, edge, sayOf } from './tell.js';
import { costOf, readyAt, blocked, isRelease, engaged } from './orders.js';
import { emberCost, spellRefusal, drakeRefusal } from './spells.js';
import { hushed } from './lines.js';
import { mainBlame } from './morale.js';

const secs = (B, at) => Math.max(0, at - B.tick) / TPS;
const LANES = [0, 1, 2];
const rateOf = (S) => S.regen * TPS * (S.cmd.st === 'ok' ? 1 : K.STRUCK_REGEN);
const sec = (x) => { const n = Math.max(1, Math.ceil(x)); return n + (n === 1 ? ' second' : ' seconds'); };

function stateOf(B, u) {
  if (u.st !== 'ok') return u.st === 'dead' ? 'none' : 'rout';
  if (u.row === 2) return u.rest > B.tick ? 'rest' : 'reserve';
  if (u.wav) return 'waver';
  if (u.row === 4) return 'up';
  return STATE[u.post] ? u.post : 'steady';
}
const wordOf = (B, s, state) => (s === 1 && B.sides[1].persona === 'grey' && GREY.STATE[state]) || STATE[state];
// how much fight an army has left: 0 when it breaks, not when the last man is down
const fightOf = (B, s) => Math.max(0, Math.min(1, (Math.min(1, resolve(B, s)) - B.set.breakAt[s]) / Math.max(0.05, 1 - B.set.breakAt[s])));
const moodOf = (B, s) => { const v = fightOf(B, s); return MOOD[B.sides[s].persona === 'grey' ? 'grey' : 'living'][v > 0.62 ? 0 : v > 0.36 ? 1 : v > 0.16 ? 2 : 3]; };
function card(B, u) {
  if (!u) return null;
  const t = T(u), state = stateOf(B, u);
  return {
    id: u.id, src: u.src, side: u.side, type: u.type, name: t.name, title: titleOf(B, u), trait: TRAIT[u.type] || '', lane: u.lane, row: u.row, y: u.y, order: u.q,
    men: Math.round(u.men), full: u.men0, start: Math.round(u.start), xp: u.xp,
    heart: t.mor ? Math.max(0, Math.min(1, u.mor / u.morMax)) : null, heartCap: t.mor ? morCap(u) / u.morMax : null,
    tired: u.fat / 100, state, word: wordOf(B, u.side, state),
    fighting: u.st === 'ok' && inMelee(B, u), moving: u.mvT === B.tick || u.st === 'rout', shooting: B.tick - u.fireT < 5, wall: u.st === 'ok' && onWall(B, u),
  };
}

function warningOf(B) {
  const A = B.sides[1].ai, I = A && !B.res ? A.intent : null;
  if (!I || INTENT[I.kind].quiet) return null;
  const a = answers(B, 0, I), at = a.lane === undefined ? I.l : a.lane, f = front(B, 0, at), go = f && engaged(B, f, front(B, 1, at)) ? 'Press' : 'Charge';
  return {
    id: I.id, kind: I.kind, lane: I.kind === 'allout' ? null : I.l, from: I.from === undefined ? null : I.from, answers: a.list, met: a.met, best: a.lane === undefined ? null : a.lane, unit: I.unit || (front(B, 1, I.l) || {}).id || null,
    text: I.text || '', hint: a.hint.replace('{Go}', go), at: I.at, wind: (I.at - I.t0) / TPS, left: secs(B, I.at), share: I.at > I.t0 ? Math.max(0, I.at - B.tick) / (I.at - I.t0) : 0,
  };
}

const gateOf = (B) => { const w = B.set.wall; if (!w) return null; const share = w.max[1] ? w.hp[1] / w.max[1] : 0; return { side: w.side, share, state: share <= 0 ? 'broken' : share <= K.GATE_CRACKS ? 'cracked' : 'whole' }; };
// the wave they come in: next is told once it is close, or once the last one has stopped
function waveOf(B) {
  const W = B.wave;
  if (!W || B.res) return null;
  const x = B.script.find((e) => e.kind === 'wave' && e.at > B.tick), left = x ? secs(B, x.at) : null, rest = hushed(B, B.set.attacker);
  return { n: W.n, of: W.of, next: left !== null && (rest || left <= 15) ? left : null, text: rest ? WAVE.rest : W.n === W.of ? WAVE.last : WAVE[W.n] || '' };
}
const friendsOf = (B) => B.script.filter((e) => e.kind === 'help' && e.house && e.side === 0).map((e) => ({ house: e.house, name: e.name || '', here: !!e.here, in: e.here ? null : secs(B, e.at) }));
export function battleInfo(B) {
  const w = B.set.wall, us = B.units;
  const side = (s) => {
    const S = B.sides[s];
    return {
      name: S.name, me: S.is, share: Math.min(1, resolve(B, s)), breaks: B.set.breakAt[s], mood: moodOf(B, s), dead: S.persona === 'grey', led: !S.ai, form: S.form,
      companies: us.filter((u) => u.side === s && u.st === 'ok').length + S.wait.length, column: S.wait.length,
      cp: S.cp, cpMax: S.cpMax, cpRate: rateOf(S), ember: S.ember, emberSpent: S.emberSpent, spellWait: secs(B, S.spellCd),
      commander: { lane: S.cmd.st === 'ok' ? S.cmd.lane : null, state: S.cmd.st, exposed: S.cmd.exposed > B.tick, skill: S.cmd.skill, traits: S.cmd.traits.slice() },
      drake: S.drake ? { passes: S.drake.passes, wounds: S.drake.wounds, wait: secs(B, S.drake.cd) } : null,
      cornered: !!S.deep, reads: S.reads || 0,
      reserve: us.filter((u) => u.side === s && u.st === 'ok' && u.row === 2).sort((a, b) => a.q - b.q).map((u) => card(B, u)),
    };
  };
  const lane = (l) => {
    const L = B.lanes[l], both = (f) => [f(0), f(1)], load = both((s) => weight(B, s, l));
    return {
      name: LANE_NAME[l], weight: load, edge: edge(load[0], load[1]), held: both((s) => laneHas(B, s, l)),
      front: both((s) => card(B, front(B, s, l))), support: both((s) => card(B, support(B, s, l))),
      state: both((s) => { const f = front(B, s, l); return wordOf(B, s, f ? stateOf(B, f) : us.some((u) => u.side === s && u.lane === l && u.st === 'rout') ? 'rout' : 'none'); }),
      // why a wavering front wavers, in two words, and whether a wall is counted in a side's number here
      fear: both((s) => { const f = front(B, s, l); return f && f.wav ? FEAR[mainBlame(f)] || '' : ''; }), walled: both((s) => us.some((u) => u.side === s && u.lane === l && u.st === 'ok' && onWall(B, u))),
      melee: engaged(B, front(B, 0, l), front(B, 1, l)),
      ward: both((s) => secs(B, L.ward[s])), burning: secs(B, L.fire),
      wall: w ? { side: w.side, share: w.max[l] ? w.hp[l] / w.max[l] : 0, stands: w.hp[l] > 0, gate: l === 1 } : null,
    };
  };
  return {
    say: sayOf(B), gate: gateOf(B), wave: waveOf(B), friends: friendsOf(B), lines: B.set.lines ? B.set.lines.slice() : null,
    phase: B.phase, me: B.sides[0].ai && !B.set.led ? null : B.sides[0].is, attacker: B.set.attacker, kind: B.set.kind, mortal: B.set.mortal,
    seconds: B.tick / TPS, left: secs(B, B.set.tMax), forming: B.phase === 'fight' && B.tick < K.FORM,
    ground: { id: B.set.terrain, name: GROUND_NAME[B.set.terrain], line: GROUND[B.set.terrain] },
    sky: { id: B.set.weather, name: SKY_NAME[B.set.weather], line: SKYLINE[B.set.weather] },
    walls: { level: w ? w.level : 0, line: WALLS[w ? w.level : 0] },
    sides: [side(0), side(1)], lanes: LANES.map(lane), warning: warningOf(B),
    casts: B.pend.map((p) => ({ kind: p.k === 'drake' ? 'drake' : 'firestorm', side: p.s, lane: p.l, left: secs(B, p.at), y: p.y0 > -90 ? p.y0 : p.y1 })),
    units: us.filter((u) => u.st === 'ok' || u.st === 'rout').map((u) => card(B, u)),
  };
}

// One button. why: null (it will work), 'field' (not possible here), 'wait' (cooling) or 'cost' (too dear), in that order:
// a reason that will pass by itself never hides one that will not. off is the sentence for it.
function button(label, cost, have, wait, of, onField, extra) {
  const why = onField ? 'field' : wait > 0 ? 'wait' : have < cost ? 'cost' : null;
  return Object.assign({
    label: ORDER[label].name, full: ORDER[label].full, help: ORDER[label].help, does: label, cost, ready: !why, why, wait, of,
    short: Math.max(0, cost - have), off: why === 'field' ? onField : why === 'wait' ? 'Ready again in ' + sec(wait) + '.' : null,
  }, extra);
}
function orderButton(B, s, kind, l) {
  const S = B.sides[s], f = front(B, s, l), ef = front(B, 1 - s, l);
  const shut = B.res ? SAY.over : B.phase === 'deploy' ? SAY.notBegun : null, field = shut || blocked(B, s, kind, l);
  if (isRelease(B, s, kind, l)) return button('release', 0, 1, 0, 0, field, { on: true });
  const does = kind === 'charge' && engaged(B, f, ef) ? (isCav(f) && !isCav(ef) && !onWall(B, ef) ? 'recharge' : 'press') : kind;
  const extra = { on: false };
  // left: those who can be sent now. soon: nobody can, but some are getting their breath back or are still on the road
  if (kind === 'reserve') { const rs = reserves(B, s); extra.left = rs.length; extra.soon = rs.length ? '' : B.units.some((u) => u.side === s && u.st === 'ok' && u.row === 2) ? 'resting' : S.wait.length ? 'coming' : ''; extra.next = rs.length ? { id: rs[0].id, type: rs[0].type } : null; }
  const b = button(does, costOf(B, s, kind, l), S.cp, secs(B, readyAt(B, s, kind, l)), ORD[kind].cd / TPS, field, extra);
  if (kind === 'loose' && b.why === 'field') b.none = B.units.some((u) => u.side === s && u.lane === l && u.st === 'ok' && u.row < 2 && T(u).cls === 'rng') ? 'no target' : 'no bows';      // for the button itself, which has no room for a sentence
  if (b.why === 'cost') b.off = 'That takes ' + b.cost + ' Command. You have it in ' + sec(b.short / rateOf(S)) + '.';
  return b;
}
function spellButton(B, s, kind, l) {
  const S = B.sides[s], cost = emberCost(B, s, kind, l), no = B.phase === 'deploy' ? SAY.notBegun : spellRefusal(B, s, kind, l), wait = secs(B, S.spellCd);
  const field = no && no !== SAY.noEmber && no !== SAY.brand ? no : null;
  const b = button(kind, cost, S.ember, wait, K.SPELL_CD / TPS, field, { ember: true, on: kind === 'ward' && B.lanes[l].ward[s] > B.tick });
  if (b.why === 'wait') b.off = 'The brand is cooling. It burns again in ' + sec(wait) + '.';
  else if (b.why === 'cost') b.off = 'That takes ' + cost + ' Ember, and you ' + (S.emberSpent > 0 ? 'have ' + (S.ember || 'none') + ' left.' : 'brought ' + (S.ember || 'none') + '.');
  // a price that is not the usual one says why, on the button and in the reason it is refused
  const more = cost - emberCost(B, s, kind, 9);
  if (more > 0) { b.note = 'The cold there makes it dearer by ' + more + '.'; if (b.why === 'cost') b.off += ' ' + b.note; }
  return b;
}
export function orderInfo(B, s) {
  const S = B.sides[s];
  return {
    cp: S.cp, cpMax: S.cpMax, ember: S.ember, lanes: LANES.map((l) => {
      const out = { lane: l, name: LANE_NAME[l] };
      for (const k in ORD) out[k] = orderButton(B, s, k, l);
      for (const k in SPELLS) out[k] = spellButton(B, s, k, l);
      if (S.drake) {
        const no = B.phase === 'deploy' ? SAY.notBegun : drakeRefusal(B, s, l), wait = secs(B, S.drake.cd);
        out.drake = button('drake', 0, 1, S.drake.passes > 0 ? wait : 0, K.DRAKE_CD / TPS, no && no !== SAY.drakeWheeling ? no : null, { on: false, left: S.drake.passes });
        if (out.drake.why === 'wait') out.drake.off = 'The dragon is coming round. ' + sec(wait).replace(/^./, (c) => c.toUpperCase()) + ' more.';
      }
      return out;
    }),
  };
}

// What the setup screen may show of the other side. scout: 0 only the count, 1 the front line, 2 both lines and the
// commander's habit, 3 everything. Men are rounded to tens, as a scout would tell them.
export function seenOf(B, s, scout) {
  const us = B.units.filter((u) => u.side === s), show = (u) => (u.row === 0 && scout >= 1) || (u.row === 1 && scout >= 2) || scout >= 3;
  return {
    count: us.length + B.sides[s].wait.length, habit: scout >= 2 ? HABIT[B.sides[s].persona] : null,
    units: us.filter((u) => u.row !== 2).map((u) => ({ lane: u.lane, row: u.row, type: show(u) ? u.type : null, men: show(u) ? Math.round(u.men / 10) * 10 : null })),
    reserve: us.filter((u) => u.row === 2).map((u) => (show(u) ? u.type : null)),
  };
}
export const deployed = (B, s) => {        // the slots of layout(), as they stand: numbers are places in that side's list
  const us = B.units.filter((u) => u.side === s), at = (row) => LANES.map((l) => { const i = us.findIndex((u) => u.lane === l && u.row === row); return i < 0 ? null : i; });
  const f = at(0), sp = at(1);
  // a formation may leave a lone bow company in support of nobody; it walks forward at the first horn, so show it in front
  for (const l of LANES) if (f[l] === null && sp[l] !== null) { f[l] = sp[l]; sp[l] = null; }
  return {
    form: B.sides[s].form, front: f, support: sp, reserve: us.map((u, i) => [u, i]).filter((x) => x[0].row === 2).sort((a, b) => a[0].q - b[0].q).map((x) => x[1]),
    units: us.map((u, n) => ({ n, src: u.src, type: u.type, name: TYPES[u.type].name, men: Math.round(u.men), full: u.men0, xp: u.xp })), column: B.sides[s].wait.length, max: { reserve: G.RESERVE_MAX },
  };
};
