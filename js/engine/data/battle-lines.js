// Every line of text a battle can show, and the two small functions that choose one. No numbers here.
// Tokens: {l} left, centre or right as the player sees it; {at} "on the left", "in the centre", "on the right";
// {who} the unit's plain name. A line in the ticker is at most 9 words, so it fits a small phone in one go.

export const LANE = ['left', 'centre', 'right'];
export const WHO = {
  spears: 'spears', menatarms: 'men-at-arms', archers: 'archers', riders: 'riders', knights: 'knights', siege: 'engines',
  emberguard: 'Emberguard', axemen: 'axemen', rangers: 'rangers', sellswords: 'sellswords',
  drifters: 'Drifters', ashbound: 'Ashbound', hushed: 'Hushed',
};

// Announcements. A temper's own lines are used first when it has any, in turn with the common ones.
export const TELL = {
  charge: {
    any: ['Their {who} are forming on your {l}.', 'Horns {at}. Their {who} will charge.'],
    bully: ['The shouting has stopped. Watch your {l}.'],
    proud: ['Their {who} dress ranks on your {l}. Unhurried.'],
    reaver: ['They are racing each other for your {l}.'],
    stonekin: ['Axes up on your {l}. They will run.'],
    zealot: ['They kneel, rise, and face your {l}.'],
    banker: ['Paid men are lining up on your {l}.'],
    hunter: ['Their {who} slip out toward your {l}.'],
  },
  press: {
    any: ['Their {l} is closing up to push.', 'They mean to press your {l}.'],
    bully: ['Shoulders down. They will shove your {l}.'],
    proud: ['They expect your {l} to give way.'],
    banker: ['They have priced your {l}. Expect a push.'],
    stonekin: ['The axes close up on your {l}.'],
    zealot: ['One drum. They will push your {l}.'],
  },
  recharge: {
    any: ['Their {who} wheel round on your {l}.', 'Their {who} pull back {at} to return.'],
    proud: ['Their {who} want your {l} twice.'],
  },
  volley: {
    any: ['Bows are drawing on your {l}.', 'Their archers nock {at}.'],
    hunter: ['It goes quiet. Arrows for your {l}.'],
    banker: ['Arrows for your {l}, paid in advance.'],
  },
  hold: {
    any: ['Their {l} sets its feet.', 'Shields lock along their {l}.'],
    stonekin: ['Their {l} will not move now.'],
    banker: ['Their {l} digs in to wait you out.'],
  },
  fall: {
    any: ['Their {l} is giving ground.'],
    hunter: ['Their {l} falls back. It looks easy.'],
    reaver: ['Their {l} is leaving with what it has.'],
  },
  reserve: {
    any: ['A fresh banner moves up their {l}.', 'Their reserve is coming up the {l}.'],
    banker: ['More hired men come up the {l}.'],
  },
  strike: {
    any: ['Their {who} mean to round your {l}.', 'Horse behind their {l}. Mind your flank.'],
    proud: ['Their {who} are going round your {l}.'],
  },
  rally: {
    any: ['Their captain rides to the {l}.', 'Someone is steadying their {l}.'],
    bully: ['Their {l} is being shouted into line.'],
    zealot: ['A lantern goes up on their {l}.'],
  },
  allout: {
    any: ['Drums. Their whole line is coming.'],
    bully: ['They are all coming. All of them.'],
    zealot: ['The hymn stops. Here they all come.'],
  },
  firestorm: { any: ['The air over your {l} is shimmering.'], zealot: ['Their Keepers are chanting at your {l}.'] },
  ward: { any: ['A heat haze stands over their {l}.'] },
  courage: { any: ['Their line takes up a hymn.'] },
  drake: { any: ['A shadow is circling over your {l}.'], proud: ['The dragon has seen your {l}.'] },
  surge: { any: ['The fog quickens on your {l}.', 'They are walking faster on your {l}.'] },
  pall: { any: ['A hush settles over your {l}.', 'Breath smokes on your {l}. It is quiet.'] },
};

