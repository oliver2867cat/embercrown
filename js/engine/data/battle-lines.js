// Every line of text a battle can show, and the two small functions that choose one. No numbers here.
// Tokens: {l} left, centre or right as the player sees it; {at} "on the left", "in the centre", "on the right";
// {who} the unit's plain name. A line in the ticker is at most 9 words, so it fits a small phone in one go.

export const LANE = ['left', 'centre', 'right'];
export const WHO = {
  spears: 'spears', menatarms: 'men-at-arms', archers: 'archers', riders: 'riders', knights: 'knights', siege: 'engines',
  emberguard: 'Emberguard', axemen: 'axemen', rangers: 'rangers', sellswords: 'sellswords',
  drifters: 'Drifters', ashbound: 'Ashbound', hushed: 'Hushed',
};

// Announcements. A temper's own lines are used first when it has any, in turn with the common ones. {l} and {at} are always
// lanes as the player sees them; {m} is a second lane. Lines with {name} are used only for a company that has a name.
export const TELL = {
  charge: {
    any: ['Their {who} are about to charge your {l}.', 'Horns {at}. Their {who} will charge.', '{name} will charge {at}.'],
    bully: ['No more shouting. They will charge your {l}.'],
    proud: ['Proud and slow, their {who} will charge your {l}.'],
    reaver: ['They race each other to charge your {l}.'],
    stonekin: ['Axes up. They will charge your {l}.'],
    zealot: ['They kneel, rise, and will charge your {l}.'],
    banker: ['Paid men are about to charge your {l}.'],
    hunter: ['Their {who} will charge your {l}. No horns.'],
  },
  press: {
    any: ['They close up, to push your {l} back.', 'They are about to push your {l} hard.'],
    bully: ['They put their shoulders down to shove your {l}.'],
    proud: ['They will push your {l}, and expect no trouble.'],
    banker: ['Their paid men will push your {l} back.'],
    stonekin: ['Shoulder to shoulder, they will push your {l}.'],
    zealot: ['A drum beats. They will push your {l}.'],
  },
  recharge: {
    any: ['Their {who} turn to charge your {l} again.', 'Their {who} will charge again {at}.'],
    proud: ['Another charge {at}. Their {who} insist.'],
  },
  volley: {
    any: ['Their archers are aiming at your {l}.', 'Arrows are coming for your {l}.'],
    hunter: ['It goes quiet. Arrows will hit your {l}.'],
    banker: ['Arrows for your {l}, paid in advance.'],
  },
  fall: {
    any: ['They back away {at}, out of order.', 'They turn round {at}, and walk back.'],
    reaver: ['They run back {at} with their loot.'],
  },
  reserve: {
    any: ['A fresh company marches up {at}.', 'Fresh men of theirs come up {at}.'],
    banker: ['More hired men come up {at}.'],
    grey: ['More of them are coming {at}.'],
  },
  strike: {
    any: ['Their {who} are riding round your {l}.', 'Horsemen will hit your {l} from the side.'],
    proud: ['Their {who} are going round your {l}.'],
  },
  rally: {
    any: ['They are calling their runaways back {at}.', 'Someone is giving them new courage {at}.'],
    bully: ['They are shouted back into line {at}.'],
    zealot: ['A lantern {at}. They find courage again.'],
  },
  allout: {
    any: ['Drums. Their whole line is coming.'],
    bully: ['They are all coming. All of them.'],
    zealot: ['The hymn stops. Here they all come.'],
  },
  relief: {
    any: ['Fresh men replace their tired ones {at}.', 'They swap tired men for fresh {at}.'],
    banker: ['Fresh paid men take over {at}.'],
  },
  tired: {
    any: ['They stop to rest {at}.', 'They are out of breath {at}.'],
    bully: ['Too tired to shout {at}. They rest.'],
    stonekin: ['Tired arms {at}. Their axes hang low.'],
  },
  still: { any: ['They have stopped {at}. All at once.', 'Nothing moves {at}. They only stand there.'] },
  skirmish: {
    any: ['Their archers run forward {at}, without cover.', 'Their archers stand unguarded {at}.'],
    hunter: ['Their bowmen step into the open {at}.'],
  },
  captain: {
    any: ['Their captain rides to the front {at}.', 'Their captain is fighting {at}, in front.'],
    proud: ['Their captain shows off in front {at}.'],
    bully: ['Their captain is up front {at}, roaring.'],
  },
  mass: { any: ['Gathering {mt}, they leave the {l} weak.', 'Crowding {mt}, they leave the {l} weak.'] },
  feint: {
    any: ['They run {at}. Perhaps a trap.', 'They run too neatly {at}. A trap.'],
    hunter: ['They want you to follow {at}.'],
    reaver: ['They run {at}, hoping you will follow.'],
  },
  drums: {
    any: ['War drums {at}. Your men grow afraid.', 'They beat shields to scare you {at}.'],
    zealot: ['Their hymn frightens your men {at}.'],
    grey: ['Something calls {at}. Your men grow afraid.', 'Voices frighten your men {at}.'],
  },
  close: { any: ['They are closing round your {l}.', 'Soon your {l} will be surrounded.'] },
  crowd: {
    any: ['More and more of them push {at}.', 'All their men push at once {at}.'],
    grey: ['More of them push from behind {at}.'],
  },
  hunt: { any: ['Their horsemen hunt your archers {at}.', 'Their {who} ride for your archers {at}.'], hunter: ['Horsemen creep toward your archers {at}.'] },
  pitch: { any: ['They will pour boiling pitch {at}.'] },
  sally: { any: ['Their gate is opening. They are coming out.'] },
  ladders: { any: ['Ladders are going up {at}.', 'They bring ladders to the wall {at}.'], grey: ['They are climbing your wall {at}.'] },
  ram: { any: ['They are smashing your gate with a tree trunk.'], grey: ['They push against your gate. It is bending.'] },
  breach: { any: ['They are coming in through your gate.', '{name} are running at the open gate.'], grey: ['They walk in where the gate was.'] },
  yard: { any: ['They are running back into the yard.', 'They leave the gate and make for the yard.'] },
  gap: { any: ['They are blocking the broken gate.', '{name} block the gate with shields.'] },
  firestorm: { any: ['Fire is gathering over your {l}.'], zealot: ['Their Keepers are calling fire on your {l}.'] },
  drake: { any: ['The dragon is coming for your {l}.'], proud: ['Their dragon will burn your {l}.'] },
  surge: { any: ['They are about to rush your {l}.', 'They walk faster now, straight at your {l}.'] },
  pall: { any: ['A killing cold is settling on your {l}.', 'Cold is creeping into your {l}. Men shiver.'] },
};
// What a move did when nobody answered it (event `intent` that landed, against the player).
export const LANDED = {
  relief: 'They have fresh men {at} now.', tired: 'They have their breath back {at}.', still: 'They start again {at}, faster than before.',
  skirmish: 'Their arrows hit hard {at}.', captain: 'Their captain gave them courage {at}.', mass: 'They come in double strength {mt}.',
  drums: 'The noise has frightened your men {at}.', close: 'Your {l} is surrounded.', crowd: 'They push your {l} with all their weight.',
  hunt: 'Horsemen are in among your archers {at}.', pitch: 'Boiling pitch falls on your men {at}.', sally: 'They came out and hit you at the gate.',
  ladders: 'They are up the ladders {at}.', ram: 'Your gate took a hard blow.', breach: 'They are through. Your men fall back.', yard: 'They have reached the yard and stand there.', gap: 'Their shields block the gate now.', pall: 'The cold takes the courage out of your {l}.',
};

