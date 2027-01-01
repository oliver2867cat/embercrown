// The great projects of the crown (systems.md 6). cost: [gold, materials, Ember]. chips say what a finished Work gives.
//   needs   each entry must hold; an entry may offer a choice ('longbows|stables'). NEED says each one in words.
//   after   'reveal': not listed anywhere until the ruler knows (the fourth path, and the High Hearth)
const g = (text, icon) => ({ text, tone: 'good', icon: icon || null });
const b = (text, icon) => ({ text, tone: 'bad', icon: icon || null });

export const PATHS = [
  { id: 'crown', name: 'Crown', text: 'Law and money' },
  { id: 'sword', name: 'Sword', text: 'The host' },
  { id: 'flame', name: 'Flame', text: 'The Hearths' },
  { id: 'cold', name: 'Cold', text: 'Living without the fire', after: 'reveal' },
];
export const WORK = {
  roads:        { path: 'crown', name: 'King\'s Roads', cost: [160, 60, 0], seasons: 3, needs: [], text: 'Straight roads of stone, wide enough for two carts. Even your farthest province is only a few days away.',
    chips: [g('Far provinces cost half as much to keep', 'gold'), g('No unrest from distance'), g('A large army costs half as much to supply', 'gold'), g('Trade +50%', 'gold'), g('Armies march two provinces on your own land', 'army')] },
  mint:         { path: 'crown', name: 'Royal Mint', cost: [220, 40, 0], seasons: 3, needs: ['market2'], text: 'You make coins of your own. They have your face on them, and as much silver in them as they say.', lords: -2,
    chips: [g('Taxes +10%', 'gold'), g('The bank asks 1% less', 'gold'), b('Lords -2', 'lords')] },
  courts:       { path: 'crown', name: 'King\'s Courts', cost: [200, 30, 0], seasons: 3, needs: [], text: 'Judges ride from town to town and listen to both sides. They take no presents, not even from lords.', commons: 5, lords: -6,
    chips: [g('Unrest -8 everywhere', 'unrest'), g('Conquered land settles twice as fast'), g('Commons +5', 'commons'), b('Lords -6', 'lords')] },
  guilds:       { path: 'crown', name: 'Guild Charters', cost: [280, 80, 0], seasons: 4, needs: ['mint'], text: 'The bakers, smiths and weavers may make the rules for their own trades. They work harder that way.', commons: 2, lords: -3,
    chips: [g('Markets, ports and mines earn 25% more', 'gold'), g('Workyards and mines give 25% more', 'mat'), g('Third level for markets, ports, workyards and mines'), g('The Exchange sells to you 10% cheaper'), g('Commons +2', 'commons'), b('Lords -3', 'lords')] },
  census:       { path: 'crown', name: 'The Great Survey', cost: [240, 20, 0], seasons: 3, needs: ['courts'], text: 'Your clerks go from door to door, and write down every house, every cow and every child. At last you know whom you rule.',
    chips: [g('Room for 20% more manpower', 'manpower'), g('People grow 10% faster', 'people'), g('Occupied land becomes crown land after 8 seasons')] },

  drillyards:   { path: 'sword', name: 'Drill Yards', cost: [140, 40, 0], seasons: 2, needs: [], text: 'Muddy fields where your soldiers practise the same nine movements, until they can do them in their sleep.',
    chips: [g('Armies hold one more company', 'army'), g('Training takes one season less'), g('+0.5 manpower a season', 'manpower'), g('Third level for barracks')] },
  longbows:     { path: 'sword', name: 'Longbow Butts', cost: [150, 50, 0], seasons: 2, needs: [], text: 'Every village gets a target, and on Sundays everybody shoots at it for an hour.',
    chips: [g('Archers cost 10 gold less', 'gold'), g('Garrisons 20% stronger behind walls', 'fort')] },
  stables:      { path: 'sword', name: 'Royal Stables', cost: [200, 50, 0], seasons: 3, needs: ['barracks2'], text: 'Horses that are strong enough to carry a man in full armour, and grooms who aren\'t afraid of them.', lords: 3,
    chips: [g('Knights can be raised', 'army'), g('Riders and Knights cost 20% less to keep', 'gold'), g('Lords +3', 'lords')] },
  siegeworks:   { path: 'sword', name: 'Siege Works', cost: [200, 100, 0], seasons: 3, needs: ['matLevel2'], text: 'People who know what keeps a wall standing. So they also know how to bring one down.',
    chips: [g('Siege Engines can be raised', 'army'), g('Your sieges are one season shorter'), g('Walls need 20% fewer materials', 'mat')] },
  standinghost: { path: 'sword', name: 'The Standing Army', cost: [380, 80, 0], seasons: 4, needs: ['drillyards', 'longbows|stables'], text: 'Soldiers who are paid all year, and don\'t go home to bring in the harvest.', lords: -5,
    chips: [g('One more army', 'army'), g('Armies hold two more companies', 'army'), g('Winter and siege losses halved'), g('The wounded recover twice as fast'), b('Companies cost 10% more to keep', 'gold'), b('Lords -5', 'lords')] },

  sanctum:      { path: 'flame', name: 'Hearth Sanctum', cost: [180, 60, 3], seasons: 3, needs: [], text: 'A proper house for the magic fire, with thick walls and a good door, so that no wind can get at it.', keepers: 5,
    chips: [g('+1 Ember a season', 'ember'), g('Room for 6 more Ember', 'ember'), g('Third level for shrines'), g('Keepers +5', 'keepers')] },
  embersteel:   { path: 'flame', name: 'Embersteel Forges', cost: [240, 90, 5], seasons: 3, needs: ['sanctum', 'barracks2'], text: 'Soldiers whose swords are made in the magic fire. The blades never get quite cold.', keepers: 5,
    chips: [g('Emberguard can be raised', 'army'), g('Keepers +5', 'keepers')] },
  wardstones:   { path: 'flame', name: 'Wardstones', cost: [200, 120, 6], seasons: 3, needs: ['sanctum'], text: 'Tall stones, one for each province. They are warm when you touch them, and they keep the Grey away.', keepers: 5,
    chips: [g('A Wardstone may be raised in each province', 'ward'), g('Ward the Border lasts 2 seasons longer', 'ward'), g('Keepers +5', 'keepers')] },
  emberchoir:   { path: 'flame', name: 'The Ember Choir', cost: [220, 40, 4], seasons: 3, needs: ['sanctum'], text: 'Forty people take turns to sing beside the magic fire, day and night, so that it is never alone.', keepers: 5,
    chips: [g('Miracles cost 1 Ember less', 'ember'), g('Keepers +5', 'keepers')] },
  rekindle:     { path: 'flame', name: 'Rekindle the High Hearth', cost: [600, 200, 20], seasons: 5, needs: ['sanctum', 'holdSolmere'], after: 'reveal', text: 'You light the old fire at Solmere again. By now you know where its warmth comes from.', keepers: 15,
    chips: [g('+6 Ember a season', 'ember'), g('Room for 25 more Ember', 'ember'), g('Keepers +15', 'keepers'), b('The north will feel it, every season', 'ember')] },

  aqueducts:    { path: 'cold', name: 'Aqueducts', cost: [300, 160, 0], seasons: 4, needs: [], after: 'reveal', text: 'Ditches that bring water to the fields. Before, that took a miracle.', commons: 3, keepers: -6,
    chips: [g('Fields grow 20% more', 'grain'), g('Room for 15% more people', 'people'), g('Commons +3', 'commons'), b('Keepers -6', 'keepers')] },
  healers:      { path: 'cold', name: 'Healers\' College', cost: [280, 60, 0], seasons: 3, needs: [], after: 'reveal', text: 'Houses for the sick, with boiled water, clean sheets, and somebody who stays awake all night.', commons: 5, keepers: -6,
    chips: [g('Hunger does half the harm'), g('People grow 30% faster', 'people'), g('The wounded recover faster'), g('Commons +5', 'commons'), b('Keepers -6', 'keepers')] },
  deepgranaries:{ path: 'cold', name: 'Deep Granaries', cost: [260, 180, 0], seasons: 3, needs: ['granary2'], after: 'reveal', text: 'Stone cellars, with enough grain in them for two winters.', keepers: -6,
    chips: [g('Room for 60% more grain', 'grain'), g('Unrest -4 everywhere', 'unrest'), b('Keepers -6', 'keepers')] },
  coldforges:   { path: 'cold', name: 'Cold Forges', cost: [300, 140, 0], seasons: 3, needs: ['matLevel2'], after: 'reveal', text: 'Your smiths work with charcoal and bellows, and without magic. It takes longer, and it harms nobody.', keepers: -6,
    chips: [g('Materials +25%', 'mat'), g('Companies cost 15% less to raise', 'gold'), b('Keepers -6', 'keepers')] },
  ashwatch:     { path: 'cold', name: 'The Ash Watch', cost: [240, 120, 0], seasons: 3, needs: ['watch2'], after: 'reveal', text: 'People who sit on the towers all night, look north, and write down what they see.', keepers: -6,
    chips: [g('Watchtowers hold the Grey off twice as well', 'fort'), g('You see how near the Grey is, as a number', 'eye'), g('Readiness +4'), b('Keepers -6', 'keepers')] },
};
// needs that are not Works, in words
export const NEED = {
  market2: 'a Market at level 2', barracks2: 'Barracks at level 2', granary2: 'a Granary at level 2', watch2: 'a Watchtower at level 2',
  matLevel2: 'a Workyard or a Mine at level 2', holdSolmere: 'Solmere in your hands',
};
