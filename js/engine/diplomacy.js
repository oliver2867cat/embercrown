// Dealing with the other powers: the effects a card may use on them, and the envoys the ruler sends (systems.md 9.5).
// terms() is asked by the check, by the action and by the screen alike, so what is shown beforehand is what counts.
import { action, effect, custom, on, signsOnCard, applyEffect, clamp, cue, chron, say, EFFECTS } from './core.js';
import { warBreaks } from './oaths.js';
import { HOUSE, verb, standsIn } from './data/houses.js';
import { PROVINCES } from './data/provinces.js';
import { POWER, HOUSE_NUM as N, ENVOY, ENVOYS, EYE } from './data/powers.js';
import { ECON } from './data/buildings.js';
import { RANKS } from './data/ranks.js';
import { LINES, MORE, STILL_YES, STILL_NO, INTRO, FAITHLESS, SCENE, LABEL, HINT, TITLE, SAID } from './data/envoy-lines.js';
import { atWar, friendly, boundHearths, heldIds, rankOf, revealed, status, tributeOf, done } from './ledger.js';
import { housesOf, validHouse } from './effects.js';
import { lacking, seasonsText } from './provinces-info.js';
import { fieldMV, muster } from './war/armies.js';
import { addRel, declareWar, halved, houseMV, living, seatHeld, setStatus, touches, warCost, words } from './houses.js';
import { aidOf, sendAid } from './ai-war.js';

const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const signed = n => (n > 0 ? '+' : n < 0 ? '-' : '') + Math.abs(n);
const tone = n => (n > 0 ? 'good' : n < 0 ? 'bad' : 'neutral');
const chip = (text, t, icon) => ({ text, tone: t, icon });
const r1 = n => Math.round(n * 10) / 10 + 0;
const holds = h => verb(h, ' holds its land from you', ' hold their land from you');

