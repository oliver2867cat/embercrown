// Towns won and lost: what it costs to have a kingdom. SPOILERS in tone, none in fact.
//
// The engine raises these from the map, with ctx { p, h, from, how }:
//   town_lost                             one of yours has gone, to the Grey or to an enemy (from: 'grey' or the house that has it)
//   town_home                             it was lost, and you have it again (from: whoever had it in between)
//   town_spared, town_held, town_sacked   about three seasons after a conquest: the bill
// town_road, town_road_lost and never_came follow from town_lost. The last three cards are the realm growing.
//
// A follow-up finds its parent's id in ctx.from, so who took the place is kept under another name: ctx.foe, 'grey' or a house.
// flag swore_back = the last province you swore to have back; swore_<province> = true for each of them until it is home.
import { decision, wall } from '../events.js';
import { flag, marketFull, owns, shutIn, who } from '../data/storylib.js';
import { PROVINCE_IDS } from '../data/provinces.js';
import { ownerName } from '../data/houses.js';
import { placeLine, sortOf, theName } from '../data/places.js';

const IDS = PROVINCE_IDS.filter(p => p !== 'cinderfell');
const CORE = ['harrowdale', 'lastlight', 'cinderfell'], RUIN = ['solmere', 'eskhold', 'palefen'], POST = ['eskhold', 'palefen'];
const sworn = (S, p) => !!flag(S, 'swore_' + p);
const town = c => theName(c.p);
const Town = c => { const t = town(c); return t.charAt(0).toUpperCase() + t.slice(1); };
const foeName = (S, c) => (c.foe === 'rebels' ? 'the rebels' : ownerName(S, c.foe) || 'the enemy');
const nth = (c, list) => list[(((c.lost || 1) - 1) % list.length + list.length) % list.length];
const say = (x, S, c) => (typeof x === 'function' ? x(S, c) : x);
const eaten = S => !!(S.flags && S.flags.ate_horses);      // there are no horses left in the city (due_shield)

// One card with several faces. pick(S, ctx) names the face; each has its own title, text, speaker (by, name) and, for every
// option, label, hint, outcome, line (the advocate's), effects and hidden, and may have its own scene (or a function that picks one of its scenes: a list). A list instead of a string is told in turn.
export function faced(def, pick, faces) {
  const keys = Object.keys(faces), at = (S, c) => { const k = c && faces[c.face] ? c.face : pick(S, c || {}); return faces[k] ? k : keys[0]; };
  const turn = (x, S, c) => say(Array.isArray(x) ? nth(c, x) : x, S, c) || '';
  const only = (id, key) => keys.reduce((l, k) => l.concat((faces[k].a[id][key] || []).map(e => Object.assign({}, e, { if: (S, c) => at(S, c) === k && (!e.if || e.if(S, c)) }))), []);
  const d = Object.assign({
    setup: (S, c) => ({ face: pick(S, c) }),
    title: (S, c) => turn(faces[at(S, c)].title, S, c), text: (S, c) => turn(faces[at(S, c)].text, S, c), speaker: (S, c) => faces[at(S, c)].by || 'none',
  }, def);
  if (keys.some(k => faces[k].name)) d.speakerName = (S, c) => say(faces[at(S, c)].name, S, c) || '';
  if (keys.some(k => faces[k].scene)) { d.scenes = keys.reduce((l, k) => l.concat(faces[k].scenes || faces[k].scene || def.scene), []); d.scene = (S, c) => say(faces[at(S, c)].scene, S, c) || def.scene; }
  d.options = def.options.map(o => {
    const part = key => (S, c) => turn(faces[at(S, c)].a[o.id][key], S, c);
    const out = Object.assign({}, o, { label: part('label'), hint: part('hint'), outcome: part('outcome'), effects: (o.effects || []).concat(only(o.id, 'effects')), hidden: (o.hidden || []).concat(only(o.id, 'hidden')) });
    if (o.advocate) out.advice = { [o.advocate]: part('line') };
    return out;
  });
  return decision(d);
}

