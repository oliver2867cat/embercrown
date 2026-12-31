// Small things the powers do when the map has been still for too long. Each is one line in the dawn report, with a name in
// it, and each leaves something the player can use: a moment when a gift counts double or a pact comes easier, a quarrel
// between two others, a stronger host next door, or a present.
//   h, text           whose doing it is, and the line
//   wish              'gift' or 'friend', for so many seasons (data/powers.js WISH)
//   power             companies more        gold, mat, grain   a present to you
//   feud              { with, for }: the two are at war for so many seasons; no land changes hands
//   when(S, x, st)    x the house's record, st(h) the status of any house. Only houses at peace with you or better are asked.
// ... and under it, small: whether there is anything to be done about it
export const TODO = {
  gift: 'A gift to them counts double for a year. You can send one under Envoys.', friend: 'A pact with them comes easier for a year. You can ask for one under Envoys.',
  feud: 'They are fighting each other, not you. There is nothing you must do.', power: 'Their army is one company stronger now. There is nothing you must do.',
};
const GIFT = 4, FRIEND = 4;
const calm = x => x.rel > -40, fond = x => x.rel >= 20;
export const DOINGS = [
  { id: 'v_mine', at: 'irontor', h: 'varkald', wish: 'gift', for: GIFT, when: (S, x) => calm(x), text: 'The deep level at Irontor has flooded. House Varkald would remember a gift twice as long this year.' },
  { id: 'v_friend', h: 'varkald', wish: 'friend', for: FRIEND, when: (S, x) => calm(x) && !S.flags.ulric_dead && !S.flags.ulric_jailed, text: 'Baron Ulric has quarrelled with everyone at his own table, and is short of a friend.' },
  { id: 'v_horses', h: 'varkald', power: 1, when: (S, x) => x.rel < 0, text: 'House Varkald has bought forty horses, and will not say what for.' },
  { id: 'v_pass', h: 'varkald', feud: { with: 'stonekin', for: 4 }, text: 'House Varkald has closed the high pass to the Stonekin. The Stonekin have closed it back.' },
  { id: 'm_storm', at: 'heronsquay', h: 'merrow', wish: 'gift', for: GIFT, when: (S, x) => calm(x), text: 'A storm has taken half the quay at Heron\'s Quay. House Merrow would notice who sent help, and how much.' },
  { id: 'm_wool', h: 'merrow', wish: 'friend', for: FRIEND, when: (S, x) => calm(x), text: 'Lady Ysolde is looking for a road to the north that nobody taxes, and has asked after you.' },
  { id: 'm_swords', h: 'merrow', power: 1, when: S => S.t >= 8 && !S.flags.bank_broke, text: 'Lady Ysolde has hired another company. She calls it insurance.' },
  { id: 'm_boats', h: 'merrow', feud: { with: 'fens', for: 3 }, text: 'The Drowned Fens have robbed one ship too many. House Merrow has put a price on flat boats.' },
  { id: 'm_ham', h: 'merrow', gold: 30, when: (S, x) => fond(x), text: 'House Merrow has sent you a ham, with 30 gold underneath it.' },
  { id: 'd_review', h: 'dravane', power: 1, when: S => S.t < 14 || S.t > 27, text: 'Queen Seraphine has reviewed the Black Host in the rain. It is a company longer than it was.' },
  { id: 'd_keys', h: 'dravane', feud: { with: 'lanternford', for: 3 }, when: S => S.t < 12, text: 'Queen Seraphine has asked Lanternford for its keys. Eleven committees are considering it, armed.' },
  { id: 'd_alone', h: 'dravane', wish: 'friend', for: FRIEND, when: (S, x) => calm(x) && S.t >= 6, text: 'Queen Seraphine dined alone three times this month, and has let people know it.' },
  { id: 'd_horses', at: 'drakespire', h: 'dravane', wish: 'gift', for: GIFT, when: (S, x) => calm(x) && S.t >= 5, text: 'The dragon has eaten the pay chest\'s mules at Drakespire. House Dravane would not refuse a gift this year.' },
  { id: 'h_blight', at: 'stagholt', h: 'hollin', wish: 'gift', for: GIFT, when: (S, x) => calm(x), text: 'There is blight in the Deep Wood. House Hollin will not ask for help, and will not forget it.' },
  { id: 'h_road', h: 'hollin', wish: 'friend', for: FRIEND, when: (S, x) => calm(x), text: 'Thane Rowan has cleared the forest road for the first time in ten years. He may be expecting somebody.' },
  { id: 'h_boats', h: 'hollin', feud: { with: 'fens', for: 3 }, text: 'House Hollin found boats a long way up the wrong river. There are fewer boats now.' },
  { id: 'h_timber', h: 'hollin', mat: 14, when: (S, x) => fond(x), text: 'Thane Rowan has sent you a raft of good timber, worth 14 materials, and no letter.' },
  { id: 's_roof', at: 'dawnspire', h: 'sarn', wish: 'gift', for: GIFT, when: (S, x) => calm(x), text: 'The roof of the great shrine at Dawnspire has come down. Sarn is reading out the names of those who give.' },
  { id: 's_letter', h: 'sarn', wish: 'friend', for: FRIEND, when: (S, x) => calm(x) && S.t < 15, text: 'The Luminary has preached a whole sermon on good neighbours, and sent you a copy.' },
  { id: 's_guard', h: 'sarn', power: 1, when: S => S.t >= 8, text: 'Sarn has blessed a new company of guards. It took all day.' },
  { id: 'l_flood', at: 'lanternford', h: 'lanternford', wish: 'gift', for: GIFT, when: (S, x) => calm(x), text: 'The river is in the market at Lanternford. Speaker Tarn is keeping a list of who helps.' },
  { id: 'l_agenda', h: 'lanternford', wish: 'friend', for: FRIEND, when: (S, x) => calm(x), text: 'Speaker Tarn has put you on the agenda at Lanternford, under "roads, and people we might like".' },
  { id: 'l_fair', h: 'lanternford', gold: 25, when: (S, x) => fond(x), text: 'Lanternford has sent you 25 gold, your share of a fair that you did not know you had backed.' },
  { id: 'k_fall', at: 'highdelve', h: 'stonekin', wish: 'gift', for: GIFT, when: (S, x) => calm(x), text: 'A gallery has come down at Highdelve. The Stonekin are digging, and have nothing to spare for bread.' },
  { id: 'k_door', at: 'highdelve', h: 'stonekin', wish: 'friend', for: FRIEND, when: (S, x) => calm(x), text: 'The Stonekin have left the lower door at Highdelve open for a week. It may be an invitation.' },
  { id: 'k_iron', h: 'stonekin', mat: 12, when: (S, x) => fond(x), text: 'The Stonekin have left 12 materials at your border, in a neat pile.' },
  { id: 'f_eels', h: 'fens', wish: 'gift', for: GIFT, when: (S, x) => calm(x), text: 'It has been a bad year for eels. Cutter Maud says she would sooner be given things than take them, for once.' },
  { id: 'f_kin', h: 'fens', wish: 'friend', for: FRIEND, when: (S, x) => calm(x) && S.t >= 6, text: 'Cutter Maud is telling people that the two of you are practically cousins.' },
];
