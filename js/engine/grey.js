// The north. This is the one import; the parts are in north/*.js, the numbers and the sentences in data/north.js. SPOILERS.
//   gloom.js   what gathers on the border provinces, what keeps it back         pure
//   falls.js   step 600: assaults, provinces that fall, their people            hooks battleEnd, conquest; emits greyed
//   host.js    the date and the number of the last act, and readiness           pure
//   last.js    the last act and its night; the customs reveal, ready, host_delay hooks seasonStart, beforeSeason, outcomeRead, battleEnd
//   info.js    selectors
import { init, effect, custom } from './core.js';
import { PROVINCES, SEAT } from './data/provinces.js';
import { heldIds } from './ledger.js';
import { deadNear, stands } from './north/gloom.js';
import './north/falls.js';
import './north/last.js';

init(500, 'grey', S => {
  S.grey = {
    pressure: 0, revealed: false, hostAt: null, host: null, falls: [], frozen: 0, rebound: 0, assaults: {}, quenched: 0, ready: { walls: 0, grain: 0, host: 0, folk: 0, allies: 0 },
    waiting: {},                           // assaults that wait for an answer (north/falls.js)
    delay: 0, called: false, stage: null, day: null,          // the last act (north/last.js)
  };
});
effect('grey', {
  valid: e => (typeof e.grey === 'number' && isFinite(e.grey) ? null : 'grey must be a number'),
  describe: () => null,
  apply(S, e) { for (const p of heldIds(S)) if (deadNear(S, p)) S.prov[p].gloom = Math.max(0, (S.prov[p].gloom || 0) + e.grey); },
});

// { do: 'stand', n }: the people of ctx.p stand on their wall with lanterns, and it can bear n more, until this season ends. The sign
// says outright whether that will be enough.
custom('stand', {
  valid: e => (Number.isInteger(e.n) && e.n > 0 ? null : 'stand: n must be a whole number above 0'),
  describe(S, e, ctx) {
    const p = ctx && ctx.p && S.prov[ctx.p] ? ctx.p : SEAT, name = PROVINCES[p].name;
    return stands(S, p, e.n) ? { text: name + ' keeps the mist out this season', tone: 'good', icon: 'fog' } : { text: name + ' holds better, but not well enough', tone: 'bad', icon: 'fog' };
  },
  apply(S, e, ctx) { const x = ctx && S.prov[ctx.p]; if (x) x.stood = { t: S.t, n: Math.max(e.n, x.stood && x.stood.t === S.t ? x.stood.n : 0) }; },
});

export { frontInfo, readiness, northInfo } from './north/info.js';
export { hostForecast } from './north/host.js';
export { resistance, resistWhy, gathers, assaultSize, due, front } from './north/gloom.js';
