// The great Works, the miracles, the Hearths, and the one door Ember leaves the store by. SPOILERS: S.ash, S.ashOwn and
// S.ashNow are the hidden price of Ember. Nothing here may speak of them, by any name, before S.grey.revealed.
import { action, init, custom, effect, on, emit, applyEffect, EFFECTS, clamp, say, cue, tell, chron, raise, seasonOf, when } from './core.js';
import { PROVINCES } from './data/provinces.js';
import { HOUSES, WORKS, MIRACLES } from './data/ids.js';
import { WORK, PATHS, NEED } from './data/works.js';
import { MIRACLE, MIRACLE_NUM, LIMIT_AFTER, EMBER, WARDSTONE } from './data/miracles.js';
import { HOUSE } from './data/houses.js';
import { UNIT } from './data/units.js';
import { seatName } from './data/people.js';
import { DECISIONS } from './events.js';
import { blest, emberUpkeep, goldIncome, grainCap, manpowerCap, matIncome, unrestTarget, upkeep, r2, heldIds, mine, done, lvl, revealed, seated, boundHearths, emberCap, emberIncome, yieldOf, companies, recent, grainForecast } from './ledger.js';
import { emberOaths } from './oaths.js';
import { lacking, overCap, nameOf, seasonsText, wardstoneOff, unrestWord } from './provinces-info.js';

const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

init(120, 'works', S => {
  S.works = { done: [], cur: null };
  S.miracleT = {}; S.miracleLog = [];
  S.farsight = {};                                    // house id -> the season until which it is seen plainly
  S.ash = 0; S.ashOwn = 0; S.ashNow = 0;              // the realm's, the ruler's, and the ruler's since step 600 last ran
  Object.assign(S.stats, { emberLog: [], emberSpent: 0, miracles: {}, lastMiracle: null });
});

// ---------------------------------------------------------------------------------------- Ember
// Every Ember spent goes through here. why: a miracle's log name, a Work's id, a decision's id, or 'wardstone',
// 'emberguard' (upkeep, one growing entry in the log), 'recruit', 'battle'. Never spends more than there is; returns what it spent.
export function spendEmber(S, n, ev, why, p) {
  n = Math.min(Math.max(0, Math.round(n)), S.res.ember);
  if (!n) return 0;
  S.res.ember -= n;
  const ash = n * (why === 'ward' ? MIRACLE.ward.ash : 1);
  S.ashOwn += ash; S.ashNow = (S.ashNow || 0) + ash;
  const st = S.stats;
  st.emberSpent = (st.emberSpent || 0) + n;
  st.emberLog = st.emberLog || [];
  const same = why === 'emberguard' ? st.emberLog.filter(e => e.why === why)[0] : null;
  if (same) { same.n += n; same.t = S.t; } else if (st.emberLog.length < EMBER.logMax) st.emberLog.push({ t: S.t, n, why: why || 'card', p: p || null });
  emit('ember', S, { n, why: why || 'card' }, ev || []);
  return n;
}
// Step 600 (grey.js) calls this once a season: what the whole realm burned goes onto the pile. Returns the season's burn.
export function realmBurn(S) {
  let rivals = 0, live = 0;
  for (const h of Object.keys(S.houses || {})) {
    const x = S.houses[h], seat = HOUSE[h] && S.prov[HOUSE[h].seat];
    if (x && x.alive !== false && x.burn && seat && seat.owner === h && seat.hearth === 'live') rivals += x.burn;
  }
  for (const id of Object.keys(S.prov)) if (S.prov[id].hearth === 'live' && S.prov[id].owner !== 'grey') live += 1;
  const own_ = S.ashNow || 0, smoulder = EMBER.smoulder * live + (done(S, 'rekindle') ? EMBER.rekindledBurn : 0);
  return { rivals, own: own_, smoulder, total: rivals + own_ + smoulder };
}
export function burnSeason(S) {
  const b = realmBurn(S).total;
  S.ash += b; S.ashNow = 0;
  return b;
}

