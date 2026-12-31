// Making a battle, the order of battle, and the four formations.
import { TYPES, K, G, COMMAND, WALL, XP, DT, DIFF, PERSONA, FORMS } from '../data/combat.js';
import { SAY } from '../data/battle-lines.js';
import { rr, setDepth, morCap, defPost, lineAt, keeps } from './core.js';

// ---------- building a battle ----------
export function createBattle(cfg) {
  const stand = cfg.kind === 'stand', waves = (cfg.script || []).filter((x) => x.kind === 'wave').length;      // the last stand: no retreat, a later breaking point, first light instead of dusk
  const B = {
    v: 1, rng: (cfg.seed | 0) || 1, tick: 0, phase: 'deploy',
    set: {
      terrain: cfg.terrain || 'plains', weather: cfg.weather || 'clear', kind: cfg.kind || 'field',
      attacker: cfg.attacker === undefined ? 0 : cfg.attacker, diff: cfg.diff === undefined ? 1 : cfg.diff,
      tMax: cfg.tMax || (stand ? K.DAY_STAND : cfg.wall ? K.DAY_WALL : K.DAY_FIELD) + K.DAY_EACH * cfg.sides.reduce((n, c) => n + Math.max(0, c.units.length - G.FIELD_MAX), 0),
      wall: null, turn: Math.abs((cfg.seed | 0) % 6), mortal: !!cfg.mortal || stand,
      breakAt: cfg.breakAt || cfg.sides.map((c, i) => (PERSONA[c.persona || 'captain'].grey ? (waves ? K.STAND_EBB : K.GREY_EBB) : stand && i !== (cfg.attacker || 0) ? K.STAND_AT : K.BREAK_AT)),
    },
    sides: [], units: [], lanes: [], pend: [], tale: [], script: cfg.script ? JSON.parse(JSON.stringify(cfg.script)) : [], res: null,
  };
  for (let l = 0; l < 3; l++) B.lanes.push({ cd: [{}, {}], ward: [0, 0], fire: 0, looseT: [-999, -999], plug: [0, 0], blow: [null, null], calm: [0, 0], trap: [0, 0] });
  if (stand) B.set.lines = cfg.wall ? [0, 0, 0] : [1, 1, 1];          // no walls: they begin in the streets
  if (waves) B.wave = { n: 1, of: waves + 1, val: 0, hush: 0 };
  if (cfg.wall) {
    const lv = cfg.wall.level, hp = cfg.wall.hp || [WALL.HP[lv], WALL.HP[lv] * WALL.GATE, WALL.HP[lv]];
    const ws = cfg.wall.side === undefined ? 1 - B.set.attacker : cfg.wall.side;
    const stout = (((cfg.sides[ws].cmd || {}).traits || []).indexOf('castellan') >= 0 ? 1.25 : 1) * (cfg.stout || 1);
    B.set.wall = { side: ws, level: lv, hp: hp.map((x) => x * stout), max: [WALL.HP[lv] * stout, WALL.HP[lv] * WALL.GATE * stout, WALL.HP[lv] * stout], scale: [0, 0, 0], climb: [0, 0, 0], open: 0, yard: 0 };
  }
  for (let s = 0; s < 2; s++) {
    const c = cfg.sides[s], cmd = c.cmd || {};
    const skill = cmd.skill === undefined ? 3 : cmd.skill;
    const d = DIFF[B.set.diff];
    const S = {
      name: c.name || (s ? 'enemy' : 'player'), persona: c.persona || 'captain',
      cmd: { skill, traits: (cmd.traits || []).slice(), lane: 1, st: 'ok', exposed: 0 },
      cp: Math.min(COMMAND.MAX, COMMAND.START + COMMAND.START_PER_SKILL * skill), cpMax: COMMAND.MAX,
      regen: (COMMAND.REGEN + COMMAND.REGEN_PER_SKILL * skill) * DT * (c.ai ? d.regen : 1),
      ember: c.ember || 0, emberSpent: 0, spellCd: 0, cd: {}, val0: 0, lost: 0, orders: 0,
      form: c.slots ? null : c.formation || 'shield',               // the formation as given, null once placed by hand
      owner: c.owner || '', brokeT: -999, going: 0,                // whose it is (names); the last company that ran; how long it has been beaten
      mor: (c.mor || 0) + (s === 0 && !c.ai ? d.playerMor : 0) + ((cmd.traits || []).indexOf('beloved') >= 0 ? 8 : 0),
      atk: c.atk || 1, def: c.def || 1, tire: c.tire || 1,
      drake: c.drake ? { passes: c.drake, wounds: 0, cd: 0 } : null,
      mark: 0, deep: 0, wait: [], waitT: 0, n: 0,                                   // the column behind the field (see arrivals)
      ai: c.ai ? { intent: null, next: K.FORM - 10, hold: [0, 0, 0], n: 0, past: [], only: c.aiOnly || null } : null,
    };
    if (cmd.kept) S.cmd.kept = true;
    if (cmd.prize) S.cmd.prize = true;
    B.sides.push(S);
  }
  for (let s = 0; s < 2; s++) {
    const c = cfg.sides[s];
    const us = c.units.slice(0, G.FIELD_MAX).map((sp) => addUnit(B, s, sp));
    for (const sp of c.units.slice(G.FIELD_MAX)) {
      const t = TYPES[sp.type], men = Math.min(t.men, sp.men === undefined ? t.men : sp.men);
      B.sides[s].wait.push({ id: sp.id === undefined ? null : sp.id, type: sp.type, men, xp: sp.xp || 0 }); B.sides[s].val0 += t.val * men / t.men;
    }
    const slots = c.slots || formation(c.formation || 'shield', us.map((u) => u.type));
    place(B, s, us, slots, c.hold || [false, false, false]);
  }
  if (waves) B.wave.val = B.sides[B.set.attacker].val0;
  return B;
}
// Deployment: a preset name, or { front: [n, n, n], support: [n, n, n], reserve: [n, ...] } where n is the unit's place
// in its side's list and null an empty slot. Returns null or a sentence. Then begin().
const LANES = [0, 1, 2];
export function layout(B, s, x) {
  if (B.phase !== 'deploy') return SAY.begun;
  const us = B.units.filter((u) => u.side === s), at = (a, l) => (a && a[l] !== null && a[l] !== undefined ? a[l] : null);
  let slots = x;
  if (typeof x === 'string') {
    if (FORMS.indexOf(x) < 0) return SAY.noForm;
    slots = formation(x, us.map((u) => u.type));
  } else {
    if (!x || typeof x !== 'object') return SAY.noForm;
    const seen = {}, res = Array.isArray(x.reserve) ? x.reserve : [], put = LANES.map((l) => at(x.front, l)).concat(LANES.map((l) => at(x.support, l)), res);
    let n = 0;
    for (const i of put) {
      if (i === null || i === undefined) continue;
      if (typeof i !== 'number' || !us[i] || seen[i]) return SAY.onePlace;
      seen[i] = 1; n++;
    }
    if (n !== us.length) return SAY.allPlaced;
    if (res.length > G.RESERVE_MAX) return SAY.fourReserve;
    if (LANES.every((l) => at(x.front, l) === null)) return SAY.someFront;
    for (const l of LANES) if (at(x.support, l) !== null && at(x.front, l) === null) return SAY.frontFirst;
    slots = { front: x.front, support: x.support || [], reserve: res.filter((i) => i !== null && i !== undefined) };
  }
  B.sides[s].form = typeof x === 'string' ? x : null;
  for (const u of us) { u.lane = -1; u.row = 2; u.q = 0; u.post = 'hold'; u.pt = 0; setDepth(u, G.RESERVE); }
  place(B, s, us, slots, [false, false, false]);
  return null;
}
export function begin(B) { if (B.phase === 'deploy') B.phase = 'fight'; }
export function addUnit(B, s, sp, counted) {
  const t = TYPES[sp.type], xp = Math.min(3, Math.floor(sp.xp || 0)), S = B.sides[s];       // xp may be fractional; the tier is its whole part
  const fear = B.sides[1 - s].cmd.traits.indexOf('butcher') >= 0 ? 5 : 0;
  const men = Math.min(t.men, sp.men === undefined ? t.men : sp.men);
  const u = {
    i: B.units.length, id: (s ? 'e' : 'p') + S.n++, src: sp.id === undefined ? null : sp.id, side: s, type: sp.type, xp, xp0: sp.xp || 0,
    men, men0: t.men, start: men, morMax: t.mor ? (t.mor + XP.mor * xp + S.mor - fear) * rr(B, K.NERVE_LO, K.NERVE_HI) : 0, mor: 0, fat: 0,
    lane: -1, row: 2, q: 0, y: 0, st: 'ok', post: 'hold', pt: 0, run: 0, fell: 0, reload: 0, fireT: -999,
    day: rr(B, K.DAY_LO, K.DAY_HI), luck: rr(B, K.TIDE_LO, K.TIDE_HI), sup: 0, dis: 0, hes: 0, unb: 0, dbl: 0, surge: 0, open: 0, brave: 0, self: 0, dest: 0, rest: 0, tele: 0, t0: 0, again: 0, leave: 0,
    shotT: -999, meleeT: -999, flankT: -999, coldT: -999, mvT: -999, fallT: -999, tgt: -1, lossT: 0, lossM: 0, lossB: 0, blame: null, dealtT: 0, kills: 0, wav: 0,
    ev: t.evade || 0,
  };
  u.mor = morCap(u);
  setDepth(u, G.RESERVE);
  B.units.push(u);
  if (!counted) S.val0 += t.val * men / t.men;
  return u;
}
function place(B, s, us, slots, hold) {
  for (let l = 0; l < 3; l++) {
    const f = slots.front[l], sp = slots.support[l];
    if (f !== null && f !== undefined) { const u = us[f]; u.lane = l; u.row = 0; setDepth(u, lineAt(B, s, l) || G.FRONT); u.post = hold[l] || keeps(B, s) ? 'hold' : defPost(u); u.pt = -K.BRACE_SET; }
    if (sp !== null && sp !== undefined) { const u = us[sp]; u.lane = l; u.row = 1; setDepth(u, G.SUPPORT - G.FRONT + (lineAt(B, s, l) || G.FRONT)); u.post = defPost(u); }
  }
  (slots.reserve || []).forEach((i, q) => { const u = us[i]; u.lane = -1; u.row = 2; u.q = q; setDepth(u, G.RESERVE); });
}

