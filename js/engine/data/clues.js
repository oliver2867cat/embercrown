// The Whisper Ledger: one line per clue id, as the ruler would write it down. The council module copies the text into
// S.clues when a card gives { clue: id }. Lines are facts, never conclusions; the player draws those.
//   of   whose name it stands under in the ledger ('chancellor' | 'marshal' | 'whisperer' | 'warden' | null: that night itself)
//   by   the line it answers or sharpens, so that the interface can set the two together
//   text at most 24 words: one plain fact (who, what, when), for somebody who has forgotten everything else
export const CLUES = {
  // that night: the same in every reign
  fact_cup: { of: null, text: 'Your father never let anybody wash his milk cup. When his room was opened after his death, the cup was clean.' },
  fact_guard: { of: null, text: 'On the night your father died, the guard on the stairs to the magic fire was sent away an hour early.' },
  fact_letter: { of: null, text: `One scrap is left of your father's burned letters: "I will tell all the houses, at the Feast. You may hate me for it."` },
  one_line: { of: null, by: 'fact_letter', text: `Ilse, your spy, burned your father's papers. She read one line: "It has to be all of them, or it is no use."` },

  // what each of them says, and what looking turns up
  osric_says: { of: 'chancellor', by: 'fact_cup', text: 'Osric, your chancellor, says that he found your father dead a little after midnight, and washed the cup after that.' },
  cup_wet: { of: 'chancellor', by: 'osric_says', text: "On the night your father died, the maid saw his cup at eleven o'clock. It was already washed, and still wet." },
  cup_table: { of: 'chancellor', by: 'osric_says', text: "On the night your father died, the maid saw his cup at eleven o'clock. It was on his table, not washed." },
  brannoch_says: { of: 'marshal', by: 'fact_guard', text: 'Sir Brannoch, your marshal, says that your father had the guard on the stairs sent away an hour early every night for twelve years.' },
  page_one: { of: 'marshal', by: 'brannoch_says', text: 'The guard book shows: for twelve years the stair guard stayed until the end of his watch, except on the night your father died.' },
  page_all: { of: 'marshal', by: 'brannoch_says', text: 'The guard book shows: for twelve years the stair guard was sent away an hour early every night. Sir Brannoch wrote it down himself.' },
  ilse_says: { of: 'whisperer', by: 'fact_letter', text: 'Ilse, your spy, says that your father gave her a key in autumn, and told her to burn his papers if he died.' },
  key_wax: { of: 'whisperer', by: 'ilse_says', text: "The locksmith made only one key to your father's room. The one that Ilse, your spy, has is a secret copy, made with wax." },
  key_second: { of: 'whisperer', by: 'ilse_says', text: 'In his last autumn your father had a second key to his room made. "It\'s for Ilse," he told the locksmith.' },

  // what Liora hears
  liora_c: { of: null, by: 'fact_cup', text: 'On the night your father died, there was something in his hot milk. The kitchen boy licked the spoon, and slept through breakfast.' },
  liora_m: { of: null, by: 'fact_guard', text: 'On the night your father died, a boy heard somebody go slowly down the stairs. Your father always took two steps at a time.' },
  liora_w: { of: null, by: 'fact_letter', text: 'When they carried your father up, dead, his fireplace was still glowing. Somebody had burned his letters before anybody knew that he had died.' },

  // somebody at the table talks
  talk_c: { of: null, text: "A merchant from Heron's Quay, the harbour of the Merrow Bank, knew how many sacks of barley you had: exactly 1,140." },
  talk_m: { of: null, text: "Queen Seraphine's soldiers practise at night on a copy of your back gate. They even know that it sticks." },
  talk_w: { of: null, text: 'The Luminary of Sarn, the holy man, knows about your nightmares. You had only spoken of them to your dog, at night.' },
  back_c: { of: 'chancellor', by: 'talk_c', text: 'You told only Osric, your chancellor, a lie: your father wanted to sell the crown. Now Lady Ysolde of the bank has heard it.' },
  back_m: { of: 'marshal', by: 'talk_m', text: 'You told only Sir Brannoch, your marshal, a lie: your father had another child. Now Queen Seraphine has heard it.' },
  back_w: { of: 'whisperer', by: 'talk_w', text: 'You told only Ilse, your spy, a lie: your father wanted to marry again. Now the Luminary of Sarn has preached about it.' },
  how_c: { of: 'chancellor', by: 'talk_c', text: 'Every month since your father died, you have paid the bank too little. The bank has never complained. Somebody hid it in the books.' },
  how_m: { of: 'marshal', by: 'talk_m', text: "Sir Brannoch's daughter Wenna, Queen Seraphine's hostage, was told that she can go home after the Feast. You never asked for that." },
  how_w: { of: 'whisperer', by: 'talk_w', text: 'Behind the wall beside your bed there is a hidden space with a stool, biscuit crumbs, and a candle from the temples of Sarn.' },

  // at your right hand, at the Feast
  table_c: { of: null, text: "In his last autumn your father asked Lady Ysolde's bank what would happen to his debt if the magic fire went out." },
  table_m: { of: 'marshal', text: 'Your father wrote to Queen Seraphine four times. He asked her to send home Wenna, the daughter of Sir Brannoch, your marshal.' },
  table_w: { of: null, text: 'In his last autumn your father went to the Luminary of Sarn and asked him one question: "Could it be done with less?"' },
  // looking after you
  warm_c: { of: 'chancellor', by: 'fact_cup', text: 'Osric, your chancellor, brought you hot milk at ten at night. You poured it into your flower box. All the flowers died.' },
  warm_m: { of: 'marshal', by: 'fact_guard', text: 'Sir Brannoch, your marshal, sent your guards to bed and lay across your door all night, with his boots on.' },
  warm_w: { of: 'whisperer', by: 'talk_w', text: 'Ilse, your spy, left a note on your pillow at night. Your door was locked, and the key was on the inside.' },

  // your own inquiries
  inq_c_bad: { of: 'chancellor', text: "Osric, your chancellor, plays chess by letter with a friend at the bank's harbour. Some of his moves are against the rules." },
  inq_c_bad_go: { of: 'chancellor', by: 'inq_c_bad', text: "Osric's chess letters go to an office at Heron's Quay, the bank's harbour. The clerk there has never learned to play." },
  inq_c_good: { of: 'chancellor', text: "Osric, your chancellor, plays chess by letter with an old friend at Heron's Quay, and lets him win." },
  inq_c_good_go: { of: 'chancellor', by: 'inq_c_good', text: "Osric's chess friend at Heron's Quay is real. He is eighty-one, and he knows that Osric could have taken his queen and didn't." },
  inq_c_lie: { of: 'chancellor', text: 'Ilse, your spy, says that a maid, Dorcas, saw Osric on the stairs the night your father died. Dorcas has gone to Reedwick.' },
  inq_c_lie_ask: { of: 'whisperer', by: 'inq_c_lie', text: "Ilse's witness is a maid called Dorcas. Osric pays everybody in the laundry, and he has never paid a Dorcas." },
  inq_c_lie_go: { of: 'whisperer', by: 'inq_c_lie', text: "Ilse's witness is a maid called Dorcas, who went home to Reedwick. The only Dorcas at Reedwick has been dead for four years." },
  inq_m_bad: { of: 'marshal', text: "Sir Brannoch's daughter is Queen Seraphine's hostage, and she answers every letter of his. The other fathers hear nothing from their children." },
  inq_m_bad_go: { of: 'marshal', by: 'inq_m_bad', text: 'Queen Seraphine reads the letters of her hostages. She lets one out only if she has a use for the father.' },
  inq_m_good: { of: 'marshal', text: "Sir Brannoch, your marshal, writes three times a month to his daughter, Queen Seraphine's hostage. He has never had an answer." },
  inq_m_good_go: { of: 'marshal', by: 'inq_m_good', text: "Sir Brannoch's letters are in a box at Queen Seraphine's castle. His daughter Wenna was told that he doesn't write." },
  inq_m_lie: { of: 'marshal', text: "Ilse, your spy, says that a stable boy, Perrin, saddled Sir Brannoch's horse the night your father died. Perrin has died since then." },
  inq_m_lie_ask: { of: 'whisperer', by: 'inq_m_lie', text: "Ilse's witness is a stable boy called Perrin. Sir Brannoch has known all of them for thirty years. The only Perrin was a horse." },
  inq_m_lie_go: { of: 'whisperer', by: 'inq_m_lie', text: 'Ilse says that a horse killed her witness, the stable boy Perrin. Nobody in the stable has ever heard of it.' },
  inq_w_bad: { of: 'whisperer', text: 'Ilse, your spy, pays for a house on a street called Tallow Row. Nobody lives there, but somebody dusts the table and chairs.' },
  inq_w_bad_go: { of: 'whisperer', by: 'inq_w_bad', text: "One night a man with a shaved head, like a priest from Sarn, went into Ilse's empty house on Tallow Row." },
  inq_w_good: { of: 'whisperer', text: 'Ilse, your spy, pays for a house on a street called Tallow Row. Her father lives there. He thinks that she sells ribbon.' },
  inq_w_good_go: { of: 'whisperer', by: 'inq_w_good', text: "Ilse's father lives on Tallow Row. She brings him ribbon, as if she sold it, and he has kept all of it." },

  // said to your face, alone
  clear_c: { of: 'chancellor', text: 'You accused Osric, your chancellor. He took a child\'s tooth out of his pocket. It was yours. He had been keeping it safe.' },
  clear_m: { of: 'marshal', text: 'You accused Sir Brannoch, your marshal. He slept in the next room the night your father died, he says, and heard nothing.' },
  clear_w: { of: 'whisperer', text: `You accused Ilse, your spy. "I ought to have known," she said. "That's what I'm for. And I didn't know that."` },
};
