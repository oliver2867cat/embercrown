// What next? The one line above the tabs, what is still locked in the first year, and the lessons.
// The hint belongs to the table, not to a councillor: it says plain, mechanical things that are true. A line has 36 characters.
import { action, init, on, step } from './core.js';
import { dangers } from './season.js';
import { heldIds, atWar, grainForecast, reckon, revealed, status, lastEvening } from './ledger.js';
import { canBuild, exchangeInfo, loanInfo } from './economy.js';
import { fireHelps, workWaits } from './works.js';
import { emberOaths, oathInfo } from './oaths.js';
import { battleInfo, orderInfo } from './battle/info.js';
import { hostInfo, recruitInfo } from './war/info.js';
import { PROVINCES } from './data/provinces.js';
import { HOUSE, ownerName } from './data/houses.js';
import { BUILDINGS } from './data/ids.js';

export const HINT_MAX = 36;
const IDLE_MAT = 160, IDLE_GOLD = 300;              // more than any one thing costs
const N = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const SEASON = ['spring', 'summer', 'autumn', 'winter'];
const pname = p => PROVINCES[p].name;
const fit = (...lines) => lines.filter(l => l.length <= HINT_MAX)[0] || lines[lines.length - 1].slice(0, HINT_MAX);

const RISK = {
  gold: ['The treasury runs dry this season.', 'sheet:account'], dues: ['There is no gold for the tribute.', 'sheet:account'], grain: ['There is not enough bread.', 'sheet:account'],
  commons: ['The Commons are close to rising.', 'seg:realm:overview'], lords: ['The Lords are close to plotting.', 'seg:realm:overview'],
  keepers: ['The Keepers are close to breaking with you.', 'seg:realm:overview'], siege: ['Your capital is under siege.', 'select:prov:cinderfell'],
};
// Hosts that mean harm, next to land of yours: [{ army, p }]
export function threats(S) {
  const out = [];
  for (const a of S.armies || []) {
    if (a.owner === 'player' || !(a.owner === 'grey' || a.owner === 'rebels' || status(S, a.owner) === 'war') || !PROVINCES[a.at]) continue;
    const p = [a.at].concat(PROVINCES[a.at].adj).filter(q => S.prov[q] && S.prov[q].owner === 'player')[0];
    if (p) out.push({ army: a.id, owner: a.owner, p });
  }
  return out;
}
// could gold buy a company today, for an army there is or for a new one?
const soldiers = S => { const H = hostInfo(S); return H.can || H.armies.some(a => { const R = recruitInfo(S, a.id); return !!R && R.rows.some(r => !r.off); }); };
export const READY = 'When you are ready, end the season.';        // something could still be done, and has been said before
export function advice(S) {
  if (S.over || !S.prov) return [];
  const out = [], add = (level, id, text, go) => out.push({ id, text, go, level }), n = (S.court || []).length, shut = locked(S), last = lastEvening(S);       // the last evening: nothing begun now is ever ready, only soldiers come at once
  if (n) add('court', 'court', (N[n] || n) + (n === 1 ? ' matter waits' : ' matters wait') + ' in court.', 'tab:court');
  // what could go wrong this season
  for (const d of dangers(S)) {
    if (RISK[d.id]) add('risk', d.id, RISK[d.id][0], RISK[d.id][1]);
    else if (d.k === 'bank') add('risk', 'bank', fit('The bank wants ' + d.n + ' gold next season.', 'The bank will want its gold soon.'), 'sheet:account:gold');
    else if (d.k === 'mist') add('risk', 'mist', fit('The mist is coming to ' + pname(d.p) + '.', 'The mist is coming.'), 'select:prov:' + d.p);
    else if (d.k === 'letters') add('risk', 'letters', fit(pname(d.p) + ' may turn on you.', 'One of your lords may turn on you.'), 'select:prov:' + d.p);
    else if (d.p && d.h) add('risk', 'host', fit((d.k === 'raid' ? 'Riders near ' : ownerName(S, d.h, true) + (d.k === 'siege' ? ' besieges ' : ' army near ')) + pname(d.p) + '.', 'An army is near ' + pname(d.p) + '.', 'An enemy army is near.'), 'select:prov:' + d.p);
    else if (d.id === 'revolt') { const p = heldIds(S).filter(q => S.prov[q].rage > 0)[0]; add('risk', 'revolt', fit(pname(p) + ' is close to revolt.', 'A province is close to revolt.'), 'select:prov:' + p); }
  }
  for (const o of oathInfo(S)) if (o.status === 'open' && o.state !== 'kept' && o.left !== null && o.left <= 2)
    add('risk', 'oath', o.left <= 1 ? fit('Oath to ' + o.toName.replace(/^House |^the /, '') + ' is due now.', 'An oath is due now.') : 'An oath of yours is at risk.', 'seg:court:oaths');
  // two of them at one place: one line, and it says so
  for (const o of out.filter((x, i) => x.id === 'host' && out.findIndex(y => y.id === 'host' && y.go === x.go) === i)) if (out.filter(x => x.id === 'host' && x.go === o.go).length > 1) o.text = fit('Two armies near ' + pname(o.go.split(':')[2]) + '.', 'Two armies are near.');
  for (let i = out.length - 1; i > 0; i--) if (out.findIndex(o => o.id === out[i].id && (o.go === out[i].go || o.text === out[i].text)) < i) out.splice(i, 1);         // one place, one warning
  const near = threats(S), told = out.map(o => o.go), fresh = near.filter((x, i) => told.indexOf('select:prov:' + x.p) < 0 && near.findIndex(y => y.p === x.p) === i);
  for (const x of fresh.slice(0, 2)) add('risk', 'host', fit((x.owner === 'rebels' ? 'Rebels' : x.owner === 'grey' ? 'The Grey' : ownerName(S, x.owner, true)) + (x.owner === 'rebels' ? ' near ' : x.owner === 'grey' ? ' nears ' : ' army near ') + pname(x.p) + '.', 'An army is near ' + pname(x.p) + '.', 'An enemy army is near.'), 'select:army:' + x.army);
  for (const h of Object.keys(S.houses || {})) if (!last && status(S, h) === 'truce' && S.houses[h].until && S.houses[h].until - S.t <= 2) add('risk', 'truce', fit('Truce with ' + HOUSE[h].short + ' ends soon.', 'A truce ends soon.'), 'sheet:house:' + h);
  // what the stones and the guard burn by themselves breaks an oath as surely as a miracle does
  if (emberOaths(S).length) { const R = reckon(S, S.harvest); if (R.draw > 0) add('risk', 'draw', R.draw > R.guard ? 'The Wardstones will break an oath.' : 'The Emberguard will break an oath.', 'sheet:account:ember'); }
  // bread that will not last is a danger before anybody goes hungry
  if (!out.some(o => o.id === 'grain') && !last) { const n = grainForecast(S, 3).seasons.findIndex(x => x.lack > 0); if (n > 0) add('risk', 'bread', fit('Bread will run short in ' + SEASON[(S.t + n) % 4] + '.', 'Bread will run short soon.'), 'sheet:account:grain'); }
  // strength that stands idle
  const mineA = (S.armies || []).filter(a => a.owner === 'player' && !a.moved);
  if (!shut.host && mineA.length && (near.length || atWar(S).length)) add('idle', 'army', fit('Your army waits at ' + pname(mineA[0].at) + '.', 'Your army has no orders.'), 'select:army:' + mineA[0].id);
  // the fire, for as long as nobody knows what it costs
  const fire = shut.hearth || revealed(S) || emberOaths(S).length ? null : fireHelps(S);
  if (fire) add('idle', 'fire', fire === 'mend' ? 'The fire could heal your wounded.' : 'The fire could bless the harvest.', 'seg:realm:hearth');
  if (!last && !shut.works && !S.works.cur && workWaits(S)) add('idle', 'work', 'No great work is under way.', 'seg:realm:works');
  const can = p => (S.prov[p].build ? [] : BUILDINGS.filter(b => !canBuild(S, p, b))), fresh_ = p => can(p).some(b => !S.prov[p].b[b]), ids = heldIds(S), sites = ids.filter(fresh_), site = S.t <= 1 && sites.indexOf('harrowdale') >= 0 ? 'harrowdale' : sites[0], taller = site ? null : ids.filter(p => can(p).length)[0];
  if (!last && site) add('idle', 'build', fit(pname(site) + ' has room to build.', 'There is room to build.'), 'sheet:province:' + site);
  else if (!last && taller) add('idle', 'build', fit(pname(taller) + ' could build higher.', 'Something could be built higher.'), 'sheet:province:' + taller);
  // an army more than there is, once there is no room left in the first
  if (!shut.host) { const H = hostInfo(S); if (H.can && H.armies.length < H.limits.armies && H.armies.every(a => a.units.length >= H.limits.size)) add('idle', 'raise', H.armies.length ? 'You could raise a second army.' : 'You have no army. Raise one.', 'tab:host'); }
  // stone and timber that nobody needs are gold, for whoever knows where to sell them
  if (!last && S.res.mat >= IDLE_MAT && exchangeInfo(S).goods.some(g => g.k === 'mat' && g.maxSell > 0)) add('idle', 'sell', 'You could sell some materials.', 'sheet:account:mat');
  if (S.res.gold >= IDLE_GOLD && !out.some(o => o.level === 'idle')) { const pay = !last && S.debt.owed > 0 && !loanInfo(S).repay.off; add('idle', 'rich', pay ? 'Idle gold could repay the bank.' : 'Idle gold could raise soldiers.', pay ? 'sheet:loan:repay' : 'tab:host'); if (!pay && !soldiers(S)) out.pop(); }
  // what was said last season, and has not changed, is not said again
  const idle = out.some(o => o.level === 'idle'), old = (S.tut && S.tut.hints) || {}, keep = out.filter(o => o.level !== 'idle' || !(old.t === S.t && old.said.indexOf(o.text) >= 0));
  out.length = 0; for (const o of keep) out.push(o);
  if (!out.length) add('none', 'end', idle ? READY : 'All is in hand. End the season.', 'sheet:seasonend');
  return out;
}

