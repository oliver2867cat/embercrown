// The north. This is the one import; the parts are in north/*.js, the numbers and the sentences in data/north.js. SPOILERS.
//   gloom.js   what gathers on the border provinces, what keeps it back         pure
//   falls.js   step 600: assaults, provinces that fall, their people            hooks battleEnd, conquest; emits greyed
//   host.js    the date and the number of the last act, and readiness           pure
//   last.js    the last act and its night; the customs reveal, ready, host_delay hooks seasonStart, beforeSeason, outcomeRead, battleEnd
//   info.js    selectors
import { init, effect } from './core.js';
import { heldIds } from './ledger.js';
import { deadNear } from './north/gloom.js';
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

export { frontInfo, readiness, northInfo } from './north/info.js';
export { hostForecast } from './north/host.js';
export { resistance, resistWhy, gathers, assaultSize, due, front } from './north/gloom.js';
