// The men. They are photographs of small figures: tools/art/men/ builds every kind of soldier as a shape in space, stands him
// in each pose and takes his picture from where the player stands. The pictures carry no light and no colours of a house;
// both are laid on here, once, for the house and the hour of a battle, a man at a time so that nothing waits for it.
// Until a picture has come (or if it never does) the figures below are drawn by hand instead, as they were at first.
// A man is 27 units tall. Yours are seen from behind; theirs face you. A house is seen in the cloth, the shield and the plume.
import { sheet, mix, shade, css, dice } from './paint.js';

// Columns of a sheet (poses) and its rows: back 0..2, front 0..2 (three men of each, so no rank is a row of twins). Men who
// run take the steps of the other view: they have turned round, so flight needs no pictures of its own.
export const POSE = { stand: 0, stepA: 1, stepB: 2, brace: 3, raise: 4, strike: 5, shaken: 6, fleeA: 1, fleeB: 2, topple: 7, fallen: 8 };
const POSES = 9, KINDS = 3;
const HAND = { stand: 0, stepA: 1, stepB: 2, brace: 3, raise: 4, strike: 5, shaken: 6, fleeA: 7, fleeB: 8, topple: 9, fallen: 10 }, COLUMN = [0, 1, 2, 3, 4, 5, 6, 9, 10];   // for the figures drawn by hand
const MOON = [150, 176, 214], DARK = [9, 11, 15], STEEL = [156, 166, 180], IRON = [70, 76, 88], WOOD = [128, 98, 66], BONE = [232, 222, 202], SKIN = [[206, 158, 122], [178, 128, 96], [222, 176, 142]], HAIR = [[58, 42, 32], [104, 74, 46], [92, 88, 84]];

// body: how the torso is built; w: half the width of the shoulders; helm: what is on the head
const GEAR = {
  spears: { arm: 'spear', shield: 'round', torso: 'cloth', helm: 'kettle', w: 4.6 },
  menatarms: { arm: 'sword', shield: 'heater', torso: 'plate', helm: 'great', w: 5 },
  archers: { arm: 'bow', torso: 'cloth', helm: 'hood', quiver: true, w: 4.1 },
  rangers: { arm: 'bow', torso: 'cloth', helm: 'hood', cloak: true, w: 4.2, dye: [76, 104, 62] },
  emberguard: { arm: 'spear', shield: 'heater', torso: 'plate', helm: 'plume', cloak: true, w: 5, ember: true },
  axemen: { arm: 'axe', torso: 'fur', helm: 'bare', w: 5.7 },
  sellswords: { arm: 'mace', shield: 'round', torso: 'cloth', helm: 'hat', w: 4.8, motley: true },
  drifters: { arm: 'none', torso: 'rag', helm: 'lost', w: 4.1, hollow: true },
  ashbound: { arm: 'sword', torso: 'plate', helm: 'open', w: 5, hollow: true },
  hushed: { arm: 'none', torso: 'veil', helm: 'veil', w: 4.4, hollow: true, h: 1.36 },
  siege: { arm: 'none', torso: 'cloth', helm: 'cap', w: 4.4 },
  riders: { horse: true, arm: 'lance', torso: 'cloth', helm: 'kettle', cloak: true, w: 4.3 },
  knights: { horse: true, arm: 'lance', torso: 'plate', helm: 'plume', w: 4.6, barded: true, pennon: true, shield: 'heater' },
};
export const isHorse = type => !!(GEAR[type] && GEAR[type].horse);

const line = (g, x1, y1, x2, y2, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
const bend = (g, p, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const oval = (g, x, y, a, b, c, t) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t || 0, 0, 7); g.fill(); };
const shape = (g, pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
const K = (c, k, a) => css(shade(c, k), a);

function shieldAt(g, kind, x, y, r, c, face) {
  const rim = css(mix(c, BONE, 0.45));
  if (kind === 'round') {
    disc(g, x, y, r, face ? K(c, 1.02) : css(mix(WOOD, DARK, 0.35)));
    if (face) {
      g.fillStyle = K(c, 0.62); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, 0, Math.PI / 2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, Math.PI, Math.PI * 1.5); g.closePath(); g.fill();
      disc(g, x, y, r * 0.32, css(STEEL)); disc(g, x - 0.4, y - 0.5, r * 0.14, css([240, 244, 250]));
    }
    g.strokeStyle = face ? rim : K(c, 0.95); g.lineWidth = face ? 0.8 : 1.3; g.beginPath(); g.arc(x, y, r - 0.4, 0, 7); g.stroke();
  } else {
    const p = [x - r, y - r, x + r, y - r, x + r * 0.96, y + r * 0.4, x, y + r * 1.55, x - r * 0.96, y + r * 0.4];
    shape(g, p, face ? K(c, 1.02) : css(mix(WOOD, DARK, 0.35)));
    if (face) { shape(g, [x - r, y - r * 0.15, x, y + r * 0.62, x + r, y - r * 0.15, x + r, y + r * 0.32, x, y + r * 1.1, x - r, y + r * 0.32], css(mix(c, BONE, 0.62))); }
    g.strokeStyle = face ? rim : K(c, 0.95); g.lineWidth = face ? 0.7 : 1.2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.stroke();
  }
}
// What he holds. (x, y): the hand. m: 1 when the weapon is at the right of the picture, -1 at the left. face: he comes toward you.
function weapon(g, gear, x, y, pose, face, c, m) {
  const kind = gear.arm, glint = gear.ember ? css([255, 206, 130]) : css(mix(STEEL, [255, 255, 255], 0.45)), wood = css(mix(WOOD, gear.ember ? DARK : BONE, 0.12));
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'spear' || kind === 'lance') {
    const long = kind === 'lance' ? 1.1 : 1;
    let a = [x + 0.3 * m, y + 13, x + 0.6 * m, y - 20 * long];
    if (pose === HAND.brace) a = face ? [x + 1.5 * m, y - 9, x - 1.2 * m, y + 13] : [x - 2.4 * m, y + 8, x + 2.6 * m, y - 18];
    else if (pose === HAND.strike) a = face ? [x + 1 * m, y - 8, x - 0.4 * m, y + 15] : [x - 1.4 * m, y + 5, x + 0.8 * m, y - 22];
    else if (pose === HAND.raise) a = [x - 4 * m, y + 9, x + 5 * m, y - 17];
    line(g, a[0], a[1], a[2], a[3], 1.3, wood);
    const d = Math.hypot(a[2] - a[0], a[3] - a[1]), ux = (a[2] - a[0]) / d, uy = (a[3] - a[1]) / d, X = a[2], Y = a[3];
    shape(g, [X + ux * 5, Y + uy * 5, X - uy * 1.5, Y + ux * 1.5, X - ux * 1.4, Y - uy * 1.4, X + uy * 1.5, Y - ux * 1.5], glint);
    if (gear.pennon && pose !== HAND.strike && pose !== HAND.brace) shape(g, [X, Y + 1, X + 8.5 * m, Y + 3.4, X + 0.3 * m, Y + 6.4], K(c, 1.12));
  } else if (kind === 'sword' || kind === 'mace') {
    const l = kind === 'mace' ? 9 : 12, a = pose === HAND.raise ? -2.05 : pose === HAND.strike ? (face ? 1.05 : -0.95) : pose === HAND.brace ? (face ? -0.9 : -1.3) : face ? 1.15 : -1.2;
    const ex = x + Math.cos(a) * l * m, ey = y + Math.sin(a) * l;
    if (kind === 'mace') { line(g, x, y, ex, ey, 1.4, wood); disc(g, ex, ey, 2.3, css(mix(STEEL, DARK, 0.2))); disc(g, ex - 0.6, ey - 0.7, 0.9, css([236, 240, 248])); } else {
      line(g, x, y, ex, ey, 1.7, glint); const px = -Math.sin(a) * 2.2, py = Math.cos(a) * 2.2, qx = x + Math.cos(a) * 1.6 * m, qy = y + Math.sin(a) * 1.6; line(g, qx - px * m, qy - py, qx + px * m, qy + py, 1.1, css([176, 142, 82]));
    }
  } else if (kind === 'axe') {
    const a = pose === HAND.raise ? -1.95 : pose === HAND.strike ? (face ? 1.0 : -0.6) : pose === HAND.brace ? -1.0 : -1.35, sx = x - Math.cos(a) * 6 * m, sy = y - Math.sin(a) * 6, ex = x + Math.cos(a) * 14 * m, ey = y + Math.sin(a) * 14;
    line(g, sx, sy, ex, ey, 1.5, wood);
    const ux = Math.cos(a) * m, uy = Math.sin(a), nx = -uy * m, ny = ux * m;            // the blade stands across the haft
    g.fillStyle = glint; g.beginPath(); g.moveTo(ex - ux * 4, ey - uy * 4); g.quadraticCurveTo(ex + nx * 6 - ux * 5.5, ey + ny * 6 - uy * 5.5, ex + nx * 6.4 - ux * 6, ey + ny * 6.4 - uy * 6); g.quadraticCurveTo(ex + nx * 8.2 - ux, ey + ny * 8.2 - uy, ex + nx * 6 + ux * 3.4, ey + ny * 6 + uy * 3.4); g.quadraticCurveTo(ex + nx * 3.4 + ux * 0.6, ey + ny * 3.4 + uy * 0.6, ex, ey); g.fill();
  } else if (kind === 'bow') {
    const drawn = pose === HAND.raise || pose === HAND.brace, bx = x + (drawn ? 1.6 : 0.4) * m, by = y - (drawn ? 3.4 : 0), r = 9.6;
    const from = m > 0 ? -1.12 : Math.PI - 1.12, to = m > 0 ? 1.12 : Math.PI + 1.12, cx = bx - 5.8 * m, tx = cx + Math.cos(1.12) * r * m, ty = Math.sin(1.12) * r;
    g.strokeStyle = css(mix(WOOD, BONE, 0.25)); g.lineWidth = 1.6; g.beginPath(); g.arc(cx, by, r, from, to); g.stroke();
    bend(g, [tx, by - ty, drawn ? bx - 7.4 * m : tx, by, tx, by + ty], 0.55, css(BONE, 0.85));
    if (drawn) { line(g, bx - 7.4 * m, by, bx + 6 * m, by - (face ? -1 : 1.6), 0.9, css(BONE)); disc(g, bx + 6 * m, by - (face ? -1 : 1.6), 0.9, glint); }
  }
}

