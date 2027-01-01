// The council: who sits in which chair, how they carry themselves, what they urge, and the Whisper Ledger.
//
// SPOILER. One of them is false (S.traitor.seat). That decides exactly one thing in this file: which answer the false one
// urges when a card has something in it for their patron. Everything else (numbers, order, wording, controls, chances,
// even how long a list is) must come out the same whoever it is; tests/council.test.mjs plays the same reign three times
// to make sure. Nothing that leaves this file says or implies it.
import { action, init, step, effect, custom, on, emit, raise, say, cue, chron, clamp, when } from './core.js';
import { pick } from './rng.js';
import { fmt } from './events.js';
import { SEATS, TRAITOR_SEATS, PATRON_OF, SEAT_WORDS, FATES, PEOPLE, LIORA_ROLES, HOUSES } from './data/ids.js';
import { PERSON, holder, deputy } from './data/people.js';
import { CLUES } from './data/clues.js';
import { SEAT_INFO, BEARING, ADRIFT, LOYALTY, INQUIRY, COUNSEL_KEPT, LIORA_WORD, GENERIC } from './data/council.js';
import { lacking } from './provinces-info.js';
import { judgeInfo } from './forecasts.js';

const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const FIRST = { chancellor: 'osric', marshal: 'brannoch', whisperer: 'ilse', warden: 'thessaly' };
const SEAT_OF = Object.keys(PATRON_OF).reduce((o, s) => { o[PATRON_OF[s]] = s; return o; }, {});
const startOf = who => (own(LOYALTY.start, who) ? LOYALTY.start[who] : LOYALTY.other);
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

init(410, 'council', S => {
  S.council = {};
  for (const seat of SEATS) S.council[seat] = { who: FIRST[seat], loyalty: startOf(FIRST[seat]) };
  S.traitor = { seat: pick(S, TRAITOR_SEATS), struck: false, exposed: false, accused: null };
  S.liora = { role: 'court', house: null };
  S.inquiry = null; S.clues = []; S.counsel = {};
});

// The question is open while the ledger is, and until everybody knows.
export const asking = S => !!(S.flags && S.flags.ledger_open) && !!S.traitor && !S.traitor.exposed && !S.traitor.struck;
// Does whoever sits there still do the work the chair is for? (ledger.js asks this for the clerks and the warden)
export const working = (S, seat) => !!holder(S, seat) && S.council[seat].loyalty >= ADRIFT;

// ---------------------------------------------------------------------------------------- effects
const seatOf = (S, e, ctx, key) => { const s = e[key || 'seat']; return s === 'ctx' ? (ctx || {}).seat : s === 'traitor' ? S.traitor && S.traitor.seat : s; };
const seatsOf = (S, e, ctx) => (e.seat === 'all' ? SEATS : [seatOf(S, e, ctx)]).filter(s => holder(S, s));
const validSeat = (e, key) => (SEATS.indexOf(e[key || 'seat']) >= 0 || SEAT_WORDS.indexOf(e[key || 'seat']) >= 0 ? null : 'unknown seat: ' + e[key || 'seat']);

