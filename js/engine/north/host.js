// The date, the number, and how ready the realm is (systems.md 8.6, 8.7). Pure.
import { clamp } from '../core.js';
import { PROVINCES, SEAT } from '../data/provinces.js';
import { HOUSES } from '../data/ids.js';
import { COUNT, HOST, READY, LABELS } from '../data/north.js';
import { HOLLOWED_MV } from '../data/units.js';
import { HOUSE } from '../data/houses.js';
import { difficulty } from '../data/difficulty.js';
import { done, garrisonMV, grainNeed, heldIds, lvl, mine, status } from '../ledger.js';
import { fieldMV } from '../military.js';

// everybody who swore to come; the first HOST.friends of them, those who think best of you, get there in time
export const sworn = S => HOUSES.filter(h => ['ally', 'vassal'].indexOf(status(S, h)) >= 0).sort((a, b) => S.houses[b].rel - S.houses[a].rel || HOUSES.indexOf(a) - HOUSES.indexOf(b));
// as things stand now: the season it would come, and in what strength
export function hostForecast(S) {
  const D = difficulty(S), d = HOST.day, z = HOST.size, ash = S.ash || 0, own = S.ashOwn || 0, G = S.grey;
  const t = clamp(d.base - Math.floor(own / d.own) - Math.floor(Math.max(0, ash - d.free) / d.ash), d.min, d.max) + D.hostDelay;
  const raw = z.base + own / z.own + Math.max(0, ash - z.free) / z.ash + Math.max(0, G.falls.length - (G.regained || 0)) - z.quenched * (G.quenched || 0);
  const companies = Math.round(clamp(raw, z.min, z.max) * D.host);
  return { t, companies, mv: companies * HOLLOWED_MV };
}

const list = a => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const N = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], num = n => N[n] || String(n);
export const count = num;
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
export const seasons = n => (n === 1 ? 'one season' : num(n) + ' seasons');

