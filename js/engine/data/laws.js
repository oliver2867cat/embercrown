// The three laws (systems.md 3.10). S.laws.<k> is the position in LAW[k].rows. Rows are in the order of LAWS in ids.js.
export const LAW_STANDS = 2;           // seasons before the same law may change again
export const LAW = {
  tax: { title: 'Taxes', text: 'What each household owes you.', rows: [
    { id: 'light', name: 'Light', mult: 0.75, commons: 10, lords: 3, unrest: -8, growth: 1.5, text: 'People will love you, and you will be short of money. In a few years there will be more people.' },
    { id: 'fair', name: 'Fair', mult: 1.00, commons: 0, lords: 0, unrest: 0, growth: 1.0, text: 'What your father took. Nobody thanks you for it.' },
    { id: 'heavy', name: 'Heavy', mult: 1.35, commons: -16, lords: -5, unrest: 18, growth: 0.4, leave: 0.008, text: 'More gold now. In a year or two there are fewer people to take it from, and they are angrier.' },
    { id: 'crushing', name: 'Crushing', mult: 1.75, commons: -32, lords: -12, unrest: 34, growth: 0.1, leave: 0.025, dread: 1, dreadMax: 50, text: 'You take all their money, and then the pot that they kept it in. Many people will leave.' },
  ] },
  rations: { title: 'Rations', text: 'How much bread your people get from your stores.', rows: [
    { id: 'generous', name: 'Generous', eat: 1.25, commons: 8, unrest: -6, growth: 1.4, text: 'Everybody gets a second plate. More children live to grow up.' },
    { id: 'fair', name: 'Fair', eat: 1.00, commons: 0, unrest: 0, growth: 1.0, text: 'Everybody gets enough, and nobody gets more.' },
    { id: 'lean', name: 'Lean', eat: 0.75, commons: -8, unrest: 10, growth: 0.5, text: 'Not quite enough. People go to bed a little hungry.' },
  ] },
  levy: { title: 'The levy', text: 'Who has to be a soldier for you.', rows: [
    { id: 'volunteers', name: 'Volunteers', capPerK: 0.30, regen: 0.06, commons: 2, lords: 0, unrest: 0, output: 1.00, text: 'Only those who want to.' },
    { id: 'levy', name: 'Levy', capPerK: 0.50, regen: 0.08, commons: 0, lords: 0, unrest: 4, output: 1.00, text: 'One man from every second house.' },
    { id: 'mass', name: 'Mass levy', capPerK: 0.80, regen: 0.10, commons: -10, lords: -6, unrest: 12, output: 0.92, text: 'Everybody who can hold a spear. There will be too few people left for the fields.' },
  ] },
};
