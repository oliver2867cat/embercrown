// Canonical ids shared by the engine, the content packs and the content checker.
export const GREAT_HOUSES = ['varkald', 'merrow', 'dravane', 'hollin', 'sarn'];
export const MINOR_POWERS = ['lanternford', 'stonekin', 'fens'];
export const HOUSES = GREAT_HOUSES.concat(MINOR_POWERS);          // 'grey' and 'player' are owners, not houses
export const PATRONS = ['merrow', 'dravane', 'sarn'];             // who a traitor may serve
export const SEATS = ['chancellor', 'marshal', 'whisperer', 'warden'];
export const TRAITOR_SEATS = ['chancellor', 'marshal', 'whisperer'];
export const PATRON_OF = { chancellor: 'merrow', marshal: 'dravane', whisperer: 'sarn' };
export const ESTATES = ['commons', 'lords', 'keepers'];
export const STOCKS = ['gold', 'grain', 'mat', 'ember'];
export const UNITS = ['spears', 'menatarms', 'archers', 'riders', 'knights', 'siege', 'emberguard', 'axemen', 'rangers', 'sellswords'];
export const BUILDINGS = ['farm', 'workyard', 'market', 'granary', 'barracks', 'shrine', 'watchtower', 'port', 'mine'];
export const PEOPLE = ['osric', 'brannoch', 'ilse', 'thessaly', 'mara', 'corwin', 'tansy', 'ansel', 'liora', 'wick', 'ashwalker'];
export const SCENES = ['title', 'hall', 'council', 'hearth', 'village', 'farm', 'burning', 'field', 'snow', 'shrine', 'harbour', 'feast', 'crypt', 'waste', 'ruin', 'drake', 'dawn', 'ashes', 'kitchen', 'window', 'wall', 'market', 'green', 'bridge', 'cell', 'marsh', 'forest', 'inn', 'camp', 'bedroom', 'mine'];
export const SPEAKERS = ['petitioner', 'herald', 'none', 'liora', 'ashwalker'].concat(SEATS, HOUSES);
export const KINDS = ['story', 'petition', 'chain', 'crisis', 'house', 'clue', 'omen', 'oath', 'system'];
export const LIORA_ROLES = ['court', 'envoy', 'commander', 'wed', 'rebel', 'dead'];
export const P_WORDS = ['seat', 'ctx', 'random', 'border', 'all'];   // allowed in place of a province id (all: every one of yours)
export const HOUSE_WORDS = ['ctx', 'patron', 'all'];                // in place of a house id (patron: whom the traitor serves; all: every living power)
export const SEAT_WORDS = ['ctx', 'traitor', 'all'];                // in place of a council seat (ctx: the card's ctx.seat)
export const FATES = ['dead', 'jailed', 'exiled'];                  // what becomes of someone removed from the council
export const TOKENS = ['name', 'title', 'ruler', 'grace', 'house', 'liora', 'p', 'h', 'leader', 'season', 'year',
  'chancellor', 'marshal', 'whisperer', 'warden', 'debt'];
// The realm's lists (systems.md 14.2). The tables behind them: works.js, miracles.js, favours.js and laws.js here in data/.
export const WORKS = ['roads', 'mint', 'courts', 'guilds', 'census', 'drillyards', 'longbows', 'stables', 'siegeworks', 'standinghost',
  'sanctum', 'embersteel', 'wardstones', 'emberchoir', 'rekindle', 'aqueducts', 'healers', 'deepgranaries', 'coldforges', 'ashwatch'];
export const MIRACLES = ['bless', 'mend', 'kindle', 'calm', 'farsight', 'ward'];
export const FAVOURS = ['dole', 'feast', 'endow'];
export const LAWS = { tax: ['light', 'fair', 'heavy', 'crushing'], rations: ['generous', 'fair', 'lean'], levy: ['volunteers', 'levy', 'mass'] };   // S.laws holds the position in these