// Shown when the player's answer was the right one (event `read`, by `why`).
export const READ = {
  spears: 'Your line held. Their charge broke on it.',
  ward: 'Your ward took the worst of it.',
  volley: 'Your arrows met them on the way.',
  rear: 'You caught them walking backwards.',
  shieldwall: 'They pushed, and your shields held.',
  shields: 'Shields up in time. Arrows wasted.',
  column: 'You hit them on the march {at}.',
  outranged: 'Your line stepped back. Their arrows fell short.',
  pressed: 'You pushed, and nobody there found new courage.',
  slipped: 'They rode round you and hit nobody.',
  fire: 'Most of the fire missed your men.',
  pall: 'The cold passed, and your men stood.',
  relief: 'You hit them while they changed places.', tired: 'You hit them while they were resting.', still: 'You struck while they stood still.',
  skirmish: 'You caught their archers in the open.', captain: 'You drove their captain back.', mass: 'You struck where they were weak.',
  feint: 'You did not follow. The trap stays empty.', drums: 'Your men shout back, and stand.', close: 'You stepped back before they surrounded you.',
  crowd: 'Fresh men in time. The line stands.', hunt: 'Your bowmen are safe. The horsemen paid.', pitch: 'The pitch fell on empty ground.',
  sally: 'You met them in their own gate.', ladders: 'The ladders are down again.', ram: 'Your gate is safe for now.', yard: 'You caught them with their backs turned.', gap: 'You were through before they blocked the gate.', breach: 'They ran in, and nobody was there.', gapHeld: 'Your shields block the gate. They stop.',
};

// Turning points. own: it happened to the player's side; foe: to the enemy.
export const TURN = {
  waver: { own: 'Your {l} is about to break. Rally it.', foe: 'Their {who} are losing courage {at}.' },
  waverHelp: { own: 'Your {l} is about to break. Send the reserve.', foe: 'Their {who} are losing courage {at}.' },
  rout: { own: 'Your {who} have broken {at}.', foe: 'Their {who} have broken {at}.' },
  destroyed: { own: 'Your {who} are gone.', foe: 'Their {who} are gone.' },
  flank: { own: 'Your {who} got round their side {at}.', foe: 'They hit your {l} from the side.' },
  relief: { own: 'Fresh {who} take over {at}.', foe: 'They have sent in fresh men {at}.' },
  rally: { own: 'Your {who} have turned back to fight.', foe: 'Their {who} have turned round again.' },
  braced: { own: 'Their horsemen broke on your {who}.', foe: 'Your horsemen broke on their {who}.' },
  step: { own: 'Your {who} walk into the gap {at}.', foe: 'They have filled the gap {at}.' },
  over: 'Your {who} are free. They help {mt}.',
  more: 'More shapes come out of the mist.',
  crack: { own: 'Your gate is splitting.', foe: 'Their gate is splitting.' },
  back: { own: 'Your men go back to the yard.', foe: 'They have fallen back to the yard.' },
  street: { own: 'Your {l} goes back to the streets.', foe: 'They go back to the streets.' },
  lost: { own: 'Your {l} is lost.', foe: 'Their {l} is lost.' },
  breath: 'They stop. Bring people up while you can.',
  arrive: { own: 'More of your men come up.', foe: 'More of them come up the road.' },
  ally: { own: 'Friendly banners on the road behind you.', foe: 'New banners behind their line.' },
  defect: { own: 'Some of theirs have crossed to you.', foe: 'Some of your own have changed sides.' },
  wall: { own: 'The wall is down on your {l}.', foe: 'Their wall is broken {at}.' },
  gate: { own: 'Your gate is down.', foe: 'Their gate is down.' },
  struck: { own: 'Your commander is down.', foe: 'Their captain is down.' },
  half: { own: 'Half the fight has gone out of you.', foe: 'Half the fight has gone out of them.' },
  edge: { own: 'Your army is close to breaking.', foe: 'They are close to breaking.' },
  base: { own: 'Your men cannot go back further {at}.', foe: 'They have nowhere left to go {at}.' },
  going: { own: 'Your army is breaking. Rally them now.', foe: 'They are breaking. Do not let go.' },
  saved: { own: 'They stand again. It is not over.', foe: 'They have found their feet again.' },
  trap: { own: 'A trap {at}. Your men are caught.', foe: 'They ran into your trap {at}.' },
  drakeHurt: 'The dragon is bleeding.', drakeGone: 'The dragon has had enough and leaves.',
  dusk: 'The light is going. Half a minute.', dawn: 'First light is close. Half a minute.',
};

