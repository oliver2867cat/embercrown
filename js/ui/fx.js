// Light that moves: the one frame loop, sparks and ash, the season curtain, the seal's stamp, numbers that count.
// Everything here honours less motion and stops while the page is hidden; nothing ever waits on it to finish except
// the stamp, which returns a promise.
//
//   frame(fn(dt, now)) -> off()        subscribe to the page's one requestAnimationFrame loop. dt in ms, at most 50
//   setRunning(bool)                   main.js stops the loop while the page is hidden
//   calm()                             true when the player or the phone asks for less motion
//   ambient(root)                      starts drifting light on every [data-motes="sparks" | "ash"] inside root
//   burst(host, x, y, n)               a few sparks from a point (Ember spent, a seal landing)
//   count(el, to, fmt)                 a number that counts to its new value and lands
//   stamp(row, sealHtml, turn)         the ruler's seal comes down on a row; resolves when it has settled
//   curtain(stage, { from, to, sub })  one season fades and the next rises; the page beneath is already the new one
//   grow(els, change)                  runs change(), then eases every element from its old height and place to the new

const tokens = {};
export function token(name) {
  if (!(name in tokens)) tokens[name] = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return tokens[name];
}
export function calm() {
  const m = document.documentElement.dataset.motion;
  if (m === 'calm') return true;
  if (m === 'full') return false;
  return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
}

// ---------------------------------------------------------------------------------------------
// The loop. It sleeps when nobody listens, so a still page costs nothing.
const listeners = new Set();
let running = true, handle = 0, last = 0;
function step(now) {
  handle = 0;
  const dt = Math.min(50, last ? now - last : 16);
  last = now;
  for (const fn of Array.from(listeners)) {
    try { fn(dt, now); } catch (e) { listeners.delete(fn); console.error(e); }   // one bad picture must not stop the rest
  }
  wake();
}
function wake() { if (!handle && running && listeners.size) handle = requestAnimationFrame(step); }
export function frame(fn) { listeners.add(fn); if (!handle) last = 0; wake(); return () => { listeners.delete(fn); }; }
export function setRunning(on) {
  running = on;
  if (!on && handle) { cancelAnimationFrame(handle); handle = 0; }
  if (on) { last = 0; wake(); }
}

// ---------------------------------------------------------------------------------------------
// Drifting light. One small canvas per picture, a dozen specks, no blur filters: a glow is a pre-drawn dot.
let dot = null;
function glowDot() {
  if (dot) return dot;
  dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const g = dot.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, token('--ember-200'));
  r.addColorStop(0.16, token('--ember-300'));
  r.addColorStop(0.42, 'rgba(226, 96, 31, 0.28)');
  r.addColorStop(1, 'rgba(226, 96, 31, 0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  return dot;
}
function speck(kind, w, h, anywhere) {
  const ash = kind === 'ash' || Math.random() < 0.2;
  return {
    ash, x: w * (0.08 + 0.84 * Math.random()), y: anywhere ? h * Math.random() : h * (0.82 + 0.2 * Math.random()),
    vy: (ash ? 7 : 13) + Math.random() * (ash ? 9 : 18), sway: 4 + Math.random() * 12, rate: 0.3 + Math.random() * 0.8,
    phase: Math.random() * 7, size: ash ? 1 + Math.random() * 1.1 : 1.1 + Math.random() * 1.7, age: 0,
    turn: Math.random() * 3,
  };
}
export function ambient(root) {
  for (const host of root.querySelectorAll('[data-motes]')) {
    if (host.querySelector(':scope > canvas') || calm()) continue;
    const kind = host.dataset.motes, c = document.createElement('canvas');
    c.className = 'motes';
    c.setAttribute('aria-hidden', 'true');
    host.appendChild(c);
    const g = c.getContext('2d'), scale = Math.min(2, globalThis.devicePixelRatio || 1);
    let w = 0, h = 0, list = [];
    const off = frame((dt, now) => {
      if (!c.isConnected || calm()) { off(); c.remove(); return; }
      const cw = host.clientWidth, ch = host.clientHeight;
      if (!cw || !ch) return;
      if (cw !== w || ch !== h) {
        w = cw; h = ch; c.width = w * scale; c.height = h * scale;
        list = [];
        for (let i = 0; i < (kind === 'ash' ? 16 : 12); i++) list.push(speck(kind, w, h, true));
      }
      g.setTransform(scale, 0, 0, scale, 0, 0);
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < list.length; i++) {
        const s = list[i], t = now / 1000 * s.rate + s.phase;
        s.y -= s.vy * dt / 1000; s.age += dt;
        if (s.y < -6) { list[i] = speck(kind, w, h, false); continue; }
        // born and lost gently, so none ever pops in or out
        const life = Math.min(1, s.age / 900) * Math.min(1, Math.max(0, s.y / (h * 0.35)));
        const x = s.x + Math.sin(t) * s.sway;
        if (s.ash) {
          g.globalAlpha = 0.5 * life;
          g.fillStyle = token('--ash');
          g.save(); g.translate(x, s.y); g.rotate(s.turn + t * 0.7); g.fillRect(-s.size, -s.size * 0.45, s.size * 2, s.size * 0.9); g.restore();
        } else {
          g.globalAlpha = life * (0.62 + 0.38 * Math.sin(t * 5));
          const r = s.size * 4.2;
          g.drawImage(glowDot(), x - r, s.y - r, r * 2, r * 2);
        }
      }
      g.globalAlpha = 1;
    });
  }
}