effect('ember', {
  valid: e => (Number.isInteger(e.ember) && e.ember ? null : 'ember must be a whole number'),
  describe: (S, e) => {
    const n = e.ember > 0 ? Math.max(0, Math.min(e.ember, emberCap(S) - S.res.ember)) : e.ember;
    return n ? { text: (n > 0 ? '+' : '-') + Math.abs(n) + ' Ember', tone: n > 0 ? 'good' : 'bad', icon: 'ember' } : { text: 'No Ember comes of it: you can keep no more', tone: 'neutral', icon: 'ember' };
  },
  apply(S, e, ctx, ev) {
    if (e.ember < 0) { spendEmber(S, -e.ember, ev, ctx.card || ctx.from || 'card', ctx.p); return; }
    S.res.ember = Math.max(S.res.ember, Math.min(emberCap(S), S.res.ember + e.ember));
  },
});
effect('ash', {
  valid: e => (typeof e.ash === 'number' && isFinite(e.ash) ? null : 'ash must be a number'),
  describe: () => null,
  apply(S, e) { S.ash = Math.max(0, S.ash + e.ash); S.ashOwn = Math.max(0, S.ashOwn + e.ash); },
});

// ---------------------------------------------------------------------------------------- Works
function needMet(S, n) {
  const any = (b, l) => heldIds(S).some(id => lvl(S.prov[id], b) >= l);
  switch (n) {
    case 'market2': return any('market', 2);
    case 'barracks2': return any('barracks', 2);
    case 'granary2': return any('granary', 2);
    case 'watch2': return any('watchtower', 2);
    case 'matLevel2': return any('workyard', 2) || any('mine', 2);
    case 'holdSolmere': return mine(S, 'solmere');
    default: return done(S, n);
  }
}
const needText = n => n.split('|').map(x => NEED[x] || WORK[x].name).join(' or ');
const listed = (S, id) => WORK[id].after !== 'reveal' || revealed(S);
const costOf = w => ({ gold: w.cost[0], mat: w.cost[1], ember: w.cost[2] });
function workOff(S, id) {
  if (!own(WORK, id) || !listed(S, id)) return 'Nobody has drawn plans for that.';
  if (done(S, id)) return WORK[id].name + ': finished already.';
  const cur = S.works.cur;
  if (cur) return cur.id === id ? 'It is under way.' : 'One great work at a time. ' + WORK[cur.id].name + ' has ' + seasonsText(Math.max(1, cur.left)) + ' to go.';
  const miss = WORK[id].needs.filter(n => !n.split('|').some(x => needMet(S, x)));
  if (miss.length) return 'First you need ' + miss.map(needText).join(', and ') + '.';
  return lacking(S, costOf(WORK[id]));
}
// the oaths that spending Ember would break: said wherever Ember is asked for
const vowsBroken = S => emberOaths(S).map(d => ({ text: 'Breaks your oath: ' + d.title, tone: 'bad', icon: 'oath' }));
action('work', {
  check: (S, a) => workOff(S, a.id),
  run(S, a, ev) {
    const c = costOf(WORK[a.id]);
    S.res.gold -= c.gold; S.res.mat -= c.mat;
    if (c.ember) spendEmber(S, c.ember, ev, a.id);
    S.works.cur = { id: a.id, left: WORK[a.id].seasons };
    say(ev, 'Work begins: ' + WORK[a.id].name + '.', 'good'); cue(ev, 'work');
  },
});
// called by step 100 when the last season is up, and by { work: id }. Hook 'work' { id } lets other modules mark the day.
// What a Work changes in this realm, today, in the player's own numbers: the same sums with it and without it.
const sumsWith = (S, l) => {
  const X = Object.assign({}, S, { works: Object.assign({}, S.works, { done: l }) }), ids = heldIds(X);
  return { gold: goldIncome(X).total - upkeep(X).total, grain: ids.reduce((n, p) => n + yieldOf(X, p).fieldsYear, 0), mat: matIncome(X).total, ember: emberIncome(X).total - emberUpkeep(X).total,
    room: grainCap(X), men: manpowerCap(X), unrest: ids.length ? ids.reduce((n, p) => n + unrestTarget(X, p), 0) / ids.length : 0 };
};
// now: sumsWith(S, S.works.done), if the caller has it already
export function workWorth(S, id, now) {
  const have = done(S, id), others = have ? S.works.done.filter(w => w !== id) : S.works.done;
  now = now || sumsWith(S, S.works.done);
  const A = have ? sumsWith(S, others) : now, B = have ? now : sumsWith(S, others.concat(id)), d = k => Math.round(B[k] - A[k]), out = [], add = (n, text, icon, down) => { if (n) out.push({ text: (n > 0 ? '+' : '-') + Math.abs(n) + ' ' + text, tone: n > 0 === !down ? 'good' : 'bad', icon }); };
  add(d('gold'), 'gold a season', 'gold'); add(d('mat'), 'materials a season', 'mat'); add(d('grain'), 'grain a year', 'grain'); add(d('ember'), 'Ember a season', 'ember');
  add(d('room'), 'room for grain', 'grain'); add(d('men'), 'room for manpower', 'manpower'); add(d('unrest'), 'unrest', 'unrest', true);
  return out;
}
export function finishWork(S, id, ev) {
  if (done(S, id)) return;
  S.works.done.push(id);
  if (S.works.cur && S.works.cur.id === id) S.works.cur = null;
  if (id === 'rekindle') { Object.assign(S.prov.solmere, { hearth: 'live', bound: mine(S, 'solmere') }); S.ashOwn += EMBER.rekindleAsh; }
  const own = workWorth(S, id).filter(c => c.tone === 'good').slice(0, 2).map(c => c.text);
  tell(ev, WORK[id].name + ': finished, at last.' + (own.length ? ' From now on: ' + own.join(', ') + '.' : ''), 'good', 'work');
  chron(S, WORK[id].name + ': finished.', 'work');
  emit('work', S, { id }, ev);
}
effect('work', {
  valid: e => (own(WORK, e.work) ? null : 'unknown work: ' + e.work),
  describe: (S, e) => (own(WORK, e.work) ? { text: WORK[e.work].name + ', at no cost', tone: 'good', icon: 'work' } : null),
  apply(S, e, ctx, ev) { if (own(WORK, e.work)) finishWork(S, e.work, ev); },
});
// is there a Work that could be begun today? (worksInfo knows it too, but also reckons what each is worth, and that takes time)
export const workWaits = S => PATHS.some(p => (p.after !== 'reveal' || revealed(S)) && WORKS.some(id => WORK[id].path === p.id && listed(S, id) && !done(S, id) && !workOff(S, id)));
// the paths for the Works screen. A path that must not be known about is not there at all.
export function worksInfo(S) {
  const cur = S.works.cur, now = sumsWith(S, S.works.done);
  return {
    cur: cur ? { id: cur.id, name: WORK[cur.id].name, left: Math.max(1, cur.left), total: WORK[cur.id].seasons, text: 'Ready in ' + seasonsText(Math.max(1, cur.left)) + '.' } : null,
    done: S.works.done.length,
    paths: PATHS.filter(p => p.after !== 'reveal' || revealed(S)).map(p => ({
      id: p.id, name: p.name, text: p.text,
      works: WORKS.filter(id => WORK[id].path === p.id && listed(S, id)).map(id => {
        const w = WORK[id], off = workOff(S, id), c = costOf(w), over = overCap(S, c.mat), tight = c.ember > emberCap(S) ? 'Your Hearth cannot hold this much Ember yet.' : null;
        const ready = w.needs.every(n => n.split('|').some(x => needMet(S, x)));
        return { id, name: w.name, text: w.text, chips: workWorth(S, id, now).map(x => Object.assign(x, { text: x.text + ' in your realm as it is' })).concat(w.chips, revealed(S) && c.ember ? [lives(c.ember)] : [], c.ember && !done(S, id) ? vowsBroken(S) : []), gold: c.gold, mat: c.mat, ember: c.ember, seasons: w.seasons,
          state: done(S, id) ? 'done' : cur && cur.id === id ? 'cur' : ready ? 'open' : 'locked', off, can: !off, note: tight || over,
          needs: w.needs.map(n => ({ text: cap1(needText(n)), met: n.split('|').some(x => needMet(S, x)) })) };
      }),
    })),
  };
}

