// The men: every kind of company drawn once in each pose into a small sheet, then stamped by the hundred.
// The light is the game's own two lights: the moon from the upper left, the fires from the lower right. Yours have
// pale helms and are mostly seen from behind; theirs have dark helms and face you. No colour is needed to tell them.
import { sheet, mix, shade, css, dice } from './paint.js';

// Columns of a sheet (poses) and its rows: back 0..2, front 0..2 (three men of each, so no rank is a row of twins)
export const POSE = { stand: 0, stepA: 1, stepB: 2, brace: 3, raise: 4, strike: 5, topple: 6, fallen: 7 };
const POSES = 8, KINDS = 3;

const MOON = [150, 176, 214], FIRE = [255, 150, 72], DARK = [9, 11, 15], STEEL = [150, 160, 172], WOOD = [104, 82, 58], BONE = [226, 217, 200];

// body: how the torso is built; w: shoulder width; h: how tall
const GEAR = {
  spears: { arm: 'spear', shield: 'round', torso: 'cloth', w: 3.1 },
  menatarms: { arm: 'sword', shield: 'heater', torso: 'plate', w: 3.4 },
  archers: { arm: 'bow', torso: 'hood', w: 2.7 },
  rangers: { arm: 'bow', torso: 'hood', cloak: true, w: 2.8, dye: [58, 84, 52] },
  emberguard: { arm: 'spear', shield: 'heater', torso: 'plate', cloak: true, w: 3.4, ember: true },
  axemen: { arm: 'axe', torso: 'fur', w: 3.9 },
  sellswords: { arm: 'mace', shield: 'round', torso: 'cloth', w: 3.3, motley: true },
  drifters: { arm: 'none', torso: 'rag', w: 2.8, hollow: true },
  ashbound: { arm: 'sword', torso: 'plate', w: 3.4, hollow: true },
  hushed: { arm: 'none', torso: 'veil', w: 2.9, hollow: true, h: 1.45 },
  siege: { arm: 'none', torso: 'cloth', w: 3 },
  riders: { horse: true, arm: 'lance', torso: 'cloth', cloak: true, w: 2.9 },
  knights: { horse: true, arm: 'lance', torso: 'plate', w: 3.2, barded: true, pennon: true, shield: 'heater' },
};
export const isHorse = type => !!(GEAR[type] && GEAR[type].horse);

