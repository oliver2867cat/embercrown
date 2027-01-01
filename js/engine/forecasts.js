// What the council expects to come of an answer. Before a matter is settled the ruler sees what it costs, and hears what these people
// expect; what it does is told afterwards. How often one of them is right depends on their judgement, and nobody always is.
//
// A card gives its answers their forecasts:   council: { [seat, or liora]: [right, wrong, why] }
//   right   what a clear head expects, and what does happen          wrong   what a poor one says instead
//   why     what they had missed. Said afterwards, when they were wrong
//   [right]               whoever has nothing to go on says that they do not know, and it is not held against them
//   [null, wrong, why]    nobody could have known it: the best of them is wrong about it as well
//   [right, wrong, why, id]   it only shows on a later card: there it is said who was right, and why somebody was not
// Each of the three may be a text or (S, ctx) => text, and so may the whole.
//
// What somebody says is settled by the reign, the season, the card, the answer and the chair: it is the same however often one asks, and
// asking moves nothing. SPOILER: on an answer that serves their house the false councillor says the wrong line every time. Nothing
// that leaves this file marks it; the reader has only what was said, and what came of it.
import { action, init, on, say, cue, clamp, when } from './core.js';
import { rand, hashSeed } from './rng.js';
import { fmt } from './events.js';
import { SEATS, PATRON_OF } from './data/ids.js';
import { PERSON, LENDER, holder, deputy } from './data/people.js';
import { HOUSE } from './data/houses.js';
import { ADRIFT, JUDGE, SHRUG, STAFF } from './data/council.js';
import { lacking } from './provinces-info.js';

const VOICES = SEATS.concat(['liora']), NEAR = ['court', 'envoy', 'commander'];
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const ZERO = () => SEATS.reduce((o, s) => { o[s] = 0; return o; }, {});

init(415, 'judges', S => { S.staff = ZERO(); S.judged = {}; S.unproven = []; });
on('migrate', S => {
  if (!S.staff || typeof S.staff !== 'object') S.staff = ZERO();
  if (!S.judged || typeof S.judged !== 'object') S.judged = {};
  if (!Array.isArray(S.unproven)) S.unproven = [];
});

// Who would speak for this chair today, and how good a judge they are: null if nobody would.
export function judgementOf(S, seat) {
  if (seat === 'liora' ? NEAR.indexOf((S.liora || {}).role) < 0 : SEATS.indexOf(seat) < 0) return null;
  const sister = seat === 'liora', p = sister ? PERSON.liora : holder(S, seat), c = sister ? {} : S.council[seat] || {};
  const served = S.t - (c.since || 0), learnt = p ? (JUDGE.learns[p.id] || []).filter(n => served >= n).length : 0;
  const level = clamp((p ? JUDGE.start[p.id] || JUDGE.other : LENDER(S, seat) ? JUDGE.lent : JUDGE.other) + learnt + ((S.staff || {})[seat] || 0), 1, JUDGE.most);
  return { who: p ? p.id : 'deputy_' + seat, name: p ? p.short : cap1(deputy(S, seat)), pron: p ? p.pron : 'they', level, word: JUDGE.word[level], silent: !!p && !sister && c.loyalty < ADRIFT };
}

