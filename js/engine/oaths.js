// Oaths: the register that data/oaths.js fills, and the rules: swearing, watching, falling due, keeping and breaking.
import { init, step, on, effect, emit, raise, say, tell, cue, chron, applyEffects, describeEffects, when } from './core.js';
import { HOUSE } from './data/houses.js';

export const OATHS = Object.create(null);

// def: { id, to, title, text, term | at, early?, mark?(S, ctx), check(S, o) -> { state, progress, note }, kept: [effects], broken: [effects],
// due?: decisionId }. What each field means is written at the top of data/oaths.js.
export function oath(def) {
  if (!def || !def.id) throw new Error('oath without an id');
  if (OATHS[def.id]) throw new Error('duplicate oath: ' + def.id);
  OATHS[def.id] = def;
  return def;
}

const TO = { commons: 'the Commons', lords: 'the Lords', keepers: 'the Keepers' };
export const swornTo = def => TO[def.to] || (HOUSE[def.to] ? HOUSE[def.to].name : 'the realm');
const openOath = (S, id) => (S.oaths || []).filter(o => o.id === id && o.status === 'open')[0] || null;
const valid = k => e => (OATHS[e[k]] ? null : 'unknown oath: ' + e[k]);

init(405, 'oaths', S => { S.oaths = []; });

effect('oath', {
  valid: valid('oath'),
  describe: (S, e) => (OATHS[e.oath] ? { text: 'Oath: ' + OATHS[e.oath].title, tone: 'oath', icon: 'oath', about: OATHS[e.oath].about } : null),
  apply(S, e, ctx, ev) {
    const d = OATHS[e.oath];
    if (!d || openOath(S, e.oath)) return;
    S.oaths.push({ id: d.id, made: S.t, due: d.at !== undefined ? d.at : typeof d.term === 'number' ? S.t + d.term : null, mark: d.mark ? d.mark(S, ctx) : null, status: 'open' });
    chron(S, 'You swore an oath to ' + swornTo(d) + ': \u201C' + d.text + '\u201D', 'oath');
    cue(ev, 'oath');
  },
});
for (const [key, status] of [['keepOath', 'kept'], ['breakOath', 'broken']]) effect(key, {
  valid: valid(key),
  describe: (S, e) => (openOath(S, e[key]) ? { text: 'Oath ' + status + ': ' + OATHS[e[key]].title, tone: status === 'kept' ? 'good' : 'bad', icon: 'oath' } : null),
  apply(S, e, ctx, ev) { const o = openOath(S, e[key]); if (o) settle(S, o, status, ev); },
});

// oath: these are never added into the signs of the answer that brought it about (counted() in court.js)
const signsOf = (S, d, status) => [{ text: 'Oath ' + status + ': ' + d.title, tone: status === 'kept' ? 'good' : 'bad', icon: 'oath', unseen: true, oath: true }]
  .concat(describeEffects(S, d[status] || [], {}).map(c => Object.assign({ unseen: true, oath: true, why: status === 'kept' ? 'For the oath you kept.' : 'For the oath you broke.' }, c)));
// An oath ends one way or the other, and everybody hears of it. Inside a decision the outcome card tells it (the cue
// carries the chips); while the season turns, the dawn report does; otherwise a line on the screen.
export function settle(S, o, status, ev) {
  const d = OATHS[o.id], good = status === 'kept', list = d[status] || [];
  o.status = status; o.ended = S.t;
  const chips = signsOf(S, d, status);
  S.stats[good ? 'oathsKept' : 'oathsBroken'] = (S.stats[good ? 'oathsKept' : 'oathsBroken'] || 0) + 1;
  applyEffects(S, list, { oath: o.id }, ev);
  const line = (good ? 'You kept your oath to ' : 'You broke your oath to ') + swornTo(d) + ': ' + d.title + '.';
  chron(S, line, 'oath');
  if (S.dawn) tell(ev, line, good ? 'good' : 'bad', 'oath'); else if (!S.outcome) say(ev, line, good ? 'good' : 'bad');
  cue(ev, good ? 'oath' : 'oathbreak', { chips });
  emit('oath', S, { id: o.id, status }, ev);
}
const judge = (S, o) => { try { return OATHS[o.id].check(S, o) || {}; } catch (e) { return {}; } };

// Whatever is broken is broken at once; what can be kept early is kept as soon as it is true.
export function watchOaths(S, ev) {
  for (const o of (S.oaths || []).slice()) {
    if (o.status !== 'open' || !OATHS[o.id]) continue;
    const r = judge(S, o);
    if (r.state === 'broken') settle(S, o, 'broken', ev);
    else if (r.state === 'kept' && OATHS[o.id].early) settle(S, o, 'kept', ev);
  }
}
on('ember', (S, x, ev) => watchOaths(S, ev));
on('war', (S, x, ev) => watchOaths(S, ev));
on('conquest', (S, x, ev) => watchOaths(S, ev));
on('fieldClear', (S, x, ev) => watchOaths(S, ev));
on('peace', (S, x, ev) => watchOaths(S, ev));

