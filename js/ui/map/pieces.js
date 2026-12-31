// The small carved things that stand on the table: banners, medallions, glyphs, plates. Each is painted once at the size
// it is needed, lit from the upper left like the stone beneath it, and then only copied.
import { drawMedallion, drawToken, drawCharge } from '../icons.js';
import { token } from '../fx.js';

const cache = new Map();
export const forget = () => cache.clear();             // the colours changed (Sunlight), or the fonts arrived
const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// w, h in points; paint(g) draws in points. The sprite remembers its size so that stick() can centre it.
export function sprite(key, w, h, dpr, paint) {
  const k = key + '@' + dpr;
  let s = cache.get(k);
  if (!s) {
    s = make(w * dpr, h * dpr);
    const g = s.getContext('2d');
    g.scale(dpr, dpr);
    paint(g);
    s.pw = w; s.ph = h;
    cache.set(k, s);
  }
  return s;
}
export const stick = (g, s, x, y, alpha) => {
  if (alpha !== undefined) { g.save(); g.globalAlpha *= alpha; }
  g.drawImage(s, x - s.pw / 2, y - s.ph / 2, s.pw, s.ph);
  if (alpha !== undefined) g.restore();
};
function shadow(g, x, y, rx, ry, a) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  r.addColorStop(0, 'rgba(0,0,0,' + a + ')'); r.addColorStop(0.55, 'rgba(0,0,0,' + a * 0.62 + ')'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
}
export function pill(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// A seat, or whose land this is: the struck medallion, lying on the stone with a shadow under it.
export function medal(owner, size, dpr, charge) {
  const box = size + 14;
  return sprite('medal:' + owner + ':' + size + ':' + (charge || ''), box, box, dpr, g => {
    const c = box / 2;
    shadow(g, c + 2, c + 2.6, size * 0.62, size * 0.62, 0.85);
    drawMedallion(g, owner, c, c, size, { charge });
  });
}
// Any glyph as a little casting: dark edge, a body of one colour, light on its upper left.
export function cast(name, size, color, dpr, draw) {
  const box = size + 8;
  return sprite('cast:' + name + ':' + size + ':' + color, box, box, dpr, g => {
    const c = box / 2, put = draw || ((h, x, y, col) => drawToken(h, name, x, y, size, { color: col }));
    shadow(g, c + 1, c + 1.5, size * 0.62, size * 0.5, 0.6);
    for (const [dx, dy] of [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8], [1, 1]]) put(g, c + dx, c + dy, 'rgba(4,6,9,0.85)');
    const m = make(box * dpr, box * dpr), h = m.getContext('2d');
    h.scale(dpr, dpr);
    put(h, c, c, color);
    h.globalCompositeOperation = 'source-atop';
    const l = h.createLinearGradient(c - size * 0.4, c - size * 0.5, c + size * 0.4, c + size * 0.5);
    l.addColorStop(0, 'rgba(255,240,215,0.42)'); l.addColorStop(0.45, 'rgba(255,240,215,0)'); l.addColorStop(1, 'rgba(0,0,0,0.42)');
    h.fillStyle = l; h.fillRect(0, 0, box, box);
    g.drawImage(m, 0, 0, box, box);
  });
}

