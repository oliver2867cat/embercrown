// The three estates, Honour and Dread, favours, and the height of the crown (systems.md 4, 5, 10.3). The targets and the
// reasons behind them are in ledger.js; here they are acted on (step 300) and put into words.
import { action, init, step, on, emit, clamp, say, cue, tell, raise } from './core.js';
import { chance } from './rng.js';
import { ESTATES } from './data/ids.js';
import { FAVOUR, FAVOUR_EVERY } from './data/favours.js';
import { RANKS, RANK_LORDS, RANK_MARRIAGE } from './data/ranks.js';
import { difficulty, START, VOW } from './data/difficulty.js';
import { blest, heldIds, lawOf, estateTargets, estateWhy, estateStep, moved, manpowerCap, manpowerRegen, rankOf, titleShift, armyLimits, vowEstate } from './ledger.js';
import { lacking, nameOf, seasonsText, round1 } from './provinces-info.js';

export const BOON_AT = 75, CRISIS_AT = 25;
const NAME = { commons: 'Commons', lords: 'Lords', keepers: 'Keepers' };
const BOON = {
  commons: { name: 'Willing hands', text: 'Building costs a tenth less gold. More men come, and sooner. Your old provinces guard themselves better.' },
  lords: { name: 'Sworn swords', text: 'Knights and Men-at-Arms cost a quarter less to keep. Knights train one season faster.' },
  keepers: { name: 'The Flame\'s favour', text: 'Miracles cost 1 Ember less, 1 more Ember comes in each season, and shrines calm people better.' },
};
const CRISIS = {
  commons: { name: 'Bread and torches', text: 'Unrest climbs everywhere, few men come when called, and there may be riots.', soon: 'The Commons are close to rising.' },
  lords: { name: 'Whispers in the hall', text: 'Taxes come in short, no Knight will serve, and some lords send nothing at all.', soon: 'The Lords are close to plotting.' },
  keepers: { name: 'Cold altars', text: 'Less Ember comes in, miracles cost 1 more, and the shrines calm nobody.', soon: 'The Keepers are close to breaking with you.' },
};
const BREAK = { commons: 'the Commons rise', lords: 'the Lords move against you', keepers: 'the Keepers break with you' };

init(110, 'estates', (S, o) => {
  S.estates = { commons: START.commons, lords: START.lords, keepers: START.keepers };
  S.honor = START.honor; S.dread = START.dread;
  S.rank = 0;
  S.favourT = { dole: null, feast: null, endow: null };
  S.wonT = null; S.lostT = null;
  S.strain = { commons: 0, lords: 0, keepers: 0 };            // seasons in a row under the breaking point
  S.mood = { commons: 'calm', lords: 'calm', keepers: 'calm' };   // the last thing the report said: 'boon' | 'calm' | 'crisis'
  // the vow is the first card of a reign, so it is normally still unmade here
  if (o && o.vow && VOW.estate[o.vow]) S.estates[VOW.estate[o.vow]] += VOW.now;
});

// a battle, a siege or a province won or lost is remembered for four seasons
export const markWin = S => { S.wonT = S.t; };
export const markLoss = S => { S.lostT = S.t; };
on('battleEnd', (S, b) => { if (['won', 'win', 'victory'].indexOf(b.result) >= 0) markWin(S); else if (['lost', 'lose', 'loss', 'defeat'].indexOf(b.result) >= 0) markLoss(S); });
on('conquest', (S, c) => { if (c.to === 'player') markWin(S); else if (c.from === 'player') markLoss(S); });

// ---------------------------------------------------------------------------------------- favours
function favourOff(S, id) {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(FAVOUR, id)) return 'Nobody has asked for that.';
  const t = S.favourT[id], wait = t === null || t === undefined ? 0 : t + FAVOUR_EVERY - S.t;
  if (wait > 0) return 'They have not forgotten the last one. You may do this again in ' + seasonsText(wait) + '.';
  return lacking(S, { gold: FAVOUR[id].gold, grain: FAVOUR[id].grain });
}
action('favour', {
  check: (S, a) => favourOff(S, a.id),
  run(S, a, ev) {
    const f = FAVOUR[a.id];
    S.res.gold -= f.gold; S.res.grain -= f.grain;
    S.estates[f.estate] = clamp(S.estates[f.estate] + moved(S, f.estate, f.gain), 0, 100);
    if (f.unrest) for (const id of heldIds(S)) S.prov[id].unrest = clamp(S.prov[id].unrest + f.unrest, 0, 100);
    S.favourT[a.id] = S.t;
    say(ev, { dole: 'The dole is given out, province by province.', feast: 'The lords have dined, and said so.', endow: 'The Keepers have a new roof.' }[a.id], 'good'); cue(ev, 'coin');
  },
});

