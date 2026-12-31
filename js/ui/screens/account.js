// The account: every store line by line, the bank, the Exchange, and the height of the crown. The sums are the rules' own
// (ledger, loanInfo, exchangeInfo, rankInfo): nothing here adds, merges, sorts or remarks on a line.
import { E, ask } from '../../engine-entry.js';
import { sheet, command, dispatch, render, run, saveU, S, U } from '../app.js';
import { audio } from '../audio.js';
import { say as esc, segments, section, btn, foot, chips, meter, notice, icon, mark, stepper, para, tap, price } from '../dom.js';

// index.html may link this stylesheet itself one day; until then it is brought in here, as battle.js does with its own.
if (!document.querySelector('link[href*="realm.css"]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = new URL('../../../css/realm.css', import.meta.url).href;
  document.head.appendChild(link);
}

// What a sheet remembers while it is open lives on its own entry in U.sheets, so it is saved with it and gone with it.
export const open = id => (U.sheets || []).filter(s => s.id === id)[0] || {};
// Act, and step back to the sheet beneath. If the rules refuse, the sheet stays.
export function actAndBack(a) {
  const was = U.sheets;
  U.sheets = was.slice(0, -1);
  const r = dispatch(a);
  if (!r || r.err) { U.sheets = was; render(); }
  return r;
}
export const said = r => { const e = r && r.ok && r.ev.filter(x => x.t === 'toast')[0]; return e ? e.text : ''; };
export const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
export const whole = n => (n < 0 ? '\u2212' : '') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, ',');       // a figure in full: only bars shorten theirs
export const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);

const STORE = { gold: ['Gold', 'In the treasury'], grain: ['Grain', 'In the granaries'], mat: ['Materials', 'In the yards'], ember: ['Ember', 'In the Hearth'] };
export const STOCKS = Object.keys(STORE);
const nextSeason = () => E.seasonName(S.t + 1).toLowerCase();

// Where each line comes from, for whoever taps it. Said plainly, and the same for every line.
const NOTE = {
  gold: { tax: 'What every household owes you. The tax law sets it. Unrest and hard laws eat into it.', markets: 'A share of every sale in your Markets.', ports: 'What ships pay to tie up.', mines: 'Silver, found beside the ore.',
    features: 'Tolls, dues and old rights that come with certain provinces.', trade: 'Carts going both ways with the houses that call you a friend.', tribute: 'Paid by those who have sworn themselves to you.',
    steward: 'What a careful Chancellor finds in the same taxes.', overgrain: 'The granaries were full, so the rest was sold for a little.', overmat: 'The yards were full, so the rest was sold for a little.',
    units: 'Pay for every company, whether it marches or waits.', reach: 'Land far from Cinderfell costs more to govern. The King\u2019s Roads would halve it.', forts: 'Masons and watchmen, for every level of wall.',
    sundries: 'What is too small to be listed by itself.', interest: 'What the Merrow Bank asks each season for the gold you owe.', wool: 'You sold it two years ahead, to owe the bank less. What it would have brought you is theirs until then.', arrears: 'The bank covers what you cannot pay, and adds it to the debt with something on top.' },
  grain: { fields: 'What the fields bring in. Autumn brings most of it, and winter nothing.', fish: 'Boats go out from your Ports in every season.', people: 'Bread for everyone. The ration law sets how much.', host: 'Bread for every company.',
    lack: 'Bread that is needed and is not there. Somebody goes without.', over: 'More than the granaries can hold. It is sold for a little gold.' },
  mat: { yards: 'Timber and cut stone from your Workyards.', mines: 'Ore from your Mines.', kin: 'Sent down by the Stonekin.', over: 'More than the yards can hold. It is sold for a little gold.' },
  ember: { hearth: 'What this Hearth gives each season, for as long as it burns for you.', guard: 'The Emberguard carry a little of it with them.', stones: 'Every Wardstone draws one Ember every other season.', over: 'More than your Hearths can hold is lost.' },
};
function line(k, l, i) {
  const note = (NOTE[k] || {})[l.k], on = open('account').note === k + i;
  const inner = '<span class="acc-name">' + esc(l.label) + '</span><span class="acc-n">' + (l.n < 0 ? '' : '+') + whole(l.n) + '</span>';
  if (!note) return '<div class="acc">' + inner + '</div>';
  return '<button type="button" class="acc' + (on ? ' on' : '') + '" aria-expanded="' + on + '" data-u="note:' + k + ':' + i + '">' + inner + (on ? '<span class="acc-note">' + esc(note) + '</span>' : '') + '</button>';
}
const figure = (label, n, cls) => '<div class="acc ' + (cls || '') + '"><span class="acc-name">' + esc(label) + '</span><span class="acc-n">' + n + '</span></div>';