effect('loyalty', {
  valid: e => (typeof e.loyalty === 'number' && isFinite(e.loyalty) ? validSeat(e) : 'loyalty must be a number'),
  describe(S, e, ctx) {
    if (e.seat === 'traitor') return null;                       // never says who
    const n = Math.round(e.loyalty), who = e.seat === 'all' ? 'The council' : (holder(S, seatOf(S, e, ctx)) || {}).short;
    return who && n ? { text: who + ': loyalty ' + (n > 0 ? '+' : '-') + Math.abs(n), tone: n > 0 ? 'good' : 'bad', icon: 'loyalty' } : null;
  },
  apply(S, e, ctx) { for (const s of seatsOf(S, e, ctx)) S.council[s].loyalty = clamp(S.council[s].loyalty + Math.round(e.loyalty), 0, 100); },
});
// An empty chair remembers who sat there last and what became of them.
function empty(S, seat, fate, ev) {
  const c = S.council[seat], p = holder(S, seat);
  if (!p) return;
  S.council[seat] = { who: null, loyalty: 0, was: c.who, fate, t: S.t };
  if (S.inquiry && S.inquiry.seat === seat) S.inquiry = null;
  chron(S, p.name + ({ dead: ' is dead.', jailed: ' was taken down to the cells.', exiled: ' was put out of the gate.' }[fate] || ' left the council.'), 'court');
  emit('seat', S, { seat, who: c.who, fate }, ev);
}
// ... and whoever asked for it is told who stands in until somebody new has the chair. (Never beforehand: it would say whose chair it is.)
const vacate = (S, seat, fate, ev) => {
  empty(S, seat, fate, ev);
  cue(ev, 'step', { chips: [{ text: cap1(deputy(S, seat)) + (seat === 'warden' ? ' looks after the fire for now' : ' stands in as your ' + (seat === 'whisperer' ? 'spy' : seat)), tone: 'neutral', icon: seat }] });
};
effect('dismiss', {
  valid: e => validSeat(e, 'dismiss'),
  describe: () => null,
  apply(S, e, ctx, ev) { const s = seatOf(S, e, ctx, 'dismiss'); if (s) vacate(S, s, 'left', ev); },
});
effect('appoint', {
  valid: e => (PEOPLE.indexOf(e.appoint) >= 0 ? validSeat(e) : 'unknown person: ' + e.appoint),
  describe: () => null,                                          // the card has said so already
  apply(S, e, ctx, ev) {
    const seat = seatOf(S, e, ctx), p = PERSON[e.appoint];
    if (!seat || !p || S.council[seat].who === e.appoint) return;
    if (holder(S, seat)) empty(S, seat, 'left', ev);
    S.council[seat] = { who: e.appoint, loyalty: startOf(e.appoint), since: S.t };
    chron(S, p.name + ' took the ' + SEAT_INFO[seat].office + '\'s chair.', 'court');
    emit('seat', S, { seat, who: e.appoint, fate: null }, ev);
  },
});
// Hook 'liora' { role, house, was } lets the powers and the armies know where she has gone.
effect('liora', {
  valid: e => (LIORA_ROLES.indexOf(e.liora) < 0 ? 'unknown role: ' + e.liora : e.house === undefined || e.house === 'ctx' || HOUSES.indexOf(e.house) >= 0 ? null : 'unknown house: ' + e.house),
  describe: () => null,
  apply(S, e, ctx, ev) {
    const was = S.liora.role, house = e.house === 'ctx' ? (ctx || {}).h || null : e.house || null;
    S.liora = Object.assign({}, S.liora, { role: e.liora, house });
    emit('liora', S, { role: e.liora, house, was }, ev);
  },
});
effect('clue', {
  valid: e => (own(CLUES, e.clue) ? null : 'unknown clue: ' + e.clue),
  describe: () => null,
  apply(S, e, ctx, ev) {
    const c = own(CLUES, e.clue) ? CLUES[e.clue] : null;
    if (!c || S.clues.some(x => x.id === e.clue)) return;
    S.clues.push({ id: e.clue, t: S.t, text: fmt(S, ctx, c.text), of: c.of || null, by: c.by || null });
    cue(ev, 'clue', { chips: [{ text: 'A new note about your father\'s death', tone: 'neutral', icon: 'whispers' }] });
  },
});
custom('seat_falls', {
  valid: e => (FATES.indexOf(e.fate) < 0 ? 'unknown fate: ' + e.fate : validSeat(e)),
  describe: () => null,
  apply(S, e, ctx, ev) { const s = seatOf(S, e, ctx); if (s) vacate(S, s, e.fate, ev); },
});
custom('expose', { describe: () => null, apply(S) { S.traitor.exposed = true; S.inquiry = null; } });
custom('struck', { describe: () => null, apply(S) { S.traitor.struck = true; S.inquiry = null; } });