// Shown when the player's answer was the right one (event `read`, by `why`).
export const READ = {
  spears: 'The spears were set. The charge breaks.',
  ward: 'The ward takes the worst of it.',
  volley: 'Your arrows met them on the way.',
  rear: 'You caught them walking backwards.',
  shieldwall: 'They pushed a wall. The wall won.',
  shields: 'Shields up in time. Arrows wasted.',
  column: 'You caught them in column {at}.',
  outranged: 'Your line stepped back. Their arrows fell short.',
  pressed: 'No one hears a captain under a push.',
  slipped: 'They rode round and found no flank.',
  fire: 'The fire fell where you used to be.',
  pall: 'The cold passed over empty ground.',
};

// Turning points. own: it happened to the player's side; foe: to the enemy.
export const TURN = {
  waver: { own: 'Your {who} are wavering {at}.', foe: 'Their {who} are wavering {at}.' },
  rout: { own: 'Your {who} have broken {at}.', foe: 'Their {who} have broken {at}.' },
  destroyed: { own: 'Your {who} are gone.', foe: 'Their {who} are gone.' },
  flank: { own: 'Your {who} are round their {l} flank.', foe: 'They are round the side on your {l}.' },
  relief: { own: 'Fresh {who} take over {at}.', foe: 'They have changed their front {at}.' },
  rally: { own: 'Your {who} have turned back to fight.', foe: 'Their {who} have turned round again.' },
  braced: { own: 'Their horse broke on your {who}.', foe: 'Your horse broke on their {who}.' },
  plug: { own: 'The reserve fills the gap {at}.', foe: 'They have filled the gap {at}.' },
  more: 'More shapes come out of the fog.',
  arrive: { own: 'More of your column comes up.', foe: 'More of them come up the road.' },
  ally: { own: 'Friendly banners on the road behind you.', foe: 'New banners behind their line.' },
  defect: { own: 'Some of theirs have crossed to you.', foe: 'Some of your own have changed sides.' },
  wall: { own: 'The wall is down on your {l}.', foe: 'There is a breach {at}.' },
  gate: { own: 'Your gate is down.', foe: 'Their gate is down.' },
  struck: { own: 'Your commander is down.', foe: 'Their captain is down.' },
  half: { own: 'Half your strength is gone.', foe: 'Half their strength is gone.' },
  edge: { own: 'Your army is close to breaking.', foe: 'They are close to breaking.' },
  base: { own: 'Your backs are to the wall {at}.', foe: 'They have nowhere left to go {at}.' },
  ownReserve: 'No word from you. The reserve goes in.',
  ownRally: 'No word from you. Your captains rally the {l}.',
  drakeHurt: 'The dragon is bleeding.', drakeGone: 'The dragon has had enough and leaves.',
  dusk: 'The light is going. Half a minute.', dawn: 'First light is close. Half a minute.',
};

// The last line, by how it ended and for whom.
export const LAST = {
  won: { rout: 'Their line is gone. The field is yours.', destroyed: 'No one is left standing against you.', retreat: 'They are leaving the field.', dusk: 'Dark. They never got past you.', dawn: 'First light. You are still here.', ebb: 'They stop, turn, and walk into the fog.' },
  lost: { rout: 'Your line is gone.', destroyed: 'There is no one left to order.', retreat: 'You leave the field in good order.', dusk: 'Dark, and their line still stands.', dawn: 'First light finds you outside the walls.' },
  // The last stand. Nobody walks away from that one: the scene after it begins with them standing there.
  stand: {
    won: { ebb: 'They have stopped. All of them. They look up.', dawn: 'First light. They have stopped, and are looking up.', destroyed: 'The front ones are down. The rest have stopped.', rout: 'They have stopped. All of them. They look up.' },
    lost: { rout: 'Your line is gone. They walk on through it.' },
  },
  quit: { banker: 'They have done the sum and left.', hunter: 'They are gone between the trees.', reaver: 'They have what they came for.' },
};

