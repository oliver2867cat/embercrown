// The app shell: what is on screen, how a tap becomes an action, what is remembered. How to add to it:
//
//   screen({ id: 'court', title, icon, badge(S, U) -> { count } | { dot: true } | null, render(S, U) -> html, mount?, update?, unmount? })
//   sheet({ id, size: 'half' | 'full', title(S, args) | text, sub?, render(S, U, args) -> html, foot?(S, U, args) -> html, over: true if it
//           may open over a card, mount?, unmount? })
//   card({ id, kind: 'flow' | 'cinema', node: 'card' | 'battle', key?(S, U), render(S, U) -> html, mount?(el, S, U), update?(el, S, U), unmount? })
//   command('verb', (args, el) => ...)       a new data-u verb;  dialogDef('id', (arg) => ({ title, text, chips, acts }))
// Registering an id again replaces it. When a card's or screen's key has not changed, update() is called if there is one;
// otherwise the HTML is compared and only replaced when it differs, so nothing flickers.
//
// S, U and settings are live bindings: import { S, U } and read them when needed, never keep a copy.
import { E, ask } from '../engine-entry.js';
import { store } from './store.js';
import { audio } from './audio.js';
import * as fx from './fx.js';
import { esc, say, num, signed, countWord, icon, sigil, seal, btn, iconBtn, chips, foot, settle, choose, tap, para, watchPictures, LOOKS } from './dom.js';
import { useSigns, met } from './signs.js';
import { useWords, read } from './words.js';

export let S = null, U = null, settings = null;
export let problem = null;                       // why a stored save could not be opened, for the title screen
export const TABS = ['map', 'court', 'realm', 'host', 'envoys'];

const screens = Object.create(null), sheets = Object.create(null), cards = Object.create(null), verbs = Object.create(null), dialogs = Object.create(null);
export const screen = d => { screens[d.id] = d; };
export const sheet = d => { sheets[d.id] = d; };
export const card = d => { cards[d.id] = d; };
export const command = (verb, fn) => { verbs[verb] = fn; };
export const dialogDef = (id, fn) => { dialogs[id] = fn; };
const heard = [];                                  // told after every render: the lesson bubble follows its target this way
export const afterRender = fn => { heard.push(fn); };
export const has = (kind, id) => !!({ screen: screens, sheet: sheets, card: cards }[kind][id]);

const $ = id => document.getElementById(id);
const AWAY = 10 * 60 * 1000;                      // after this long, half-read sheets are noise and are closed
let stage, onFatal = null, busy = false, drawn = { card: null, screen: null }, openDialog = null, opener = null;

// ---------------------------------------------------------------------------------------------
// What the interface remembers. Losing it loses nothing of the reign.
export function freshU(seed, seen) {
  return { v: 1, reign: seed || null, at: Date.now(), tab: 'map', seg: { court: 'docket', realm: 'overview' }, scroll: {}, map: null, sheets: [], card: null, pick: null,
    seenAct: seen ? seen.act : 0, seenRank: seen ? seen.rank : 0, seen: {}, lastReport: null, slide: 0, battle: { lane: 1, speed: 1 }, draft: null, title: false };
}
const DEFAULTS = { sound: false, bed: false, text: 'standard', contrast: false, motion: null, battlePause: null, lessons: true, lessonsDone: false, tips: {}, signs: {}, words: {}, exact: false, heard: false, openingSeen: false, tableSeen: false };
let uTimer = 0;
export function saveU(now) {
  if (!U) return;
  U.at = Date.now();
  clearTimeout(uTimer);
  if (now) store.putUI(U); else uTimer = setTimeout(() => store.putUI(U), 300);
}
export function set(name, value) {
  settings[name] = value;
  store.putSettings(settings);
  applySettings();
}
function applySettings() {
  const d = document.documentElement.dataset, put = (k, v) => { if (v) d[k] = v; else delete d[k]; };
  put('text', settings.text === 'large' && 'large');
  put('contrast', settings.contrast && 'high');
  put('motion', settings.motion === true ? 'calm' : settings.motion === false ? 'full' : '');
  audio.set({ sfx: !!settings.sound, ambience: !!(settings.sound && settings.bed) });
  useSigns(settings.signs, !settings.exact);
  useWords(settings.words);
}

