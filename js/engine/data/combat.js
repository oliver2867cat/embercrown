// Every number the battle uses. Plain data, no logic: to change the balance, change this file and run
// `node tools/battle-matrix.mjs`. The numbers were tuned together over many thousands of battles.

export const TPS = 10;          // simulation ticks per second at 1x
export const DT = 1 / TPS;

// Field geometry. One axis per lane: y = 0 is the player's baseline (bottom of the screen),
// y = 100 the enemy's baseline (top). "Depth" d is the distance from a unit's OWN baseline.
export const G = {
  LEN: 100,
  FRONT: 28,        // depth of the front row at deployment
  SUPPORT: 16,      // depth of the support row at deployment
  RESERVE: 5,       // depth of the reserve
  OFFSET: 12,       // a support unit follows this far behind its front unit
  WALK: 4.0,        // every unit advances at min(own speed, WALK) unless charging
  CONTACT: 0.5,     // fronts closer than this are in melee
  FALL_DIST: 15,    // paces given up by Fall back
  RING: 6,          // a unit that moves further than this from where a spell was aimed escapes most of it
  FIELD_MAX: 10,    // companies a side may have on the field at the start; the rest wait in column behind
  RESERVE_MAX: 4,   // the column feeds the reserve while it holds fewer than this
  ARRIVE_T: 80,     // ticks between two companies of the column coming up
};

// Unit roster. men = soldiers at full strength. atk/def = melee. arm = missile resistance (damage divisor).
// mis/range/reload = ranged. chg = charge weight. brc = share of a charge stopped when braced (Hold).
// spd = paces per second. mor = morale at full strength (tier Green). sta = fatigue multiplier (heavier = more).
// cls: inf, cav, rng, eng, hol.   val = weight on the field, used for each side's standing strength and breaking point.
// muster = the value of a full company on the map (systems spec 10.1). It must agree with data/units.js.
export const TYPES = {
  spears:     { name: 'Levy Spears',     men: 120, atk: 8,  def: 10, arm: 1.0, shield: 1, mis: 0,  range: 0,  reload: 0,  chg: 3,  brc: 0.80, spd: 4.0, mor: 55, sta: 1.0, cls: 'inf', val: 60, muster: 10, anticav: 1.3 },
  menatarms:  { name: 'Men-at-Arms',     men: 100, atk: 12, def: 14, arm: 1.7, shield: 1, mis: 0,  range: 0,  reload: 0,  chg: 5,  brc: 0.40, spd: 3.6, mor: 75, sta: 1.2, cls: 'inf', val: 120, muster: 18, heavy: 1 },
  archers:    { name: 'Archers',         men: 80,  atk: 4,  def: 5,  arm: 0.9, shield: 0, mis: 10, range: 45, reload: 25, chg: 0,  brc: 0.10, spd: 4.2, mor: 55, sta: 1.0, cls: 'rng', val: 80, muster: 12 },
  riders:     { name: 'Riders',          men: 70,  atk: 10, def: 10, arm: 1.2, shield: 0, mis: 0,  range: 0,  reload: 0,  chg: 12, brc: 0.10, spd: 7.5, mor: 65, sta: 0.9, cls: 'cav', val: 110, muster: 16 },
  knights:    { name: 'Knights',         men: 50,  atk: 14, def: 20, arm: 2.2, shield: 1, mis: 0,  range: 0,  reload: 0,  chg: 20, brc: 0.20, spd: 6.5, mor: 85, sta: 1.3, cls: 'cav', val: 200, muster: 28, heavy: 1 },
  siege:      { name: 'Siege Engines',   men: 24,  atk: 2,  def: 4,  arm: 1.0, shield: 0, mis: 12, range: 85, reload: 80, chg: 0,  brc: 0.00, spd: 1.5, mor: 50, sta: 1.0, cls: 'eng', val: 90, muster: 6 },
  emberguard: { name: 'Emberguard',      men: 60,  atk: 14, def: 13, arm: 1.6, shield: 1, mis: 0,  range: 0,  reload: 0,  chg: 6,  brc: 0.40, spd: 3.8, mor: 85, sta: 1.1, cls: 'inf', val: 190, muster: 30, heavy: 1, embersteel: 1 },
  axemen:     { name: 'Stonekin Axemen', men: 80,  atk: 15, def: 10, arm: 1.3, shield: 0, mis: 0,  range: 0,  reload: 0,  chg: 8,  brc: 0.30, spd: 3.4, mor: 80, sta: 1.1, cls: 'inf', val: 150, muster: 20, sunder: 1 },
  rangers:    { name: 'Hollin Rangers',  men: 70,  atk: 7,  def: 7,  arm: 1.0, shield: 0, mis: 13, range: 55, reload: 22, chg: 0,  brc: 0.10, spd: 4.6, mor: 70, sta: 0.9, cls: 'rng', val: 140, muster: 18, evade: 2, woodcraft: 1 },
  sellswords: { name: 'Sellswords',      men: 100, atk: 12, def: 13, arm: 1.5, shield: 1, mis: 0,  range: 0,  reload: 0,  chg: 5,  brc: 0.60, spd: 3.8, mor: 68, sta: 1.0, cls: 'inf', val: 110, muster: 18, paid: 1, anticav: 1.3 },
  // The Hollowed. No morale, never rout, strength falls in step with numbers, fall apart at 20 percent.
  drifters:   { name: 'Drifters',        men: 160, atk: 4.6,  def: 4,  arm: 0.8, shield: 0, mis: 0,  range: 0,  reload: 0,  chg: 0,  brc: 0.30, spd: 2.4, mor: 0,  sta: 0,   cls: 'hol', val: 50, muster: 14 },
  ashbound:   { name: 'Ashbound',        men: 100, atk: 10.5,  def: 13, arm: 1.8, shield: 0, mis: 0,  range: 0,  reload: 0,  chg: 0,  brc: 0.50, spd: 2.4, mor: 0,  sta: 0,   cls: 'hol', val: 120, muster: 14 },
  hushed:     { name: 'The Hushed',      men: 50,  atk: 3,  def: 6,  arm: 1.0, shield: 0, mis: 0,  range: 0,  reload: 0,  chg: 0,  brc: 0.00, spd: 2.2, mor: 0,  sta: 0,   cls: 'hol', val: 90, muster: 14, pall: 1 },
};

