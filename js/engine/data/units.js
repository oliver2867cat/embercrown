// Companies as the realm sees them: what they cost, eat, need and are worth on the map (systems.md 10.1). How they
// fight is in combat.js.
//   gold, mat, man, ember   to raise one           up, eat, burn   gold, grain and Ember a season
//   train   seasons before it can fight            men     a full company, the same number as on the battlefield
//   barracks, work, ally    what raising it needs   mv      muster value at full strength: odds, sieges, readiness
export const UNIT = {
  spears:     { name: 'Levy Spears', short: 'Spears', one: 'a company of Levy Spears', men: 120, gold: 30, mat: 0, man: 2, ember: 0, up: 4, eat: 1, burn: 0, train: 0, barracks: 1, mv: 10 },
  archers:    { name: 'Archers', short: 'Archers', one: 'a company of Archers', men: 80, gold: 45, mat: 5, man: 1, ember: 0, up: 5, eat: 1, burn: 0, train: 1, barracks: 1, mv: 12 },
  menatarms:  { name: 'Men-at-Arms', short: 'Men-at-Arms', one: 'a company of Men-at-Arms', men: 100, gold: 70, mat: 15, man: 1, ember: 0, up: 8, eat: 1, burn: 0, train: 1, barracks: 2, mv: 18 },
  riders:     { name: 'Riders', short: 'Riders', one: 'a company of Riders', men: 70, gold: 80, mat: 10, man: 1, ember: 0, up: 9, eat: 2, burn: 0, train: 1, barracks: 2, mv: 16, horse: true },
  knights:    { name: 'Knights', short: 'Knights', one: 'a company of Knights', men: 50, gold: 140, mat: 30, man: 1, ember: 0, up: 14, eat: 2, burn: 0, train: 2, barracks: 2, work: 'stables', mv: 28, horse: true },
  siege:      { name: 'Siege Engines', short: 'Engines', one: 'a train of Siege Engines', men: 24, gold: 100, mat: 50, man: 1, ember: 0, up: 8, eat: 1, burn: 0, train: 2, barracks: 1, work: 'siegeworks', mv: 6 },
  emberguard: { name: 'Emberguard', short: 'Emberguard', one: 'a company of Emberguard', men: 60, gold: 120, mat: 25, man: 1, ember: 4, up: 12, eat: 1, burn: 1, train: 2, barracks: 2, work: 'embersteel', mv: 30 },
  axemen:     { name: 'Stonekin Axemen', short: 'Axemen', one: 'a company of Stonekin Axemen', men: 80, gold: 60, mat: 0, man: 0, ember: 0, up: 8, eat: 1, burn: 0, train: 0, ally: ['stonekin'], mv: 20 },
  rangers:    { name: 'Hollin Rangers', short: 'Rangers', one: 'a company of Hollin Rangers', men: 70, gold: 60, mat: 0, man: 0, ember: 0, up: 8, eat: 1, burn: 0, train: 0, ally: ['hollin'], mv: 18 },
  sellswords: { name: 'Sellswords', short: 'Sellswords', one: 'a company of Sellswords', men: 100, gold: 90, mat: 0, man: 0, ember: 0, up: 16, eat: 1, burn: 0, train: 0, ally: ['merrow', 'lanternford'], mv: 18 },
};
export const HOLLOWED_MV = 14;         // one company of the Hollowed, for the same sums