function head(g, gear, x, y, face, mine, c, dye, v, r) {
  const skin = gear.hollow ? [158, 158, 156] : SKIN[v], hair = gear.hollow ? [120, 120, 122] : HAIR[(v + 1) % 3], iron = mine ? [206, 204, 198] : IRON, R = 2.95;
  if (gear.helm === 'veil') { oval(g, x, y + 0.6, 3.1, 3.7, css([104, 106, 114])); if (face) oval(g, x, y + 1.1, 1.8, 2.5, css([44, 46, 54])); return; }
  if (face) { oval(g, x, y + 0.7, 2.35, 2.75, css(skin)); if (!gear.hollow) { line(g, x - 1.2, y + 0.6, x - 0.7, y + 0.6, 0.8, css(DARK, 0.85)); line(g, x + 0.7, y + 0.6, x + 1.2, y + 0.6, 0.8, css(DARK, 0.85)); } else { disc(g, x - 0.95, y + 0.6, 0.7, css(DARK, 0.75)); disc(g, x + 0.95, y + 0.6, 0.7, css(DARK, 0.75)); } } else oval(g, x, y + 0.6, 2.4, 2.8, css(hair));
  switch (gear.helm) {
    case 'kettle': g.fillStyle = css(iron); g.beginPath(); g.arc(x, y, R, Math.PI, 0); g.fill(); oval(g, x, y + 0.1, 4.5, 1.25, css(shade(iron, 0.78))); oval(g, x - 0.9, y - 1.5, 1.2, 0.7, css([250, 248, 240], mine ? 0.8 : 0.35)); break;
    case 'great': shape(g, [x - 2.8, y - 2.2, x, y - 3.8, x + 2.8, y - 2.2, x + 2.6, y + 3.2, x - 2.6, y + 3.2], css(iron)); if (face) { line(g, x - 1.9, y + 0.2, x + 1.9, y + 0.2, 0.9, css(DARK)); line(g, x, y - 0.6, x, y + 2.8, 0.6, css(DARK, 0.6)); } g.lineWidth = 1.7; g.strokeStyle = K(c, 1.15); g.beginPath(); g.arc(x, y - 1.2, 3.5, -2.5, -0.65); g.stroke(); break;
    case 'plume': case 'open': g.fillStyle = css(gear.hollow ? [112, 116, 122] : iron); g.beginPath(); g.arc(x, y - 0.1, R + 0.1, Math.PI * 0.94, Math.PI * 0.06); g.lineTo(x + 2.4, y + 2.4); g.lineTo(x + 1.5, y + 0.4); g.lineTo(x - 1.5, y + 0.4); g.lineTo(x - 2.4, y + 2.4); g.fill(); if (gear.helm === 'plume') bend(g, [x, y - 3, x + 0.4, y - 6.2, x + 2.6, y - 7], 2, gear.ember ? css([255, 150, 70]) : K(c, 1.2)); break;
    case 'hood': { const h = shade(dye, mine ? 1.18 : 0.72); shape(g, [x - 3.4, y + 3.6, x - 3.1, y - 1.2, x - 0.6, y - 4, x + 1.4, y - 3.6, x + 3.2, y - 1, x + 3.4, y + 3.6], css(h)); if (face) { oval(g, x, y + 0.9, 2, 2.5, css(shade(h, 0.4))); oval(g, x, y + 1.2, 1.6, 2, css(shade(skin, 0.86))); } else if (mine) shape(g, [x - 1, y - 3.8, x + 1.2, y - 3.5, x + 1.6, y + 3, x - 1.2, y + 3], css(shade(h, 0.84))); break; }
    case 'hat': if (v === 1) { shape(g, [x - 2.4, y - 0.4, x - 1.6, y - 3.8, x + 1.8, y - 3.6, x + 2.4, y - 0.4], css([92, 66, 46])); oval(g, x, y - 0.2, 5.2, 1.4, css([110, 80, 56])); bend(g, [x + 1.6, y - 2.2, x + 4.6, y - 5.6], 1.2, css(BONE)); } else { g.fillStyle = css(mine ? [178, 172, 160] : [84, 84, 90]); g.beginPath(); g.arc(x, y, R, Math.PI, 0); g.fill(); line(g, x - 2.9, y, x + 2.9, y, 0.9, css([70, 60, 50])); } break;
    case 'cap': g.fillStyle = css(mine ? [212, 196, 166] : [92, 78, 66]); g.beginPath(); g.arc(x, y, 2.7, Math.PI, 0); g.fill(); break;
    default: g.fillStyle = css(hair); g.beginPath(); g.arc(x, y - 0.1, 2.75, Math.PI * 0.95, Math.PI * 0.05); g.fill(); if (gear.torso === 'fur') { if (face) { g.beginPath(); g.moveTo(x - 2.1, y + 1.4); g.lineTo(x, y + 5.4); g.lineTo(x + 2.1, y + 1.4); g.fill(); } else shape(g, [x - 1.4, y + 1.6, x + 1.4, y + 1.6, x + 0.7, y + 7, x - 0.4, y + 7.6], css(hair)); } else if (gear.hollow && v === 2) shape(g, [x - 2.9, y - 0.4, x + 2.9, y - 0.4, x + 3.2, y + (face ? 4 : 6), x + 2, y + (face ? 3.6 : 6.4), x + 1.9, y + 1, x - 1.9, y + 1, x - 2, y + (face ? 3.6 : 6.4), x - 3.2, y + (face ? 4 : 6)], css(hair)); break;
  }
}