// ---------------------------------------------------------------------------------------- effects
const num = k => e => (typeof e[k] === 'number' && isFinite(e[k]) ? validHouse(e) : k + ' must be a number');
// A chip may never give away whom a councillor serves before the whole court knows it.
const hush = (S, h) => h === 'patron' && !(S.traitor && (S.traitor.exposed || S.traitor.struck));
const nameFor = (S, e, ctx, key) => { const h = e[key || 'house'], l = housesOf(S, e, ctx, key); return hush(S, h) || !l.length ? null : h === 'all' ? { name: 'Every house', icon: 'envoys', l } : { name: cap1(HOUSE[l[0]].name), icon: l[0], l }; };
// A great kindness is remembered for a year (ai-eye.js), and it wipes out an old score; an injury wipes out the kindness.
const remember = (S, h, n) => { const F = S.houses[h].flags; if (n >= EYE.kind.from) { F.kind = S.t; delete F.grudge; } else if (n <= -EYE.kind.from) delete F.kind; };
effect('rel', {
  valid: num('rel'),
  describe(S, e, ctx) { const w = nameFor(S, e, ctx); return w ? chip(w.name + ' ' + signed(Math.round(e.rel)), tone(e.rel), w.icon) : null; },
  apply(S, e, ctx) { for (const h of housesOf(S, e, ctx)) { addRel(S, h, e.rel); if (e.house !== 'patron') remember(S, h, e.rel); } },
});
// The last company of a house stays: what it is said to lose is what it has to lose.
effect('power', {
  valid: num('power'),
  describe(S, e, ctx) {
    const w = nameFor(S, e, ctx), one = w && w.l.length === 1 ? w.l[0] : null, d = Math.round(e.power), n = one && d < 0 ? Math.min(-d, Math.max(0, S.houses[one].power - 1)) : Math.abs(d);
    return w && n ? chip(w.name + (d < 0 ? verb(one, ' loses ', ' lose ') : verb(one, ' gains ', ' gain ')) + (n === 1 ? 'a company' : n + ' companies'), tone(-d), w.icon) : null;
  },
  apply(S, e, ctx) { for (const h of housesOf(S, e, ctx)) { S.houses[h].power = Math.max(1, S.houses[h].power + Math.round(e.power)); if (S.armies) muster(S, h); } },
});
// A peace that was made at court is kept: that house does not begin a war of its own for years afterwards.
const swear = (S, h, ctx) => { if (ctx && ctx.card) S.houses[h].flags.word = S.t; };
const each = (key, text, chipTone, apply, more) => effect(key, {
  valid: e => validHouse(e, key) || (e.for !== undefined && !(e.for > 0) ? 'for must be a number of seasons' : null),
  describe(S, e, ctx) {
    const w = nameFor(S, e, ctx, key), l = w ? w.l.filter(h => would(S, h, key)) : [];
    return l.length ? chip(text(e[key] === 'all' ? 'every house' : HOUSE[l[0]].name, e, S, l[0]), chipTone, key === 'war' ? 'attack' : key === 'peace' ? 'peace' : w.icon) : null;
  },
  apply(S, e, ctx, ev) { for (const h of (more ? more(S, e, ctx, ev) : housesOf(S, e, ctx, key))) if (would(S, h, key)) apply(S, h, e, ctx || {}, ev || []); },
});
const TO = { war: 'war', peace: 'peace', pact: 'pact', ally: 'ally', vassal: 'vassal' };
// a lesser bond never replaces a greater one
function would(S, h, key) {
  const st = status(S, h);
  return !st ? false : key === 'peace' ? st === 'war' : key === 'pact' ? st !== 'ally' && st !== 'vassal' : key === 'ally' ? st !== 'ally' && st !== 'vassal' : st !== TO[key];
}
each('war', n => 'War with ' + n, 'bad', (S, h, e, ctx, ev) => {
  // cards have weighed their own price already; the first blow of an army, and a herald, are weighed here
  if (ctx.cause === 'attack') declareWar(S, h, 'attack', ev, words(S, h, 'You have struck the first blow. You are at war with {h}.'));
  else setStatus(S, h, 'war', { by: ctx.by || 'player', cause: ctx.cause || 'story' }, ev);
});
each('peace', n => 'Peace with ' + n, 'good', (S, h, e, ctx, ev) => { setStatus(S, h, 'peace', {}, ev); swear(S, h, ctx); });
each('pact', (n, e) => 'Pact with ' + n + (e.for ? ' for ' + seasonsText(e.for) : ''), 'good', (S, h, e, ctx, ev) => {
  setStatus(S, h, 'pact', { until: e.for ? S.t + e.for : null, text: words(S, h, 'You have a pact with {h}.'), tone: 'good' }, ev); swear(S, h, ctx);
});
// You have sent soldiers against a friend: the pact is over, and they remember who ended it.
custom('pact_over', {
  valid: e => validHouse(e),
  describe: (S, e) => (status(S, e.house) === 'pact' ? chip('Your pact with ' + HOUSE[e.house].name + ' is over', 'bad', e.house) : null),
  apply(S, e, ctx, ev) {
    if (status(S, e.house) !== 'pact') return;
    S.houses[e.house].flags.faithless = S.t; setStatus(S, e.house, 'peace', { text: words(S, e.house, 'Your pact with {h} is over. You ended it.'), tone: 'warn' }, ev);
  },
});
each('ally', n => 'Alliance with ' + n, 'good', (S, h, e, ctx, ev) => { setStatus(S, h, 'ally', { text: words(S, h, '{h} is your ally.'), tone: 'good' }, ev); swear(S, h, ctx); });
each('vassal', (n, e, S, h) => cap1(n) + holds(h), 'good', (S, h, e, ctx, ev) => { setStatus(S, h, 'vassal', { text: words(S, h, '{h} has knelt to you.'), tone: 'good' }, ev); swear(S, h, ctx); });

// The scene in which the Queen of the Dragon is married names no hand but the ruler's.
on('answer', (S, x) => { if (x.id === 'seraphine_visit' && x.k === 'marry' && status(S, 'dravane')) S.houses.dravane.wed = 'ruler'; });

