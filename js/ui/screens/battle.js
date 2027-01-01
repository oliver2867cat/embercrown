// The battle card: setup, the fight and the aftermath, and the choice that follows a conquest. It reads S.battle and
// nothing else, so it can be closed at any moment and opened again at the same one. The clock lives here: ten steps of
// the simulation a second at 1x, with the field drawn between them (js/ui/battleview.js).
import { S, U, settings, card, command, dispatch, dialog, keep, render, saveU, toast } from '../app.js';
import { ask } from '../../engine-entry.js';
import { audio } from '../audio.js';
import * as fx from '../fx.js';
import { decisionCard, choose, seal } from '../dom.js';
import { createView } from '../battleview.js';
import { freeArt } from '../battle/host.js';
import { battleInfo, lineFor, lineRank, finished, orders, lineup, learned, taught as inWords, about, seen, step, TICK } from '../battle/link.js';
import { hudHtml, grip, paint } from '../battle/hud.js';
import { WALLED } from '../../engine/data/battle-lines.js';
import { setupHtml, setupBody, oddsLine, moved, afterHtml, newsHtml } from '../battle/pages.js';

// The page may already link the battle's stylesheet; until index.html does, it is brought in here, long before it is needed.
if (!document.querySelector('link[href*="battle.css"]')) {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet'; sheet.href = new URL('../../../css/battle.css', import.meta.url).href;
  document.head.appendChild(sheet);
}

// What belongs to this sitting and is not worth saving
const R = { view: null, off: null, P: null, info: null, paused: true, note: '', acc: 0, ended: 0, lift: null, line: null, said: null, warned: null, clash: 0, dirty: false, still: 0, odds: null };
// What has happened elsewhere is read before the line is drawn up, once, and stays read after a reload
const unread = B => !!(B.about && B.about.news) && mem().news !== S.seed + '/' + S.t;
const stageOf = B => (B.phase === 'deploy' ? (unread(B) ? 'news' : 'setup') : B.res && !R.ended ? 'after' : 'field');
const mem = () => { if (!U.battle) U.battle = { lane: 1, speed: 1 }; return U.battle; };
const look = () => ({ place: (S.fight && S.fight.kind) || '', owners: ['player', about(S.battle).foe], charge: S.opts && S.opts.sigil, calm: fx.calm(), roof: R.roof || 0 });

function stop() {
  if (R.off) { R.off(); R.off = null; }
  clearTimeout(R.count); R.odds = null;
  if (R.view) { R.view.destroy(); R.view = null; }
  if (R.fitted) { R.fitted.disconnect(); R.fitted = null; }
  if (R.paned) { R.paned.disconnect(); R.paned = null; }
  R.roof = 0;
  if (R.quit) { R.quit(); R.quit = null; }
  R.P = null;
}
function watch(canvas) {                            // one path for every change of size
  if (globalThis.ResizeObserver) { R.fitted = new ResizeObserver(() => { if (R.view) R.view.fit(); }); R.fitted.observe(canvas); }
}