// The last line, by how it ended and for whom.
export const LAST = {
  won: { lanes: 'Their hall is open. It is over.', rout: 'They have had enough. They are running.', destroyed: 'No one is left standing against you.', retreat: 'They are leaving the field.', dusk: 'Dark. They never got past you.', dawn: 'First light. You are still here.', ebb: 'They stop, turn, and walk into the mist.' },
  lost: { lanes: 'They are in the yard.', rout: 'Your army has broken and run.', destroyed: 'There is no one left to order.', retreat: 'You leave the field in good order.', dusk: 'Dark, and their line still stands.', dawn: 'First light finds you outside the walls.' },
  // The last stand. Nobody walks away from that one: the scene after it begins with them standing there.
  stand: {
    won: { ebb: 'They have stopped. All of them. They look up.', dawn: 'First light. They have stopped, and are looking up.', destroyed: 'The front ones are down. The rest have stopped.', rout: 'They have stopped. All of them. They look up.' },
    lost: { rout: 'Your line has broken. They walk on through it.', destroyed: 'Nobody is left in their way. They walk on.', lanes: 'Nothing stops them now. They walk on.' },
  },
  quit: { banker: 'They have done the sum and left.', hunter: 'They are gone between the trees.', reaver: 'They have what they came for.' },
};

// Setup screen: one habit per temper, one line per ground, sky and wall, one note per unit.
export const HABIT = {
  captain: 'Does nothing foolish.', bully: 'Attacks early and does not stop.', banker: 'Will leave if it starts to cost.',
  proud: 'Trusts to horsemen, and strikes hardest.', hunter: 'Shoots, steps back, shoots again.', zealot: 'Burns what stands still.',
  reaver: 'Quick to come and quick to go.', stonekin: 'Slow, and hard to shift.', grey: 'Does not stop. Does not break.',
};
export const GROUND = {
  plains: 'Open ground. Horsemen hit harder here.',
  hills: 'Whoever waits there shoots further, holds better. Climbing tires.',
  forest: 'Trees hinder archers and horsemen. Not rangers.',
  mountain: 'Steep. Slow for all, no place for horsemen.',
  coast: 'Firm sand. Nobody has the better of it.',
  marsh: 'Wet ground. Slow, tiring, and cruel to armour.',
};
export const SKYLINE = {
  clear: 'Clear. Nobody can blame the weather.', rain: 'Rain. Bows, fire and charges are all weaker.',
  fog: 'Fog. Bows see less, and warnings come late.', snow: 'Snow. Slow going, and men tire fast.', heat: 'Heat. Armour tires fast.',
};
export const WALLS = ['No walls.', 'A palisade. It burns.', 'Stone walls. Ladders cost lives.', 'High walls. Bring engines, or patience.'];
export const NOTE = {
  spears: 'Cheap. On Hold they stop horsemen.', menatarms: 'Hold a line all day. Knights ride them down.',
  archers: 'Deadly behind a line, helpless in front of one.', riders: 'Ride down archers. Keep them off spears.',
  knights: 'One charge can end a lane. Sellswords can stop it.', siege: 'Break walls. Useless in a melee.',
  emberguard: 'The best soldiers on foot. They burn Ember every season.', axemen: 'Cut through armour. Slow to arrive.',
  rangers: 'Shoot far, step back from anybody close, love a forest.', sellswords: 'Solid, and good against horsemen. They count the odds.',
  drifters: 'Many and slow. They do not run.', ashbound: 'Armoured and slow. Steel hardly helps.', hushed: 'Where they stand, men lose heart and fire costs more.',
};

