// The odds the war table shows before a battle: one formula, fitted to the simulation. A battle that is not fought by hand
// is not decided here: it is simulated to the end (autoResolve in ../battle.js), so the odds shown are honest odds.
import { TYPES, AUTO } from '../data/combat.js';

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