// ---------------------------------------------------------------------------------------- what an offer is worth to them
const DEMAND = { tribute: true, submit: true };
const handGiven = (S, who) => living(S).some(h => S.houses[h].wed === who) || (who === 'ruler' && !!S.flags.wed_seraphine) || !!S.flags['wed_' + who];
export const sharedFoes = (S, h) => atWar(S).filter(f => f !== h);

export function scoreOf(S, h, kind, a) {
  const E = ENVOY[kind], x = S.houses[h], P = POWER[h], lines = [], add = (text, n) => { if (Math.abs(n) > 1e-9) lines.push({ text, n }); }, wars = (x.wars || []).length;
  if (kind === 'truce') {
    add('They are tired of the war', x.exhaustion);
    add(x.score >= 0 ? 'What you have won' : 'What you have lost', x.score);
    if (x.flags.asks !== undefined) add('They have been hoping you would ask', E.asks);
    return { lines, need: E.yes };
  }
  if (kind === 'call') {
    add(x.rel >= 0 ? 'They like you' : 'They don\'t like you', x.rel);
    if (S.honor >= E.honor) add('Everybody knows that you keep your word', 100);
    return { lines, need: 0 };
  }
  if (!E || !E.base) return { lines, need: null };
  const forsworn = !DEMAND[kind] && S.honor <= ENVOY.low ? ENVOY.forsworn : 0;
  add(kind === 'pact' ? 'Most people would rather have a pact than none' : 'You are asking for a lot', kind === 'submit' && P.minor ? E.minor : E.base);
  add(x.rel >= 0 ? 'They like you' : 'They don\'t like you', E.rel * x.rel);
  add(S.honor >= 50 ? 'They trust your word' : 'They don\'t trust your word', E.honour * (S.honor - 50) * P.trust / 100);
  add(DEMAND[kind] ? 'They are afraid of you' : 'You frighten them', DEMAND[kind] ? 0.8 * S.dread * P.fear / 100 : -0.2 * S.dread);
  add('You are known as the Oathbreaker', forsworn);
  if (E.power) { const p = 25 * clamp(Math.log2(Math.max(1, fieldMV(S)) / Math.max(1, houseMV(S, h))), -FULL, FULL); add(p >= 0 ? 'Your army is larger than theirs' : 'Their army is larger than yours', E.power * p); }
  if (E.pride) add('Their pride', -P.pride / E.pride);
  if (kind === 'pact') {
    add('You are neighbours', touches(S, h, 'player') ? E.border : 0);
    add('They have a war of their own', wars ? E.atWar : 0);
    add('They are looking for a friend', x.flags.wish && x.flags.wish.k === 'friend' && x.flags.wish.until > S.t ? E.wish : 0);
  }
  if (kind === 'alliance') {
    const quenched = (S.grey && S.grey.quenched) || 0, extra = boundHearths(S).filter(p => p !== 'cinderfell').length;
    add('You share an enemy', atWar(S).some(f => x.wars.indexOf(f) >= 0) ? E.enemy : 0);
    add('The Grey has taken land of theirs', ((S.grey && S.grey.falls) || []).some(f => f.from === h) ? E.greyTook : 0);
    add('You have fought the Grey on their soil', x.flags.fought !== undefined || (h === 'dravane' && S.flags.seraphine === 'helped') ? E.fought : 0);
    add('There was a wedding', x.wed ? E.wed : 0);
    add('Everybody knows now what is coming', revealed(S) ? E.truth : 0);
    if (h === 'hollin') { add('You have put out a Hearth', quenched ? E.hollinQuenched : 0); add('Hearths you keep burning', E.hollinBound * extra); }
    if (h === 'sarn') { add('You have put out a Hearth', quenched ? E.sarnQuenched : 0); add('What your Keepers say of you', E.sarnKeepers * (S.estates.keepers - 50)); }
  }
  if (kind === 'marriage') add('How great your crown is', E.rank * rankOf(S).rank);
  if (kind === 'submit') {
    add('You hold their seat', seatHeld(S, h) ? E.seat : 0);
    add('They have lost half their land', halved(S, h) ? E.half : 0);
    add('The Grey is at their border', touches(S, h, 'grey') ? E.grey : 0);
  }
  return { lines, need: ENVOY.yes };
}
const total = lines => r1(lines.reduce((n, l) => n + l.n, 0));