// The same line for somebody who has not learned to rally yet: that order joins the table in the second battle (js/ui/battle/link.js).
export const unrallied = (t) => String(t || '').replace(/ Rally them, or send help\.$/, ' Send the reserve.').replace(/ Rally (it|them)( now)?\.$/, '');
const AT = ['on the left', 'in the centre', 'on the right'];
const put = (t, l, who, m, name) => t.replace('{l}', LANE[l] || 'line').replace('{at}', AT[l] || 'along the line').replace('{who}', who || 'line').replace('{mt}', AT[m] || 'elsewhere').replace('{m}', LANE[m] || 'other side').replace('{name}', name || 'They');
export function tellLine(intent, persona, n, l, who, m, name) {
  const T = TELL[intent];
  if (!T) return '';
  const own = T[persona] || [], all = (persona === 'grey' && own.length ? own : own.concat(T.any)).filter((x) => name || x.indexOf('{name}') < 0);
  return put(all[n % all.length], l, who, m, name);
}
export const landedLine = (intent, l, m) => (LANDED[intent] ? put(LANDED[intent], l, '', m) : null);
// How much a line matters: a line never replaces a heavier one that has been up for less than 2.5 seconds.
export const RANK = { telegraph: 3, end: 3, cmd: 3, read: 2, rout: 2, destroyed: 2, flank: 2, wall: 2, mark: 2, drake: 2, defect: 2, reinforce: 2, lane: 3, gate: 3, trap: 2, step: 2, waver: 2, wheel: 3, intent: 1, order: 1, impact: 1, relief: 1, rally: 1, arrive: 1 };
// The ticker's line for one event, or null when the event is only for the canvas and the sound. me: the player's side index (0).
export function lineFor(B, e) {
  const u = e.u !== undefined ? B.units.find((x) => x.id === e.u) : null, w = u ? WHO[u.type] : '', side = (s) => (s === 0 ? 'own' : 'foe');
  const dead = B.sides[1].persona === 'grey', T = (key, s, l, who) => put((dead && s !== 0 && GREY.TURN[key]) || TURN[key][side(s)], l, who);
  switch (e.k) {
    case 'telegraph': return e.s === 1 ? e.text || null : null;
    case 'intent': return e.s === 1 && e.ok && B.sides[1].ai ? landedLine(e.intent, e.l, e.m) : null;
    case 'wheel': return u.side === 0 && B.sides[0].led !== false ? put(TURN.over, e.from, w, e.to) : null;
    case 'step': return T('step', e.s, e.l, w);
    case 'trap': return T('trap', e.s, e.l);
    case 'read': return put(READ[e.why], e.l);
    case 'order': return null;
    case 'waver': return T(u.side === 0 && B.units.some((x) => x.side === 0 && x.st === 'ok' && x.row === 2 && x.rest <= B.tick) ? 'waverHelp' : 'waver', u.side, e.l, w);
    case 'rout': return T('rout', u.side, e.l, w);
    case 'destroyed': return T('destroyed', u.side, e.l, w);
    case 'flank': return T('flank', u.side, e.l, w);
    case 'relief': return T('relief', u.side, e.l, w);
    case 'rally': return T('rally', u.side, e.l, w);
    case 'impact': { if (!e.reflected) return null; const d = B.units.find((x) => x.id === e.target); return T('braced', d.side, e.l, WHO[d.type]); }
    case 'arrive': return e.text || T('arrive', e.s);
    case 'gate': return T(e.what === 'cracks' ? 'crack' : 'gate', e.side);
    case 'lane': return T(e.what === 'lost' ? 'lost' : B.set.lines && e.l !== 1 ? 'street' : 'back', e.s, e.l);
    case 'wave': return e.text || null;
    case 'reinforce': return e.text || T('ally', e.s);
    case 'defect': return e.text || T('defect', e.s);
    case 'wall': return T(e.l === 1 ? 'gate' : 'wall', B.set.wall.side, e.l);
    case 'cmd': return T('struck', e.s);
    case 'mark': return typeof TURN[e.what] === 'string' ? TURN[e.what] : T(e.what, e.s, e.l);
    case 'drake': return e.phase === 'wounded' ? TURN.drakeHurt : e.phase === 'gone' ? TURN.drakeGone : null;
    case 'end': { const won = e.winner === 0, L = B.set.kind === 'stand' ? LAST.stand[won ? 'won' : 'lost'][e.reason] : null; if (L) return L; return won && e.reason === 'retreat' && LAST.quit[B.sides[1].persona] ? LAST.quit[B.sides[1].persona] : (won && dead && GREY.LAST[e.reason]) || (won ? LAST.won : LAST.lost)[e.reason] || ''; }
    default: return null;
  }
}

// ---------- why an order is refused ----------
export const SAY = {
  notBegun: 'The battle has not begun.', begun: 'The battle has begun.', over: 'The battle is over.',
  noSide: 'There is no such side in this battle.', notYours: 'They do not take your orders.',
  noOrder: 'No such order.', noCommand: 'Not enough Command yet. It comes back by itself.', notReady: 'They need a moment before the next one.',
  noLeader: 'None of yours stand in that lane.', noCharge: 'Bowmen and engines do not charge.', crossing: 'They are crossing to another lane. Wait a moment.',
  chasing: 'They are chasing men who run. Wait a moment.', walking: 'They are walking back. Wait until they turn.', noFoe: 'No enemy stands there to charge.', emptyWall: 'Nobody holds that wall. They climb it by themselves.',
  burning: 'The ground is burning.', keepWall: 'They will not leave the wall.', horseWall: 'Horsemen cannot charge a wall.',
  onWall: 'They already hold the wall.', noBehind: 'There is no second line behind this wall.', gateFirst: 'The yard is behind them. First hold the gate.', streets: 'The streets are behind them. First hold the wall.', lastLine: 'There is nothing behind this line.', lostLane: 'That side is lost. Nobody can get through.', noBows: 'No bows there can reach an enemy.', noReserve: 'Nobody is left in reserve.',
  resting: 'The reserve is getting its breath back. Wait.', onRoad: 'The next company is still on the road.',
  noRally: 'No one to rally there.', mortal: 'There is nowhere to go.',
  noSpell: 'No such spell.', noEmber: 'Not enough Ember.', brand: 'The brand is cooling. It will burn again soon.', nothingToBurn: 'Nothing to burn there.',
  noDrake: 'The dragon will not come.', drakeWheeling: 'The dragon is coming round for another pass.',
  noForm: 'No such formation.', onePlace: 'One unit, one place.', allPlaced: 'Every unit needs a place.', fourReserve: 'The reserve holds four.',
  someFront: 'One company must stand in front.', frontFirst: 'Fill the front of that lane first.',
};

