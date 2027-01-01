// Somebody is coming for a place of yours. Who, where from and when is said by houses.js, ai-eye.js and ai-war.js; here is what a ruler asks
// next. How many are they? Who would meet them? What would turn them back, and what is lost if nobody does? It is added to every warning that
// names a house and a place (hook 'dangers'; index.js loads this after everybody who puts something on that list):
//   n      companies on their way, as far as anybody can count them (estimate(): what is miscounted there is miscounted here)
//   need   so many more companies of spears in that place would turn them back; 0 = what stands there is enough; null = no number would
//   brief  how many, and what would help: a line for the dawn report
//   more   the same, and what is at stake: for the map and for the season's end
// What is said to turn them back is asked of the very rules that will decide it (chanceAt, targetOf), and of an army that has grown by
// as many companies as they can raise until then. Nothing here changes S.
import { on, seasonOf } from './core.js';
import { SEAT } from './data/provinces.js';
import { EYE, POWER } from './data/powers.js';
import { blest, estateStep, estateTargets, friendly, heldIds } from './ledger.js';
import { canFortify } from './economy.js';
import { armiesAt, armiesOf, armyById, armyMV, besiegers, drakeWith, fighters, fullMen, garrisonUnits, mv, siegeLength } from './war/armies.js';
import { estimate } from './war/intel.js';
import { hostTarget, words } from './houses.js';
import { takesFee, targetOf, undaunted } from './ai-war.js';
import { bought, chanceAt, riders, thanked } from './ai-eye.js';
import { giftOff, giftWorth } from './diplomacy.js';

const MOST = 9;                                             // more companies than this nobody can bring together in a season
const plural = n => n + (n === 1 ? ' company' : ' companies');
const some = (n, type) => Array.from({ length: n }, () => ({ id: null, type, men: fullMen(type), xp: 0 }));
const best = a => a.units.map(u => u.type).sort((x, y) => mv(some(1, y)) - mv(some(1, x)))[0];
const joined = (S, p, n) => (n ? Object.assign({}, S, { armies: S.armies.concat([{ id: '', owner: 'player', at: p, units: some(n, 'spears') }]) }) : S);
const grown = (S, a, n) => (a ? Object.assign({}, S, { armies: S.armies.map(x => (x === a ? Object.assign({}, a, { units: some(n, best(a)).concat(a.units) }) : x)) }) : S);
const growth = (S, h) => Math.max(0, Math.min(POWER[h].back * (seasonOf(S.t) === 3 ? 2 : 1), hostTarget(S, h) - S.houses[h].power));
const walled = (S, p) => Object.assign({}, S, { prov: Object.assign({}, S.prov, { [p]: Object.assign({}, S.prov[p], { build: { fort: true } }) }) });

// The Commons' blessing puts a company more on guard, and the mood of the season is settled (step 300) before anybody marches. A blessing that
// will be over by then is not reckoned with; one that has yet to begin is not either.
function sober(S) {
  if (!blest(S, 'commons')) return S;
  let T = S;
  for (let n = seasonOf(S.t) === 3 ? 2 : 1; n > 0; n--) {
    T = Object.assign({}, T, { estates: Object.assign({}, T.estates, { commons: T.estates.commons + estateStep(T.estates.commons, estateTargets(T).commons) }) });
    if (!blest(T, 'commons')) return T;
    T.mood = Object.assign({}, T.mood, { commons: 'boon' });
  }
  return S;
}

// the army that means d.p: the one that was sent for it, or the strongest that stands where they are said to stand
function comer(S, d) {
  const F = S.houses[d.h].flags, id = d.k === 'war' ? F.eye && F.eye.a : F.small ? F.party : null;
  const l = armiesOf(S, d.h).filter(a => a.at === d.from && !a.vanish && !a.aid && !a.siege);
  return l.filter(a => a.id === id)[0] || l.sort((a, b) => armyMV(S, b) - armyMV(S, a))[0] || null;
}
const seen = (S, l) => l.reduce((o, a) => { const x = estimate(S, a.id), n = x.est.length + x.unknown; return { n: o.n + n, sure: o.sure && x.watch === n, drake: o.drake || !!drakeWith(S, a.owner, [a]) }; }, { n: 0, sure: true, drake: false });
const said = c => (c.sure ? '' : 'About ') + plural(c.n) + (c.drake ? ' and the dragon' : '');
// who would meet them there
export function guardAt(S, p) {
  const here = armiesAt(S, p).filter(a => a.owner === 'player' || friendly(S, a.owner)).reduce((n, a) => n + fighters(S, a).length, 0);
  return { here, guard: garrisonUnits(S, p).length };
}
const yours = g => (g.here && g.guard ? 'your ' + g.here + ' there and ' + g.guard + ' on guard' : g.here ? 'your ' + g.here + ' there' : g.guard ? g.guard + ' on guard there' : 'nobody at all');
const helps = l => (l.length > 1 ? l[0] + ' would turn them back. So would ' + l.slice(1).join(', or ') + '.' : l[0] + ' would turn them back.');

