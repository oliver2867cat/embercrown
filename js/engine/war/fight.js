// A battle the player has a hand in, from the first line-up to who holds the field. S.battle is the battle itself, exactly as
// battle.js keeps it (contract section 8); S.fight is the campaign's note of who was in it and what hangs on it (plans.js, intel.js).
import { emit, say, cue, chron, raise, clamp } from '../core.js';
import { rand } from '../rng.js';
import { createBattle, finished, handOver } from '../battle.js';
import { mine } from '../ledger.js';
import { spendEmber } from '../works.js';
import { WAR_NUM } from '../data/war.js';
import { SEAT } from '../data/provinces.js';
import { HOUSE, leaderOf } from '../data/houses.js';
import { armyById, bestLeader, dropArmy, fallBack, fullMen, hostile, laySiege, muster, open, sweepEmpty, syncPower } from './armies.js';
import { cap1, foeName, formOf, placeOf, scoutOf, setupOf } from './intel.js';
import { conquer, offer, rebelsWin, tableClear } from './conquest.js';
import { planDefence } from './plans.js';

export function openFight(S, f, auto, ev) {
  const foes = f.foes.map(id => armyById(S, id)).filter(Boolean);
  if (auto) f.easy = true;
  // The captains line everybody up; whoever leads can still change it. The page before the battle has weighed it, so that this costs
  // nothing here (whenWeighed in js/ui/screens/war.js). No page comes before a battle out of a story: there they stand in the first way.
  if (!f.story) f.form = formOf(S, f);
  const B = createBattle(setupOf(S, f, 1 + Math.floor(rand(S) * 4294967294))), lead = bestLeader(S, foes, f.foe);
  B.about = { at: f.at, place: f.place || placeOf(f.at), foe: f.foe, leader: lead.name, scout: foes.length ? foes.reduce((n, a) => Math.min(n, scoutOf(S, a)), 3) : f.wall ? 2 : 1, odds: null };       // the odds are asked for on the screen, slice by slice: battleOdds in intel.js
  const chief = bestLeader(S, f.armies.map(id => armyById(S, id)).filter(a => a && a.owner === 'player'), 'player');
  f.led = { id: chief.id, name: chief.name };
  S.battle = B; S.fight = f;
  cue(ev, 'horn');
  if (auto) { handOver(B); decided(S); }
}
// The last blow has fallen, but the result still lies on the table: what the aftermath page may say about it.
export function decided(S) {
  const B = S.battle, f = S.fight, r = finished(B);
  if (!r || !f || !B.about || B.about.spoils) return;
  const won = r.winner === f.me, them = f.me === 'att' ? 'def' : 'att', out = [];
  if (won && f.takes) out.push({ text: placeOf(f.at) + ' opens its gates', tone: 'good', icon: 'fort' });
  if (won && f.gates) out.push({ text: 'The siege of ' + placeOf(f.at) + ' begins', tone: 'neutral', icon: 'fort' });
  if (!won && losesLand(S, f)) out.push({ text: placeOf(f.at) + ' is lost', tone: 'bad', icon: 'fort' });
  const who = prisoner(S, f, r);
  if (who) out.push({ text: cap1(who.name) + ' is your prisoner', tone: 'good', icon: 'crown' });
  else if (won && r.commander[them] === 'captured' && ransomable(f)) out.push({ text: '+' + WAR_NUM.ransom + ' gold in ransom', tone: 'good', icon: 'gold' });
  const c = commandersEnd(S, f, r.commander[f.me]);
  if (c) out.push(...c.chips);
  B.about.spoils = out;
}
// Somebody with a name, taken alive: the court asks what is to be done about it (events/sieges.js). Whoever has none is bought back the same evening.
function prisoner(S, f, r) {
  const name = S.battle.about && S.battle.about.leader;
  return r.winner === f.me && r.commander[f.me === 'att' ? 'def' : 'att'] === 'captured' && HOUSE[f.foe] && name ? { h: f.foe, name, lead: name === leaderOf(S, f.foe) } : null;
}
// What becomes of whoever led your side: { chips, line, apply } or null. The marshal, your sister and you always come back in
// the end; a captain who is killed, or whom you cannot buy back, is followed by a new one who still has it all to learn.
function commandersEnd(S, f, fate) {
  const who = f.led;
  if (f.kind === 'stand' || !who || who.id === 'guard' || ['wounded', 'captured', 'slain'].indexOf(fate) < 0) return null;
  const slot = /^c\d+$/.test(who.id), you = who.id === 'ruler', name = you ? 'You' : who.name, was = you ? ' were' : ' was', where = f.place || placeOf(f.at), chip = (text, icon) => ({ text, tone: 'bad', icon: icon || 'army' });
  const seat = !you && !slot && who.id !== 'liora' ? ' You don\'t need two good legs to sit in the council.' : '';
  const away = n => ({ chips: [chip((you ? 'You' : name) + ' cannot lead armies for ' + n + ' seasons')], apply() { S.hurt[who.id] = S.t + n; } });
  const lost = how => ({ chips: [chip('A new captain, who has it all to learn')], line: name + how + ' at ' + where + '. Somebody younger has the army now.', apply() { const c = S.captains[who.id]; S.captains[who.id] = { n: (c ? c.n : 0) + 1, t: S.t }; delete S.hurt[who.id]; } });
  if (fate === 'slain' && slot) return lost(' was killed');
  if (fate === 'captured' && ransomable(f)) {
    if (S.res.gold >= WAR_NUM.ransom) return { chips: [chip('-' + WAR_NUM.ransom + ' gold in ransom', 'gold')], line: name + was + ' taken at ' + where + ', and bought back the same evening for ' + WAR_NUM.ransom + ' gold.', apply() { S.res.gold -= WAR_NUM.ransom; } };
    return slot ? lost(' was taken, and you had no ransom to send,') : Object.assign(away(WAR_NUM.prisoner), { line: name + was + ' taken at ' + where + '. There was no gold for a ransom. ' + (you ? 'You were let go on your word' : name + ' was let go on a promise') + ': no leading of armies for ' + WAR_NUM.prisoner + ' seasons.' + (seat ? ' The promise says nothing about the council.' : '') });
  }
  if (fate === 'captured' && slot) return lost(' was dragged off');
  return Object.assign(away(WAR_NUM.wounded), { line: name + was + ' wounded at ' + where + ', and cannot lead an army for ' + WAR_NUM.wounded + ' seasons.' + seat });
}
const ransomable = f => f.foe !== 'grey' && f.foe !== 'rebels';
const losesLand = (S, f) => f.kind === 'defend' && f.how !== 'raid' && f.gar === 'me' && mine(S, f.at);

