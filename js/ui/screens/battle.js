// The battle card: setup, the fight and the aftermath, and the choice that follows a conquest. It reads S.battle and
// nothing else, so it can be closed at any moment and opened again at the same one. The clock lives here: ten steps of
// the simulation a second at 1x, with the field drawn between them (js/ui/battleview.js).
import { S, U, settings, card, command, dispatch, dialog, keep, render, saveU, toast } from '../app.js';
import { ask } from '../../engine-entry.js';
import { audio } from '../audio.js';
import * as fx from '../fx.js';
import { decisionCard, choose, seal } from '../dom.js';
import { createView } from '../battleview.js';
import { battleInfo, lineFor, lineRank, finished, orders, lineup, about, seen, step, TICK } from '../battle/link.js';
import { hudHtml, grip, paint } from '../battle/hud.js';
import { setupHtml, setupBody, moved, afterHtml, newsHtml } from '../battle/pages.js';

// The page may already link the battle's stylesheet; until index.html does, it is brought in here, long before it is needed.
if (!document.querySelector('link[href*="battle.css"]')) {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet'; sheet.href = new URL('../../../css/battle.css', import.meta.url).href;
  document.head.appendChild(sheet);
}

// What belongs to this sitting and is not worth saving
const R = { view: null, off: null, P: null, info: null, paused: true, note: '', acc: 0, ended: 0, lift: null, line: null, said: null, warned: null, clash: 0, dirty: false };
// What has happened elsewhere is read before the line is drawn up, once, and stays read after a reload
const unread = B => !!(B.about && B.about.news) && mem().news !== S.seed + '/' + S.t;
const stageOf = B => (B.phase === 'deploy' ? (unread(B) ? 'news' : 'setup') : B.res && !R.ended ? 'after' : 'field');
const mem = () => { if (!U.battle) U.battle = { lane: 1, speed: 1 }; return U.battle; };
const look = () => ({ owners: ['player', about(S.battle).foe], charge: S.opts && S.opts.sigil, calm: fx.calm() });

function stop() {
  if (R.off) { R.off(); R.off = null; }
  if (R.view) { R.view.destroy(); R.view = null; }
  if (R.fitted) { R.fitted.disconnect(); R.fitted = null; }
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
function mountSetup(el) {
  R.lift = null; R.info = known(battleInfo(S.battle));
  R.view = createView(el.querySelector('canvas'), look());
  R.view.start(S.battle, R.info);
  watch(el.querySelector('canvas'));
  R.off = fx.frame(dt => { if (R.view) R.view.frame(dt / 1000, 1, { quiet: true }); });
  audio.bed('wind');
}
function redrawSetup(el) {
  const box = el.querySelector('.bs-in'), html = setupBody(S.battle, battleInfo(S.battle), R.lift);
  if (box._html !== html) { box._html = html; box.innerHTML = html; }
  if (R.view) { R.info = known(battleInfo(S.battle)); R.view.step(S.battle, R.info, []); }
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
  const m = mem(), said = R.said && performance.now() < R.said.until ? R.said.text : '';
  paint(R.P, R.info, orders(S.battle), { lane: m.lane, speed: m.speed, paused: R.paused && !S.battle.res, note: R.note, help: settings.lessons !== false, ticker: R.line ? R.line.text : '', said });
}
function tell(text, ms) { R.said = { text, until: performance.now() + (ms || 1700) }; R.dirty = true; }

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
    case 'wall': cue('wall', 1); break;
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
  for (const e of r.ev) { const t = e.k === 'telegraph' ? null : lineFor(B, e); if (t) say(t, lineRank[e.k] || 1); }
  sounds(r.ev);
  const w = R.info.warning;
  if (w && w.id !== R.warned) { R.warned = w.id; if (settings.battlePause && R.info.sides[0].led) { R.paused = true; R.note = 'A warning. Answer it, then resume.'; keep(); } }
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
function loop(dt) {
  const B = S && S.battle;
  if (!B || !R.view) return;
  const m = mem(), halted = R.paused || U.sheets.length > 0 || document.getElementById('battle').inert, live = !halted && !B.res;
  if (live) { R.acc += dt * m.speed; for (let n = 0; R.acc >= TICK && n < 4 && !S.battle.res && !R.paused; n++) { R.acc -= TICK; tick(); } if (R.acc > TICK * 4) R.acc = 0; }
  if (R.said && performance.now() > R.said.until) { R.said = null; R.dirty = true; }
  if (R.dirty) { R.dirty = false; hud(); }
  R.view.frame(dt / 1000 * (live ? m.speed : 1), S.battle.res ? 1 : Math.min(1, R.acc / TICK), { lane: m.lane, still: halted && !S.battle.res, quiet: !!S.battle.res });
  if (R.ended && performance.now() - R.ended > (fx.calm() ? 1500 : 2400)) { R.ended = 0; render(); }
}
function mountField(el) {
  const B = S.battle, fresh = R.begun === true;
  R.begun = false; R.acc = 0; R.line = null; R.said = null; R.warned = null; R.lift = null;
  R.paused = !fresh; R.note = fresh ? '' : 'You left in the middle of the fight.';
  R.info = battleInfo(B); R.warned = R.info.warning ? R.info.warning.id : null;
  R.P = grip(el);
  R.view = createView(R.P.canvas, look());
  R.view.start(B, R.info);
  watch(R.P.canvas);
  say(fresh ? 'They are forming up. Give your first orders.' : 'The field is as you left it.', 0);
  hud();
  R.off = fx.frame(loop);
  audio.bed('battle');
}

// ---------------------------------------------------------------------------------------------
function mountAfter(el) {
  audio.bed('wind');
  if (fx.calm()) return;
  const cells = Array.from(el.querySelectorAll('.ba-now')).map((n, i) => ({ n, from: Number(n.dataset.from), to: Number(n.dataset.to), at: 260 + i * 120 }));
  cells.forEach(c => { c.n.textContent = c.from; });
  let t = 0;
  R.off = fx.frame(dt => { t += dt; let live = false; for (const c of cells) { const q = Math.max(0, Math.min(1, (t - c.at) / 900)); c.n.textContent = Math.round(c.from + (c.to - c.from) * (1 - Math.pow(1 - q, 3))); if (q < 1) live = true; } if (!live && R.off) { R.off(); R.off = null; } });
}

card({
  id: 'battle', kind: 'cinema', node: 'battle',
  key: s => stageOf(s.battle) + ':' + s.battle.units.length + (s.battle.about && s.battle.about.at ? s.battle.about.at : ''),
  render(s) {
    const B = s.battle, st = stageOf(B);
    if (st === 'news') return newsHtml(B);
    if (st === 'setup') return setupHtml(B, battleInfo(B), null);
    if (st === 'after') return afterHtml(B, finished(B));
    return hudHtml(battleInfo(B), about(B), { charge: s.opts && s.opts.sigil });
  },
  mount(el, s) { stop(); const st = stageOf(s.battle); (st === 'news' ? () => audio.bed('north') : st === 'setup' ? mountSetup : st === 'after' ? mountAfter : mountField)(el); },
  update(el, s) {
    const st = stageOf(s.battle);
    if (st === 'setup') redrawSetup(el);
    else if (st === 'field' && R.P) { R.info = battleInfo(s.battle); R.view.see(s.battle, R.info); R.view.set(look()); hud(); }
  },
  unmount() { stop(); if (!S || !S.battle) audio.bed('none'); },
});

// Leaving the app stops the clock and keeps the moment
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden' || !R.P || !S || !S.battle || S.battle.res) return;
  if (!R.paused) { R.paused = true; R.note = 'You left in the middle of the fight.'; hud(); }
  keep();
});