// Experience tiers: Green 0, Trained 1, Veteran 2, Elite 3.
export const XP = { atk: 0.06, def: 0.06, mor: 6, fat: 0.08, mis: 0.05 };

export const K = {
  FORM: 30,            // ticks of form-up before anyone moves (orders may already be given)
  // fortune: each unit has a form on the day, a nerve, and a tide that turns every few seconds
  DAY_LO: 0.85, DAY_HI: 1.15, NERVE_LO: 0.88, NERVE_HI: 1.12, TIDE_T: 100, TIDE_LO: 0.7, TIDE_HI: 1.3,
  // melee
  MELEE: 1.0,          // men per second killed when atk == def at full strength
  STR_FLOOR: 0.5,      // a formed unit keeps this share of its punch however thin it gets
  HOLD_ATK: 0.65, HOLD_DEF: 1.25, HOLD_MOR: 1.0, HOLD_FAT: 0.7, BRACE_SET: 15, SHIELD: 2.0,
  PRESS_ATK: 1.3, PRESS_DEF: 0.9, PRESS_T: 60, PRESS_SHOCK: 6, CLOSE_RANKS: 20, UP_AGAIN: 40, PRESS_REBUFF: 10, MOMENTUM_T: 40,
  FALL_DEF: 0.7, ROUT_DEF: 0.5, WAVER_ATK: 0.8, DISORDER_ATK: 0.75,
  FLANK_DEF: 0.8, FLANK_SPLIT: 0.3, FLANK_SHOCK: 8, FLANK_DRAIN: 1.0, WHEEL_T: 40,
  // charge
  CHARGE: 1.0, SHOCK: 1.3, AUTO_CHARGE: 0.5, FLANK_CHARGE: 0.5, STRIKE_T: 30, RUNUP: 12, CHARGE_SPD_CAV: 1.6, CHARGE_SPD_INF: 1.5, CHARGE_MAX_T: 80,
  NATURAL_BRACE: 0.25, REFLECT: 0.6, REFLECT_SHOCK: 10, DISORDER_T: 40, REAR: 1.5, SUPPRESSED_CHARGE: 0.5,
  // ranged
  RANGED: 0.12, ENGINE_SHOCK: 2, LOOSE_MULT: 2, LOOSE_SHOCK: 4, LOOSE_SHOCK_EXTRA: 2, SUPPRESS_T: 30,
  INTO_MELEE: 0.5, LOOSE_INTO_MELEE: 0.6, ENFILADE: 0.6, CHARGING_TARGET: 1.25, COLUMN: 1.25,
  // morale
  M_CAS: 1.6, M_WIN: 0.4, WAVER: 25, SHAKY: 14 /* below this they may run at any moment */, PANIC: 0.25, CALM_T: 80 /* after a rally, words from the other side do half as much */, WAVER_BREAK: 0.08, REGEN: 2.0, REGEN_RESERVE: 1.0, RESERVE_CAP: 0.5, REGEN_AFTER_MELEE: 20, REGEN_AFTER_SHOT: 30,
  CAP_FLOOR: 0.4, RANKS_BEHIND: 0.85, BANNER: 0.8,
  ROUT_SAME: 5, ROUT_ADJ: 3, ROUT_FAR: 1, THEY_RUN: 8, THEY_RUN_FAR: 2,
  RALLY: 15, RALLY_BACK: 0.3, COURAGE: 14, COURAGE_T: 60,
  SPENT_AT: 75, SPENT_DRAIN: 0.4, PAID_AT: 0.6, PAID_DRAIN: 1.0, GREY_COLD: 0.5, PALL_DRAIN: 0.4, PALL_SHOCK: 12, PALL_FAT: 10, SURGE_T: 60, SURGE_ATK: 1.5,
  // fatigue per second
  F_MARCH: 0.6, F_CHARGE: 2.5, F_MELEE: 1.0, F_SHOOT: 0.3, F_REST: 2.0, F_RESERVE: 3.0, F_PRESS: 2.0,
  F_ATK: 0.30, F_DEF: 0.15, F_SPD: 0.25,
  // rout and pursuit
  ROUT_SPD: 1.25, PARTING: 2.0, PURSUE: 1.5, PURSUE_T: 60, HESITATE: 20, FALL_SPD: 1.2, FALL_PARTING: 1.0,
  SHATTER: 0.10, CRUMBLE: 0.40, DISBAND: 0.25, XP_WON: 0.5, XP_LOST: 0.25,
  // army
  COLUMN_ATK: 0.03, COLUMN_MAX: 0.6,   // attack for every company still waiting behind the field
  BASE: 8, BASE_DRAIN: 1.0,            // an enemy front this close to your baseline costs every unit on the field this much morale a second
  // when a side is beaten (see end.js): it stands on fewer than HELD steady lanes, has nobody fresh left to send, and its strength is
  // under its breaking point, for GOING ticks together. Whoever brings one of the three back in that time has saved the day.
  HELD: 2, GOING: 50, STANDING: 0.03 /* and while it is not beaten its strength never shows less than its breaking point and this */, BREAK_GAP: 25 /* ticks between two companies that run on one side */, HEART_LOW: 0.3 /* a company at the end of its courage counts for this much of itself */, HEART_FULL: 0.6 /* of its best: from here on it counts whole */,
  // a lane nobody holds: the support steps up at once, the next reserve walks in unasked after PLUG_T
  BREAK_AT: 0.35, STAND_AT: 0.08, GREY_EBB: 0.24, DAY_FIELD: 2400, DAY_WALL: 1700, DAY_STAND: 3000, DAY_EACH: 50, PLUG_T: 40, RELIEVE_T: 10, REST_T: 200, REST_HORSE: 150, READ_BONUS: 2, MET_BACK: 1, COMMIT_SPD: 1.3, COMMIT_WING_DELAY: 15,
  // spells and drake
  FIRE_FRONT: 0.15, FIRE_SUPPORT: 0.10, FIRE_MIN: 8, FIRE_SHOCK: 14, FIRE_SHOCK_SUP: 8, FIRE_HORSE: 10, FIRE_MISS: 0.25, FIRE_HOLLOW: 1.5, GREY_ANSWER: 40, GREY_ANSWER_T: 150, FIRE_SPILL: 0.3, FIRE_CAST: 20, FIRE_BURN: 60,
  WARD_T: 100, WARD_MIS: 0.3, WARD_FIRE: 0.25, WARD_CHARGE: 0.7,
  DRAKE_FRONT: 0.15, DRAKE_SUPPORT: 0.10, DRAKE_SHOCK: 8, DRAKE_SHOCK_SUP: 5, DRAKE_CD: 300, DRAKE_CAST: 60, DRAKE_STING: 0.6,
  SPELL_CD: 150,
  // commander
  // openings: for a few seconds a company is not ready for a blow. Who strikes then strikes harder
  OPEN_DEF: 0.75, OPEN_T: 40, OPEN_SHOCK: 6, OPEN_LOSS: 0.04, REST_FAT: 20, REST_MOR: 5, SKIRMISH: 2.6, SKIRMISH_SHOCK: 7, CAUGHT: 0.1, CAUGHT_SHOCK: 10, HUNT_LOSS: 0.15, HUNT_SHOCK: 12, HUNT_PAID: 0.15, CAPTAIN_MOR: 10, CAPTAIN_HIT: 0.4, BRAVE_T: 70, BRAVE_ATK: 1.2,
  MASS_SHOCK: 6, TRAP_T: 60, TRAP_SHOCK: 14, TRAP_LOSS: 0.06, FEINT_COOL: 6, DRUMS_SHOCK: 7, DRUMS_SUPPORT: 3, CLOSE_LOSS: 0.05, CLOSE_SHOCK: 7, CROWD_SHOCK: 6,
  // walls: pitch from above, a sally, ladders and the ram
  BREACH_LOSS: 0.1, BREACH_FEAR: 13, PITCH_LOSS: 0.07, PITCH_SHOCK: 8, SALLY_GATE: 0.35, SALLY_SHOCK: 11, SALLY_LOSS: 0.06, CLIMB_T: 100, CLIMB_SHOCK: 6, RAM_HIT: 0.3,
  // a gate that breaks is open for GATE_T: both sides feel it, a charge through it counts for more, and the yard behind it is a second line
  GATE_CRACKS: 0.5, CRACK_SHOCK: 4, GATE_T: 140, GATE_STUN: 30, GATE_SHOCK: 6, GATE_SHUT: [8, 14], GATE_LIFT: 8, GATE_CHARGE: 1.8, GATE_LOSS: 0.08, YARD_DEF: 1.3, YARD_CHARGE: 0.6, YARD_DEPTH: 15, COME_ON: 25,
  // the last stand: a lane that nobody holds for LOST_T is lost; a wave that has only WAVE_LEFT of itself left stops, and the next comes WAVE_T later
  LOST_T: 45, LANE_LOST: 10, LANES_LOST: 2, WAVE_T: 80, WAVE_LEFT: 0.35, WAVE_DEPTH: 14, HELP_LIFT: 6, STAND_EBB: 0.25, STAND_BREATH: 45,
  HAZ_LANE_BREAK: 0.18, HAZ_VOLLEY: 0.04, HAZ_VOLLEY_EXPOSED: 0.15, HAZ_FIRE: 0.08, EXPOSED_T: 60, RALLY_PRESSED: 0.5, STRUCK_SHOCK: 12, STRUCK_REGEN: 0.5,
};