// ---------------------------------------------------------------------------------------- miracles
export function miracleCost(S, id) {
  const k = S.estates ? S.estates.keepers : 50;
  const c = MIRACLE[id].ember - (done(S, 'emberchoir') ? 1 : 0) - (seated(S, 'warden') ? 1 : 0) - (blest(S, 'keepers') ? 1 : 0) + (k < 25 ? 1 : 0);
  return Math.max(1, c);
}
const rested = S => !Object.keys(S.miracleT).some(k => S.miracleT[k] === S.t);
export function limitLine(S) {
  if (revealed(S)) return LIMIT_AFTER;
  return rested(S) ? null : cap1(seatName(S, 'warden')) + ' has to rest until next season.';
}
export function miracleOff(S, id, at) {
  if (!own(MIRACLE, id)) return 'The Hearth does not answer to that.';
  if (!revealed(S) && !rested(S)) return limitLine(S);
  if (!boundHearths(S).length) return 'No Hearth burns for you.';
  if (id === 'bless' && seasonOf(S.t) === 3) return 'Nothing grows in winter. Ask again in spring.';
  if (id === 'ward' && S.grey && S.grey.frozen >= wardHolds(S)) return 'The last ward still holds, for ' + seasonsText(S.grey.frozen) + '. A new one would not hold longer.';
  return lacking(S, { ember: miracleCost(S, id) }) || targetOff(S, id, at);
}
function targetOff(S, id, at) {
  const on_ = MIRACLE[id].on;
  if (on_ === 'province') {
    if (!at.p || !own(PROVINCES, at.p)) return 'Choose a province first.';
    if (!mine(S, at.p)) return nameOf(at.p) + ' is not yours.';
    if (id === 'bless' && !yieldOf(S, at.p).fieldsYear) return 'There are no fields at ' + nameOf(at.p) + '.';
    if (id === 'bless' && S.prov[at.p].bless) return 'The fields of ' + nameOf(at.p) + ' are blessed already.';
  }
  if (on_ === 'house') {
    const h = at.house, x = own(HOUSE, h) && S.houses && S.houses[h];
    if (!h || !own(HOUSE, h)) return 'Choose a house first.';
    if (!x || x.alive === false) return 'There is nobody left there to look at.';
    if ((S.farsight[h] || 0) > S.t) return 'You see ' + HOUSE[h].name + ' plainly already.';
  }
  return null;
}
const WORKED = {
  bless: (S, a) => 'The fields of ' + nameOf(a.p) + ' are blessed.', mend: (S, a) => 'In ' + nameOf(a.p) + ' the sick are getting up.', kindle: () => 'The forges are roaring.',
  calm: () => 'It is very quiet tonight, everywhere.', farsight: (S, a) => 'The fire shows you ' + HOUSE[a.house].name + '.', ward: () => 'The mist goes back from the border.',
};
action('miracle', {
  check: (S, a) => miracleOff(S, a.id, a),
  run(S, a, ev) {
    const N = MIRACLE_NUM, id = a.id, p = MIRACLE[id].on === 'province' ? S.prov[a.p] : null, cost = miracleCost(S, id);
    if (id === 'bless') p.bless = true;
    if (id === 'mend') {
      p.pop = r2(p.pop * (1 + N.mendPop)); p.unrest = Math.max(0, p.unrest - N.mendUnrest);
      for (const c of companies(S)) if (c.at === a.p) c.u.men = Math.max(c.u.men, UNIT[c.u.type].men);
    }
    if (id === 'kindle') {
      S.res.mat += N.kindleMat;
      for (const q of heldIds(S)) if (S.prov[q].build) S.prov[q].build.left = Math.max(0, S.prov[q].build.left - 1);
      if (S.works.cur) S.works.cur.left = Math.max(0, S.works.cur.left - 1);
    }
    if (id === 'calm') {
      for (const q of heldIds(S)) S.prov[q].unrest = Math.max(0, S.prov[q].unrest - N.calmUnrest);
      S.estates.commons = clamp(S.estates.commons + N.calmCommons, 0, 100);
    }
    if (id === 'farsight') S.farsight[a.house] = S.t + N.farsight;
    if (id === 'ward') {
      for (const q of heldIds(S)) S.prov[q].gloom = Math.max(0, S.prov[q].gloom - N.wardPush);
      if (S.grey) { S.grey.frozen = wardHolds(S); S.grey.rebound = 0; }
    }
    S.miracleT[id] = S.t;
    S.miracleLog = S.miracleLog.filter(t => recent(S, t)).concat(S.t);
    const st = S.stats;
    st.miracles = st.miracles || {}; st.miracles[id] = (st.miracles[id] || 0) + 1; st.lastMiracle = { id, t: S.t, p: p ? a.p : null };
    spendEmber(S, cost, ev, MIRACLE[id].why || id, p ? a.p : null);
    say(ev, WORKED[id](S, a), 'good'); cue(ev, 'miracle', { m: id, p: p ? a.p : null });
  },
});