// ---------------------------------------------------------------------------------------- the first year
const off = S => !!(S.tut && S.tut.off);
export function locked(S) {
  const t = S.t, chose = S.chose || {}, open = off(S), fire = !!chose.thin_harvest || t >= 3;
  return {
    host: open || chose.harrow_bridge || t >= 2 ? null : 'The Marshal musters the army in summer.',
    laws: open || t >= 1 ? null : 'The clerks will bring you the laws in summer.',
    works: open || t >= 2 ? null : 'Nothing so large can be begun before the autumn.',
    hearth: open || fire ? null : 'The Hearthwarden will show you in the autumn.',
    powers: open || fire ? null : 'The Hearthwarden will show you in the autumn.',
    envoys: open || t >= 3 ? null : 'Your envoys can ride from the winter on.',
  };
}
// Lessons are single lines on the thing itself, one at a time, each shown once. at: what it points to (the interface
// marks those places with data-lesson). done: nothing left to teach. Said by a councillor, and always true.
const AT = ['on the left', 'in the centre', 'on the right'];
// where the first order is given: the part of the field where you are strongest, of those where the soldiers can be told to charge
const begin = S => {
  const B = S.battle, w = battleInfo(B).lanes.map(l => l.weight[0] - l.weight[1]), O = orderInfo(B, 0).lanes, can = [0, 1, 2].filter(l => O[l].charge.why !== 'field'), list = can.length ? can : [0, 1, 2];
  const at = list.reduce((a, l) => (w[l] > w[a] ? l : a), list[0]);
  return { at, more: w[at] > 0 };
};
const fightAt = (S, phase) => !!S.battle && S.battle.phase === phase && !S.battle.res;
const burns = S => fightAt(S, 'fight') && S.battle.sides[0].ember > 0;
const L = (id, seat, at, text, when, done, card) => ({ id, seat, at, text, when, done: done || (() => false), card: card || null });        // card: a matter at court over which it may be taught, before an answer is chosen
export const LESSONS = [
  L('stores', 'chancellor', 'top', 'What you own: gold, grain, building materials, Ember. The small number is what this season brings. Grain comes in the autumn.', S => S.t === 0, null, 'first_council'),
  L('banners', 'marshal', 'map:cinderfell', 'This banner is your army. The number is how many companies are in it, about a hundred soldiers each. ~ means that we are guessing.', S => S.t <= 1 && !S.court.length),
  L('build', 'chancellor', 'map:harrowdale', 'Everything inside the burning line is yours. Harrowdale has room to build something. Tap it.', S => S.t <= 1 && !!S.prov.harrowdale && S.prov.harrowdale.owner === 'player' && BUILDINGS.some(b => !canBuild(S, 'harrowdale', b)), S => heldIds(S).some(p => S.prov[p].build)),
  L('season', 'chancellor', 'season', 'When you have done all you want to, end the season here. The next one brings news.', S => S.t === 0 && !S.court.length, S => S.t > 0),
  L('line', 'marshal', 'battle:line', S => 'These are your soldiers, and where they will stand. ' + (((S.stats || {}).battlesWon || 0) + ((S.stats || {}).battlesLost || 0) ? 'Your captains have drawn up the line. Try another line-up below, and watch the odds.' : 'The line is good as it is. To change it, tap a company, then a place.'), S => fightAt(S, 'deploy')),
  L('command', 'marshal', 'battle:go', 'Take command, and you give the orders yourself. "Captains command" leaves it to them: you only see how it ended.', S => fightAt(S, 'deploy')),
  L('lane', 'marshal', 'battle:lanes', S => { const b = begin(S); return 'The field has three parts. The numbers are your strength there, and theirs. ' + (b.more ? 'You are stronger ' + AT[b.at] + ': tap it.' : 'Tap the ' + ['left', 'centre', 'right'][b.at] + ', to give the soldiers there an order.'); }, S => fightAt(S, 'fight')),
  L('orders', 'marshal', 'battle:orders', 'Now an order. Charge runs at them, Hold stands firm, Shoot is for bowmen. Some cost dots, and the dots come back.', S => fightAt(S, 'fight')),
  L('warning', 'marshal', 'battle:warning', 'This is a warning: what they will do next, and how long you have. Tap it, and the orders that answer it light up.', S => fightAt(S, 'fight')),
  // the powers of the Ember, the first time they are on the table and there is something to burn. Two lines, because one cannot hold what they do
  L('powers', 'marshal', 'battle:powers', 'Buttons with a flame burn Ember, and it is gone. Firestorm burns their men after two seconds, and some of yours if they are fighting there.', burns),
  L('shelter', 'marshal', 'battle:powers', 'Ward shelters one part of your line from fire, arrows and charges for ten seconds. Courage lifts the whole line: nobody runs for six seconds.', S => burns(S) && !!(S.tut && S.tut.done.powers)),
  L('dragon', 'marshal', 'battle:dragon', 'The dragon fights for you here. Six seconds after you call, it burns one part of their line. It costs you no Ember.', S => fightAt(S, 'fight') && !!S.battle.sides[0].drake && S.battle.sides[0].drake.passes > 0),
  L('host', 'marshal', 'tab:host', 'Your soldiers. Raise more of them here, and send them across the map.', S => !locked(S).host && S.t >= 1),
  L('laws', 'chancellor', 'seg:realm:laws', 'Your laws: how much tax, how much bread, how many soldiers. Each one pleases somebody and annoys somebody else.', S => S.t >= 1),
  L('hearth', 'warden', 'seg:realm:hearth', 'The fire under your castle. You can ask it for help here, and pay with Ember.', S => !locked(S).hearth),
  L('works', 'chancellor', 'seg:realm:works', 'Great works take several seasons to build, and change your kingdom for good.', S => S.t >= 2, S => !!S.works.cur || S.works.done.length > 0),
  L('estates', 'chancellor', 'estates', 'The Commons, the Lords and the Keepers. Keep each above its lower mark, or there will be trouble.', S => S.t >= 2),
  L('envoys', 'whisperer', 'tab:envoys', 'Your neighbours. You can send somebody to them with a gift, an offer or a threat.', S => !locked(S).envoys),
];
// at the end of a season: which idle hints stood there, so that the next one does not repeat them
step(20, 'hints', S => { if (S.tut && S.court) S.tut.hints = { t: S.t + 1, said: advice(S).filter(a => a.level === 'idle').map(a => a.text) }; });
init(950, 'lessons', S => { S.tut = { off: false, done: {} }; });
// every lesson that could be taught now, in order; the interface shows the first whose place is on the screen
export const lessons = S => (off(S) || !S.tut || S.over ? [] : LESSONS.filter(l => !S.tut.done[l.id] && l.when(S) && !l.done(S)).map(l => ({ id: l.id, seat: l.seat, at: l.at, text: typeof l.text === 'function' ? l.text(S) : l.text, card: l.card })));
// Whoever has done the thing need not be told how, whether the lesson had come by then or not, and whatever became of it since.
const DOES = { build: 'build', fortify: 'build', move: 'banners', attack: 'banners', siege: 'banners', raise: 'host', recruit: 'host', law: 'laws', miracle: 'hearth', hearth: 'hearth', work: 'works', envoy: 'envoys' };
on('acted', (S, x) => { if (S.tut && S.tut.done && DOES[x.type]) S.tut.done[DOES[x.type]] = true; });
action('tut', {
  gates: ['any'],
  check: (S, a) => (['ok', 'skip', 'on'].indexOf(a.k) < 0 ? 'There is no such lesson.' : a.k === 'ok' && !LESSONS.some(l => l.id === a.id) ? 'There is no such lesson.' : null),
  run(S, a) { if (a.k === 'ok') S.tut.done[a.id] = true; else S.tut.off = a.k === 'skip'; },
});