// Peace is not free: what the envoy carries for a pact, or for a truce that they have not asked for themselves and do not pay you for.
export function peacePrice(S, h, kind) {
  const E = ENVOY[kind], x = S.houses[h];
  if (kind !== 'pact' && (kind !== 'truce' || x.flags.asks !== undefined || total(scoreOf(S, h, 'truce').lines) >= E.tribute)) return 0;
  return Math.round((E.gold + E.perProvince * heldIds(S).length) * (1 + (E.more || 0) * (x.flags.truces || 0)));
}
export const giftOff = (S, h) => offerOff(S, h, 'gift', { n: 50 });       // the smallest gift there is: why not today, or null
// Why it cannot be sent today, or null. What it needs is the same for everybody; what it is worth is their own affair.
function offerOff(S, h, kind, a) {
  const x = S.houses && Object.prototype.hasOwnProperty.call(HOUSE, h) ? S.houses[h] : null;
  if (!x) return 'There is no such house.';
  if (x.alive === false) return 'There is nobody left there to talk to.';
  if (ENVOYS.indexOf(kind) < 0) return 'No envoy would carry that.';
  if (kind !== 'war' && x.envoyT === S.t) return 'Your envoy is still on the road. Send another next season.';
  const st = x.status, war = st === 'war';
  switch (kind) {
    case 'gift': {
      if ([50, 100, 200].indexOf(a.n) < 0) return 'A gift is 50, 100 or 200 gold.';
      if (x.giftT !== null && S.t - x.giftT < ENVOY.gift.every) return 'They still have your last gift on the table. You may send another in ' + seasonsText(ENVOY.gift.every - S.t + x.giftT) + '.';
      return lacking(S, { gold: a.n });
    }
    case 'pact': return war ? 'You are at war. Make peace first.' : st === 'ally' || st === 'vassal' ? 'They are bound to you already.' : st === 'pact' && (x.until === null || x.until - S.t > ENVOY.pact.again) ? 'You have a pact with them already.' : lacking(S, { gold: peacePrice(S, h, kind) });
    case 'alliance':
      if (st === 'ally') return 'They are your ally already.';
      if (st === 'vassal') return 'They are sworn to you already.';
      if (st !== 'pact') return 'An alliance grows out of a pact. Make one first.';
      if (S.t - (x.pactT || 0) < ENVOY.alliance.age) return 'Your pact is too young. Ask again in ' + seasonsText(ENVOY.alliance.age - S.t + (x.pactT || 0)) + '.';
      return S.honor <= ENVOY.alliance.honor ? 'Nobody makes an alliance with somebody who has broken so many promises.' : S.dread >= ENVOY.alliance.dread ? 'They are too much afraid of you to stand beside you.' : null;
    case 'marriage':
      if (['ruler', 'liora'].indexOf(a.who) < 0) return 'Decide first whose hand you are offering.';
      if (war) return 'You are at war. Make peace first.';
      if (x.wed) return 'Your houses are joined already.';
      if (handGiven(S, a.who)) return a.who === 'ruler' ? 'You have given your hand already.' : 'Liora is married already.';
      if (a.who === 'ruler') return null;
      if (!S.liora || ['court', 'envoy', 'commander'].indexOf(S.liora.role) < 0) return 'Liora is not here to be asked.';
      return S.estates.commons < ENVOY.marriage.commons ? 'Liora will not leave while the Commons are so unhappy.' : S.dread >= ENVOY.marriage.dread ? 'Liora will not be sent anywhere by somebody people are this afraid of.' : null;
    case 'truce': return war ? lacking(S, { gold: peacePrice(S, h, kind) }) : 'You are not at war with them.';
    case 'call': {
      if (st !== 'ally' && st !== 'vassal') return 'Only an ally or a vassal can be called.';
      const foes = sharedFoes(S, h);
      if (!foes.length) return 'You are not at war with anybody.';
      if (a.foe !== undefined && foes.indexOf(a.foe) < 0) return 'You are not at war with them.';
      return x.flags.called ? 'They are in your war already.' : null;
    }
    case 'tribute': case 'submit':
      if (st === 'ally') return 'You do not ask that of an ally.';
      if (st === 'vassal') return 'They hold their land from you already.';
      if (kind === 'submit') return null;
      return war ? 'You are at war. Beat them, and offer a truce.' : (x.tributeUntil || 0) > S.t ? 'They are paying you already.' : null;
    case 'war': return war ? 'You are at war with them already.' : null;
  }
  return null;
}

