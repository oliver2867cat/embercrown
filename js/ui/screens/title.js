// The title screen: one picture, one word, and the way back to the throne.
import { E, ask } from '../../engine-entry.js';
import { store } from '../store.js';
import { card, command, enthrone, render, saveU, settings, problem, U } from '../app.js';
import { audio } from '../audio.js';
import { art, btn, row, notice, sigil, esc, tap, plural } from '../dom.js';
import { newer } from '../update.js';

export const STYLE = { king: 'King', queen: 'Queen', sovereign: 'Sovereign' };
export const rulerName = o => STYLE[o.style] + ' ' + o.name + ' of House ' + o.house;

export const dated = t => E.when(t).replace('Year ', 'Year\u00A0');       // never leaves the figure alone on a line
const held = S => { const n = Object.values(S.prov || {}).filter(p => p.owner === 'player').length; return n ? n + ' ' + plural(n, 'province') : ''; };

function carryOn(S) {
  const next = (ask('advice', [], S)[0] || {}).text;
  return '<button type="button" class="btn primary carry"' + tap({ u: 'resume' }) + '>' + sigil('player', { size: 44, charge: S.opts.sigil }) + '<span class="carry-text"><span class="carry-go">Continue</span><span>' + esc(rulerName(S.opts)) + '</span><span>' +
    esc([dated(S.t), held(S)].filter(Boolean).join(' \u00B7 ')) + '</span>' + (next ? '<span>Next: ' + esc(next) + '</span>' : '') + '</span></button>';
}

card({
  id: 'title', kind: 'cinema',
  render(S) {
    const past = store.hall(), spare = problem && store.spare();
    return '<section class="title">' + art('title', { cls: 'title-art' }) + '<div class="title-in"><div class="wordmark"><h1>Embercrown</h1><i class="ember-rule"></i><p>The crown is kindling.</p></div><div class="title-acts">' +
      (problem ? notice({ title: 'Your saved reign could not be read.', text: problem }) : '') +
      (S ? carryOn(S) : '') +
      (spare && !E.validSave(spare) ? btn({ kind: 'primary', label: 'Restore last season', u: 'restore', wide: true }) : '') +
      btn({ kind: S || spare ? 'secondary' : 'primary', label: 'New reign', u: S ? 'confirm:newreign' : 'newreign', wide: true }) +
      '<div class="pair">' + btn({ label: 'Enter a save code', u: 'sheet:savecode:load' }) + btn({ label: 'Sound: ' + (settings.sound ? 'on' : 'off'), u: 'set:sound:' + !settings.sound }) + '</div>' +
      (past.length ? row({ title: 'Past reigns', value: past.length, u: 'sheet:reigns', go: true }) : '') +
      '</div>' + (newer() ? btn({ kind: 'quiet', label: 'A new version is ready. Use it now', u: 'update', cls: 'title-newer', wide: true }) :
        '<p class="title-note">' + (store.state.kept ? 'Saved on this device after every action.' : 'This copy cannot save by itself. Keep a save code from the menu.') + '</p>') + '</div></section>';
  },
  mount() { audio.bed('wind'); },
  unmount() { audio.bed('hall'); },
});

command('resume', () => { U.title = false; audio.cue('ember'); saveU(true); render(); });
command('title', () => { U.title = true; U.sheets = []; audio.cue('back'); saveU(true); render(); });
command('restore', () => {
  const s = store.spare();
  if (s && !E.validSave(s)) enthrone(E.migrate(s));
});