// ---------------------------------------------------------------------------------------------
// The one rule for what is on screen. Worked out from the saved state at every render, so closing the app at any
// moment can neither skip a consequence nor show one twice. The first line that is true wins.
export function matter() {                        // index in S.court of the matter on the table now, or -1
  const list = (S && S.court) || [], urgent = list.findIndex(c => c.urgent);
  return urgent >= 0 ? urgent : U.card ? list.findIndex(c => c.id === U.card || c.id + ' ' + (c.ctx || {}).p === U.card) : -1;      // two towns can bring the same matter
}
// The opening comes before the first matter of a reign, and the four at the table are shown before they first speak: to everybody once,
// and again in a later reign unless the lessons are off. (js/ui/screens/opening.js)
const told = flag => settings.lessons === false && !!settings[flag];
// Before the first matter of every reign; and once, late, for whoever began before there was an opening to read.
const opens = () => !!cards.opening && U.opening !== 'done' && (S.t === 0 && !(S.chose && S.chose.crown_weight) ? !told('openingSeen') : S.t <= 3 && !settings.openingSeen);
const meets = i => !!cards.table && S.court[i].id === 'first_council' && !U.table && !told('tableSeen');
export function view() {
  if (U.draft && U.draft.open) return { card: 'newreign' };
  if (!S || U.title) return { card: 'title' };
  if (typeof U.reread === 'number' && cards.opening) return { card: 'opening' };
  if (S.over) return { card: 'ending' };
  if (S.battle) return { card: 'battle' };        // setup, field and aftermath are one card: battle.js reads which from S.battle
  if (S.aftermath) return { card: 'conquest' };
  if (S.outcome) return { card: 'outcome' };
  if (opens()) return { card: 'opening' };
  if (((S.flags && S.flags.act) || 1) > U.seenAct && cards.act) return { card: 'act' };
  if ((S.rank || 0) > U.seenRank && cards.rankup) return { card: 'rankup' };
  if (S.report && cards.report) return { card: 'report' };
  if (S.pendingBattles && S.pendingBattles.length) return { card: 'defend' };
  if (matter() >= 0) return { card: meets(matter()) ? 'table' : 'decision' };
  return { tab: TABS.indexOf(U.tab) >= 0 ? U.tab : 'map' };
}

// ---------------------------------------------------------------------------------------------
export function render() {
  if (!stage || busy) return;
  try { draw(); } catch (e) {
    console.error(e);
    if (onFatal) onFatal(e); else throw e;
  }
}
function fill(node, slot, def, key, was) {
  if (was && was.id === def.id && was.key === key && def.update) { def.update(node.firstElementChild || node, S, U); return was; }
  const html = def.render(S, U);
  if (was && was.id === def.id && was.key === key && was.html === html) return was;
  // laying the same page again is not leaving it: what was chosen on it (the fate of a taken town, say) must still be chosen afterwards
  const same = was && was.id === def.id && was.key === key;
  if (was && !same && was.def.unmount) was.def.unmount();
  node.innerHTML = html;
  node.classList.toggle('turn', !same && !!was && slot === 'card');
  node.classList.remove('arrive');               // a page refilled where it stands must not fade in again
  if (!same) { void node.offsetWidth; node.classList.add('arrive'); laid = performance.now(); }
  settle(node);
  fx.ambient(node);
  if (def.mount) def.mount(node.firstElementChild || node, S, U);
  return { id: def.id, key, html, def };
}
function clear(node, was) {
  if (was && was.def.unmount) was.def.unmount();
  node.innerHTML = '';
}
function draw() {
  const v = view(), def = v.card ? cards[v.card] || cards.waiting : null;
  // An engine card closes whatever the ruler had open; only the menu and its kin may lie over a card.
  U.sheets = (U.sheets || []).filter(s => sheets[s.id] && (!def || sheets[s.id].over)).slice(-2);
  const cinema = !!def && def.kind === 'cinema';
  stage.classList.toggle('has-card', !!def);
  stage.classList.toggle('has-top', !!S && !cinema);
  stage.classList.toggle('has-nav', !def);
  stage.dataset.view = v.card || v.tab;

  const node = def && def.node === 'battle' ? $('battle') : $('card'), other = node === $('card') ? $('battle') : $('card');
  if (drawn.card && (!def || drawn.card.node !== node)) { clear(drawn.card.node, drawn.card.of); drawn.card = null; if (!def) laid = performance.now(); }
  other.hidden = true;
  node.hidden = !def;
  if (def) drawn.card = { node, of: fill(node, 'card', def, v.card + ':' + (def.key ? def.key(S, U) : ''), drawn.card && drawn.card.of) };

  if (S && !cinema) topBar(v);
  if (!def) {
    const sc = screens[v.tab] || screens.placeholder, box = $('screen'), was = drawn.screen, name = v.tab + ':' + (U.seg[v.tab] || '');
    if (was && was.id !== sc.id && was.def.unmount) { was.def.unmount(); drawn.screen = null; }
    drawn.screen = fill(box, 'screen', sc, name, drawn.screen);
    const pane = box.querySelector('.scroll');
    if (pane) { pane.scrollTop = U.scroll[name] || 0; pane.onscroll = () => { U.scroll[name] = pane.scrollTop; saveU(); }; }
    navBar(v.tab);
  }
  $('map').hidden = !!def || v.tab !== 'map';
  $('screen').inert = $('nav').inert = !!def || U.sheets.length > 0;
  drawSheets(!!def);
  for (const fn of heard) fn(v);
  turnPage(v);
}