// Orders: Command cost and cooldown (ticks). scope 'lane' cooldowns are per lane, 'army' are global.
export const ORD = {
  charge:  { cost: 3, cd: 80,  scope: 'lane' },
  hold:    { cost: 2, cd: 0,   scope: 'lane' },
  loose:   { cost: 2, cd: 80,  scope: 'lane' },
  fall:    { cost: 2, cd: 100, scope: 'lane' },
  reserve: { cost: 3, cd: 50,  scope: 'army' },
  rally:   { cost: 3, cd: 120, scope: 'army' },
};
export const SPELLS = { firestorm: { ember: 3 }, ward: { ember: 2 }, courage: { ember: 1 } };

export const COMMAND = { MAX: 10, START: 3, START_PER_SKILL: 1, REGEN: 0.16, REGEN_PER_SKILL: 0.04 };

// Terrain. a = attacker, d = defender (the side that owns the ground).
export const TERRAIN = {
  plains:   { cavChg: 1.1 },
  hills:    { cavChg: 0.9, aChg: 0.7, aFat: 1.2, dRange: 8, dMis: 1.15, dHoldDef: 1.1 },
  forest:   { mis: 0.6, cavChg: 0.5, cavSpd: 0.8 },
  mountain: { spd: 0.85, cavChg: 0.4, dMis: 1.2, dHoldDef: 1.15, axe: 1.15 },
  coast:    { },
  marsh:    { spd: 0.75, cavChg: 0.4, fat: 1.3, heavyDef: 0.9 },
};
export const WEATHER = {
  clear: { },
  rain:  { mis: 0.6, chg: 0.85, fat: 1.1, fire: 0.7 },
  fog:   { range: 0.6, telegraph: -15 },
  snow:  { spd: 0.85, fat: 1.25 },
  heat:  { heavyFat: 1.3 },
};

