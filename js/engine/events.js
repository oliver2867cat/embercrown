// Decisions engine. This first part is the registry that content packs import; the engine logic
// (scheduling, selection, answering, outcomes, advocacy) is added below it by the court module's builder.
import { seasonName, yearOf } from './core.js';
import { shuffle } from './rng.js';
import { PROVINCES } from './data/provinces.js';
import { HOUSE, leaderOf } from './data/houses.js';
import { seatName, calledRight } from './data/people.js';

export const DECISIONS = Object.create(null);

export function decision(def) {
  if (!def || !def.id) throw new Error('decision without an id');
  if (DECISIONS[def.id]) throw new Error('duplicate decision: ' + def.id);
  DECISIONS[def.id] = def;
  return def;
}

// The roll call of the last evening: people from this reign's petitions, named, standing on the wall (or missing from it).
//   wall({ who, when: S => boolean, text })      text: at most 22 words
export const WALL = [];
export function wall(def) {
  if (!def || !def.who || typeof def.when !== 'function' || !def.text) throw new Error('wall line needs who, when and text');
  WALL.push(def);
  return def;
}
// up to n lines that are true of this reign, one per person, always the same choice for the same reign and moment
export function wallLines(S, n) {
  const seen = Object.create(null), yes = [];
  for (const w of WALL) {
    let ok = false;
    try { ok = !!w.when(S); } catch (e) { ok = false; }
    if (ok && !seen[w.who]) { seen[w.who] = true; yes.push(w); }
  }
  const o = { rng: ((S.seed || 1) ^ (S.t * 2654435761)) >>> 0 || 1 };
  return shuffle(o, yes).slice(0, n || 4).map(w => fmt(S, {}, w.text));
}

// Fill {tokens} in a string, or call a text function. Unknown tokens are left as they are so tests can find them.
export function fmt(S, ctx, text, names) {
  if (typeof text === 'function') text = text(S, ctx || {});
  if (typeof text !== 'string') return '';
  const n = names || NAMES, said = calledRight(S, text);
  return said.replace(/\{(\w+)\}/g, (m, k, at) => {
    const v = n[k] ? n[k](S, ctx || {}) : undefined;
    if (v === undefined || v === null || v === '') return m;
    const w = String(v);
    return SENTENCE_START.test(said.slice(0, at)) ? w.charAt(0).toUpperCase() + w.slice(1) : w;
  });
}
// true when what follows begins a sentence: the start of the text, or after . ! ? and a space, with or without an opening quote
const SENTENCE_START = /(^|[.!?]["\u201d\u2019']?\s+)["\u201c\u2018']?$/;

// token -> (S, ctx) => string. Modules may add to this.
export const NAMES = {
  name: S => S.opts.name,
  title: S => ({ king: 'King', queen: 'Queen', sovereign: 'Sovereign' })[S.opts.style] || 'Sovereign',
  ruler: S => ({ king: 'king', queen: 'queen' })[S.opts.style] || 'ruler',      // the plain noun: "a worse {ruler}"
  grace: () => 'Your Grace',
  house: S => S.opts.house,
  liora: () => 'Liora',
  p: (S, c) => (PROVINCES[c.p] ? PROVINCES[c.p].name : null),
  h: (S, c) => (HOUSE[c.h] ? HOUSE[c.h].name : null),
  leader: (S, c) => (HOUSE[c.h] ? leaderOf(S, c.h) : null),
  chancellor: S => seatName(S, 'chancellor'),
  marshal: S => seatName(S, 'marshal'),
  whisperer: S => seatName(S, 'whisperer'),
  warden: S => seatName(S, 'warden'),
  debt: S => String((S.debt && S.debt.owed) || 0),
  season: S => seasonName(S.t).toLowerCase(),
  year: S => String(yearOf(S.t)),
};