// One man at (0, 0), his feet. face: he looks toward the player. onHorse: no legs, they are drawn with the horse.
function figure(g, gear, c, pose, face, v, mine, onHorse, plain) {
  const r = dice(37 + v * 71 + Math.round(gear.w * 40)), flee = pose === HAND.fleeA || pose === HAND.fleeB, shaken = pose === HAND.shaken, H = gear.h || 1, w = gear.w * (1 + (v - 1) * 0.04), tone = 1 + (v - 1) * 0.09;
  const dye = shade(gear.dye ? mix(gear.dye, c, 0.22) : gear.motley ? mix([[150, 84, 62], [96, 104, 84], [146, 124, 84]][v], c, 0.3) : gear.hollow ? mix(plain ? [[150, 146, 138], [124, 130, 140], [158, 140, 132]][v] : [138, 140, 144], c, 0.3) : c, tone);
  const step = pose === HAND.stepA || pose === HAND.fleeA ? 1 : pose === HAND.stepB || pose === HAND.fleeB ? -1 : 0, low = pose === HAND.brace ? 2 : shaken ? 1.3 : 0, m = face ? -1 : 1;    // m: the side of the picture his right hand is on
  const lean = flee ? 1.6 * step * 0.3 : 0, fwd = pose === HAND.strike ? (face ? 1.8 : -1.8) : pose === HAND.raise ? (face ? -0.8 : 0.8) : 0, hip = -11.4 * H + low, sh = -20.6 * H + low + fwd * 0.5 + (flee ? 1 : 0), hx = lean + (r() - 0.5) * 0.6 + m * (pose === HAND.strike ? 0.8 : 0), hy = sh - 3.4 + (shaken ? 1 : 0) + (gear.hollow && !shaken ? 0.5 : 0);
  const metal = gear.torso === 'plate', veil = gear.torso === 'veil', skirt = plain && gear.torso === 'rag' && v !== 0, coat = metal ? (gear.hollow ? [108, 112, 118] : mix(mine ? [150, 152, 156] : [92, 96, 108], c, 0.12)) : gear.torso === 'fur' ? mix([124, 96, 70], c, 0.16) : veil ? [92, 94, 104] : dye;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (!onHorse && !veil) {
    const spread = pose === HAND.brace ? 3.6 : pose === HAND.strike ? 3.2 : 2.1, hose = metal ? css(shade(coat, 0.62)) : gear.hollow ? css([104, 104, 106]) : css(mix([84, 70, 56], c, 0.12)), boot = css(gear.hollow ? [92, 90, 90] : [48, 38, 32]);
    for (const [s, k] of [[-1, step], [1, -step]]) { const lift = k > 0 ? 3.4 : 0, kx = s * spread * 0.9, fx = s * spread + (k > 0 ? -s * 0.4 : 0); bend(g, [s * 1.7, hip, kx, hip * 0.5 - lift * 0.3, fx, -1.6 - lift], 2.8, hose); line(g, fx, -1.2 - lift, fx + s * 0.5, -0.8 - lift + (face ? 0.7 : 0), 2.9, boot); }
  }
  const hem = veil ? 0.4 : skirt ? -2 : onHorse ? hip + 1 : metal ? hip + 3.4 : gear.torso === 'fur' ? hip + 2.6 : hip + 3;
  // the arm and the shield on the far side of the body
  const armC = metal ? css(shade(coat, 0.9)) : css(shade(coat, 0.8)), hand = css(gear.hollow ? [150, 150, 148] : metal ? [120, 124, 134] : SKIN[v]), sx = hx - m * w * 0.86, off = [sx - m * 1.4, sh + (gear.shield ? 7.4 : 8.8)];
  const right = { [HAND.raise]: [m * (w + 2.6), sh - 2.4], [HAND.strike]: [m * (w + 0.8), sh + (face ? 5 : 0.4)], [HAND.brace]: [m * (w + 0.9), sh + 4.4], [HAND.shaken]: [m * (w - 0.8), sh + 9.6] }[pose] || [m * (w + 1.5), sh + 7];
  const bow = gear.arm === 'bow' && (pose === HAND.raise || pose === HAND.brace), empty = flee || shaken;
  if (gear.arm === 'axe' && !empty) off.splice(0, 2, right[0] - m * 4.4, right[1] + 4.6);
  if (bow) off.splice(0, 2, right[0] - m * 6, right[1] - 3);
  const free = () => { bend(g, [sx, sh + 1.2, (sx + off[0]) / 2 - m * 1.1, (sh + off[1]) / 2 + 1, off[0], off[1]], 2.6, armC); disc(g, off[0], off[1], 1.25, hand); };
  const main = () => { const q = [hx + m * w * 0.86, sh + 1.2]; if (!empty) weapon(g, gear, hx * 0.5 + right[0], right[1], pose, face, c, m); bend(g, [q[0], q[1], (q[0] + right[0]) / 2 + m * 1.2, (q[1] + right[1]) / 2 + 1, right[0], right[1]], 2.7, armC); disc(g, right[0], right[1], 1.35, hand); };
  if (gear.torso !== 'veil') { if (!face) { if (gear.shield && !empty) { free(); shieldAt(g, gear.shield, sx - m * 2.1, sh + (pose === HAND.brace ? 4.6 : 6.6), gear.shield === 'round' ? 5.2 : 4.4, c, false); } else free(); if (gear.arm !== 'none' && (gear.arm !== 'bow' || empty)) main(); else if (gear.arm === 'none') main(); } else if (!gear.shield || empty) free(); }
  // the body
  const body = [hx - w * 0.78, sh - 0.7, hx + w * 0.78, sh - 0.7, hx + w, sh + 1.6, w * 0.82, hip - 0.6, w * (veil ? 1.35 : skirt ? 1.15 : 0.98) + step * 0.4, hem, -w * (veil ? 1.35 : skirt ? 1.15 : 0.98) + step * 0.4, hem, -w * 0.82, hip - 0.6, hx - w, sh + 1.6];
  shape(g, body, css(coat));
  if (metal) { shape(g, [hx - w * 0.5, sh + 0.4, hx + w * 0.5, sh + 0.4, w * 0.66, hem + 0.4, -w * 0.66, hem + 0.4], css(gear.hollow ? shade(coat, 0.72) : shade(dye, 0.98))); disc(g, hx - w * 0.84, sh + 1, 2.1, css(shade(coat, 1.16))); disc(g, hx + w * 0.84, sh + 1, 2.1, css(shade(coat, 1.16))); if (face && !gear.hollow) disc(g, hx, sh + 4.4, 1.5, css(mix(c, BONE, 0.65))); }
  if (!veil && !skirt) line(g, -w * 0.8, hip - 0.4, w * 0.8, hip - 0.4, 1.3, css([54, 42, 34]));
  if (gear.torso === 'cloth' && !gear.cloak) line(g, 0.4, sh + 1.4, 0.4, hem - 0.6, 0.8, css(shade(coat, 0.72)));
  if (veil || gear.torso === 'rag') for (let i = 0; i < 4; i++) { const x = (i - 1.5) * w * 0.5; line(g, x * 0.8, sh + 4 + r() * 3, x * 1.15, hem - 0.4 + (veil ? 0 : r() * 2 - 0.6), 0.9, css(shade(coat, 0.6), 0.8)); }
  if (skirt) { const s = v === 1 ? [176, 170, 158] : [148, 96, 92]; shape(g, [hx - w * 1.06, sh + 6.4, hx - w * 0.7, sh - 0.9, hx + w * 0.7, sh - 0.9, hx + w * 1.06, sh + 6.4, hx, sh + (face ? 5 : 11)], css(s)); }      // her shawl
  if (gear.torso === 'fur') { for (let i = 0; i < 7; i++) disc(g, hx + (i - 3) * w * 0.34, sh + 0.9 + Math.abs(i - 3) * 0.35, 2.2, css(shade([158, 132, 100], 0.86 + r() * 0.3))); line(g, hx - w * 0.6, sh + 2.6, w * 0.6, hip - 1, 1.6, K(c, 1.05)); }
  if (gear.cloak && !face) shape(g, [hx - w * 0.86, sh - 0.2, hx + w * 0.86, sh - 0.2, w * 1.34 + step * 0.9, onHorse ? hem + 3 : -3.4, step * 0.9, onHorse ? hem + 4 : -2.4, -w * 1.2 + step * 0.9, onHorse ? hem + 3 : -3.4], css(gear.ember ? [190, 62, 28] : shade(gear.dye ? dye : shade(c, 0.9), 0.92)));
  if (gear.cloak && face) for (const s of [-1, 1]) shape(g, [hx + s * w * 0.6, sh - 0.4, hx + s * w * 1.02, sh + 0.6, s * w * 1.35, onHorse ? hem + 3 : -3.6, s * w * 0.85, onHorse ? hem + 2 : -4], css(gear.ember ? [168, 54, 26] : shade(dye, 0.78)));
  if (gear.quiver && !face) { line(g, hx - 2.6, sh + 1.6, 1.4, hip - 0.8, 3, css([96, 66, 44])); for (let i = 0; i < 3; i++) line(g, hx - 3.4 + i * 1.1, sh + 0.8, hx - 4.6 + i * 1.3, sh - 2.8, 0.9, css(BONE)); }
  head(g, gear, hx + (shaken ? m * 0.6 : 0), hy, face, mine, c, dye, v, r);
  if (gear.arm === 'bow' && !empty && !face) main();
  if (face && !veil) { main(); if (gear.shield && !empty) { free(); shieldAt(g, gear.shield, sx - m * 0.3, sh + (pose === HAND.brace ? 5 : 6.6), gear.shield === 'round' ? 5.4 : 4.5, c, true); } else if (bow) free(); }
}