// An army: a war banner hung from its crossbar, planted on the table, the bearer's charge on the cloth.
const CLOTH = { grey: ['#3a3936', '#6d6a64', '#b5b0a6'], rebels: ['#33261f', '#6b5140', '#c9b7a0'] };
export function banner(owner, size, dpr, charge) {
  const w = size * 1.5, h = size * 1.62, mine = owner === 'player';
  return sprite('banner:' + owner + ':' + size + ':' + (charge || ''), w, h, dpr, g => {
    const c = w / 2, top = size * 0.17, bw = size * 0.80, bh = size * 0.98, x = c - bw / 2, y = top + size * 0.05, tail = size * 0.17;
    const [deep, body, mark] = CLOTH[owner] || [token('--house-' + owner + '-deep') || '#333', token('--house-' + owner) || '#999', '#f1e6d2'];
    shadow(g, c + size * 0.20, h - size * 0.24, size * 0.62, size * 0.24, 0.9);
    // the staff, and the foot it stands on
    g.fillStyle = '#0b0c0f'; g.beginPath(); g.ellipse(c, h - size * 0.22, size * 0.25, size * 0.10, 0, 0, 7); g.fill();
    g.fillStyle = mine ? '#8f6f2e' : '#5b6068'; g.beginPath(); g.ellipse(c, h - size * 0.245, size * 0.21, size * 0.075, 0, 0, 7); g.fill();
    g.fillStyle = '#0b0c0f'; g.fillRect(c - 1.6, top - 1, 3.2, h - top - size * 0.22);
    g.fillStyle = '#8b7a62'; g.fillRect(c - 0.8, top, 1.1, h - top - size * 0.24);
    const cloth = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw, y); g.lineTo(x + bw, y + bh); g.lineTo(c, y + bh - tail); g.lineTo(x, y + bh); g.closePath(); };
    g.save(); g.translate(2.2, 2.6); cloth(); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fill(); g.restore();
    cloth(); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = 'rgba(4,5,8,0.95)'; g.stroke();
    const l = g.createLinearGradient(x, y, x + bw * 0.9, y + bh);
    l.addColorStop(0, body); l.addColorStop(1, deep);
    g.save(); cloth(); g.clip();
    g.fillStyle = deep; g.fillRect(x, y, bw, bh); g.globalAlpha = mine ? 0.62 : 0.72; g.fillStyle = l; g.fillRect(x, y, bw, bh); g.globalAlpha = 1;
    for (const [at, wide, a] of [[0.20, 0.16, 0.26], [0.52, 0.13, 0.20], [0.84, 0.16, 0.34]]) {      // folds
      const f = g.createLinearGradient(x + bw * (at - wide), 0, x + bw * (at + wide), 0);
      f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(0.5, 'rgba(0,0,0,' + a + ')'); f.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = f; g.fillRect(x, y, bw, bh);
    }
    const s = g.createLinearGradient(0, y, 0, y + bh); s.addColorStop(0, 'rgba(0,0,0,0.45)'); s.addColorStop(0.16, 'rgba(0,0,0,0)'); s.addColorStop(0.7, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.38)');
    g.fillStyle = s; g.fillRect(x, y, bw, bh);
    const cs = size * 0.86, cy = y + bh * 0.43;
    drawCharge(g, owner === 'rebels' ? 'fens' : owner, c + 0.7, cy + 0.9, cs, { charge, color: 'rgba(0,0,0,0.7)' });
    drawCharge(g, owner === 'rebels' ? 'fens' : owner, c, cy, cs, { charge, color: mine ? '#ffe2b4' : mark });
    g.restore();
    cloth(); g.lineWidth = 1; g.strokeStyle = mine ? token('--ember-300') : body; g.globalAlpha = mine ? 0.95 : 0.8; g.stroke(); g.globalAlpha = 1;
    // the crossbar over the cloth, with a glint at its lit end
    g.lineCap = 'round'; g.lineWidth = size * 0.13; g.strokeStyle = '#08090b'; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + bw + 2, y); g.stroke();
    g.lineWidth = size * 0.065; const b = g.createLinearGradient(x, 0, x + bw, 0); b.addColorStop(0, '#e8d6b4'); b.addColorStop(0.35, '#9d835a'); b.addColorStop(1, '#4b3d29');
    g.strokeStyle = b; g.beginPath(); g.moveTo(x - 1.4, y); g.lineTo(x + bw + 1.4, y); g.stroke();
    g.fillStyle = mine ? '#ffd699' : '#c9ccd2'; g.beginPath(); g.arc(c, top - size * 0.045, size * 0.062, 0, 7); g.fill();
  });
}
// The number under a banner. pip: this army can still march.
export const plateWide = (text, pip) => Math.max(23, 13 + (pip ? 9 : 0) + text.length * 7.6);
export function plate(text, o, dpr) {
  const key = 'plate:' + text + ':' + (o.pip ? 1 : 0) + (o.mine ? 'm' : o.foe ? 'f' : 'n'), size = 13, lead = o.pip ? 9 : 0;
  const w = plateWide(text, o.pip), h = 18;
  return sprite(key, w + 6, h + 6, dpr, g => {
    pill(g, 4, 4.6, w, h, 5); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fill();
    pill(g, 3, 3, w, h, 5);
    const l = g.createLinearGradient(0, 3, 0, 3 + h); l.addColorStop(0, '#1b222d'); l.addColorStop(1, '#0a0d12');
    g.fillStyle = l; g.fill();
    g.lineWidth = 1; g.strokeStyle = o.mine ? 'rgba(253,177,98,0.62)' : o.foe ? 'rgba(238,129,121,0.62)' : 'rgba(168,186,214,0.34)'; g.stroke();
    if (o.pip) {
      const r = g.createRadialGradient(11.5, 3 + h / 2, 0, 11.5, 3 + h / 2, 6.5); r.addColorStop(0, 'rgba(244,138,58,0.85)'); r.addColorStop(1, 'rgba(226,96,31,0)');
      g.fillStyle = r; g.fillRect(4, 3, 15, h); g.fillStyle = token('--ember-200'); g.beginPath(); g.arc(11.5, 3 + h / 2, 2.3, 0, 7); g.fill();
    }
    g.font = '600 ' + size + 'px ' + token('--font-body'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = token('--ink-1');
    g.fillText(text, 3 + (w + lead) / 2 + (o.pip ? 1 : 0), 3 + h / 2 + 0.8);
  });
}
const tri = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 1.02, y + r * 0.78); g.lineTo(x - r * 1.02, y + r * 0.78); g.closePath(); };
export function unrestMark(hot, dpr) {
  return sprite('unrest' + (hot ? 1 : 0), 26, 26, dpr, g => {
    shadow(g, 14, 15, 11, 9, 0.7);
    tri(g, 13, 13.5, 8.5); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(5,7,10,0.92)'; g.stroke();
    g.fillStyle = hot ? token('--bad-fill') : '#8a6a25'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = hot ? token('--bad') : token('--gold-300'); g.stroke();
    g.fillStyle = '#fff3dc'; g.fillRect(12.2, 9.4, 1.7, 6); g.fillRect(12.2, 16.6, 1.7, 1.8);
  });
}
// Builders at work: a mason's hammer in 24 units
const HAMMER = 'M13.2 3.2l7.6 7.6-2.6 2.6-2.2-2.2L8 19.2c-.9.9-2.3.9-3.2 0s-.9-2.3 0-3.2l8-8-1.7-1.7-3.6.4 2.5-3.2z';
let hammer = null;
export const works = (size, dpr) => cast('works', size, '#d9c08a', dpr, (g, x, y, color) => {
  hammer = hammer || new Path2D(HAMMER);
  g.save(); g.translate(x, y); g.scale(size / 24, size / 24); g.translate(-12, -12); g.fillStyle = color; g.fill(hammer); g.restore();
});
export function walls(level, size, dpr) {
  const box = size + 8;
  return sprite('walls:' + level + ':' + size, box, box + 5, dpr, g => {
    g.drawImage(cast('fort', size, '#c3bcae', dpr), 0, 0, box, box);
    for (let i = 0; i < level; i++) {
      const x = box / 2 + (i - (level - 1) / 2) * 5;
      g.fillStyle = 'rgba(4,6,9,0.9)'; g.beginPath(); g.arc(x, box + 0.5, 2.4, 0, 7); g.fill();
      g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(x, box + 0.2, 1.45, 0, 7); g.fill();
    }
  });
}
// A breath of chimney smoke
export const puff = dpr => sprite('puff', 24, 24, dpr, g => {
  const r = g.createRadialGradient(12, 12, 0, 12, 12, 12);
  r.addColorStop(0, 'rgba(206,204,202,0.62)'); r.addColorStop(0.5, 'rgba(180,180,184,0.26)'); r.addColorStop(1, 'rgba(160,162,170,0)');
  g.fillStyle = r; g.fillRect(0, 0, 24, 24);
});
// A soft round light. Drawn with 'lighter' it is a flame's halo.
export const halo = dpr => sprite('halo', 64, 64, dpr, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,196,120,0.55)'); r.addColorStop(0.18, 'rgba(244,138,58,0.34)'); r.addColorStop(0.5, 'rgba(226,96,31,0.12)'); r.addColorStop(1, 'rgba(226,96,31,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});
export const flame = (size, state, dpr) => (state === 'live'
  ? sprite('flame:' + size, size + 8, size + 8, dpr, g => {
    const c = size / 2 + 4, m = make((size + 8) * dpr, (size + 8) * dpr), h = m.getContext('2d');
    drawToken(g, 'hearth', c + 0.8, c + 1, size, { color: 'rgba(5,3,2,0.9)' });
    h.scale(dpr, dpr); drawToken(h, 'hearth', c, c, size, { color: '#fff' });
    h.globalCompositeOperation = 'source-in';
    const l = h.createLinearGradient(0, 4, 0, size + 4); l.addColorStop(0, '#f48a3a'); l.addColorStop(0.45, '#fdb162'); l.addColorStop(0.8, '#fff0d6'); l.addColorStop(1, '#e2601f');
    h.fillStyle = l; h.fillRect(0, 0, size + 8, size + 8);
    g.drawImage(m, 0, 0, size + 8, size + 8);
  })
  : cast('hearth', size, state === 'quenched' ? '#86a0b8' : '#6f6d69', dpr));