const line = (g, x1, y1, x2, y2, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const shape = (g, pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
// a form turned in the two lights: cold on its left edge, its own colour, warm on its right
function lit(g, x, w, c, k) {
  const f = g.createLinearGradient(x - w, 0, x + w, 0), s = k === undefined ? 1 : k;
  f.addColorStop(0, css(mix(c, MOON, 0.38 * s)));
  f.addColorStop(0.3, css(shade(c, 0.78)));
  f.addColorStop(0.62, css(shade(c, 0.5)));
  f.addColorStop(1, css(mix(shade(c, 0.85), FIRE, 0.42 * s)));
  return f;
}

function shieldAt(g, kind, x, y, r, c, face) {
  if (kind === 'round') {
    disc(g, x, y, r + 0.5, css(DARK));
    disc(g, x, y, r, lit(g, x, r, c));
    if (face) { g.strokeStyle = css(shade(c, 0.4)); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); }
    disc(g, x, y, r * 0.3, css(mix(STEEL, BONE, 0.3)));
  } else {
    const p = [x - r, y - r, x + r, y - r, x + r * 0.95, y + r * 0.35, x, y + r * 1.5, x - r * 0.95, y + r * 0.35];
    g.lineJoin = 'round'; g.lineWidth = 1; g.strokeStyle = css(DARK);
    shape(g, p, lit(g, x, r, c)); g.stroke();
    if (face) shape(g, [x - r * 0.25, y - r, x + r * 0.25, y - r, x + r * 0.25, y + r * 1.1, x, y + r * 1.4, x - r * 0.25, y + r * 1.1], css(mix(c, BONE, 0.45), 0.75));
  }
  g.strokeStyle = css(mix(c, MOON, 0.6), 0.75); g.lineWidth = 0.6;                       // the rim that catches the moon
  g.beginPath(); if (kind === 'round') g.arc(x, y, r, Math.PI * 0.95, Math.PI * 1.75); else { g.moveTo(x - r, y + r * 0.2); g.lineTo(x - r, y - r); g.lineTo(x + r, y - r); } g.stroke();
}

function weapon(g, gear, x, y, pose, face, c) {
  const up = face ? 1 : -1, kind = gear.arm;                                             // up: which way is forward
  g.lineCap = 'round';
  const glint = gear.ember ? css([255, 190, 110]) : css(mix(STEEL, BONE, 0.55));
  const pole = (x1, y1, x2, y2, w, tip) => {
    line(g, x1, y1, x2, y2, w + 0.8, css(DARK, 0.75)); line(g, x1, y1, x2, y2, w, css(mix(WOOD, MOON, 0.2)));
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    line(g, x2 - ux * 1.6, y2 - uy * 1.6, x2 + ux * tip, y2 + uy * tip, w + 0.5, glint);
    if (gear.ember) { g.globalCompositeOperation = 'lighter'; disc(g, x2, y2, 2.6, 'rgba(255,130,50,0.35)'); g.globalCompositeOperation = 'source-over'; }
  };
  if (kind === 'spear' || kind === 'lance') {
    const L = kind === 'lance' ? 15 : 13.5;
    if (pose === POSE.brace) pole(x, y + 1.5, x + 1.6, y + (face ? 6.5 : -11.5), 0.9, 2);
    else if (pose === POSE.strike) pole(x, y, x - 1, y + up * (face ? 8.5 : 11), 0.9, 2);
    else if (pose === POSE.raise) pole(x, y + 2, x + 2.4, y - 9.5, 0.9, 2);
    else pole(x + 0.4, y + 6, x + 0.9, y - L, 0.9, 1.8);
    if (gear.pennon && pose !== POSE.strike && pose !== POSE.brace) shape(g, [x + 0.9, y - L + 0.4, x + 6.2, y - L + 1.9, x + 0.9, y - L + 3.6], css(c));
  } else if (kind === 'sword' || kind === 'mace') {
    const a = pose === POSE.raise ? -1.9 : pose === POSE.strike ? (face ? 1.0 : -0.75) : pose === POSE.brace ? -1.2 : face ? 0.9 : -0.9, l = kind === 'mace' ? 5 : 6.5;
    const ex = x + Math.cos(a) * l * 0.75, ey = y + Math.sin(a) * l;
    line(g, x, y, ex, ey, 2, css(DARK, 0.8)); line(g, x, y, ex, ey, kind === 'mace' ? 0.9 : 1.1, kind === 'mace' ? css(WOOD) : glint);
    if (kind === 'mace') disc(g, ex, ey, 1.4, css(STEEL));
  } else if (kind === 'axe') {
    const a = pose === POSE.raise ? -2.0 : pose === POSE.strike ? (face ? 1.1 : -0.7) : -1.25, ex = x + Math.cos(a) * 6, ey = y + Math.sin(a) * 9;
    line(g, x, y + 1, ex, ey, 1.9, css(DARK, 0.8)); line(g, x, y + 1, ex, ey, 1, css(WOOD));
    g.fillStyle = glint; g.beginPath(); g.arc(ex, ey, 2.5, a - 0.4, a + 2.2); g.fill();
  } else if (kind === 'bow') {
    const drawn = pose === POSE.raise || pose === POSE.brace, bx = x + 0.6, by = y - (drawn ? 2.5 : 0);
    g.strokeStyle = css(mix(WOOD, FIRE, 0.25)); g.lineWidth = 1;
    g.beginPath(); g.arc(bx - 1.5, by, 5, -1.15, 1.15); g.stroke();
    g.strokeStyle = css(BONE, 0.55); g.lineWidth = 0.4; g.beginPath(); g.moveTo(bx + 0.5, by - 4.5); g.lineTo(drawn ? bx - 3.4 : bx + 0.4, by); g.lineTo(bx + 0.5, by + 4.5); g.stroke();
    if (drawn) line(g, bx - 3.4, by, bx + 3.6, by - 1.4, 0.6, css(BONE, 0.9));
  }
}

// One man on his feet at (0, 0). face: true when he looks toward the player.
function figure(g, gear, c, pose, face, r, mine, onHorse) {
  const w = gear.w, up = face ? 1 : -1, dye = gear.dye ? mix(gear.dye, c, 0.35) : gear.motley ? mix([[122, 74, 58], [84, 88, 74], [110, 98, 76]][Math.floor(r() * 3)], c, 0.35) : c;
  const H = gear.h || 1, crouch = pose === POSE.brace ? 1.3 : 0, fwd = pose === POSE.strike ? 1.8 : pose === POSE.raise ? -0.6 : 0;
  const step = pose === POSE.stepA ? 1 : pose === POSE.stepB ? -1 : 0, sway = (r() - 0.5) * 0.7;
  const hip = -5.2 * H + crouch * 0.6, sh = -11.4 * H + crouch, hx = sway * 0.6 + step * 0.35, sy = fwd * up * (face ? 0.55 : 0.8);
  g.lineCap = 'round';
  if (!onHorse && gear.torso !== 'veil') {
    const spread = pose === POSE.brace ? 2.7 : 1.5, boot = css(shade(gear.hollow ? [120, 118, 112] : [66, 58, 50], 0.75));
    line(g, -1.1, hip, -spread, step > 0 ? -1.7 : 0, 1.8, boot); line(g, 1.1, hip, spread, step < 0 ? -1.7 : 0, 1.8, boot);
  }
  if (gear.shield && !face) shieldAt(g, gear.shield, -w - 0.5 + hx, sh + 3.6 + sy - (pose === POSE.brace ? 1 : 0), gear.shield === 'round' ? 3.1 : 2.6, c, false);
  if (!face && pose !== POSE.stand) weapon(g, gear, w + 0.4 + hx, sh + 3.4 + sy, pose, face, c);
  // torso
  const cloth = gear.torso === 'plate' ? mix(STEEL, gear.hollow ? [120, 116, 108] : c, gear.hollow ? 0.55 : 0.25) : gear.torso === 'fur' ? mix([116, 92, 68], c, 0.3) : gear.torso === 'veil' ? [70, 70, 74] : dye;
  const hem = gear.torso === 'veil' ? 0 : onHorse ? hip + 0.4 : hip + 1.6, flare = gear.torso === 'veil' ? 1.35 : 1.08;
  g.lineJoin = 'round'; g.lineWidth = 1.1; g.strokeStyle = css(DARK, gear.torso === 'veil' ? 0 : 0.85);
  shape(g, [hx - w * 0.72, sh + sy - 0.6, hx + w * 0.72, sh + sy - 0.6, hx + w, sh + sy + 1.2, w * flare, hem, -w * flare, hem, hx - w, sh + sy + 1.2], lit(g, 0, w * 1.1, cloth)); g.stroke();
  shape(g, [hx - w * 0.72, sh + sy - 0.6, hx + w * 0.72, sh + sy - 0.6, hx + w, sh + sy + 1.2, w * flare, hem, -w * flare, hem, hx - w, sh + sy + 1.2], lit(g, 0, w * 1.1, cloth));
  if (gear.torso === 'plate' && !gear.hollow) shape(g, [-w * 0.55, sh + sy + 2, w * 0.55, sh + sy + 2, w * 0.75, hem, -w * 0.75, hem], lit(g, 0, w * 0.8, dye));   // the tabard
  if (gear.torso === 'rag' || gear.torso === 'veil') for (let i = 0; i < 3; i++) line(g, (i - 1) * 1.6, sh + 4, (i - 1) * 2.1 + r() - 0.5, hem + (gear.torso === 'veil' ? 0 : 1), 0.6, css(DARK, 0.5));
  if (gear.cloak && !face) shape(g, [hx - w * 0.8, sh + sy, hx + w * 0.8, sh + sy, w * 1.25 + step * 0.5, hem + 1.8, -w * 1.15 + step * 0.5, hem + 1.8], lit(g, 0, w * 1.3, gear.ember ? [168, 58, 30] : dye));
  if (gear.torso === 'fur') { disc(g, hx - w * 0.75, sh + sy + 0.4, 1.7, css(mix([150, 128, 100], MOON, 0.3))); disc(g, hx + w * 0.75, sh + sy + 0.4, 1.7, css([128, 96, 66])); }
  // the head: pale helms are yours, dark ones are theirs, the Hollowed carry none to speak of
  const hy = sh - 2.3 + sy * 1.3, hr = 2.15;
  if (gear.torso === 'veil') { disc(g, hx, hy + 0.4, 2.3, lit(g, hx, 2.3, [82, 82, 88])); g.strokeStyle = css([181, 176, 166], 0.6); g.lineWidth = 0.6; g.beginPath(); g.arc(hx, hy + 0.4, 2.3, 2.8, 5.6); g.stroke(); } else if (gear.hollow) {
    disc(g, hx + 0.6, hy + 1, 1.8, css([64, 62, 60])); g.strokeStyle = css([181, 176, 166], 0.55); g.lineWidth = 0.5; g.beginPath(); g.arc(hx + 0.6, hy + 1, 1.8, 3, 5.4); g.stroke();
  } else {
    disc(g, hx, hy, hr + 0.5, css(DARK));
    const hood = gear.torso === 'hood', base = mine ? (hood ? mix(BONE, dye, 0.3) : BONE) : hood ? shade(dye, 0.4) : [38, 41, 48];
    disc(g, hx, hy, hr, lit(g, hx, hr, base, mine ? 0.5 : 1));
    if (mine) disc(g, hx - 0.6, hy - 0.7, 1.05, css([250, 244, 230], 0.8));
    else { disc(g, hx - 0.7, hy - 0.8, 0.6, css(MOON, 0.8)); if (face) line(g, hx - 1.1, hy + 0.5, hx + 1.1, hy + 0.5, 0.7, css([196, 150, 118])); }
    if (gear.torso === 'plate') line(g, hx, hy - hr, hx, hy - hr - 1.5, 0.9, css(c));                      // a crest in the owner's colour
  }
  if (gear.shield && face) shieldAt(g, gear.shield, -1.2 + hx, sh + 3.8 + sy + (pose === POSE.brace ? 0.6 : 0), gear.shield === 'round' ? 3.5 : 3, c, true);
  if (face || pose === POSE.stand) weapon(g, gear, w + 0.4 + hx, sh + 3.4 + sy, pose, face, c);
}

// A horse and rider at three quarters: going up the field to the right, or coming down it to the left. A horse seen
// squarely from behind is a post with a rider on it; the turned head and the reach of the legs are what the eye knows.
function rider(g, gear, c, pose, face, r, mine) {
  const run = pose === POSE.stepA ? 1 : pose === POSE.stepB ? -1 : 0, rear = pose === POSE.raise ? 1 : 0;
  const coat = [[96, 68, 46], [66, 52, 46], [128, 100, 72]][Math.floor(r() * 3)], bob = run ? -1.2 : 0, hide = k => css(shade(coat, k));
  const dir = face ? -1 : 1, slope = face ? 1.5 : -1.7;             // fore legs stand further up the field, or further down it
  g.save(); g.scale(dir, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  const leg = (x, y, reach, lift, k, w) => { for (const [ww, col] of [[w + 1, css(DARK)], [w, hide(k)]]) { g.strokeStyle = col; g.lineWidth = ww; g.beginPath(); g.moveTo(x, y); g.lineTo(x + reach * 0.35 + 0.5, y * 0.5 + lift * 0.4); g.lineTo(x + reach, lift); g.stroke(); } };
  const hy = -8.6 + bob, fy = hy + slope - rear * 4;                 // the hips and the shoulders
  leg(-3.6, hy, run > 0 ? 2.6 : run < 0 ? -3.4 : 0.6, run > 0 ? -1.2 : 0, 0.5, 1.5);
  leg(4.4, fy, rear ? 3.4 : run > 0 ? -2.4 : run < 0 ? 4.4 : 0.6, rear ? -6 : (run < 0 ? -2.6 : 0) + slope, 0.5, 1.5);
  leg(-4.6, hy, run > 0 ? -3.6 : run < 0 ? 2.2 : -0.3, run < 0 ? -1.4 : 0.6, 0.85, 1.8);
  leg(3.4, fy, rear ? 4 : run > 0 ? 4.6 : run < 0 ? -2.2 : -0.2, rear ? -4 : (run > 0 ? -2.4 : 0.6) + slope, 0.85, 1.8);
  g.strokeStyle = hide(0.35); g.lineWidth = 1.7; g.beginPath(); g.moveTo(-6, hy - 1); g.quadraticCurveTo(-9, hy + (run ? -1.5 : 1), -8.8 - (run ? 1.6 : 0), hy + (run ? 0.5 : 5)); g.stroke();
  const body = (grow, fill) => { g.fillStyle = fill; g.beginPath(); g.ellipse(-0.4, (hy + fy) / 2 - 0.4, 6.4 + grow, 3.7 + grow, Math.atan2(fy - hy, 8), 0, 7); g.fill(); };
  body(0.6, css(DARK)); body(0, lit(g, 0, 6.4, coat));
  const nx = 7.8, ny = fy - 5.6 + (run ? 1.2 : 0) + (face ? 0.8 : 0);          // neck, then the head
  for (const [w, col] of [[4.4, css(DARK)], [3.4, gear.barded ? css(shade(c, 0.62)) : hide(0.95)]]) line(g, 4, fy - 0.8, nx, ny, w, col);
  for (const [w, col] of [[3.3, css(DARK)], [2.4, gear.barded ? css(mix(STEEL, coat, 0.15)) : hide(1.2)]]) line(g, nx, ny, nx + 3.2, ny + 2.1, w, col);
  line(g, 4.4, fy - 3.4, nx - 0.8, ny - 1, 1.1, hide(0.3)); line(g, nx - 0.4, ny - 1, nx - 0.7, ny - 2.7, 0.9, hide(1));
  if (gear.barded) {
    shape(g, [-6.6, hy - 2.4, 5, fy - 3.2, 6.4, fy + 3.4, 3, fy + 4.6, 0, hy + 3.4, -3, hy + 5, -7, hy + 4.4], lit(g, 0, 7, shade(c, 0.86)));
    g.strokeStyle = css(mix(c, BONE, 0.5), 0.65); g.lineWidth = 0.7; g.beginPath(); g.moveTo(-7, hy + 4.4); g.lineTo(-3, hy + 5); g.lineTo(0, hy + 3.4); g.lineTo(3, fy + 4.6); g.lineTo(6.4, fy + 3.4); g.stroke();
  }
  g.restore();
  g.save();
  g.translate(-0.6 * dir, (hy + fy) / 2 + 2.6);
  figure(g, gear, c, pose === POSE.topple ? POSE.raise : pose, face, r, mine, true);
  shape(g, [-0.6, -5.4, 2.6 * dir, -4.4, 2.2 * dir, -0.6, 0.8 * dir, -0.6], css(shade(gear.torso === 'plate' ? STEEL : [70, 58, 48], 0.6)));   // his near leg
  g.restore();
}

function engine(g, c, thrown) {                      // a mangonel, seen as its crew would
  const wood = mix(WOOD, [60, 48, 36], 0.3);
  for (const x of [-7.5, 7.5]) { disc(g, x, -2.6, 3.4, css(DARK)); disc(g, x, -2.6, 2.7, lit(g, x, 2.7, wood)); disc(g, x, -2.6, 0.9, css(STEEL)); }
  shape(g, [-8.5, -7, 8.5, -7, 9.5, -2, -9.5, -2], lit(g, 0, 9.5, wood));
  line(g, -6, -6, -3, -15, 2.2, css(shade(wood, 1.15))); line(g, 6, -6, 3, -15, 2.2, css(shade(wood, 0.9))); line(g, -3.4, -15, 3.4, -15, 2, css(shade(wood, 1.3)));
  const a = thrown ? -1.45 : 0.42, ex = Math.cos(a) * 12.5 * (thrown ? 0.3 : 0.85), ey = -7 + Math.sin(a) * 14;
  line(g, 0, -7, ex, ey, 2, css(shade(wood, 1.4))); disc(g, ex, ey, 2.4, css(shade(wood, 0.8))); if (!thrown) disc(g, ex, ey - 1, 1.8, css([150, 146, 140]));
  shape(g, [-8.5, -7.2, -4, -7.2, -4.6, -3, -8.9, -3], css(c, 0.8));
}

// ---------------------------------------------------------------------------------------------
// The sheet of one kind of company for one owner. k: how many real pixels to a drawn one.
const cell = type => (GEAR[type] && GEAR[type].horse ? [40, 46, 19, 39] : type === 'engine' ? [32, 32, 16, 27] : [26, 34, 12, 28]);
export function bakeMen(type, colour, mine, k) {
  const [w, h, ox, oy] = cell(type), S = sheet(w * POSES, h * KINDS * 2, k), g = S.g, gear = GEAR[type] || GEAR.spears;
  const c = shade(colour, mine ? 0.88 : 0.95);
  for (let f = 0; f < 2; f++) for (let v = 0; v < KINDS; v++) for (let p = 0; p < POSES; p++) {
    const r = dice(91 + v * 77 + type.length * 5), face = f === 1;
    g.save();
    g.beginPath(); g.rect(p * w, (f * KINDS + v) * h, w, h); g.clip();
    g.translate(p * w + ox, (f * KINDS + v) * h + oy);
    if (p < POSE.topple) {                                     // the shadow, thrown by the moon toward the lower right
      g.save(); g.transform(1, 0.12, 0, 1, 0, 0);
      g.fillStyle = 'rgba(3,4,7,0.55)'; g.beginPath(); g.ellipse(gear.horse ? 4.5 : 3.2, 0.3, gear.horse ? 9 : 6, gear.horse ? 3 : 2, 0, 0, 7); g.fill(); g.restore();
    }
    if (type === 'engine') { if (p >= POSE.topple) g.globalAlpha = 0.55; engine(g, c, p === POSE.strike); g.restore(); continue; }
    const draw = (col, pose) => (gear.horse ? rider : figure)(g, gear, col, pose, face, r, mine);
    if (p === POSE.topple) { g.rotate(0.75 * (v === 1 ? -1 : 1)); draw(c, POSE.raise); } else if (p === POSE.fallen) {
      g.translate(v === 1 ? 6 : -6, -1); g.scale(1, 0.62); g.rotate(1.5 * (v === 1 ? -1 : 1));
      draw(mix(shade(c, 0.5), [48, 44, 38], 0.4), POSE.raise);
      g.globalCompositeOperation = 'source-atop'; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = 'rgba(14,14,15,0.3)'; g.fillRect(p * w, (f * KINDS + v) * h, w, h);
    } else draw(c, p);
    g.restore();
  }
  return { c: S.c, w, h, ox, oy, k, kinds: KINDS };
}

// ---------------------------------------------------------------------------------------------
// Flags: six frames of cloth in the wind. paint(g, x, y, size) puts the mark on it.
export const WAVES = 6;
export function bakeFlag(colour, w, h, k, paint, gold) {
  const pad = 3, S = sheet((w + pad * 2) * WAVES, h + pad * 2, k), g = S.g;
  const flat = sheet(w, h, k), f = flat.g;
  const cg = f.createLinearGradient(0, 0, 0, h);
  cg.addColorStop(0, css(mix(shade(colour, 0.95), MOON, 0.12))); cg.addColorStop(1, css(shade(colour, 0.6)));
  f.fillStyle = cg; f.fillRect(0, 0, w, h);
  if (gold) { f.strokeStyle = '#e0bf73'; f.lineWidth = 1.2; f.strokeRect(0.6, 0.6, w - 1.2, h - 1.2); }
  paint(f, w / 2 - 0.4, h / 2, h * 0.86);
  for (let n = 0; n < WAVES; n++) {
    for (let x = 0; x < w; x += 1 / k) {
      const a = x / w * 5 - n / WAVES * Math.PI * 2, dy = Math.sin(a) * 1.5 * Math.min(1, x / w * 1.8), light = Math.cos(a) * 0.24;
      const tail = x > w * 0.72 ? (x / w - 0.72) * h * 0.5 : 0;
      const X = n * (w + pad * 2) + pad + x;
      g.fillStyle = 'rgba(4,5,8,0.9)'; g.fillRect(X, pad + dy - 0.7, 1.5 / k, h + 1.4 - tail);
      g.drawImage(flat.c, x * k, 0, 1, (h - tail) * k, X, pad + dy, 1.5 / k, h - tail);
      g.fillStyle = light > 0 ? 'rgba(255,240,214,' + light.toFixed(3) + ')' : 'rgba(0,0,0,' + (-light * 1.6).toFixed(3) + ')';
      g.fillRect(X, pad + dy, 1.5 / k, h - tail);
    }
  }
  return { c: S.c, w: w + pad * 2, h: h + pad * 2, pad, k };
}

// The drake: a dark shape with a lit edge; body and one wing apart, so the wings can beat by being squeezed.
export function bakeDrake(k) {
  const body = sheet(44, 130, k), wing = sheet(96, 92, k), skin = [34, 26, 30];
  let g = body.g;
  g.translate(22, 0); g.lineJoin = 'round';
  const trunk = () => { g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(5, 6, 4, 14, 2.5, 20); g.bezierCurveTo(4, 30, 11, 36, 10, 50); g.bezierCurveTo(9, 66, 4, 74, 3, 90); g.bezierCurveTo(2, 104, 5, 116, 0, 129); g.bezierCurveTo(-3, 116, -2, 104, -3, 90); g.bezierCurveTo(-4, 74, -9, 66, -10, 50); g.bezierCurveTo(-11, 36, -4, 30, -2.5, 20); g.bezierCurveTo(-4, 14, -5, 6, 0, 2); g.closePath(); };
  trunk(); g.fillStyle = lit(g, 0, 11, skin); g.fill(); g.strokeStyle = 'rgba(160,184,220,0.35)'; g.lineWidth = 0.8; g.stroke();
  for (let y = 22; y < 110; y += 6) line(g, 0, y, 0, y + 3, 1.4, 'rgba(8,8,12,0.9)');
  line(g, -3, 8, -7, 14, 1.4, css([90, 80, 84])); line(g, 3, 8, 7, 14, 1.4, css([90, 80, 84]));
  disc(g, -1.7, 7, 0.9, '#ffb060'); disc(g, 1.7, 7, 0.9, '#ffb060');
  g = wing.g;                                                  // the right wing: its root at (0, 40)
  const web = [[0, 34], [30, 8], [62, 2], [94, 14], [82, 30], [78, 50], [62, 46], [52, 68], [38, 56], [24, 74], [14, 56], [0, 60]];
  g.beginPath(); g.moveTo(0, 34); for (let i = 1; i < web.length; i++) { const [x, y] = web[i], p = web[i - 1]; g.quadraticCurveTo((p[0] + x) / 2 + (i > 3 ? -2 : 0), (p[1] + y) / 2 - (i > 3 ? 7 : 3), x, y); } g.closePath();
  const m = g.createLinearGradient(0, 0, 70, 80); m.addColorStop(0, css([66, 54, 62])); m.addColorStop(0.5, css([40, 28, 32])); m.addColorStop(1, css([96, 44, 28]));
  g.fillStyle = m; g.fill();
  for (const [x, y] of [[94, 14], [78, 50], [52, 68], [24, 74]]) line(g, 32, 9, x, y, 1.3, 'rgba(12,10,14,0.8)');
  g.strokeStyle = 'rgba(170,190,224,0.55)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 34); g.quadraticCurveTo(16, 16, 30, 8); g.quadraticCurveTo(48, 0, 62, 2); g.quadraticCurveTo(80, 4, 94, 14); g.stroke();
  return { body, wing };
}
