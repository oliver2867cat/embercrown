// What the size of the realm makes of its ruler (systems.md 10.3). S.rank is the position in RANKS.
export const ARMY_SIZE = 6;
export const RANK_LORDS = 3;                        // what each title above the first is worth with the Lords,
export const RANK_MARRIAGE = 10;                    // and in the sum under an offer of marriage (data/powers.js)
export const ARMY_SIZE_MAX = 10;
export const RANKS = [
  { min: 1, title: 'the Small Crown', armies: 1, size: 0 },
  { min: 4, title: 'Crown of the March', armies: 2, size: 0 },
  { min: 7, title: 'Crown of the North', armies: 2, size: 1 },
  { min: 10, title: 'the Great Crown', armies: 2, size: 1 },
  { min: 14, title: 'the Auric Crown', armies: 2, size: 2 },
];