// ---------------------------------------------------------------------------------------- step 300
step(300, 'estates', (S, ev) => {
  const tax = lawOf(S, 'tax'), target = estateTargets(S);
  for (const k of ESTATES) S.estates[k] += estateStep(S.estates[k], target[k]);
  if (tax.dread && S.dread < tax.dreadMax) S.dread += tax.dread;
  if (S.dread > 10 && S.t % 2 === 1) S.dread -= 1;                       // fear fades
  for (const k of ESTATES) brew(S, k, ev);
  unrestTurns(S, ev);
  S.manpower = Math.min(manpowerCap(S), S.manpower + manpowerRegen(S));
});
function brew(S, k, ev) {
  const v = S.estates[k], mood = blest(S, k) ? 'boon' : v < CRISIS_AT ? 'crisis' : 'calm', was = S.mood[k];
  if (mood !== was) {
    if (mood === 'boon') tell(ev, 'The ' + NAME[k] + ' are devoted to you. ' + BOON[k].name + ': ' + BOON[k].text, 'good', k);
    else if (mood === 'crisis') tell(ev, 'The ' + NAME[k] + ' are angry. ' + CRISIS[k].name + ': ' + CRISIS[k].text, 'bad', k);
    else tell(ev, was === 'boon' ? 'The ' + NAME[k] + ' are no longer quite so fond of you. ' + BOON[k].name + ' is over.' : 'The ' + NAME[k] + ' have calmed down.', was === 'boon' ? 'neutral' : 'good', k);
    S.mood[k] = mood;
  }
  S.strain[k] = v < difficulty(S).breakAt ? S.strain[k] + 1 : 0;
  if (S.strain[k] >= 2) { S.strain[k] = 0; raise(S, k + '_break', {}, true, ev); } else if (mood === 'crisis') raise(S, k + '_brew', {}, false, ev);
}
// riots, revolts, and lords who stop paying
function unrestTurns(S, ev) {
  const ids = heldIds(S), worst = ids.slice().sort((a, b) => S.prov[b].unrest - S.prov[a].unrest)[0];
  for (const id of ids) {
    const p = S.prov[id];
    p.rage = p.unrest >= 90 ? (p.rage || 0) + 1 : 0;
    if (p.rage < 2) continue;
    p.rage = 0;
    tell(ev, nameOf(id) + ' is in open revolt.', 'bad', 'unrest');
    raise(S, 'revolt', { p: id }, true, ev);
    emit('revolt', S, { p: id, n: 2 + Math.floor(p.pop / 8) }, ev);      // military.js puts the rebels on the map
  }
  // both causes ask for the same card, and one riot a season is enough
  const torches = S.estates.commons < CRISIS_AT && worst && chance(S, 0.25);
  if (worst && (S.prov[worst].unrest >= 75 || torches)) raise(S, 'riot', { p: worst }, false, ev);
  if (S.estates.lords >= 30) { for (const id of ids) S.prov[id].withhold = false; } else if (S.estates.lords < CRISIS_AT) {
    const could = ids.filter(id => S.prov[id].how === 'spare' && !S.prov[id].withhold);
    if (could.length && chance(S, 0.2)) {
      const id = could[Math.floor(S.t % could.length)];
      S.prov[id].withhold = true;
      tell(ev, 'The lord of ' + nameOf(id) + ' has stopped sending gold. He says the roads are bad.', 'bad', 'lords');
    }
  }
}

