// The land through the year. The stone is one picture; each season lays its own colour over it, once, and the coloured
// stone is kept until the season turns. Only the colour changes: every hill keeps its shadow, so snow lies white where the
// light falls and blue where it does not.
import { PLATE, BARRIER } from '../mapdata.js';
import { PLACES, WALL_RINGS, RINGS, ANCHOR } from './geo.js';
import { PROVINCES } from '../../engine/data/provinces.js';

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const seasonAt = t => SEASONS[(((Number(t) || 0) % 4) + 4) % 4];
// Laid on with 'overlay': on dark stone it multiplies the light by about twice the colour. [ground, a second colour in drifts]
const LAND = {
  spring: { plains: ['#83976a', '#97a06f'], coast: ['#8d9a78', '#9da385'], hills: ['#828f6b', '#8c8f77'], mountain: ['#8a9088', '#808b78'], forest: ['#76956a', '#8ba878'], marsh: ['#72937f', '#879c86'] },
  summer: { plains: ['#bca06a', '#a29a62'], coast: ['#bca97f', '#a5a072'], hills: ['#ab986c', '#91925f'], mountain: ['#a49d90', '#9a937e'], forest: ['#7a8c55', '#687f50'], marsh: ['#87966c', '#a09c6c'] },
  autumn: { plains: ['#9f7a55', '#aa8258'], coast: ['#9d8166', '#947458'], hills: ['#94694a', '#995a42'], mountain: ['#8f827a', '#8d6c56'], forest: ['#bb7646', '#a95438'], marsh: ['#8b7d5c', '#936a48'] },
  winter: { plains: ['#c3cedd', '#d9e1ec'], coast: ['#c0c9d4', '#d6dce4'], hills: ['#bfcad9', '#dfe6ef'], mountain: ['#c9d3e0', '#e4eaf2'], forest: ['#b4c2cf', '#dfe6ee'], marsh: ['#a9b9c7', '#c6d0da'] },
};
const LIFT = { spring: null, summer: ['rgba(255,214,130,0.03)', 'screen'], autumn: null, winter: ['rgba(196,214,236,0.10)', 'screen'] };
const ringPath = rings => { const p = new Path2D(); for (const r of rings) { for (let i = 0; i < r.length; i += 2) if (i) p.lineTo(r[i], r[i + 1]); else p.moveTo(r[0], r[1]); p.closePath(); } return p; };
// Few numbers that always fall the same way
const dice = seed => { let n = seed % 2147483647 || 7; return () => (n = (n * 48271) % 2147483647) / 2147483647; };

let kept = null, key = '';
export function seasonPlate(relief, season) {
  if (key === season && kept) return kept;
  const w = Math.min(1320, relief.naturalWidth || relief.width), k = w / PLATE[2], c = kept || document.createElement('canvas');
  c.width = w; c.height = Math.round(PLATE[3] * k);
  const g = c.getContext('2d', { alpha: false }), T = LAND[season] || LAND.spring;
  g.drawImage(relief, 0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, -PLATE[0] * k, -PLATE[1] * k);
  const all = [];
  for (const id of PLACES) {
    const land = PROVINCES[id].terrain, [one, two] = T[land] || T.plains, p = ringPath(RINGS[id]), [mx, my, mr] = ANCHOR[id].mid, r = dice(mx * 31 + my * 17);
    all.push(p);
    g.save(); g.clip(p);
    g.globalCompositeOperation = 'overlay'; g.fillStyle = one; g.fillRect(mx - 260, my - 260, 520, 520);
    // drifts of the second colour, so that no field is one flat colour
    for (let i = 0; i < 15; i++) {
      const x = mx + (r() - 0.5) * mr * 3.4, y = my + (r() - 0.5) * mr * 3.2, R = 26 + r() * 52, q = g.createRadialGradient(x, y, 0, x, y, R);
      q.addColorStop(0, two + '78'); q.addColorStop(0.6, two + '3a'); q.addColorStop(1, two + '00');
      g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R);
    }
    if (land === 'forest' && season === 'autumn') {     // single trees turning
      for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,150,60,0.55)' : 'rgba(255,92,48,0.5)'; g.beginPath(); g.arc(mx + (r() - 0.5) * mr * 3, my + (r() - 0.5) * mr * 3, 2 + r() * 2.4, 0, 7); g.fill(); }
    }
    g.restore();
  }
  const crag = Object.keys(BARRIER).filter(b => BARRIER[b].kind !== 'lake').map(b => WALL_RINGS[b]);
  g.globalCompositeOperation = 'overlay'; g.fillStyle = T.mountain[0]; for (const r of crag) g.fill(ringPath(r));
  if (LIFT[season]) { g.globalCompositeOperation = LIFT[season][1]; g.fillStyle = LIFT[season][0]; for (const p of all) g.fill(p); }
  key = season; kept = c;
  return c;
}