// ---------------------------------------------------------------------------------------------
// Setup. The field above the plan shows the same thing the plan says: move a company and the men walk there. Of the
// enemy it draws only what the scouts have seen.
function known(info) {
  const E = seen(S.battle);
  return Object.assign({}, info, { units: info.units.filter(u => u.side === 0 || (u.row === 2 ? E.reserve[u.order] : (E.units.find(x => x.lane === u.lane && x.row === u.row) || {}).type)) });
}
// Every kind that can come onto this field, the unseen too: their pictures are made while you plan, so nobody waits for them later.
function everybody(B) {
  const all = new Map(), add = (type, side) => { all.set(type + side, [type, side]); if (type === 'siege') add('engine', side); };
  add(about(B).foe === 'stonekin' ? 'menatarms' : 'knights', 1); add('knights', 0);
  B.units.forEach(u => add(u.type, u.side)); B.sides.forEach((s, i) => (s.wait || []).forEach(u => add(u.type, i)));
  return Array.from(all.values());
}
// How tall the picture is: it takes what the words leave over, and gives up height down to where both armies can still stand in it.
// Below that the page scrolls, picture and all. The button in its corner lies on the sky, and the armies begin beneath it (roof).
const LEAST = 0.27, MOST = 0.42;
function measureSetup(el) {
  const pane = el.querySelector('.bs-scroll'), field = el.querySelector('.bs-field'), back = el.querySelector('.bs-back'), safe = parseFloat(getComputedStyle(field).paddingTop) || 0;
  const h = pane.clientHeight, free = h - el.querySelector('.bs-in').offsetHeight, small = 150 + safe, tall = Math.round(free >= small ? Math.min(h * MOST, free) : Math.max(small, h * LEAST));
  if (Math.abs((field._tall || 0) - tall) > 1) { field._tall = tall; field.style.height = tall + 'px'; }
  R.roof = back ? back.offsetTop + back.offsetHeight - 10 : safe;
  below(pane);
}
const below = pane => { pane.classList.toggle('more', pane.scrollTop + pane.clientHeight < pane.scrollHeight - 6); pane.parentNode.classList.toggle('moved', pane.scrollTop > 4); };
function mountSetup(el) {
  R.sat = true; R.handed = false;
  R.lift = null; R.info = known(battleInfo(S.battle));
  measureSetup(el);
  R.view = createView(el.querySelector('canvas'), look());
  R.view.start(S.battle, R.info);
  R.view.warm(everybody(S.battle));
  watch(el.querySelector('canvas'));
  const pane = el.querySelector('.bs-scroll'); let was = pane.clientHeight + 'x' + pane.clientWidth;
  pane.addEventListener('scroll', () => below(pane), { passive: true });
  if (globalThis.ResizeObserver) { R.paned = new ResizeObserver(() => { const now = pane.clientHeight + 'x' + pane.clientWidth; if (now !== was) { was = now; measureSetup(el); if (R.view) { R.view.set(look()); R.view.fit(); } } else below(pane); }); R.paned.observe(pane); R.paned.observe(el.querySelector('.bs-in')); }
  let slow = 0, waited = 0;                         // nobody marches on this page: every third frame is enough for flags and weather
  R.off = fx.frame(dt => { if (!R.view) return; waited += dt; if (slow++ % 3 && !R.view.busy() && performance.now() > R.still) return; R.view.frame(waited / 1000, 1, { quiet: true }); waited = 0; if (R.view.ready()) el.classList.add('seen'); });
  audio.bed('wind');
  reckon(el);
}
// The Marshal counts while you think: a few tries at a time, and again from the start when the line is changed.
function reckon(el) {
  clearTimeout(R.count);
  const box = el.querySelector('.bs-odds'), o = ask('battleOdds', null, S);
  if (!box || !o || typeof o.percent !== 'number' && !o.word) return;
  const html = oddsLine(o); if (box._html !== html) { box._html = html; box.outerHTML = html; el.querySelector('.bs-odds')._html = html; }
  R.odds = o;
  if (!o.sure) R.count = setTimeout(() => { if (el.isConnected && S && S.battle && S.battle.phase === 'deploy') reckon(el); }, 60);
}
function redrawSetup(el) {
  const box = el.querySelector('.bs-in'), html = setupBody(S.battle, battleInfo(S.battle), R.lift, R.odds);
  if (box._html !== html) { box._html = html; box.innerHTML = html; }
  if (R.view) { R.info = known(battleInfo(S.battle)); R.view.step(S.battle, R.info, []); }
  R.still = performance.now() + 2500; reckon(el);
}

