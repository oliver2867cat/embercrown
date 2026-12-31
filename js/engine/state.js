// New games, and checking and upgrading saves. Each rules module builds its own slice of the state in an
// init() it registers with core.js; newGame() runs whichever modules have been imported.
import { VERSION, runInits, emit } from './core.js';
import { seedRng, hashSeed } from './rng.js';

export const STYLES = ['king', 'queen', 'sovereign'];
export const VOWS = ['shield', 'restorer', 'keeper'];
export const DIFFICULTIES = ['story', 'standard', 'iron'];
export const DEFAULT_NAMES = { king: 'Edric', queen: 'Elowen', sovereign: 'Ellis' };
export const DEFAULT_OPTS = { name: DEFAULT_NAMES.sovereign, style: 'sovereign', house: 'Aldane', sigil: 'crown', vow: null, difficulty: 'standard' };

// names are shown everywhere and stored in the save: keep them short and free of markup and token braces
export function cleanName(s, fallback) {
  const out = String(typeof s === 'string' || typeof s === 'number' ? s : '').replace(/[{}<>\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16).replace(/[\uD800-\uDBFF]$/, '').trim();          // never half of a character
  return out || fallback;
}

export function normOpts(opts) {
  const o = opts || {};
  const style = STYLES.indexOf(o.style) >= 0 ? o.style : DEFAULT_OPTS.style;
  const name = cleanName(o.name, DEFAULT_NAMES[style]);
  const house = cleanName(o.house, DEFAULT_OPTS.house);
  let seed = o.seed;
  if (typeof seed === 'string') seed = hashSeed(seed);
  if (typeof seed !== 'number' || !isFinite(seed)) seed = hashSeed(name + '|' + house);
  return {
    name, house, style,
    sigil: typeof o.sigil === 'string' && /^[a-z0-9_-]{1,24}$/.test(o.sigil) ? o.sigil : DEFAULT_OPTS.sigil,
    vow: VOWS.indexOf(o.vow) >= 0 ? o.vow : null,
    difficulty: DIFFICULTIES.indexOf(o.difficulty) >= 0 ? o.difficulty : DEFAULT_OPTS.difficulty,
    seed: (seed >>> 0) || 1,
  };
}

// opts: { name, style, house, sigil, vow, difficulty, seed }. The interface passes a random seed; the engine never
// invents one from a clock. The same opts always give the same game.
export function newGame(opts) {
  const o = normOpts(opts);
  const S = {
    v: VERSION, seed: o.seed, rng: 0, nextId: 0, t: 0,
    opts: { name: o.name, style: o.style, house: o.house, sigil: o.sigil, vow: o.vow, difficulty: o.difficulty },
    flags: {}, stats: {}, chronicle: [],      // shared by every module; all other slices come from the inits
  };
  seedRng(S, o.seed);
  runInits(S, o);
  return S;
}

// null if obj looks like a save this build can open, else a sentence saying why not
export function validSave(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return 'The save is empty or unreadable.';
  if (typeof obj.v !== 'number') return 'The save has no version.';
  if (obj.v > VERSION) return 'The save comes from a newer version of the game.';
  if (typeof obj.t !== 'number' || obj.t < 0 || obj.t !== Math.floor(obj.t)) return 'The save has no valid date.';
  if (typeof obj.rng !== 'number') return 'The save has lost its dice.';
  if (!obj.opts || typeof obj.opts.name !== 'string') return 'The save has no ruler.';
  const problems = [];
  emit('validate', obj, problems);          // modules may push sentences about their own slices
  return problems.length ? problems[0] : null;
}

// Bring an older or partly filled save up to this build: fields that newer modules expect are filled in from a
// fresh game with the same options, and nothing that is already there is overwritten. Returns the same object.
export function migrate(obj) {
  const from = obj.v;
  const fresh = newGame(Object.assign({}, obj.opts, { seed: obj.seed }));
  fillMissing(obj, fresh);
  obj.v = VERSION;
  emit('migrate', obj, { from });           // modules may repair or convert their own slices
  return obj;
}

// Lists that happen to be written as objects: what is not in them is not missing, it is not there. A province that has lost
// its farm must not get the farm of the first day back.
const LISTS = ['b', 'flags', 'chose', 'seenEv'];
// copy keys that are missing in target from template, going into plain objects but never into arrays or such lists
export function fillMissing(target, template) {
  for (const k of Object.keys(template)) {
    const tv = template[k];
    if (target[k] && LISTS.indexOf(k) >= 0) continue;
    if (target[k] === undefined) { target[k] = JSON.parse(JSON.stringify(tv === undefined ? null : tv)); continue; }
    if (tv && typeof tv === 'object' && !Array.isArray(tv) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
      fillMissing(target[k], tv);
    }
  }
  return target;
}