export const giftWorth = (S, h, n) => { const w = S.houses[h].flags.wish; return Math.round(ENVOY.gift[n] * (0.5 + POWER[h].greed / 100) * (w && w.k === 'gift' && w.until > S.t ? ENVOY.gift.wish : 1)); };
const tradeOf = (S, h) => Math.round(POWER[h].trade * (done(S, 'roads') ? ECON.roads.trade : 1));
// { yes: chips if they agree, no: chips if they do not }
function prospects(S, h, kind, a) {
  const name = cap1(HOUSE[h].name), x = S.houses[h], yes = [], no = [], gold = n => chip('+' + n + ' gold a season', 'good', 'gold'), dues = Math.round(tributeOf(S, h)), trade = friendly(S, h) ? 0 : tradeOf(S, h);
  if (kind === 'gift') yes.push(chip('-' + a.n + ' gold', 'bad', 'gold'), chip(name + ' +' + giftWorth(S, h, a.n), 'good', h), chip('Your only envoy to them this season', 'neutral', 'envoys'));
  if (kind === 'pact' || kind === 'truce') { const n = peacePrice(S, h, kind); if (n) yes.push(chip('-' + n + ' gold', 'bad', 'gold')); }
  if (kind === 'pact') { yes.push(chip('Pact for ' + seasonsText(ENVOY.pact.for), 'good', h)); if (trade) yes.push(gold(trade)); }
  if (kind === 'alliance') yes.push(chip('Alliance with ' + HOUSE[h].name, 'good', h));
  if (kind === 'marriage') yes.push(chip(name + ' +' + ENVOY.marriage.gain, 'good', h), chip(a.who === 'liora' ? 'Liora goes to live there' : 'Your hand is given', 'neutral', 'crown'));
  if (kind === 'tribute') { yes.push(chip('+' + dues + ' gold a season for ' + seasonsText(N.tribute), 'good', 'gold'), chip(name + ' ' + N.bow, 'bad', h)); no.push(chip(name + ' ' + N.refused, 'bad', h)); }
  if (kind === 'submit') { yes.push(chip(name + holds(h), 'good', h)); const n = ((x.tributeUntil || 0) > S.t ? 0 : dues) + trade; if (n) yes.push(gold(n)); no.push(chip(name + ' ' + N.refused, 'bad', h)); }
  if (kind === 'truce') {
    yes.push(chip('Truce for ' + seasonsText(N.truce), 'good', 'peace'));
    for (const p of Array.from(new Set((S.armies || []).filter(b => b.owner === 'player' && b.siege && S.prov[b.siege.p].owner === h).map(b => b.siege.p)))) yes.push(chip('Your siege of ' + PROVINCES[p].name + ' ends', 'bad', 'attack'));
    if (total(scoreOf(S, h, 'truce', a).lines) - (x.flags.asks !== undefined ? ENVOY.truce.asks : 0) >= ENVOY.truce.tribute) yes.push(chip('+' + dues + ' gold a season for ' + seasonsText(N.tribute), 'good', 'gold')); }
  if (kind === 'call') yes.push(chip(['Nobody can be spared to come to you', 'One company comes to you', 'Two companies come to you', 'Three companies come to you'][aidOf(S, h)], aidOf(S, h) ? 'good' : 'neutral', 'army'), chip('War between them and ' + HOUSE[a.foe || sharedFoes(S, h)[0] || h].name, 'neutral', 'attack'));
  if (kind === 'war') { const c = warCost(S, h); yes.push(chip('War with ' + HOUSE[h].name, 'bad', 'attack')); if (c.honour) yes.push(Object.assign(chip('Honour ' + signed(c.honour), tone(c.honour), 'honor'), { why: c.then })); yes.push(Object.assign(chip('Every other house ' + N.others, 'bad', 'envoys'), { why: 'They wonder who will be next.' })); for (const s of warBreaks(S, h)) yes.push(Object.assign({ ahead: true }, s)); }          // ahead: once it is done, the oath itself says so
  return { yes, no };
}
const verdict = (score, need) => (need === null ? 'Certain' : score >= need ? 'They would say yes' : score >= need - 8 ? 'They would say no, but not by much' : 'They would say no');
const VARIANTS = { gift: [{ n: 50 }, { n: 100 }, { n: 200 }], marriage: [{ who: 'ruler' }, { who: 'liora' }] };

