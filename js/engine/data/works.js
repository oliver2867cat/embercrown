// The great projects of the crown (systems.md 6). cost: [gold, materials, Ember]. chips say what a finished Work gives.
//   needs   each entry must hold; an entry may offer a choice ('longbows|stables'). NEED says each one in words.
//   after   'reveal': not listed anywhere until the ruler knows (the fourth path, and the High Hearth)
const g = (text, icon) => ({ text, tone: 'good', icon: icon || null });
const b = (text, icon) => ({ text, tone: 'bad', icon: icon || null });

export const PATHS = [
  { id: 'crown', name: 'Crown', text: 'Rule and coin' },
  { id: 'sword', name: 'Sword', text: 'The host' },
  { id: 'flame', name: 'Flame', text: 'The Hearths' },
  { id: 'cold', name: 'Cold', text: 'Living without the fire', after: 'reveal' },
];
export const WORK = {
  roads:        { path: 'crown', name: 'King\'s Roads', cost: [160, 60, 0], seasons: 3, needs: [], text: 'Straight, drained, and wide enough for two carts. Far provinces stop feeling far.',
    chips: [g('Far provinces cost half as much to keep', 'gold'), g('No unrest from distance'), g('A large army costs half as much to supply', 'gold'), g('Trade +50%', 'gold'), g('Armies march two provinces on your own land', 'army')] },
  mint:         { path: 'crown', name: 'Royal Mint', cost: [220, 40, 0], seasons: 3, needs: ['market2'], text: 'Your face on the coin, and the right weight of silver under it.', lords: -2,
    chips: [g('Taxes +10%', 'gold'), g('The bank asks 1% less', 'gold'), b('Lords -2', 'lords')] },
  courts:       { path: 'crown', name: 'King\'s Courts', cost: [200, 30, 0], seasons: 3, needs: [], text: 'A judge who rides a circuit, and cannot be asked to dinner.', commons: 5, lords: -6,
    chips: [g('Unrest -8 everywhere', 'unrest'), g('Conquered land settles twice as fast'), g('Commons +5', 'commons'), b('Lords -6', 'lords')] },
  guilds:       { path: 'crown', name: 'Guild Charters', cost: [280, 80, 0], seasons: 4, needs: ['mint'], text: 'The trades may make their own rules, so long as they keep them.', commons: 2, lords: -3,
    chips: [g('Markets, ports and mines earn 25% more', 'gold'), g('Workyards and mines give 25% more', 'mat'), g('Third level for markets, ports, workyards and mines'), g('The Exchange sells to you 10% cheaper'), g('Commons +2', 'commons'), b('Lords -3', 'lords')] },
  census:       { path: 'crown', name: 'The Great Survey', cost: [240, 20, 0], seasons: 3, needs: ['courts'], text: 'Every hearth, every cow, every child, written down once.',
    chips: [g('Room for 20% more manpower', 'manpower'), g('People grow 10% faster', 'people'), g('Occupied land becomes crown land after 8 seasons')] },

  drillyards:   { path: 'sword', name: 'Drill Yards', cost: [140, 40, 0], seasons: 2, needs: [], text: 'Mud, shouting, and the same nine movements until they are asleep on their feet.',
    chips: [g('Armies hold one more company', 'army'), g('Training takes one season less'), g('+0.5 manpower a season', 'manpower'), g('Third level for barracks')] },
  longbows:     { path: 'sword', name: 'Longbow Butts', cost: [150, 50, 0], seasons: 2, needs: [], text: 'A target in every village, and an hour at it every Sunday.',
    chips: [g('Archers cost 10 gold less', 'gold'), g('Garrisons 20% stronger behind walls', 'fort')] },
  stables:      { path: 'sword', name: 'Royal Stables', cost: [200, 50, 0], seasons: 3, needs: ['barracks2'], text: 'Horses that can carry a man in plate, and grooms who can bear the horses.', lords: 3,
    chips: [g('Knights can be raised', 'army'), g('Riders and Knights cost 20% less to keep', 'gold'), g('Lords +3', 'lords')] },
  siegeworks:   { path: 'sword', name: 'Siege Works', cost: [200, 100, 0], seasons: 3, needs: ['matLevel2'], text: 'People who know how walls stand up, and therefore how they fall down.',
    chips: [g('Siege Engines can be raised', 'army'), g('Your sieges are one season shorter'), g('Walls need 20% fewer materials', 'mat')] },
  standinghost: { path: 'sword', name: 'The Standing Host', cost: [380, 80, 0], seasons: 4, needs: ['drillyards', 'longbows|stables'], text: 'An army that does not go home for the harvest.', lords: -5,
    chips: [g('One more army', 'army'), g('Armies hold two more companies', 'army'), g('Winter and siege losses halved'), g('The wounded recover twice as fast'), b('Companies cost 10% more to keep', 'gold'), b('Lords -5', 'lords')] },

  sanctum:      { path: 'flame', name: 'Hearth Sanctum', cost: [180, 60, 3], seasons: 3, needs: [], text: 'A proper house for the fire, with a door that shuts.', keepers: 5,
    chips: [g('+1 Ember a season', 'ember'), g('Room for 6 more Ember', 'ember'), g('Third level for shrines'), g('Keepers +5', 'keepers')] },
  embersteel:   { path: 'flame', name: 'Embersteel Forges', cost: [240, 90, 5], seasons: 3, needs: ['sanctum', 'barracks2'], text: 'Blades that never quite cool.', keepers: 5,
    chips: [g('Emberguard can be raised', 'army'), g('Keepers +5', 'keepers')] },
  wardstones:   { path: 'flame', name: 'Wardstones', cost: [200, 120, 6], seasons: 3, needs: ['sanctum'], text: 'Tall stones, warm to the touch, one to a province.', keepers: 5,
    chips: [g('A Wardstone may be raised in each province', 'ward'), g('Ward the Border lasts 2 seasons longer', 'ward'), g('Keepers +5', 'keepers')] },
  emberchoir:   { path: 'flame', name: 'The Ember Choir', cost: [220, 40, 4], seasons: 3, needs: ['sanctum'], text: 'Forty voices, day and night, so that the fire is never alone.', keepers: 5,
    chips: [g('Miracles cost 1 Ember less', 'ember'), g('Keepers +5', 'keepers')] },
  rekindle:     { path: 'flame', name: 'Rekindle the High Hearth', cost: [600, 200, 20], seasons: 5, needs: ['sanctum', 'holdSolmere'], after: 'reveal', text: 'Solmere burns again. You know what on.', keepers: 15,
    chips: [g('+6 Ember a season', 'ember'), g('Room for 25 more Ember', 'ember'), g('Keepers +15', 'keepers'), b('The north will feel it, every season', 'ember')] },

  aqueducts:    { path: 'cold', name: 'Aqueducts', cost: [300, 160, 0], seasons: 4, needs: [], after: 'reveal', text: 'Water where it is wanted. It took a miracle, before.', commons: 3, keepers: -6,
    chips: [g('Fields grow 20% more', 'grain'), g('Room for 15% more people', 'people'), g('Commons +3', 'commons'), b('Keepers -6', 'keepers')] },
  healers:      { path: 'cold', name: 'Healers\' College', cost: [280, 60, 0], seasons: 3, needs: [], after: 'reveal', text: 'Boiled water, clean linen, and somebody who sits up.', commons: 5, keepers: -6,
    chips: [g('Hunger does half the harm'), g('People grow 30% faster', 'people'), g('The wounded recover faster'), g('Commons +5', 'commons'), b('Keepers -6', 'keepers')] },
  deepgranaries:{ path: 'cold', name: 'Deep Granaries', cost: [260, 180, 0], seasons: 3, needs: ['granary2'], after: 'reveal', text: 'Two winters of bread, under stone.', keepers: -6,
    chips: [g('Room for 60% more grain', 'grain'), g('Unrest -4 everywhere', 'unrest'), b('Keepers -6', 'keepers')] },
  coldforges:   { path: 'cold', name: 'Cold Forges', cost: [300, 140, 0], seasons: 3, needs: ['matLevel2'], after: 'reveal', text: 'Charcoal, bellows and patience.', keepers: -6,
    chips: [g('Materials +25%', 'mat'), g('Companies cost 15% less to raise', 'gold'), b('Keepers -6', 'keepers')] },
  ashwatch:     { path: 'cold', name: 'The Ash Watch', cost: [240, 120, 0], seasons: 3, needs: ['watch2'], after: 'reveal', text: 'People who sit and look north, and write down what they see.', keepers: -6,
    chips: [g('Watchtowers hold the Grey off twice as well', 'fort'), g('You see how near the Grey is, as a number', 'eye'), g('Readiness +4'), b('Keepers -6', 'keepers')] },
};
// needs that are not Works, in words
export const NEED = {
  market2: 'a Market at level 2', barracks2: 'Barracks at level 2', granary2: 'a Granary at level 2', watch2: 'a Watchtower at level 2',
  matLevel2: 'a Workyard or a Mine at level 2', holdSolmere: 'Solmere in your hands',
};