// ---------------------------------------------------------------------------------------------
// The top bar is updated in place, so that its figures can count.
const STOCKS = [['gold', 'Gold'], ['grain', 'Grain'], ['mat', 'Materials'], ['ember', 'Ember']];
function net(k) {                                 // this season's expected change; the one place that knows ledger()'s shape
  const L = ask('lastEvening', false, S) ? null : ask('ledger', null, S);           // nothing comes in after the last evening
  if (!L) return null;
  const x = L[k] && typeof L[k] === 'object' ? L[k] : null;
  const v = x ? (x.net !== undefined ? x.net : x.total) : L.net ? L.net[k] : L.totals ? L.totals[k] : null;
  return typeof v === 'number' ? Math.round(v) : v && typeof v.net === 'number' ? Math.round(v.net) : null;
}
// What you own is not shown before it can matter: nothing costs anything until the first council, and there a lesson explains the row.
const unspoken = v => S.t === 0 && !!v.card && S.court.some(c => c.id === 'first_council') && !(v.card === 'decision' && (S.court[matter()] || {}).id === 'first_council');
function topBar(v) {
  const top = $('top');
  top.classList.toggle('bare', unspoken(v));
  if (!top.firstElementChild) {
    top.innerHTML = '<button type="button" class="top-date" data-u="sheet:season"><b></b><span></span></button>' + STOCKS.map(s =>
      '<button type="button" class="top-stock" data-stock="' + s[0] + '" data-u="sheet:account:' + s[0] + '">' + '<span class="top-line"><span class="tint" style="color:var(--res-' + s[0] + ')">' + icon(s[0], { size: 18 }) + '</span><b class="figure"></b></span><span class="top-net"></span></button>').join('') +
      iconBtn({ icon: 'menu', label: 'Menu', u: 'sheet:menu', cls: 'top-menu' });
  }
  const tight = stage.classList.contains('narrow') || settings.text === 'large';
  top.querySelector('.top-date b').textContent = E.seasonName(S.t);
  top.querySelector('.top-date span').textContent = 'Year ' + E.yearOf(S.t);
  for (const [k, name] of STOCKS) {
    const cell = top.querySelector('[data-stock="' + k + '"]'), have = S.res ? S.res[k] || 0 : 0, d = net(k);
    fx.count(cell.querySelector('.figure'), have, n => num(n, tight));
    const line = cell.querySelector('.top-net');
    line.textContent = d === null ? '' : signed(d, tight);
    line.className = 'top-net ' + (d > 0 ? 'good' : d < 0 ? 'bad' : '');
    cell.classList.toggle('dry', d !== null && have + d < 0);
    cell.setAttribute('aria-label', name + ' ' + num(have) + (d === null ? '' : ', ' + signed(d) + ' this season'));
  }
}
function navBar(on) {
  const nav = $('nav'), court = (S.court || []).length, hint = ask('advice', [], S).filter(a => (a.level !== 'risk' && a.level !== 'idle') || !repeated(a))[0] || { text: court ? countWord(court) + (court === 1 ? ' matter waits' : ' matters wait') + ' in court.' : ask('advice', [], S).some(a => a.level === 'risk' || a.level === 'idle') ? 'When you are ready, end the season.' : 'All is in hand. End the season.', go: court ? 'tab:court' : 'sheet:seasonend' };
  const locks = ask('locked', {}, S);
  const html = '<div class="strip"><button type="button" class="hint"' + tap({ u: 'go:' + (hint.go || 'sheet:seasonend') }) + '>' + sigil('player', { size: 28, charge: S.opts.sigil }) + '<span>' + esc(hint.text) + '</span></button>' +
    btn({ kind: 'primary', cls: 'season-btn', label: court ? 'Open court' : 'End season', u: court ? 'court' : 'endseason' }) + '</div><div class="tabs" role="tablist">' +
    TABS.map(id => {
      const sc = screens[id] || {}, b = sc.badge ? sc.badge(S, U) : id === 'court' && court ? { count: court } : null, lock = locks[id];
      return '<button type="button" role="tab" class="tab' + (id === on ? ' on' : '') + (lock ? ' locked' : '') + '" aria-selected="' + (id === on) + '"' + tap(lock ? { why: lock } : { u: 'tab:' + id }) + '><span class="tab-mark">' + icon(lock ? 'lock' : id, { size: 24 }) +
        (b && b.count ? '<i class="badge">' + (b.count > 9 ? '9+' : b.count) + '</i>' : b && b.dot ? '<i class="dot"></i>' : '') + '</span><span>' + (id === 'host' ? 'Army' : id.charAt(0).toUpperCase() + id.slice(1)) + '</span></button>';
    }).join('') + '</div>';
  if (nav._html !== html) { nav._html = html; nav.innerHTML = html; }
}

