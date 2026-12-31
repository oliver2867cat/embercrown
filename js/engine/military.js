// War on the map: armies, recruiting, marching, sieges, garrisons, the battles that come of it, and what becomes of a taken
// province. This is the one import; the parts are in war/*.js:
//   armies.js    who stands where, what they are worth, who leads, where the beaten go      no rules of battle
//   intel.js     what is known of the other side, the sky, the odds, the setup of a battle  pure
//   plans.js     what an order would mean: asked by the checks and by the previews alike    pure
//   conquest.js  a province changes hands                                                   the action aftermath
//   fight.js     a battle the player has a hand in: opened, settled, written back
//   others.js    rival armies on the march, strikes, revolts, battles between others        hooks revolt, peace
//   story.js     battles that a card orders                                                 the custom effect battle
//   recruit.js   prices and refusals
//   actions.js   the player's orders, and the effects unit, sellswords, loseMen
//   season.js    init 300 and step 700
//   info.js      selectors
//   after.js     what a battle that is decided will still cost
//
// S.battle is the battle, S.fight the campaign's note of who is in it (null when there is none), S.storyFights the battles that
// cards have ordered and that wait until the table is clear.
import './war/actions.js';
import './war/season.js';

export { armiesOf, armyById, armiesAt, mv, fieldMV, garrisonUnits, newArmy, muster, removeArmies, hostile, besiegers, siegeLength } from './war/armies.js';
export { estimate, oddsText } from './war/intel.js';
export { conquer } from './war/conquest.js';
export { lossesOf } from './war/fight.js';
export { march, strike } from './war/others.js';
export { storyBattle } from './war/story.js';
export { gapsInfo, gapsLine } from './war/after.js';
export { armyInfo, hostInfo, recruitInfo, recruitNet, raiseInfo, moveOptions, battlePreview, defenceInfo, aftermathInfo } from './war/info.js';
