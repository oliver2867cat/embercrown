// Two faults of iPhones from iOS 26 on, both only in a game opened from the home screen, both seen on a player's own phone
// (402 x 874 points, status bar 62):
//   1  the window is 812 points tall, short by the height of the status bar, and a bare strip is left at the bottom;
//   2  the system blurs whatever lies under the status bar and for about 26 points below it, words and all.
// The first is put right in css/style.css by a taller <html>: that makes the phone give the page its whole screen. The page itself is
// never made taller than its window: the phone draws nothing below the window's edge, and the buttons would be cut off there.
// The second cannot be put right by a page, only avoided: everything begins a little lower.
export const HAZE = 24;
// q: { alone: opened from the home screen, inset: how far the status bar reaches into the page, modern } -> points to keep clear
export const hazeOf = q => (q.alone && q.inset > 0 && q.modern ? HAZE : 0);
let probe = null;
export function fit() {
  if (navigator.standalone !== true) return 0;
  if (!probe) {
    probe = document.createElement('i');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top,0px)';
    document.body.appendChild(probe);
  }
  const modern = !!(globalThis.CSS && CSS.supports && CSS.supports('anchor-name', '--a')), haze = hazeOf({ alone: true, inset: probe.offsetHeight, modern });          // Safari 26 is the first that knows it
  document.documentElement.style.setProperty('--haze', haze + 'px');
  return haze;
}
export function keepFit() {
  if (navigator.standalone === true) document.documentElement.classList.add('alone');
  fit();
  for (const e of ['resize', 'orientationchange', 'pageshow']) globalThis.addEventListener(e, () => { fit(); setTimeout(fit, 350); });
  // the page itself never moves: only the panes in it do
  globalThis.addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0); }, { passive: true });
  // a window that grows without saying so
  const stage = document.getElementById('stage');
  let was = 0;
  if (stage && globalThis.ResizeObserver) new ResizeObserver(() => { const h = stage.clientHeight; if (was && h !== was) globalThis.dispatchEvent(new Event('resize')); was = h; }).observe(stage);
}
