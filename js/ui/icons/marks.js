// Cast medallions and wax seals: the colours each mark is dressed in, and the drawing of it, as SVG markup or on a
// canvas. js/ui/icons.js is the only file that should import this one.
//
// Light on every cast or pressed thing: cold from the upper left, ember from the lower right.
// Colours are resolved values rather than var(--...) so the canvas can share them; tests/icons.test.mjs fails if
// they drift from css/tokens.css.

// [highlight, body, low, shadow]
export const METALS = {
  brass: ['#f3d9a0', '#c9a24d', '#7a5c24', '#2e2110'], gold: ['#fff0c2', '#e3c16f', '#9a7a33', '#3a2c10'],
  copper: ['#f0c3a0', '#c98f66', '#7c4f33', '#2c1a10'], bronze: ['#d9b98a', '#a07a48', '#5c4426', '#241a0d'],
  silver: ['#eef2f5', '#b4bec8', '#6d7783', '#262b33'], iron: ['#aab3bd', '#6b7480', '#3a4049', '#15181d'],
  lead: ['#b9b8b4', '#85847f', '#4f4e4b', '#1c1c1b'],
};
// [highlight, body, low]
export const WAXES = {
  crown: ['#e2574a', '#a3211c', '#5a0f0e'], chancellor: ['#5f9a6c', '#2c5b3a', '#14301d'], marshal: ['#6f8fb5', '#33506f', '#18283a'],
  whisperer: ['#5a5560', '#26232b', '#0e0d11'], warden: ['#f0cf8a', '#c59a4a', '#7a5a22'], liora: ['#f4ece0', '#cfc3b0', '#857a69'],
  ashwalker: ['#a8a49c', '#6f6c66', '#3a3835'], plain: ['#a9865f', '#7a5a3c', '#3f2c1c'],
};
// Enamel fields. Sarn is white rather than its deep token: gold on brown would not read as the sun-lantern.
export const ENAMELS = {
  player: '#562c00', varkald: '#5a270e', merrow: '#004141', dravane: '#601c2e', hollin: '#2a4002', sarn: '#e9e2d0',
  lanternford: '#383257', stonekin: '#233952', fens: '#4c2a45', grey: '#393834',
};
// Owner or estate: [metal, enamel or null for bare metal].
export const DRESS = {
  player: ['brass', ENAMELS.player], varkald: ['iron', ENAMELS.varkald], merrow: ['silver', ENAMELS.merrow],
  dravane: ['iron', ENAMELS.dravane], hollin: ['bronze', ENAMELS.hollin], sarn: ['gold', ENAMELS.sarn],
  lanternford: ['silver', ENAMELS.lanternford], stonekin: ['iron', ENAMELS.stonekin], fens: ['bronze', ENAMELS.fens],
  commons: ['copper', null], lords: ['silver', null], keepers: ['gold', null],
  grey: ['lead', null], eskarne: ['lead', ENAMELS.grey], unknown: ['lead', ENAMELS.grey],
};

export function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// Three tones for the sunk field of a medallion.
function fieldOf(metal, enamel) {
  return enamel ? [mix(enamel, '#ffffff', 0.16), enamel, mix(enamel, '#000000', 0.42)] : [metal[2], mix(metal[2], metal[3], 0.45), metal[3]];
}

let uid = 0;
const nextId = () => 'ec' + (++uid);   // two copies of one mark on a page must not share gradient ids
const stops = list => list.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] === undefined ? '' : ' stop-opacity="' + s[2] + '"') + '/>').join('');
const radial = (id, cx, cy, r, list, extra) => '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (extra || '') + '>' + stops(list) + '</radialGradient>';
const linear = (id, a, b, list, extra) => '<linearGradient id="' + id + '" x1="' + a + '" y1="' + a + '" x2="' + b + '" y2="' + b + '"' + (extra || '') + '>' + stops(list) + '</linearGradient>';
const ring = (r, stroke, width, extra) => '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + stroke + '" stroke-width="' + width + '"' + (extra || '') + '/>';
const EMBER = [[0, '#fdb162', 0.95], [0.22, '#e2601f', 0.55], [0.5, '#e2601f', 0]];

