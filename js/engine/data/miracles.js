// What the Hearth can be asked for, and what it holds (systems.md 7). SPOILERS: `ash` is never shown before the reveal.
//   why   how the ember log remembers it, when that is not the id (data/storylib.js tells these deeds aloud)
export const MIRACLE = {
  bless:    { name: 'Bless the Harvest', ember: 3, ash: 1, on: 'province', icon: 'grain', text: 'The fields of one province give much more grain, more than half as much again, until the end of winter.' },
  mend:     { name: 'Mend the Sick', ember: 3, ash: 1, on: 'province', icon: 'heart', text: 'The sick people of one province get well, and so do all your wounded soldiers who are there.' },
  kindle:   { name: 'Kindle the Forges', ember: 4, ash: 1, on: 'realm', icon: 'mat', why: 'forge', text: 'Your builders work day and night, and don\'t get tired. Everything that is being built is finished a season earlier.' },
  calm:     { name: 'Calm the Realm', ember: 4, ash: 1, on: 'realm', icon: 'commons', text: 'For one evening, nobody anywhere in your kingdom is angry with anybody.' },
  farsight: { name: 'Farsight', ember: 2, ash: 1, on: 'house', icon: 'eye', text: 'For a year you see how strong another house really is, and what it really thinks of you.' },
  ward:     { name: 'Ward the Border', ember: 6, ash: 2, on: 'realm', icon: 'ward', text: 'Warm air along your northern border drives the mist back. It doesn\'t stop an army.', again: 'The mist knows this already. It won\'t stay away as long as the last time.' },
};
export const MIRACLE_NUM = {
  blessGrain: 1.6, mendPop: 0.02, mendUnrest: 5, kindleMat: 25, calmUnrest: 15, calmCommons: 3, farsight: 4,
  wardPush: 30, wardSeasons: 3 /* one fewer every time it is worked again, down to one */, wardMore: 2, wardReboundSeasons: 4, wardReboundRate: 1.5,
};
export const LIMIT_AFTER = 'She never needed to rest.';
export const EMBER = {
  hearth: { cinderfell: 2, irontor: 1, heronsquay: 2, drakespire: 3, dawnspire: 4, solmere: 6 },
  capBase: 10, capPerHearth: 5, capSanctum: 6, capShrineMax: 6, capRekindled: 20, shrinesPerEmber: 4,
  smoulder: 0.5, rekindledBurn: 3, rekindleAsh: 40, quenchRecoil: 10, quenchHollin: 20, quenchSarn: -25, bindKeepers: 5,
  peoplePerEmber: 11, logMax: 40,
};
export const WARDSTONE = { gold: 60, mat: 30, ember: 2, every: 2 };