function bread(g) {
  if (!g.forecast || ask('lastEvening', false, S)) return '';
  return section('If nothing changes', '<div class="bread">' + g.forecast.map(f => '<div class="' + (f.lack ? 'short' : '') + '"><span>' + E.seasonName(f.t) + '</span><b>' + whole(f.have) + '</b>' + (f.lack ? '<em>' + whole(f.lack) + ' short</em>' : '') + '</div>').join('') + '</div>' +
    '<p class="small">Bread left at the end of each season, if harvests are fair.</p>');
}
function debt() {
  const L = ask('loanInfo', null, S);
  if (!L) return '';
  return '<div id="debt">' + section(L.debt ? 'What you owe' : 'The bank', '<div class="panel">' +
    (L.debt ? '<div class="debt"><span class="debt-n">' + mark('gold', 20) + whole(L.debt) + '</span><span>owed to ' + esc(L.bank) + '</span></div>' + para('It costs ' + whole(L.interest) + ' gold a season.' + (L.due ? ' ' + L.due.text : '') + ((L.why || []).length ? ' ' + L.why.join(' ') : ''))
      : para('You owe nothing. ' + cap1(L.bank) + ' would lend you up to ' + whole(L.borrow.max) + ' gold.')) +
    (L.oath ? '<p class="oathline">' + icon('oaths', { size: 18 }) + '<span>' + esc(L.oath.text) + '</span></p>' : '') + (L.warn ? '<p class="warn">' + esc(L.warn) + '</p>' : '') +
    '<div class="pair">' + btn({ label: 'Borrow', u: 'sheet:loan:take', why: L.borrow.off }) + (L.debt ? btn({ label: 'Repay', u: 'sheet:loan:repay', why: L.repay.off }) : '') + '</div></div>') + '</div>';
}
function exchange(k) {
  const X = ask('exchangeInfo', null, S), g = X && X.goods.filter(x => x.k === k)[0];
  if (!g) return '';
  return section('The Exchange', '<div class="panel">' + (X.off ? para(X.off) : para('Buy at ' + g.buy + ' gold each, sell at ' + g.sell + '. It will move ' + whole(g.left) + ' more this season.' + (X.why.length ? ' ' + X.why.join(' ') : '')) +
    '<div class="pair">' + btn({ label: 'Buy ' + g.name.toLowerCase(), u: 'sheet:exchange:' + k + ':buy', why: g.maxBuy ? null : g.left ? 'You have no gold to buy with.' : 'The Exchange has no more to move this season.' }) +
    btn({ label: 'Sell ' + g.name.toLowerCase(), u: 'sheet:exchange:' + k + ':sell', why: g.maxSell ? null : g.left ? 'You have nothing to sell.' : 'The Exchange has no more to move this season.' }) + '</div>') + '</div>');
}
const stock = args => { const k = open('account').on || args[0]; return STORE[k] ? k : 'gold'; };

sheet({
  id: 'account', size: 'full', over: true, title: 'The account', sub: 'Expected this season, by the Chancellor\u2019s account',
  render(s, u, args) {
    const L = ask('ledger', null, S), k = stock(args);
    const tabs = segments({ label: 'Which store', on: k, u: 'acct', items: STOCKS.map(id => ({ id, label: STORE[id][0] })) });
    if (!L) return tabs + para('The books are closed.');
    const b = L[k], lines = b.lines.map((l, i) => ({ n: l.n, html: line(k, l, i) })), come = lines.filter(l => l.n > 0), go = lines.filter(l => l.n <= 0), pick = list => list.map(l => l.html).join('');
    const sold = b.lines.some(l => /^Sold/.test(l.label || '')), full = b.cap && b.have >= b.cap && b.net >= 0 && !sold, after = k === 'ember' && (ask('miraclesInfo', {}, S).tally || []).length;
    return '<div class="acc-sheet">' + tabs + (ask('lastEvening', false, S) ? '<p class="warn small-gap">This is the last evening. None of this will come in any more.</p>' : '') + '<div class="acc-head"><div><span>' + STORE[k][1] + '</span><b>' + mark(k, 24) + whole(b.had) + '</b></div>' + icon('chevron-right', { size: 20 }) +
      '<div class="' + (b.net < 0 ? 'bad' : b.net > 0 ? 'good' : '') + '"><span>By ' + nextSeason() + '</span><b>' + whole(b.have) + '</b></div></div>' +
      (come.length ? section('Coming in', '<div class="accs">' + pick(come) + '</div>') : '') + (go.length ? section('Going out', '<div class="accs">' + pick(go) + '</div>') : '') +
      '<div class="accs acc-total">' + figure('Expected change', (b.net < 0 ? '' : '+') + whole(b.net), 'sum') + (b.cap ? figure('Room for', whole(b.cap)) : '') + '</div>' +
      (full ? '<p class="warn small-gap">' + (k === 'ember' ? 'The Hearths are full. Any more is lost.' : 'The stores are full. More is wasted.') + '</p>' : '') + (b.lack ? '<p class="warn small-gap">' + whole(b.lack) + ' grain short. People will go hungry.</p>' : '') + (b.note ? '<p class="small small-gap">' + esc(b.note) + '</p>' : '') +
      (k === 'grain' ? bread(b) : '') + (k === 'gold' ? debt() : k === 'ember' ? '' : exchange(k)) +
      (after ? section('', btn({ label: 'What the fire has taken', wide: true, u: 'go:seg:realm:hearth' })) : '') + '</div>';
  },
  mount(el, s, u, args) { const o = open('account'); if (args[1] === 'debt' && !o.seen) { o.seen = true; const d = el.querySelector('#debt'); if (d) el.querySelector('.sheet-body').scrollTop = d.offsetTop - 8; } },
});
command('acct', ([k]) => { const o = open('account'); o.on = k; o.note = null; audio.cue('tap'); saveU(); render(); });
command('note', ([k, i]) => { const o = open('account'); o.note = o.note === k + i ? null : k + i; audio.cue('tap'); saveU(); render(); });