// Every line of it: [{ k, have, max, text, why, more }]. why: what it is made of; more: what would raise it, or null when it is full.
export function readyLines(S) {
  const P = id => S.prov[id], own = id => mine(S, id), fort = id => (own(id) ? P(id).fort : 0), tower = id => (own(id) ? lvl(P(id), 'watchtower') : 0), extra = S.grey.ready || {};
  const friends = sworn(S), C = fort(SEAT), L = fort('lastlight'), H = fort('harrowdale'), towers = tower('lastlight') + tower(SEAT), wards = heldIds(S).filter(p => P(p).wardstone).length, ashwatch = done(S, 'ashwatch');
  const watch = Math.min(6, 2 * towers), ward = Math.min(4, 2 * wards + (ashwatch ? 4 : 0));
  // the hardest level asks for more bread, more soldiers and warmer hearts
  const D = difficulty(S), stores = Math.round(COUNT.bread * (D.needs || 1)), times = COUNT.host * (D.needs || 1), heart = COUNT.heart.map(n => n + (D.heart || 0));
  const need = Math.max(1, grainNeed(S).total), bread = S.res.grain / need, share = (fieldMV(S) + garrisonMV(S, SEAT) + HOST.ally * Math.min(HOST.friends, friends.length)) / hostForecast(S).mv;
  const E = [['commons', 'The Commons', 4], ['lords', 'The Lords', 3], ['keepers', 'The Keepers', 3]], stands = e => clamp((S.estates[e[0]] - heart[0]) / (heart[1] - heart[0]), 0, 1), with_ = E.filter(e => stands(e) >= 0.5), not = E.filter(e => stands(e) < 0.5), half = E.filter(e => stands(e) < 1);
  const south = Math.min(COUNT.broughtMost, Math.floor((S.grey.brought || 0) / COUNT.brought));
  const lower = e => 'the ' + e[1].slice(4), sum = {
    walls: Math.min(12, 4 * C) + Math.min(6, 2 * L) + Math.min(2, H) + Math.min(10, watch + ward), grain: READY.grain.max * bread / stores,
    host: READY.host.max * share / times, folk: E.reduce((n, e) => n + e[2] * stands(e), 0) + south, allies: 5 * friends.length,
  };
  const why = {
    walls: 'Walls: Cinderfell ' + C + (own('lastlight') ? ', Lastlight ' + L : ', and Lastlight lost') + (H ? ', Harrowdale ' + H : '') + '.' + (towers ? ' The watch is kept.' : ' Nobody keeps watch from a tower.') + (ashwatch || wards ? ' The border is warded.' : ''),
    grain: bread >= 1 ? 'Bread for ' + (bread >= stores ? num(stores) + ' seasons or more.' : seasons(Math.floor(bread)) + '.') : 'Not a season\'s bread in the stores.',
    host: share >= 1 ? 'You can match them, company for company.' : 'You can match about ' + Math.round(share * 100) + ' in every 100 of them.',
    folk: (with_.length ? cap1(list(with_.map(lower))) + ' stand with you.' + (not.length ? ' ' + cap1(list(not.map(lower))) + ' may not.' : '') : 'Nobody has promised to stand with you.') + (south ? ' Those you brought south are here too.' : ''),
    allies: friends.length ? cap1(list(friends.map(h => HOUSE[h].name))) + (friends.length > 1 ? ' have' : ' has') + ' sworn to come.' + (friends.length > HOST.friends ? ' The roads will bring you ' + num(HOST.friends) + ' of them in time.' : '') : 'No house has sworn to come.',
  };
  const higher = [['lastlight', 'Lastlight'], [SEAT, 'Cinderfell']].filter(x => own(x[0]) && tower(x[0]) < 3 && (tower(x[0]) || Object.keys(P(x[0]).b).length < PROVINCES[x[0]].slots)).map(x => x[1]);
  const more = {
    walls: C < 3 ? 'Raise the walls of Cinderfell.' : own('lastlight') && L < 3 ? 'Raise the walls of Lastlight.' : watch < 6 && higher.length ? 'Build the watchtower' + (higher.length > 1 ? 's' : '') + ' higher at ' + list(higher) + '.' : watch + ward < 10 ? 'Set Wardstones, or finish the Ash Watch.' : own('harrowdale') && H < 2 ? 'Raise the walls of Harrowdale.' : 'What you decide at court can still add to this.',
    grain: cap1(num(stores)) + ' seasons of bread would fill this. The Exchange can still find some, at a price.', host: 'Raise companies, fill their ranks, hire captains, or find an ally.',
    folk: half.length ? 'Bring ' + list(half.map(lower)) + ' to ' + heart[1] + '.' : 'What you decide at court can still add to this.', allies: 'A pact that holds can become an alliance.',
  };
  return Object.keys(READY).map(k => {
    // what was said at court can fill less than half of a line. The rest has to be built, stored, fed or befriended.
    const R = READY[k], court = COUNT.court[k], n = Math.min(court, Math.round(extra[k] || 0)), have = clamp(Math.round(Math.min(R.max, sum[k]) + n), 0, R.max);
    return { k, have, max: R.max, room: Math.max(0, Math.min(R.max - have, court - n)), text: R.text, why: why[k] + (n ? ' Your choices: ' + (n > 0 ? '+' : '-') + Math.abs(n) + (n === court ? ', and that is all they can bring.' : '.') : ''), more: have < R.max ? more[k] : null };
  });
}
// the total is the sum of the lines as they are shown, so that anybody can add it up
export const readySum = S => Math.min(100, readyLines(S).reduce((n, l) => n + l.have, 0));
export const readyLabel = n => LABELS.filter(l => n >= l[0])[0][1];
// the share of the people who see the spring, 0 to 1
export const sparedShare = (ready, lost) => Math.round(clamp(20 + 0.8 * ready, 20, 98) * (lost ? 0.6 : 1) * 10) / 1000;