// for how many seasons a ward keeps the mist away: one fewer every time, and never none
const wardHolds = S => Math.max(1, MIRACLE_NUM.wardSeasons - (((S.stats || {}).miracles || {}).ward || 0)) + (done(S, 'wardstones') ? MIRACLE_NUM.wardMore : 0);
const lives = n => ({ text: 'Takes ' + n * EMBER.peoplePerEmber + ' people', tone: 'bad', icon: 'ember' });
// how many of your soldiers are missing from the companies that stand there: the ones Mend the Sick gets up again
const wounded = (S, p) => companies(S).filter(c => c.at === p).reduce((n, c) => n + Math.max(0, UNIT[c.u.type].men - Math.round(c.u.men)), 0);
// What the fire could do now that would really be of use, for the line above the tabs: 'mend', 'bless' or null.
export function fireHelps(S) {
  const l = heldIds(S), at = l.map(p => [p, wounded(S, p)]).sort((a, b) => b[1] - a[1])[0];
  if (at && at[1] >= 60 && !miracleOff(S, 'mend', { p: at[0] })) return 'mend';
  return seasonOf(S.t) < 2 && l.some(p => !miracleOff(S, 'bless', { p })) && grainForecast(S, 4).seasons.some(x => x.lack > 0) ? 'bless' : null;
}
// what one miracle would do, there or in general
function miracleChips(S, id, p) {
  const N = MIRACLE_NUM, g = (text, icon) => ({ text, tone: 'good', icon }), busy = heldIds(S).filter(q => S.prov[q].build && S.prov[q].build.left > 1).length + (S.works.cur && S.works.cur.left > 1 ? 1 : 0);
  if (id === 'bless') {
    if (!p) return [g('Fields +60% until winter ends', 'grain')];
    let n = 0;
    for (let s = seasonOf(S.t); s < 3; s++) n += yieldOf(S, p, null, s).fields * (N.blessGrain - 1);
    return [g('+' + Math.round(n) + ' grain by winter', 'grain')];
  }
  if (id === 'mend') { const hurt = p ? wounded(S, p) : 0; return [g(p ? '+' + Math.round(S.prov[p].pop * N.mendPop * 1000) + ' people' : 'People +2%', 'people'), g('Unrest -' + N.mendUnrest, 'unrest')].concat(p && !hurt ? [] : g(p ? '+' + hurt + (hurt === 1 ? ' soldier' : ' soldiers') + ' on their feet again' : 'Companies there made whole', 'army')); }
  if (id === 'kindle') return [g('+' + N.kindleMat + ' materials', 'mat')].concat(busy ? [g(busy === 1 ? 'One thing being built is a season nearer' : busy + ' things being built are a season nearer', 'work')] : []);
  if (id === 'calm') return [g('Unrest -' + N.calmUnrest + ' everywhere', 'unrest'), g('Commons +' + N.calmCommons, 'commons')];
  if (id === 'farsight') return [g('Its true host and its true mind, for four seasons', 'eye')];
  return [g('No mist gathers for ' + seasonsText(wardHolds(S)), 'ward'), { text: 'After that it gathers faster for a year', tone: 'bad', icon: 'fog' }];
}
function deedText(e) {
  const m = MIRACLES.filter(id => id === e.why || MIRACLE[id].why === e.why)[0];
  if (m) return MIRACLE[m].name;
  if (own(WORK, e.why)) return WORK[e.why].name;
  const d = DECISIONS[e.why];
  if (d && typeof d.title === 'string') return d.title;
  return { wardstone: 'Wardstones', emberguard: 'Keeping the Emberguard', recruit: 'Raising Emberguard', battle: 'Called down in battle' }[e.why] || 'A decision at court';
}
// The Hearth screen. `tally` and `price` exist only once the ruler knows.
export function miraclesInfo(S) {
  const yes = revealed(S), inc = emberIncome(S), vows = vowsBroken(S), I = {
    ember: S.res.ember, cap: emberCap(S), gain: inc.total, gainLines: inc.lines.map(l => ({ text: l.label, n: l.n })), bound: boundHearths(S).length, limit: limitLine(S),
    hearths: heldIds(S).filter(id => S.prov[id].hearth).map(id => hearthRow(S, id)),
    list: MIRACLES.map(id => {
      const m = MIRACLE[id], cost = miracleCost(S, id), any = miracleOff(S, id, {}), gen = targetOff(S, id, {});
      const targets = m.on === 'province' ? heldIds(S).map(p => ({ p, name: nameOf(p), off: targetOff(S, id, { p }), chips: miracleChips(S, id, p),
        n: id === 'bless' ? Math.round(yieldOf(S, p).fieldsYear) : S.prov[p].unrest + 100 * wounded(S, p), note: id === 'bless' ? Math.round(yieldOf(S, p).fieldsYear) + ' grain a year' : (wounded(S, p) ? 'Your army here is ' + wounded(S, p) + (wounded(S, p) === 1 ? ' soldier' : ' soldiers') + ' short' : 'Unrest ' + S.prov[p].unrest + ', ' + unrestWord(S.prov[p].unrest)) })).sort((a, b) => !!a.off - !!b.off || b.n - a.n)
        : m.on === 'house' ? HOUSES.filter(h => S.houses && S.houses[h] && S.houses[h].alive !== false).map(h => ({ house: h, name: cap1(HOUSE[h].name), off: targetOff(S, id, { house: h }) })) : null;
      const off = any && any !== gen ? any : targets && !targets.some(t => !t.off) ? (targets[0] ? targets[0].off : 'There is nobody to look at.') : null;       // "choose a province" is not a reason to grey it out
      return { id, name: m.name, icon: m.icon, text: m.text + (m.again && ((S.stats.miracles || {})[id] || 0) ? ' ' + m.again : ''), cost, on: m.on, targets, off, can: !off, chips: vows.concat(miracleChips(S, id, null), yes ? [lives(cost)] : []) };
    }),
  };
  if (yes) {
    I.price = { own: Math.round(S.ashOwn), realm: Math.round(S.ash), text: 'What the fire has taken. ' + (S.ashOwn > 60 ? 'It is more now than anybody could help you carry.' : 'Past 60 it is more than anybody could help you carry.') };
    I.tally = (S.stats.emberLog || []).slice().reverse().map(e => ({ t: e.t, when: when(e.t), text: deedText(e), n: e.n, people: e.n * EMBER.peoplePerEmber }));
  }
  return I;
}

