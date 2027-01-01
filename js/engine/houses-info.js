// What the screens may know of the other powers (contract section 5; ui.md 2.8). Pure. A host that is not yours is only ever
// what the marshal makes of it, never the truth itself.
import { SEASONS, seasonOf, yearOf } from './core.js';
import { PROVINCES, SEAT_OF } from './data/provinces.js';
import { HOUSE, leaderOf, ownerName } from './data/houses.js';
import { POWER, TEMPER, WANTS, WISH, regard } from './data/powers.js';
import { friendly, heldIds, tributeOf } from './ledger.js';
import { seasonsText } from './provinces-info.js';
import { armiesOf, fieldMV, mv } from './war/armies.js';
import { estimate, reckoned } from './war/intel.js';
import { envoysTo, scoreOf } from './diplomacy.js';
import { atFront, landsOf, living, restOf, restWhy, touches } from './houses.js';
import { HOUSES } from './data/ids.js';

const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const since = (S, t) => (t === null || t === undefined ? '' : ' since ' + SEASONS[seasonOf(t)].toLowerCase() + (yearOf(t) === yearOf(S.t) ? '' : ' of Year\u00A0' + yearOf(t)));
const left = (S, x) => (x.until === null || x.until === undefined ? null : Math.max(0, x.until - S.t));

