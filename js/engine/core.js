// The small core every rules module plugs into. No DOM, no clock, no Math.random: everything here runs under Node.
//
//   act(S, action) -> { ok: true, ev: [...] } | { err: 'sentence for the player' }
//
// Modules register:
//   action(type, { gates, check(S, a) -> string | null, run(S, a, ev), afterEnd })
//   step(order, name, fn(S, ev))            one stage of ending a season, run in ascending order
//   init(order, name, fn(S, opts))          builds its slice of a new game's state
//   effect(key, { apply(S, e, ctx, ev), describe(S, e, ctx) -> chip | null, valid(e) -> string | null })
//   custom(name, { apply, describe, valid }) effects written as { do: name, ... }
//   on(hook, fn(S, payload, ev))            loose coupling between modules; emit(hook, S, payload, ev)
//                                            (the hooks in use are listed in docs/contract.md, section 5)
//
// An action that fails its check, or throws, leaves S exactly as it was.

export const VERSION = 1;

export const ACTIONS = Object.create(null);
export const STEPS = [];
export const INITS = [];
export const EFFECTS = Object.create(null);
export const CUSTOM = Object.create(null);
const HOOKS = Object.create(null);

export function action(type, def) {
  if (ACTIONS[type]) throw new Error('duplicate action: ' + type);
  ACTIONS[type] = def;
}
export function step(order, name, fn) {
  STEPS.push({ order, name, fn });
  STEPS.sort((a, b) => a.order - b.order);
}
export function init(order, name, fn) {
  INITS.push({ order, name, fn });
  INITS.sort((a, b) => a.order - b.order);
}
export function effect(key, def) {
  if (EFFECTS[key]) throw new Error('duplicate effect: ' + key);
  EFFECTS[key] = def;
}
export function custom(name, def) {
  if (CUSTOM[name]) throw new Error('duplicate custom effect: ' + name);
  CUSTOM[name] = def;
}
export function on(hook, fn) { (HOOKS[hook] || (HOOKS[hook] = [])).push(fn); }
export function emit(hook, S, payload, ev) { for (const fn of HOOKS[hook] || []) fn(S, payload, ev); }

// ---------------------------------------------------------------------------------------------
// Gates: what the player must deal with before anything else. The first that applies wins.
//   over      the reign has ended
//   battle    a battle is being fought (S.battle)
//   aftermath a won or lost field awaits a decision (S.aftermath)
//   outcome   the result of a court decision is on screen (S.outcome)
//   defend    your lands were attacked and the battles are waiting (S.pendingBattles)
//   urgent    a court matter that cannot wait (S.court[i].urgent)
//   rule      free to rule
export function gate(S) {
  if (S.over) return 'over';
  if (S.battle) return 'battle';
  if (S.aftermath) return 'aftermath';
  if (S.outcome) return 'outcome';
  if (S.pendingBattles && S.pendingBattles.length) return 'defend';
  if (S.court && S.court.some(c => c.urgent)) return 'urgent';
  return 'rule';
}
export const GATE_MSG = {
  over: 'This reign has ended.',
  battle: 'Finish the battle first.',
  aftermath: 'Decide what follows the battle first.',
  outcome: 'Read what came of your decision first.',
  defend: 'Your lands are under attack. Answer that first.',
  urgent: 'A matter at court cannot wait.',
  rule: 'That cannot be done now.',
};

export function act(S, a, opt) {
  const def = a && ACTIONS[a.type];
  if (!def) return { err: 'That cannot be done.' };
  const g = gate(S);
  const gates = def.gates || ['rule'];
  if (gates[0] !== 'any' && gates.indexOf(g) < 0) return { err: GATE_MSG[g] };
  const why = def.check ? def.check(S, a) : null;
  if (why) return { err: why };
  const ev = [];
  const snap = opt && opt.fast ? null : JSON.stringify(S);
  try {
    def.run(S, a, ev);
    emit('acted', S, { type: a.type }, ev);
  } catch (e) {
    if (snap) restore(S, snap);
    return { err: 'Something went wrong, so nothing was changed.', bug: String((e && e.stack) || e) };
  }
  return { ok: true, ev };
}
function restore(S, snap) {
  const o = JSON.parse(snap);
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, o);
}
// would this action be accepted right now? returns null or the reason
export function why(S, a) {
  const def = a && ACTIONS[a.type];
  if (!def) return 'That cannot be done.';
  const g = gate(S), gates = def.gates || ['rule'];
  if (gates[0] !== 'any' && gates.indexOf(g) < 0) return GATE_MSG[g];
  return def.check ? def.check(S, a) : null;
}

export function runSeason(S, ev) { for (const s of STEPS) s.fn(S, ev); }
export function runInits(S, opts) { for (const i of INITS) i.fn(S, opts); }

