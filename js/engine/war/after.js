// What a battle that has been decided will still cost: new men for the gaps, paid when the season ends. It is worked out while the page
// after the battle lies open, on a copy of the reign in which the battle is settled, by the ledger that the top of the screen shows.
import { act } from '../core.js';
import { lastEvening, ledger } from '../ledger.js';

// { gold, man, more, was, now, only, again } or null when nothing is due. gold, man: what this battle adds to the bill (more: something was
// due before it); was, now: gold a season before and after it, as in the top row; only: nothing else has changed that; again: gaps remain;
// town: one has been won, and what it brings hangs on what becomes of it. After the last evening no season ends any more
export function gapsInfo(S) {
  if (!S.battle || !S.battle.res || !S.fight || S.over || lastEvening(S)) return null;
  const T = JSON.parse(JSON.stringify(S)), r = act(T, { type: 'battle.done' }, { fast: true });
  if (r.err || T.over) return null;
  const none = { gold: 0, man: 0 }, A = ledger(S).gold, B = ledger(T).gold, a = A.refill || none, b = B.refill || none, gold = b.gold - a.gold, was = Math.round(A.net), now = Math.round(B.net);
  return gold > 0 ? { gold, man: Math.max(0, Math.round(b.man - a.man)), more: a.gold > 0, was, now, only: was - now === gold, again: !!b.again, town: !!T.aftermath } : null;
}
// the same in a line or two, for the page after the battle; '' when there is nothing to say
const figure = n => (n > 0 ? '+' : n < 0 ? '-' : '') + Math.abs(n);
export function gapsLine(S) {
  const I = gapsInfo(S);
  if (!I) return '';
  return 'New men for the gaps will cost ' + I.gold + (I.more ? ' more' : '') + ' gold' + (I.man ? ' and ' + I.man + ' manpower' : '') + ' when this season ends' + (I.again ? ', and some more the season after' : '') + '.' + (I.town ? '' :
    (I.only ? ' So this season your income falls' : ' With everything else that has changed, your income this season goes') + ' from ' + figure(I.was) + ' to ' + figure(I.now) + '.');
}
