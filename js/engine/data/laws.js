// The three laws (systems.md 3.10). S.laws.<k> is the position in LAW[k].rows. Rows are in the order of LAWS in ids.js.
export const LAW_STANDS = 2;           // seasons before the same law may change again
export const LAW = {
  tax: { title: 'Taxes', text: 'What each household owes you.', rows: [
    { id: 'light', name: 'Light', mult: 0.75, commons: 10, lords: 3, unrest: -8, growth: 1.5, text: 'You will be loved, and short of money. In a few years there will be more people to love you.' },
    { id: 'fair', name: 'Fair', mult: 1.00, commons: 0, lords: 0, unrest: 0, growth: 1.0, text: 'What your father took. Nobody thanks you for it.' },
    { id: 'heavy', name: 'Heavy', mult: 1.35, commons: -16, lords: -5, unrest: 18, growth: 0.4, leave: 0.008, text: 'More gold now. In a year or two there are fewer people to take it from, and they are angrier.' },
    { id: 'crushing', name: 'Crushing', mult: 1.75, commons: -32, lords: -12, unrest: 34, growth: 0.1, leave: 0.025, dread: 1, dreadMax: 50, text: 'Everything they have, and then the pot it was kept in.' },
  ] },
  rations: { title: 'Rations', text: 'What the realm eats from your stores.', rows: [
    { id: 'generous', name: 'Generous', eat: 1.25, commons: 8, unrest: -6, growth: 1.4, text: 'Second helpings. Children grow up.' },
    { id: 'fair', name: 'Fair', eat: 1.00, commons: 0, unrest: 0, growth: 1.0, text: 'Enough.' },
    { id: 'lean', name: 'Lean', eat: 0.75, commons: -8, unrest: 10, growth: 0.5, text: 'Not quite enough, for as long as it takes.' },
  ] },
  levy: { title: 'The levy', text: 'Who carries a spear for you.', rows: [
    { id: 'volunteers', name: 'Volunteers', capPerK: 0.30, regen: 0.06, commons: 2, lords: 0, unrest: 0, output: 1.00, text: 'Those who want to go.' },
    { id: 'levy', name: 'Levy', capPerK: 0.50, regen: 0.08, commons: 0, lords: 0, unrest: 4, output: 1.00, text: 'One from every other house.' },
    { id: 'mass', name: 'Mass levy', capPerK: 0.80, regen: 0.10, commons: -10, lords: -6, unrest: 12, output: 0.92, text: 'Everyone who can stand. The fields will feel it.' },
  ] },
};