// Setup screen: one habit per temper, one line per ground, sky and wall, one note per unit.
export const HABIT = {
  captain: 'Does nothing foolish.', bully: 'Attacks early and does not stop.', banker: 'Will leave if it starts to cost.',
  proud: 'Trusts to horse, and strikes hardest.', hunter: 'Shoots, steps back, shoots again.', zealot: 'Burns what stands still.',
  reaver: 'Quick to come and quick to go.', stonekin: 'Slow, and hard to shift.', grey: 'Does not stop. Does not break.',
};
export const GROUND = {
  plains: 'Open ground. Horse hit harder here.',
  hills: 'The defender shoots further and holds better. Climbing tires.',
  forest: 'Trees spoil bows and horse. Not rangers.',
  mountain: 'Steep. Slow for all, no place for horse.',
  coast: 'Firm sand. Nobody has the better of it.',
  marsh: 'Wet ground. Slow, tiring, and cruel to armour.',
};
export const SKYLINE = {
  clear: 'Clear. Nobody can blame the weather.', rain: 'Rain. Bows, fire and charges are all weaker.',
  fog: 'Fog. Bows see less, and warnings come late.', snow: 'Snow. Slow going, and men tire fast.', heat: 'Heat. Armour tires fast.',
};
export const WALLS = ['No walls.', 'A palisade. It burns.', 'Stone walls. Ladders cost lives.', 'High walls. Bring engines, or patience.'];
export const NOTE = {
  spears: 'Cheap. On Hold they stop horse.', menatarms: 'Hold a line all day. Knights ride them down.',
  archers: 'Deadly behind a line, helpless in front of one.', riders: 'Ride down bows. Keep them off spears.',
  knights: 'One charge can end a lane. Sellswords can stop it.', siege: 'Break walls. Useless in a melee.',
  emberguard: 'The best foot there is. They burn Ember every season.', axemen: 'Cut through armour. Slow to arrive.',
  rangers: 'Shoot far, step away from foot, love a forest.', sellswords: 'Solid, and good against horse. They count the odds.',
  drifters: 'Many and slow. They do not run.', ashbound: 'Armoured and slow. Steel hardly helps.', hushed: 'Where they stand, men lose heart and fire costs more.',
};