// A horse and rider at three quarters: going up the field to the right, or coming down it to the left. A horse seen
// squarely from behind is a post with a rider on it; the turned head and the reach of the legs are what the eye knows.
function rider(g, gear, c, pose, face, v, mine) {
  const flee = pose === HAND.fleeA || pose === HAND.fleeB, run = pose === HAND.stepA || pose === HAND.fleeA ? 1 : pose === HAND.stepB || pose === HAND.fleeB ? -1 : 0, rear = pose === HAND.raise ? 1 : 0;
  const coat = [[128, 88, 58], [84, 64, 56], [168, 138, 104]][v], bob = run ? -1.8 : 0, hide = k => css(shade(coat, k)), dir = face ? -1 : 1, slope = face ? 2.6 : -2.9;
  g.save(); g.scale(dir * 1.72, 1.72); g.lineCap = 'round'; g.lineJoin = 'round';
  const leg = (x, y, reach, lift, k, w) => { bend(g, [x, y, x + reach * 0.35 + 0.5, y * 0.5 + lift * 0.4, x + reach, lift], w, hide(k)); line(g, x + reach, lift - 0.3, x + reach + 0.3, lift, w + 0.2, css([40, 34, 32])); };
  const hy = -8.8 + bob, fy = hy + slope * 0.6 - rear * 4;
  leg(-3.6, hy, run > 0 ? 2.8 : run < 0 ? -3.6 : 0.6, run > 0 ? -1.2 : 0, 0.55, 1.5);
  leg(4.4, fy, rear ? 3.4 : run > 0 ? -2.4 : run < 0 ? 4.6 : 0.6, rear ? -6 : (run < 0 ? -2.6 : 0) + slope * 0.6, 0.55, 1.5);
  leg(-4.6, hy, run > 0 ? -3.8 : run < 0 ? 2.2 : -0.3, run < 0 ? -1.4 : 0.6, 0.92, 1.8);
  leg(3.4, fy, rear ? 4 : run > 0 ? 4.8 : run < 0 ? -2.2 : -0.2, rear ? -4 : (run > 0 ? -2.4 : 0.6) + slope * 0.6, 0.92, 1.8);
  g.strokeStyle = hide(0.36); g.lineWidth = 2; g.beginPath(); g.moveTo(-6, hy - 1); g.quadraticCurveTo(-9, hy + (run ? -1.5 : 1), -8.8 - (run ? 1.8 : 0), hy + (run ? 0.5 : 5)); g.stroke();
  g.fillStyle = hide(1); g.beginPath(); g.ellipse(-0.4, (hy + fy) / 2 - 0.4, 6.5, 3.7, Math.atan2(fy - hy, 8), 0, 7); g.fill();
  g.fillStyle = hide(0.62); g.beginPath(); g.ellipse(-0.4, (hy + fy) / 2 + 1.7, 5.4, 1.6, Math.atan2(fy - hy, 8), 0, 7); g.fill();
  const nx = 7.8, ny = fy - 5.8 + (run ? 1.2 : 0) + (face ? 0.8 : 0), bard = gear.barded;
  line(g, 4, fy - 0.8, nx, ny, 3.6, bard ? K(c, 0.78) : hide(1));
  line(g, nx, ny, nx + 3.3, ny + 2.2, 2.5, bard ? css(mix(STEEL, coat, 0.15)) : hide(1.15)); line(g, nx + 3, ny + 2, nx + 3.6, ny + 2.4, 2.1, hide(0.6));
  line(g, 4.2, fy - 3.4, nx - 1, ny - 1.2, 1.4, hide(0.34)); line(g, nx - 0.4, ny - 1, nx - 0.7, ny - 2.9, 1, hide(1)); disc(g, nx + 0.9, ny + 0.2, 0.45, css(DARK));
  if (bard) {
    shape(g, [-6.8, hy - 2.6, 5, fy - 3.3, 6.6, fy + 3.2, 3.2, fy + 4.8, 0, hy + 3.4, -3, hy + 5.2, -7.2, hy + 4.4], K(c, 0.98)); shape(g, [-7.1, hy + 1.8, -2.8, hy + 2.6, 3.4, fy + 2.2, 6.3, fy + 1.2, 6.6, fy + 3.2, 3.2, fy + 4.8, 0, hy + 3.4, -3, hy + 5.2, -7.2, hy + 4.4], K(c, 0.6));
    bend(g, [-7.2, hy + 4.4, -3, hy + 5.2, 0, hy + 3.4, 3.2, fy + 4.8, 6.6, fy + 3.2], 0.7, css(mix(c, BONE, 0.7)));
  } else { shape(g, [-3.6, hy - 3.6, 2.4, fy - 3.4, 2.6, fy + 1, -3.4, hy + 1.4], K(c, 0.75)); }
  g.restore();
  g.save(); g.translate(-0.8 * dir, (hy + fy) / 2 * 1.72 + 6.2);
  figure(g, gear, c, pose === HAND.topple ? HAND.raise : flee ? pose : run ? (gear.pennon ? HAND.stand : HAND.stand) : pose, face, v, mine, true);
  bend(g, [1.4 * dir, -9.6, 4.6 * dir, -6, 3.6 * dir, -0.6], 3, css(shade(gear.torso === 'plate' ? STEEL : [88, 70, 56], 0.75)));
  g.restore();
}