// ---------------------------------------------------------------------------------------- lost
const whose = (S, c) => (POST.indexOf(c.p) >= 0 ? 'post' : c.p === 'harrowdale' || c.p === 'lastlight' ? c.p + (c.foe === 'grey' ? '_grey' : '_foe') : c.foe === 'grey' ? 'grey' : 'foe');
// The first three times each has its own words. The fourth time people know how it goes; after that there is only one way to say it.
const sticky = (c, l) => l[Math.min(c.lost || 1, l.length) - 1];
// Oaths about lost towns: how many are still open, and how many there have ever been. No text comes twice, and nobody swears "to all of them" who has not.
const oaths = S => IDS.filter(p => sworn(S, p)).length, vowNo = S => Math.max(oaths(S), (S.towns && S.towns.sworn) || 0), stickyOath = (S, l) => l[vowNo(S) < 3 ? vowNo(S) : vowNo(S) === 3 && oaths(S) >= 3 ? 3 : 4];
const GO = { grey: ['Go out for them', 'Send the wagons for them', 'Ask who will still go', 'Send whoever\'s turn it is', 'Send them out again'], foe: ['Go out for them', 'Fetch them by farm tracks', 'Send men, under a flag', 'Send the man with onions', 'Send them out again'] };
const SHUT = { grey: ['Shut the road behind it', 'Break the bridge behind it', 'Shut it, under guard', 'Wall it up', 'Shut the road'], foe: ['Burn the bridges behind it', 'Block the road with carts', 'Shut the whole valley', 'Move the stakes back', 'Shut the road'] };
const SWEAR = { grey: ['Swear to have it back', 'Swear it, in writing', 'Swear, and ask for names', 'Swear to all of them', 'Swear it once more'], foe: ['Swear to have it back', 'Swear it, with the day', 'Swear it, loudly', 'Swear to all of them', 'Swear it once more'] };
const plain = (S, c) => c.again || ['grey', 'foe'].indexOf(whose(S, c)) < 0, label = L => (S, c) => (plain(S, c) ? L.grey[0] : L === SWEAR ? L[whose(S, c)][vowNo(S) < 3 ? vowNo(S) : oaths(S) >= 3 ? 3 : 4] : sticky(c, L[whose(S, c)]));
const once = c => !c.again && (c.lost || 1) <= 3;                 // the fourth time, and the second time for the same town, it is told at once
const swearHint = (S, c) => (flag(S, 'swore_back') && flag(S, 'swore_back') !== c.p && !owns(S, flag(S, 'swore_back')) ? 'You have sworn this about ' + theName(flag(S, 'swore_back')) + ', too.' : 'In public, by name. They will remember it.');
const LOST = {
  grey: {
    go: [
      `Sixty riders go out, with bread in their saddlebags. From the wall you can follow their torches for five miles or so. Beyond that there's fog lying on the road. One by one, as they come to it, the torches go small.`,
      `{marshal} asks for men who have no children. More than enough step forward, and you know for a fact that some of them are lying. They go out at a trot, with the empty wagons behind them. The gate is left open.`,
      `There are fewer volunteers than there used to be. Everyone has a cousin who saw it. Those who do go have roped themselves together at the belt. They've heard that it's a help, out there, to have something pulling on you.`,
      `You don't have to ask any more. There's a list by the gate, of whose turn it is. They look over the ropes, and each other's bootlaces. A baker comes down with something hot for them to hold. By morning they've brought in three hundred.`,
      `They go out, and some of them come back, and they've brought some of the others. It's entered in a book. You've stopped asking to see the book. {marshal} still brings it, every time, and puts it down where you can reach it.`,
    ],
    shut: [
      `They fell trees across it, and dig a ditch, and light a line of pitch behind that. Toward evening people begin to come up to the far side. They can see that it's a mistake. They wait for it to be put right.`,
      `The bridge goes into the river at dusk. There's a man on the other bank with a cow and two sons. He calls across to ask where the ford is. There isn't one. The sergeant points downstream, to give him something to do.`,
      `It's shut by noon, with a double guard. The guard is changed every hour, because of the voices. By the second night there are fewer voices. On the third, {marshal} puts the men back to the usual watches.`,
      `The masons have the stones cut for it by now. They've left a gap at the top, as wide as a hand. All week people come by after work, and put bread through. In the mornings it's gone. No one asks what has taken it.`,
      `The road is shut. It's a short road, by now. You can see the whole of it from your window, and the stakes, and a man walking up and down behind them. He has been told to look as if there were more of him.`,
    ],
    swear: [
      (S, c) => `You swear it from the steps, with your hand up: ${town(c)}, and every house in it. There are people in the crowd who got out of there yesterday. They've been given hot milk, and hold the cups, and watch your mouth.`,
      `You say it in the market, and the clerk writes it down, and it's cried in every town you hold. A woman asks if you could put a date to it. People tell her to hush. You hear yourself say that it won't be long.`,
      `They hear you out. Then an old man at the front puts up his own hand, and swears to go with you, and so do others. There's a table put out for names. By night there are two hundred. None has ever held a spear.`,
      (S, c) => `You name ${town(c)}. Someone in the crowd names the one before it, and someone else the one before that. They aren't angry. They're helping you. When they've finished it's very quiet. You put your hand up, and swear to all of them.`,
      `You put your hand up. There's hardly room left on the steps, with the people who've come in from the other places. They know the words, and say them with you. It's the one part of the day that anyone seems to look forward to.`,
    ],
  },
  foe: {
    go: [
      `They go out after dark, with the wheels of the carts wrapped in sacking. You're told to go to bed. You're still in the yard at three, when a dog begins to bark outside the walls, and is stopped.`,
      `{marshal} marks the farm tracks on the map, since the road will be watched. There are people in the barns along it who've been hiding for two days. They've had to keep the babies quiet, the scout says. He doesn't say how.`,
      `Your captain takes a white flag with him, and a second company that isn't under it. He asks which you'd like him to try first. You tell him to use his judgement. He writes that down, with the hour, and has you sign it.`,
      `There's a man in the city who does this for a living by now. He charges by the head, and babies are free. He goes out at dusk, with a lame horse and a load of onions. All that week people arrive, smelling of onions.`,
      `They go out, and some of them come back, and they've brought some of the others. It's entered in a book. You've stopped asking to see the book. {marshal} still brings it, every time, and puts it down where you can reach it.`,
    ],
    shut: [
      (S, c) => `They burn the bridges, and the mill on this side. The miller is given an hour. It's a good line to hold now, {marshal} says. About three hundred people from ${town(c)} are on the wrong side of it.`,
      `Archers are put behind a line of carts. The first people up the road are your own, with the enemy's horsemen walking behind them, keeping them bunched. The captain sends to ask you what to do. By the time you've answered it has been done.`,
      `The gates are shut all down the valley. That week a boy is caught letting people in through a drain. He's twelve. He had let in about a hundred. The drain is bricked up, and he's made to carry the bricks.`,
      `The line has moved so often that the carpenters have numbered the stakes, to save time. A farmer finds number eighty in the middle of his kitchen garden. He asks if he's inside or out. The officer looks at his paper for quite a while.`,
      `The road is shut. It's a short road, by now. You can see the whole of it from your window, and the stakes, and a man walking up and down behind them. He has been told to look as if there were more of him.`,
    ],
    swear: [
      `You swear it on your father's sword, in front of everyone who can be got into the yard. They roar. It goes on and on. Afterwards {marshal} asks you how soon. The lords are standing near enough to hear you answer.`,
      (S, c) => `You name the place, and you name ${foeName(S, c)}, and the day is written up on the gate, so that people can count from it. A man paints a stroke beside it every morning. No one told him to. He lost a house there.`,
      `The square is full, and you say it loudly, and they cheer. It's the young ones who cheer. The women at the back have begun counting on their fingers. They're working out which of their sons will be old enough.`,
      `You name it, and the clerk writes it down under the others. He has had to begin a new page. They cheer, and look round, to see who else is cheering. "Which one first?" a woman calls out. You've sworn to all of them.`,
      `You put your hand up. There's hardly room left on the steps, with the people who've come in from the other places. They know the words, and say them with you. It's the one part of the day that anyone seems to look forward to.`,
    ],
  },
  harrowdale_grey: {
    go: S => `Everyone in Cinderfell has a cousin in Harrowdale. The bakers go, and the ${eaten(S) ? 'masons' : 'grooms'}, and the clerk who reads you your letters. {marshal} has given up ${eaten(S) ? `stopping them. They take every cart in the city, and pull them. The` : `trying to stop them. They take every cart in the city, and the`} gate stands open behind them.`,
    shut: `Harrow bridge has been there for five hundred years. It takes all night to break it. In the morning the almshouse carts come up to the gap, one behind another, and stop. The drivers get down. They know your masons by name.`,
    swear: `You were brought up on Harrowdale bread, and so was everyone in the square. You say so, and you swear. A farmer's wife has brought you a bag of seed barley, all that she got away with. It's for when you go back.`,
  },
  harrowdale_foe: {
    go: `They know every lane. Half of them grew up there. They go in by the mill stream, at night, under the enemy's pickets, with their faces blacked. One of them can see his own kitchen from the ditch. There's a stranger in it, eating.`,
    shut: `You burn the barley on this side of the river, so that they can't live on it. People climb on to the walls to watch. It's what they'd have eaten this winter. There's a smell of bread all over the city, until Friday.`,
    swear: `You can see Harrowdale from where you're standing, and you point at it. Every head in the yard turns. There are fires down there tonight that aren't ours. "By the harvest!" a man shouts. You hadn't said by when. The whole yard takes it up.`,
  },
  lastlight_grey: {
    go: S => (S.flags.stand === 'cinderfell' ? `It's the village you send for, below the fort. They'd said they would stay. The sergeant asks to lead, since he knows the road. He has only just got warm. He takes the watch book. He'll need it, he says, for the names.`
      : `It's the village you send for, below the fort. The sergeant asks to lead them, since he knows the road. He's past sixty, and has walked for three days. He takes the watch book. He'll need it, he says, for the names.`),
    shut: `They close the north road with stakes and pitch. It was never meant to be closed from here. Lastlight was what closed it. That night people hear a horn out there, the two long notes that mean "open". It blows until it's nearly light.`,
    swear: S => (S.flags.stand === 'cinderfell' ? `You take the watch book in your hand and swear on it. The two hundred who carried it home are at the front. They don't cheer. One after another they put a hand on the book beside yours, and go back up to the wall.`
      : `You take the watch book in your hand and swear on it. The thirty who walked in with it are at the front. They don't cheer. One after another they put a hand on the book beside yours, and go and find somewhere to sleep.`),
  },
  lastlight_foe: {
    go: S => `The watch is still up there, those who are alive, being marched off somewhere. {marshal} sends ${eaten(S) ? 'runners' : 'riders'} over the hill to cut the road. They take two hundred ${eaten(S) ? 'pairs of boots' : 'spare horses'}. It's how many men there were on the last page of the watch book.`,
    shut: `A line of forts goes up across the north road, facing your own beacon. Whoever holds Lastlight has the fog at his back, the mason says, and you in front. That night they light the beacon, to see you by.`,
    swear: `You swear that the beacon will be lit again by your own people. They've gone to bed by that light for three hundred years. That night, all over the city, they get up and go to the window, to see if you've done it yet.`,
  },
  post: {
    go: `There are thirty men not accounted for, and you send for them. Your riders take rope, and pitch, and a bell to ring, so that anyone lost can walk toward it. At the last farm they can hear it, {marshal} reports, getting farther away.`,
    shut: `You leave it. There was never anyone up there but soldiers, the lords say, and they were paid. A stone is set across the road, to show where you stop. In the morning a man is sitting beyond it. By noon he has gone.`,
    swear: `You swear to go back. It doesn't get a cheer. There isn't a house there that anyone can live in. Some wives of the garrison have come to hear you. They stay until the end, and then they ask you why.`,
  },
};
// the same town for the second time
const SAME = {
  grey: {
    go: `They know the way by now. At the third milestone there's a fire burning, and the people from there are standing in a ring round it, as they were shown. Your captain counts them twice. It has never come out right for him before.`,
    shut: `They shut it in the same place. The stakes from the last time are still in the ditch, and only have to be stood up. A few people come to the far side, and see what's being done, and go round by the hill.`,
    swear: `They know the name of the place. "Didn't we have this back?" says a boy. His father tells him to hush. You put your hand up, and say it, and they cheer you, all of them, looking at your hand.`,
  },
  foe: {
    go: `They know the way by now, and so do the people coming toward them. They meet in a field, at night, and no one says a word. Your captain counts them by touching each one on the shoulder. It has never come out right before.`,
  },
};
// the same town, and this time you do what you did not do then
const OTHER = {
  grey: { go: `Nobody went out for them the last time, and your captain doesn't say so. He has lanterns hung on both sides of every wagon. By morning he's back, with about three hundred. They'd started walking before he came. They hadn't thought that anyone would.` },
  foe: { go: `Nobody went for them the last time. Your captain has to knock at barn doors, and say who sent him, and be asked to prove it. By morning he's back, with about three hundred. One old man still has hold of his stick.` },
  shut: `The last time, that road was open. They come up it with their bundles, and stop where the stakes begin, and wait to be let through. Nobody shouts. An old woman asks the sergeant which of you she should have a word with.`,
};
// What was done about it the last time is in S.towns.last (towns.js). Where nobody knows, it is told as something that people are used to.
const lostPart = key => (S, c) => {
  const who = whose(S, c), L = LOST[who][key], usual = !Array.isArray(L) ? L : key === 'swear' ? stickyOath(S, L) : sticky(c, L);
  if (!c.again || who === 'post') return say(usual, S, c);
  const now = c.foe === 'grey' ? 'grey' : 'foe', was = (S.towns && S.towns.last && S.towns.last[c.p]) || {};
  if (key === 'swear') return say(SAME.grey.swear, S, c);
  if (was.did === key && (key === 'shut' || now === 'foe' || was.was === 'grey')) return say(SAME[now][key] || SAME.grey[key], S, c);
  if (was.did && was.did !== key) return say(key === 'shut' ? OTHER.shut : OTHER[now].go, S, c);
  return say(Array.isArray(L) ? L[3] : L, S, c);
};
// He was spared, and kept his hall, and had no company of yours in it (letters() in war/season.js).
const TURNED = (S, c) => `${Town(c)} has changed its flag, and no one has drawn a sword. There's a letter, from the very house that you spared there. They thank you for it. They've had eleven letters from ${foeName(S, c)}, they say, and from you a bill for the roof. They hope that you'll understand. They have enclosed what they owed.`;
// what the council says to it, in turn; the warden may be somebody else by now
const WARDEN = {
  thessaly: ['They\'re on that road now, {grace}. It\'s where I\'d be, if I could still ride.', 'Somebody will be carrying somebody. There always is one. Go and meet them, {grace}.', 'I\'ve stopped asking how many. Leave the gate open, {grace}, and put a light in it.'],
  ansel: ['They\'re on that road now, {grace}. I can\'t ride. I could learn on the way. Sorry.', 'People who\'ve walked need salt. I looked it up. And somebody standing at the gate.', 'I\'ll hold the lamp, {grace}. It\'s the only part of this I\'m any good at.'],
  other: ['They\'re on that road now, {grace}. Someone ought to be at the gate, with a light.', 'There will be children among them, {grace}. There were the last time.', 'We\'ve bread left over from today. I had them keep it.'],
};
const MARSHAL = ['What took it is on that road with them. I can\'t shut half of it.', 'For every one we let in, something can walk in behind. I don\'t like it either.', 'It\'s a shorter line now. I can hold it. That\'s all I\'ll say for it.'];
const PURSE = ['It costs nothing today. I would only ask you to remember that it\'s dated.', 'It\'s the second promise of that kind. I\'ve put them on one page, to save paper.', 'People have begun to keep a list, {grace}. So have I.'];
const turn3 = (c, l) => l[Math.min(c.again ? Math.max(2, c.lost || 1) : c.lost || 1, 3) - 1];
decision({
  id: 'town_lost', kind: 'chain', fired: 'engine', urgent: true, order: 1, once: false, cooldown: 0, scene: 'waste', speaker: 'none', cause: false,
  when: (S, c) => !!c.p && !owns(S, c.p) && !shutIn(S),
  setup: (S, c) => ({ foe: c.from || c.h || 'grey', lost: (S.stats && S.stats.lost) || 1, how: c.how || '', again: ((S.towns && S.towns.gone && S.towns.gone[c.p]) || 0) > 1 }),
  title: (S, c) => (c.foe === 'grey' ? nth(c, ['No smoke from {p}', 'What came through {p}', 'The road from {p}']) : nth(c, ['Another flag over {p}', 'The news from {p}', 'What happened at {p}'])),
  text: (S, c) => (c.how === 'treaty' && c.foe !== 'grey' ? TURNED(S, c) : placeLine(S, c.foe === 'grey' ? 'lostGrey' : 'lostFoe', c)) || `${Town(c)} is lost.`,
  options: [
    { id: 'go', label: label(GO), hint: (S, c) => (once(c) ? 'Men and bread. Not all of them would come back.' : 'It takes men, and bread.'),
      effects: [{ manpower: -2 }, { grain: -10, scale: true }, { do: 'roll', odds: 0.58, win: 'town_road', lose: 'town_road_lost', in: 1, why: 'If they find them, about a thousand people come to you. If they don\'t, your riders won\'t come back either.', if: (S, c) => once(c) }, { pop: 1, p: 'seat', if: (S, c) => !once(c) }, { commons: 4, if: (S, c) => !once(c) }], hidden: [{ do: 'answered', k: 'go' }],
      advocate: 'warden', advice: { warden: (S, c) => turn3(c, WARDEN[who(S, 'warden')] || WARDEN.other) },
      outcome: lostPart('go') },
    { id: 'shut', label: label(SHUT), hint: (S, c) => turn3(c, ['Some of them are still outside.', 'There will be people on the wrong side of it.', 'They know by now what it means.']),
      effects: [{ dread: 5 }, { honor: -5 }, { commons: -5 }, { unrest: -4, p: 'all' }, { fort: 1, p: 'border', if: (S, c) => c.foe !== 'grey' }, { grain: -8, if: (S, c) => c.p === 'harrowdale' && c.foe !== 'grey' && !!S.res && S.res.grain >= 8 }], hidden: [{ grey: -6 }, { do: 'answered', k: 'shut' }],
      advocate: 'marshal', advice: { marshal: (S, c) => turn3(c, MARSHAL) },
      outcome: lostPart('shut') },
    { id: 'swear', label: label(SWEAR), hint: swearHint,
      effects: [{ commons: 7 }, { honor: 2 }], hidden: [{ later: 'never_came', in: 6 }, { do: 'answered', k: 'swear' }].concat(...IDS.map(p => [{ flag: 'swore_back', v: p, if: (S, c) => c.p === p }, { flag: 'swore_' + p, if: (S, c) => c.p === p }])),
      advocate: 'chancellor', advice: { chancellor: S => PURSE[Math.min(oaths(S), 2)] },
      outcome: lostPart('swear') },
  ],
});

