// Inline SVG for every small graphic in the interface: stroke icons, cast medallions, wax seals, unit glyphs.
// The drawings are data in js/ui/icons/ (glyphs.js, charges.js); the metal and wax are in js/ui/icons/marks.js.
// Import from this file only.
//
//   icon(name, opts)      a 24-grid stroke icon. opts: { size = 24, cls, title }. Unknown names give a neutral diamond.
//                         Names that exist only as map tokens (ruin, fort, town...) are drawn filled.
//   sigil(owner, opts)    a medallion for 'player' (opts.charge from PLAYER_CHARGES), a house id, or 'grey'.
//                         opts: { size = 28, charge, flat, cls, title }. flat: the bare charge in the text colour, no metal.
//                         'grey' with opts.charge carries that charge on its lead disc.
//   estate(id, opts)      a medallion for 'commons' | 'lords' | 'keepers'
//   seal(seat, opts)      a wax seal for a name in SEAL_NAMES. opts: { size = 44, broken, charge, cls, title }.
//                         'crown' is pressed with opts.charge, the player's own mark. 'plain' is a blank seal.
//   unitGlyph(type, opts) a compact mark for a unit type id: the unit's icon, at the one icon weight. opts as for icon.
// Every function above returns a string of SVG markup and never throws. Without a title the mark is hidden from
// screen readers, which is right when the name is written beside it. Medallions and seals are never under 28 px.
//
// For the canvas map (nothing to load; paths are cached). x and y are the centre, size is that of the whole 64 box, so a
// charge drawn at the size of a medallion lies exactly on it. opts.charge is the player's mark, as in sigil().
//   drawCharge(ctx, owner, x, y, size, opts)     the bare charge. opts: { color, charge, alpha }
//   drawMedallion(ctx, owner, x, y, size, opts)  the whole medallion, for a house, the player, the Grey or an estate
//   drawToken(ctx, name, x, y, size, opts)       a filled map token from TOKEN_NAMES. opts: { color, alpha, mirror }

import { ICONS, TOKENS } from './icons/glyphs.js';
import { CHARGES } from './icons/charges.js';
import { DRESS, WAXES, medallionBody, sealBody, turnOf, paintMedallion } from './icons/marks.js';

export const ICON_NAMES = Object.keys(ICONS);
export const TOKEN_NAMES = Object.keys(TOKENS);
export const PLAYER_CHARGES = ['crown', 'beacon', 'ram', 'raven', 'gate', 'hills'];
export const CHARGE_LABELS = { crown: 'The Embercrown', beacon: 'The Beacon', ram: 'The Hill Ram', raven: 'The Raven', gate: 'The Gate', hills: 'Three Hills and a Star' };
export const SIGIL_NAMES = ['player', 'varkald', 'merrow', 'dravane', 'hollin', 'sarn', 'lanternford', 'stonekin', 'fens', 'grey', 'eskarne'];
export const ESTATE_NAMES = ['commons', 'lords', 'keepers'];
export const SEAL_NAMES = ['chancellor', 'marshal', 'whisperer', 'warden', 'liora', 'ashwalker', 'crown', 'plain'];
// Which icon stands for each feature a province can have. A greyed province has none: the fog says it.
export const FEATURE_ICONS = {
  seat: 'court', core: 'realm', beacon: 'watchtower', breadbasket: 'grain', iron: 'mine', horses: 'riders', pass: 'mountain',
  highhearth: 'ember', ruin: 'ruin', harbour: 'port', bank: 'gold', freecity: 'market', ford: 'coast', holy: 'shrine',
  deepwood: 'forest', reavers: 'attack', drake: 'drake',
};