function engine(g, c, thrown) {                      // a mangonel, seen as its crew would
  g.save(); g.scale(1.75, 1.75); g.lineCap = 'round';
  const wood = mix(WOOD, [70, 54, 38], 0.2);
  for (const x of [-7.5, 7.5]) { disc(g, x, -2.8, 3.2, css(shade(wood, 0.62))); disc(g, x, -2.8, 2.3, css(shade(wood, 1.05))); line(g, x - 2.2, -2.8, x + 2.2, -2.8, 0.7, css(shade(wood, 0.5))); line(g, x, -5, x, -0.6, 0.7, css(shade(wood, 0.5))); disc(g, x, -2.8, 0.8, css(STEEL)); }
  shape(g, [-8.5, -7, 8.5, -7, 9.5, -2.6, -9.5, -2.6], css(wood)); line(g, -9, -4.8, 9, -4.8, 0.5, css(shade(wood, 0.6)));
  line(g, -6, -6, -3, -15, 2, css(shade(wood, 1.12))); line(g, 6, -6, 3, -15, 2, css(shade(wood, 0.84))); line(g, -3.4, -15, 3.4, -15, 1.9, css(shade(wood, 1.25)));
  const a = thrown ? -1.45 : 0.42, ex = Math.cos(a) * 12.5 * (thrown ? 0.3 : 0.85), ey = -7 + Math.sin(a) * 14;
  line(g, 0, -7, ex, ey, 1.8, css(shade(wood, 1.4))); disc(g, ex, ey, 2.2, css(shade(wood, 0.8))); if (!thrown) disc(g, ex, ey - 1, 1.8, css([176, 172, 166]));
  shape(g, [-8.5, -7.2, -3.6, -7.2, -4.2, -3, -8.9, -3], K(c, 1)); g.restore();
}

