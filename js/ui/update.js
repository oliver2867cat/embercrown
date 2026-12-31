// A newer game comes down by itself while this one is open, and then waits. It takes over at the next launch, or at once when
// the player says so: every tap is saved, so the reign goes on where it stood. The other half is in tools/pack-worker.mjs.
const LOOK = 20 * 60 * 1000;                       // a phone lets a game sleep for days: after this long it looks again on waking
let reg = null, asked = false, last = Date.now();

export const newer = () => !!(reg && reg.waiting && navigator.serviceWorker.controller);
export function take() {
  if (!newer()) return false;
  asked = true;
  reg.waiting.postMessage('take over');
  setTimeout(() => location.reload(), 5000);       // should the word that it has taken over never come
  return true;
}
export function watch(r, tell) {
  reg = r;
  const look = () => { if (newer()) tell(); };
  const follow = w => { if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') setTimeout(look, 0); }); };
  follow(reg.installing);
  reg.addEventListener('updatefound', () => follow(reg.installing));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' || Date.now() - last < LOOK) return;
    last = Date.now();
    reg.update().catch(() => {});
  });
  look();
}
