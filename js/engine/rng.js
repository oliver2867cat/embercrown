// Seeded randomness whose state lives in the save. Any object with a numeric `rng` field works
// (the campaign state S, or a battle B), so a save is plain JSON and replays are exact.

export function seedRng(o, seed) { o.rng = (seed >>> 0) || 1; return o; }

// mulberry32: one uint32 of state, good enough for games
export function rand(o) {
  let t = (o.rng = (o.rng + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const randInt = (o, n) => Math.floor(rand(o) * n);                       // 0 .. n-1
export const between = (o, a, b) => a + Math.floor(rand(o) * (b - a + 1));      // integers a .. b inclusive
export const chance = (o, p) => rand(o) < p;
export const pick = (o, arr) => (arr.length ? arr[randInt(o, arr.length)] : undefined);
export const vary = (o, x, spread) => x * (1 - spread + 2 * spread * rand(o));  // x within plus or minus spread

// pick one item with probability proportional to weightOf(item); undefined if all weights are zero
export function weighted(o, items, weightOf) {
  let total = 0;
  const w = items.map(it => { const x = Math.max(0, weightOf(it) || 0); total += x; return x; });
  if (total <= 0) return undefined;
  let r = rand(o) * total;
  for (let i = 0; i < items.length; i++) { r -= w[i]; if (r < 0) return items[i]; }
  return items[items.length - 1];
}

// a shuffled copy
export function shuffle(o, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(o, i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

// stable uint32 from a string, for deriving seeds
export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) || 1;
}