// ---------------------------------------------------------------------------------------- what they urge
// { [option id]: [{ seat, who, name, text }] }, whoever argues hardest first.
// A card marks its answers with  advocate  (the seat that argues for it),  advice  { seat: line }  and  agenda  (the power it
// serves). A line under the seat that serves that same power, on an answer that seat does not advocate, is the false one's.
export function urgings(S, d, ctx) {
  const out = {}, hidden = S.traitor && !S.traitor.exposed && !S.traitor.struck;
  const add = (o, seat, p) => {
    const line = o.advice && o.advice[seat], g = GENERIC[seat], n = (d.id + o.id).split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const said = fmt(S, ctx, line || g[n % g.length]);       // "child" is Thessaly's word for the ruler, and nobody else's
    (out[o.id] || (out[o.id] = [])).push({ seat, who: p.id, name: p.name, text: seat === 'warden' && p.id !== 'thessaly' ? said.replace(/, child\b/g, fmt(S, ctx, ', {grace}')) : said });
  };
  const seats = o => SEATS.slice().sort((a, b) => (o.advocate === b) - (o.advocate === a));
  for (const o of d.options) for (const seat of seats(o)) {
    const p = holder(S, seat);
    if (!p) continue;
    const served = hidden && S.traitor.seat === seat ? d.options.filter(x => x.agenda === PATRON_OF[seat])[0] : null;
    if (served) { if (served === o) add(o, seat, p); continue; }
    if (o.advocate === seat || (o.advice && o.advice[seat] && SEAT_OF[o.agenda] !== seat)) add(o, seat, p);
  }
  return out;
}
// After an answer: the last five pieces of advice from each chair, and how they took it.
export function counselled(S, d, ctx, k, labels) {
  const u = urgings(S, d, ctx), title = fmt(S, ctx, d.title);
  for (const seat of SEATS) {
    const theirs = d.options.filter(o => (u[o.id] || []).some(x => x.seat === seat));
    if (!theirs.length) continue;
    const heard = theirs.some(o => o.id === k), log = S.counsel[seat] || (S.counsel[seat] = []);
    log.push({ t: S.t, id: d.id, title, urged: labels[theirs[0].id], took: labels[k], heard });
    while (log.length > COUNSEL_KEPT) log.shift();
    S.council[seat].loyalty = clamp(S.council[seat].loyalty + (heard ? LOYALTY.heard : LOYALTY.unheard), 0, 100);
  }
}
step(410, 'council', S => {
  for (const seat of SEATS) {
    const c = S.council[seat], gap = c.who ? startOf(c.who) - c.loyalty : 0;
    if (Math.abs(gap) > LOYALTY.still) c.loyalty += Math.sign(gap) * LOYALTY.drift;
  }
});

// ---------------------------------------------------------------------------------------- looking into people
// Hook 'inquiry' { seat, n, done }: how often that has been told already, and whether there is anything left to find (events/council.js)
const looked = (S, seat) => { const b = { seat, n: 0, done: false }; emit('inquiry', S, b); return b; };
const noInquiry = (S, seat) => (S.inquiry ? 'You are having somebody looked into already.' : S.flags.asked_t === S.t ? 'Once a season is enough, or people will notice.' : !working(S, 'whisperer') ? 'You have no spy at the moment who could do it.' : looked(S, seat).done ? 'There is nothing more to find out about ' + holder(S, seat).name + '.' : lacking(S, { gold: INQUIRY.gold }));
const noAccusation = S => (S.traitor.accused === S.t ? 'You have already accused somebody this season. Wait until the next one.' : null);
const SHUT = 'There is nothing that you could look into.', NOBODY = 'That chair is empty.';
action('investigate', {
  check: (S, a) => (!asking(S) ? SHUT : SEATS.indexOf(a.seat) < 0 || !holder(S, a.seat) ? NOBODY : noInquiry(S, a.seat)),
  run(S, a, ev) {
    S.res.gold -= INQUIRY.gold;
    S.inquiry = { seat: a.seat, t: S.t };
    S.flags.asked_t = S.t;
    say(ev, 'Somebody will look into it. You will hear more next season.', 'neutral'); cue(ev, 'clue');
  },
});
action('accuse', {
  check: (S, a) => (!asking(S) ? SHUT : SEATS.indexOf(a.seat) < 0 || !holder(S, a.seat) ? NOBODY : noAccusation(S)),
  run(S, a, ev) { S.traitor.accused = S.t; raise(S, 'accuse', { seat: a.seat }, true, ev); },
});
// word comes back with the new season
step(890, 'inquiry', (S, ev) => {
  const q = S.inquiry;
  S.inquiry = null;
  if (q && asking(S) && holder(S, q.seat)) raise(S, 'inquiry', { seat: q.seat }, false, ev);
});

