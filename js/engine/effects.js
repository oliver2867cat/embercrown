// The standard effects: what a decision may do to stores, estates, provinces and flags (contract, section 6). Each says
// how it is applied, the chip the player sees, and what makes it wrong. An effect that names a province or a house that
// is gone does nothing. Ember, ash, works and Hearths are in works.js.
import { effect, CUSTOM, clamp } from './core.js';
import { pick } from './rng.js';
import { PROVINCES } from './data/provinces.js';
import { BUILDING, MAX_LEVEL, WALLS, ECON } from './data/buildings.js';
import { P_WORDS, HOUSE_WORDS, HOUSES, PATRON_OF, BUILDINGS } from './data/ids.js';
import { heldIds, lvl, status, sizeFactor, r2, moved } from './ledger.js';

export { sizeFactor };
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const alive = (S, h) => !!(S.houses && S.houses[h] && S.houses[h].alive !== false);

// ---------------------------------------------------------------------------------------- who and where
// Which provinces an effect means. 'random' and 'border' throw the dice, so call these from apply only; for a chip use
// placeName(). Named provinces are given whoever holds them.
export function provsOf(S, e, ctx) {
  const p = e.p === 'ctx' ? (ctx || {}).p : e.p, yours = heldIds(S);
  if (p === 'all') return yours;
  if (p === 'seat') return ['cinderfell'];
  if (p === 'random') return yours.length ? [pick(S, yours)] : [];
  if (p === 'border') {
    // next to an enemy; failing that, next to anybody at all
    const near = f => yours.filter(id => PROVINCES[id].adj.some(a => S.prov[a].owner !== 'player' && f(S.prov[a].owner)));
    const foes = near(o => o === 'grey' || status(S, o) === 'war'), list = foes.length ? foes : near(() => true);
    return list.length ? [pick(S, list)] : [];
  }
  return own(PROVINCES, p) && S.prov && S.prov[p] ? [p] : [];
}
export const provOf = (S, e, ctx) => provsOf(S, e, ctx)[0] || null;
// how a chip says where: " in Harrowdale", " everywhere", or null if there is no such place
export function placeName(S, e, ctx) {
  const p = e.p === 'ctx' ? (ctx || {}).p : e.p;
  if (p === 'all') return ' everywhere';
  if (p === 'random') return ' in one of your provinces';
  if (p === 'border') return ' on your border';
  if (p === 'seat' || p === 'cinderfell') return ' in your capital';
  return own(PROVINCES, p) ? ' in ' + PROVINCES[p].name : null;
}
// Which living houses an effect means. key: where its house is written ('house' unless the effect's own value is one).
export function housesOf(S, e, ctx, key) {
  const h = e[key || 'house'];
  if (h === 'all') return HOUSES.filter(x => alive(S, x));
  const id = h === 'ctx' ? (ctx || {}).h : h === 'patron' ? S.traitor && PATRON_OF[S.traitor.seat] : h;
  return own(PATRON_NAMES, id) && alive(S, id) ? [id] : [];
}
export const houseOf = (S, e, ctx, key) => housesOf(S, e, ctx, key)[0] || null;
const PATRON_NAMES = HOUSES.reduce((o, h) => { o[h] = true; return o; }, {});
export const validP = e => (P_WORDS.indexOf(e.p) >= 0 || own(PROVINCES, e.p) ? null : 'unknown province: ' + e.p);
export const validHouse = (e, key) => (HOUSE_WORDS.indexOf(e[key || 'house']) >= 0 || HOUSES.indexOf(e[key || 'house']) >= 0 ? null : 'unknown house: ' + e[key || 'house']);

// ---------------------------------------------------------------------------------------- stores
const num = (e, k) => (typeof e[k] === 'number' && isFinite(e[k]) ? null : k + ' must be a number');
const signed = n => (n > 0 ? '+' : n < 0 ? '-' : '') + Math.abs(n);
const tone = n => (n > 0 ? 'good' : n < 0 ? 'bad' : 'neutral');
const STORE = { gold: 'gold', grain: 'grain', mat: 'materials', manpower: 'manpower' };
// late sums grow with the realm, in fives (manpower in ones)
export function amount(S, e, k) {
  const n = e[k];
  if (!e.scale) return k === 'manpower' ? n : Math.round(n);
  const x = n * sizeFactor(S);
  return (k === 'manpower' ? Math.round(x) : Math.round(x / 5) * 5) || Math.sign(n) * (k === 'manpower' ? 1 : 5);
}
for (const k of Object.keys(STORE)) {
  effect(k, {
    valid: e => num(e, k),
    describe(S, e) { const n = amount(S, e, k); return { text: signed(n) + ' ' + STORE[k] + (e.all ? ', all you have' : ''), tone: tone(n), icon: k }; },       // all: settled() in court.js found less there than was asked
    apply(S, e) {
      const n = amount(S, e, k);
      if (k === 'manpower') S.manpower = Math.max(0, S.manpower + n); else S.res[k] = Math.max(0, S.res[k] + n);
    },
  });
}
effect('debt', {
  valid: e => num(e, 'debt'),
  describe(S, e) {
    const owed = S.debt ? S.debt.owed : 0;
    if (e.debt < 0 && -e.debt >= owed) return owed ? { text: 'The debt is cleared', tone: 'good', icon: 'gold' } : null;
    return { text: signed(Math.round(e.debt)) + ' debt', tone: tone(-e.debt), icon: 'gold' };
  },
  apply(S, e) { S.debt.owed = Math.max(0, S.debt.owed + Math.round(e.debt)); },
});