// ---------- the light ----------
// at: { side: -1 from the left, 1 from the right; key: its colour; rim: how bright the edge, 0..1; fill: how much of it lies on
// the lit half; dark: how deep the far half goes; tint, wash: the colour of the air and how much of it }
// lamp: the same for the pictures, in light and not in paint: the lamp itself, the thin edge from the other side, the sky
export const HOUR_LIGHT = {
  dusk: { side: 1, lamp: { key: [3.0, 1.72, 0.86], edge: [0.32, 0.44, 0.66], air: [0.26, 0.29, 0.38] }, key: [255, 178, 104], rim: 0.95, fill: 0.34, dark: 0.42, tint: [40, 26, 40], wash: 0.06 },
  hall: { side: 1, lamp: { key: [2.8, 1.66, 0.88], edge: [0.42, 0.36, 0.40], air: [0.27, 0.25, 0.27] }, key: [255, 184, 112], rim: 0.95, fill: 0.34, dark: 0.4, tint: [40, 28, 26], wash: 0.05 },
  blaze: { side: 1, lamp: { key: [4.2, 2.45, 1.15], edge: [0.50, 0.42, 0.46], air: [0.38, 0.33, 0.32] }, key: [255, 190, 110], rim: 1, fill: 0.4, dark: 0.36, tint: [70, 36, 14], wash: 0.05 },
  storm: { side: -1, lamp: { key: [1.50, 1.85, 2.20], edge: [0.42, 0.50, 0.60], air: [0.34, 0.40, 0.47] }, key: [188, 214, 240], rim: 0.8, fill: 0.26, dark: 0.36, tint: [28, 40, 58], wash: 0.12 },
  pale: { side: -1, lamp: { key: [1.70, 1.85, 1.95], edge: [0.70, 0.78, 0.84], air: [0.46, 0.50, 0.55] }, key: [226, 234, 242], rim: 0.7, fill: 0.2, dark: 0.3, tint: [40, 48, 60], wash: 0.1 },
  cold: { side: -1, lamp: { key: [2.10, 2.50, 3.05], edge: [0.55, 0.62, 0.78], air: [0.34, 0.40, 0.52] }, key: [206, 226, 252], rim: 0.9, fill: 0.3, dark: 0.34, tint: [30, 44, 70], wash: 0.1 },
  night: { side: -1, lamp: { key: [1.25, 1.70, 2.50], edge: [0.66, 0.42, 0.26], air: [0.20, 0.25, 0.37] }, key: [150, 186, 236], rim: 0.85, fill: 0.22, dark: 0.44, tint: [16, 26, 50], wash: 0.2 },
};
const canvasLike = c => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; return n; };
function light(S, w, h, at, line) {
  const k = S.k, W = S.c.width, H = S.c.height, tile = document.createElement('canvas'), q = tile.getContext('2d'), cw = Math.round(w * k), ch = Math.round(h * k), put = (g, im, x, y) => g.drawImage(im, x, y);
  tile.width = cw; tile.height = ch;                          // one cell's light, repeated over the sheet
  let f = q.createLinearGradient(at.side < 0 ? cw * 0.18 : cw * 0.8, 0, at.side < 0 ? cw * 0.8 : cw * 0.18, 0);
  f.addColorStop(0, css(at.key, at.fill)); f.addColorStop(0.42, css(at.key, 0)); f.addColorStop(0.5, 'rgba(4,6,12,0)'); f.addColorStop(1, 'rgba(4,6,12,' + at.dark + ')'); q.fillStyle = f; q.fillRect(0, 0, cw, ch);
  f = q.createLinearGradient(0, ch * 0.45, 0, ch * 0.86); f.addColorStop(0, 'rgba(4,6,12,0)'); f.addColorStop(1, 'rgba(4,6,12,0.42)'); q.fillStyle = f; q.fillRect(0, 0, cw, ch);
  q.fillStyle = css(at.tint, at.wash); q.fillRect(0, 0, cw, ch);
  const edge = canvasLike(S.c), e = edge.getContext('2d'), d = Math.max(1, 0.85 * k);
  put(e, S.c, 0, 0); e.globalCompositeOperation = 'destination-out'; put(e, S.c, -at.side * d, d * 0.8); e.globalCompositeOperation = 'source-in'; e.fillStyle = css(at.key); e.fillRect(0, 0, W, H);
  const g = S.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = at.rim * 0.8; put(g, edge, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // the dark line that parts him from the ground and from the man behind
  e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, W, H); put(e, S.c, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = 'rgba(6,7,11,0.92)'; e.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-over'; const o = Math.max(1, line * k); for (const [x, y] of [[o, 0], [-o, 0], [0, o], [0, -o], [o * 0.7, o * 0.7], [-o * 0.7, -o * 0.7]]) put(g, edge, x, y);
  edge.width = edge.height = 1;
}

// ---------------------------------------------------------------------------------------------
// By hand: the sheet of one kind of company for one owner. k: how many real pixels to a drawn one. at: a HOUR_LIGHT. plain: the Grey as people
const cell = type => (GEAR[type] && GEAR[type].horse ? [74, 80, 36, 64] : type === 'engine' ? [50, 48, 25, 40] : [48, 62, 24, 50]);
function* byHand(type, colour, mine, k0, at, plain) {
  const [w, h, ox, oy] = cell(type), k = Math.round(w * k0) / w, S = sheet(w * POSES, h * KINDS * 2, k), g = S.g, gear = GEAR[type] || GEAR.spears, L = at || HOUR_LIGHT.dusk;
  const c = mix(colour, [58, 52, 52], 0.13), each = function* (fn) { for (let f = 0; f < 2; f++) for (let v = 0; v < KINDS; v++) { yield 0; for (let n = 0; n < POSES; n++) { const p = COLUMN[n]; if (type === 'engine' && p !== HAND.stand && p !== HAND.strike && p < HAND.topple) continue; g.save(); g.beginPath(); g.rect(n * w, (f * KINDS + v) * h, w, h); g.clip(); g.translate(n * w + ox, (f * KINDS + v) * h + oy); fn(f === 1, v, p); g.restore(); } } };
  yield* each((face, v, p) => {
    if (type === 'engine') { if (p >= HAND.topple) g.globalAlpha = 0.55; engine(g, c, p === HAND.strike); return; }
    const draw = (col, pose) => (gear.horse ? rider : figure)(g, gear, col, pose, face, v, mine, false, plain);
    if (p === HAND.topple) { g.rotate(0.75 * (v === 1 ? -1 : 1)); draw(c, HAND.raise); } else if (p === HAND.fallen) { g.translate(v === 1 ? 12 : -12, -1.5); g.scale(0.94, 0.56); g.rotate(1.5 * (v === 1 ? -1 : 1)); draw(mix(shade(c, 0.6), [58, 54, 50], 0.35), HAND.shaken); } else draw(c, p);
  });
  yield 0;
  light(S, w, h, L, 0.55);
  yield 0;
  g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = 'source-atop';                       // the fallen go into the dark with the ground
  g.fillStyle = 'rgba(12,12,16,0.42)'; g.fillRect(POSE.fallen * w, 0, w, h * KINDS * 2);
  g.globalCompositeOperation = 'destination-over';                                                    // and everybody's shadow lies away from the light
  yield* each((face, v, p) => { if (p >= HAND.topple) return; const big = gear.horse || type === 'engine', s = -L.side; g.transform(1, 0.05 * s, 0, 1, 0, 0); g.fillStyle = 'rgba(2,3,6,0.62)'; g.beginPath(); g.ellipse(s * (big ? 5 : 4), 0.4, big ? 19 : 9.4, big ? 5 : 3.1, 0, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over';
  return { c: S.c, w, h, ox, oy, k, kinds: KINDS };
}

// ---------- the pictures ----------
// feet: [width, height, feet from the left, feet from the top] of a cell, as in tools/art/men/kinds.mjs
const PICTURE = {
  spears: { src: 'img/men-spears.webp', feet: [48, 58, 24, 47] }, menatarms: { src: 'img/men-menatarms.webp', feet: [46, 50, 23, 39] },
  archers: { src: 'img/men-archers.webp', feet: [44, 48, 22, 38], hand: 1 }, rangers: { src: 'img/men-rangers.webp', feet: [44, 48, 22, 38], hand: 1 },
  emberguard: { src: 'img/men-emberguard.webp', feet: [48, 58, 24, 47] }, axemen: { src: 'img/men-axemen.webp', feet: [46, 52, 23, 41] },
  sellswords: { src: 'img/men-sellswords.webp', feet: [46, 50, 23, 39] }, siege: { src: 'img/men-siege.webp', feet: [46, 48, 23, 37] },
  drifters: { src: 'img/men-drifters.webp', feet: [40, 42, 20, 32] }, ashbound: { src: 'img/men-ashbound.webp', feet: [46, 50, 23, 39] }, hushed: { src: 'img/men-hushed.webp', feet: [42, 48, 21, 38] },
  riders: { src: 'img/men-riders.webp', feet: [58, 66, 28, 53], hand: 1 }, knights: { src: 'img/men-knights.webp', feet: [58, 66, 28, 53], hand: 1 },
  dragon: { src: 'img/men-dragon.webp', feet: [96, 130, 0, 0] },
  engine: { src: 'img/men-engine.webp', feet: [56, 52, 28, 37], hand: 1, only: [POSE.stand, POSE.strike, POSE.fallen] },
};
const SHARP = 2.8, T = 2 / 3;                         // the pictures have this many pixels to a unit
// Asks for the picture of a kind and says what has become of it: { im } once it is there, { gone } if it will never come.
// It is unpacked away from the page where the phone can do that, and let go again when nobody has wanted it for a moment:
// unpacked it takes ten times the room of the sheet that is made from it.
export function pictureOf(type) {
  const P = PICTURE[type];
  if (!P) return { gone: true };
  if (!P.got) {
    const got = P.got = { then: [], im: null, gone: false }, href = new URL('../../../' + P.src, import.meta.url).href, done = im => { got.im = im; got.gone = !im; for (const f of got.then.splice(0)) f(); release(type); };
    const plain = () => { const im = new Image(); im.onload = () => done(im); im.onerror = () => done(null); im.src = href; };
    if (typeof createImageBitmap === 'function') fetch(href).then(r => { if (!r.ok) throw new Error(P.src); return r.blob(); }).then(createImageBitmap).then(done).catch(plain); else plain();
  }
  return P.got;
}
function release(type) {
  const P = PICTURE[type], got = P.got;
  clearTimeout(P.timer); P.timer = setTimeout(() => { if (P.got === got && got.im) { P.got = null; if (got.im.close) got.im.close(); } }, 2500);
}
const SQ = new Float32Array(256), OUT = new Uint8ClampedArray(2049);
for (let i = 0; i < 256; i++) SQ[i] = i * i / 65025;
for (let i = 0; i <= 2048; i++) { const e = i / 512; OUT[i] = Math.min(255, 255 * Math.sqrt(e / (1 + e * 0.3))); }          // 0..4, softly held back at the bright end
const plainSheet = (w, h, often) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, g: c.getContext('2d', often ? { willReadFrequently: true } : undefined) }; };

// How near every pixel of a cell is to the man in it, seen from the side and from above: where the light along his edge lies.
let HALO = new Uint8Array(0), SOLID = HALO;
function halo(D, n, h, r) {
  const N = n * h, q = Math.max(1, Math.round(r * 0.7)), up = r * n, a = q * n + q, b = q * n - q;
  if (HALO.length < N) { HALO = new Uint8Array(N); SOLID = new Uint8Array(N); } else HALO.fill(0, 0, N);
  for (let i = 0; i < N; i++) SOLID[i] = D[i * 4 + 3];
  for (let y = r; y < h - r; y++) for (let x = r, i = y * n + r; x < n - r; x++, i++) {
    if (SOLID[i] > 235) continue;
    let m = SOLID[i + r]; const c = SOLID[i - r], d = SOLID[i + up], e = SOLID[i + a], f = SOLID[i + b], u = SOLID[i - up] * 0.6;
    if (c > m) m = c; if (d > m) m = d; if (e > m) m = e; if (f > m) m = f; if (u > m) m = u;
    HALO[i] = m;
  }
  return HALO;
}
// One cell: the light of the hour and the dye of the house. D: its four fields one under the other (colour, dye, light from
// the left, light from the right), n x (h * 4) pixels.
// flip: the same man the other way round, lit as he then would be. tone: how dark his own cloth is. ox, oy: his feet.
function lay(D, O, n, h, flip, o, tone, ox, oy) {
  const rd = o.randA ? o.rand : null, H = rd ? halo(D, n, h, Math.max(1, Math.round(o.k * 0.42))) : null, N = n * h, L = o.lamp, left = o.side < 0 !== flip ? 2 : 3, kf = o.near, dye = o.dye, tr = tone[0], tg = tone[1], tb = tone[2], k0 = L.key[0] * kf, k1 = L.key[1] * kf, k2 = L.key[2] * kf, e0 = L.edge[0], e1 = L.edge[1], e2 = L.edge[2], a0 = L.air[0], a1 = L.air[1], a2 = L.air[2], out = v => OUT[v > 4 ? 2048 : (v * 512) | 0], far = -o.side * 0.62, down = 0.17, foot = Math.min(h - 1, Math.round(oy)), sh = o.shade;
  for (let y = 0; y < h; y++) {
    // his shadow lies along the ground, away from the lamp and a little toward the eye. t: how high up him this row looks
    const t = (y - foot) / down, lies = sh > 0 && t > -h * 0.14 && foot - t >= 0 && foot - t < h, sy = lies ? Math.round(foot - t) * n : 0, push = Math.round(far * t), fade = lies ? sh * Math.max(0, 1 - Math.max(0, t) / (h * 0.95)) : 0;
    for (let x = 0; x < n; x++) {
      const s = (y * n + (flip ? n - 1 - x : x)) * 4, q = (y * n + x) * 4, al = D[s + 3];
      let dark = 0, rand = 0;
      if (lies && al < 250) { const sx = x - push; if (sx > 0 && sx < n - 1) { const c = flip ? n - 1 - sx : sx; dark = (D[(sy + c - 1) * 4 + 3] + 2 * D[(sy + c) * 4 + 3] + D[(sy + c + 1) * 4 + 3]) * 0.25 * fade; } }
      if (rd && al < 236) { rand = H[y * n + (flip ? n - 1 - x : x)]; rand = rand > 60 ? rand * o.randA : 0; }
      if (al < 6) {
        if (!rand) { O[q] = 4; O[q + 1] = 5; O[q + 2] = 8; O[q + 3] = dark; continue; }
        const S = dark / 255 * (1 - rand / 255), T = rand / 255 + S; O[q] = (rd[0] * rand / 255 + 4 * S) / T; O[q + 1] = (rd[1] * rand / 255 + 5 * S) / T; O[q + 2] = (rd[2] * rand / 255 + 8 * S) / T; O[q + 3] = T * 255; continue;
      }
      const kk = SQ[D[s + N * 4 * left]] * 4, ed = SQ[D[s + N * 4 * (5 - left)]] * 4, m = D[s + N * 4] / 255, ee = ed * Math.sqrt(ed);
      const cr = SQ[D[s]], cg = SQ[D[s + 1]], cb = SQ[D[s + 2]], w = 1 - m, r = cr * (w * tr + m * dye[0]), g = cg * (w * tg + m * dye[1]), b = cb * (w * tb + m * dye[2]);
      const R = out(r * (a0 + kk * k0 + ee * e0)), G = out(g * (a1 + kk * k1 + ee * e1)), B = out(b * (a2 + kk * k2 + ee * e2));
      if (al > 249) { O[q] = R; O[q + 1] = G; O[q + 2] = B; O[q + 3] = 255; continue; }
      const A = al / 255, E = rand / 255 * (1 - A), S = dark / 255 * (1 - A - E), T = A + E + S, e = rd || BONE; O[q] = (R * A + e[0] * E + 4 * S) / T; O[q + 1] = (G * A + e[1] * E + 5 * S) / T; O[q + 2] = (B * A + e[2] * E + 8 * S) / T; O[q + 3] = T * 255;
    }
  }
}
// The part of a cell that has anything on it, in units: only that is drawn, a hundred times a frame
function bounds(O, n, h, k) {
  let x0 = n, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < n; x++, i += 4) if (O[i] > 5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  return x1 < 0 ? null : [x0 / k, y0 / k, (x1 + 1 - x0) / k, (y1 + 1 - y0) / k];
}
function* fromPicture(type, im, colour, mine, k0, at) {
  const P = PICTURE[type], [w, h, ox, oy] = P.feet, k = Math.min(SHARP, Math.round(w * k0) / w), n = Math.round(w * k), H = Math.round(h * k), only = P.only || null, cols = only ? only.length : POSES, men = only ? 1 : 2;
  const pw = im.width / cols, ph = Math.round(h * SHARP), tall = ph * men * 2, tw = Math.round(im.width * T) / cols, th = Math.round(tall * T) / (men * 2), S = plainSheet(n * POSES, H * KINDS * 2), W = plainSheet(n, H * 4, true), O = S.g.createImageData(n, H);
  // the dye: the colour of the house as cloth that has been rained on
  const c = [0, 1, 2].map(i => Math.pow(asLight(colour)[i], 2)), grey = (c[0] + c[1] + c[2]) / 3, deep = 0.95 * Math.min(1, 0.26 / (0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2])), dye = c.map(v => (v * 0.86 + grey * 0.14) * deep), o = { side: at.side, lamp: at.lamp, near: mine ? 1 : 0.9, dye, shade: 0.6, rand: at.rand, k };
  const box = Array(POSES * KINDS * 2).fill(null), TONES = [[0.84, 0.82, 0.82], [0.88, 0.85, 0.82], isHorse(type) ? [1.15, 1.06, 0.98] : [0.62, 0.62, 0.67]];
  W.g.imageSmoothingQuality = 'high';
  for (let f = 0; f < 2; f++) for (let v = 0; v < KINDS; v++) for (let p = 0; p < POSES; p++) {
    let col = p;
    if (only) { col = only.indexOf(p === POSE.topple ? POSE.fallen : p); if (col < 0) continue; }
    const row = f * men + (men === 1 ? 0 : v % 2), g = W.g;
    let pic = pictureOf(type);                                      // it may have been let go while the page slept
    while (!pic.im && !pic.gone) { yield 0; pic = pictureOf(type); }
    if (pic.gone) break;
    im = pic.im; if (p === 0) release(type);
    g.clearRect(0, 0, n, H * 4);
    for (let i = 0; i < 2; i++) g.drawImage(im, col * pw, i * tall + row * ph, pw, ph, 0, i * H, n, H);
    for (let i = 0; i < 2; i++) g.drawImage(im, col * tw, 2 * tall + (i * men * 2 + row) * th, tw, th, 0, (2 + i) * H, n, H);      // the light is kept at two thirds of the size
    yield 0;
    const lying = p === POSE.fallen; o.shade = lying ? 0 : 0.6; o.near = (mine ? 1 : 0.9) * (lying ? 0.6 : 1); o.randA = !at.rand || lying ? 0 : p === POSE.topple ? 0.3 : RAND;
    lay(g.getImageData(0, 0, n, H * 4).data, O.data, n, H, v === 2 && !P.hand, o, TONES[v], ox * k, oy * k);
    S.g.putImageData(O, p * n, (f * KINDS + v) * H); box[(f * KINDS + v) * POSES + p] = bounds(O.data, n, H, k);
    yield 0;
  }
  return { c: S.c, w: n / k, h: H / k, ox, oy, k, kinds: KINDS, cols: POSES, box };
}
const asLight = c => mix(c, c, 0).map(v => v / 255);

// ---------------------------------------------------------------------------------------------
// The sheet of one kind of company for one owner. k0: how many real pixels to a drawn one. at: a HOUR_LIGHT. plain: the Grey as people
// A generator: it stops now and then so that a page can draw meanwhile, and returns the sheet at the end. It gives the picture
// a moment to arrive; after that the sheet is drawn by hand, and turned into the pictured one when that is possible.
const PATIENCE = 900;
// how strong the light along a man's edge is
const RAND = 0.7;
export function* bakeMen(type, colour, mine, k0, at, plain) {
  const L = at || HOUR_LIGHT.dusk, pic = pictureOf(type), from = performance.now();
  while (!pic.im && !pic.gone && performance.now() - from < PATIENCE) yield 0;
  if (pic.im) return yield* fromPicture(type, pic.im, colour, mine, k0, L);
  const S = yield* byHand(type, colour, mine, k0, L, plain);
  if (!pic.gone) pic.then.push(() => {
    if (!pic.im || S.c.width < 2) return;
    const job = fromPicture(type, pic.im, colour, mine, k0, L), go = () => { const end = performance.now() + 5; let r; do r = job.next(); while (!r.done && performance.now() < end); if (!r.done) setTimeout(go, 24); else if (S.c.width > 1) { const old = S.c; Object.assign(S, r.value); old.width = old.height = 1; } };
    go();
  });
  return S;
}

// ---------------------------------------------------------------------------------------------
// Flags: six frames of cloth in the wind. paint(g, x, y, size) puts the mark on it.
export const WAVES = 6;
export function bakeFlag(colour, w, h, k, paint, gold) {
  const pad = 3, S = sheet((w + pad * 2) * WAVES, h + pad * 2, k), g = S.g, flat = sheet(w, h, k), f = flat.g, r = dice(Math.round(w * 7 + h)), c = mix(colour, [70, 62, 54], 0.2);
  // wool that was dyed once and has been out in the rain since: a darker foot, stains, a worn seam, a frayed end
  const cg = f.createLinearGradient(0, 0, w * 0.2, h); cg.addColorStop(0, css(shade(c, 0.74))); cg.addColorStop(0.55, css(shade(c, 0.62))); cg.addColorStop(1, css(shade(c, 0.40)));
  f.fillStyle = cg; f.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (0.25 + r() * 0.8), q = 2 + r() * 5, s = f.createRadialGradient(x, y, 0, x, y, q); s.addColorStop(0, 'rgba(24,18,12,' + (0.10 + r() * 0.16).toFixed(2) + ')'); s.addColorStop(1, 'rgba(24,18,12,0)'); f.fillStyle = s; f.fillRect(x - q, y - q, q * 2, q * 2); }
  f.fillStyle = 'rgba(12,8,6,0.35)'; f.fillRect(0, 0, 1.3, h);
  if (gold) { f.strokeStyle = 'rgba(176,142,78,0.85)'; f.lineWidth = 1; f.strokeRect(1.2, 1.2, w - 2.4, h - 2.4); }
  f.globalAlpha = 0.86; paint(f, w / 2 - 0.4, h / 2, h * 0.86); f.globalAlpha = 1;
  for (let i = 0; i < w * h * 1.4; i++) { f.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,240,214,0.05)'; f.fillRect(r() * w, r() * h, 0.4 + r() * 1.4, 0.4); }        // the weave
  const torn = []; for (let i = 0; i < 40; i++) torn.push(r() < 0.3 ? r() * 2.6 : r() * 0.8);
  f.globalCompositeOperation = 'destination-out'; f.fillStyle = '#000'; for (let y = 0, i = 0; y < h; y += h / 14, i++) f.fillRect(w - torn[i], y, 3, h / 14 + 0.2);
  const N = Math.round(w * k);
  for (let n = 0; n < WAVES; n++) for (let i = 0; i < N; i++) {
    const x = i / k, u = x / w, a = u * 6.2 - n / WAVES * Math.PI * 2, dy = Math.sin(a) * 1.5 * Math.min(1, u * 1.8) + u * u * 1.6, fold = Math.cos(a) * 0.75 + Math.cos(a * 2.1 + 1) * 0.25, cut = torn[14 + Math.floor(u * 25)] * (0.3 + u) * 0.8, X = n * (w + pad * 2) + pad + x;
    g.drawImage(flat.c, i, 0, 1, (h - cut) * k, X, pad + dy, 1 / k + 0.02, h - cut);
    g.fillStyle = fold > 0 ? 'rgba(255,214,160,' + (fold * 0.20).toFixed(3) + ')' : 'rgba(4,5,10,' + (-fold * 0.46).toFixed(3) + ')';
    g.fillRect(X, pad + dy, 1 / k + 0.02, h - cut);
  }
  return { c: S.c, w: w + pad * 2, h: h + pad * 2, pad, k };
}