// d: the charge. dress: an entry of DRESS. Everything inside the <svg> element.
// Up to 34 px the groove, bevel, cold rim and sheen are thinner than a pixel, so they are left out: lists are full of
// small medallions and this halves them.
export function medallionBody(d, dress, size, ember) {
  const m = METALS[dress[0]], f = fieldOf(m, dress[1]), u = nextId(), small = size <= 34;
  const charge = '<g fill-rule="evenodd"><use href="#' + u + 'd" x=".9" y="1.3" fill="' + m[3] + '" fill-opacity=".78"/>' +
    (small ? '' : '<use href="#' + u + 'd" x="-.55" y="-.75" fill="' + m[0] + '" fill-opacity=".92"/>') +
    '<use href="#' + u + 'd" fill="url(#' + u + 'c)"/></g>';
  // Small charges are lit a little brighter overall: the raised edge that lifts a big one off its field is too thin.
  const face = small ? [[0, m[0]], [0.6, mix(m[1], m[0], 0.35)], [1, m[1]]] : [[0, m[0]], [0.45, m[1]], [1, m[2]]];
  return '<defs><path id="' + u + 'd" d="' + d + '"/>' +
    radial(u + 'b', 0.32, 0.26, 0.8, [[0, m[0]], [0.38, m[1]], [1, m[2]]]) +
    radial(u + 'f', 0.36, 0.3, 0.85, [[0, f[0]], [0.5, f[1]], [1, f[2]]]) + linear(u + 'c', 0.1, 0.9, face) +
    (small ? '' : linear(u + 's', 0.15, 0.85, [[0, '#000', 0.6], [0.55, '#000', 0], [1, '#fff', 0.2]]) +
      linear(u + 'k', 0.08, 0.55, [[0, '#fff', 0.6], [1, '#fff', 0]])) +
    (ember ? linear(u + 'e', 0.92, 0.3, EMBER) : '') + '</defs>' +
    '<circle cx="32" cy="32" r="31" fill="url(#' + u + 'b)"/>' +
    (small ? '' : ring(27.9, m[3], 0.9, ' stroke-opacity=".55"')) +
    '<circle cx="32" cy="32" r="26.2" fill="url(#' + u + 'f)"/>' + (small ? '' : ring(25.4, 'url(#' + u + 's)', 1.7)) + charge +
    (ember ? ring(30.2, 'url(#' + u + 'e)', small ? 2.4 : 1.6) : '') +
    (small ? '' : ring(30.4, 'url(#' + u + 'k)', 0.8) +
      '<ellipse cx="21.5" cy="15.5" rx="12" ry="5.5" transform="rotate(-38 21.5 15.5)" fill="#fff" fill-opacity=".1"/>');
}

// One irregular outline, turned by a hash of the owner so that no two seals share an edge.
const WAX_BLOB = 'M32 2.6C38.4 1.8 43.8 5.2 49.2 7.8C54.8 10.6 58.2 16.2 60.4 21.8C62.8 27.8 61.2 34.2 60.2 40.2C59.2 46.4 54.4 51 49.6 54.8' +
  'C44.6 58.8 38.2 61.8 32 61C25.6 60.2 19 59.2 13.8 55.2C8.6 51.2 4.4 45.4 3 39C1.6 32.4 2.8 25.4 5.4 19.4C8 13.4 13.2 9 18.8 6C22.8 3.8 27.4 3.2 32 2.6Z';