// ---------------------------------------------------------------------------------------- what it cost
// Companies the campaign knows go home with the men they have left. Shapes nobody knows are forgotten.
function writeBack(S, r, f) {
  const by = {};
  for (const w of ['att', 'def']) for (const u of r.units[w]) if (u.id !== undefined && u.src !== null && u.src !== undefined) by[u.src] = u;
  const gone = { mine: [], owners: {} };
  for (const id of f.armies.concat(f.foes)) {
    const a = armyById(S, id);
    if (!a) continue;
    a.units = a.units.filter(u => {
      const x = by[u.id];
      if (!x) return true;                                  // in training, or never on the field
      u.men = Math.max(0, Math.min(fullMen(u.type), Math.round(x.men)));
      u.xp = clamp(Math.round(x.xp || 0), 0, 3);
      if (!x.disband && u.men >= fullMen(u.type) * WAR_NUM.disband) return true;
      if (a.owner === 'player') gone.mine.push(u.type);
      return false;
    });
    gone.owners[a.owner] = true;
  }
  sweepEmpty(S);
  for (const o of Object.keys(gone.owners)) syncPower(S, o);
  return gone;
}
// how a battle went, in numbers: share of each side lost, and companies that did not come back
export function lossesOf(r) {
  if (!r) return null;
  const one = w => ({ start: r.losses[w].start, end: r.losses[w].end, share: r.losses[w].share, companies: r.units[w].filter(u => u.disband).length });
  return { winner: r.winner, att: one('att'), def: one('def') };
}
// companies that came out of nobody's army and were destroyed: a story's foe pays for them out of its host
function strangers(r, side) { return r.units[side].filter(u => (u.src === null || u.src === undefined) && u.disband).length; }

