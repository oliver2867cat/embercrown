// The menu and what hangs from it: settings, the save code, ending a reign, past reigns, credits.
import { E } from '../../engine-entry.js';
import { store } from '../store.js';
import { pack, unpack, CODE_ERR } from '../savecode.js';
import { sheet, dialog, dialogDef, command, enthrone, render, saveU, toast, settings, has, S, U } from '../app.js';
import { audio } from '../audio.js';
import { btn, foot, row, rows, toggle, section, esc, num, para, empty, reduced as calm } from '../dom.js';
import { rulerName, dated } from './title.js';
import { newer, take } from '../update.js';

const LEVEL = { story: 'Story', standard: 'Standard', iron: 'Iron' };
export const VERSION_NAME = '1.0';

function savedLine() {
  if (!store.state.kept) return '<p class="menu-saved warn">Not saved on this device. Keep a save code.</p>';
  const min = Math.floor((Date.now() - store.state.at) / 60000);
  return '<p class="menu-saved">' + (!store.state.at || min < 1 ? 'Saved a moment ago.' : min === 1 ? 'Saved a minute ago.' : min < 60 ? 'Saved ' + min + ' minutes ago.' : 'Saved after your last action.') + '</p>';
}

sheet({
  id: 'menu', size: 'full', over: true, title: 'Menu',
  sub: () => rulerName(S.opts) + ' \u00B7 ' + dated(S.t),
  render() {
    const size = settings.text === 'large' ? 'large' : 'standard';
    return savedLine() + (newer() ? rows([row({ title: 'A new version is ready', sub: 'Use it now. Your reign goes on where it stands.', u: 'update', go: true })]) : '') + section('Sound and sight', rows([
      toggle({ label: 'Sound', on: settings.sound, u: 'set:sound:' + !settings.sound }),
      toggle({ label: 'Hall ambience', sub: settings.sound ? '' : 'Heard when sound is on.', on: settings.sound && settings.bed, u: 'set:bed:' + !settings.bed, why: settings.sound ? null : 'Turn the sound on first.' }),
      '<div class="row"><span class="row-text"><span class="row-title">Text size</span></span><div class="segments small-seg" role="radiogroup" aria-label="Text size">' + [['standard', 'Standard'], ['large', 'Large']].map(x =>
        '<button type="button" role="radio" class="seg' + (size === x[0] ? ' on' : '') + '" aria-checked="' + (size === x[0]) + '" data-u="set:text:' + x[0] + '"><span>' + x[1] + '</span></button>').join('') + '</div></div>',
      toggle({ label: 'Sunlight', sub: 'Stronger contrast, for bright places.', on: settings.contrast, u: 'set:contrast:' + !settings.contrast }),
      toggle({ label: 'Calm', sub: 'Less motion.', on: calmNow(), u: 'set:motion:' + !calmNow() }),
    ])) + section('Play', rows([
      toggle({ label: 'Pause battles on warnings', on: settings.battlePause, u: 'set:battlePause:' + !settings.battlePause }),
      toggle({ label: 'Show results before you choose', sub: settings.exact ? 'On: every answer says exactly what it will change.' : 'Off: you find out afterwards. Your council tells you what it expects.', on: settings.exact, u: 'set:exact:' + !settings.exact }),
      toggle({ label: 'Lessons', sub: 'A short word on each new thing.', on: settings.lessons, u: 'set:lessons:' + !settings.lessons }),
      row({ title: 'Difficulty', sub: 'Set for the whole reign.', value: LEVEL[S.opts.difficulty] }),
    ])) + section('This reign', rows([
      row({ title: 'Save code', sub: 'Your whole reign as text.', u: 'sheet:savecode', go: true }),
      has('sheet', 'chronicle') && row({ title: 'The chronicle', u: 'sheet:chronicle', go: true }),
      has('sheet', 'help') && row({ title: 'How to rule', u: 'sheet:help', go: true }),
      store.hall().length ? row({ title: 'Past reigns', value: store.hall().length, u: 'sheet:reigns', go: true }) : '',
      row({ title: 'Leave to the title', sub: 'Nothing is lost.', u: 'title', go: true }),
      row({ title: 'Begin a new reign', u: 'confirm:newreign', go: true, danger: true }),
    ])) + rows([row({ title: 'Credits and licences', u: 'sheet:credits', go: true })]) + '<p class="small centre">Embercrown ' + VERSION_NAME + '</p>';
  },
});
command('update', () => { saveU(true); if (!take()) { toast('There is no newer version waiting.'); render(); } });
const calmNow = () => (settings.motion === null || settings.motion === undefined ? calm() : settings.motion);

dialogDef('newreign', () => (!S ? null : {
  title: 'Begin a new reign?', text: 'The reign of ' + rulerName(S.opts) + ' ends when the new one begins. Keep a save code if you may want it back.',
  acts: [{ label: 'Hold to give up this reign', kind: 'danger', hold: 1100, u: 'newreign' }, { label: 'Keep a save code first', u: 'sheet:savecode' }, { label: 'Go back' }],
}));

// ---------------------------------------------------------------------------------------------
// The save code. What has been pasted lives only here: it is never saved, and is forgotten when the sheet closes.
let pasted = '', trouble = '', copied = '';
let codeOf = { key: null, code: '' };
function myCode() {                                // packing takes a few hundredths of a second: do it once per state
  const key = JSON.stringify(S);
  if (codeOf.key !== key) codeOf = { key, code: pack(S) };
  return codeOf.code;
}
const forget = () => { pasted = trouble = copied = ''; };