const roadFace = (S, c) => (POST.indexOf(c.p) >= 0 ? 'post' : c.p === 'lastlight' && (c.foe === 'grey' || !c.foe) ? 'watch' : (c.foe === 'grey' || !c.foe ? 'grey' : 'foe') + (((c.lost || 1) - 1) % 3));
const IN = [{ pop: 1, p: 'seat' }, { grain: -12, scale: true }, { commons: 5 }], FARM = [{ pop: 1, p: 'random' }, { gold: -15, scale: true }, { commons: 3 }, { lords: -4 }];
faced({
  id: 'town_road', kind: 'chain', once: false, cooldown: 0, scene: 'waste', when: S => !shutIn(S),
  options: [{ id: 'in', advocate: 'warden' }, { id: 'farm', advocate: 'chancellor' }, { id: 'use', advocate: 'marshal' }],
}, roadFace, {
  grey0: {
    title: S => (eaten(S) ? 'Two and three to a cart' : 'Two and three to a saddle'), by: 'marshal',
    text: (S, c) => `They're back, at a walk. ` + (eaten(S) ? `There are children up on your soldiers' shoulders, and more on the handcarts, two and three to each.` : `Your riders are on foot, and there are children on the horses, two and three to a saddle.`) + ` The captain has lost five men, and part of an ear. He makes his report standing up: eight hundred and twelve people out of ${town(c)}. They had to be shouted at, he says. They kept wanting to sit down.`,
    a: {
      in: { label: 'Open the great hall', hint: 'Eight hundred more to feed.', line: 'Fires at both ends. And don\'t let anyone lie down by themselves.', effects: IN,
        outcome: `They're put on the floor of your own hall, with both fires going. In the night a man gets up and starts to count heads, out loud. Others join in. They do it every night after that. It comes to a different number each time.` },
      farm: { label: 'Give them the empty farms', hint: 'Your lords have plans for those.', line: 'An empty farm pays nothing. It would annoy three lords, and I could name them.', effects: FARM,
        outcome: `Lord by lord, you're told whose nephew had been going to have them. By Sunday there's smoke from fifty chimneys. One family has nailed up the new house and sits outside it. They say that it's too quiet in there.` },
      use: { label: 'Put them on the walls', hint: 'They have seen it. Your men haven\'t.', line: 'My lot think it\'s a story. I want them next to someone who knows.', effects: [{ manpower: 4 }, { honor: -4 }, { commons: -3 }],
        outcome: `The ones who can stand are given a spear, and put in between your own men, who question them all night. By the end of the week your men have stopped asking. {marshal} has the refugees moved to a wall by themselves.` },
    },
  },
  grey1: {
    title: 'The sixth milestone', by: 'petitioner', name: 'The captain',
    text: `The captain reads out his list. "First milestone, two hundred, walking. Second milestone, ninety, walking, some carried. Third milestone, thirty, sitting by the road. We got them up. Fifth milestone, a school, with the master." He turns the page over. He hasn't written anything for the sixth. "We came back from there, {grace}," he says.`,
    a: {
      in: { label: 'Find them all beds', hint: 'It means two to a bed until summer.', line: 'Keep the school together. Put them in with a big family, and noisy.', effects: IN,
        outcome: `The weavers take the school, all seventeen, and the master with them. He has his lessons in their loft. When he calls the names he reads out the whole list, as he always did, and waits after each. They've learned to let him finish.` },
      farm: { label: 'Send them on, with land', hint: 'Farther from it. They would pay in time.', line: 'Give them deeds, not promises. People stay where there is a deed.', effects: FARM,
        outcome: `You give them deeds, and tools, and an escort for the first day. They go slowly. They have each cut a stick. Where the road bends they stop, all together, and turn round, and then the escort gets them moving again.` },
      use: { label: 'Ask them what they saw', hint: 'Every one of them, and write it down.', line: 'How fast, how many, what puts them off. I\'ve been fighting it blind.', effects: [{ honor: -3 }, { loyalty: 5, seat: 'marshal' }], hidden: [{ grey: -9 }],
        outcome: `They're asked one at a time, by a clerk with a lamp. How many, how fast, what did the fire do. It takes a week, and fills a book. {marshal} has it by heart. The woman who saw most has stopped speaking by the end.` },
    },
  },
  grey2: {
    title: 'A line of torches',
    text: `You see it from the wall at two in the morning, a line of torches, coming in, keeping good order. It's an hour before you can make out faces. The captain has brought six hundred. He'd had one rule, that no one was to stop, and he shot a man's horse to prove it. The man has walked here behind him, all the way.`,
    a: {
      in: { label: 'Open the gate, right open', hint: 'Six hundred, and the stores are what they are.', line: 'Get them past the draught, for pity\'s sake. Ask them things tomorrow.', effects: IN,
        outcome: `The man goes up to the captain in the gateway, and hits him, and then holds on to him. They have to be moved to one side. There are people behind them who want to get to the fire.` },
      farm: { label: 'Share them round the villages', hint: 'Ten to each. Some villages will object.', line: 'By lot, and in public. Then they can only complain of their luck.', effects: FARM,
        outcome: `Each village takes ten, by lot. The man whose horse was shot draws a good place, with a stable. He keeps the stable empty. When the captain rides by on patrol, he comes out to his wall, and stands there until the captain has gone.` },
      use: { label: 'Give the captain more men', hint: 'He thinks that there are others.', line: 'He\'s the only one I\'ve got who has done it twice. He\'ll ask you himself.', effects: [{ manpower: -2 }, { honor: 5 }, { commons: 5 }, { pop: 1, p: 'seat' }],
        outcome: `He goes back that same night, on a fresh horse. He brings in thirty more, and then seven. The third time he's gone for two days, and he brings in one, a boy, on his back. After that you don't let him go.` },
    },
  },
  foe0: {
    title: 'By the south gate',
    text: (S, c) => `They come in by the south gate, because the other two are watched: families from ${town(c)}, in the dark, holding on to a rope. Your men got them out through the enemy's lines in parties of twenty. One party met a patrol. The patrol was boys, the captain says. He has blood on his cuffs, and keeps his hands behind him.`,
    a: {
      in: { label: 'Have the city move up', hint: 'A family to every house that has a floor.', line: 'Ask them street by street. They\'ll do more for a street than for you.', effects: IN,
        outcome: `One street has chalked on its wall how many it has taken in. The next street has beaten it. By the third day you've a quarrel on your hands about who got whose, and there isn't a family left to be placed.` },
      farm: { label: 'Send them to the farms', hint: 'Most of them have only kept a shop.', line: 'There\'s a harvest to get in and no hands. It\'s arithmetic, {grace}.', effects: FARM,
        outcome: `They're sent along the south road, a family to each farm. The farmers were told that they'd be a help. They learn. At harvest one of them, who'd been a draper, cuts his leg to the bone, and finishes the row.` },
      use: { label: 'Arm them, and go back', hint: 'They know every door in the town.', line: 'I could make soldiers of them by the thaw. I wouldn\'t have to tell them why.', effects: [{ manpower: 4 }, { dread: 3 }, { honor: -3 }],
        outcome: `There isn't a man over fifteen who won't take the spear. The captain drills them in the yard. "You'll see a face," he tells them. "Don't see it." He has them say it back to him, all together, until it comes out evenly.` },
    },
  },
  foe1: {
    title: 'The ones in the barn', by: 'petitioner', name: 'Two people at once',
    text: (S, c) => `"He left them!" says the woman. "I brought out two hundred," says the captain, over the top of her. "He left them in the barn!" "Two hundred and six." There were old people in it, who couldn't walk, her mother with them. He'd shut the door on them and gone. It's been this all the way from ${town(c)}. They turn to you.`,
    a: {
      in: { label: 'Thank the captain', hint: 'Two hundred and six is a good number.', line: 'See to her, too. She\'s been shouting so that she needn\'t do the other thing.', effects: IN,
        outcome: `You thank him in front of everybody. Two hundred and six people are given bread, and somewhere to lie down. The woman eats what she's given. The next time that the gate is opened for a cart, she goes out through it.` },
      farm: { label: 'Send for the barn', hint: 'It is inside their lines by now.', line: 'You\'d be risking a dozen sound men for thirty who aren\'t. I mention it.', effects: [{ manpower: -1 }, { honor: 6 }, { commons: 4 }],
        outcome: `A dozen men go, and the barn is standing. The door has been opened from the outside. The old people are all there, sitting along the wall, and the enemy has left them a loaf each. Your men bring them in on a hay cart.` },
      use: { label: 'Take his sword away', hint: 'She would see it done.', line: 'If you break him for that, the next one won\'t bring back anybody.', effects: [{ commons: 6 }, { loyalty: -8, seat: 'marshal' }], hidden: [{ manpower: -1 }],
        outcome: `He unbuckles it himself. "Which ones should I have left?" he says. He has the list with him, and holds it out, and you don't take it. The next captain you send for people brings back thirty, all of them, and loses half his men.` },
    },
  },
  foe2: {
    title: 'A crown a head', by: 'herald', name: 'A letter from the enemy',
    text: (S, c) => `The enemy's commander at ${town(c)} met your column, and let it through: the women, the children, and the sick. He has kept the men, a hundred and sixty. You can have them, he writes, at a crown a head. There's a wedding ring in with the letter. The wives are in the yard, passing it from hand to hand.`,
    a: {
      in: { label: 'Pay him', hint: 'He will do it again. It pays.', line: 'Pay. I\'ll sell the candlesticks. I never could abide them.', effects: [{ gold: -30, scale: true }, { commons: 7 }, { pop: 1, p: 'seat' }, { lords: -3 }],
        outcome: `The money goes out on a mule, and the men come back on foot. He has dealt fairly. He's one short. There's a note about that one, with his crown pinned to it.` },
      farm: { label: 'Refuse, and tell them why', hint: 'He would buy spears with it.', line: 'Refuse, by all means. I shouldn\'t read it to the wives.', effects: [{ commons: -8 }, { dread: 5 }, { lords: 4 }],
        outcome: `You read them the letter before you send it. He'd only buy spears, you tell them. They hear you to the end. For a week there's no answer. Then the men's shirts come down the river, one after another, buttoned.` },
      use: { label: 'Take them back by night', hint: 'They are being kept in the tannery.', line: 'It\'s one door and a flat roof. I\'d lose some of them. I\'d get most.', effects: [{ manpower: -2 }, { commons: 4 }, { honor: 4 }, { dread: 2 }],
        outcome: `Your men go in over the roof. A hundred and twenty come out alive, and {marshal} says that it's far better than it might have been. {marshal} has to say it in the yard, to the wives of the others.` },
    },
  },
  watch: {
    title: 'The top of the page', by: 'petitioner', name: 'The sergeant',
    text: `The sergeant has brought in four hundred, and the watch book. They're all in it: the name, the hour, and what they were carrying. It took him two nights. He has written "Lastlight" at the top of every page for thirty years, he says, and his hand has done it again. He'd like to know what he ought to put there now.`,
    a: {
      in: { label: 'Write "Cinderfell"', hint: 'Four hundred more to feed.', line: 'Get them indoors first. He can write it sitting down.', effects: IN,
        outcome: `He writes it, and looks at it, and blots it. They're put in the wool hall, all together. At dusk a few of them get up, and go to the door, and come back and sit down. There isn't a beacon here to see to.` },
      farm: { label: 'Write where each one goes', hint: 'To the empty farms. The lords have plans for those.', line: 'I\'ve forty farms with no one on them. I could have the deeds by tonight.', effects: FARM,
        outcome: `Every farm has a page, and he walks to each, and has them sign. On the first of the month he goes round again, to see that they're all there. No one has asked him to. He calls it the long watch.` },
      use: { label: 'Leave "Lastlight" where it is', hint: 'He means to go back. So do they.', line: 'Give him a wall that faces north. He\'d be no use to you anywhere else.', effects: [{ manpower: 4 }, { honor: 2 }, { commons: 2 }],
        outcome: `He nods, and puts the book away inside his coat. He takes the north wall, with everyone who can hold a spear. They keep their own hours up there. At dusk somebody calls out "Beacon!", every night, and they all turn round and look.` },
    },
  },
  post: {
    title: 'Told not to sit down', by: 'marshal',
    text: `Your riders have found them: twenty-six men, in a hollow, standing in a ring with their backs to each other. They'd been told that you mustn't sit down. They had been standing for two nights. It took some time to make them understand that they could stop. The sergeant asks if he's to go back up.`,
    a: {
      in: { label: 'Bring them home', hint: 'They have done enough.', line: 'Put them near people. The noisier the better.', effects: [{ manpower: 2 }, { commons: 3 }],
        outcome: `They sleep for two days on the guardhouse floor, in a ring, with their heads outward. Their wives step in over them, and sit down in the middle, and wait there until they wake.` },
      farm: { label: 'Send him back up', hint: 'With new men. You need to see it coming.', line: 'We should have some warning, for what we paid for that road.', effects: [{ manpower: -1 }, { dread: 4 }], hidden: [{ grey: -8 }],
        outcome: `"Yes, {grace}," he says. He asks for dry wood, and for different men. He has a list of who isn't to be sent again. His own name isn't on it. You see him think about that, and then he hands it over.` },
      use: { label: 'Release them from their oaths', hint: 'All of them. The army will hear.', line: 'If you do it for them I\'ll have a queue. I\'d do it, all the same.', effects: [{ honor: 6 }, { commons: 4 }, { loyalty: 3, seat: 'marshal' }],
        outcome: `Most of them go back to farming. In the first hard frost a whole row of men is seen in the lane outside the sergeant's house, standing. They had come separately, from miles apart. He lets them in.` },
    },
  },
});