// ---------------------------------------------------------------------------------------- Hearths and Wardstones
function hearthOff(S, id, k) {
  if (!own(PROVINCES, id) || !mine(S, id)) return 'That Hearth is not yours.';
  const p = S.prov[id];
  if (!p.hearth) return 'There is no Hearth in ' + nameOf(id) + '.';
  if (p.hearth !== 'live') return 'The Hearth of ' + nameOf(id) + ' is out.';
  if (k === 'bind') return p.bound ? 'It burns for you already.' : null;
  if (k !== 'quench') return 'The Keepers do not understand.';
  if (!revealed(S)) return 'No Keeper would do it, and you have no reason to ask.';
  return id === 'cinderfell' ? 'Not this one. Not yet.' : null;
}
function hearthRow(S, id) {
  const p = S.prov[id], live = p.hearth === 'live', r = { p: id, name: 'The Hearth of ' + nameOf(id), state: p.hearth, bound: !!p.bound, ember: EMBER.hearth[id] || 0,
    text: !live ? (p.hearth === 'quenched' ? 'Out, and staying out.' : 'Dark.') : p.bound ? '+' + (EMBER.hearth[id] || 0) + ' Ember a season.' : 'It burns for its own people.', bind: null, quench: null };
  if (live && !p.bound) r.bind = { off: hearthOff(S, id, 'bind'), chips: [{ text: '+' + (EMBER.hearth[id] || 0) + ' Ember a season', tone: 'good', icon: 'ember' }, { text: 'Keepers +' + EMBER.bindKeepers, tone: 'good', icon: 'keepers' }] };
  // nobody is shown this door before they have a reason to want it
  if (live && revealed(S) && id !== 'cinderfell') r.quench = { off: hearthOff(S, id, 'quench'), chips: [{ text: 'It is out for good', tone: 'neutral', icon: 'ember' }, { text: 'The north eases', tone: 'good', icon: 'ward' }, { text: 'The Keepers will mind', tone: 'bad', icon: 'keepers' }, { text: 'Hollin will not', tone: 'good', icon: null }] };
  return r;
}
function like(S, h, n, ev) {
  if (!S.houses || !S.houses[h]) return;
  if (EFFECTS.rel) applyEffect(S, { rel: n, house: h }, {}, ev); else if (typeof S.houses[h].rel === 'number') S.houses[h].rel = clamp(S.houses[h].rel + n, -100, 100);
}
export function quench(S, id, ev) {
  const p = S.prov[id];
  if (!p || p.hearth !== 'live') return false;
  p.hearth = 'quenched'; p.bound = false;
  if (S.grey) S.grey.quenched = (S.grey.quenched || 0) + 1;
  for (const q of Object.keys(S.prov)) S.prov[q].gloom = Math.max(0, (S.prov[q].gloom || 0) - EMBER.quenchRecoil);
  S.res.ember = Math.min(S.res.ember, emberCap(S));
  like(S, 'hollin', EMBER.quenchHollin, ev); like(S, 'sarn', EMBER.quenchSarn, ev);
  chron(S, 'The Hearth of ' + nameOf(id) + ' was put out.', 'event');
  return true;
}
action('hearth', {
  check: (S, a) => hearthOff(S, a.p, a.k),
  run(S, a, ev) {
    if (a.k === 'bind') {
      S.prov[a.p].bound = true; S.estates.keepers = clamp(S.estates.keepers + EMBER.bindKeepers, 0, 100);
      say(ev, 'The Hearth of ' + nameOf(a.p) + ' burns for you now.', 'good'); cue(ev, 'hearth');
    } else { quench(S, a.p, ev); say(ev, 'The Hearth of ' + nameOf(a.p) + ' is out.', 'neutral'); cue(ev, 'quench'); }
  },
});
// The card hearth_taken decides what becomes of a captured Hearth. The estates' feelings are written on the card itself.
const hearthAt = (e, ctx) => (e.p === 'ctx' ? ctx.p : e.p === 'seat' ? 'cinderfell' : e.p);
custom('hearth', {
  valid: e => (['bind', 'leave', 'quench'].indexOf(e.k) < 0 ? 'hearth: k must be bind, leave or quench' : e.p ? null : 'hearth needs p'),
  describe(S, e, ctx) {
    const id = hearthAt(e, ctx || {});
    if (e.k === 'leave' || !own(PROVINCES, id)) return null;
    return e.k === 'bind' ? { text: '+' + (EMBER.hearth[id] || 0) + ' Ember a season', tone: 'good', icon: 'ember' } : [{ text: 'The Hearth of ' + nameOf(id) + ' goes out for good', tone: 'neutral', icon: 'ember' }].concat([['hollin', EMBER.quenchHollin], ['sarn', EMBER.quenchSarn]].filter(x => S.houses && S.houses[x[0]] && S.houses[x[0]].alive !== false).map(x => ({ text: cap1(HOUSE[x[0]].name) + ' ' + (x[1] > 0 ? '+' : '-') + Math.abs(x[1]), tone: x[1] > 0 ? 'good' : 'bad', icon: x[0] })));
  },
  apply(S, e, ctx, ev) {
    const id = hearthAt(e, ctx), p = own(PROVINCES, id) ? S.prov[id] : null;
    if (!p || p.hearth !== 'live' || p.owner !== 'player') return;
    if (e.k === 'bind') p.bound = true;
    if (e.k === 'leave') p.bound = false;
    if (e.k === 'quench') quench(S, id, ev);
  },
});
on('conquest', (S, c, ev) => {
  if (c.to === 'player' && own(PROVINCES, c.p) && S.prov[c.p].hearth === 'live' && c.p !== 'cinderfell') raise(S, 'hearth_taken', { p: c.p }, true, ev);
});
action('wardstone', {
  check: (S, a) => wardstoneOff(S, a.p),
  run(S, a, ev) {
    S.res.gold -= WARDSTONE.gold; S.res.mat -= WARDSTONE.mat;
    spendEmber(S, WARDSTONE.ember, ev, 'wardstone', a.p);
    S.prov[a.p].wardstone = true;
    say(ev, 'A Wardstone stands in ' + nameOf(a.p) + '.', 'good'); cue(ev, 'hearth');
  },
});
