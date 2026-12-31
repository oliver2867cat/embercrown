// The great works: one path at a time as a road going up, and the sheet that says what a work asks and what it changes for good.
import { ask } from '../../engine-entry.js';
import { sheet, command, render, saveU, S, U } from '../app.js';
import { audio } from '../audio.js';
import { say as esc, curly, hero, medal, price, section, btn, foot, icon, meter, effectRows, para, plural } from '../dom.js';
import { actAndBack } from './account.js';

const ICON = { roads: 'march', mint: 'gold', courts: 'court', guilds: 'market', census: 'chronicle', drillyards: 'spears', longbows: 'archers', stables: 'riders', siegeworks: 'siege', standinghost: 'host',
  sanctum: 'ember', embersteel: 'emberguard', wardstones: 'ward', emberchoir: 'miracle', rekindle: 'hearth', aqueducts: 'coast', healers: 'shrine', deepgranaries: 'granary', coldforges: 'mine', ashwatch: 'watchtower' };
const SCENE = { crown: 'hall', sword: 'field', flame: 'hearth', cold: 'snow' };
const DOOR = { crown: 'court', sword: 'attack', flame: 'ember', cold: 'snow' };
const seasons = n => n + ' ' + plural(n, 'season');

function status(w, cur) {
  if (w.state === 'done') return '<span class="work-line done">' + icon('check', { size: 16 }) + 'Finished</span>';
  if (w.state === 'cur') return '<span class="work-line cur">' + icon('hourglass', { size: 16 }) + seasons(cur.left) + ' to go</span>';
  if (w.state === 'locked') return '<span class="work-line">' + icon('lock', { size: 16 }) + '<span>Needs ' + w.needs.filter(n => !n.met).map(n => esc(n.text.replace(/^A /, 'a '))).join(', and ') + '</span></span>';
  return price(w, S.res);
}
export function worksScreen() {
  const W = ask('worksInfo', null, S), R = U.realm;
  if (!W) return '';
  const P = W.paths.filter(p => p.id === R.path)[0] || W.paths.filter(p => W.cur && p.works.some(w => w.id === W.cur.id))[0] || W.paths[0];
  const head = W.cur ? '<button type="button" class="under" data-u="sheet:work:' + W.cur.id + '">' + medal(ICON[W.cur.id], 'cur', 56) + '<span class="under-text"><span class="kicker">Under way</span><span class="hero-title">' + esc(W.cur.name) + '</span>' +
    meter({ value: W.cur.total - W.cur.left, max: W.cur.total, tone: 'ember-500', label: 'Seasons done' }) + '<span class="hero-sub">' + esc(W.cur.text) + '</span></span></button>'
    : '<h1>Great works</h1><p class="hero-sub">No great work is under way. Each takes seasons, one at a time, and changes the realm for good.</p>';
  return hero({ scene: 'dawn', cls: 'works-hero', html: head }) +
    '<div class="doors n' + W.paths.length + '" role="tablist" aria-label="The paths">' + W.paths.map(p => {
      const n = p.works.filter(w => w.state === 'done').length, free = p.works.filter(w => w.state === 'open').length;
      return '<button type="button" role="tab" aria-selected="' + (p.id === P.id) + '" class="door ' + (p.id === 'cold' ? 'cold ' : '') + (p.id === P.id ? 'on' : '') + '" data-u="path:' + p.id + '">' + icon(DOOR[p.id], { size: 26 }) + '<span class="door-name">' + esc(p.name) + '</span><span class="door-sub">' + (n === p.works.length ? 'all done' : n ? n + ' of ' + p.works.length : free ? free + ' open' : 'not yet') + '</span></button>';
    }).join('') + '</div><p class="path-text">' + esc(P.text) + '</p>' +
    '<div class="road ' + (P.id === 'cold' ? 'cold' : '') + '">' + P.works.map(w => '<button type="button" class="work ' + w.state + '" data-u="sheet:work:' + w.id + '">' + medal(ICON[w.id], w.state, 48) + '<span class="work-text"><span class="work-name">' + esc(w.name) + '</span>' + status(w, W.cur) + '</span>' +
      icon('chevron-right', { size: 18, cls: 'row-go' }) + '</button>').join('') + '</div>';
}
command('path', ([id]) => { U.realm.path = id; audio.cue('tap'); saveU(); render(); });

const find = id => { for (const p of ask('worksInfo', { paths: [] }, S).paths) { const i = p.works.findIndex(w => w.id === id); if (i >= 0) return { p, i, w: p.works[i] }; } return null; };
sheet({
  id: 'work', size: 'full', title: (s, a) => curly((find(a[0]) || { w: { name: 'A great work' } }).w.name), sub: (s, a) => { const f = find(a[0]); return f ? f.p.name + ' \u00B7 ' + f.p.text.toLowerCase() : ''; },
  render(s, u, a) {
    const f = find(a[0]);
    if (!f) return para('Nobody has drawn plans for that.');
    const w = f.w;
    return '<div class="work-sheet">' + hero({ scene: SCENE[f.p.id] || 'dawn', cls: 'work-hero', html: medal(ICON[w.id], w.state, 64) + '<div class="prose">' + para(w.text) + '</div>' }) +
      section(w.state === 'done' ? 'What it changed' : 'What it changes, for good', '<div class="panel">' + effectRows(w.chips) + '</div>') +
      (w.state === 'done' ? '' : w.state === 'cur' ? '' : section('What it asks', '<div class="panel">' + price(w, S.res) + (w.needs.length ? '<div class="needs">' + w.needs.map(n => '<div class="need' + (n.met ? ' met' : '') + '">' + icon(n.met ? 'check' : 'lock', { size: 18 }) + '<span>' + esc(n.text) + '</span></div>').join('') + '</div>' : '') + '</div>')) +
      (w.note ? '<p class="small small-gap">' + esc(w.note) + '</p>' : '') + (w.off && w.state !== 'done' ? '<p class="warn small-gap">' + esc(w.off) + '</p>' : '') + '</div>';
  },
  foot(s, u, a) {
    const f = find(a[0]), w = f && f.w, busy = !!(S.works && S.works.cur);
    if (!w || w.state === 'done' || w.state === 'cur') return foot({ right: btn({ label: 'Close', u: 'back', wide: true }) });
    return foot({ left: btn({ label: 'Close', u: 'back' }), right: btn({ kind: 'primary', label: !w.off ? 'Begin this work' : busy ? 'Masons are busy' : w.state === 'locked' || !/^You need/.test(w.off) ? 'Not yet' : 'You cannot pay for it', u: 'begin:' + w.id, why: w.off }) });
  },
});
command('begin', ([id]) => { actAndBack({ type: 'work', id }); });