faced({
  id: 'town_road_lost', kind: 'chain', once: false, cooldown: 0, scene: 'field', when: S => !shutIn(S),
  options: [{ id: 'names', advocate: 'warden' }, { id: 'search', advocate: 'marshal' }, { id: 'stop', advocate: 'whisperer' }],
}, roadFace, {
  grey0: {
    title: 'One horse',
    text: `One horse comes back, by itself, at a walk. There's frost on the saddle, and it's noon, and mild. {marshal} goes over it with both hands, and finds the bread still in the bag. You had sent sixty riders. There were some hundreds of people on the road that they'd gone to meet.`,
    a: {
      names: { label: 'Ring the bells for them', hint: 'All night, if it takes that.', line: 'Ring. If any are still walking, it\'s something to walk to.', effects: [{ commons: 4 }, { keepers: 4 }],
        outcome: `It's one stroke for each of the sixty. There's no number for the others, so the ringer goes on until his arms give out, and then a woman takes the rope. It stops after midnight. People come to their windows to find out why.` },
      search: { label: 'Send after them', hint: 'It would be another thirty.', line: 'I don\'t leave men out. If I did, no one would go in the first place.', effects: [{ manpower: -2 }, { honor: 5 }],
        outcome: `They're found seven miles out, all together, horses and men and the people that they had gone for. They're walking. They aren't coming this way. Your thirty ride beside them for a mile, calling them by name, and then come home.` },
      stop: { label: 'No one goes out again', hint: 'Some will have people there.', line: 'Lock it, {grace}. We\'ve given it sixty, and a road to follow.', effects: [{ dread: 5 }, { commons: -5 }], hidden: [{ grey: -6 }],
        outcome: `It's posted on every gate, with your seal. That night a man climbs down over the wall, and then another. In the morning the guards report it. They didn't see who, they say. They have left the ropes hanging.` },
    },
  },
  grey1: {
    title: 'What he wants written down', by: 'petitioner', name: 'The captain',
    text: (S, c) => `The captain is carried in. They'd found the people from ${town(c)}, he says, and got down to help. They gave them bread. It was an hour before he noticed that no one was eating. By then his own men were walking along with them. He got to his horse. He didn't call out. He wants it written down that he didn't call out.`,
    a: {
      names: { label: 'Write it down', hint: 'Just as he says it.', line: 'He\'s asked you for the one thing. Give it to him.', effects: [{ honor: 4 }], hidden: [{ grey: -7 }],
        outcome: `The clerk writes it. The captain has it read back to him, and puts his mark, with the hand that he has left. "Read it to the next ones," he says. {marshal} does. Every company hears it, before it goes north.` },
      search: { label: 'Hang him for it', hint: 'Fifty-eight men, and he got to his horse.', line: 'You weren\'t there. Nor was I. I won\'t give that order, {grace}.', effects: [{ dread: 7 }, { loyalty: -8, seat: 'marshal' }, { commons: -3 }], hidden: [{ grey: 4 }],
        outcome: `He makes no trouble. He asks if it can be done indoors, near a fire. The companies still go out when they're told to. They go as far as the second milestone, and camp there, and come back, and report that they saw nothing.` },
      stop: { label: 'Tell their mothers something else', hint: 'That it was a fight, and quick.', line: 'There are fifty-eight families. I can have one story for them by noon.', effects: [{ commons: 3 }, { honor: -6 }, { gold: -10, scale: true }],
        outcome: `They're told that it was a fight, and that it was quick. Each of them is given a crown and a black ribbon. One mother asks the captain if he was with her boy at the end. He says that he was.` },
    },
  },
  grey2: {
    title: 'The fifth milestone',
    text: `There are carts at the fifth milestone, your own, drawn up in a square, as it's done in the drill book. You've ridden out to see. The fires in the middle were built properly. Bread has been handed round, and there's a piece at each place. It hasn't been bitten. There are tracks going in, and tracks going out, all at the same even pace.`,
    a: {
      names: { label: 'Burn the carts', hint: 'So that no one else stops there.', line: 'It wants a fire. I\'d feel better for seeing one take.', effects: [{ mat: -8 }, { keepers: 3 }, { commons: 2 }], hidden: [{ grey: -6 }],
        outcome: `It's dry timber, and it won't catch. It takes three tries, and a barrel of pitch, and then it burns blue, and low. The men hold out their hands to it, from habit. Then they put them back in their sleeves.` },
      search: { label: 'Follow the tracks', hint: 'As far as {marshal} will let you.', line: 'An hour. Then I turn your horse round myself.', effects: [{ honor: 5 }, { loyalty: 4, seat: 'marshal' }],
        outcome: `They go straight, over a wall, through a pond, up the far bank. In one place there's a small track among the others, with a man's beside it, close. Farther on there's only the man's. {marshal} takes hold of your bridle.` },
      stop: { label: 'Leave it standing', hint: 'People ought to see it.', line: 'I can tell them to keep off the road. Or they can walk past that.', effects: [{ dread: 5 }, { commons: -5 }], hidden: [{ grey: -4 }],
        outcome: `It stays where it is, and the drovers go round it. By the end of the year it has a name, the Table. Parents tell their children not to be out late, or they'll be sent to sit there.` },
    },
  },
  foe0: {
    title: 'Twenty sacks',
    text: (S, c) => `There are sacks in the road outside the gate, twenty of them, set down in a row and tied at the neck. They weren't there at midnight. The guard has opened the first, and has stopped. Your column had got as far as the second bridge, with the people from ${town(c)} walking behind. It's only the soldiers, in the sacks.`,
    a: {
      names: { label: 'Open them yourself', hint: 'They ought to be called by their names.', line: 'Not the mothers. Do what you can before you call the mothers.', effects: [{ honor: 6 }, { loyalty: 5, seat: 'marshal' }],
        outcome: `You do it with {marshal}, indoors, with the families kept in the yard. It takes all morning. You'd have said that you knew most of them. You get six right. After that you have to call the mothers in, one at a time.` },
      search: { label: 'Answer them in kind', hint: 'There are men of theirs in your cells.', line: 'They\'ll only stop when it costs them the same. I\'m sorry. It\'s true.', effects: [{ dread: 9 }, { honor: -9 }],
        outcome: `You have two scouts, a clerk, and the lad who carried the clerk's bag. The sacks go back up the road on the same mule. It's a short row. The lad had been asking all week when he could go home.` },
      stop: { label: 'Ask for a day\'s truce', hint: 'The others are out there still.', line: 'They\'ll grant it. They want you to see. I\'d go, and I\'d count.', effects: [{ commons: 4 }, { lords: -4 }, { honor: 2 }],
        outcome: (S, c) => `They grant it. The people of ${town(c)} are below the bridge, in their good clothes. They'd dressed to come to you. The enemy's men help with the digging. One of them asks to say the prayer. He has your words for it.` },
    },
  },
  foe1: {
    title: 'They used us to find them', by: 'petitioner', name: 'Two who came back',
    text: `They'd gone along the farm tracks, calling out "Bread!", as they had been told to. People came out of the barns and across the fields to them, two or three hundred, running. So did the enemy's horse. "They used us to find them," says the older one. There are only the two of them. "They'd kept quiet until we came."`,
    a: {
      names: { label: 'Say it was your order', hint: 'It was.', line: 'They\'ll hear it from those two by tonight. Let them hear it from you.', effects: [{ honor: 7 }, { commons: -4 }],
        outcome: `You say it from the steps, before anyone asks. Then a man calls out, not loudly, that his sister was in one of those barns. He waits. You haven't got anything else to tell him. He nods, and goes home.` },
      search: { label: 'Ride down their horse', hint: 'They will still be drunk on it.', line: 'They\'re camped by the river with no pickets. Give me until morning.', effects: [{ manpower: -2 }, { dread: 6 }, { commons: 4 }],
        outcome: `It's done between two and three in the morning, and it's mostly grooms and cooks who sleep at that end. Your men come home singing. The older one had gone with them. He isn't singing. He got six, he tells you, when you ask.` },
      stop: { label: 'Say the captain disobeyed', hint: 'He is dead. He can\'t be hurt by it.', line: 'I can say that he took the wrong road. There are only two to square.', effects: [{ commons: 2 }, { honor: -8 }, { loyalty: -5, seat: 'marshal' }],
        outcome: `It's given out that he went by the wrong road. The two who came back are posted to a fort in the marshes, with better pay. The captain's widow gets half a pension, as it was his own fault. She sends it back.` },
    },
  },
  foe2: {
    title: 'What twelve of them cost', by: 'petitioner', name: 'A merchant with a bill',
    text: (S, c) => `He has brought a bill. Your men were taken on the road, he says, with the people from ${town(c)}, and sold, the whole lot, over the border. He bought twelve of them himself. He did it to bring them home, and here's what it cost him. They're outside the gate, in the rain, until you've read it.`,
    a: {
      names: { label: 'Pay him', hint: 'He has added something for his trouble.', line: 'Pay the creature, and get them in out of the wet.', effects: [{ gold: -20, scale: true }, { commons: 4 }],
        outcome: `He counts it twice, and the twelve are let in. One of them is a carter. There were seven hundred on the block that day, he tells you. This man had walked along the row and had his pick, and felt their arms.` },
      search: { label: 'Take them, and hang him', hint: 'He has papers. They are in order.', line: 'I\'ve a rope that would be glad of it.', effects: [{ dread: 6 }, { honor: -3 }, { commons: 4 }],
        outcome: `He holds up the bill the whole way to the gate. After that no one comes to sell you your own people. Now and then you hear of them: a groom in one town, a cook in another, who has your way of talking.` },
      stop: { label: 'Send him for the rest', hint: 'He knows the trade. It will not be cheap.', line: 'He\'s a leech. Leeches know where the blood is. Use him.', effects: [{ gold: -55, scale: true }, { commons: 7 }, { honor: 3 }, { pop: 1, p: 'seat' }],
        outcome: `They come in by tens and twenties, all that season, and the price goes up each time, because the market has heard who's buying. By the end you have most of the women, and no children. The children had gone in the first week.` },
    },
  },
  watch: {
    title: 'Every name in it', by: 'petitioner', name: 'The sergeant',
    text: `The sergeant has come back with the watch book, and eleven men. They met the village at the second milestone, he says, all of it, going the other way. He called them, one after another, out of the book. He knows every one. Some of them turned their heads. He'd like to go on calling, if you'll let him have the wall.`,
    a: {
      names: { label: 'Let him have the wall', hint: 'It is four hundred names.', line: 'Let him. It\'s only what we do with the bell.', effects: [{ commons: 4 }, { keepers: 4 }],
        outcome: `He reads until his voice goes. Then a girl from the kitchens reads, holding the page up to the lamp. It takes three nights. On the last of them somebody answers, out in the dark. It's one boy. He'd heard his name, he says.` },
      search: { label: 'Give him thirty men', hint: 'He wants to walk beside them, and call.', line: 'He\'s going, whatever we say. I\'d sooner he had thirty with him.', effects: [{ manpower: -2 }, { honor: 5 }],
        outcome: `They catch up with them on the moor, and walk beside them for a night and half a day, calling. Nineteen stop. He crosses off the others himself, sitting on a wall, and has every man who was there put his name to it.` },
      stop: { label: 'Take the book, until he sleeps', hint: 'He hasn\'t, since it fell.', line: 'He reads it to anyone who stands still. The whole wall has it by heart.', effects: [{ dread: 5 }, { commons: -5 }], hidden: [{ grey: -6 }],
        outcome: `It's locked in the exchequer. He doesn't object. At dusk he's on the wall again, with nothing in his hands, saying them. He has got as far as the letter M before anyone notices that he isn't reading.` },
    },
  },
  post: {
    title: 'The bell came back', by: 'petitioner', name: 'A farmer\'s wife',
    text: `The bell came back. It was standing in the road at the last farm, upright, and the farmer's wife has brought it down to you in a barrow. There's no sign of the riders who took it, or the men they'd gone for. She'd heard it ringing every night for a week, she says. Last night she got up and went out to it.`,
    a: {
      names: { label: 'Hang it in the chapel', hint: 'With the names of the riders on it.', line: 'Hang it up with the others. It has been by itself long enough.', effects: [{ keepers: 4 }, { commons: 2 }],
        outcome: `It's hung with the others, and it won't sound. The bell-founder can't find a crack. He takes it down, and weighs it, and puts it up again. On cold mornings there's frost on that one, and none on the rest.` },
      search: { label: 'Ring it from the wall', hint: 'Tonight, from dusk, yourself.', line: 'If they\'re alive they\'ll come to it. If it\'s the other thing, I\'ve archers.', effects: [{ honor: 4 }, { commons: 3 }, { manpower: 1 }],
        outcome: `It carries for miles. About midnight the guard puts a hand on your arm. Far out there's a light, and it's moving. It comes on until it's under the wall. It's one man, one of yours. He can't tell you his name.` },
      stop: { label: 'Clear that road of people', hint: 'Every house, for ten miles.', line: 'She went out to it. The next one will, too. Move them all.', effects: [{ commons: -5 }, { dread: 3 }], hidden: [{ grey: -9 }],
        outcome: `The farmer's wife is told to pack, and so is every house for ten miles south of hers. It makes a belt of empty country. {marshal} says that it's an excellent thing to have. She asks what she's to do about the cows.` },
    },
  },
});