const AT = ['on the left', 'in the centre', 'on the right'];
const put = (t, l, who) => t.replace('{l}', LANE[l] || 'line').replace('{at}', AT[l] || 'along the line').replace('{who}', who || 'line');
export function tellLine(intent, persona, n, l, who) {
  const T = TELL[intent];
  if (!T) return '';
  const own = T[persona] || [], all = own.concat(T.any);
  return put(all[n % all.length], l, who);
}
// How much a line matters: a line never replaces a heavier one that has been up for less than 2.5 seconds.
export const RANK = { telegraph: 3, end: 3, cmd: 3, read: 2, rout: 2, destroyed: 2, flank: 2, wall: 2, mark: 2, drake: 2, defect: 2, reinforce: 2, order: 1, impact: 1, waver: 1, relief: 1, rally: 1, arrive: 1 };
// The ticker's line for one event, or null when the event is only for the canvas and the sound. me: the player's side index (0).
export function lineFor(B, e) {
  const u = e.u !== undefined ? B.units.find((x) => x.id === e.u) : null, w = u ? WHO[u.type] : '', side = (s) => (s === 0 ? 'own' : 'foe');
  const T = (key, s, l, who) => put(TURN[key][side(s)], l, who);
  switch (e.k) {
    case 'telegraph': return e.s === 1 ? e.text : null;
    case 'read': return put(READ[e.why], e.l);
    case 'order':
      if (e.o === 'plug') return T('plug', e.s, e.l);
      if (e.own && e.s === 0) return put(e.o === 'reserve' ? TURN.ownReserve : TURN.ownRally, e.l);
      return null;
    case 'waver': return T('waver', u.side, e.l, w);
    case 'rout': return T('rout', u.side, e.l, w);
    case 'destroyed': return T('destroyed', u.side, e.l, w);
    case 'flank': return T('flank', u.side, e.l, w);
    case 'relief': return T('relief', u.side, e.l, w);
    case 'rally': return T('rally', u.side, e.l, w);
    case 'impact': { if (!e.reflected) return null; const d = B.units.find((x) => x.id === e.target); return T('braced', d.side, e.l, WHO[d.type]); }
    case 'arrive': return T('arrive', e.s);
    case 'reinforce': return e.text || T('ally', e.s);
    case 'defect': return e.text || T('defect', e.s);
    case 'wall': return T(e.l === 1 ? 'gate' : 'wall', B.set.wall.side, e.l);
    case 'cmd': return T('struck', e.s);
    case 'mark': return typeof TURN[e.what] === 'string' ? TURN[e.what] : T(e.what, e.s, e.l);
    case 'drake': return e.phase === 'wounded' ? TURN.drakeHurt : e.phase === 'gone' ? TURN.drakeGone : null;
    case 'end': { const won = e.winner === 0, L = B.set.kind === 'stand' ? LAST.stand[won ? 'won' : 'lost'][e.reason] : null; if (L) return L; return won && e.reason === 'retreat' && LAST.quit[B.sides[1].persona] ? LAST.quit[B.sides[1].persona] : (won ? LAST.won : LAST.lost)[e.reason] || ''; }
    default: return null;
  }
}

// ---------- why an order is refused ----------
export const SAY = {
  notBegun: 'The battle has not begun.', begun: 'The battle has begun.', over: 'The battle is over.',
  noSide: 'There is no such side in this battle.', notYours: 'They do not take your orders.',
  noOrder: 'No such order.', noCommand: 'Not enough Command.', notReady: 'Not ready yet.',
  noLeader: 'No unit leads that lane.', noCharge: 'They cannot charge.', busy: 'They are busy.', noFoe: 'No enemy to charge there.',
  burning: 'The ground is burning.', keepWall: 'They will not leave the wall.', horseWall: 'Horse cannot charge a wall.',
  onWall: 'They are already holding the wall.', noBows: 'No bows with a target in that lane.', noReserve: 'No reserve left.',
  noRally: 'No one to rally there.', mortal: 'There is nowhere to go.',
  noSpell: 'No such spell.', noEmber: 'Not enough Ember.', brand: 'The brand is still rekindling.', nothingToBurn: 'Nothing to burn there.',
  noDrake: 'The dragon will not come.', drakeWheeling: 'The dragon is still wheeling.',
  noForm: 'No such formation.', onePlace: 'One unit, one place.', allPlaced: 'Every unit needs a place.', fourReserve: 'The reserve holds four.',
  someFront: 'Someone must stand in front.', frontFirst: 'Fill the front of that lane first.',
};

