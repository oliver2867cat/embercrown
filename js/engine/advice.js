// What next? The one line above the tabs, what is still locked in the first year, and the lessons.
// The hint belongs to the table, not to a councillor: it says plain, mechanical things that are true. A line has 36 characters.
import { action, init } from './core.js';
import { dangers } from './season.js';
import { heldIds, atWar, status } from './ledger.js';
import { canBuild } from './economy.js';
import { worksInfo } from './works.js';
import { oathInfo } from './oaths.js';
import { PROVINCES } from './data/provinces.js';
import { HOUSE, ownerName } from './data/houses.js';
import { BUILDINGS } from './data/ids.js';

export const HINT_MAX = 36;
const N = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const pname = p => PROVINCES[p].name;
const fit = (...lines) => lines.filter(l => l.length <= HINT_MAX)[0] || lines[lines.length - 1].slice(0, HINT_MAX);

const RISK = {
  gold: ['The treasury runs dry this season.', 'sheet:account'], dues: ['There is no gold for the tribute.', 'sheet:account'], grain: ['There is not enough bread.', 'sheet:account'],
  commons: ['The Commons are close to rising.', 'seg:realm:overview'], lords: ['The Lords are close to plotting.', 'seg:realm:overview'],
  keepers: ['The Keepers are close to schism.', 'seg:realm:overview'], siege: ['Cinderfell is under siege.', 'select:prov:cinderfell'],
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
export function advice(S) {
  if (S.over || !S.prov) return [];
  const out = [], add = (level, id, text, go) => out.push({ id, text, go, level }), n = (S.court || []).length, shut = locked(S);
  if (n) add('court', 'court', (N[n] || n) + (n === 1 ? ' matter waits' : ' matters wait') + ' in court.', 'tab:court');
  // what could go wrong this season
  for (const d of dangers(S)) {
    if (RISK[d.id]) add('risk', d.id, RISK[d.id][0], RISK[d.id][1]);
    else if (d.id === 'revolt') { const p = heldIds(S).filter(q => S.prov[q].rage > 0)[0]; add('risk', 'revolt', fit(pname(p) + ' is close to revolt.', 'A province is close to revolt.'), 'select:prov:' + p); }
  }
  for (const o of oathInfo(S)) if (o.status === 'open' && o.state !== 'kept' && o.left !== null && o.left <= 2)
    add('risk', 'oath', o.left <= 1 ? fit('Oath to ' + o.toName.replace(/^House |^the /, '') + ' is due now.', 'An oath is due now.') : 'An oath of yours is at risk.', 'seg:court:oaths');
  const near = threats(S);
  for (const x of near.slice(0, 2)) add('risk', 'host', fit((x.owner === 'rebels' ? 'Rebels' : x.owner === 'grey' ? 'The Grey' : ownerName(S, x.owner, true)) + (x.owner === 'rebels' ? ' near ' : x.owner === 'grey' ? ' nears ' : ' host near ') + pname(x.p) + '.', 'A host is near ' + pname(x.p) + '.', 'An enemy host is near.'), 'select:prov:' + x.p);
  for (const h of Object.keys(S.houses || {})) if (status(S, h) === 'truce' && S.houses[h].until && S.houses[h].until - S.t <= 2) add('risk', 'truce', fit('Truce with ' + HOUSE[h].short + ' ends soon.', 'A truce ends soon.'), 'sheet:house:' + h);
  // strength that stands idle
  const mineA = (S.armies || []).filter(a => a.owner === 'player' && !a.moved);
  if (!shut.host && mineA.length && (near.length || atWar(S).length)) add('idle', 'army', fit('Your host waits at ' + pname(mineA[0].at) + '.', 'Your host has no orders.'), 'select:army:' + mineA[0].id);
  if (!shut.works && !S.works.cur && worksInfo(S).paths.some(p => p.works.some(w => !w.off && !w.done))) add('idle', 'work', 'No great work is under way.', 'seg:realm:works');
  const site = heldIds(S).filter(p => !S.prov[p].build && BUILDINGS.some(b => !canBuild(S, p, b)))[0];
  if (site) add('idle', 'build', fit(pname(site) + ' has room to build.', 'There is room to build.'), 'sheet:province:' + site);
  if (!out.length) add('none', 'end', 'All is in hand. End the season.', 'sheet:seasonend');
  return out;
}

// ---------------------------------------------------------------------------------------- the first year
const off = S => !!(S.tut && S.tut.off);
export function locked(S) {
  const t = S.t, chose = S.chose || {}, open = off(S), fire = !!chose.thin_harvest || t >= 3;
  return {
    host: open || chose.harrow_bridge || t >= 2 ? null : 'The Marshal musters the host in summer.',
    laws: open || t >= 1 ? null : 'The clerks will bring you the laws in summer.',
    works: open || t >= 2 ? null : 'Nothing so large can be begun before the autumn.',
    hearth: open || fire ? null : 'The Hearthwarden will show you in the autumn.',
    powers: open || fire ? null : 'The Hearthwarden will show you in the autumn.',
    envoys: open || t >= 3 ? null : 'No envoy rides in your first year.',
  };
}
// Lessons are single lines on the thing itself, one at a time, each shown once. at: what it points to (the interface
// marks those places with data-lesson). done: nothing left to teach. Said by a councillor, and always true.
const L = (id, seat, at, text, when, done) => ({ id, seat, at, text, when, done: done || (() => false) });
export const LESSONS = [
  L('stores', 'chancellor', 'top', 'Your stores. The small number is what this season should bring.', S => S.t === 0),
  L('build', 'chancellor', 'map:harrowdale', 'Harrowdale has room to build. Tap it.', S => S.t <= 1 && !!S.prov.harrowdale && S.prov.harrowdale.owner === 'player' && BUILDINGS.some(b => !canBuild(S, 'harrowdale', b)), S => heldIds(S).some(p => S.prov[p].build)),
  L('season', 'chancellor', 'season', 'When you have done all you mean to, end the season.', S => S.t === 0 && !S.court.length, S => S.t > 0),
  L('line', 'marshal', 'battle:line', 'Foot in front, bows behind. Tap a company, then a place, to move it.', S => !!S.battle),
  L('lane', 'marshal', 'battle:lanes', 'Three lanes. Tap a lane, then give it an order.', S => !!S.battle && !!S.battle.begun),
  L('warning', 'marshal', 'battle:warning', 'They mean to charge. Hold, and set spears will break it.', S => !!S.battle && !!S.battle.begun),
  L('host', 'marshal', 'tab:host', 'Your host. Fill the ranks here, and send it across the map.', S => !locked(S).host && S.t >= 1),
  L('laws', 'chancellor', 'seg:realm:laws', 'Taxes, bread and the levy. Each one is a trade.', S => S.t >= 1),
  L('hearth', 'warden', 'seg:realm:hearth', 'The fire will do what you ask of it. Ember is the price.', S => !locked(S).hearth),
  L('works', 'chancellor', 'seg:realm:works', 'A great work takes seasons, and changes the realm for good.', S => S.t >= 2, S => !!S.works.cur || S.works.done.length > 0),
  L('estates', 'chancellor', 'estates', 'Three estates hold you up. Keep each above its lower mark.', S => S.t >= 2),
  L('envoys', 'whisperer', 'tab:envoys', 'Everybody has a price or a grudge. Send somebody to ask which.', S => !locked(S).envoys),
];
init(950, 'lessons', S => { S.tut = { off: false, done: {} }; });
// every lesson that could be taught now, in order; the interface shows the first whose place is on the screen
export const lessons = S => (off(S) || !S.tut || S.over ? [] : LESSONS.filter(l => !S.tut.done[l.id] && l.when(S) && !l.done(S)).map(l => ({ id: l.id, seat: l.seat, at: l.at, text: l.text })));
action('tut', {
  gates: ['any'],
  check: (S, a) => (['ok', 'skip', 'on'].indexOf(a.k) < 0 ? 'There is no such lesson.' : a.k === 'ok' && !LESSONS.some(l => l.id === a.id) ? 'There is no such lesson.' : null),
  run(S, a) { if (a.k === 'ok') S.tut.done[a.id] = true; else S.tut.off = a.k === 'skip'; },
});