// ---------------------------------------------------------------------------------------------
// The fight
function say(text, rank) {                          // a line gives way to one of its own weight, or to any after 2.5 seconds
  const now = performance.now();
  if (!text || (R.line && rank < R.line.rank && now - R.line.at < 2500)) return;
  R.line = { text, rank, at: now };
}
const LANE = ['Left', 'Centre', 'Right'];
function hud() {
  if (!R.P) return;
  const m = mem(), said = R.said && performance.now() < R.said.until ? R.said : null, fresh = R.line && performance.now() - R.line.at < 3600;
  paint(R.P, R.info, orders(S.battle), { lane: m.lane, speed: m.speed, paused: R.paused && !S.battle.res, note: R.note, help: settings.lessons !== false || early(S.battle), ticker: fresh ? R.line.text : '', said });
}
function tell(text, ms, no, asked) { R.said = { text, no: !!no, asked: !!asked, until: performance.now() + (ms || 1700) }; R.dirty = true; }
// Why an order cannot be given, and when it can
function whyNot(b, k) {
  const off = b.off || 'Not ready yet.', s = Math.ceil(b.wait || 0), rate = R.info.sides[0].cpRate, power = b.ember;
  if (b.why === 'wait' && /\d/.test(off)) return off;                 // it says itself when
  if (b.why === 'wait') return off.replace(/\.$/, '') + (s > 0 ? '. Ready in ' + s + (s === 1 ? ' second.' : ' seconds.') : '.');
  if (b.why === 'cost' && !power && rate > 0) { const n = Math.ceil(b.short / rate); return 'Not enough Command. Enough in about ' + n + (n === 1 ? ' second.' : ' seconds.'); }
  if (/busy/.test(off) && k !== 'rally') return 'They are still moving. Try again in a moment.';
  return off;
}