// ---------- the orders, for buttons and the help sheet ----------
// name: the button. full: for assistive text and help. help: what it does and when.
export const ORDER = {
  charge: { name: 'Charge', full: 'Charge', help: 'Run at them. Best with horsemen, never at set spears.' },
  press: { name: 'Press', full: 'Press the attack', help: 'Push hard. A line on Hold throws you back.' },
  recharge: { name: 'Again', full: 'Wheel and charge again', help: 'Pull the horsemen out, turn, and strike again.' },
  hold: { name: 'Hold', full: 'Hold', help: 'Set your feet. Stops charges, pushes and arrows.' },
  release: { name: 'Release', full: 'Release the hold', help: 'Let them fight freely again. Costs nothing.' },
  loose: { name: 'Shoot', full: 'Shoot a great volley', help: 'Every bow at once. Best against horsemen and columns.' },
  fall: { name: 'Fall back', full: 'Fall back', help: 'Give ground. Fire and arrows land where you were.' },
  reserve: { name: 'Reserve', full: 'Send the reserve', help: 'A fresh company goes to this lane now.' },
  rally: { name: 'Rally', full: 'Rally', help: 'Steadies a lane that is about to break. Turns back runaways.' },
  firestorm: { name: 'Firestorm', full: 'Firestorm', help: 'Burns them two seconds later, and your own front if it is fighting.' },
  ward: { name: 'Ward', full: 'Ember ward', help: 'Ten seconds of shelter from fire, arrows and charges.' },
  courage: { name: 'Courage', full: 'Kindle courage', help: 'No one breaks for six seconds. The whole line.' },
  drake: { name: 'Dragon', full: 'Call the dragon', help: 'It burns a lane six seconds after its shadow.' },
};
// The Marshal's advice while a warning is up: what beats what, by the order that would do it. `met`: the lane is doing it already.
// `none`: nothing you have there helps. battle/moves.js chooses which of them is true at this moment.
export const ANSWER = {
  charge: { hold: 'Hold. Set the shields before they come.', loose: 'Shoot, and meet them with arrows.', charge: 'Charge first, while they are still lining up.' },
  recharge: { hold: 'Hold before they turn.', loose: 'Shoot as they come round.' },
  press: { hold: 'Hold. They will break on the shields.' },
  volley: { hold: 'Hold. Shields up.', charge: 'Charge, and be gone when the arrows fall.', ward: 'Raise a ward.', fall: 'Fall back. Let the arrows fall short.' },
  fall: { charge: '{Go} while their backs are turned.', loose: 'Shoot at their backs.' },
  reserve: { loose: 'Shoot, and catch them on the road.', charge: '{Go} now, before the fresh men arrive.' },
  strike: { loose: 'Shoot at the horsemen.', fall: 'Fall back. Give them no flank to find.' },
  rally: { charge: '{Go} now. No one listens under a push.' },
  allout: { hold: 'Hold in the lane that looks weakest.' },
  relief: { charge: '{Go} now, while they change places.' },
  tired: { charge: '{Go}. Do not let them breathe.' },
  still: { charge: '{Go} now, while they stand still.' },
  skirmish: { charge: '{Go} there. Nobody covers their bowmen.', loose: 'Shoot. They have no shields out there.' },
  captain: { charge: '{Go} there. If he falls, the rest lose heart.', loose: 'Shoot at the banner. He is in reach.' },
  mass: { charge: '{Go} where they are thin.' },
  feint: { hold: 'Do not follow. Hold where you stand.' },
  drums: { rally: 'Rally them before their hearts sink.', courage: 'Kindle courage before their hearts sink.' },
  close: { fall: 'Fall back, before the ring closes.' },
  crowd: { reserve: 'Send the reserve. One line will not stand it.' },
  hunt: { reserve: 'Send the reserve to cover your bowmen.', loose: 'Shoot at them, if nobody can come.' },
  pitch: { fall: 'Fall back from under it.' },
  sally: { charge: 'Charge into the open gate.' },
  ladders: { loose: 'Shoot at the ladders.', reserve: 'Send the reserve up to throw them down.' },
  ram: { loose: 'Shoot at the men who carry it.', firestorm: 'Burn it before it reaches the gate.', reserve: 'Send the reserve down to the gate.' },
  firestorm: { fall: 'Fall back from under it.', ward: 'Raise a ward over them.' },
  drake: { fall: 'Fall back from under it.', loose: 'Shoot at it when it comes low.', ward: 'Raise a ward over them.' },
  surge: { hold: 'Hold. They break up on a set line.' },
  pall: { fall: 'Fall back out of the cold.', courage: 'Kindle courage before it falls.', rally: 'Rally. Let them hear a voice.' },
  breach: { hold: 'Hold. Close the gap with shields.', fall: 'Fall back to the yard and stand there.' },
  yard: { charge: 'Charge in behind them, now.', loose: 'Shoot at their backs.' },
  gap: { charge: 'Charge through the gate before it closes.', loose: 'Shoot into the gap.' },
  met: 'They are set. Let them come.', none: 'Nothing there can stop it. Win somewhere else.',
};