export function burst(host, x, y, n) {
  if (calm()) return;
  const c = document.createElement('canvas'), scale = Math.min(2, globalThis.devicePixelRatio || 1), size = 160;
  c.className = 'burst';
  c.width = c.height = size * scale;
  c.style.left = (x - size / 2) + 'px';
  c.style.top = (y - size / 2) + 'px';
  host.appendChild(c);
  const g = c.getContext('2d'), list = [];
  for (let i = 0; i < (n || 10); i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.3, v = 34 + Math.random() * 74;
    list.push({ x: size / 2, y: size * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ash: i % 5 === 4, size: 1.2 + Math.random() * 1.4 });
  }
  let t = 0;
  const off = frame(dt => {
    t += dt;
    if (t > 700 || !c.isConnected) { off(); c.remove(); return; }
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, size, size);
    for (const s of list) {
      s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000; s.vy += 26 * dt / 1000; s.vx *= 0.985;
      g.globalAlpha = 1 - t / 700;
      if (s.ash) { g.fillStyle = token('--ash'); g.fillRect(s.x, s.y, 2, 1.4); } else { const r = s.size * 4; g.drawImage(glowDot(), s.x - r, s.y - r, r * 2, r * 2); }
    }
  });
}

// ---------------------------------------------------------------------------------------------
const ms = name => parseFloat(token(name)) || 0;
const ease = x => 1 - Math.pow(1 - x, 3);

export function count(el, to, fmt) {
  const write = fmt || String;
  const from = el.dataset.n === undefined ? to : Number(el.dataset.n);
  el.dataset.n = to;
  if (el._off) { el._off(); el._off = null; }
  if (from === to || !isFinite(from) || !isFinite(to) || calm()) { el.textContent = write(to); return; }
  let t = 0;
  const all = ms('--dur-count') || 900, off = frame(dt => {
    t += dt;
    const k = Math.min(1, t / all);
    el.textContent = write(Math.round(from + (to - from) * ease(k)));
    if (k < 1 && el.isConnected) return;
    off(); el._off = null;
    el.textContent = write(to);
    el.classList.remove('up', 'down');
    void el.offsetWidth;                       // restarts the landing pulse if the last one is still playing
    el.classList.add(to > from ? 'up' : 'down');
    setTimeout(() => el.classList.remove('up', 'down'), 640);
  });
  el._off = off;
}

export function stamp(row, sealHtml, turn) {
  const s = document.createElement('div');
  s.className = 'stamp';
  s.style.setProperty('--turn', (turn || 0) + 'deg');
  s.innerHTML = '<span class="stamp-ring"></span><span class="stamp-seal">' + sealHtml + '</span>';
  row.appendChild(s);
  const card = row.closest('.stagecard');
  if (card) card.classList.add('sealing');
  row.classList.add('sealed');
  const quiet = calm();
  if (!quiet) {
    setTimeout(() => {
      if (!s.isConnected) return;
      const host = card || row, a = s.getBoundingClientRect(), b = host.getBoundingClientRect();
      burst(host, a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, 9);
    }, 218);                                    // the instant the wax is struck: 34% of --dur-stamp
  }
  return new Promise(done => setTimeout(done, quiet ? 260 : 860));
}

export function curtain(stage, o) {
  const c = document.createElement('div');
  c.className = 'curtain';
  c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<div class="curtain-in"><p class="curtain-old"></p><p class="curtain-new"></p><i class="ember-rule"></i><p class="curtain-sub"></p></div>';
  c.querySelector('.curtain-old').textContent = o.from || '';
  c.querySelector('.curtain-new').textContent = o.to || '';
  c.querySelector('.curtain-sub').textContent = o.sub || '';
  stage.appendChild(c);
  const lift = () => { if (c.dataset.up) return; c.dataset.up = '1'; c.classList.add('lift'); setTimeout(() => c.remove(), 420); };
  c.addEventListener('click', lift);            // it can always be waved away
  setTimeout(lift, calm() ? 420 : 1500);
}

export function grow(els, change) {
  const list = els.filter(Boolean), before = list.map(e => e.getBoundingClientRect());
  change();
  if (calm() || !list.length || !list[0].animate) return;
  const time = { duration: ms('--dur-base') || 240, easing: token('--ease-out') || 'ease-out' };
  list.forEach((e, i) => {
    const now = e.getBoundingClientRect(), dy = before[i].top - now.top;
    if (Math.abs(before[i].height - now.height) > 1) e.animate([{ height: before[i].height + 'px', overflow: 'hidden' }, { height: now.height + 'px', overflow: 'hidden' }], time);
    else if (Math.abs(dy) > 1) e.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], time);
  });
}