const quiet = new Map();
function cue(id, gain, gap) { const now = performance.now(); if (now - (quiet.get(id) || 0) < (gap || 60)) return; quiet.set(id, now); audio.cue(id, { gain }); }
function sounds(ev) {
  for (const e of ev) switch (e.k) {
    case 'horn': cue('horn', 1); break;
    case 'telegraph': if (e.s === 1) cue(e.intent === 'charge' || e.intent === 'allout' ? 'horn' : 'warn', 0.7, 900); break;
    case 'volley': cue('volley', e.massed ? 1 : 0.25, e.massed ? 60 : 900); break;
    case 'shot': cue('stone', 0.7, 300); break;
    case 'impact': cue('charge', 1, 200); cue('clash', 0.9, 200); break;
    case 'melee': cue('clash', 0.8, 300); break;
    case 'rout': cue('rout', 0.9, 400); break;
    case 'rally': cue('rally', 0.8, 400); break;
    case 'wall': case 'gate': cue('wall', 1, 300); break;
    case 'arrive': cue('horn', 0.8, 900); break;
    case 'wave': cue('warn', 0.5, 900); break;
    case 'spell': case 'spellHit': cue('ember', 1); break;
    case 'drake': if (e.phase === 'burn') cue('ember', 1); break;
    case 'cmd': cue('bad', 0.9); break;
    case 'read': cue('good', 0.6, 400); break;
    case 'order': if (e.s === 0) cue({ charge: 'charge', press: 'drum', recharge: 'charge', hold: 'hold', loose: 'bow', fall: 'march', reserve: 'march', rally: 'rally' }[e.o] || 'tap', 0.8); break;
    default: break;
  }
}
function tick() {
  const r = step();
  if (r.err) { R.paused = true; R.note = r.err; if (r.bug) console.error(r.bug); hud(); return; }
  const B = S.battle;
  R.info = battleInfo(B);
  R.view.step(B, R.info, r.ev);
  for (const e of r.ev) { const t = e.k === 'telegraph' ? null : inWords(B, lineFor(B, e)); if (t) say(t, lineRank[e.k] || 1); }
  sounds(r.ev);
  const w = R.info.warning, by = w || R.info.forming || mem().walled ? -1 : [1, 0].find(s => R.info.lanes.some(L => L.walled && L.walled[s]));
  // the first time in a reign that a wall stands in the numbers: said when nothing else is being said, again after a warning has cut it short, and done with once it has stood long enough to be read
  const now = performance.now(), told = !!(R.line && R.line.wall);
  if (told && !mem().walled) { if (now - R.line.at > 2500) { mem().walled = 1; saveU(); } else if (w) R.line = null; }
  else if (by >= 0 && (!R.line || now - R.line.at > 2500)) R.line = { text: by ? WALLED.foe : WALLED.own, rank: 2, at: now, wall: true };
  if (w && w.id !== R.warned) { R.warned = w.id; if (early(B) && w.answers.length) { R.paused = R.waits = true; R.note = 'They wait while you think. Give an order, and it goes on.'; keep(); render(); } else if (settings.battlePause && R.info.sides[0].led) { R.paused = true; R.note = 'Paused for a warning. Answer it, then go on.'; keep(); } else if (ask('lessons', [], S).some(l => l.id === 'warning')) render(); }
  if (R.info.lanes.some(l => l.melee) && (R.clash -= 1) <= 0) { R.clash = 9 + (B.tick % 7); cue('clash', 0.32); }
  if (B.res) finish(); else if (B.tick % 50 === 0) keep();
  R.dirty = true;
}
function finish() {                                 // the noise stops, one word rises, and only then the counting
  const B = S.battle, F = finished(B);
  R.ended = performance.now();
  keep();
  if (!R.P) { R.ended = 0; return; }
  R.view.cheer(F.winner === B.sides[0].is ? 0 : 1);
  audio.cue(F.winner === B.sides[0].is ? 'victory' : 'defeat'); audio.bed('wind');
  R.P.root.classList.add('over', F.winner === B.sides[0].is ? 'won' : 'lost');
  R.P.end.innerHTML = '<h1></h1><p></p>';
  R.P.end.querySelector('h1').textContent = F.title || ''; R.P.end.querySelector('p').textContent = F.line || '';
}
// Nobody fights unseen: after a cold start the clock waits until the front ranks have their pictures (six seconds at the most).
function drawn() {
  if (R.drawn) return true;
  if (!R.view.ready() && performance.now() - R.from < 6000) return false;
  R.drawn = true; R.P.root.classList.add('seen');
  return true;
}
const early = B => !learned(B).fought && B.set.kind !== 'stand';                        // the first battle waits for its ruler at every warning
const taught = () => !!document.querySelector('#stage > .lesson:not([hidden])');      // while somebody explains, nobody dies
function loop(dt) {
  const B = S && S.battle;
  if (!B || !R.view) return;
  const m = mem(), halted = R.paused || U.sheets.length > 0 || document.getElementById('battle').inert || taught(), live = !halted && !B.res && drawn();
  if (live) { R.acc += dt * m.speed; for (let n = 0; R.acc >= TICK && n < 4 && !S.battle.res && !R.paused; n++) { R.acc -= TICK; tick(); } if (R.acc > TICK * 4) R.acc = 0; }
  if (R.said && performance.now() > R.said.until) { R.said = null; R.dirty = true; }
  if (R.dirty) { R.dirty = false; hud(); }
  if (!R.drawn) drawn();
  if (live || S.battle.res || R.view.busy() || !R.view.ready()) R.still = performance.now() + 350;
  if (performance.now() > R.still) return;          // paused, and nothing on the field is moving: the phone may rest
  R.view.frame(dt / 1000 * (live ? m.speed : 1), S.battle.res ? 1 : Math.min(1, R.acc / TICK), { lane: m.lane, still: halted && !S.battle.res, quiet: !!S.battle.res });
  if (R.ended && performance.now() - R.ended > (fx.calm() ? 1500 : 2400)) { R.ended = 0; render(); }
}
function mountField(el) {
  const B = S.battle, fresh = R.begun === true;
  R.sat = true; R.handed = false;
  R.begun = false; R.drawn = false; R.from = performance.now(); R.acc = 0; R.line = null; R.said = null; R.warned = null; R.lift = null;
  R.waits = false; R.paused = !fresh; R.note = fresh ? '' : 'You left in the middle of the fight.'; R.still = 0;
  R.info = battleInfo(B); R.warned = R.info.warning ? R.info.warning.id : null;
  R.P = grip(el);
  R.view = createView(R.P.canvas, look());
  R.view.start(B, R.info);
  watch(R.P.canvas);
  hud();
  R.off = fx.frame(loop);
  audio.bed(B.set.kind === 'stand' ? 'north' : 'battle');     // the last night is quiet
}