// The drake: a dark shape with a lit edge; body and one wing apart, so the wings can beat by being squeezed.
export function bakeDrake(k) {
  const pic = pictureOf('dragon'), S = pic.im ? null : drakeByHand(k);
  const lit = () => {
    const im = pic.im, pw = im.width / 2, ph = Math.round(130 * SHARP), th = Math.round(ph * T), o = { side: 1, lamp: HOUR_LIGHT.dusk.lamp, near: 1.15, dye: [1, 1, 1], shade: 0 }, part = (col, w, h) => {
      const n = Math.round(w * k), H = Math.round(h * k), W = plainSheet(n, H * 4, true), out = plainSheet(n, H), O = out.g.createImageData(n, H), sw = pw * w / 96, sh = ph * h / 130;
      for (let i = 0; i < 2; i++) { W.g.drawImage(im, col * pw, i * ph, sw, sh, 0, i * H, n, H); W.g.drawImage(im, col * pw * T, 2 * ph + i * th, sw * T, sh * T, 0, (2 + i) * H, n, H); }
      lay(W.g.getImageData(0, 0, n, H * 4).data, O.data, n, H, false, o, [1, 1, 1], 0, H); out.g.putImageData(O, 0, 0); return { c: out.c, g: out.g, w, h, k };
    };
    return { body: part(0, 44, 130), wing: part(1, 96, 92) };
  };
  if (!S) return lit();
  if (!pic.gone) pic.then.push(() => { if (pic.im) Object.assign(S, lit()); });
  return S;
}
function drakeByHand(k) {
  const body = sheet(44, 130, k), wing = sheet(96, 92, k), skin = [34, 26, 30];
  let g = body.g;
  g.translate(22, 0); g.lineJoin = 'round';
  const trunk = () => { g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(5, 6, 4, 14, 2.5, 20); g.bezierCurveTo(4, 30, 11, 36, 10, 50); g.bezierCurveTo(9, 66, 4, 74, 3, 90); g.bezierCurveTo(2, 104, 5, 116, 0, 129); g.bezierCurveTo(-3, 116, -2, 104, -3, 90); g.bezierCurveTo(-4, 74, -9, 66, -10, 50); g.bezierCurveTo(-11, 36, -4, 30, -2.5, 20); g.bezierCurveTo(-4, 14, -5, 6, 0, 2); g.closePath(); };
  const round = g.createLinearGradient(-11, 0, 11, 0); round.addColorStop(0, css(skin.map(v => v * 1.5))); round.addColorStop(0.4, css(skin)); round.addColorStop(1, css(skin.map(v => v * 0.5)));
  trunk(); g.fillStyle = round; g.fill(); g.strokeStyle = 'rgba(160,184,220,0.35)'; g.lineWidth = 0.8; g.stroke();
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