// ---------------------------------------------------------------------------------------- home
const KEPT = [
  `You said you'd do it. Some of them have walked here behind you.`,
  `You gave your word on this. A man at the front has it in writing.`,
  `"You said that you would," a woman tells you. She says it to everyone.`,
];
const HOMEWARD = [{ commons: 6, if: (S, c) => sworn(S, c.p) }, { honor: 5, if: (S, c) => sworn(S, c.p) }].concat(...IDS.map(p => [{ flag: 'kept_back', if: (S, c) => c.p === p && sworn(S, p) }, { unflag: 'swore_' + p, if: (S, c) => c.p === p }, { unflag: 'swore_back', if: (S, c) => c.p === p && flag(S, 'swore_back') === p }]));
const homeText = (S, c) => placeLine(S, 'home', { p: c.p, from: c.foe, h: c.h, how: c.how }) + (sworn(S, c.p) || flag(S, 'swore_back') === c.p ? ' ' + nth(c, KEPT) : '');
const kept = [{ loyalty: 6, seat: 'all', if: (S, c) => sworn(S, c.p), done: true }];
faced({
  id: 'town_home', kind: 'chain', fired: 'engine', once: false, cooldown: 0, order: 3, scene: 'dawn', cause: false,
  when: (S, c) => !!c.p && owns(S, c.p) && c.how !== 'sack',
  setup: (S, c) => { const foe = c.from || 'grey'; return { foe, lost: (S.stats && S.stats.lost) || 1, face: homeFace(S, Object.assign({}, c, { foe })) }; },
  title: (S, c) => nth(c, ['{p}, again', 'The way back to {p}', 'What was left of {p}']), text: homeText,
  options: [{ id: 'open', advocate: 'warden', effects: kept, hidden: HOMEWARD }, { id: 'dead', effects: kept, hidden: HOMEWARD }, { id: 'hard', advocate: 'marshal', effects: kept, hidden: HOMEWARD }],
}, homeFace, {
  empty: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Give the houses away', hint: 'To anyone who will light a fire.', line: 'A house wants a fire and two people quarrelling. Fill it with anybody.', effects: [{ gold: -20, scale: true }, { pop: 2, p: 'ctx' }, { commons: 4 }],
        outcome: [
          `They come with handcarts, from all over. Whatever is in the house goes with it, that's the rule. A young couple get one with the table laid for five. They move in that night, and eat at one corner of it.`,
          `By the end of the month there are two hundred fires. The newcomers keep to the ground floors. They'll go upstairs, they tell you, when they know whose it was. You've put a clerk on it. He has got as far as the second street.`,
        ] },
      dead: { label: 'Keep them for the owners', hint: 'Some of them may be alive.', effects: [{ honor: 5 }, { keepers: 3 }, { pop: 1, p: 'ctx' }],
        outcome: [
          `You have it cried in every camp and market that the houses are being kept. There's a seal on each door. That season thirty-one are broken by people with a right to. At the thirty-second an old man holds out his key, and it turns.`,
          `A clerk sits at the gate with the tax roll, and ticks off whoever comes. Some of them can't prove it, and he has them describe the kitchen. They cry, mostly, he tells you, when they get to the window. He ticks them off.`,
        ] },
      hard: { label: 'Make a fort of it', hint: 'It fell once.', line: 'Pull down the north side and wall it. I can\'t defend a street of parlours.', effects: [{ fort: 1, p: 'ctx' }, { manpower: -1 }, { commons: -5 }],
        outcome: [
          `Every house on the north side is pulled down for the stone. It's a good wall. There's plaster on some of it still. On one block there are lines in charcoal, each higher than the last, with a name and a year.`,
          `The garrison sleeps in the school, and the horses are in the chapel. When families begin to come back they're stopped at the gate, and told that it's a military matter. They can see their own roofs from there.`,
        ] },
    },
  },
  town: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Open the barrels', hint: 'All of them. It is one night.', line: 'Let them make a noise. They\'ve had to be quiet.', effects: [{ gold: -25, scale: true }, { commons: 6 }, { unrest: -14, p: 'ctx' }],
        outcome: [
          `There's dancing, where the enemy had his gallows. A carpenter took it down this morning, and has made a platform of it for the fiddlers. It's well built, he says. It ought to be. They'd made him build it the first time.`,
          `They dance until it's light. You're handed from one to the next, the whole length of the street, and they've each got something that they want to tell you, and there isn't time. In the morning there are floury hand prints all over your back.`,
        ] },
      dead: { label: 'See to the dead first', hint: 'They will show you where.', effects: [{ honor: 5 }, { commons: 3 }, { unrest: -8, p: 'ctx' }],
        outcome: [
          `They've kept a list, behind a loose brick. It takes two days to bring them all in, your garrison and the town, and lay them in one place. An old woman stands by with the names. She doesn't need the list.`,
          `The town turns out to dig, without being asked, and your men put down their spears and take a turn. It had been shallow work, done at night, by people who were afraid of being seen. By evening it's been done again, and deep.`,
        ] },
      hard: { label: 'Find out who helped them', hint: 'Everyone will have a name to give you.', line: 'One of them opened a gate. I\'d sleep better for knowing who.', effects: [{ dread: 6 }, { lords: 3 }, { honor: -4 }, { unrest: 8, p: 'ctx' }],
        outcome: [
          `There are eighteen names by evening, and fifty by the next day. The first eighteen had helped the enemy, and your officer hangs them. Of the others, he says, most seem to have a good field, or a wife whom others want.`,
          `They bring out a girl of seventeen, with her hair cut off. She'd cooked for them. So had her mother, who is at the front of the crowd, shouting. Your captain puts the girl on a cart, and drives her out himself.`,
        ] },
    },
  },
  harrowdale: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Bake it, for everyone', hint: 'The whole cart, tonight.', line: 'Bake it. You can be sensible with the second cart.', effects: [{ grain: -8, if: S => S.res.grain >= 8 }, { commons: 8 }, { unrest: -14, p: 'ctx' }],
        outcome: `It's cut in pieces the size of a thumbnail, so that it'll go round the yard. You get one, like the rest. It has grit in it. People stand there with their eyes shut. No one wants to be the first to swallow.` },
      dead: { label: 'Ride out there today', hint: 'Without the heralds.', effects: [{ honor: 4 }, { commons: 5 }, { unrest: -10, p: 'ctx' }],
        outcome: `You're on Harrow bridge by noon. They're mending it. A man hands you a stone, without seeing who you are, and you put it in where he points. "Other way up," he says. Then he does see. You turn it the other way up.` },
      hard: { label: 'Build a wall round it', hint: 'It has never had one.', line: 'It\'s the bread, {grace}. I\'d wall the bread before I walled the palace.', effects: [{ fort: 1, p: 'ctx' }, { mat: -12, scale: true }, { commons: 3 }],
        outcome: `It goes up along the river, eight feet high, and takes in the mill and the almshouse. The farmers say that it keeps the sun off the beans. At dusk you see them walking along the inside of it, with a hand on the stones.` },
    },
  },
  lastlight: {
    title: 'Home', text: homeText,
    a: {
      open: { label: 'Write that they held', hint: 'It isn\'t so. He knows it isn\'t.', line: 'Write what they can live with. It\'s them who have to go on up there.', effects: [{ commons: 4 }, { honor: -3 }, { unrest: -8, p: 'ctx' }],
        outcome: `He reads it, and blots it. That night the watch is set as usual. When the new men ask him what happened here, he says that it's in the book, and he gives it to them, open at your page.` },
      dead: { label: 'Write the names', hint: 'All that he can remember.', effects: [{ honor: 6 }, { keepers: 3 }],
        outcome: `There are a hundred and sixty-two, and the line won't hold them. You write on up the margin, and over the page, and round the edge of the next. The sergeant spells some of them for you. He never has to stop and think.` },
      hard: { label: 'Write: fifty more spears', hint: 'By Friday. In your own hand.', line: 'Then I had better find you fifty. I\'ll start with the ones who\'ve asked.', effects: [{ fort: 1, p: 'ctx' }, { manpower: -2 }, { commons: 2 }],
        outcome: `They're there by Thursday. The sergeant sends the book down again, so that you can see it entered. Under your line there's the next night, in his hand. "Beacon lit. Wind north. Two hundred and twelve at supper."` },
    },
  },
});
function homeFace(S, c) { return c.p === 'harrowdale' || c.p === 'lastlight' ? c.p : c.foe === 'grey' || RUIN.indexOf(c.p) >= 0 ? 'empty' : 'town'; }