const part = (S, ctx, x) => (x === null || x === undefined ? '' : fmt(S, ctx, x));
// "child" is Thessaly's word for the ruler, and nobody else's
const spoken = (S, ctx, seat, who, text) => (seat === 'warden' && who !== 'thessaly' ? text.replace(/, child\b/g, fmt(S, ctx, ', {grace}')) : text);
// whoever has been found out, and still sits in the chair until sentence is passed: nobody asks them what they expect
const FALSE = { chancellor: 'osric', marshal: 'brannoch', whisperer: 'ilse' };
const caught = (S, seat) => !!S.traitor && (S.traitor.exposed || S.traitor.struck) && S.traitor.seat === seat && (S.council[seat] || {}).who === FALSE[seat];
const luck = (S, d, o, seat) => rand({ rng: hashSeed([S.seed, S.t, d.id, o.id, seat].join('|')) });
// { [option id]: [{ seat, who, name, pron, judge, text, silent, right: true | false | null, why }] }.  right: null where there is nothing to be right about.
function forecasts(S, d, ctx) {
  const out = {}, bad = S.traitor && !S.traitor.exposed && !S.traitor.struck ? S.traitor.seat : null;
  for (const o of d.options) {
    const l = out[o.id] = [];
    let C; try { C = typeof o.council === 'function' ? o.council(S, ctx || {}) : o.council; } catch (e) { C = null; }
    for (const seat of C ? VOICES : []) {
      const J = C[seat] && !caught(S, seat) && judgementOf(S, seat);
      if (!J) continue;
      const x = { seat, who: J.who, name: J.name, pron: J.pron, judge: J.word, text: '', silent: J.silent, right: null, why: '', at: null };
      if (!J.silent) {
        let L; try { L = [0, 1, 2].map(i => spoken(S, ctx, seat, J.who, part(S, ctx, C[seat][i]))); } catch (e) { continue; }      // written by many hands: a line that stumbles is not said
        const n = luck(S, d, o, seat), serves = seat === bad && o.agenda === PATRON_OF[seat] && !!L[1], knows = !!L[0] && !serves && n < JUDGE.right[J.level];
        if (!L[0] && !L[1]) continue;
        x.text = knows ? L[0] : L[1] || spoken(S, ctx, seat, J.who, fmt(S, ctx, SHRUG[seat][Math.floor(n * 997) % SHRUG[seat].length]));
        x.right = knows ? true : L[1] ? false : null;
        x.why = x.right === false ? L[2] : '';
        x.at = x.right !== null && C[seat][3] ? C[seat][3] : null;
      }
      l.push(x);
    }
  }
  return out;
}
// For the screens, before an answer is given: who speaks, and how good a judge they are. Whether it is true is nobody's business yet.
export function expected(S, d, ctx) {
  const all = forecasts(S, d, ctx), out = {};
  for (const k of Object.keys(all)) out[k] = all[k].map(x => ({ seat: x.seat, who: x.who, name: x.name, judge: x.judge, text: x.text, silent: x.silent }));
  return out;
}
// What everybody in that chair knows, said of a thing that comes back again and again (what to do with a won town): nothing to be right about
export function remark(S, ctx, seat, text) {
  const J = judgementOf(S, seat);
  return J && !J.silent ? [{ seat, who: J.who, name: J.name, judge: '', text: spoken(S, ctx, seat, J.who, fmt(S, ctx, text)), silent: false }] : [];
}
// Once an answer is given: who was right about it. It goes on their record, and their mistakes are kept with the reason.
// What only a later card can show waits for that card, and is put on the record when it is answered.
function record(S, x) {
  const r = S.judged[x.who] || (S.judged[x.who] = { right: 0, wrong: 0, misses: [] });
  r[x.right ? 'right' : 'wrong'] += 1;
  if (!x.right) { r.misses.push({ t: x.t, id: x.id, title: x.title, said: x.said, why: x.why, gain: x.gain }); while (r.misses.length > JUDGE.kept) r.misses.shift(); }
  return { right: r.right, wrong: r.wrong };
}
export function verdicts(S, d, ctx, k, title, took) {
  const o = d.options.filter(x => x.id === k)[0], all = forecasts(S, d, ctx)[k] || [];
  for (const x of S.unproven.filter(u => u.at === d.id)) record(S, x);
  S.unproven = S.unproven.filter(u => u.at !== d.id);
  return all.filter(x => x.right !== null).map(x => {
    const e = { seat: x.seat, who: x.who, name: x.name, pron: x.pron, said: x.text, right: x.right, why: x.why };
    const u = Object.assign({ t: S.t, id: d.id, title, took, gain: o.agenda || null, at: x.at }, e);
    if (!x.at) return Object.assign(e, { score: record(S, u) });
    S.unproven.push(u); while (S.unproven.length > JUDGE.waits) S.unproven.shift();
    return Object.assign(e, { right: null, why: '', wait: true });
  });
}
// On the card that shows it: who had expected this, and who had not
export const proven = (S, d) => (S.unproven || []).filter(u => u.at === d.id).map(u => ({ seat: u.seat, who: u.who, name: u.name, pron: u.pron, said: u.said, right: u.right, why: u.why, took: u.took, t: u.t, when: when(u.t) }));
// For the council's pages: how good a judge, what the record says, and what gold could do about it
// open: the question of the night on the stair is being asked. From then on a mistake also says which house it would have served.
export function judgeInfo(S, seat, open) {
  const J = judgementOf(S, seat), r = (J && S.judged[J.who]) || { right: 0, wrong: 0, misses: [] };
  if (!J) return null;
  const n = (S.staff || {})[seat] || 0, off = seat === 'liora' ? null : noStaff(S, seat);
  return {
    judge: { level: J.level, most: JUDGE.most, word: J.word, silent: J.silent }, score: { right: r.right, wrong: r.wrong }, misses: r.misses.slice().reverse().map(m => ({ when: when(m.t), title: m.title, said: m.said, why: m.why, gain: open && m.gain && HOUSE[m.gain] ? HOUSE[m.gain].name : '' })),
    staff: seat === 'liora' ? null : { n, label: STAFF[seat].label, does: STAFF[seat].does, have: n ? STAFF[seat].have : '', cost: n < JUDGE.staff.length ? JUDGE.staff[n] : null, can: !off, reason: off },
  };
}

// ---------------------------------------------------------------------------------------- better informed
// Clerks, scouts, listeners: they belong to the chair, and whoever sits there next has the use of them.
function noStaff(S, seat) {
  if (!Object.prototype.hasOwnProperty.call(STAFF, String(seat))) return 'There is no such chair.';
  const n = (S.staff || {})[seat] || 0, J = judgementOf(S, seat);
  if (n >= JUDGE.staff.length) return 'There is nobody more to be had for it.';
  return J.level >= JUDGE.most ? 'It can\'t be done any better than this.' : lacking(S, { gold: JUDGE.staff[n] });
}
action('staff', {
  check: (S, a) => noStaff(S, a.seat),
  run(S, a, ev) {
    const n = S.staff[a.seat] || 0;
    S.res.gold -= JUDGE.staff[n]; S.staff[a.seat] = n + 1;
    say(ev, STAFF[a.seat].done, 'good'); cue(ev, 'build');
  },
});