const list = (S, ids) => ids.map(id => armyById(S, id)).filter(Boolean);
function flee(S, a, field, ev) {
  const name = cap1(a.name), own = a.owner === 'player', to = fallBack(S, a, field);
  if (own) say(ev, to ? name + ' fell back to ' + placeOf(to) + '.' : name + ' had nowhere to fall back to, and is no more.', 'bad');
  return to;
}
export function closePending(S, id) { S.pendingBattles = (S.pendingBattles || []).filter(b => b.id !== id); }
// entries nobody can answer any more: the attacker is gone, or there is nothing left there to defend
export function prunePending(S) { S.pendingBattles = (S.pendingBattles || []).filter((b, i) => planDefence(S, i)); }
export function queueDefence(S, a, at, kind) {
  const l = S.pendingBattles || (S.pendingBattles = []);
  if (l.some(b => b.attacker === a.id)) return;
  S.nextId = (S.nextId || 0) + 1;
  l.push(Object.assign({ id: 'b' + S.nextId, attacker: a.id, at }, kind && kind !== 'assault' ? { kind } : {}));
}

// ---------------------------------------------------------------------------------------- when it is over
export function settle(S, ev) {
  const f = S.fight, r = finished(S.battle), lines = S.battle.set.lines, won = r.winner === f.me, them = f.me === 'att' ? 'def' : 'att', st = S.stats, ours = list(S, f.armies);
  const present = ours.map(a => a.id), end = commandersEnd(S, f, r.commander[f.me]), taken = prisoner(S, f, r);
  S.battle = null; S.fight = null;
  const gone = writeBack(S, r, f);
  spendEmber(S, r.ember[f.me] || 0, ev, 'battle', f.at);
  st[won ? 'battlesWon' : 'battlesLost'] = (st[won ? 'battlesWon' : 'battlesLost'] || 0) + 1;
  if (!won && f.at !== SEAT && st.lostT === undefined) st.lostT = S.t;      // the season of the first battle lost away from home: some of those men come back a year later
  const h = S.houses && S.houses[f.foe];
  if (h && !f.wall && !f.story) h.score = (h.score || 0) + (won ? 10 : -10);
  if (won && !taken && r.commander[them] === 'captured' && ransomable(f)) S.res.gold += WAR_NUM.ransom;
  if (gone.mine.length) say(ev, gone.mine.length === 1 ? 'One company did not come back.' : gone.mine.length + ' companies did not come back.', 'bad');
  chron(S, (won ? 'You beat ' : 'You lost to ') + (f.name || foeName(S, f.foe)) + ' at ' + (f.place || placeOf(f.at)) + '.', 'war');
  if (end) { end.apply(); say(ev, end.line, 'bad'); chron(S, end.line, 'war'); }
  const result = won ? 'won' : 'lost', tellAll = () => emit('battleEnd', S, { result, at: f.at, kind: f.story ? f.kind : f.wall ? (f.me === 'att' ? 'assault' : 'defence') : 'field', foe: f.foe, losses: lossesOf(r), lines: lines ? lines.slice() : null }, ev);
  if (f.story) {
    const lost = strangers(r, them);
    if (h && lost && typeof h.power === 'number') { h.power = Math.max(1, h.power - lost); muster(S, f.foe); }
    tellAll();
    const card = won ? f.story.win : f.story.lose;
    if (!S.over && card) {
      raise(S, card, Object.assign({}, f.story.ctx, { h: f.foe, result }), true, ev);
      // what came of a battle is told before anything else that was waiting
      const at = (S.court || []).map(c => c.id).lastIndexOf(card);
      if (at > 0) S.court.unshift(S.court.splice(at, 1)[0]);
    }
  } else if (f.kind === 'defend') { closePending(S, f.pend); tellAll(); afterDefence(S, f, won, ev); }
  else { tellAll(); afterAttack(S, f, won, present, ev); }
  if (taken && !S.over) {
    chron(S, 'You took ' + taken.name + ' alive at ' + (f.place || placeOf(f.at)) + '.', 'war');
    // the Baron, taken in his own hall, is carried in by the story (ulric_in_chains)
    if (!(taken.lead && f.foe === 'varkald' && f.takes && f.at === 'irontor' && !(S.seenEv || {}).ulric_in_chains)) raise(S, 'taken_alive', { h: f.foe, p: f.at, who: taken.name, lead: taken.lead }, true, ev);
  }
  sweepEmpty(S); prunePending(S);
  tableClear(S, ev);
  if (!S.over) emit('fieldClear', S, { at: f.at }, ev);
}