// ---------------------------------------------------------------------------------------- for the screens
const word = (v, breakAt) => (v >= BOON_AT ? 'devoted' : v >= 50 ? 'content' : v >= CRISIS_AT ? 'uneasy' : v >= breakAt ? 'angry' : 'breaking');
export function estateInfo(S) {
  const why = estateWhy(S), target = estateTargets(S), breakAt = difficulty(S).breakAt;
  return ESTATES.map(k => {
    const v = S.estates[k], id = Object.keys(FAVOUR).filter(f => FAVOUR[f].estate === k)[0], f = FAVOUR[id], off = favourOff(S, id), chips = [];
    chips.push({ text: '-' + f.gold + ' gold', tone: 'bad', icon: 'gold' });
    if (f.grain) chips.push({ text: '-' + f.grain + ' grain', tone: 'bad', icon: 'grain' });
    chips.push({ text: NAME[k] + ' +' + moved(S, k, f.gain), tone: 'good', icon: k });
    if (f.unrest) chips.push({ text: 'Unrest ' + f.unrest + ' everywhere', tone: 'good', icon: 'unrest' });
    return {
      id: k, name: NAME[k], value: v, word: word(v, breakAt), target: Math.round(target[k]), trend: estateStep(v, target[k]),
      why: why[k].map(x => ({ text: x.text, n: round1(x.n) })), vow: vowEstate(S) === k,
      band: blest(S, k) ? 'boon' : v < breakAt ? 'breaking' : v < CRISIS_AT ? 'crisis' : 'calm',
      boon: Object.assign({ at: BOON_AT, on: blest(S, k), away: Math.max(0, BOON_AT - v) }, BOON[k]),
      crisis: Object.assign({ at: CRISIS_AT, on: v < CRISIS_AT, away: Math.max(0, v - CRISIS_AT + 1) }, CRISIS[k]),
      breakAt, line: v < breakAt ? 'If this goes on, ' + BREAK[k] + '.' : v < CRISIS_AT ? CRISIS[k].soon : blest(S, k) ? BOON[k].name + '.' : null,
      favour: { id, name: f.name, text: f.text, gold: f.gold, grain: f.grain, chips, off, can: !off },
    };
  });
}
// what people call you, and what your name does
export function nameInfo(S) {
  const h = S.honor, d = S.dread;
  return {
    honor: { value: h, called: h >= 75 ? 'the True' : h <= 25 ? 'the Oathbreaker' : null,
      text: ['Oaths kept raise it and broken ones lower it, and so do some of your answers at court. It never moves by itself.', h >= 75 ? 'The bank asks 1% less of you.' : h < 40 ? 'The bank asks 1% more of you.' : 'Envoys weigh every offer you make by it.'].concat(h <= 25 ? ['Sellswords ask a quarter more.'] : []) },
    dread: { value: d, called: d >= 85 ? 'the Terror' : d >= 60 ? 'the Feared' : null,
      text: ['It keeps provinces quiet, conquered ones most of all. It fades a little every year.', d > 70 ? 'The Commons and the Lords are both afraid of you.' : d > 40 ? 'The Commons are afraid of you.' : 'The Lords respect a firm hand.'] },
  };
}
// from: the rank held before, for the page that announces a new title: `news` is what it changes
export function rankInfo(S, from) {
  const r = rankOf(S), now = RANKS[r.rank], next = RANKS[r.rank + 1] || null, lim = armyLimits(S), own_ = heldIds(S).length, counted = Math.floor(r.vassals / 2);
  const armies = (n, size) => (n === 1 ? 'One army' : n === 2 ? 'Two armies' : 'Three armies') + ' of up to ' + size + ' companies';
  const g = [];
  if (next) {
    if (next.armies > now.armies) g.push('A second army');
    if (next.size > now.size) g.push('Armies hold ' + (next.size - now.size === 1 ? 'one more company' : next.size - now.size + ' more companies'));
    g.push('Lords +' + RANK_LORDS + ', for as long as you hold it');
    g.push('An offer of marriage counts ' + RANK_MARRIAGE + ' more with every house');
  }
  return {
    rank: r.rank, title: now.title, next: next && next.title, count: r.n,
    needs: next ? [{ text: 'Provinces', have: r.n, want: next.min, met: r.n >= next.min, note: counted ? own_ + ' of your own, and ' + counted + ' for the land of your vassals' : 'Two provinces held by a vassal count as one.',
      sum: 'You have ' + r.n + (counted ? ': ' + own_ + ' of your own, and ' + counted + ' for the land of your vassals.' : '.') }] : [],
    grants: g, holds: [armies(lim.armies, lim.size)].concat(r.rank ? ['Lords +' + RANK_LORDS * r.rank, 'An offer of marriage counts ' + RANK_MARRIAGE * r.rank + ' more'] : []),
    news: r.rank ? titleShift(S, Math.max(0, Math.min(r.rank - 1, from === undefined ? r.rank - 1 : from)), r.rank) : [],
  };
}
export { armyLimits, rankOf };
