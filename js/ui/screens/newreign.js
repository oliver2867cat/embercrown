// A new reign, in three steps. Every field lives in U.draft, which is saved, so closing the app loses nothing; a reign
// already under way is only replaced by the last button.
import { E } from '../../engine-entry.js';
import { card, command, enthrone, render, saveU, set, settings, dispatch, U } from '../app.js';
import { audio } from '../audio.js';
import { art, btn, foot, field, radio, toggle, sigil, esc } from '../dom.js';
import { PLAYER_CHARGES } from '../icons.js';
import { STYLE, rulerName } from './title.js';

const NAMES = {
  king: ['Edric', 'Aldren', 'Corwyn', 'Haldan', 'Osmund', 'Rowan', 'Tobias', 'Wulfric'],
  queen: ['Elowen', 'Maera', 'Isolde', 'Rosamund', 'Sunniva', 'Aveline', 'Morwen', 'Brienna'],
  sovereign: ['Ellis', 'Arden', 'Merrin', 'Rook', 'Sorrel', 'Hollis', 'Wynn', 'Emrys'],
};
const LEVELS = [
  ['story', 'Story', 'Easier. More to eat, and neighbours who wait longer.'],
  ['standard', 'Standard', 'Fair, but not gentle. You can lose.'],
  ['iron', 'Iron', 'Hard. Better for a second reign.'],
];
const SCENE = { 1: 'hall', 2: 'council', 3: 'snow' };
const HEAD = { 1: 'Who wears the crown?', 2: 'Your house', 3: 'How hard should it be?' };
const MAX = { name: 14, house: 12 };
const tidy = (s, max) => String(s).replace(/[^\p{L}\p{M} '\u2019-]/gu, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ').slice(0, max);

// a name is there from the start, so that three taps are enough to begin; it follows the style until the player types one
const blank = () => ({ open: true, step: 1, name: NAMES.king[0], style: 'king', house: 'Aldane', sigil: PLAYER_CHARGES[0], difficulty: 'standard', lessons: settings.lessonsDone ? false : settings.lessons, short: false });
const cry = d => rulerName({ style: d.style, name: d.name.trim() || '\u2026', house: d.house.trim() || '\u2026' });
const steps = n => '<div class="steps" role="img" aria-label="Step ' + n + ' of 3">' + [1, 2, 3].map(i => '<i class="' + (i === n ? 'on' : i < n ? 'done' : '') + '"></i>').join('') + '</div>';

const BODY = {
  1: d => field({ id: 'name', label: 'Your name', value: d.name, max: MAX.name, help: 'Up to 14 letters.', warn: d.short && !d.name.trim() ? 'A ruler needs a name.' : '', side: btn({ label: 'Suggest', u: 'draft:suggest' }) }) +
    '<div class="field"><span class="field-label">Your style</span><div class="segments" role="radiogroup" aria-label="Your style">' + Object.keys(STYLE).map(k =>
      '<button type="button" role="radio" class="seg' + (d.style === k ? ' on' : '') + '" aria-checked="' + (d.style === k) + '" data-u="draft:style:' + k + '"><span>' + STYLE[k] + '</span></button>').join('') + '</div></div>' +
    '<div class="herald">' + sigil('player', { size: 44, charge: d.sigil }) + '<p><span>The heralds will cry</span><b id="cry">' + esc(cry(d)) + '</b></p></div>',
  2: d => field({ id: 'house', label: 'House name', value: d.house, max: MAX.house, help: 'Up to 12 letters.', warn: d.short && !d.house.trim() ? 'A house needs a name.' : '' }) +
    '<div class="field"><span class="field-label">Your sigil</span><div class="charges" role="radiogroup" aria-label="Your sigil">' + PLAYER_CHARGES.map(c =>
      '<button type="button" role="radio" class="charge' + (d.sigil === c ? ' on' : '') + '" aria-checked="' + (d.sigil === c) + '" data-u="draft:sigil:' + c + '">' + sigil('player', { size: 64, charge: c }) + '<span>' + c.charAt(0).toUpperCase() + c.slice(1) + '</span></button>').join('') + '</div></div>',
  3: d => '<div class="choices" role="radiogroup" aria-label="How hard should it be?">' + LEVELS.map(l => radio({ title: l[1], sub: l[2], on: d.difficulty === l[0], u: 'draft:difficulty:' + l[0] })).join('') + '</div>' +
    '<div>' + toggle({ label: 'Show results before you choose', sub: settings.exact ? 'On: every answer says exactly what it will change.' : 'Off: you find out afterwards. Your council tells you what it expects.', on: settings.exact, u: 'draft:exact' }) +
    toggle({ label: 'Lessons', sub: 'A short word on each new thing as it comes up.', on: d.lessons, u: 'draft:lessons' }) + '</div><p class="small">How hard it is stays as it is for the whole reign. The rest can be changed in the menu.</p>',
};

card({
  id: 'newreign', kind: 'cinema', key: () => String(U.draft.step),
  render() {
    const d = U.draft;
    return '<section class="wizard step-' + d.step + '">' + art(SCENE[d.step], { cls: 'wizard-art' }) + '<div class="wizard-scroll"><div class="wizard-in">' + steps(d.step) + '<p class="kicker">A new reign \u00B7 ' + d.step + ' of 3</p><h1>' + HEAD[d.step] + '</h1>' +
      BODY[d.step](d) + '</div></div>' + foot({ left: btn({ label: 'Back', u: 'draft:back' }), right: btn({ kind: 'primary', label: d.step === 3 ? 'Begin your reign' : 'Next', u: 'draft:next' }) }) + '</section>';
  },
  // Typing never redraws the field under the player's thumb; only the line the heralds cry follows along.
  input(el) {
    if (!(el.id in MAX)) return;
    const v = tidy(el.value, MAX[el.id]);
    if (v !== el.value) el.value = v;
    U.draft[el.id] = v;
    const c = document.getElementById('cry');
    if (c) c.textContent = cry(U.draft);
    saveU();
  },
  done(el) { if (el.id in MAX) { U.draft[el.id] = U.draft[el.id].trim(); saveU(); } },
});

function begin(d) {
  let seed = 1;
  try { seed = crypto.getRandomValues(new Uint32Array(1))[0]; } catch (e) { seed = Math.floor(Math.random() * 4294967296); }
  const S = E.newGame({ name: d.name.trim(), style: d.style, house: d.house.trim(), sigil: d.sigil, difficulty: d.difficulty, seed: seed || 1 });
  set('lessons', d.lessons);
  audio.cue('act');
  enthrone(S, true);
  if (!d.lessons && E.ACTIONS.tut) dispatch({ type: 'tut', k: 'skip' });
}

command('newreign', () => {
  U.draft = Object.assign(blank(), U.draft, { open: true, short: false });
  if (PLAYER_CHARGES.indexOf(U.draft.sigil) < 0) U.draft.sigil = PLAYER_CHARGES[0];
  U.sheets = [];
  audio.cue('open'); saveU(true); render();
});
command('draft', ([what, value]) => {
  const d = U.draft;
  if (what === 'suggest') { const list = NAMES[d.style], i = list.indexOf(d.name); d.name = list[(i + 1) % list.length]; d.short = false; } else if (what === 'lessons') d.lessons = !d.lessons; else if (what === 'exact') set('exact', !settings.exact);
  else if (what === 'back') { if (d.step === 1) { d.open = false; U.title = true; } else d.step--; d.short = false; } else if (what === 'next') {
    const need = d.step === 1 ? 'name' : d.step === 2 ? 'house' : null;
    if (need && !d[need].trim()) { d.short = true; audio.cue('deny'); render(); const f = document.getElementById(need); if (f) f.focus(); return; }
    if (d.step === 3) { begin(d); return; }
    d.step++; d.short = false;
  } else {
    // a suggested name follows the style; a name the player typed never changes by itself
    const i = what === 'style' ? NAMES[d.style].indexOf(d.name) : -1;
    d[what] = value;
    if (i >= 0) d.name = NAMES[value][i];
  }
  audio.cue(what === 'back' ? 'back' : 'tap');
  saveU(true); render();
});