function afterAttack(S, f, won, present, ev) {
  const field = f.at, mineA = list(S, present), foes = list(S, f.foes);
  for (const a of mineA) if (a.owner === 'player') a.moved = true;
  if (!won) {
    for (const a of mineA) {
      if (a.at !== field) { if (!open(S, a.owner, a.at)) flee(S, a, a.at, ev); continue; }      // beaten at the border: still where it set out from
      if (mine(S, field)) a.siege = null; else flee(S, a, field, ev);
    }
    return;
  }
  for (const a of foes) flee(S, a, field, ev);
  const went = list(S, [f.by].concat(f.join || []));
  for (const a of went) { a.at = field; delete a.from; }
  if (f.kind === 'relief') { say(ev, 'The field at ' + placeOf(field) + ' is yours.', 'good'); return; }
  if (!mineA.some(a => a.owner === 'player')) return;       // won, and nobody left standing to walk in
  if (f.takes) { offer(S, field); return; }
  if (f.gates && went.length && hostile(S, 'player', S.prov[field].owner)) {
    for (const a of went) if (!a.siege) laySiege(S, a, field);
    say(ev, 'The field at ' + placeOf(field) + ' is yours. Your army stands before the walls.', 'good');
  }
}
function afterDefence(S, f, won, ev) {
  const foes = list(S, f.foes), ours = list(S, f.armies);
  if (won) {
    for (const a of foes) if (a.vanish) dropArmy(S, a); else flee(S, a, f.at, ev);
    say(ev, placeOf(f.at) + ' held.', 'good');
    if (f.foe === 'rebels') { S.prov[f.at].unrest = Math.min(S.prov[f.at].unrest, 60); S.prov[f.at].rage = 0; }
    return;
  }
  if (f.how === 'raid') {
    for (const a of foes) dropArmy(S, a);
    if (mine(S, f.at)) S.prov[f.at].unrest = clamp(S.prov[f.at].unrest + 8, 0, 100);
    say(ev, cap1(f.name || foeName(S, f.foe)) + ' took what they wanted from ' + placeOf(f.at) + ' and left.', 'bad');
    for (const a of ours) if (!mine(S, f.at)) flee(S, a, f.at, ev);
    return;
  }
  for (const a of ours) flee(S, a, f.at, ev);
  if (!mine(S, f.at)) return;
  const owner = f.foe;
  if (owner === 'rebels') { rebelsWin(S, f.at, ev); return; }
  for (const a of foes) { a.siege = null; delete a.from; }
  conquer(S, f.at, owner, 'assault', ev);
  for (const a of foes) if (a.vanish && armyById(S, a.id)) dropArmy(S, a);
}