// ---------------------------------------------------------------------------------------------
// Sheets: a parent and at most one child. Ones already open are refilled where they are; new ones rise.
function sheetParts(s) {
  const d = sheets[s.id], args = s.args || [], title = typeof d.title === 'function' ? d.title(S, args) : d.title, sub = typeof d.sub === 'function' ? d.sub(S, args) : d.sub;
  return { d, args, title, head: '<i class="grab"></i><div class="sheet-names"><h2>' + say(title) + '</h2>' + (sub ? '<p>' + say(sub) + '</p>' : '') + '</div>' + (d.help ? iconBtn({ icon: 'info', label: 'Help', u: 'sheet:help:' + d.help }) : '') + iconBtn({ icon: 'close', label: 'Close', u: 'back', cls: 'sheet-x' }),
    body: d.render(S, U, args), foot: d.foot ? d.foot(S, U, args) : foot({ right: btn({ label: U.sheets.indexOf(s) > 0 ? 'Back' : 'Close', wide: true, u: 'back' }) }) };
}
function drawSheets(overCard) {
  const host = $('sheets'), want = U.sheets, have = Array.from(host.querySelectorAll('.sheet:not(.leaving)'));
  host.classList.toggle('over-card', overCard);
  have.forEach((el, i) => { if (!want[i] || el.dataset.key !== want[i].id + ':' + (want[i].args || []).join(':')) dropSheet(el, want.length > i); });
  want.forEach((s, i) => {
    const key = s.id + ':' + (s.args || []).join(':'), p = sheetParts(s);
    let el = have[i] && have[i].isConnected && !have[i].classList.contains('leaving') && have[i].dataset.key === key ? have[i] : null;
    const html = p.head + p.body + p.foot;
    if (el && el._html === html) return;
    if (el) {
      const at = el.querySelector('.sheet-body').scrollTop;
      el.querySelector('.sheet-head').innerHTML = p.head;
      el.querySelector('.sheet-body').innerHTML = p.body;
      el.querySelector('.foot').outerHTML = p.foot;
      el.querySelector('.sheet-body').scrollTop = at;
    } else {
      el = document.createElement('section');
      el.className = 'sheet ' + (p.d.size || 'full') + (i ? ' child' : '');
      el.dataset.key = key;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-label', p.title);
      el.tabIndex = -1;
      el.innerHTML = '<header class="sheet-head">' + p.head + '</header><div class="sheet-body">' + p.body + '</div>' + p.foot;
      el._born = performance.now();
      host.insertBefore(el, $('dialog'));
      el.focus({ preventScroll: true });
    }
    el._html = html;
    el._def = p.d;
    settle(el);
    if (p.d.mount) p.d.mount(el, S, U, p.args);
  });
  $('scrim').classList.toggle('on', want.length > 0 || !!openDialog);
  $('card').inert = $('battle').inert = want.length > 0 || !!openDialog;
}
function dropSheet(el, swapped) {
  if (el._def && el._def.unmount) el._def.unmount(el);
  el.classList.add('leaving');
  if (swapped || fx.calm()) el.remove(); else setTimeout(() => el.remove(), 240);
}
export function openSheet(id, ...args) {
  if (!sheets[id]) { toast('Nothing has been set down here yet.'); return; }
  if (!U.sheets.length) opener = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.u : null;
  const at = U.sheets.findIndex(s => s.id === id);
  U.sheets = at >= 0 ? U.sheets.slice(0, at) : U.sheets.slice(0, 1);
  U.sheets.push({ id, args });
  audio.cue('open');
  saveU(); render();
}
export function closeSheets(all) {
  if (!U.sheets.length) return;
  U.sheets = all ? [] : U.sheets.slice(0, -1);
  audio.cue('close');
  saveU(); render();
  if (!U.sheets.length && opener) { const el = stage.querySelector('[data-u="' + opener.replace(/"/g, '') + '"]'); if (el) el.focus({ preventScroll: true }); opener = null; }
}
// Dragging the head moves a sheet; letting go low, or quickly, closes it.
function dragSheets(host) {
  let d = null;
  host.addEventListener('pointerdown', e => {
    const head = e.target.closest('.sheet-head');
    if (!head || e.target.closest('button')) return;
    const el = head.parentElement;
    d = { el, y: e.clientY, t: performance.now(), dy: 0, v: 0 };
    el.classList.add('held');
    try { head.setPointerCapture(e.pointerId); } catch (x) { /* the finger has already gone */ }
  });
  host.addEventListener('pointermove', e => {
    if (!d) return;
    const dy = Math.max(0, e.clientY - d.y), t = performance.now();
    d.v = (dy - d.dy) / Math.max(1, t - d.t); d.dy = dy; d.t = t;
    d.el.style.transform = 'translate3d(0,' + dy + 'px,0)';
  });
  const end = () => {
    if (!d) return;
    const { el, dy, v } = d;
    d = null;
    el.classList.remove('held');
    if (dy > el.offsetHeight / 4 || (v > 0.6 && dy > 24)) { el.style.setProperty('--from', dy + 'px'); el.style.transform = ''; closeSheets(true); } else el.style.transform = '';
  };
  host.addEventListener('pointerup', end);
  host.addEventListener('pointercancel', end);
}

// ---------------------------------------------------------------------------------------------
// Dialogs: { title, text, chips, acts: [{ label, kind, a, u, run, hold }] }, the way back last and nearest the thumb.
let before = null;
export function dialog(d) {
  openDialog = d;
  before = document.activeElement;
  const el = $('dialog');
  el.innerHTML = '<div class="dialog-in" role="alertdialog" aria-modal="true" aria-label="' + esc(d.title) + '"><h2>' + say(d.title) + '</h2>' + para(d.text) + (d.chips ? chips(d.chips) : '') +
    '<div class="dialog-acts">' + d.acts.map((a, i) => btn({ label: a.label, kind: a.kind || 'secondary', wide: true, hold: a.hold, u: 'dlg:' + i })).join('') + '</div></div>';
  el.hidden = false;
  $('scrim').classList.add('on', 'high'); $('stage').classList.add('asked');
  $('card').inert = true;
  const list = el.querySelectorAll('button');
  list[list.length - 1].focus({ preventScroll: true });
  audio.cue('open');
}
export function closeDialog() {
  if (!openDialog) return;
  openDialog = null;
  $('dialog').hidden = true;
  $('dialog').innerHTML = '';
  $('scrim').classList.remove('high'); $('stage').classList.remove('asked');
  render();
  if (before && before.isConnected) before.focus({ preventScroll: true });
}
verbs.dlg = ([i]) => {
  const a = openDialog && openDialog.acts[Number(i)];
  closeDialog();
  if (!a) return;
  if (a.run) a.run(); else if (a.a) dispatch(a.a); else if (a.u) run(a.u); else audio.cue('back');
};
verbs.confirm = ([id, ...rest]) => { if (dialogs[id]) { const d = dialogs[id](rest.join(':')); if (d) dialog(d); } };

// A toast says what just happened. It lies just above the foot of whatever is on top, so that it never covers a title, a way out
// or the tabs; it lets every tap through (only its own Undo takes one); and it goes when the page it speaks of goes.
let laid = 0, last = { x: 0, y: 0, t: -1e9 };     // when the page last changed, and the last tap: see the listener in start()
let toastTimer = 0, toastPage = null, page = '';
const QUIET = ['ending', 'act', 'rankup', 'report', 'title'];      // pages over which nothing is said
function turnPage(v) {
  page = [v.card || v.tab + ':' + (U.seg[v.tab] || ''), v.card && drawn.card ? drawn.card.of.key : '', JSON.stringify((U.sheets || []).map(s => [s.id, s.args]))].join('|');
  if ((toastPage !== null && toastPage !== page) || QUIET.indexOf(v.card) >= 0) hush(); else placeToast(v);
}
function hush() { clearTimeout(toastTimer); toastPage = null; $('toasts').innerHTML = ''; }
function placeToast(v) {
  const el = $('toasts');
  if (!el.firstElementChild) return;
  const card = v.card && cards[v.card], h = stage.clientHeight, sh = Array.from($('sheets').querySelectorAll('.sheet:not(.leaving)')).pop(), below = (root, sel) => { const f = root.querySelector(sel); return f ? f.offsetTop : null; };
  let low = null;
  if (sh) low = sh.offsetHeight < h * 0.75 ? sh.offsetTop : sh.offsetTop + (below(sh, '.foot') || sh.offsetHeight - 60);
  else if (card) { const f = card.node === 'battle' ? null : below($('card'), '.foot'); low = f === null ? null : $('card').offsetTop + f; } else { const s = $('screen').querySelector('.mp:not([hidden])'), low_ = $('nav').offsetTop; low = s && s.offsetHeight ? s.getBoundingClientRect().top - stage.getBoundingClientRect().top : low_; }
  if (openDialog) low = Math.min(low || h, $('dialog').offsetTop);
  el.style.bottom = low === null ? '' : h - low + 8 + 'px';
}
export function toast(text, tone, undo) {
  const el = $('toasts');
  clearTimeout(toastTimer);
  toastPage = null;
  setTimeout(() => { if (el.firstElementChild) toastPage = page; }, 0);      // what is drawn by the same tap is still the page it speaks of
  el.innerHTML = '<div class="toast ' + esc(tone || 'neutral') + '" role="status"><i></i><span>' + say(text) + '</span>' + (undo ? btn({ kind: 'quiet', label: undo.label || 'Undo', u: undo.u || undo }) : '') + '</div>';
  placeToast(view());
  toastTimer = setTimeout(hush, undo ? (undo.label ? 9000 : 4200) : Math.max(2800, 1200 + text.length * 48));
}

// ---------------------------------------------------------------------------------------------
// An action: rules first, then the save, and only then anything that moves. o: { still: no save (the battle clock),
// first: () => Promise that plays on the old page before the new one is drawn }
let lost = false;                                 // this phone kept the reign until now, and no longer does: said once, after the next act
const TELLS = ['report', 'outcome', 'battle', 'ending', 'act', 'rankup', 'decision', 'conquest'];
// What the ruler ought to see to before the season ends, less whatever was read out at the end of a season not long ago: a line of
// advice is given once, not every season. What could end the reign is said every time.
const AGAIN = { risk: 1, idle: 6 };
function repeated(a) {
  const was = (U.told || {})[a.id];
  return !!was && S.t > was.t && S.t - was.t <= AGAIN[a.level] && (a.level === 'idle' || was.text === a.text) && !ask('dangers', [], S).some(d => d.fatal && d.id === a.id);
}
export const pressing = () => ask('advice', [], S).filter(a => (a.level === 'risk' || a.level === 'idle') && !repeated(a));
export function dispatch(a, o) {
  const opt = o || {};
  if (busy || !S) return null;
  if (a.type === 'endSeason') store.keepSpare();
  const t = S.t, open = a.type === 'endSeason' ? pressing() : [], r = E.act(S, a);
  if (r.err) {
    if (r.bug) console.warn(r.bug);
    audio.cue('deny');
    toast(r.err, 'warn');
    return r;
  }
  if (S.t !== t) { for (const x of open) U.told = Object.assign({}, U.told, { [x.id]: { t, text: x.text } }); U.sheets = []; delete U.scroll['court:docket']; if (U.map) U.map.to = null; }     // a new season starts with a clear table
  if (!opt.still) keep();
  const after = () => {
    const said = r.ev.filter(e => e.t === 'toast'), v = view().card;
    for (const e of r.ev) if (e.t === 'cue') audio.cue(e.id, e);
    if (S.t !== t) { fx.curtain(stage, { from: E.seasonName(t), to: E.seasonName(S.t), sub: 'Year ' + E.yearOf(S.t) }); }
    render();
    // the news, an outcome, a battle and the last pages say it themselves
    if (said.length && S.t === t && TELLS.indexOf(v) < 0) toast(said.slice(-2).map(e => e.text).join(' '), (said.filter(e => e.tone === 'bad')[0] || said[said.length - 1]).tone);
    if (lost && !S.battle && !S.over) {
      lost = false;
      dialog({ title: 'This reign is not being saved', text: 'This phone will not keep it. Take a save code from the menu before you close the game, or what you do from here on is lost.', acts: [{ label: 'Take a save code', kind: 'primary', u: 'sheet:savecode' }, { label: 'Go on' }] });
    }
  };
  if (!opt.first) { after(); return r; }
  busy = true;
  stage.classList.add('busy');
  Promise.resolve(opt.first()).catch(() => {}).then(() => { busy = false; stage.classList.remove('busy'); after(); });
  return r;
}
// A scene that comes back is seen another way each time it does (dom.js art, look). The way it is seen stays with the page.
export function lookOf(key, scene) {
  const L = U.looks || (U.looks = { key: '', v: 0, n: {} });
  if (L.key !== key) { L.n[scene] = (L.n[scene] || 0) + 1; L.v = (L.n[scene] - 1) % LOOKS; L.key = key; saveU(); }
  return L.v;
}
export function keep() {
  if (!S) return;
  const had = store.state.kept;
  if (store.putReign(S)) lost = false; else if (had) lost = true;      // a copy that never could save has been told on the title page
  saveU();
}
// Put a reign on the table: a new one, a pasted one, or the spare.
export function enthrone(next, isNew) {
  S = next;
  problem = null;
  U = freshU(S.seed, isNew ? null : { act: (S.flags && S.flags.act) || 1, rank: S.rank || 0 });
  if (settings.battlePause === null) set('battlePause', S.opts.difficulty === 'story');
  keep(); saveU(true); render();
}

// ---------------------------------------------------------------------------------------------
export function run(text, el) {
  const [verb, ...args] = String(text).split(':');
  if (verbs[verb]) verbs[verb](args, el); else console.warn('no such command: ' + text);
}
Object.assign(verbs, {
  tab: ([id]) => {
    if (U.tab === id && !U.sheets.length) { const p = $('screen').querySelector('.scroll'); if (p) p.scrollTo({ top: 0, behavior: fx.calm() ? 'auto' : 'smooth' }); return; }
    if (id !== 'map' && U.map) U.map.army = U.map.to = null;      // orders half given on the map are not still waiting there later
    U.tab = id; U.sheets = []; audio.cue('tap'); saveU(); render();
  },
  seg: ([tab, id]) => { U.tab = tab; U.seg[tab] = id; audio.cue('tap'); saveU(); render(); },
  sheet: ([id, ...args]) => openSheet(id, ...args),
  back: () => closeSheets(false),
  close: () => closeSheets(true),
  go: args => { U.sheets = []; run(args.join(':')); },
  court: () => { const m = (S.court || [])[0]; if (m) run('card:' + m.id); },
  endseason: () => { if (ask('blockers', [], S).length || pressing().length) openSheet('seasonend'); else dispatch({ type: 'endSeason' }); },
  card: ([id, p]) => { U.card = p ? id + ' ' + p : id; U.pick = null; U.sheets = []; audio.cue('open'); saveU(); render(); },
  later: () => { U.card = null; U.pick = null; audio.cue('back'); saveU(); render(); },
  pick: ([k]) => {
    const d = ask('courtInfo', [], S)[matter()];
    if (!d) return;
    const now = U.pick && U.pick.id === d.id && U.pick.k === k ? null : k;
    U.pick = now ? { id: d.id, k: now } : null;
    audio.cue('tap');
    saveU();
    const el = $('card').querySelector('.stagecard');
    if (el && choose(el, d, now) && drawn.card) { drawn.card.of.html = null; laid = performance.now(); } else render();      // the answers have moved under the thumb: a double tap is one tap
  },
  nudge: () => {},
  seal: ([how]) => {
    const i = matter(), d = ask('courtInfo', [], S)[i], k = U.pick && U.pick.k;
    if (!d || !k) return;
    const at = $('card').querySelector('.option.on'), turn = (d.id.length * 7) % 13 - 6;
    const r = dispatch(how === 'borrow' ? { type: 'answer', i, k, borrow: true } : { type: 'answer', i, k }, { first: () => { audio.cue('seal'); return at ? fx.stamp(at, seal('crown', { size: 64, charge: S.opts.sigil }), turn) : null; } });
    if (r && r.ok) { const o = d.options.find(x => x.id === k); set('signs', met(o && o.chips)); set('words', read(d.text)); if (o && (o.expects || []).length) set('heard', true); U.card = null; U.pick = null; saveU(true); }
  },
  set: ([name, value]) => {
    const words = { true: true, false: false };
    set(name, value in words ? words[value] : value);
    audio.unlock(); audio.cue('tap'); render();
  },
  fold: (args, el) => { const box = el.closest('.fold'); if (box) { const on = box.classList.toggle('open'); el.setAttribute('aria-expanded', on); } },
});

// A control that cannot act says why. The reason is a toast unless the answers themselves can point at the matter.
function refuse(el) {
  audio.cue('deny');
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  if (el.dataset.alt === 'nudge') { const a = el.closest('.stagecard').querySelector('.answers'); a.classList.remove('nudge'); void a.offsetWidth; a.classList.add('nudge'); return; }
  toast(el.dataset.why, 'warn');
}
function act(el) {
  if (busy) return;
  if (el.getAttribute('aria-disabled') === 'true') { refuse(el); return; }
  const sh = el.closest('.sheet');
  if (sh && performance.now() - sh._born < 320 && !fx.calm()) return;     // a double tap must not act on a sheet still rising
  if (el.dataset.a) { const r = dispatch(JSON.parse(el.dataset.a)); if (r && r.ok && !r.ev.some(e => e.t === 'cue')) audio.cue('tap'); } else if (el.dataset.u) run(el.dataset.u, el);
}
// Acts that end something are held, not tapped: the coal runs along the button while it is kept down.
function holds(root) {
  let h = null;
  const stop = () => { if (h) { clearTimeout(h.timer); h.el.classList.remove('holding'); h = null; } };
  const begin = el => {
    stop();
    const time = Number(el.dataset.hold);
    el.style.setProperty('--hold', time + 'ms');
    el.classList.add('holding');
    h = { el, timer: setTimeout(() => { stop(); act(el); }, time) };
  };
  root.addEventListener('pointerdown', e => { const el = e.target.closest('[data-hold]'); if (el) begin(el); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) root.addEventListener(n, stop, true);
  root.addEventListener('keydown', e => { const el = e.target.closest && e.target.closest('[data-hold]'); if (el && (e.key === 'Enter' || e.key === ' ') && !e.repeat) begin(el); });
  root.addEventListener('keyup', stop);
}

function measure() {
  const w = stage.clientWidth, h = stage.clientHeight;
  stage.classList.toggle('narrow', w < 360);
  stage.classList.toggle('short', h < 700);
  stage.classList.toggle('tiny', h < 620);
}
// Called once by main.js (and by the gallery and tests) with whatever was found on the phone.
export function start(o) {
  settings = Object.assign({}, DEFAULTS, o.settings);
  S = o.S || null;
  problem = o.problem || null;
  onFatal = o.onFatal || null;
  const was = o.U && o.U.v === 1 ? o.U : null;
  if (was && (was.reign === (S ? S.seed : null) || (was.draft && was.draft.open))) {
    U = Object.assign(freshU(S ? S.seed : null), was);
    U.title = false;                               // a cold start goes straight back to the reign
    if (Date.now() - (was.at || 0) > AWAY) { U.sheets = []; U.card = null; U.pick = null; }
  } else {
    U = freshU(S ? S.seed : null, S ? { act: (S.flags && S.flags.act) || 1, rank: S.rank || 0 } : null);
    if (was && was.draft) U.draft = was.draft;
  }
  stage = $('stage');
  watchPictures(document);
  applySettings();
  measure();
  const again = () => { measure(); settle(stage); };
  if (globalThis.ResizeObserver) new ResizeObserver(again).observe(stage);
  // On a cold start the first page is laid before the typefaces are there. Once they have come it is measured again.
  if (document.fonts && document.fonts.load) Promise.all(['400 16px Literata', 'italic 400 16px Literata', '600 16px Literata', '16px Marcellus'].map(f => document.fonts.load(f).catch(() => {}))).then(again);

  // An iPhone unlocks sound only inside a finished tap, and this has to run before the button's own cue.
  globalThis.addEventListener('click', () => audio.unlock(), true);
  document.addEventListener('touchstart', () => {}, { passive: true });    // without a listener Safari never shows :active
  stage.addEventListener('click', e => {
    // the second half of a double tap must not fall on the page that has just come up under the thumb
    const was = last, now = performance.now();
    if (e.detail) { last = { x: e.clientX, y: e.clientY, t: now }; if (now - was.t < 400 && laid >= was.t && Math.hypot(last.x - was.x, last.y - was.y) < 32) return; }
    const el = e.target.closest('[data-a],[data-u],[data-why]');
    if (el && stage.contains(el)) { if (!el.dataset.hold) act(el); return; }
    if (e.target.id === 'scrim') { if (openDialog) run('dlg:' + (openDialog.acts.length - 1)); else closeSheets(true); }
  });
  holds(stage);
  dragSheets($('sheets'));
  const typed = name => e => { const v = view(), top = U.sheets[U.sheets.length - 1], d = top ? sheets[top.id] : v.card && cards[v.card]; if (d && d[name]) d[name](e.target, S, U); };
  stage.addEventListener('input', typed('input'));
  stage.addEventListener('focusout', e => { if (e.target.matches('input,textarea')) { typed('done')(e); setTimeout(() => window.scrollTo(0, 0), 60); } });   // the keyboard leaves the page shifted
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches && e.target.matches('input')) e.target.blur();
    if (e.key === 'Escape') { if (openDialog) run('dlg:' + (openDialog.acts.length - 1)); else closeSheets(false); }
  });
  globalThis.addEventListener('storage', e => {
    if (e.key !== 'embercrown.save' || !e.newValue || !S) return;
    dialog({ title: 'Which reign is the true one?', text: 'This reign has been played somewhere else since you opened it here.',
      acts: [{ label: 'Load the newer reign', run: () => location.reload() }, { label: 'Keep playing this one', run: keep }] });
  });
  render();
}