function stake(S, d) {
  const x = S.prov[d.p];
  if (d.k === 'raid') return 'If they win, they carry off up to ' + (EYE.raid.gold + heldIds(S).length * 5) + ' gold and ' + EYE.raid.grain + ' grain, and go home.';
  if (d.p === SEAT && !x.fort) return takesFee(S, d.h, d.t) ? 'If you lose there, they take what gold they can carry, and go home.' : 'If you lose there, you lose the crown.';
  if (x.fort) { const n = siegeLength(S, d.p, d.h); return 'Its walls could hold them off for ' + (n === 1 ? 'one season.' : n + ' seasons.'); }
  return 'It has no walls: if you lose one battle there, the town is theirs.';
}
function tell(S, d) {
  if (d.k === 'siege') {
    const all = besiegers(S, d.p).filter(a => a.owner !== 'player'), them = all.filter(a => S.houses[a.owner]), mob = all.length > them.length, c = seen(S, all), two = them.some(a => a.owner !== them[0].owner), inside = armiesAt(S, d.p).some(a => a.owner === 'player' && fighters(S, a).length);
    if (!c.n) return;
    d.n = c.n; d.brief = said(c) + (c.n === 1 && !c.drake ? ' lies' : ' lie') + ' before it. ' + (inside ? 'Your army ' + (d.p === SEAT ? 'is shut in with you' : 'there is shut in') + '. It can break out and fight them, and if it wins, the siege is over.' : 'An army of yours that goes there and beats them saves it.') + (mob ? ' Some of them are rebels, and they would not go home for a truce.' : inside ? ' A truce' + (two ? ' with each of them' : '') + ' would end it, too.' : ' So would a truce' + (two ? ' with each of them.' : '.')); d.more = d.brief;
    return;
  }
  const raid = d.k === 'raid', a = raid ? null : comer(S, d);
  if (!raid && !a) return;
  const c = raid ? { n: riders(S, d.h).length, sure: false } : seen(S, [a]), g = guardAt(S, d.p), G = grown(sober(S), a || armiesOf(S, d.h).filter(x => !x.vanish && !x.aid && !x.siege)[0], growth(S, d.h)), e = S.houses[d.h].flags.eye;
  if (!c.n) return;
  d.n = c.n;
  const still = T => (d.k === 'march' ? targetOf(T, d.h, armyById(T, a.id)) === d.p : !!chanceAt(T, d.h, d.p, d.k, a ? a.id : undefined)), deal = d.k !== 'march' && bought(S, d.h), gift = d.k !== 'march' && e && thanked(S, d.h, e);
  const any = d.k === 'march' && undaunted(S, d.h);
  let need = null;
  for (let k = 0; k <= MOST && need === null && !any; k++) if (!still(joined(G, d.p, k))) need = k;
  if (deal || gift) { d.need = 0; d.bad = false; d.brief = d.more = deal === 'pact' ? 'They have your word, and will go home.' : !deal && gift === 'kind' ? 'They have not forgotten what you did for them, and will go home.' : 'Your gift has reached them, and they will go home.'; return; }
  d.need = need;
  if (need === 0) {
    d.bad = false;
    d.brief = d.more = said(c) + '. ' + (S.prov[d.p].build && S.prov[d.p].build.fort && still(joined(Object.assign({}, G, { prov: Object.assign({}, G.prov, { [d.p]: Object.assign({}, G.prov[d.p], { build: null }) }) }), d.p, 0)) ? 'The new wall is enough to make them think again.' : 'What you have there is enough to make them ' + (d.k === 'march' ? 'look elsewhere' : 'think again') + ', if it stays.');
    return;
  }
  const l = [];
  if (need) l.push(need + ' more ' + (need === 1 ? 'company' : 'companies') + ' there');
  if (d.k !== 'march' && !canFortify(S, d.p) && !still(walled(G, d.p))) l.push('a wall begun now');
  if (d.k !== 'march' && !giftOff(S, d.h) && S.houses[d.h].rel + giftWorth(S, d.h, 50) > EYE.gift) l.push('a gift to them');
  if (d.k === 'march') l.push('a truce');
  d.brief = said(c) + ', against ' + yours(g) + '. ' + (any && d.p === SEAT ? words(S, d.h, '{leader} will come whatever stands there. Meet them with all you have, or offer a truce.') : l.length ? helps(l).replace(/^./, m => m.toUpperCase()) : 'Nothing you could send there in time would turn them back. A pact might.');
  d.more = d.brief + ' ' + stake(S, d);
}
on('dangers', (S, b) => { if (S.houses && S.armies) for (const d of b.out) if (d.h && d.p && S.houses[d.h] && S.prov[d.p].owner === 'player') tell(S, d); });