// ---------------------------------------------------------------------------------------------
// Continue lies where the orders lay. Whoever was still giving one when the battle ended must not close the page unread: for
// a moment its foot takes no tap, nor the end of a touch that began before, and it comes up slowly, so that nobody takes it
// for broken. Whoever left it to the captains, or opens the game at this page, was not giving orders and need not wait.
const UNREAD = 1200;
let touched = 0;
document.addEventListener('pointerdown', () => { touched = performance.now(); }, true);
function settling(el) {
  const until = performance.now() + UNREAD, f = el.querySelector('.foot'), late = e => { const now = performance.now(); if (el.isConnected && f.contains(e.target) && (now < until || (now < until + 2000 && touched > until - 9000 && touched < until))) { e.preventDefault(); e.stopPropagation(); } };
  if (!f) return;
  el.classList.add('settling'); document.addEventListener('click', late, true); R.quit = () => document.removeEventListener('click', late, true);
  setTimeout(() => el.classList.remove('settling'), UNREAD);
}
function mountAfter(el) {
  audio.bed('wind');
  if (R.sat && !R.handed) settling(el);
  R.sat = R.handed = false;
  if (fx.calm()) return;
  const cells = Array.from(el.querySelectorAll('.ba-now')).map((n, i) => ({ n, from: Number(n.dataset.from), to: Number(n.dataset.to), at: 260 + i * 120 }));
  cells.forEach(c => { c.n.textContent = c.from; });
  let t = 0;
  R.off = fx.frame(dt => { t += dt; let live = false; for (const c of cells) { const q = Math.max(0, Math.min(1, (t - c.at) / 900)); c.n.textContent = Math.round(c.from + (c.to - c.from) * (1 - Math.pow(1 - q, 3))); if (q < 1) live = true; } if (!live && R.off) { R.off(); R.off = null; } });
}

card({
  id: 'battle', kind: 'cinema', node: 'battle',
  // One battle, one key, from the first horn to the last man: companies that come up the road or rise again must not make it another.
  key: s => { const B = s.battle, a = B.about || {}; return [stageOf(B), s.seed, s.t, a.at || a.place || '', B.set.kind, B.sides[1].name].join(':'); },
  render(s) {
    const B = s.battle, st = stageOf(B);
    if (st === 'news') return newsHtml(B);
    if (st === 'setup') return setupHtml(B, battleInfo(B), null);
    if (st === 'after') return afterHtml(B, finished(B), ask('gapsLine', '', s));
    return hudHtml(battleInfo(B), about(B), { charge: s.opts && s.opts.sigil, know: learned(B) });
  },
  mount(el, s) { stop(); const st = stageOf(s.battle); (st === 'news' ? () => audio.bed('north') : st === 'setup' ? mountSetup : st === 'after' ? mountAfter : mountField)(el); },
  update(el, s) {
    const st = stageOf(s.battle);
    if (st === 'setup') redrawSetup(el);
    else if (st === 'field' && R.P) { R.info = battleInfo(s.battle); R.view.see(s.battle, R.info); R.view.set(look()); hud(); }
  },
  unmount() { stop(); if (!S || !S.battle) { audio.bed('none'); freeArt(); } },
});

// Leaving the app stops the clock and keeps the moment
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden' || !R.P || !S || !S.battle || S.battle.res) return;
  if (!R.paused) { R.paused = true; R.note = 'You left in the middle of the fight.'; hud(); }
  keep();
});

// Turned on its side the phone shows only a line that asks to be turned back: nobody may fight beneath it unseen
const lying = globalThis.matchMedia ? matchMedia('(orientation: landscape) and (max-height: 519px)') : null;
if (lying && lying.addEventListener) lying.addEventListener('change', e => { if (e.matches && R.P && S && S.battle && !S.battle.res && !R.paused) { R.paused = true; R.note = 'Paused while the phone was turned.'; hud(); keep(); } });