// ---------- who is out there ----------
// What a company does, in five words at most.
export const TRAIT = {
  spears: 'stops horsemen when it holds', menatarms: 'hard to shift', archers: 'helpless in a melee', riders: 'fast, goes round flanks', knights: 'its charge breaks lines',
  siege: 'breaks walls', emberguard: 'the best on foot', axemen: 'breaks shields', rangers: 'shoots far, slips away', sellswords: 'good against horsemen',
  drifters: 'many, slow, never runs', ashbound: 'arrows hardly hurt it', hushed: 'men lose heart near it',
};
// Names, by house and kind of company. A house has two or three for each; further companies of the kind have none.
const KIND = { spears: 'spear', menatarms: 'foot', sellswords: 'foot', axemen: 'foot', emberguard: 'foot', archers: 'bow', rangers: 'bow', riders: 'horse', knights: 'horse', siege: 'engine' };
const NAMES = {
  varkald: { spear: ['The Toll Spears', 'The Pass Levy', 'Chain Street Men'], foot: ['The Reapers', 'The Iron Collectors', 'The Fists'], bow: ['The Crow Bows', 'The Tollhouse Bows'], horse: ["Tusk's Riders", 'The Black Bridles'], engine: ['Old Knocker', 'The Doorman'] },
  merrow: { spear: ['The Harbour Watch', 'The Quay Levy', 'The Net Menders'], foot: ['The Gilded Company', 'The Ninth Contract', 'The Heron Guard'], bow: ['The Masthead Bows', 'The Paid Arrows'], horse: ['The Silver Spurs', "The Factor's Horse"], engine: ['The Long Debt', 'The Interest'] },
  dravane: { spear: ['The Ash Road Levy', 'The Red Valley Men'], foot: ['The Scaled Guard', 'The Burnt Shields', 'The Oathmen'], bow: ['The Ember Bows', 'The Cliff Bows'], horse: ['The White Lances', "The Queen's Own", 'The Red Manes'], engine: ["The Dragon's Cough", 'The Cinder Throwers'] },
  hollin: { spear: ['The Hazel Spears', 'The Stag Hill Men'], foot: ['The Antler Guard', 'The Men of the Oak'], bow: ['The Quiet Bows', 'The Owl Company', 'The Long Shadow'], horse: ['The Fallow Riders', 'The Fern Horse'], engine: ['The Falling Tree'] },
  sarn: { spear: ['The Candle Spears', 'The Stair Pilgrims'], foot: ['The Dawn Guard', 'The Unburnt', 'The Lamp Brothers'], bow: ['The Choir', 'The Sparrow Bows'], horse: ['The Sun Lances', 'The Riders of the Vow'], engine: ['The Great Bell'] },
  lanternford: { spear: ['The Guild Spears', 'The Ferry Watch'], foot: ['The Lamplighters', 'The Bridge Company'], bow: ["The Fletchers' Guild", 'The Rooftop Bows'], horse: ["The Speaker's Horse", 'The Ford Riders'], engine: ['The Town Crane'] },
  stonekin: { spear: ['The Quarry Spears', 'The Gallery Men'], foot: ['The Splitters', "Dagny's Kin", 'The Anvil Shift'], bow: ['The Ledge Bows', 'The Goat Path Bows'], horse: ['The Shaggy Ponies'], engine: ['The Stone Mule'] },
  fens: { spear: ['The Eel Spears', 'The Reed Cutters'], foot: ['The Hook Crew', 'The Mudlarks'], bow: ['The Punt Bows', 'The Wet Strings'], horse: ['The Marsh Ponies'], engine: ['The Floating Fist'] },
  rebels: { spear: ['The Pitchforks', 'The Low Field Men', 'The Hungry'], foot: ['The Deserters', 'The Old Soldiers'], bow: ['The Poachers', 'The Barn Roof Bows'], horse: ['The Plough Horses', 'The Stolen Horse'], engine: ['The Borrowed Cart'] },
  // what people in the villages call them, who have only seen them from far off
  grey: { drifters: ['The Slow Ones', 'The Long Walk', 'The Field That Moves'], ashbound: ['The Black Coats', 'The Old Iron', 'The Clanking Men'], hushed: ['The Quiet', 'The Cold Breath', 'The Held Breath'] },
};
// n: which company of its kind on that side it is (0 is the first); turn: a number that stays the same all battle.
export const companyKind = (type) => KIND[type] || type;
export function companyName(owner, type, n, turn) {
  const H = Object.prototype.hasOwnProperty.call(NAMES, owner) ? NAMES[owner] : null, l = H && (H[type] || H[KIND[type]]);
  return l && n < l.length ? l[(n + turn) % l.length] : null;
}