sheet({
  id: 'savecode', size: 'full', over: true, title: 'Save code',
  render(_, u, args) {
    const only = args[0] === 'load' || !S;
    const mine = only ? '' : section('This reign', '<textarea class="code" id="mycode" readonly rows="3" aria-label="The save code of this reign">' + esc(myCode()) + '</textarea><p class="small' + (copied === 'by hand' ? ' warn' : '') + '" role="status">' +
      (copied === 'by hand' ? 'Press and hold the code, then choose Copy.' : num(myCode().length) + ' characters') + '</p><div class="pair">' + btn({ label: copied === 'yes' ? 'Copied' : 'Copy the code', icon: copied === 'yes' ? 'check' : null, u: 'copy' }) +
      (navigator.share ? btn({ label: 'Share\u2026', u: 'share' }) : '') + '</div>');
    return '<p class="lead">' + (only ? 'Paste the save code of a reign to carry on where it stood.' : 'Your whole reign as text. Keep it anywhere. Paste it back to carry on, on this phone or another.') + '</p>' + mine +
      section(only ? '' : 'Load a reign', '<textarea class="code" id="paste" rows="4" placeholder="Paste a save code here" aria-label="A save code to load" autocapitalize="off" autocorrect="off" spellcheck="false">' + esc(pasted) + '</textarea><p class="small warn" id="trouble" role="alert">' + esc(trouble) + '</p>' +
        (navigator.clipboard && navigator.clipboard.readText ? btn({ label: 'Paste', u: 'paste' }) : ''));
  },
  foot: () => foot({ left: btn({ label: U.sheets.length > 1 ? 'Back' : 'Close', u: 'back' }), right: btn({ kind: 'primary', label: 'Load this reign', u: 'loadcode', why: pasted.trim() ? null : 'Paste a save code first.' }) }),
  mount(el) {
    const box = el.querySelector('#paste');
    box.addEventListener('input', () => { const had = !!pasted.trim(); pasted = box.value; trouble = ''; el.querySelector('#trouble').textContent = ''; if (had !== !!pasted.trim()) el.querySelector('.foot').outerHTML = this.foot(); });
  },
  unmount: forget,
});
command('copy', async () => {
  try { await navigator.clipboard.writeText(myCode()); copied = 'yes'; toast('Copied.', 'good'); } catch (e) { copied = 'by hand'; }
  render();
  if (copied === 'by hand') { const t = document.getElementById('mycode'); if (t) { t.focus(); t.setSelectionRange(0, t.value.length); } } else setTimeout(() => { copied = ''; render(); }, 2000);
});
command('share', () => { try { navigator.share({ title: 'Embercrown', text: myCode() }).catch(() => {}); } catch (e) { toast('Sharing is not offered here.', 'warn'); } });
command('paste', async () => {
  try { pasted = await navigator.clipboard.readText(); trouble = ''; } catch (e) { trouble = 'Press and hold in the box, then choose Paste.'; }
  render();
});
command('loadcode', () => {
  const r = unpack(pasted), why = r.err ? CODE_ERR[r.err] : E.validSave(r.S);
  if (why) { trouble = why; audio.cue('deny'); render(); return; }
  const load = () => {
    let next;
    try { next = E.migrate(r.S); } catch (e) { console.warn(e); trouble = CODE_ERR.damaged; render(); return; }
    forget();
    enthrone(next);
    toast('The reign is restored.', 'good');
  };
  const who = rulerName(r.S.opts) + ', ' + dated(r.S.t);
  dialog({ title: 'Load this reign?', text: who + '.' + (S ? '\nYour present reign, ' + rulerName(S.opts) + ', ' + dated(S.t) + ', will be replaced.' : ''), acts: [{ label: 'Load it', kind: S ? 'danger' : 'primary', run: load }, { label: 'Go back' }] });
});

// ---------------------------------------------------------------------------------------------
sheet({
  id: 'reigns', size: 'full', over: true, title: 'Past reigns',
  render() {
    const list = store.hall();
    if (!list.length) return empty({ icon: 'chronicle', title: 'No reign has ended yet', text: 'When one does, it is written here.' });
    return rows(list.map(h => row({ title: h.name + (h.epithet ? ' ' + h.epithet : ''), sub: [h.ending, h.years].filter(Boolean).join(' \u00B7 '), value: h.score === undefined ? undefined : num(h.score) })));
  },
});

const LICENCES = [['Marcellus', 'Titles and names. Copyright 2012 Brian J. Bonislawsky, trading as Astigmatic.', 'OFL-Marcellus.txt'], ['Literata', 'Everything you read. Copyright 2017 The Literata Project Authors.', 'OFL-Literata.txt']];
sheet({
  id: 'credits', size: 'full', over: true, title: 'Credits and licences',
  render: () => '<p class="lead">Every picture, mark and sound in Embercrown was made for it. The two typefaces are the work of others, given freely under the SIL Open Font License, version 1.1.</p>' +
    LICENCES.map(l => '<div class="fold"><button type="button" class="row" data-u="licence:' + l[2] + '" aria-expanded="false"><span class="row-text"><span class="row-title">' + l[0] + '</span><span class="row-sub">' + l[1] + '</span></span></button><div class="fold-in licence"></div></div>').join('') + para(''),
});
command('licence', async ([file], el) => {
  const box = el.parentElement, into = box.querySelector('.licence'), on = box.classList.toggle('open');
  el.setAttribute('aria-expanded', on);
  if (!on || into.textContent) return;
  try { const r = await fetch(new URL('../../../fonts/' + file, import.meta.url)); if (!r.ok) throw new Error(); into.textContent = await r.text(); } catch (e) { into.textContent = 'The full licence is kept beside the font in this copy, in the file ' + file + '.'; }
});
