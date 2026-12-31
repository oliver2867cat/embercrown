// The engine's front door. Importing this loads every rules module that exists and gives the interface its public API.
// One import per line, in the order of docs/contract.md section 2. Builders: add your module's line in its place, and
// its public selectors to the exports below.
import './events.js';
import './oaths.js';
import './effects.js';
import './economy.js';
import './estates.js';
import './works.js';
import './season.js';
import './data/oaths.js';
import './events/spine.js';
import './events/story_act1.js';
import './events/story_act2.js';
import './events/story_act3.js';
import './events/council.js';
import './events/north.js';
import './events/petitions_a1.js';
import './events/petitions_a2.js';
import './events/petitions_a3.js';
import './events/petitions_b1.js';
import './events/petitions_b2.js';
import './events/houses.js';
import './events/crises.js';
import './events/seasons.js';
import './events/last_winters.js';
import './events/places.js';
import './events/harcourt.js';
import './events/dragon.js';
import './events/sieges.js';
import './events/inside.js';
import './towns.js';
import './council.js';
import './court.js';
import './military.js';
import './diplomacy.js';
import './ai.js';
import './grey.js';
import './endings.js';
import './advice.js';
import './threat.js';

export { VERSION, act, why, gate, GATE_MSG, SEASONS, seasonOf, seasonName, yearOf, when, describeEffects } from './core.js';
export { newGame, validSave, migrate, normOpts, cleanName, STYLES, VOWS, DIFFICULTIES, DEFAULT_NAMES, DEFAULT_OPTS } from './state.js';
// the realm
export { ledger, caps, grainForecast, provinceInfo, canBuild, canFortify, lawInfo, loanInfo, exchangeInfo, tradePrice, finishing } from './economy.js';
export { estateInfo, nameInfo, rankInfo } from './estates.js';
export { worksInfo, miraclesInfo } from './works.js';
export { blockers, dangers } from './season.js';
// the court
export { courtInfo, matterInfo, docket } from './court.js';
export { councilInfo, familyInfo, ledgerInfo } from './council.js';
export { oathInfo } from './oaths.js';
// war on the map
export { armyInfo, hostInfo, recruitInfo, recruitNet, raiseInfo, moveOptions, battlePreview, defenceInfo, aftermathInfo, estimate } from './military.js';
// the north
export { frontInfo, readiness, northInfo } from './grey.js';
// the other powers
export { houseInfo, housesInfo, powerRank, warCost } from './diplomacy.js';
export { advice, locked, lessons } from './advice.js';
// Whatever else these modules export reaches the screens too, so a new function needs no line here (two modules must
// never export the same name: tests/whole-reigns checks it).
export * from './economy.js';
export * from './estates.js';
export * from './works.js';
export * from './season.js';
export * from './war/intel.js';
export * from './military.js';
export * from './grey.js';
export * from './diplomacy.js';
export * from './advice.js';