export const turnOf = key => { let h = 7; for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

export function sealBody(d, waxName, turn, broken) {
  const w = WAXES[waxName], u = nextId();
  const spin = '" transform="rotate(' + turn + ' 32 32)';
  // The outline turns but the light does not, so the gradients that paint it are turned back.
  const still = ' gradientTransform="rotate(' + -turn + ' .5 .5)"';
  const face = [[0, mix(w[0], '#ffffff', 0.18)], [0.5, mix(w[1], w[0], 0.45)], [1, w[1]]];
  const use = (x, y, fill, op) => '<use href="#' + u + 'd" x="' + x + '" y="' + y + '" fill="' + fill + '" fill-opacity="' + op + '"/>';
  return '<defs>' + (d ? '<path id="' + u + 'd" d="' + d + '"/>' : '') + '<path id="' + u + 'w" d="' + WAX_BLOB + '"/>' +
    radial(u + 'b', 0.34, 0.28, 0.9, [[0, w[0]], [0.42, w[1]], [1, w[2]]], still) +
    radial(u + 'p', 0.5, 0.5, 0.5, [[0, mix(w[1], w[0], 0.1)], [0.8, mix(w[1], w[2], 0.38)], [1, w[2]]]) +
    linear(u + 's', 0.15, 0.85, [[0, '#000', 0.55], [0.5, '#000', 0], [1, '#fff', 0.26]]) + (d ? linear(u + 'c', 0.1, 0.9, face) : '') +
    linear(u + 'e', 0.92, 0.3, EMBER, still) + radial(u + 'h', 0.5, 0.5, 0.5, [[0, '#fff', 0.5], [1, '#fff', 0]]) + '</defs>' +
    '<use href="#' + u + 'w" fill="url(#' + u + 'b)' + spin + '"/><circle cx="32" cy="32" r="22.8" fill="url(#' + u + 'p)"/>' +
    ring(22, 'url(#' + u + 's)', 1.8) +
    (d ? '<g fill-rule="evenodd" transform="translate(5.12 5.12) scale(.84)">' + use(0.9, 1.3, w[2], 0.85) +
      use(-0.6, -0.8, mix(w[0], '#ffffff', 0.25), 0.8) + use(0, 0, 'url(#' + u + 'c)', 1) + '</g>' : ring(15, mix(w[1], w[0], 0.45), 1.6)) +
    (broken ? '<path d="M11 14L24 25L21 31L33 36L30 43L44 52L48.5 55" fill="none" stroke="#05070a" stroke-opacity=".85" stroke-width="1.6" stroke-linejoin="bevel"/>' +
      '<path d="M11.6 13.3L24.7 24.4L21.8 30.3L33.8 35.3L30.8 42.3L44.6 51.2" fill="none" stroke="' + w[0] + '" stroke-opacity=".55" stroke-width=".6"/>' : '') +
    '<use href="#' + u + 'w" fill="none" stroke="url(#' + u + 'e)" stroke-width="1.5" transform="rotate(' + turn + ' 32 32) translate(.8 .8) scale(.975)"/>' +
    '<ellipse cx="19.5" cy="14" rx="9" ry="4" transform="rotate(-36 19.5 14)" fill="url(#' + u + 'h)"/>';
}

// The same medallion on a canvas, in the 64 box the context has already been moved and scaled to. face: a Path2D.
export function paintMedallion(ctx, face, dress, ember) {
  const m = METALS[dress[0]], f = fieldOf(m, dress[1]);
  const grad = (g, list) => { for (const s of list) g.addColorStop(s[0], s[1]); return g; };
  const disc = (r, fill) => { ctx.beginPath(); ctx.arc(32, 32, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
  const rim = (r, stroke, width) => { ctx.beginPath(); ctx.arc(32, 32, r, 0, Math.PI * 2); ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); };
  disc(31, grad(ctx.createRadialGradient(21, 17, 0, 21, 17, 50), [[0, m[0]], [0.38, m[1]], [1, m[2]]]));
  disc(26.2, grad(ctx.createRadialGradient(25, 21.5, 0, 25, 21.5, 44.5), [[0, f[0]], [0.5, f[1]], [1, f[2]]]));
  rim(25.4, grad(ctx.createLinearGradient(14, 14, 50, 50), [[0, 'rgba(0,0,0,.6)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(255,255,255,.2)']]), 1.7);
  ctx.translate(0.9, 1.3); ctx.fillStyle = m[3]; ctx.fill(face, 'evenodd'); ctx.translate(-0.9, -1.3);
  ctx.fillStyle = grad(ctx.createLinearGradient(13, 13, 51, 51), [[0, m[0]], [0.6, mix(m[1], m[0], 0.35)], [1, m[1]]]);
  ctx.fill(face, 'evenodd');
  if (ember) rim(30.2, grad(ctx.createLinearGradient(57.5, 57.5, 20, 20), [[0, 'rgba(253,177,98,.95)'], [0.22, 'rgba(226,96,31,.55)'], [0.5, 'rgba(226,96,31,0)']]), 2);
}