// What a preset comes to with the companies there are: { line, none: without any horse, one: with a single company of it }
export function planLine(F, types) {
  const n = types.filter((t) => TYPES[t].cls === 'cav').length;
  return (n === 0 && F.none) || (n === 1 && F.one) || F.line;
}
// Formation presets: take the list of unit types, return slot indexes. Pure and deterministic.
export function formation(name, types) {
  const idx = types.map((_, i) => i);
  const tough = (i) => { const t = TYPES[types[i]]; return t.def * t.men * (t.mor || 70) * (t.cls === 'inf' || t.cls === 'hol' ? 1 : 0.5); };
  const by = (f) => (a, b) => f(b) - f(a) || a - b;
  const line = idx.filter((i) => ['inf', 'hol'].includes(TYPES[types[i]].cls) && !TYPES[types[i]].pall).sort(by(tough));
  const cav = idx.filter((i) => TYPES[types[i]].cls === 'cav').sort(by((i) => TYPES[types[i]].chg));
  const rng = idx.filter((i) => TYPES[types[i]].cls === 'rng').sort(by((i) => TYPES[types[i]].mis));
  const back = idx.filter((i) => TYPES[types[i]].cls === 'eng' || TYPES[types[i]].pall);
  const front = [null, null, null], supp = [null, null, null], used = new Set();
  const put = (arr, l, i) => { if (i === undefined || used.has(i) || arr[l] !== null) return false; arr[l] = i; used.add(i); return true; };
  const next = (pool) => pool.find((i) => !used.has(i));
  if (name === 'hammer') {            // anvil left and centre, cavalry hammer on the right
    put(front, 2, next(cav)); put(front, 1, next(line)); put(front, 0, next(line)); put(supp, 2, next(cav));
    put(supp, 0, next(rng)); put(supp, 1, next(rng)); put(supp, 1, next(back));
  } else if (name === 'horns') {      // cavalry on both wings with foot behind them, bows behind the centre
    put(front, 0, next(cav)); put(front, 2, next(cav)); put(front, 1, next(line));
    put(supp, 0, next(line)); put(supp, 2, next(line)); put(supp, 1, next(back)); put(supp, 1, next(rng));
  } else if (name === 'deep') {       // two best foot stacked in the centre
    put(front, 1, next(line)); put(supp, 1, next(line)); put(front, 0, next(line)); put(front, 2, next(line));
    put(supp, 0, next(rng)); put(supp, 2, next(rng));
  } else {                            // 'shield': foot in front, bows behind the wings, horse in reserve
    put(front, 1, next(line)); put(front, 0, next(line)); put(front, 2, next(line));
    put(supp, 0, next(rng)); put(supp, 2, next(rng)); put(supp, 1, next(back)); put(supp, 1, next(rng));
  }
  // fill any empty front with what is left (foot, then horse, then bows), then supports (engines, bows, foot)
  for (const l of [1, 0, 2]) if (front[l] === null) put(front, l, next(line) ?? next(cav) ?? next(rng) ?? next(back));
  for (const l of [1, 0, 2]) if (supp[l] === null && front[l] !== null) put(supp, l, next(back) ?? next(rng) ?? (name === 'deep' || name === 'shield' ? next(line) : undefined));
  const rest = idx.filter((i) => !used.has(i));
  const order = (i) => { const c = TYPES[types[i]].cls; return c === 'inf' || c === 'hol' ? 0 : c === 'cav' ? 1 : 2; };   // foot go first to plug a gap
  rest.sort((a, b) => order(a) - order(b) || a - b);
  const reserve = rest.slice(0, 4);
  for (const i of rest.slice(4)) { for (const l of [1, 0, 2]) if (supp[l] === null) { supp[l] = i; break; } }
  return { front, support: supp, reserve };
}