// Walls. Index = fort level. hp per wall section (the centre gate has GATE of it).
export const WALL = {
  HP: [0, 60, 105, 170], GATE: 0.75,
  ESCALADE: [1, 0.63, 0.66, 0.58], INSIDE: 0.3,     // attacker melee multiplier while the section stands; what is left of that once the gate is gone and there are stairs
  DEF: [1, 1.12, 1.15, 1.22],          // defender defence multiplier on a standing section
  ARM: [1, 1.3, 1.6, 2.0],            // defender missile resistance multiplier on a standing section
  MIS: 1.25, RANGE: 10, MOR: 0.9,     // defenders shoot harder and further, and lose heart slower
  ENGINE: 18, RAM: 1.9, PICKS: 0.7, GREY: 2.3,   // wall damage: per engine shot at full crew, per second at the gate, per second at a wall
  RUBBLE_DEF: 1.1, BREACH_SHOCK: 10, FIRE_GATE: 20, FIRE_PALISADE: 30, UNOPPOSED: 5,
};

// Difficulty: 0 story, 1 standard, 2 iron (S.opts.difficulty).
export const DIFF = [
  { id: 'story',    windup: 1.4,  regen: 0.8,  noise: 0.5,  blunder: 0.25, react: 30, breath: 50, playerMor: 8 },
  { id: 'standard', windup: 1.0,  regen: 1.1, noise: 0.25, blunder: 0.10, react: 18, breath: 30, playerMor: 0 },
  { id: 'iron',     windup: 0.75, regen: 1.35,  noise: 0.10, blunder: 0.0,  react: 10, breath: 15, playerMor: 0 },
];

