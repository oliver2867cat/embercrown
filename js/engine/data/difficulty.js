// How hard a crown (systems.md 11). Fixed for a reign; nothing but these numbers differs.
//   famineAt   the famine meter that ends the reign      breakAt   an estate under this for two seasons rises
//   forgive    the first famine and the first bankruptcy do not end the reign (decisions.md 2.4)
//   bread      what the Chancellor pays for a sack of grain when the stores run out, while there is gold: dear, but nobody starves
//              beside a full treasury (the Exchange, in good time, asks 2)
//   swell      how fast the mist's companies grow in the last years      hallMost   never more than so many against the hall itself, before the last night
//   rival, greyK, host, hostDelay, score are for the powers, the north and the endings
//   needs, heart   readiness asks for so many times the bread and the soldiers, and for hearts that are so much warmer (north/host.js)
export const DIFFICULTY = {
  story:    { name: 'Story', text: 'Kinder winters, richer fields, and one second chance.', gold: 200, grain: 60, debt: 300, rate: 0.035, tax: 1.15, bread: 2, hunger: 0.5, famineAt: 5, forgive: true, rival: 0.85, greyK: 0.42, swell: 0.4, hallMost: 7, host: 0.8, hostDelay: 2, breakAt: 8, score: 0.8 },
  standard: { name: 'Standard', text: 'The way the game is meant to be played.', gold: 180, grain: 40, debt: 400, rate: 0.06, tax: 1, bread: 2.2, hunger: 1, famineAt: 5, forgive: false, rival: 1, greyK: 0.50, swell: 1, host: 1, hostDelay: 0, breakAt: 15, score: 1 },
  iron:     { name: 'Iron', text: 'You have less of everything, and your enemies have more.', gold: 160, grain: 35, debt: 480, rate: 0.07, tax: 1, bread: 3, hunger: 1.25, famineAt: 4, forgive: false, rival: 1.15, greyK: 0.56, swell: 1.15, host: 1.15, hostDelay: -1, breakAt: 18, score: 1.25, needs: 1.6, heart: 15 },
};
export const difficulty = S => DIFFICULTY[S && S.opts && S.opts.difficulty] || DIFFICULTY.standard;
// the first day, whatever the difficulty
export const START = { ember: 4, mat: 60, manpower: 6, laws: { tax: 1, rations: 1, levy: 0 }, commons: 50, lords: 45, keepers: 55, honor: 50, dread: 10, unrest: 10 };
// the coronation vow: the estate it binds, what that estate feels at once, and for as long as it stands
export const VOW = { estate: { shield: 'commons', restorer: 'lords', keeper: 'keepers' }, now: 8, target: 5 };