// ---------- how it stands, and how it ended ----------
// One true sentence, at most 11 words. {l} {m} lanes as above; the first letter is made a capital.
export const NOW = {
  forming: 'They are forming up. Give your first orders.', mineGoing: 'Your army is breaking. Rally them, or send help.', mineGoingNone: 'Your army is breaking. Rally them.', theirsGoing: 'They are breaking. Keep at them.',
  empty: 'Nobody holds your {l}. A company must go there.', emptySoon: 'Nobody holds your {l}. The next company comes in a moment.', emptyNone: 'Nobody holds your {l}, and nobody is left to send.',
  wavers2: 'Your {l} and your {m} are breaking. Rally them.', wavers2Help: 'Your {l} and your {m} are breaking. Send the reserve.', waver: 'Your {l} is about to break. Rally it now.', waverHelp: 'Your {l} is about to break. Send the reserve there.', gap: 'The way {at} is open. Nobody stands in it.',
  theirs: 'They are about to break {at}.', theirsPress: 'They are about to break {at}. Press there.', win2: 'You are winning {at} and {mt}.', lose2: 'They are stronger {at} and {mt}.', win3: 'You are winning everywhere. Do not stop.', lose3: 'They are stronger everywhere. Something must change.',
  mixed: 'You are winning {at}. Your {m} is hard pressed.', win: 'You are winning {at}. The rest is even.', lose: 'Your {l} is hard pressed. The rest is even.',
  tired: 'Your {l} is tired. Send fresh men there.', tiredSoon: 'Your {l} is tired. Fresh men come in a moment.', tiredNone: 'Your {l} is tired, and nobody is left to send.', even: 'Your line is holding. Nobody gives way yet.',
  closing: 'The lines are closing. Nobody has struck yet.', apart: 'The lines stand apart. Only arrows can reach.', wall: 'They are at the foot of your wall.', wallOurs: 'You are at the foot of their wall.',
  gateMine: 'Your gate is open. Hold there, or fall back.', gateTheirs: 'Their gate is open. Charge through it now.', yardMine: 'They are inside the gate. The yard must hold.', yardTheirs: 'They are standing in the yard. Press them.',
  crackMine: 'Your gate is splitting. It will not last long.', crackTheirs: 'Their gate is splitting. Keep at it.',
  lost: 'Your {l} is lost. Lose one more and it is over.', back: 'The wall is down {at}. The streets must hold.', hush: 'They have stopped. Bring people up while you can.', over: 'It is over.',
};
// finished().why: how the first lane broke, and what made it final. You: it happened to your side.
export const WHY = {
  first: { own: 'Your {l} broke first', foe: 'Their line {at} broke first' },
  charge: { own: 'under a charge of their {who}', foe: 'under a charge of your {who}' }, push: { own: 'under a hard push', foe: 'when you pushed hard' },
  flank: { own: 'when they came round its side', foe: 'when you came round its side' }, arrow: { own: 'under their arrows', foe: 'under your arrows' },
  fire: { own: 'after their firestorm had burned it', foe: 'after your firestorm had burned it' }, drake: { own: 'after their dragon had burned it', foe: 'after your dragon had burned it' }, spill: { own: 'after your own fire had burned it too', foe: 'after their own fire had burned it too' }, trap: { own: 'in the trap it had walked into', foe: 'in a trap' },
  rebuff: { own: 'after it had pushed against locked shields', foe: 'on your locked shields' }, struck: { own: 'when your commander fell', foe: 'when their captain fell' },
  drums: { own: 'out of plain fear', foe: 'out of plain fear' }, close: { own: 'when they closed round it', foe: 'when you closed round it' }, crowd: { own: 'under the weight of men behind men', foe: 'under your weight' },
  hunt: { own: 'after horsemen got in among the bows', foe: 'after your horsemen got in among the bows' }, pitch: { own: 'under boiling pitch', foe: 'under boiling pitch' }, sally: { own: 'when they came out of the gate', foe: 'when you came out of the gate' },
  open: { own: 'at a bad moment', foe: 'when you struck at the right moment' }, gate: { own: 'when the gate gave way', foe: 'when their gate gave way' }, wall: { own: 'when the wall came down', foe: 'when their wall came down' },
  pall: { own: 'in the cold', foe: 'in the cold' }, beside: { own: 'when it saw the others run', foe: 'when it saw the others run' }, tired: { own: 'too tired to stand', foe: 'too tired to stand' }, worn: { own: 'worn down man by man', foe: 'worn down man by man' },
  // the second half
  noReserve: { own: 'and nobody was left to send', foe: 'and they had nobody left to send' }, captain: { own: 'and your commander was down', foe: 'and their captain was down' },
  numbers: { own: 'and there were simply more of them', foe: 'and you were simply more' }, spread: { own: 'and the fear went on to your {l}', foe: 'and the others saw it and ran' },
  read: { own: '', foe: 'and you saw their moves coming' },
  plain: { own: 'Your army came apart without one lane giving way first.', foe: 'Their army came apart without one lane giving way first.' },
  quit: 'They left the field when it began to cost too much.', 
  // you called them back: what had happened by then, and how it stood
  back: {
    plain: 'You called them back', early: ' before the lines had met.', drake: ' after their dragon had burned your {l}', fire: ' after their firestorm had burned your {l}', broke: ' after your {l} had broken', andIt: ' and it broke', andBroke: ' and your {l} had broken',
    late: ' Your line was already coming apart.', ahead: ' You were doing better than they were.', even: ' Neither side was winning yet.', behind: ' They were winning.',
  },
  dusk: { won: 'They could not break you before dark.', wall: 'They did not get over your wall before dark.', lost: 'You could not break them before dark.', lostWall: 'You did not get past their wall before dark.' },
  stand: {
    stop: ' until they stopped.', light: ' until it grew light.', wallHeld: 'The wall held', noWall: 'There was no wall, and the streets held',
    oneBack: 'The wall went down {at}, but the line behind it held', twoBack: 'The wall went down {at} and {mt}, but the lines behind it held', allBack: 'The wall went down everywhere, but the lines behind it held',
    oneLost: 'The {l} was lost, but the other two lanes held',
    twoLost: 'The {l} was lost first and then the {m}, and nobody could hold the hall with one lane.', heartLost: 'The {l} was lost, and after that people had no heart left to stand.', heart: 'The line was still there, but people had no heart left to stand.',
  },
  dawn: { won: 'You were still standing when the light came.', lost: 'The light came too late for you.' }, none: { own: 'There was nobody to fight for you.', foe: 'There was nobody to fight against.' },
};
// finished().turns: at most nine words each
export const MOMENT = {
  stand: { lost: 'The {l} was lost.', wall: 'The wall came down {at}.', gate: 'The gate went down.' }, through: { own: 'Their {who} came in through your gate.', foe: 'Your {who} went in through their gate.' },
  broke: { own: 'Your {who} broke {at}.', foe: 'Their {who} broke {at}.' }, struck: { own: 'Your commander fell.', foe: 'Their captain fell.' }, trap: { own: 'Your {l} walked into a trap.', foe: 'They walked into your trap {at}.' },
  gate: { own: 'Your gate gave way.', foe: 'Their gate gave way.' }, wall: { own: 'Your wall came down {at}.', foe: 'Their wall came down {at}.' }, charge: { own: 'Their {who} charged home {at}.', foe: 'Your {who} charged home {at}.' },
  rebuff: { own: 'Your {who} threw their charge back {at}.', foe: 'Their {who} threw your charge back {at}.' }, last: { own: 'You sent your last reserve {at}.', foe: 'They sent their last reserve {at}.' }, going: { own: 'Your whole line began to give way.', foe: 'Their whole line began to give way.' },
  // {who} is the number of men it cost
  drake: { own: 'Their dragon burned your {l}: {who} men.', foe: 'Your dragon burned them {at}: {who} men.' }, fire: { own: 'Their firestorm burned your {l}: {who} men.', foe: 'Your firestorm burned them {at}: {who} men.' },
};
export const fill = (t, l, m, who) => { const x = put(t, l, who, m); return x.charAt(0).toUpperCase() + x.slice(1); };