// ---------------------------------------------------------------------------------------------
// Commands
const setupEl = () => document.querySelector('#battle .bs');
const shake = el => { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
const DO = {
  lane([l]) {
    mem().lane = Number(l); audio.cue('tap'); saveU(); R.still = performance.now() + 2600;
    const L = R.info.lanes[l], f = L.front[1] || L.support[1], b = L.front[1] && L.support[1];
    if (R.view) R.view.lane(Number(l));
    if (f && !R.info.warning) tell(['On the left: ', 'In the centre: ', 'On the right: '][l] + (f.title || f.name) + ', ' + f.men + ' men' + (b ? ', ' + b.name.toLowerCase() + ' behind' : '') + '.' + (L.walled && L.walled[1] ? ' The wall helps them.' : f.trait ? ' ' + f.trait.charAt(0).toUpperCase() + f.trait.slice(1) + '.' : ''), 2600);
    hud();
  },
  bar: ([s]) => tell(Number(s) ? R.info.sides[1].dead ? 'Empty this bar and they come apart.' : 'Empty this bar and they break.' : 'When this bar is empty, your army breaks.', 3200, false, true),        // asked for, so it may take the place of the advice for a moment
  all() { const b = R.P && R.P.bt; if (!b) return; b.classList.remove('first', 'plain'); audio.cue('tap'); R.dirty = true; render(); if (R.view) requestAnimationFrame(() => R.view && R.view.fit()); },
  look: () => { const w = R.info && R.info.warning; if (w && w.lane !== null) DO.lane([w.lane]); },
  order([k], el) {
    const B = S.battle, l = mem().lane;
    if (B.res) return;
    const b = orders(B).lanes[l][k];
    if (!b.ready) { shake(el); audio.cue('deny'); tell(whyNot(b, k), 2600, true); hud(); return; }
    const whole = k === 'courage', r = dispatch({ type: 'battle.order', o: k, lane: l });
    if (!r || !r.ok) return;
    if (R.view) R.view.order(k, l);
    if (R.waits) { R.waits = R.paused = false; R.note = ''; }
    if (el) { el.classList.remove('given'); void el.offsetWidth; el.classList.add('given'); }
    audio.cue('tap');
    tell(whole ? 'The whole line: courage.' : LANE[l] + ': ' + b.label.toLowerCase() + '.' + (k === 'firestorm' && R.info.lanes[l].melee ? ' It will burn a few of yours too.' : ''));
    R.info = battleInfo(S.battle); R.still = performance.now() + 1500; hud();
  },
  pause: () => { if (S.battle.res) return; R.paused = !R.paused; R.waits = false; R.note = ''; R.still = 0; audio.cue('tap'); if (R.paused) keep(); hud(); },
  speed: () => { const m = mem(); m.speed = m.speed === 1 ? 2 : 1; audio.cue('tap'); saveU(); hud(); },
  leave() {
    if (S.battle.res) return;
    const mortal = R.info.mortal, was = R.paused; R.paused = true; hud();
    const on = () => { R.paused = was; hud(); }, captains = { label: 'Leave it to the captains', run: hand };
    dialog(mortal ? { title: 'Leave it to the captains?', text: 'They will fight it out without you, and you will see only how it ended. They burn no ember.', acts: [captains, { label: 'Fight on', run: on }] }
      : { title: 'Sound the retreat?', text: 'Companies in the melee will be cut down as they turn. The field is lost.', acts: [{ label: 'Sound the retreat', kind: 'danger', run: retreat }, captains, { label: 'Fight on', run: on }] });
  },
  captains: () => dialog({ title: 'Leave it to the captains?', text: 'They will fight it out without you, and you will see only how it ended. They burn no ember.', acts: [{ label: 'Leave it to them', run: hand }, { label: 'Fight on' }] }),
  // before the fight
  news: () => { mem().news = S.seed + '/' + S.t; audio.cue('horn'); saveU(); render(); },
  slot([pos]) {
    const D = lineup(S.battle), here = ({ f: D.front, s: D.support, r: D.reserve })[pos[0]][Number(pos[1])], has = here !== null && here !== undefined, from = R.lift;
    if (!from) { if (has) { R.lift = pos; audio.cue('tap'); } } else {
      R.lift = null;
      if (from !== pos) { const r = dispatch({ type: 'battle.layout', slots: moved(D, from, pos) }); if (r && r.ok) audio.cue('march', { gain: 0.6 }); }
    }
    if (setupEl()) redrawSetup(setupEl());
  },
  form: ([id]) => { R.lift = null; const r = dispatch({ type: 'battle.layout', preset: id }); if (r && r.ok) audio.cue('march', { gain: 0.6 }); },
  begin() { R.begun = true; R.lift = null; const r = dispatch({ type: 'battle.begin' }); if (!r || !r.ok) R.begun = false; else audio.cue('drum'); },
  auto: () => dialog({ title: 'Let your captains fight it?', text: 'You will see only how it ended.', acts: [{ label: 'Let them command', run: hand }, { label: 'Go back' }] }),
  withdraw: () => dialog({ title: 'Withdraw?', text: 'Your army leaves the field without a fight. The ground is theirs.', acts: [{ label: 'Withdraw', kind: 'danger', a: { type: 'battle.retreat' } }, { label: 'Stay' }] }),
};
function hand() { R.ended = 0; R.handed = true; const r = dispatch({ type: 'battle.auto' }); if (r && r.ok) audio.cue('march'); else R.handed = false; }
function retreat() {
  R.ended = performance.now();                      // hold the field a moment, so the turn is seen before it is counted
  const r = dispatch({ type: 'battle.retreat' });
  if (r && r.ok && S.battle && S.battle.res && R.P) { R.info = battleInfo(S.battle); R.view.see(S.battle, R.info); finish(); } else R.ended = 0;
}
command('bt', ([verb, ...args], el) => { if (S && S.battle && DO[verb]) DO[verb](args, el); });

// ---------------------------------------------------------------------------------------------
// After a conquest: one choice, asked with the same card as every matter at court. The engine gives the options with k
// for their key; the shared card calls it id, and its taps are renamed so that they reach this card and not the court.
function conquest() {
  const a = ask('aftermathInfo', null, S);
  return a && a.options ? { id: 'conquest', speaker: 'player', speakerName: a.sub || '', title: a.title, scene: a.scene || 'burning', text: a.text, urgent: true, seal: 'Seal this choice',
    options: a.options.map(o => ({ id: o.k, label: o.label, hint: o.hint, chips: o.chips || [], expects: o.expects || [], off: o.off, warn: [].concat(o.warn || []).map(w => (typeof w === 'string' ? { text: w, tone: 'warn' } : w)) })) } : null;
}
const mine = html => html.replace(/data-u="pick:/g, 'data-u="cq:pick:').replace(/data-u="seal"/g, 'data-u="cq:seal"');
let picked = null;
function conquestHtml(s) { const d = conquest(); return d ? mine(decisionCard(d, { pick: picked, charge: s.opts && s.opts.sigil, asks: 'explain' })) : '<article class="stagecard"></article>'; }
card({ id: 'conquest', kind: 'flow', node: 'card', key: s => String(s.aftermath && s.aftermath.p), render: conquestHtml, mount() { audio.bed('table'); }, unmount() { picked = null; } });
command('cq', ([verb, k]) => {
  const d = conquest(), el = document.querySelector('#card .stagecard');
  if (!d || !el) return;
  if (verb === 'pick') {
    picked = picked === k ? null : k; audio.cue('tap');
    if (choose(el, d, picked)) { const b = el.querySelector('.foot [data-u="seal"]'); if (b) b.dataset.u = 'cq:seal'; } else render();
  } else if (verb === 'seal' && picked) {
    const at = el.querySelector('.option.on'), choice = picked;
    dispatch({ type: 'aftermath', k: choice }, { first: () => { audio.cue('seal'); return at ? fx.stamp(at, seal('crown', { size: 64, charge: S.opts && S.opts.sigil }), 4) : null; } });
  }
});