export function standing(S, h) {
  const x = S.houses[h], n = left(S, x), for_ = n === null ? '' : ', ' + seasonsText(n) + ' left';
  if (x.alive === false) return 'They hold no land any more';
  return { war: 'At war with you' + since(S, x.warT), truce: 'Truce' + for_, peace: 'Peace', pact: 'Pact' + for_, ally: 'Your ally', vassal: 'Sworn to you' }[x.status] + (x.wed ? ', and joined to you by marriage' : '');
}
// Everything they have under arms, as far as anybody can tell: the shape of contract section 5, and `n` in companies
function hostOf(S, h) {
  const l = armiesOf(S, h).filter(a => !a.vanish), out = { est: [], unknown: 0, by: '', watch: null, leader: leaderOf(S, h), habit: null, exact: l.length > 0, n: 0, armies: [] };
  let seen = 0;
  for (const a of l) {
    const e = estimate(S, a.id), n = e.est.length + e.unknown;
    out.est = out.est.concat(e.est); out.unknown += e.unknown; out.by = e.by; out.habit = out.habit || e.habit; out.exact = out.exact && e.exact;
    if (e.watch !== null) { out.watch = (out.watch || 0) + e.watch; seen++; }
    out.armies.push({ id: a.id, name: a.name, at: a.at, atName: PROVINCES[a.at].name, n, leader: e.leader });
  }
  if (seen < l.length) out.watch = null;                    // the watch has not seen all of them
  out.n = out.est.length + out.unknown;
  out.line = !l.length ? 'They have nobody under arms.' : reckoned(out.n, out.by) + '.';
  return out;
}
// the reasons add up to the number: what they lean on, and last what has passed between you that time will wear away
function reasons(S, h) {
  const x = S.houses[h], l = restWhy(S, h).map(w => ({ text: w.text, n: Math.round(w.n) })).filter(w => w.n), rest = x.rel - l.reduce((n, w) => n + w.n, 0);
  if (rest) l.push({ text: Math.abs(rest) < 4 ? 'Small things' : rest > 0 ? 'What you have done for them lately' : 'What has passed between you lately', n: rest });
  return l.sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
}
// would they say yes to a truce, if it were offered today?
const ready = (S, h) => { const s = scoreOf(S, h, 'truce'); return s.lines.reduce((n, l) => n + l.n, 0) >= s.need; };
function wantsOf(S, h) {
  const x = S.houses[h], F = x.flags, w = F.wish;
  if (x.alive === false) return '';
  if (F.demand && F.demand.ans !== 'pay') return F.demand.ans === 'grudge' ? (F.demand.owed ? 'The gold that you had promised them. They may come for it in the summer.' : 'To make you sorry that you asked them for tribute. They may come in the summer.') : 'Tribute: ' + F.demand.n + ' gold a season. If they do not get it, they may come for it.';
  if (x.status === 'war') return F.asks !== undefined ? 'A truce. They are only waiting for you to offer it.' : ready(S, h) ? 'An end to this war. They would sign a truce today.' + (F.aim ? ' Until then their army is gathering for ' + PROVINCES[F.aim.p].name + '.' : '') : F.aim ? PROVINCES[F.aim.p].name + '. Their army is gathering for it.' : 'To see you beaten.';
  if (F.eye && F.eye.t !== null && S.prov[F.eye.p].owner === 'player') return F.eye.kind === 'raid' ? 'What is in the barns at ' + PROVINCES[F.eye.p].name + '.' : PROVINCES[F.eye.p].name + '. They have not said so.';
  if (x.dues > S.t) return 'The ' + (x.duesN || 0) + ' gold a season that you promised them.';
  if (w && w.until > S.t && (w.k === 'gift' || x.status === 'peace')) return WISH[w.k];
  if (atFront(S, h)) return 'To win their war in the south.';
  return WANTS[h];
}
export function houseInfo(S, h) {
  if (!Object.prototype.hasOwnProperty.call(HOUSE, h) || !S.houses || !S.houses[h]) return null;
  const x = S.houses[h], H = HOUSE[h], lands = landsOf(S, h), rest = restOf(S, h), alive = x.alive !== false, warT = x.status === 'war' ? x.warT : null;
  return {
    id: h, name: cap1(H.name), short: H.short, kind: H.kind, ruler: leaderOf(S, h, true), leader: cap1(leaderOf(S, h)), line: H.word, temper: TEMPER[h], alive,
    rel: x.rel, word: regard(x.rel), tends: rest, trend: Math.sign(rest - x.rel), why: reasons(S, h),
    status: x.status, standing: standing(S, h), until: x.until === undefined ? null : x.until, left: left(S, x), since: warT, wed: x.wed,
    host: alive ? hostOf(S, h) : null, provinces: lands.map(p => ({ p, name: PROVINCES[p].name, seat: p === SEAT_OF[h] })), borders: touches(S, h, 'player'),
    wants: wantsOf(S, h), asks: x.flags.asks !== undefined && x.status === 'war', demand: x.flags.demand && x.flags.demand.ans === null ? { n: x.flags.demand.n } : null,
    wars: (x.wars || []).filter(o => S.houses[o].alive !== false).map(o => ({ id: o, name: cap1(HOUSE[o].name) })),
    trade: friendly(S, h) ? POWER[h].trade : 0, tribute: x.status === 'vassal' || (x.tributeUntil || 0) > S.t ? { n: Math.round(tributeOf(S, h)), left: x.status === 'vassal' ? null : x.tributeUntil - S.t } : null,
    dues: x.dues > S.t ? { n: x.duesN || 0, left: x.dues - S.t } : null, sent: x.envoyT === S.t, envoys: alive ? envoysTo(S, h) : [],
  };
}
// The list: wars first, then what lapses soon, then the great houses, the lesser powers, and last those who are gone.
export function housesInfo(S) {
  const key = h => { const x = S.houses[h], n = left(S, x); return x.alive === false ? 4 : x.status === 'war' ? 0 : n !== null && n <= 2 ? 1 : HOUSE[h].kind === 'great' ? 2 : 3; };
  return HOUSES.filter(h => S.houses && S.houses[h]).map((h, i) => ({ h, i, k: key(h) })).sort((a, b) => a.k - b.k || a.i - b.i).map(({ h, k }) => {
    const x = S.houses[h];
    return { id: h, name: cap1(HOUSE[h].name), short: HOUSE[h].short, kind: HOUSE[h].kind, alive: x.alive !== false, rel: x.rel, word: regard(x.rel), status: x.status, standing: standing(S, h), left: left(S, x),
      asks: x.status === 'war' && x.flags.asks !== undefined, wants: wantsOf(S, h), wars: (x.wars || []).slice(), sent: x.envoyT === S.t, group: ['war', 'soon', 'great', 'minor', 'gone'][k] };
  });
}
// The powers by strength, you among them: [{ id, name, rank, strength (tens of muster value), lands, you }]
export function powerRank(S) {
  const l = living(S).map(h => ({ id: h, name: cap1(HOUSE[h].name), strength: S.houses[h].power * POWER[h].value, lands: landsOf(S, h).length, you: false }));
  l.push({ id: 'player', name: ownerName(S, 'player'), strength: Math.max(fieldMV(S), armiesOf(S, 'player').reduce((n, a) => n + mv(a.units), 0)), lands: heldIds(S).length, you: true });
  return l.sort((a, b) => b.strength - a.strength || b.lands - a.lands).map((x, i) => Object.assign(x, { rank: i + 1, strength: Math.round(x.strength / 10) * 10 }));
}