// Enemy intents: wind-up in ticks at standard difficulty, Command cost (paid when the telegraph starts).
export const INTENT = {
  charge:  { wind: 50, cost: 3 },
  press:   { wind: 40, cost: 3 },
  recharge: { wind: 20, cost: 3 },
  volley:  { wind: 35, cost: 2 },
  hold:    { wind: 15, cost: 2, quiet: 1 },    // quiet: done without a word, because there is no answer to it
  fall:    { wind: 20, cost: 2 },
  reserve: { wind: 20, cost: 3 },
  strike:  { wind: 20, cost: 3 },
  rally:   { wind: 30, cost: 3 },
  allout:  { wind: 60, cost: 6 },
  firestorm: { wind: 50, cost: 0 },
  ward:    { wind: 20, cost: 0, quiet: 1 },
  courage: { wind: 20, cost: 0, quiet: 1 },
  drake:   { wind: 60, cost: 0 },
  surge:   { wind: 50, cost: 3 },
  pall:    { wind: 50, cost: 3 },
  // openings: they are not ready for a blow, and will be stronger if none comes
  relief:  { wind: 40, cost: 3 },
  tired:   { wind: 45, cost: 1 },
  still:   { wind: 45, cost: 2 },
  hunt:    { wind: 45, cost: 3 },
  skirmish: { wind: 45, cost: 2 },
  captain: { wind: 45, cost: 2 },
  mass:    { wind: 50, cost: 3 },
  // tricks and threats
  feint:   { wind: 35, cost: 2 },
  drums:   { wind: 40, cost: 2 },
  close:   { wind: 40, cost: 3 },
  crowd:   { wind: 50, cost: 2 },
  // round a wall
  pitch:   { wind: 45, cost: 2 },
  sally:   { wind: 40, cost: 3 },
  ladders: { wind: 45, cost: 3 },
  ram:     { wind: 50, cost: 3 },
  breach:  { wind: 45, cost: 1 },      // the gate has gone: they come in
  yard:    { wind: 40, cost: 1 },      // the gate has gone: they run back to the yard, or close the gap
  gap:     { wind: 45, cost: 1 },
};
// The orders that strike into an opening: given in its lane while it lasts, they call the move off.
export const STRIKES = {
  relief: ['charge'], tired: ['charge'], still: ['charge'], skirmish: ['charge', 'loose'], captain: ['charge', 'loose'], mass: ['charge'], rally: ['charge'], sally: ['charge'],
  yard: ['charge', 'loose'], gap: ['charge', 'loose'],
  drums: ['rally', 'courage'], close: ['fall'], pitch: ['fall'], crowd: ['reserve'], hunt: ['reserve', 'loose'], ladders: ['loose', 'reserve'], ram: ['loose', 'firestorm', 'reserve'],
};