// Each of the three is told once a reign: whichever fits best and hasn't been told
const stillGone = (S, c) => {
  const fits = (CORE.indexOf(c.p) >= 0 ? ['core'] : []).concat(c.foe && c.foe !== 'grey' ? ['foe'] : ['grey']);
  return fits.filter(k => !flag(S, 'told_' + k))[0] || (flag(S, 'told_grey') ? fits[0] : 'grey');
};
faced({
  id: 'never_came', kind: 'chain', once: false, cooldown: 0, scene: 'hall',
  when: (S, c) => !!c.p && !owns(S, c.p) && !flag(S, 'told_' + stillGone(S, c)) && ((S.court || []).filter(x => x.id === 'never_came')[0] || { ctx: c }).ctx.p === c.p,      // two towns lost in one season: only the first is spoken of
  options: [{ id: 'own', advocate: 'warden' }, { id: 'again' }, { id: 'quiet', advocate: 'whisperer' }],
}, stillGone, {
  grey: {
    title: 'The new play',
    text: (S, c) => `The players have done the old one about the miller's wives, and now they do a new one. A man in a paper crown puts up his hand, and swears to go back to ${town(c)}. Then he sits down to supper. He's still eating at the end. People laugh, at first. The families from there have the front bench.`,
    a: {
      own: { label: 'Stand up, and say so', hint: 'That you swore it, and you can\'t.', line: 'They\'ve known it for a year, {grace}. They\'re waiting for you to.', effects: [{ commons: -5 }, { honor: 5 }], hidden: [{ flag: 'told_grey' }],
        outcome: `You stand up in your place. You swore it, you say, and you can't do it. The player takes off his crown. A woman on the front bench tells her husband that he can go and unpack.` },
      again: { label: 'Swear it again', hint: 'Now, in front of all of them.', effects: [{ commons: 3 }, { honor: -7 }], hidden: [{ flag: 'told_grey' }],
        outcome: `You say it again, there and then, with everyone turned round on the benches to hear you. They clap. They've been clapping all evening, and it's the same clap.` },
      quiet: { label: 'Have him arrested', hint: 'There is an old law about players.', line: 'It will be all over the north by the new moon. Unless it isn\'t.', effects: [{ dread: 7 }, { commons: -8 }, { honor: -5 }], hidden: [{ flag: 'told_grey' }],
        outcome: `He loses his tongue for it. That's the old law. The same week the play is done again, in a barn, and then in a good many barns. No one speaks his part. They leave a gap where it was, and wait, and go on.` },
    },
  },
  foe: {
    title: 'Sewn into a hem', by: 'whisperer',
    text: (S, c) => `A letter has come out of ${town(c)}, sewn into a hem. It's from the people you swore to. "We've kept the back gate off its bar since you said it. We take it in turns to sit there at night. Last week they caught the one who was sitting there. We've put another. Please tell us if we ought to go on."`,
    a: {
      own: { label: 'Tell them to stop', hint: 'It would be the truth.', line: 'Tell them. They\'re dying of a thing you said on a step.', effects: [{ commons: -5 }, { honor: 5 }], hidden: [{ flag: 'told_foe' }],
        outcome: `You write that they should stop. The woman who's to carry it can't read, and asks you what it says, in case she has to swallow it. You tell her. She thinks about that. Then she asks if you've anyone else who could take it.` },
      again: { label: 'Tell them to go on', hint: 'You may be there by the summer.', effects: [{ commons: 2 }, { honor: -7 }], hidden: [{ flag: 'told_foe' }],
        outcome: `"Keep it open," you write. "We are coming." You mean it, too, while the ink's wet. Later in the year you hear that they've caught the second one, and the third. The gate was off its bar each time.` },
      quiet: { label: 'Burn the letter', hint: 'Only two of you have read it.', line: 'I can forget that I read it. I\'m told that I\'m good at it.', effects: [{ honor: -5 }, { dread: 2 }], hidden: [{ flag: 'told_foe' }],
        outcome: `It goes in the fire. The next one comes a month later, and then another. They get shorter. After that there's a hem with nothing in it. {whisperer} has unpicked it all the way round, to be sure.` },
    },
  },
  core: {
    title: 'Your own words',
    text: (S, c) => `They've stopped asking you. At one time it was the first thing that anyone said, at the well, in the yard, when you went by. How soon? Now there's a stone inside the gate. It has ${town(c)} cut on it, and the words that you swore, and the day. They paid for it in pennies. The mason has left some room underneath.`,
    a: {
      own: { label: 'Cut the last line yourself', hint: 'Two words would do it.', line: 'Take a cloth for your hands. It\'s harder than it looks, stone.', effects: [{ commons: -5 }, { honor: 6 }], hidden: [{ flag: 'told_core' }],
        outcome: `You go down there with a chisel, and a mason to show you how. It takes you all morning to cut three words. "I could not." There's a crowd by the end. They've left you plenty of room.` },
      again: { label: 'Have the day recut', hint: 'As though you had sworn it last week.', effects: [{ commons: -2 }, { honor: -7 }], hidden: [{ flag: 'told_core' }],
        outcome: `It's cleverly done, and you'd have to know. But they paid for that stone, and they know. In the morning there's a row of pennies along the top of it. They stay there. Not even the children take them.` },
      quiet: { label: 'Take the stone away', hint: 'At night, with a cart.', line: 'I would. It\'s the first thing that every envoy sees.', effects: [{ dread: 5 }, { commons: -8 }, { honor: -4 }], hidden: [{ flag: 'told_core' }],
        outcome: `It's dropped in the river, after dark. In the morning there's a square of bare earth inside the gate, and people are walking round it. By the next year the grass has grown over it. They still walk round it.` },
    },
  },
});