// ---------------------------------------------------------------------------------------- for the screens
export function bearingOf(n) {
  const i = BEARING.findIndex(b => n >= b[0]);
  return { value: n, word: BEARING[i][1], pips: BEARING.length - i };
}
export function councilInfo(S) {
  const open = asking(S);
  return SEATS.map(seat => {
    const c = S.council[seat], p = holder(S, seat), I = SEAT_INFO[seat], on = working(S, seat), reason = p ? noInquiry(S, seat) : NOBODY, L = p ? looked(S, seat) : { n: 0, done: false }, bar = p ? noAccusation(S) : NOBODY;
    return Object.assign(judgeInfo(S, seat, open), {
      seat, office: I.office, governs: I.governs, vacant: !p, who: p ? p.id : null, pron: p ? p.pron : 'they',
      name: p ? p.name : 'The chair is empty', word: p ? p.word : cap1(deputy(S, seat)) + ' speaks for it.',
      was: !p && c.was ? PERSON[c.was].name : null, fate: p ? null : c.fate || null,
      bearing: p ? bearingOf(c.loyalty) : null, working: on,
      does: on ? I.does : [I.lost], counsel: (S.counsel[seat] || []).slice().reverse().map(x => Object.assign({ when: when(x.t) }, x)),
      inquiry: open ? { cost: INQUIRY.gold, can: !reason, reason, pending: !!(S.inquiry && S.inquiry.seat === seat), before: L.n, done: L.done } : null,
      accuse: open ? { can: !bar, reason: bar } : null,
    });
  });
}
// Your sister, as she seems. Null once there is nobody to ask after.
export function familyInfo(S) {
  const L = S.liora;
  if (!L || L.role === 'dead') return null;
  const n = Number(S.flags.bond) || 0, near = ['court', 'envoy', 'commander'].indexOf(L.role) >= 0, p = PERSON.liora;
  return { who: 'liora', name: p.name, title: p.title, role: L.role, house: L.house, near, counsel: near ? judgeInfo(S, 'liora', asking(S)) : null,
    word: L.role === 'rebel' ? 'Gone, and not on good terms.' : L.role === 'wed' ? 'Married, and a long way off. She writes.' : 'She seems ' + LIORA_WORD.filter(w => n >= w[0])[0][1] + '.' };
}
// The Whisper Ledger as it is kept: what is known of that night, and then what stands under each name. It only records.
// depth 1 is a line that answers the one above it; against is the line it answers when that stands under another name.
export function ledgerInfo(S) {
  if (!S.flags.ledger_open && !S.clues.length) return null;
  const at = {};
  for (const c of S.clues) at[c.id] = c;
  const row = (c, depth) => ({ id: c.id, t: c.t, when: when(c.t), text: c.text, depth, against: c.by && at[c.by] && at[c.by].of !== c.of ? at[c.by].text : null });
  const groups = [];
  for (const of of [null].concat(SEATS)) {
    const mine = S.clues.filter(c => c.of === of), ids = mine.map(c => c.id), lines = [];
    const put = (c, depth) => { lines.push(row(c, depth)); for (const x of mine) if (x.by === c.id) put(x, 1); };
    for (const c of mine) if (!c.by || ids.indexOf(c.by) < 0) put(c, 0);
    if (lines.length || of) groups.push({ of, title: of ? PERSON[FIRST[of]].name : 'That night', office: of ? SEAT_INFO[of].office : null, lines });
  }
  return { open: asking(S), pending: S.inquiry ? S.inquiry.seat : null, groups };
}

on('migrate', S => {
  for (const seat of SEATS) if (!S.council[seat] || (S.council[seat].who && !own(PERSON, S.council[seat].who))) S.council[seat] = { who: FIRST[seat], loyalty: startOf(FIRST[seat]) };
  S.clues = S.clues.filter(c => c && own(CLUES, c.id));
});
on('validate', (S, problems) => { if (S.traitor && TRAITOR_SEATS.indexOf(S.traitor.seat) < 0) problems.push('The save has lost its council.'); });
