// The odds the war table shows before a battle: one formula, fitted to the simulation. A battle that is not fought by hand
// is not decided here: it is simulated to the end (autoResolve in ../battle.js), so the odds shown are honest odds.
import { TYPES, AUTO, STAND, G } from '../data/combat.js';

function unitValue(u, env) {
  const t = TYPES[u.type], c = t.cls, bows = c === 'rng' || c === 'eng', M = AUTO.mult;
  let x = AUTO.v[u.type] * (u.men === undefined ? 1 : u.men / t.men) * Math.pow(AUTO.xp, Math.min(3, Math.floor(u.xp || 0)));
  const m = (key) => { if (M[key]) x *= M[key]; };
  const te = env.terrain || 'plains', we = env.weather || 'clear';
  if (c === 'cav') { m(te + ':cav'); m(we + ':cav'); }
  if (bows && !(te === 'forest' && t.woodcraft)) m(te + ':bows');
  if (bows) m(we + ':bows');
  return x;
}

// side: { units: [{ type, men, xp }], skill, ember, drake, mor, atk, def }.  env: { terrain, weather, attacker: 0 | 1, wall: 0 to 3, stand }
export function strength(side, env, s, foe) {
  let S = 0;
  for (const u of side.units) S += unitValue(u, env);
  S *= 1 + AUTO.skill * ((side.skill === undefined ? 3 : side.skill) - 3);
  S *= 1 + AUTO.ember * Math.min(2, side.ember || 0) + AUTO.drake * (side.drake || 0) + AUTO.mor * (side.mor || 0);
  S *= (side.atk || 1) * (side.def || 1);
  if (foe && env.wall && s !== (env.attacker || 0)) {
    const cls = foe.units.map((u) => TYPES[u.type].cls);
    S *= env.stand ? AUTO.stand[env.wall] : cls.indexOf('hol') >= 0 ? AUTO.wall.grey[env.wall] : (cls.indexOf('eng') >= 0 ? AUTO.wall.engines : AUTO.wall.none)[env.wall];
  }
  return S;
}
export function odds(a, b, env = {}) {     // the chance that side a (index 0) wins
  const s0 = strength(a, env, 0, b), s1 = strength(b, env, 1, a);
  if (!s0 || !s1) return s0 ? 1 : 0;
  return 1 / (1 + Math.pow(s1 / s0, AUTO.k));
}

// ---------- the last stand ----------
export function holdAt(ready) {             // how often the captains hold it, at this readiness
  const H = STAND.hold, r = Math.max(0, Math.min(100, ready));
  let i = 1;
  while (i < H.length - 1 && H[i][0] < r) i++;
  const a = H[i - 1], b = H[i];
  return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]);
}
// How much each of them must be worth, for the words about this evening to be true: readiness counts everything that was
// done for it, so the same readiness is the same fight, whatever it was made of. The sum was fitted to some 9,000 battles on
// 280 different evenings (all of them near the balance). x: { me: worth of your companies on the wall, late: of those who come up,
// less the later they come, help: how many companies those are; foe, n: worth and number of all of theirs, first: worth of the
// first wave; stout, wall }.
export function standGrim(x, ready) {
  const F = STAND.fit, L = Math.log, p = holdAt(ready), me = L(Math.max(1, x.me) / 170), late = L(1 + x.late / 60), n = L(x.n / 27);
  const z = F.c + F.me * me + F.foe * L(x.foe / 300) + F.n * n + F.stout * L(x.stout / 2.2) + F.late * late + F.first * L(x.first / x.foe / 0.27) + F.nl * L((1 + x.help) / 12)
    + F.me2 * me * me + F.late2 * late * late + F.mel * me * late + F.men * me * n + F.wall[x.wall];
  return Math.max(STAND.grim[0], Math.min(STAND.grim[1], Math.exp((z - L(p / (1 - p))) / Math.max(1.5, F.grim[0] + F.grim[1] * me))));
}
export const sideValue = (units, late) => units.reduce((n, u) => n + unitValue(u, {}), 0) * (late || 1);