// ---------- the orders, for buttons and the help sheet ----------
// name: the button. full: for assistive text and help. help: what it does and when.
export const ORDER = {
  charge: { name: 'Charge', full: 'Charge', help: 'Run at them. Best with horse, never at set spears.' },
  press: { name: 'Press', full: 'Press the attack', help: 'Push hard. A line on Hold throws you back.' },
  recharge: { name: 'Again', full: 'Wheel and charge again', help: 'Pull the horse out, turn, and strike again.' },
  hold: { name: 'Hold', full: 'Hold', help: 'Set your feet. Stops charges, pushes and arrows.' },
  release: { name: 'Release', full: 'Release the hold', help: 'Let them fight freely again. Costs nothing.' },
  loose: { name: 'Loose', full: 'Loose a great volley', help: 'Every bow at once. Best against horse and columns.' },
  fall: { name: 'Fall back', full: 'Fall back', help: 'Give ground. Fire and arrows land where you were.' },
  reserve: { name: 'Reserve', full: 'Send the reserve', help: 'A fresh company goes to this lane.' },
  rally: { name: 'Rally', full: 'Rally', help: 'Steadies a lane and turns back those who ran.' },
  firestorm: { name: 'Firestorm', full: 'Firestorm', help: 'Burns what stands still, two seconds later.' },
  ward: { name: 'Ward', full: 'Ember ward', help: 'Ten seconds of shelter from fire, arrows and charges.' },
  courage: { name: 'Courage', full: 'Kindle courage', help: 'No one breaks for five seconds. The whole line.' },
  drake: { name: 'Dragon', full: 'Call the dragon', help: 'It burns a lane six seconds after its shadow.' },
};
// The Marshal's advice while a warning is up: what beats what.
export const ANSWER = {
  charge: 'Hold, if spears stand there. Or meet them with arrows.',
  recharge: 'Hold before they turn, or loose as they come.',
  press: 'Hold. They will break on the shields.',
  volley: 'Hold. Shields up.',
  hold: 'Leave them standing. Win somewhere else.',
  fall: 'Charge them while their backs are turned.',
  reserve: 'Loose, and catch them in column.',
  strike: 'Loose at the horse, or fall back.',
  rally: 'Press now. No one listens under a push.',
  allout: 'Hold the lane that looks weakest.',
  firestorm: 'Fall back from under it, or raise a ward.',
  ward: 'Keep your arrows for another lane.',
  courage: 'Let it pass, then press.',
  drake: 'Fall back, raise a ward, or loose at it.',
  surge: 'Hold. They break up on a set line.',
  pall: 'Fall back out of the cold, or kindle courage.',
};

// ---------- names and states ----------
export const LANE_NAME = ['Left', 'Centre', 'Right'];
export const GROUND_NAME = { plains: 'Plains', hills: 'Hills', forest: 'Forest', mountain: 'Mountain', coast: 'Coast', marsh: 'Marsh' };
export const SKY_NAME = { clear: 'Clear', rain: 'Rain', fog: 'Fog', snow: 'Snow', heat: 'Heat' };
export const FORM = {
  shield: { name: 'Shield wall', line: 'Foot in front, bows behind the wings, horse held back.' },
  hammer: { name: 'Hammer', line: 'Foot holds left and centre. Horse strikes on the right.' },
  horns: { name: 'Horns', line: 'Horse on both wings, foot in the centre.' },
  deep: { name: 'Deep', line: 'Your two best foot stacked in the centre.' },
};
export const STATE = {
  steady: 'steady', hold: 'holding', ready: 'dressing ranks', charge: 'charging', press: 'pressing', fall: 'falling back',
  wheel: 'wheeling', pursue: 'giving chase', waver: 'wavering', rout: 'routed', up: 'coming up', reserve: 'in reserve', rest: 'resting', none: 'empty',
};
export const OUTCOME = { won: 'Victory', lost: 'Defeat', left: 'Withdrawn' };

// What each commander's gift does, for the people sheet and the setup screen.
export const TRAITS = {
  bold: 'Charges hit harder. Stands too close to the front.',
  iron: 'Holding costs less, and men on Hold ignore a rout beside them.',
  horselord: 'Horse need half the run to charge, and fall back cheaply.',
  bowmaster: 'Bows shoot faster and harder.',
  butcher: 'The enemy starts afraid, and few who run get away.',
  beloved: 'Men stand longer for them, and take it hard if they fall.',
  quartermaster: 'The host tires slowly and its reserves come up sooner.',
  castellan: 'Their walls stand longer. Yours fall sooner.',
  flamebearer: 'Fire costs 1 Ember less and comes sooner.',
  fox: 'Reads the enemy early, and is hard to read.',
  lucky: 'Rarely hurt.',
};