// Somebody may have gone home after that day, or taken a town: whatever that kept or broke stands in the news of the same season, and not on
// the next card at court.
step(899, 'oaths, before the court', (S, ev) => { if (!S.over) watchOaths(S, ev); });

// The day of reckoning for an oath with a date comes as its season begins: at the end of the one before it.
step(400, 'oaths', (S, ev) => {
  watchOaths(S, ev);
  for (const o of S.oaths.slice()) {
    if (o.status !== 'open' || o.due === null || S.t + 1 < o.due || !OATHS[o.id]) continue;
    const d = OATHS[o.id];
    if (d.due) {
      raise(S, d.due, { oath: o.id }, true, ev);
      if ((S.court || []).some(c => c.id === d.due)) continue;      // its scene settles it
    }
    settle(S, o, judge(S, o).state === 'kept' ? 'kept' : 'broken', ev);
  }
});
// at the end of the reign, whatever still stands is judged as it stands
export function settleAll(S, ev) {
  for (const o of (S.oaths || []).slice()) if (o.status === 'open' && OATHS[o.id]) settle(S, o, judge(S, o).state === 'kept' ? 'kept' : 'broken', ev);
}
// What would a war on this house break? The signs of it, for whoever is about to declare one.
export function warBreaks(S, h) {
  const T = Object.assign({}, S, { houses: Object.assign({}, S.houses, { [h]: Object.assign({}, S.houses[h], { status: 'war' }) }) });
  return (S.oaths || []).filter(o => o.status === 'open' && OATHS[o.id] && judge(S, o).state !== 'broken' && judge(T, o).state === 'broken').reduce((l, o) => l.concat(signsOf(S, OATHS[o.id], 'broken')), []);
}
// Would drawing on the fire break a promise? Returns the oaths, for warnings.
export const emberOaths = S => (S.oaths || []).filter(o => o.status === 'open' && OATHS[o.id] && ['cold_year', 'stag_oath', 'cold_crown'].indexOf(o.id) >= 0).map(o => OATHS[o.id]);

// ---------------------------------------------------------------------------------------- for the screens
const GO = { commons: 'seg:realm:overview', lords: 'seg:realm:overview', keepers: 'seg:realm:overview' };
function standing(S, o, r) {
  const left = o.due === null ? null : o.due - S.t;
  if (left !== null && left <= 1) return { word: 'Due now', tone: r.state === 'kept' ? 'good' : 'due' };
  if (r.state === 'kept') return { word: 'On course', tone: 'good' };
  if (left === null) return { word: (S.flags.act || 1) >= 3 ? 'At risk' : 'Not yet', tone: (S.flags.act || 1) >= 3 ? 'warn' : 'neutral' };
  return left === 2 ? { word: 'At risk', tone: 'warn' } : { word: 'Due in ' + left + ' seasons', tone: 'neutral' };
}
// open ones first, the coronation vow on top, then by the day they fall due; then the kept and the broken, newest first
export function oathInfo(S) {
  const all = (S.oaths || []).filter(o => OATHS[o.id]).map(o => {
    const d = OATHS[o.id], open = o.status === 'open', r = open ? judge(S, o) : {}, vow = o.id.indexOf('vow_') === 0;
    return {
      id: o.id, vow, to: d.to, toName: swornTo(d), title: d.title, text: d.text, status: o.status, made: when(o.made), madeT: o.made, due: o.due,
      left: open && o.due !== null ? Math.max(0, o.due - S.t) : null, ended: o.ended === undefined ? null : when(o.ended), endedT: o.ended === undefined ? null : o.ended,
      progress: open ? r.progress || 0 : o.status === 'kept' ? 1 : 0, note: r.note || '', state: r.state || o.status,
      standing: open ? standing(S, o, r) : { word: o.status === 'kept' ? 'Kept' : 'Broken', tone: o.status === 'kept' ? 'good' : 'bad' },
      kept: describeEffects(S, d.kept, {}), broken: describeEffects(S, d.broken, {}), go: o.id === 'debt_merrow' ? 'sheet:account' : GO[d.to] || (HOUSE[d.to] ? 'sheet:house:' + d.to : null),
    };
  });
  const key = o => (o.vow ? -1 : o.due === null ? 999 : o.due);
  return all.filter(o => o.status === 'open').sort((a, b) => key(a) - key(b)).concat(all.filter(o => o.status !== 'open').sort((a, b) => b.endedT - a.endedT));
}