// Personalities: multipliers on the intent utilities, and the Resolve at which they quit the field (0 = never).
export const PERSONA = {
  captain: { charge: 1.0, press: 1.0, volley: 1.0, hold: 1.0, fall: 0.6, reserve: 1.0, rally: 1.0, allout: 0.8, spell: 1.0, feint: 0.6, drums: 0.8, captain: 0.9, mass: 1.0, quit: 0 },
  bully:   { charge: 1.3, press: 1.4, volley: 0.7, hold: 0.5, fall: 0.2, reserve: 1.2, rally: 0.6, allout: 1.5, spell: 1.0, feint: 0, drums: 1.3, captain: 1.2, mass: 1.2, quit: 0, infCharge: 1, rash: 1 },
  banker:  { charge: 0.8, press: 0.9, volley: 1.2, hold: 1.4, fall: 1.0, reserve: 1.2, rally: 1.2, allout: 0.4, spell: 1.0, feint: 0.9, drums: 0.5, captain: 0.4, mass: 1.0, quit: 0.55 },
  proud:   { charge: 1.5, press: 1.2, volley: 0.9, hold: 0.8, fall: 0.3, reserve: 1.1, rally: 1.0, allout: 1.2, spell: 1.0, feint: 0.8, drums: 0.7, captain: 1.3, mass: 1.1, quit: 0 },
  hunter:  { charge: 0.6, press: 0.7, volley: 1.6, hold: 1.2, fall: 1.5, reserve: 1.0, rally: 1.0, allout: 0.3, spell: 1.0, feint: 1.5, drums: 0.4, captain: 0.6, mass: 0.8, quit: 0.5 },
  zealot:  { charge: 1.0, press: 1.3, volley: 1.0, hold: 0.8, fall: 0.1, reserve: 1.0, rally: 1.3, allout: 1.3, spell: 1.6, feint: 0.2, drums: 1.4, captain: 1.1, mass: 1.0, quit: 0 },
  reaver:  { charge: 1.4, press: 1.1, volley: 0.8, hold: 0.6, fall: 0.8, reserve: 1.0, rally: 0.7, allout: 1.0, spell: 1.0, feint: 1.1, drums: 1.2, captain: 0.8, mass: 0.9, quit: 0.6, infCharge: 1 },
  stonekin:{ charge: 1.0, press: 1.3, volley: 0.8, hold: 1.5, fall: 0.3, reserve: 1.0, rally: 1.0, allout: 0.8, spell: 1.0, feint: 0.2, drums: 1.0, captain: 0.9, mass: 1.0, quit: 0, infCharge: 1 },
  grey:    { charge: 0, press: 0, volley: 0, hold: 0, fall: 0, reserve: 1.5, rally: 0, allout: 0, spell: 0, feint: 0, drums: 1, captain: 0, mass: 0, quit: 0, grey: 1 },
};

// The last stand (north/last.js lays it out, battle/auto.js weighs it). Times in ticks; waves are shares of all who come.
// hold: how often the captains hold it, by readiness, straight lines between the points: the labels in data/north.js say this in
// words. The rest of what was prepared is seen on the field: tire is what bread does, stout what walls and watch do.
export const STAND = {
  waves: [0.26, 0.32, 0.42], at: [850, 1700], last: 2750,
  hold: [[0, 0.01], [30, 0.03], [40, 0.12], [50, 0.3], [60, 0.45], [70, 0.6], [80, 0.77], [90, 0.88], [100, 0.95]],
  tire: [1.3, -0.6], stout: [1.2, 2], friends: [380, 1000, 1600], own: [420, 960, 1520], folk: [1000, 1620], lastlight: 460, folkMen: 80, folkAt: [6, 10],
  fit: { c: 11.14, me: 7.81, foe: 6.56, n: -8.1, stout: 1.64, late: 0.78, first: -3.3, nl: 0.97, me2: 0.61, late2: 1.68, mel: -0.73, men: -0.95, wall: [-2.24, 0, 1.22, 2.54], grim: [7.27, 2.3] }, grim: [0.15, 90], guard: 0.4,
};
export const FORMS = ['shield', 'hammer', 'horns', 'deep'];