// what would bring them round, for an offer that they would refuse today
// (nothing is named that is as high as it goes already)
const FULL = 1.5;                       // an army three times theirs counts for no more than that
function helpOf(S, h, kind) {
  if (kind === 'truce') return 'A gift does not count in a war.';
  const x = S.houses[h], gift = x.rel < 100, word = S.honor < 100, army = Math.log2(Math.max(1, fieldMV(S)) / Math.max(1, houseMV(S, h))) < FULL, l = (kind === 'pact' ? [gift && 'a gift', word && 'being known to keep your word'] : kind === 'call' ? [gift && 'a gift'] :
    kind === 'alliance' ? [gift && 'gifts', word && 'Honour', !atWar(S).some(f => x.wars.indexOf(f) >= 0) && 'an enemy that you share'] : kind === 'marriage' ? [gift && 'gifts', word && 'Honour', rankOf(S).rank < RANKS.length - 1 && 'a higher crown'] :
      kind === 'tribute' ? [army && 'a much larger army than theirs', S.dread < 100 && 'Dread'] : [!(seatHeld(S, h) && halved(S, h)) && 'their land in your hands', army && 'a much larger army than theirs']).filter(Boolean);
  return l.length ? 'What would change it: ' + (l.length > 1 ? l.slice(0, -1).join(', ') + (l.length > 2 || /^a much/.test(l[0]) || kind === 'pact' ? ',' : '') + ' and ' : '') + l[l.length - 1] + '.' : null;
}
// The sum under a truce, for somebody who has never seen it: what moves it, in the rules' own numbers, and which way the gold goes and why.
const movesOf = () => { const M = ENVOY.truce.says; return 'What moves this sum: every season of war +' + N.exhWar + '. A battle won in the open +' + M.won + ', lost -' + M.lost + '. A town taken from them +' + M.took + ', a town lost to them -' + M.gave + '.'; };
function payOf(S, h, a) {
  const E = ENVOY.truce, x = S.houses[h], asks = x.flags.asks !== undefined, from = E.tribute + (asks ? E.asks : 0), n = peacePrice(S, h, 'truce');
  if (total(scoreOf(S, h, 'truce', a).lines) >= from) return 'The war has gone so badly for them that they pay you for the peace. That begins at ' + from + '.';
  if (!n) return 'They have been hoping for a truce, so it costs you nothing.';
  return (x.score < 0 ? 'They are winning, so peace has its price' : 'They have not asked for peace, so it has its price') + '. At ' + from + ' or more they would pay you instead.' + (x.flags.truces ? ' Every truce you have had with them makes the next one more expensive.' : '');
}
export function terms(S, h, kind, a) {
  const off = offerOff(S, h, kind, a), s = scoreOf(S, h, kind, a), score = s.need === null ? null : total(s.lines), chips = prospects(S, h, kind, a), c = kind === 'war' ? warCost(S, h) : null;
  const label = kind === 'gift' ? LABEL.gift + ' of ' + a.n + ' gold' : kind === 'marriage' ? (a.who === 'liora' ? 'Offer Liora\'s hand' : 'Offer your own hand') : LABEL[kind];
  return {
    kind, label, hint: c ? c.why : HINT[kind], off, can: !off, score, need: s.need, yes: s.need === null || score >= s.need, word: verdict(score, s.need), help: !off && s.need !== null && score < s.need ? helpOf(S, h, kind) : null,
    moves: kind === 'truce' ? movesOf() : null, pay: kind === 'truce' ? payOf(S, h, a) : null,
    lines: s.lines.map(l => ({ text: l.text, n: r1(l.n) })).sort((x, y) => Math.abs(y.n) - Math.abs(x.n)), chips: chips.yes, refused: chips.no, args: a, act: Object.assign({ type: 'envoy', house: h, kind }, a),
  };
}
// Every offer that means anything between you today; the ones that cannot be sent say why.
export function envoysTo(S, h) {
  const x = S.houses[h], st = x.status, hide = k => (st === 'war' ? ['pact', 'alliance', 'marriage', 'call', 'tribute'] : st === 'vassal' ? ['pact', 'alliance', 'tribute', 'submit', 'truce'] : st === 'ally' ? ['pact', 'alliance', 'tribute', 'submit', 'truce'] : ['truce', 'call']).indexOf(k) >= 0 || (k === 'war' && st === 'war') || (k === 'pact' && st === 'pact' && x.until === null);
  if (x.alive === false) return [];
  const out = [];
  for (const kind of ENVOYS) if (!hide(kind)) for (const a of kind === 'call' ? (sharedFoes(S, h).length ? sharedFoes(S, h).map(foe => ({ foe })) : [{}]) : VARIANTS[kind] || [{}]) {
    const t = terms(S, h, kind, a);
    if (kind === 'call' && sharedFoes(S, h).length > 1) t.label = 'Call them against ' + HOUSE[a.foe].name;
    out.push(t);
  }
  return out;
}