// ---------------------------------------------------------------------------------------- the bill
const mine = how => (S, c) => !!c.p && owns(S, c.p) && CORE.indexOf(c.p) < 0 && RUIN.indexOf(c.p) < 0 && (!S.prov[c.p].how || S.prov[c.p].how === how);
const bySort = (S, c) => sortOf(c.p);
// who kept house and land there when you spared the place (their own scenes are in data/places.js)
const SPARED = { crownmarch: 'the horse-master', goldmead: 'the great farmer', redwater: 'the burgess', candlemarch: 'the prioress', pilgrimsway: 'the innkeeper', thornwood: 'the head warden', stagholt: 'the keeper of the hall', elderglade: 'the eldest of the glade' };
const spared = c => SPARED[c.p] || 'the landlord';
faced({
  id: 'town_spared', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'council', when: mine('spare'),
  options: [{ id: 'hard', advocate: 'marshal' }, { id: 'deal', advocate: 'whisperer' }, { id: 'let', advocate: 'chancellor' }],
}, bySort, {
  quay: {
    title: 'Two pages from the clerk', by: 'chancellor',
    text: (S, c) => `"Boats entered for the crown this season, sixty. Boats entered in the families' own book, two hundred and twelve." Your clerk at ${town(c)} has sent you both pages. The families whose houses you spared are keeping the difference. They collect it in your name, with a stamp. He adds that he lodges with one of them. He asks you to be quick.`,
    a: {
      hard: { label: 'Arrest the families', hint: 'All seven, at the same hour.', line: 'Same hour, seven doors. If one of them hears, that clerk\'s dead.', effects: [{ gold: 35, scale: true }, { lords: -7 }, { dread: 3 }, { unrest: 8, p: 'ctx' }],
        outcome: `Your men take them at breakfast. In the counting house they find the stamp, and the money, and your clerk. He's under the floor, with his pens. The boards had been nailed down again, neatly, and the rug put back.` },
      deal: { label: 'Ask them for half', hint: 'They would pay it gladly. That\'s the trouble.', line: 'Half of what they steal is more than all of what they owe.', effects: [{ gold: 25, scale: true }, { lords: 4 }, { honor: -6 }], hidden: [{ unrest: 5, p: 'ctx' }],
        outcome: `They answer by return. It comes every season after that, in a plain box, without the word "tax" on it anywhere. The dues on the wharf go up by a third. The clerk has been found a post inland. He didn't ask for one.` },
      let: { label: 'Just get the clerk out', hint: 'He is twenty-three.', line: 'I can replace the money. I trained that boy.', effects: [{ honor: 5 }, { gold: -15, scale: true }, { loyalty: 5, seat: 'chancellor' }],
        outcome: `He comes home under a load of hay, and his hair has been falling out. The families send his trunk on after him, properly packed, with a note to say that they hope he'll soon be well. They've put his mother's address on it.` },
    },
  },
  land: {
    title: 'Who held the lantern', by: 'petitioner', name: 'Two people at once',
    text: (S, c) => `"It's my land," says ${spared(c)}. "He held the lantern for you!" the woman is shouting. "My husband! He showed your men the way in, and we've been put on the road for it!" "My land," says ${spared(c)}. Behind the other one there are thirty families from ${town(c)}, with all that they own. They had thought that it was you who won.`,
    a: {
      hard: { label: 'Give them the land', hint: 'The lords will hear of it. They have land, too.', line: 'They bled for you. That one sat indoors, to see who\'d win.', effects: [{ lords: -9 }, { commons: 7 }, { unrest: -8, p: 'ctx' }],
        outcome: `You give it to them, there, in writing. The other one bows. That winter three great houses can't send you the men they had promised. The thirty families plough their land together, all the first year, with one of them always watching the road.` },
      deal: { label: 'Find them another place', hint: 'You have some land by a marsh.', line: 'Then one has the land, and the others have some land. Everyone can say something.', effects: [{ gold: -25, scale: true }, { commons: 2 }, { lords: 3 }],
        outcome: `They thank you for it. The husband goes to see it first, and comes back, and tells her that it's fine. He tells her so several times. She's a farmer's daughter. She has seen what he's got under his nails.` },
      let: { label: 'The law is the law', hint: 'You signed the paper yourself.', line: 'It\'s in writing. If that\'s worth nothing, so is every other paper.', effects: [{ lords: 7 }, { commons: -8 }, { unrest: 7, p: 'ctx' }],
        outcome: `They go out past your guards in a long line. The husband goes last. He has the lantern with him. In your gateway he holds it up, from habit, for the others to see the step. Then he blows it out.` },
    },
  },
  hold: {
    title: 'The room with the view',
    text: (S, c) => `You're the guest of the lord you spared at ${town(c)}, and he has given you the tower. At midnight there's a light on the hill. It goes out, and comes on, three long and one short. Another answers it, from over the border. He'd asked you twice, at supper, if you wouldn't be warmer in the south room.`,
    a: {
      hard: { label: 'Wake him, in irons', hint: 'He has two grown sons.', line: 'Now, while he\'s in his nightshirt. They talk better in a nightshirt.', effects: [{ dread: 6 }, { lords: -7 }, { unrest: 9, p: 'ctx' }],
        outcome: `He comes down between two guards. "I gave you supper," he says. "You gave me my house." He seems to think that it comes out even. He dies in the cells within the year. His sons weren't there when you woke him.` },
      deal: { label: 'Learn to read it', hint: 'He needn\'t know that you were awake.', line: 'Go back to bed, {grace}. Let me sit at the window.', effects: [{ loyalty: 6, seat: 'whisperer' }, { dread: 3 }, { honor: -2 }],
        outcome: `It's how many men you have, and where they sleep. {whisperer} has it in a week. The lantern goes on just the same, three long and one short, and it's the same old servant who holds it. But the numbers come from you.` },
      let: { label: 'Thank him for supper', hint: 'And be gone by the morning.', line: 'He\'s feeling for a better offer. You might simply make him one.', effects: [{ lords: 5 }, { gold: -20, scale: true }, { unrest: -5, p: 'ctx' }],
        outcome: `You leave him a purse, for the roof. He holds your stirrup, and thanks you. You ride down the hill with your back straight, counting the trees. There are thirty before the bend, and an arrow would carry to the last of them.` },
    },
  },
});

faced({
  id: 'town_held', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'hall', when: mine('occupy'),
  options: [{ id: 'hard', advocate: 'marshal' }, { id: 'deal', advocate: 'warden' }, { id: 'let', advocate: 'chancellor' }],
}, bySort, {
  quay: {
    title: 'Sold, by the garrison', by: 'chancellor',
    text: (S, c) => `"Sold at ${town(c)} by the garrison, this year: a hundred spears, two gates, the lead off the guardhouse, the guardhouse. Let by the week: the cells. Taken from shopkeepers, for their safety: two crowns a door." Your inspector has set it out in columns. The captain signed it for him at the bottom. He'd thought that it was about his pay.`,
    a: {
      hard: { label: 'Hang the captain', hint: 'In the market, on a busy day.', line: 'He was a good lieutenant. Do it soon, before I think of something else.', effects: [{ dread: 5 }, { honor: 3 }, { unrest: -8, p: 'ctx' }, { loyalty: -3, seat: 'marshal' }],
        outcome: `The shopkeepers close early to see it. When it's done, one of them goes up to the new captain, and puts two crowns in his hand. The new captain has a wife, and a small house. He stands there, holding them.` },
      deal: { label: 'Send home the whole company', hint: 'And pay for a new one.', line: 'Get them out. That sort of thing is catching.', effects: [{ gold: -30, scale: true }, { unrest: -10, p: 'ctx' }, { commons: 3 }],
        outcome: `The new company marches in, and the old one marches out past it, fatter, with wagons. There's some talk between the ranks as they go by. The inspector was near enough to hear. It was mostly addresses.` },
      let: { label: 'Take a share of it', hint: 'It is money. It is being paid already.', line: 'It is, I\'m sorry to say, the best-run office you have.', effects: [{ gold: 30, scale: true }, { honor: -8 }, { unrest: 10, p: 'ctx' }],
        outcome: `Two crowns a door goes up to three. The shopkeepers have boarded up their fronts, the inspector says, and sell from the back, after dark, to people they know. One of them wouldn't pay. He's in the harbour master's list, under "drowned".` },
    },
  },
  land: {
    title: 'We have decided against', by: 'herald', name: 'A letter from your captain',
    text: (S, c) => `"The exchequer's order for the seed corn reached ${town(c)} on Monday. I read it out to them. We have all talked it over, and decided against. If they give it up they'll starve, and so will we, as we eat with them now. I know what this letter is. There are eighty of us. We have the same walls that you had trouble with."`,
    a: {
      hard: { label: 'Send for his head', hint: 'Three companies would do it.', line: 'I taught him. If I let that go there\'ll be one like it every month.', effects: [{ dread: 7 }, { honor: -6 }, { manpower: -2 }, { unrest: 12, p: 'ctx' }],
        outcome: `It takes most of a month. The town mans the walls beside your soldiers, with flails. When it's over, your officers go along the ditch to separate the two, for burying. They can't do it. They'd been wearing each other's clothes.` },
      deal: { label: 'Let them keep the corn', hint: 'Other towns have captains, too.', line: 'He\'s the first one you\'ve had who asked them.', effects: [{ grain: -14, scale: true }, { unrest: -14, p: 'ctx' }, { commons: 5 }, { lords: -5 }],
        outcome: (S, c) => `The captain writes to thank you, and it's a good letter. He has signed it with his own name, and the reeve's, and under that he's put "for ${town(c)}". On the last one he had put "for the crown".` },
      let: { label: 'Call him home, by himself', hint: 'He will know why.', line: 'Ask him to come. If he does, you have your answer, and it\'s cheaper.', effects: [{ honor: 2 }, { loyalty: 4, seat: 'marshal' }, { unrest: 5, p: 'ctx' }],
        outcome: `He comes, and puts his sword on your table. He has a wife there now, and a row of beans. You send him to the other end of the country. The corn arrives on the Friday, all of it, without a letter.` },
    },
  },
  hold: {
    title: 'At the long table', by: 'marshal',
    text: (S, c) => `Twelve of your men were poisoned at ${town(c)} on Sunday. They'd sat down to supper at the long table, and in the morning they were still sitting there. The cook has gone, and so has the girl who poured the beer. The whole town knows where they are. Your captain has had a gallows put up. He asks for how many.`,
    a: {
      hard: { label: 'Twelve, by lot', hint: 'They will tell you before it comes to that.', line: 'I had to carry them out by their chairs. I\'ve no better idea, {grace}.', effects: [{ dread: 9 }, { honor: -9 }, { commons: -4 }, { unrest: 8, p: 'ctx' }],
        outcome: `They don't tell you. They draw straws, the whole town, and it's done in an hour. A man of seventy tries to change with his son, and isn't allowed. That evening the cook walks in. He'd been two valleys away. He hadn't heard.` },
      deal: { label: 'Take the garrison out', hint: 'The town would be yours in name.', line: 'You\'ve twelve dead and a gallows. I\'d stop there, while you can count them.', effects: [{ manpower: 1 }, { unrest: -14, p: 'ctx' }, { lords: -6 }, { dread: -4 }],
        outcome: `They march out on a wet morning, with the twelve on a wagon. People stand at their doors. A woman lays her hand on the wagon as it goes by. Your captain can't say if she was sorry, or if she was counting.` },
      let: { label: 'A price on the cook', hint: 'It is a poor town. Someone will take it.', line: 'Offer enough to buy a farm. It has always worked before.', effects: [{ gold: -25, scale: true }, { unrest: 4, p: 'ctx' }],
        outcome: `You make it fifty crowns, and then a hundred. After a month the notice is still up. Under the sum there are some names, in chalk, and they aren't the cook's. They're the people who died there on the day that you took it.` },
    },
  },
});