const DIAMOND = 'M12 4l8 8-8 8-8-8z';
const DIAMOND_CHARGE = 'M32 14L50 32L32 50L14 32Z';

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// Ids arrive from saves and content packs, so anything at all may turn up here, including things String() refuses.
const str = v => { try { return String(v === undefined || v === null ? '' : v); } catch (e) { return ''; } };
const esc = s => str(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// The words a screen reader says for an icon standing alone, or '' for an unknown name.
export const iconLabel = name => (has(ICONS, str(name)) ? ICONS[str(name)][0] : '');

const px = (o, size) => (Number.isFinite(+str(o.size)) && +str(o.size) > 0 ? +str(o.size) : size);

function open(o, s, box, kind, key, rest) {
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + box + ' ' + box + '"' + (o.cls ? ' class="' + esc(o.cls) + '"' : '') +
    (o.title ? ' role="img" aria-label="' + esc(o.title) + '"' : ' aria-hidden="true"') + ' data-' + kind + '="' + esc(key) + '"' + (rest || '') + '>';
}

const stroke = width => ' fill="none" stroke="currentColor" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"';

export function icon(name, opts) {
  const o = opts || {}, n = str(name), s = px(o, 24);
  if (!has(ICONS, n) && has(TOKENS, n)) {
    return open(o, s, 24, 'icon', n, ' fill="currentColor"') + '<path fill-rule="evenodd" d="' + TOKENS[n] + '"/></svg>';
  }
  return open(o, s, 24, 'icon', n, stroke(1.5)) + '<path d="' + (has(ICONS, n) ? ICONS[n][1] : DIAMOND) + '"/></svg>';
}

export function unitGlyph(type, opts) {
  const o = opts || {}, n = str(type);
  return open(o, px(o, 24), 24, 'unit', n, stroke(1.5)) + '<path d="' + (has(ICONS, n) ? ICONS[n][1] : DIAMOND) + '"/></svg>';
}

// Which charge an owner carries. Only the player chooses one, and the Grey may carry another's.
function chargeKey(owner, wanted) {
  const w = str(wanted);
  if (owner === 'player') return PLAYER_CHARGES.includes(w) ? w : w ? 'unknown' : 'crown';
  return owner === 'grey' && has(CHARGES, w) ? w : owner;
}
const chargePath = key => (has(CHARGES, key) ? CHARGES[key] : DIAMOND_CHARGE);
const dressOf = (owner, key) => (owner === 'grey' && key !== 'grey' ? DRESS.eskarne : has(DRESS, owner) ? DRESS[owner] : DRESS.unknown);

function medallion(kind, owner, key, o) {
  const s = px(o, 28), d = chargePath(key);
  if (o.flat) return open(o, s, 64, kind, key, ' fill="currentColor"') + '<path fill-rule="evenodd" d="' + d + '"/></svg>';
  const dress = dressOf(owner, key);
  return open(o, s, 64, kind, key) + medallionBody(d, dress, s, dress[0] !== 'lead') + '</svg>';
}

export function sigil(owner, opts) {
  const o = opts || {}, who = str(owner);
  return medallion('sigil', who, chargeKey(who, o.charge), o);
}

export function estate(id, opts) {
  const key = str(id), known = ESTATE_NAMES.includes(key);
  return medallion('estate', known ? key : 'unknown', key, opts || {});
}

export function seal(seat, opts) {
  const o = opts || {}, who = str(seat), known = SEAL_NAMES.includes(who);
  const key = who === 'crown' ? chargeKey('player', o.charge) : who;
  const d = who === 'plain' ? '' : known ? chargePath(key) : DIAMOND_CHARGE;
  return open(o, px(o, 44), 64, 'seal', who, o.broken ? ' data-broken="1"' : '') +
    sealBody(d, has(WAXES, who) ? who : 'plain', turnOf(who), !!o.broken) + '</svg>';
}

// ---------- canvas ----------

// The charge in one flat tone, light enough to read on the dark table. Callers usually pass their own colour.
const CHARGE_COLOR = '#ece5d8';
const paths = new Map();
function pathOf(d) {
  let p = paths.get(d);
  if (!p) paths.set(d, p = new Path2D(d));
  return p;
}

// Runs paint with the context moved so that a box x box drawing is centred on (x, y).
function placed(ctx, x, y, size, box, o, paint) {
  if (!ctx || !(size > 0)) return;
  const k = size / box;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(o.mirror ? -k : k, k);
  ctx.translate(-box / 2, -box / 2);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  paint();
  ctx.restore();
}

export function drawCharge(ctx, owner, x, y, size, opts) {
  const o = opts || {}, who = str(owner);
  placed(ctx, x, y, size, 64, o, () => {
    ctx.fillStyle = o.color || CHARGE_COLOR;
    ctx.fill(pathOf(chargePath(chargeKey(who, o.charge))), 'evenodd');
  });
}

export function drawMedallion(ctx, owner, x, y, size, opts) {
  const o = opts || {}, who = str(owner), key = chargeKey(who, o.charge), dress = dressOf(who, key);
  placed(ctx, x, y, size, 64, o, () => paintMedallion(ctx, pathOf(chargePath(key)), dress, dress[0] !== 'lead'));
}

export function drawToken(ctx, name, x, y, size, opts) {
  const o = opts || {}, n = str(name);
  placed(ctx, x, y, size, 24, o, () => {
    ctx.fillStyle = o.color || CHARGE_COLOR;
    ctx.fill(pathOf(has(TOKENS, n) ? TOKENS[n] : DIAMOND), 'evenodd');
  });
}