// ---------------------------------------------------------------------------------------------
// Choosing an amount: a stepper, and one tap for as much as there is
const LIMIT = {
  loan: a => { const L = E.loanInfo(S), x = a[0] === 'repay' ? L.repay : L.borrow; return { step: L.step, max: x.max, first: 100, off: x.off }; },
  exchange: a => { const g = E.exchangeInfo(S).goods.filter(x => x.k === a[0])[0], max = a[1] === 'sell' ? g.maxSell : g.maxBuy; return { step: 5, max, first: 10, off: max ? null : 'There is nothing more to deal in this season.' }; },
};
function amount(id, args) {
  const m = LIMIT[id](args), n = open(id).n;
  return Object.assign(m, { n: Math.max(0, Math.min(m.max, n === undefined ? m.first : n)) });
}
command('amount', ([id, dir]) => {
  const o = open(id), m = amount(id, o.args), up = Math.floor(m.n / m.step) * m.step + m.step, down = Math.ceil(m.n / m.step) * m.step - m.step;
  o.n = dir === 'all' ? m.max : dir === 'more' ? Math.min(m.max, up) : Math.max(Math.min(m.step, m.max), down);
  audio.cue('tap'); saveU(); render();
});
const picker = (id, m, unit) => '<div class="amount">' + stepper({ label: 'How much', value: whole(m.n), less: { u: 'amount:' + id + ':less', why: m.n <= Math.min(m.step, m.max) ? 'It cannot be less.' : null }, more: { u: 'amount:' + id + ':more', why: m.n >= m.max ? 'That is all there is.' : null } }) +
  '<span class="amount-unit">' + esc(unit) + '</span>' + btn({ kind: 'quiet', label: 'All of it', u: 'amount:' + id + ':all', why: m.n >= m.max ? 'That is all of it.' : null }) + '</div>';
// Keeping a finger on plus or minus goes on counting, and stops at the end of what there is.
function holdToCount(el) {
  if (el._counts) return;
  el._counts = true;
  el.addEventListener('pointerdown', e => {
    const b = e.target.closest('.stepper .icon-btn'), what = b && b.dataset.u;
    if (!what) return;
    let beat = 0;
    const go = () => { const now = el.querySelector('.stepper [data-u="' + what + '"]'); if (now) run(what); else stop(); };
    const wait = setTimeout(() => { beat = setInterval(go, 120); }, 400), stop = () => { clearTimeout(wait); clearInterval(beat); globalThis.removeEventListener('pointerup', stop); globalThis.removeEventListener('pointercancel', stop); };
    globalThis.addEventListener('pointerup', stop); globalThis.addEventListener('pointercancel', stop);
  });
}