// ---------------------------------------------------------------------------------------- estates, honour, dread
const NAMES = { commons: 'Commons', lords: 'Lords', keepers: 'Keepers', honor: 'Honour', dread: 'Dread' };
for (const k of Object.keys(NAMES)) {
  effect(k, {
    valid: e => num(e, k),
    // dread is neither good nor bad: it is what you make of it
    describe: (S, e) => ({ text: NAMES[k] + ' ' + signed(moved(S, k, e[k])), tone: k === 'dread' ? 'neutral' : tone(e[k]), icon: k }),
    apply(S, e) {
      const o = k === 'honor' || k === 'dread' ? S : S.estates;
      if (o && typeof o[k] === 'number') o[k] = clamp(o[k] + moved(S, k, e[k]), 0, 100);
    },
  });
}

// ---------------------------------------------------------------------------------------- provinces
// each runs f on every province meant that still has people in it (the Grey's have none)
const land = (key, valid, text, f) => effect(key, {
  valid: e => valid(e) || validP(e),
  describe(S, e, ctx) { const at = placeName(S, e, ctx); return at === null ? null : text(S, e, at, ctx); },
  apply(S, e, ctx, ev) { for (const id of provsOf(S, e, ctx)) if (S.prov[id].owner !== 'grey') f(S, S.prov[id], e, id, ev); },
});
land('unrest', e => num(e, 'unrest'), (S, e, at) => ({ text: 'Unrest ' + signed(Math.round(e.unrest)) + at, tone: tone(-e.unrest), icon: 'unrest' }),
  (S, p, e) => { p.unrest = clamp(p.unrest + Math.round(e.unrest), 0, 100); });
land('pop', e => num(e, 'pop'), (S, e, at) => ({ text: signed(Math.round(e.pop * 1000)).replace(/(\d)(\d{3})$/, '$1,$2') + ' people' + at, tone: tone(e.pop), icon: 'people' }),
  (S, p, e) => { p.pop = r2(Math.max(ECON.popMin, p.pop + e.pop)); });
land('fort', e => num(e, 'fort'), (S, e, at) => ({ text: 'Walls ' + signed(Math.round(e.fort)) + at, tone: tone(e.fort), icon: 'fort' }),
  (S, p, e) => { p.fort = clamp(p.fort + Math.round(e.fort), 0, WALLS.length); if (p.build && p.build.fort && p.fort >= WALLS.length) refund(S, p); });
const building = k => e => (BUILDINGS.indexOf(e[k]) >= 0 ? null : 'unknown building: ' + e[k]);
// Where one place is meant it is known what stands there: nothing is lost that never was, and a higher level only goes back by one.
land('raze', building('raze'), (S, e, at, ctx) => {
  const p = e.p === 'ctx' ? (ctx || {}).p : e.p === 'seat' ? 'cinderfell' : e.p, n = own(S.prov || {}, p) ? lvl(S.prov[p], e.raze) : 1, B = BUILDING[e.raze];
  return n ? { text: B.name + (n > 1 ? ' back to level ' + (n - 1) : ' lost') + at, tone: 'bad', icon: B.icon } : null;
},
  (S, p, e) => { const n = lvl(p, e.raze); if (n > 1) p.b[e.raze] = n - 1; else delete p.b[e.raze]; });
// free, at once; the Work a third level needs is waived, but not the land's own terms: terrain and room
land('grant', building('grant'), (S, e, at) => ({ text: BUILDING[e.grant].name + (e.lv > 1 ? ' at level ' + e.lv : '') + at, tone: 'good', icon: BUILDING[e.grant].icon }),
  (S, p, e, id) => {
    const B = BUILDING[e.grant], n = lvl(p, e.grant);
    if ((B.terrain && B.terrain.indexOf(PROVINCES[id].terrain) < 0) || (!n && Object.keys(p.b).length >= PROVINCES[id].slots)) return;
    p.b[e.grant] = Math.min(MAX_LEVEL, Math.max(n + 1, e.lv || 0));
    if (p.build && p.build.b === e.grant && p.b[e.grant] >= MAX_LEVEL) refund(S, p);
  });
function refund(S, p) { S.res.gold += p.build.gold || 0; S.res.mat += p.build.mat || 0; p.build = null; }

// ---------------------------------------------------------------------------------------- memory: never shown
const word = k => e => (typeof e[k] === 'string' && e[k] ? null : k + ' must be a name');
effect('flag', { valid: word('flag'), describe: () => null, apply(S, e) { S.flags[e.flag] = e.v === undefined ? true : e.v; } });
effect('unflag', { valid: word('unflag'), describe: () => null, apply(S, e) { delete S.flags[e.unflag]; } });
effect('inc', { valid: word('inc'), describe: () => null, apply(S, e) { S.flags[e.inc] = (Number(S.flags[e.inc]) || 0) + (e.n === undefined ? 1 : e.n); } });

// { do: 'name', ... } goes to whoever registered that name with custom()
effect('do', {
  valid: e => (!CUSTOM[e.do] ? 'unknown custom effect: ' + e.do : CUSTOM[e.do].valid ? CUSTOM[e.do].valid(e) : null),
  describe: (S, e, ctx, told) => (CUSTOM[e.do] && CUSTOM[e.do].describe ? CUSTOM[e.do].describe(S, e, ctx || {}, told) : null),
  apply(S, e, ctx, ev) { if (!CUSTOM[e.do]) throw new Error('unknown custom effect ' + e.do); CUSTOM[e.do].apply(S, e, ctx || {}, ev || []); },
});
