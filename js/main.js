// Boot: find the reign on the phone, put it on the table, and look after the page around it.
import { E } from './engine-entry.js';
import { store } from './ui/store.js';
import { audio } from './ui/audio.js';
import * as fx from './ui/fx.js';
import * as app from './ui/app.js';
import { watch } from './ui/update.js';
import { keepFit } from './ui/fit.js';

// Screens register themselves with app.js when they are imported. A screen that replaces a placeholder goes after it.
import './ui/screens/placeholder.js';
import './ui/screens/map.js';
import './ui/screens/title.js';
import './ui/screens/newreign.js';
import './ui/screens/opening.js';
import './ui/screens/explain.js';
import './ui/screens/menu.js';
import './ui/screens/battle.js';
import './ui/screens/cards.js';
import './ui/screens/court.js';
import './ui/screens/council.js';
import './ui/screens/chronicle.js';
import './ui/screens/seasonend.js';
import './ui/screens/help.js';
import './ui/screens/ending.js';
import './ui/screens/province.js';
import './ui/screens/realm.js';
import './ui/screens/war.js';
import './ui/screens/host.js';
import './ui/screens/envoys.js';

// Is this reign fit to rule? Returns { S } or { problem }.
function open(S) {
  const why = E.validSave(S);
  if (why) return { problem: why };
  try { return { S: E.migrate(S) }; } catch (e) { console.warn(e); return { problem: 'The save could not be opened.' }; }
}

// The last resort, made of nothing but plain elements, because whatever broke may be what draws the rest.
let fallen = false;
function fatal(error) {
  if (fallen) return;
  fallen = true;
  if (app.U) app.U.sheets = [];                    // what lay open may be what broke: it must not come back with the reign
  const box = document.createElement('div');
  box.id = 'fatal';
  box.setAttribute('role', 'alert');
  box.innerHTML = '<div><h1>The fire has gutted low</h1><p>Something in the game broke. Your reign is safe: it was saved after your last action.</p><div class="fatal-acts"></div><p class="fatal-small"></p></div>';
  box.querySelector('.fatal-small').textContent = 'For whoever mends it: ' + String((error && error.message) || error).slice(0, 160);
  const button = (label, kind, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn wide ' + kind; b.textContent = label;
    b.addEventListener('click', fn);
    box.querySelector('.fatal-acts').appendChild(b);
  };
  button('Load the last good save', 'primary', () => { store.putUI({ v: 0 }); location.reload(); });
  const spare = store.spare();
  if (spare && !E.validSave(spare)) button('Go back one season', 'secondary', () => { store.putReign(spare); store.putUI({ v: 0 }); location.reload(); });
  // and when neither of them can be opened there is still a way out, for whoever asks twice
  let sure = false;
  button('Begin a new reign', 'quiet', e => {
    if (!sure) { sure = true; e.currentTarget.textContent = 'This reign would be lost. Tap again.'; return; }
    store.dropReign(); store.putUI({ v: 0 }); location.reload();
  });
  (document.getElementById('stage') || document.body).appendChild(box);
}

function boot() {
  const found = store.reign();
  let S = null, problem = found.problem;
  if (found.S) { const r = open(found.S); S = r.S || null; problem = r.problem || null; }
  app.start({ S, U: store.ui(), settings: store.settings(), problem, onFatal: fatal });
  // The spare is the reign as it was a season ago (app.js keeps it before each season ends). Only where there is none, or it belongs to
  // another reign, this one is kept, and only once it has been drawn without breaking.
  const old = store.spare();
  if (S && !fallen && (!old || E.validSave(old) || old.seed !== S.seed || old.t > S.t)) store.keepSpare();
}

document.addEventListener('visibilitychange', () => {
  const hidden = document.visibilityState === 'hidden';
  fx.setRunning(!hidden);
  if (hidden) { if (!fallen) app.saveU(true); audio.suspend(); } else audio.resume();
});
globalThis.addEventListener('pagehide', () => { if (!fallen) app.saveU(true); });
// iOS zooms on a pinch whatever the viewport tag says
document.addEventListener('gesturestart', e => e.preventDefault());

try { keepFit(); } catch (e) { console.warn(e); }
try { boot(); } catch (e) { console.error(e); fatal(e); }

const splash = document.getElementById('splash');
const lift = () => { splash.classList.add('gone'); setTimeout(() => splash.remove(), 260); };
Promise.race([document.fonts ? document.fonts.ready : null, new Promise(r => setTimeout(r, 1200))]).then(lift, lift);

// A newer game is down and waits. The title page and the menu say so for as long as it does; a toast says it once, and never
// in the middle of a card or a battle.
function tellNewer() {
  if (fallen) return;
  const at = app.view().card;
  if ((at && at !== 'title') || document.querySelector('.lesson')) { setTimeout(tellNewer, 4000); return; }
  app.render();
  if (!at) app.toast('A new version of Embercrown is ready.', 'good', { label: 'Use it now', u: 'update' });
}

// The service worker is made by tools/pack.mjs. Where there is none, or where a frame forbids it, the game simply runs.
if (document.documentElement.dataset.sw && 'serviceWorker' in navigator) {
  try {
    navigator.serviceWorker.register('sw.js').then(reg => watch(reg, tellNewer)).catch(() => {});
    // ready comes only when every file is on the phone. It is said once, after the splash has lifted.
    navigator.serviceWorker.ready.then(() => setTimeout(() => {
      if (fallen || app.settings.offlineTold) return;
      app.toast('Embercrown is on this phone now. It works without a connection.', 'good');
      app.set('offlineTold', true);
    }, 1500));
  } catch (e) { /* not offered here */ }
  // A phone short of room clears out what it thinks is spare. Ask it to leave the reign alone; if it will not, play goes on.
  const room = navigator.storage;
  if (room && room.persist && room.persisted) room.persisted().then(kept => kept || room.persist()).catch(() => {});
}