// ---------------------------------------------------------------------------------------------
// Names cut in the stone. Safari 15 cannot space letters on a canvas, so each capital is set by hand.
const widths = new Map();
export function letters(text, size, track, dpr) {
  const t = text.toUpperCase(), font = size + 'px ' + token('--font-title'), key = t + '|' + font;
  let w = widths.get(key);
  if (!w) {
    const g = make(1, 1).getContext('2d');
    g.font = font;
    w = Array.from(t).map((c, i, all) => (all[i + 1] ? g.measureText(c + all[i + 1]).width - g.measureText(all[i + 1]).width : g.measureText(c).width));   // kerned pairs
    if (document.fonts && document.fonts.check && !document.fonts.check(font)) return { t, w, font, size, track, wide: w.reduce((a, b) => a + b + track, -track) };
    widths.set(key, w);
  }
  return { t, w, font, size, track, wide: w.reduce((a, b) => a + b + track, -track) };
}
// The word as a sprite. tone: 'mine' | 'other' | 'grey' | 'picked'
export function carved(L, tone, dpr) {
  return sprite('name:' + L.t + ':' + L.size + ':' + tone, L.wide + 14, L.size + 14, dpr, c => {
    c.font = L.font; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const each = fn => { let at = 7; Array.from(L.t).forEach((ch, i) => { fn(ch, at); at += L.w[i] + L.track; }); };
    const mid = L.size / 2 + 7.5;
    c.strokeStyle = 'rgba(5,7,10,0.42)'; c.lineWidth = 8; each((ch, at) => c.strokeText(ch, at, mid));
    c.strokeStyle = token('--map-label-halo'); c.lineWidth = 3.6; each((ch, at) => c.strokeText(ch, at, mid));
    c.fillStyle = 'rgba(0,0,0,0.8)'; each((ch, at) => c.fillText(ch, at + 0.6, mid + 1));
    c.fillStyle = tone === 'mine' ? '#ffe6c2' : tone === 'picked' ? '#fff6e6' : tone === 'grey' ? token('--ash') : 'rgba(224,220,211,0.90)';
    each((ch, at) => c.fillText(ch, at, mid));
  });
}
