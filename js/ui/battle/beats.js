// What beats what, in three small pictures: on the page before the first battles, and for good under How to rule. Each of them was
// tried out with the battle's own rules (tests/battle-help.test.mjs), so that none of them promises what a battle does not keep.
import { esc, icon, unitGlyph } from '../dom.js';

export const BEATS = [['spears', 'riders', 'Spears stop horsemen'], ['riders', 'archers', 'Horsemen beat archers'], ['menatarms', 'archers', 'Archers need others in front']];
export const beatsHtml = () => '<div class="bs-beats">' + BEATS.map(([a, b, text], i) => '<p><span aria-hidden="true">' + unitGlyph(a, { size: 22 }) + (i < 2 ? icon('chevron-right', { size: 14 }) : '') + unitGlyph(b, { size: 22 }) + '</span>' + esc(text) + '</p>').join('') + '</div>';