// ---------------------------------------------------------------------------------------------
// Effects: small declarative records, e.g. { gold: -120 }, { unrest: -15, p: 'harrowdale' }, { do: 'name', ... }.
// The first key of the record that names a registered effect is its type; other keys are parameters.
export function effectKey(e) {
  if (!e || typeof e !== 'object') return null;
  if (e.do) return CUSTOM[e.do] ? 'do' : null;
  for (const k of Object.keys(e)) if (EFFECTS[k]) return k;
  return null;
}
function defOf(e) { return e.do ? CUSTOM[e.do] : EFFECTS[effectKey(e)]; }

export function applyEffect(S, e, ctx, ev) {
  const def = defOf(e);
  if (!def) throw new Error('unknown effect ' + JSON.stringify(e));
  def.apply(S, e, ctx || {}, ev || []);
}
// An effect may carry  if: (S, ctx) => boolean.  The conditions of one list are judged together, before anything in it is
// applied, so that what a card promised in its chips is what happens.
export const live = (S, list, ctx) => (list || []).filter(e => !e.if || !!e.if(S, ctx || {}));
export function applyEffects(S, list, ctx, ev) { for (const e of live(S, list, ctx)) applyEffect(S, e, ctx, ev); }

// chips for the interface: [{ text, tone: 'good' | 'bad' | 'neutral' | 'oath' | 'warn', icon }]
// told: what the effects described so far have promised, for those that share one store of room (readiness). One object for one answer.
export function describeEffects(S, list, ctx, told = {}) {
  const out = [];
  for (const e of live(S, list, ctx)) {
    const def = defOf(e);
    const d = def && def.describe ? def.describe(S, e, ctx || {}, told) : null;
    if (d) out.push.apply(out, (Array.isArray(d) ? d : [d]).map(c => (e.why && !c.why ? Object.assign({}, c, { why: e.why }) : c)).map(c => (e.sure ? Object.assign({}, c, { sure: true }) : c)));      // why: a word on what this is for, or how it came about. sure: part of the bargain, and known beforehand
  }
  return out;
}
// for tests and content checks: null if fine, else what is wrong
export function checkEffect(e) {
  if (!e || typeof e !== 'object') return 'not an object';
  if (e.do && !CUSTOM[e.do]) return 'unknown custom effect: ' + e.do;
  const def = defOf(e);
  if (!def) return 'unknown effect: ' + JSON.stringify(e);
  return def.valid ? def.valid(e) : null;
}

// ---------------------------------------------------------------------------------------------
// Small shared helpers
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
// The village has two pictures: snow on the roofs, or an evening in the harvest. From the last act on it is winter all year.
export const pictureOf = (S, scene) => (scene !== 'village' && scene !== 'farm' ? scene : ((S.flags && S.flags.act) || 1) < 3 && (scene === 'farm' ? S.t % 4 !== 3 : S.t % 4 === 1 || S.t % 4 === 2) ? 'farm' : 'village');
export const seasonOf = t => ((t % 4) + 4) % 4;                 // 0 Spring .. 3 Winter
export const yearOf = t => 1 + Math.floor(t / 4);
export const seasonName = t => SEASONS[seasonOf(t)];
export const when = t => SEASONS[seasonOf(t)] + ', Year ' + yearOf(t);
export function uid(S, prefix) { S.nextId = (S.nextId || 0) + 1; return prefix + S.nextId; }

// Things for the interface to show or play after an action. Engine code pushes these onto ev.
//   say(ev, 'Harrowdale has a new farmstead.', 'good')     a toast; tone good | bad | neutral | warn
//   cue(ev, 'coin')                                        a sound or flourish id
export const say = (ev, text, tone) => { ev.push({ t: 'toast', text, tone: tone || 'neutral' }); };
export const cue = (ev, id, data) => { ev.push(Object.assign({ t: 'cue', id }, data || {})); };
// The signs that came with a cue since ev[from] belong on the card that is being read now: a promise that this very answer has kept, or broken.
export const signsOnCard = (S, ev, from) => { if (S.outcome) for (const x of ev.slice(from)) if (x.t === 'cue' && x.chips) S.outcome.chips = S.outcome.chips.concat(x.chips); };
//   tell(ev, 'The harvest came in heavy.', 'good', 'grain')  a line for the next dawn report (season steps use this,
//                                                            never say(): step 950 gathers these into S.report.lines)
//   a fifth word names the province it is good news from: if that place is lost before the dawn, nobody is told
export const tell = (ev, text, tone, icon, p, more) => { ev.push(Object.assign({ t: 'report', text, tone: tone || 'neutral', icon: icon || null }, p ? { p } : {}, more ? { more } : {})); };

// Ask the court to put a decision before the player. events.js listens for the 'raise' hook, checks the id,
// refuses duplicates and stores ctx with the card. Safe to call when the court module is not loaded (nothing happens).
export function raise(S, id, ctx, urgent, ev) { emit('raise', S, { id, ctx: ctx || {}, urgent: !!urgent }, ev); }

// One line of the reign's Chronicle (shown in the Chronicle screen and at the end of the reign).
//   kind: 'event' | 'war' | 'oath' | 'court' | 'work' | 'omen' | 'act'
export function chron(S, text, kind) {
  if (!S.chronicle) S.chronicle = [];
  S.chronicle.push({ t: S.t, text: String(text), kind: kind || 'event' });
}