sheet({
  id: 'loan', size: 'half', title: (s, a) => (a[0] === 'repay' ? 'Repay the bank' : 'Borrow from the Merrow Bank'),
  sub: (s, a) => { const L = E.loanInfo(S); return a[0] === 'repay' ? 'You owe ' + whole(L.debt) + ' gold' : 'They will lend you up to ' + whole(L.borrow.max) + ' gold'; },
  render(s, u, a) {
    const L = E.loanInfo(S), m = amount('loan', a), back = a[0] === 'repay', then = back ? L.debt - m.n : L.debt + m.n;
    if (m.off) return para(m.off);
    return picker('loan', m, 'gold') + '<div class="accs acc-total">' + figure('You would owe', whole(then), 'sum') + figure('What it costs each season', whole(Math.ceil(then * L.rate / 100 - 1e-9))) + '</div>' +
      (L.due && then ? '<p class="small small-gap">' + esc(L.due.text) + '</p>' : '') + (L.oath && back && !then ? '<p class="oathline">' + icon('oaths', { size: 18 }) + '<span>This keeps your oath to the bank.</span></p>' : '');
  },
  foot(s, u, a) { const m = amount('loan', a), back = a[0] === 'repay'; return foot({ left: btn({ label: 'Back', u: 'back' }), right: btn({ kind: 'primary', label: m.off ? (back ? 'Nothing to repay' : 'They will not lend') : (back ? 'Repay ' : 'Borrow ') + whole(m.n) + ' gold', u: 'lend', why: m.off }) }); },
  mount: holdToCount,
});
command('lend', () => { const o = open('loan'), k = o.args[0] === 'repay' ? 'repay' : 'take'; actAndBack({ type: 'loan', k, n: amount('loan', o.args).n }); });

// late in the reign more can be had than the Exchange holds, by cart and at twice the price: said as soon as the number passes it
function dearer(k, n) {
  const g = ((ask('exchangeInfo', null, S) || {}).goods || []).filter(x => x.k === k)[0];
  if (!g || !(g.left > g.usual) || !(n > g.usual)) return '';
  const each = v => String(Math.round(v * 10) / 10);
  return '<p class="warn small-gap">' + esc((g.usual ? 'Only ' + whole(g.usual) + ' can be had at the usual ' + each(g.buy) + ' gold. The other ' + whole(n - g.usual) + ' come' + (n - g.usual === 1 ? 's' : '') : 'The usual share is gone. This comes') + ' by cart, at ' + each(g.dear) + ' gold each.') + '</p>';
}
sheet({
  id: 'exchange', size: 'half', title: (s, a) => (a[1] === 'sell' ? 'Sell ' : 'Buy ') + (a[0] === 'mat' ? 'materials' : 'grain'), sub: 'At the Exchange',
  render(s, u, a) {
    const m = amount('exchange', a), sell = a[1] === 'sell', n = sell ? -m.n : m.n, total = m.n ? E.tradePrice(S, a[0], n) : 0;
    if (m.off) return para(m.off);
    return picker('exchange', m, a[0] === 'mat' ? 'materials' : 'grain') + '<div class="accs acc-total">' + figure(sell ? 'You would be paid' : 'You would pay', whole(total) + ' gold', 'sum') + figure('Gold you would have', whole(S.res.gold + (sell ? total : -total))) +
      figure(cap1(a[0] === 'mat' ? 'materials' : 'grain') + ' you would have', whole(S.res[a[0]] + n)) + '</div>' + dearer(a[0], n) + (E.caps(S)[a[0]] && S.res[a[0]] + n > E.caps(S)[a[0]] ? '<p class="warn small-gap">Your stores hold ' + whole(E.caps(S)[a[0]]) + '. What is over is sold for a little when the season ends.</p>' : '');
  },
  foot(s, u, a) { const m = amount('exchange', a); return foot({ left: btn({ label: 'Back', u: 'back' }), right: btn({ kind: 'primary', label: m.off ? 'Nothing to deal in' : (a[1] === 'sell' ? 'Sell ' : 'Buy ') + whole(m.n), u: 'deal', why: m.off }) }); },
  mount: holdToCount,
});
command('deal', () => { const o = open('exchange'), n = amount('exchange', o.args).n; actAndBack({ type: 'trade', good: o.args[0], n: o.args[1] === 'sell' ? -n : n }); });

// ---------------------------------------------------------------------------------------------
sheet({
  id: 'rank', size: 'half', title: () => cap1(ask('rankInfo', { title: 'The crown' }, S).title), sub: 'The height of your crown',
  render() {
    const R = ask('rankInfo', null, S);
    if (!R) return '';
    const tick = t => '<div class="need met">' + icon('check', { size: 20 }) + '<span>' + esc(t) + '</span></div>';
    return section('What it lets you do', R.holds.map(tick).join('')) + (R.next ? section('Next: ' + R.next, R.needs.map(n => '<div class="need' + (n.met ? ' met' : '') + '">' + icon(n.met ? 'check' : 'realm', { size: 20 }) + '<span>' + esc(n.text) + '<small>' + esc(n.note || '') + '</small></span><b>' + n.have + ' of ' + n.want + '</b></div>' +
      meter({ value: n.have, max: n.want, tone: 'house-player', label: n.text })).join('')) + section('It would bring', R.grants.map(g => '<div class="need">' + icon('plus', { size: 20 }) + '<span>' + esc(g) + '</span></div>').join('')) : para('There is nothing above it.'));
  },
});