// ---------------------------------------------------------------------------------------- sending one
const argsOf = a => (a.kind === 'gift' ? { n: a.n } : a.kind === 'marriage' ? { who: a.who } : a.kind === 'call' && a.foe !== undefined ? { foe: a.foe } : {});
const speaks = (S, h) => (standsIn(S, h) ? { varkald: 'runa', sarn: 'verity' }[h] || h : h === 'merrow' && S.flags.bank_broke ? 'ysolde' : h);
// Nobody signs the second truce, or thanks you for the second present, in the words of the first. x.flags.said counts what each of them has said yes to, and how often no.
export function voiceOf(S, h, kind, yes, more) {
  const who = speaks(S, h), L = LINES[who], x = S.houses[h], n = yes && x.flags.said ? x.flags.said[who + ' ' + kind] || 0 : 0, next = n && MORE[who][kind];
  const said = kind === 'war' ? null : L[yes ? 'yes' : 'no'], no = !yes && said && x.flags.said ? x.flags.said[who + ' no ' + kind] || 0 : 0, still = STILL_NO[kind] || STILL_NO.any;
  if (no) return words(S, h, still[(no - 1) % still.length], more);
  const old = next && n > next.length ? STILL_YES[kind] : null;             // all that they had to say about it is said
  return words(S, h, kind === 'war' ? L.war : kind === 'pact' && yes && x.flags.faithless !== undefined ? FAITHLESS : kind === 'truce' && yes && x.flags.truces ? said.again : old ? old[(n - next.length - 1) % old.length] : next ? next[(n - 1) % next.length] : said[kind], more);
}
// the first time that you write to somebody, you hear who it is
function heard(S, h, kind, yes) {
  const who = speaks(S, h), F = S.houses[h].flags, said = F.said || (F.said = {}), first = !said[who];
  said[who] = 1; if (kind !== 'war') { const k = who + (yes ? ' ' : ' no ') + kind; said[k] = (said[k] || 0) + 1; }
  return first ? ' ' + INTRO[who] : '';
}
action('envoy', {
  check: (S, a) => offerOff(S, a.house, a.kind, argsOf(a)),
  run(S, a, ev) {
    const h = a.house, x = S.houses[h], kind = a.kind, args = argsOf(a), t = terms(S, h, kind, args), yes = t.yes;
    const text = voiceOf(S, h, kind, yes, args), chips = (yes ? t.chips : t.refused).filter(c => !c.ahead), from = ev.length;
    // The card is set first: whatever follows finds the table taken, and does not shout over it.
    S.outcome = { id: 'envoy', k: kind, title: TITLE[yes ? 'yes' : 'no'][kind], scene: kind === 'war' ? 'field' : SCENE[h], speaker: h, said: words(S, h, SAID[kind === 'marriage' ? args.who : kind], args) + heard(S, h, kind, yes), text, chips: chips.slice(), more: false };
    if (kind !== 'war') x.envoyT = S.t;
    S.stats.envoys = (S.stats.envoys || 0) + 1;
    if (yes) grant(S, h, kind, args, ev); else refuse(S, h, kind);
    signsOnCard(S, ev, from);
    cue(ev, yes ? (kind === 'war' ? 'horn' : 'seal') : 'bad');
  },
});
function grant(S, h, kind, a, ev) {
  const x = S.houses[h], note = (text, k) => chron(S, words(S, h, text), k || 'event');
  switch (kind) {
    case 'gift': S.res.gold -= a.n; { const n = giftWorth(S, h, a.n), w = x.flags.wish; addRel(S, h, n); if (w && w.k === 'gift') delete x.flags.wish; } x.giftT = S.t; break;
    case 'pact': { const old = x.pactT, was = x.status; S.res.gold -= peacePrice(S, h, 'pact'); setStatus(S, h, 'pact', { quiet: true, until: S.t + ENVOY.pact.for }, ev); if (was === 'pact') x.pactT = old; delete x.flags.faithless; if (x.flags.wish && x.flags.wish.k === 'friend') delete x.flags.wish; note('You made a pact with {h}.'); break; }
    case 'alliance': setStatus(S, h, 'ally', { quiet: true }, ev); note('{h} became your ally.'); break;
    case 'marriage':
      x.wed = a.who; addRel(S, h, ENVOY.marriage.gain); delete x.flags.demand;
      if (a.who === 'liora' && EFFECTS.liora) applyEffect(S, { liora: 'wed', house: h }, { h }, ev);
      if (a.who === 'liora') S.flags.wed_liora = h; else S.flags.wed_ruler = h;
      note(a.who === 'liora' ? 'Liora was married into {h}.' : 'You gave your hand to {h}.'); break;
    case 'tribute': x.tributeUntil = S.t + N.tribute; addRel(S, h, N.bow); note('{h} agreed to pay you tribute.'); break;
    case 'submit': setStatus(S, h, 'vassal', { quiet: true }, ev); note('{h} knelt to you.'); break;
    case 'truce': {
      const rich = total(scoreOf(S, h, 'truce', a).lines) - (x.flags.asks !== undefined ? ENVOY.truce.asks : 0) >= ENVOY.truce.tribute;
      S.res.gold -= peacePrice(S, h, 'truce');
      setStatus(S, h, 'truce', { until: S.t + N.truce, quiet: true }, ev);
      if (rich) { x.tributeUntil = S.t + N.tribute; say(ev, words(S, h, '{h} will pay you for it, too: tribute, every season for ' + N.tribute + ' seasons.'), 'good'); }
      x.flags.truces = (x.flags.truces || 0) + 1;
      note(rich ? 'A truce was made with {h}. They pay for it.' : 'A truce was made with {h}.', 'war'); break;
    }
    case 'call': sendAid(S, h, a.foe || sharedFoes(S, h)[0]); note('{h} answered your call to war.', 'war'); break;
    case 'war': declareWar(S, h, 'declared', ev); break;
  }
}
function refuse(S, h, kind) {
  if (!DEMAND[kind]) return;
  addRel(S, h, N.refused);
  if (kind === 'tribute' && POWER[h].aggr >= ENVOY.tribute.aggr && houseMV(S, h) >= ENVOY.tribute.strength * fieldMV(S)) S.houses[h].flags.grudge = S.t;
}

export { warCost, setStatus, houseMV } from './houses.js';
export { houseInfo, housesInfo, powerRank } from './houses-info.js';