faced({
  id: 'town_sacked', kind: 'chain', fired: 'engine', once: false, cooldown: 0, scene: 'ashes', when: mine('sack'),
  options: [{ id: 'hard', advocate: 'marshal' }, { id: 'deal', advocate: 'warden' }, { id: 'let', advocate: 'chancellor' }],
}, bySort, {
  quay: {
    title: 'Two pages, both sides', by: 'petitioner', name: 'A sergeant of foot',
    text: (S, c) => `The sergeant was at ${town(c)} when it was burned. He doesn't sleep. He has tried drink, and prayer, and getting married. "I want to be charged with it," he says. He has written out what he did there, two pages, both sides. "There has to be a law, {grace}. I've been to three judges. They sent me home to rest."`,
    a: {
      hard: { label: 'Give him the pension', hint: 'He is a brave man, and he is tired.', line: 'Give him his money and a cottage. He did what he was told.', effects: [{ gold: -15, scale: true }, { honor: -4 }, { loyalty: 5, seat: 'marshal' }],
        outcome: `He takes the paper, because he's been brought up to. In the morning he's found in the stable. He had moved the horses down to the far end first, so that they shouldn't be frightened. {chancellor} asks if the pension can be struck off.` },
      deal: { label: 'Read both pages', hint: 'With him standing there.', line: 'Read it. You\'re the only one he can give it to.', effects: [{ honor: 4 }, { dread: -3 }],
        outcome: `You had ordered all of it, except for one thing, half way down the second page. That was his own. He sees you get to it. You read on to the end, and give him back his pages. "It's that one," he says.` },
      let: { label: 'Charge him', hint: 'There were eight hundred men there.', line: 'It can be done. I should ask first where you mean to stop.', effects: [{ honor: 7 }, { commons: 4 }, { loyalty: -8, seat: 'marshal' }, { manpower: -2 }],
        outcome: `He answers everything, slowly, so that the clerk can keep up. He gets ten years, and thanks the judge. By the end of that week there are thirty men outside the courthouse, all from his company. They've each got a paper in their hand.` },
    },
  },
  land: {
    title: 'To the penny', by: 'petitioner', name: 'Your collector',
    text: (S, c) => `${Town(c)} has paid. It's the only place that has, on the day, to the penny. The money was on a table in the road, your collector says. There were people standing at the doors, where there are doors. He'd said good morning. He said it the whole way up the street, to every house. He asks not to be sent there again.`,
    a: {
      hard: { label: 'Take it, and count it', hint: 'It is a tax. They have paid it.', line: 'They\'re quiet. I\'ve held towns that weren\'t. Leave it be.', effects: [{ gold: 20, scale: true }, { dread: 4 }, { unrest: 6, p: 'ctx' }],
        outcome: `It's right. It's right the next time, too. The collectors draw lots for who's to go. One of them does it with wool in his ears. There isn't any noise, he says. He can't stand to hear his own feet.` },
      deal: { label: 'Go there yourself', hint: 'With two guards, and no speech.', line: 'Go. Don\'t explain anything to them. Just go and be there.', effects: [{ honor: 6 }, { unrest: -6, p: 'ctx' }, { dread: -3 }],
        outcome: `They're standing at the doors. There's a chair by the table in the road, and you sit on it until it's dark. At about sunset a girl brings out a jug of water, puts it where you could reach it, and goes in.` },
      let: { label: 'Send the money back', hint: 'And let them off the rest.', line: 'You can afford it. I doubt that they\'ll let you.', effects: [{ gold: -20, scale: true }, { commons: 4 }, { honor: 3 }],
        outcome: `You send a letter with it. When the next tax day comes round there's a bag on the table again, with twice as much in it. Your letter is underneath. The seal hasn't been broken.` },
    },
  },
  hold: {
    title: 'Which one is you',
    text: (S, c) => `There's a girl at the gate. She's about ten, and she's come from ${town(c)}, by herself, and has been walking since it burned. She has been asking your guards, politely, which of the people who go in and out is you. They've taken a kitchen knife off her. She has asked for it back.`,
    a: {
      hard: { label: 'Send her away', hint: 'A loaf, and a cart going south.', line: 'She\'s ten. In six years she\'ll be sixteen. I only say it.', effects: [{ dread: 4 }, { honor: -6 }, { commons: -4 }],
        outcome: `She got down at the first hill, says the carter. You change the guard on your door. A month later you change it again. Then you have bars put on the window over the orchard. You tell the smith that it's for the birds.` },
      deal: { label: 'Go out, and tell her', hint: 'Someone should hold the knife.', line: 'You owe her that much. Sit down to do it. You\'re too tall.', effects: [{ honor: 7 }, { commons: 3 }],
        outcome: `You tell her that it's you. She had thought that you'd be older. She tells you who they were, all five, and what each was doing when the soldiers came in. When she has got to the end she asks if she can go.` },
      let: { label: 'Put her in the kitchens', hint: 'She would be warm. She would be close.', line: 'Then at least we should know where she is, {grace}.', effects: [{ commons: 4 }, { honor: 2 }], hidden: [{ flag: 'girl_in_kitchen' }],
        outcome: `She works hard, and the cook is fond of her. She brings up your tray. She has never spilled anything. Every morning she puts it down in front of you, and waits, with her hands at her sides, until you've begun to eat.` },
    },
  },
});

// ---------------------------------------------------------------------------------------- growing
// A large sum, all at once. If the money has gone since the card came, what is left does for a beginning, so that nobody is stuck.
const spend = n => [{ gold: -n, if: S => !S.res || S.res.gold >= n }, { gold: -10, if: S => !!S.res && S.res.gold < n && S.res.gold >= 10 }];
const fortOf = S => (S.prov && S.prov.cinderfell && S.prov.cinderfell.fort) || 0;
const wallsFull = S => (fortOf(S) >= 3 ? 'Your walls can\'t be made any stronger.' : null);
const count = S => IDS.concat('cinderfell').filter(p => owns(S, p)).length;
decision({
  id: 'seat_grown', kind: 'story', aside: true, order: 60, title: 'Outside the wall', scene: 'village', speaker: 'none',
  trigger: S => S.t >= 8 && !!S.prov && !!S.prov.cinderfell && S.prov.cinderfell.pop >= 13,
  text: S => `There's a second Cinderfell, outside the first. You walk through it at dusk: three streets, a well, a smithy, pigs. They came here for the work, and the city was full. A man is hanging a gate. You ask him what the place is called. "Here," he says. ` + (S.grey && S.grey.revealed ? `Whatever comes down that road comes to this first.` : `If anything ever comes down that road, this is what it comes to first.`),
  options: [
    { id: 'wall', label: 'Build the wall round them', hint: 'A new one, a mile long.', req: wallsFull,
      effects: [{ gold: -110 }, { mat: -20 }, { fort: 1, p: 'seat', if: S => fortOf(S) < 3 }, { commons: 4 }], hidden: [],
      advocate: 'marshal', advice: { marshal: 'I can\'t shoot through people\'s bedrooms, {grace}. Either wall it, or clear it.' },
      outcome: `It takes in the well and the smithy, and stops at the pigs. The line had to be drawn somewhere, says the mason. There were two families and a cobbler on the wrong side of it. By midsummer they're a street.` },
    { id: 'market', label: 'Pave it, with a market', hint: 'It would pay, in time. It wouldn\'t be safer.', req: marketFull,
      effects: spend(100).concat([{ grant: 'market', p: 'seat' }, { commons: 5 }]), hidden: [],
      advocate: 'chancellor', advice: { chancellor: 'They buy and sell already, in the mud. I should like to count it.' },
      outcome: `The road in is stone now, and wide enough for two carts. On the first market day there are more stalls than there were houses. People who've never had a street before come out and stand in the middle of theirs.` },
    { id: 'inside', label: 'Bring them all inside', hint: 'There is room, in the lords\' gardens.',
      effects: [{ gold: -70 }, { pop: 1, p: 'seat' }, { commons: 9 }, { lords: -10 }], hidden: [],
      advocate: 'warden', advice: { warden: 'There\'s a lawn in there with a sundial on it. You could sleep a village.' },
      outcome: `There are eighty houses on the lords' gardens by the winter. One old lord had a pear tree that his grandmother planted. He has asked to be the one who takes it down. He does it badly, and won't be helped.` },
  ],
});
decision({
  id: 'eight_provinces', kind: 'story', aside: true, order: 60, title: 'Who you are', scene: 'council', speaker: 'herald', speakerName: 'The last letter of the day',
  trigger: S => S.t >= 4 && count(S) >= 8,
  text: `It's from a village that isn't on your map. They've obeyed you, they write, since they were told to. They have paid, and sent six sons, and put your name in the prayers. Now they ask, if it's no trouble, who you are. They've had three rulers, and no one has ever said. No one in this room has ever been there.`,
  options: [
    { id: 'ride', label: 'Go and see them all', hint: 'Two months on the road, and the cost of it.',
      effects: spend(70).concat([{ unrest: -10, p: 'all' }, { commons: 7 }]), hidden: [],
      advocate: 'warden', advice: { warden: 'You can\'t love a seal on a letter. I\'ve known people try.' },
      outcome: `They've brought a chair out into the road for you, and are standing round it. You ask after the six sons, by name. You had the names from {whisperer}. One is wrong. His mother says that it's near enough, and thanks you for asking.` },
    { id: 'judges', label: 'Send every province a judge', hint: 'One who owes nothing to the lords there.',
      effects: [{ gold: -90 }, { honor: 6 }, { unrest: -7, p: 'all' }, { lords: -7 }], hidden: [],
      advocate: 'chancellor', advice: { chancellor: 'Law, {grace}. It travels better than you do, and it doesn\'t need feeding.' },
      outcome: `They go out in the rain, with a trunk of law books each. In the first year they hear three thousand cases. A lord loses one, to his own ploughman, and rides for a week to ask you if there's been some mistake.` },
    { id: 'towers', label: 'Send every province a captain', hint: 'With a tower, and a flag on it.',
      effects: [{ gold: -80 }, { manpower: 5 }, { dread: 7 }, { unrest: 4, p: 'all' }], hidden: [],
      advocate: 'marshal', advice: { marshal: 'If they don\'t know who you are, others won\'t either. I would show them.' },
      outcome: `The village has its answer. It's fifty feet high, and the flag on it is as big as a barn door. When the wind's in the right quarter they can hear it from the fields, snapping. The six sons are stationed somewhere else.` },
  ],
});
decision({
  id: 'full_treasury', kind: 'story', aside: true, order: 60, title: 'The floor of the vault', scene: 'crypt', speaker: 'chancellor',
  trigger: S => S.t >= 10 && !!S.res && S.res.gold >= 350,
  text: `The floor of the treasury has given way. No one was hurt. It's old oak, put in for a ruler who never had more than a chest or two. {chancellor} holds the lantern while you climb down. It has gone through into the crypt, and there's gold lying all over the tombs. Cinderfell has never had so much, and it isn't doing anything.`,
  options: [
    { id: 'wall', label: 'Build walls that will last', hint: 'Six hundred masons, for two years.', req: wallsFull,
      effects: [{ gold: -240 }, { fort: 1, p: 'seat', if: S => fortOf(S) < 3 }, { fort: 1, p: 'border' }, { commons: 4 }], hidden: [{ grey: -6 }],
      advocate: 'marshal', advice: { marshal: 'Stone doesn\'t want paying every month. Buy stone.' },
      outcome: `You lay the first block yourself, and it's taken up afterwards and laid properly. When it's done you can drive a cart along the top. You go up there on the last day, with {marshal}. You can see how much there is outside it.` },
    { id: 'widows', label: 'Pay what you owe', hint: 'To every widow of every war, for life.',
      effects: spend(220).concat([{ commons: 14 }, { honor: 8 }]), hidden: [],
      advocate: 'warden', advice: { warden: 'You\'ve a drawer of letters from them. I know, because I put them there.' },
      outcome: `They have to come and sign for it. The line goes out through the gate, and round the wall, and it's three days before you see the end. You had given the orders for most of them. You hadn't seen them all at once.` },
    { id: 'army', label: 'Hire an army for good', hint: 'Paid on the first of every month.',
      effects: [{ gold: -230 }, { manpower: 6 }, { unit: 'menatarms', n: 2, xp: 1 }, { dread: 5 }, { lords: 3 }], hidden: [],
      advocate: 'whisperer', advice: { whisperer: 'Everyone will know about this floor by Friday. I\'d prefer them to know about an army.' },
      outcome: `They come from all over, because the money is real. They're good. They've no quarrel with anyone, and no home to speak of. {marshal} is delighted with them. {chancellor} asks what they'll do in the first month that you can't pay.` },
  ],
});

wall({ who: 'The girl from the kitchens', when: S => !!flag(S, 'girl_in_kitchen'), text: 'The girl from the kitchens has brought your supper up here. She\'s waiting, as usual, until you\'ve begun to eat.' });
wall({ who: 'The ones you went back for', when: S => !!flag(S, 'kept_back'), text: 'A town that you once swore to have back has sent two hundred people. They\'ve walked. They\'ve brought their own spears.' });