// ---------------------------------------------------------------------------------------------
// Commands
const setupEl = () => document.querySelector('#battle .bs');
const shake = el => { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
const DO = {
  lane: ([l]) => { mem().lane = Number(l); audio.cue('tap'); saveU(); hud(); },
  look: () => { const w = R.info && R.info.warning; if (w && w.lane !== null) DO.lane([w.lane]); },
  order([k], el) {
    const B = S.battle, l = mem().lane;
    if (B.res) return;
    const b = orders(B).lanes[l][k];
    if (!b.ready) { shake(el); audio.cue('deny'); tell(b.off || 'Not ready yet.'); hud(); return; }
    const whole = k === 'courage', r = dispatch({ type: 'battle.order', o: k, lane: l });
    if (!r || !r.ok) return;
    if (R.view) R.view.order(k, l);
    if (el) { el.classList.remove('given'); void el.offsetWidth; el.classList.add('given'); }
    audio.cue('tap');
    tell(whole ? 'The whole line: courage.' : LANE[l] + ': ' + b.label.toLowerCase() + '.');
    R.info = battleInfo(S.battle); hud();
  },
  pause: () => { if (S.battle.res) return; R.paused = !R.paused; R.note = ''; audio.cue('tap'); if (R.paused) keep(); hud(); },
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
  auto: () => dialog({ title: 'Let your captains fight it?', text: 'You will see only how it ended.', acts: [{ label: 'Let them fight', run: hand }, { label: 'Go back' }] }),
  withdraw: () => dialog({ title: 'Withdraw?', text: 'Your army leaves the field without a fight. The ground is theirs.', acts: [{ label: 'Withdraw', kind: 'danger', a: { type: 'battle.retreat' } }, { label: 'Stay' }] }),
};
function hand() { R.ended = 0; const r = dispatch({ type: 'battle.auto' }); if (r && r.ok) audio.cue('march'); }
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
    options: a.options.map(o => ({ id: o.k, label: o.label, hint: o.hint, chips: o.chips || [], off: o.off, warn: [].concat(o.warn || []).map(w => (typeof w === 'string' ? { text: w, tone: 'warn' } : w)) })) } : null;
}
const mine = html => html.replace(/data-u="pick:/g, 'data-u="cq:pick:').replace(/data-u="seal"/g, 'data-u="cq:seal"');
let picked = null;
function conquestHtml(s) { const d = conquest(); return d ? mine(decisionCard(d, { pick: picked, charge: s.opts && s.opts.sigil })) : '<article class="stagecard"></article>'; }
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