// Where the enemy is the Grey: the dead have no fear, do not break and do not run. They come apart. The same places as above, only
// what differs; everything else is said as of anybody.
export const GREY = {
  TURN: {
    waver: 'Their {who} are coming apart {at}.', waverHelp: 'Their {who} are coming apart {at}.', rout: 'Their {who} have come apart {at}.', destroyed: 'Their {who} have come apart {at}.', relief: 'More of them step in {at}.', rally: 'Their {who} are up again {at}.',
    half: 'Half of them lie still.', edge: 'Not many of them are left.', going: 'They are coming apart. Keep at them.', saved: 'They hold together again. It is not over.',
  },
  LAST: { rout: 'They have come apart. None of them turned round.', retreat: 'They walk back into the mist.' },
  NOW: { theirsGoing: 'They are coming apart. Keep at them.', theirs: 'They are coming apart {at}.', theirsPress: 'They are coming apart {at}. Press there.' },
  WHY: {
    first: 'Their line {at} came apart first', beside: 'cut down where it stood', tired: 'cut down where it stood', worn: 'cut down where it stood', drums: 'cut down where it stood', pall: 'cut down where it stood', struck: 'cut down where it stood',
    spread: 'and the rest came apart after it', noReserve: 'and no more of them were coming',
  },
  MOMENT: { broke: 'Their {who} came apart {at}.', going: 'They began to come apart everywhere.', last: 'The last of them came up {at}.' },
  STATE: { waver: 'coming apart', rout: 'fallen' },
};
// Said once, the first time a wall is counted in the numbers: yours, or theirs
export const WALLED = { own: 'Your wall makes your numbers bigger. Hold it.', foe: 'Their wall makes their numbers bigger. Break it.' };
// The word beside an army that has lost some of its fight, from light to grave
export const MOOD = { living: ['', 'shaken', 'failing', 'breaking'], grey: ['', 'thinner', 'few left', 'falling'] };

// ---------- names and states ----------
export const LANE_NAME = ['Left', 'Centre', 'Right'];
export const GROUND_NAME = { plains: 'Plains', hills: 'Hills', forest: 'Forest', mountain: 'Mountain', coast: 'Coast', marsh: 'Marsh' };
export const SKY_NAME = { clear: 'Clear', rain: 'Rain', fog: 'Fog', snow: 'Snow', heat: 'Heat' };
export const FORM = {
  shield: { name: 'Shield wall', line: 'Foot soldiers in front, archers behind the wings, horsemen held back.', none: 'Foot soldiers in front, archers behind the wings.' },
  hammer: { name: 'Hammer', line: 'Foot soldiers hold left and centre. Horsemen strike on the right.', none: 'You have no horsemen to strike with. Others take their place.' },
  horns: { name: 'Horns', line: 'Horsemen on both wings, foot soldiers in the centre.', none: 'You have no horsemen for the wings. Others stand there.', one: 'Horsemen on the left wing only. You have one company.' },
  deep: { name: 'Deep', line: 'Your two best companies on foot, one behind the other, in the centre.' },
};
export const STATE = {
  steady: 'steady', hold: 'holding', ready: 'lining up', charge: 'charging', press: 'pressing', fall: 'falling back',
  wheel: 'crossing over', pursue: 'giving chase', waver: 'wavering', rout: 'routed', up: 'coming up', reserve: 'in reserve', rest: 'resting', none: 'empty',
};
// What took the courage of a company that wavers, in two words that stand under the bar (battle/morale.js keeps the count)
export const FEAR = {
  loss: 'losses', tired: 'tired', fear: 'afraid', ran: 'others ran', flank: 'outflanked', arrow: 'arrows', fire: 'fire', spill: 'your own fire', drake: 'the dragon', charge: 'the charge', push: 'pushed hard', crowd: 'pushed hard', close: 'surrounded',
  hunt: 'horsemen', pitch: 'boiling pitch', sally: 'surprised', open: 'surprised', trap: 'the trap', rebuff: 'thrown back', gate: 'the gate', wall: 'the wall', ladders: 'the ladders', lost: 'a lane lost', back: 'no way back', struck: 'leader down', paid: 'only hired', engine: 'their engines',
};
// The last stand: what the bar over the field says of each wave, and the lines with which they come and with which people come up
export const WAVE = { 1: 'The first of them.', 2: 'More of them than before.', last: 'The last of them, and the most.', rest: 'They have stopped.' };
export const COME = {
  wave2: 'The next ones come out of the snow, no faster than the first.',
  wave3: 'All the others now. The field is full from hedge to hedge.',
  own: ['Your own companies come up from the lower town.', 'More of your own, out of the barns and the brewhouse.', 'The last of your companies come up. There are no more.'],
  folk: ['The town comes up. Bakers, grooms, the whole tannery.', 'More of the town. They have brought ladders to stand on.'],
  friend: ['{h} is at the south gate, as promised.', '{h} has come, with snow on every shoulder.', '{h} has come. They walked all night.'],
  lastlight: 'The soldiers of Lastlight get up from the kitchen floor and come out.',
};
export const OUTCOME = { won: 'Victory', lost: 'Defeat', left: 'Withdrawn' };

// What each commander's gift does, for the people sheet and the setup screen.
export const TRAITS = {
  bold: 'Charges hit harder. Stands too close to the front.',
  iron: 'Holding costs less, and men on Hold ignore a rout beside them.',
  horselord: 'Horsemen need half the run to charge, and fall back cheaply.',
  bowmaster: 'Bows shoot faster and harder.',
  butcher: 'The enemy starts afraid, and few who run get away.',
  beloved: 'Men stand longer for them, and take it hard if they fall.',
  quartermaster: 'The army tires slowly and its reserves come up sooner.',
  castellan: 'Their walls stand longer. Yours fall sooner.',
  flamebearer: 'Fire costs 1 Ember less and comes sooner.',
  fox: 'Reads the enemy early, and is hard to read.',
  lucky: 'Rarely hurt.',
};