// Commanders. skill 1 to 5 (3 is ordinary): Command at the start and its flow. Traits: what each does is told in
// battle-lines.js (TRAITS); the numbers stand where they are used.
export const COMMANDERS = {
  guard:    { skill: 2, traits: [] },                    // whoever leads when nobody named does
  brannoch: { skill: 4, traits: ['iron'] },
  corwin:   { skill: 4, traits: ['fox'] },
  liora:    { skill: 3, traits: ['beloved'] },
  ruler:    { skill: 3, traits: ['bold'] },
};
// How each power goes to war: temper, formation, leader, captains, Ember it will burn in one battle, drake passes.
export const WAR = {
  varkald:     { persona: 'bully',    form: 'deep',   leader: { skill: 3, traits: ['bold'] }, captain: { skill: 2, traits: [] }, ember: 0 },
  merrow:      { persona: 'banker',   form: 'shield', leader: { skill: 3, traits: ['quartermaster'] }, captain: { skill: 3, traits: ['quartermaster'] }, ember: 2 },
  dravane:     { persona: 'proud',    form: 'hammer', leader: { skill: 5, traits: ['horselord', 'iron'] }, captain: { skill: 4, traits: ['horselord'] }, ember: 3, drake: 2 },
  hollin:      { persona: 'hunter',   form: 'shield', leader: { skill: 4, traits: ['bowmaster', 'fox'] }, captain: { skill: 3, traits: ['bowmaster'] }, ember: 0 },
  sarn:        { persona: 'zealot',   form: 'shield', leader: { skill: 3, traits: ['flamebearer'] }, captain: { skill: 3, traits: [] }, ember: 6 },
  lanternford: { persona: 'captain',  form: 'shield', leader: { skill: 3, traits: [] }, captain: { skill: 3, traits: [] }, ember: 2 },
  stonekin:    { persona: 'stonekin', form: 'deep',   leader: { skill: 3, traits: ['iron'] }, captain: { skill: 3, traits: ['iron'] }, ember: 0 },
  fens:        { persona: 'reaver',   form: 'shield', leader: { skill: 3, traits: ['lucky'] }, captain: { skill: 3, traits: ['lucky'] }, ember: 0 },
  rebels:      { persona: 'captain',  form: 'shield', leader: { skill: 2, traits: [] }, captain: { skill: 2, traits: [] }, ember: 0 },
  grey:        { persona: 'grey',     form: 'shield', leader: { skill: 3, traits: [] }, captain: { skill: 3, traits: [] }, ember: 0 },
};
// The Hollowed in every eight companies, dealt round like the houses' lists in the systems spec.
export const GREY_EIGHT = ['drifters', 'ashbound', 'drifters', 'hushed', 'drifters', 'ashbound', 'drifters', 'drifters'];

// Weather by season: chances in per cent (Spring, Summer, Autumn, Winter).
export const SKY = [
  { clear: 50, rain: 35, fog: 15 },
  { clear: 60, heat: 25, rain: 15 },
  { clear: 40, rain: 35, fog: 25 },
  { clear: 35, snow: 50, fog: 15 },
];

// The odds, fitted to the simulation. See battle/auto.js.
export const AUTO = {
  k: 7.1,                 // steepness: twice the strength is 1 : 2^k odds
  skill: 0.05,            // each point of commander skill above or below 3
  xp: 1.20,               // per experience tier
  // battle value of a full-strength Green unit (Levy Spears = 10)
  v: { spears: 10, menatarms: 20.7, archers: 8.3, riders: 11.8, knights: 26.1, siege: 6.6, emberguard: 25.6, axemen: 16.6, rangers: 13.4, sellswords: 16.3, drifters: 6.3, ashbound: 19, hushed: 17.4 },
  mult: { 'forest:cav': 0.66, 'forest:bows': 0.91, 'hills:cav': 0.87, 'mountain:cav': 0.68, 'marsh:cav': 0.69, 'rain:bows': 0.79, 'fog:bows': 0.94 },
  // what a standing wall of level 0 to 3 is worth to its defender: against foot without engines, with at least one, against the Hollowed
  wall: { none: [1, 1.86, 2.41, 3.13], engines: [1, 1.79, 2.15, 2.73], grey: [1, 1.20, 1.48, 1.69] },
  stand: [1, 1.70, 1.91, 2.40],    // the same in the last stand
  ember: 0.055, drake: 0.05,       // share of strength for each of the first 2 Ember a side will burn, and for each pass of its drake
  mor: 0.015,             // and for each point of morale the campaign lends it (home ground: 10, worth x1.15)
};
