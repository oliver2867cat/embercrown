// The Whisper Ledger: one line per clue id, as the ruler would write it down. The council module copies the text into
// S.clues when a card gives { clue: id }. Lines are facts, never conclusions; the player draws those.
//   of   whose name it stands under in the ledger ('chancellor' | 'marshal' | 'whisperer' | 'warden' | null: that night itself)
//   by   the line it answers or sharpens, so that the interface can set the two together
//   text at most 24 words
export const CLUES = {
  // that night: the same in every reign
  fact_cup: { of: null, text: 'His cup was washed. He let nobody wash it.' },
  fact_guard: { of: null, text: 'The guard on the Hearth stair was sent off an hour early.' },
  fact_letter: { of: null, text: 'His papers were burned. One scrap is left: "Before all the houses, at the Feast. You may hate me. You will be right."' },
  one_line: { of: null, by: 'fact_letter', text: 'One line that somebody read: "It has to be all of them, or it is no use."' },

  // what each of them says, and what looking turns up
  osric_says: { of: 'chancellor', by: 'fact_cup', text: 'Osric says that he found him a little after midnight, and washed the cup after that.' },
  cup_wet: { of: 'chancellor', by: 'osric_says', text: 'The maid saw the cup at eleven that night. It was on its shelf, washed, and still wet.' },
  cup_table: { of: 'chancellor', by: 'osric_says', text: 'The maid saw the cup at eleven that night. It was on the table by his chair, not washed.' },
  brannoch_says: { of: 'marshal', by: 'fact_guard', text: 'Sir Brannoch says the King had the guard sent off early every night, for twelve years.' },
  page_one: { of: 'marshal', by: 'brannoch_says', text: 'The roster: for twelve years the stair guard stood his full hour, every night but that one.' },
  page_all: { of: 'marshal', by: 'brannoch_says', text: 'The roster: for twelve years the stair guard went off an hour early, every night.' },
  ilse_says: { of: 'whisperer', by: 'fact_letter', text: 'Ilse says the King gave her a key in the autumn, and told her to burn his papers if he died.' },
  key_wax: { of: 'whisperer', by: 'ilse_says', text: 'The locksmith made the King one key only, and it was on his belt. Hers was cut from wax.' },
  key_second: { of: 'whisperer', by: 'ilse_says', text: 'The locksmith cut a second key for the King that autumn. "For W," he said.' },

  // what Liora hears
  liora_c: { of: null, by: 'fact_cup', text: 'There was something under the cloves in his milk that night. The kitchen boy licked the spoon, and slept through breakfast.' },
  liora_m: { of: null, by: 'fact_guard', text: 'Somebody went down the stair ahead of the guard that night. One foot, and a rest, and then the other.' },
  liora_w: { of: null, by: 'fact_letter', text: 'His grate was still warm when they carried him up. The papers were burned before anybody knew that he was dead.' },

  // somebody at the table talks
  talk_c: { of: null, text: 'A wool factor from Heron\'s Quay knows how many sacks are in your granary. To the sack.' },
  talk_m: { of: null, text: 'They have built your postern gate in a field at Drakespire, to practise on. They know that it sticks.' },
  talk_w: { of: null, text: 'The Luminary knows what you say at night to the dog.' },
  back_c: { of: 'chancellor', by: 'talk_c', text: 'You told Osric that your father meant to sell the crown. Lady Ysolde has heard it.' },
  back_m: { of: 'marshal', by: 'talk_m', text: 'You told Sir Brannoch that there was another heir. Queen Seraphine has heard it.' },
  back_w: { of: 'whisperer', by: 'talk_w', text: 'You told Ilse that your father meant to marry again. The Luminary has preached on it.' },
  how_c: { of: 'chancellor', by: 'talk_c', text: 'Sundries has been added up wrong, on purpose, since the spring he died. The sevens have a stroke across them.' },
  how_m: { of: 'marshal', by: 'talk_m', text: 'Wenna Hale has been told that she will be home by the Feast. Nobody here has asked for her.' },
  how_w: { of: 'whisperer', by: 'talk_w', text: 'There is a stool behind the panel by your bed, a saucer of biscuit, and a candle of temple wax.' },

  // at your right hand, at the Feast
  table_c: { of: null, text: 'The autumn before he died, your father asked the bank what would happen to the loan if the fire went out.' },
  table_m: { of: 'marshal', text: 'Your father wrote to Queen Seraphine four times, to ask for Sir Brannoch\'s daughter back.' },
  table_w: { of: null, text: 'The autumn before he died, your father asked the Luminary if it could be done with less.' },
  // looking after you
  warm_c: { of: 'chancellor', by: 'fact_cup', text: 'Osric brought you hot milk, at ten. It went into the window box. Nothing grows there now.' },
  warm_m: { of: 'marshal', by: 'fact_guard', text: 'Sir Brannoch sent your guards to bed, and lay across your door all night, in his boots.' },
  warm_w: { of: 'whisperer', by: 'talk_w', text: 'Ilse left a note on your pillow. Your door was locked, and the key was on the inside.' },

  // your own inquiries
  inq_c_bad: { of: 'chancellor', text: 'Osric plays chess by letter with a friend at Heron\'s Quay. Some of the moves cannot be made.' },
  inq_c_bad_go: { of: 'chancellor', by: 'inq_c_bad', text: 'The friend is a counting house. The clerk there has never learned to play.' },
  inq_c_good: { of: 'chancellor', text: 'Osric plays chess by letter with a friend at Heron\'s Quay, and lets him win.' },
  inq_c_good_go: { of: 'chancellor', by: 'inq_c_good', text: 'The friend is real. He is eighty-one, and he knows about the queen.' },
  inq_c_lie: { of: 'chancellor', text: 'Ilse has a witness: Dorcas, of the linen room, saw Osric on the stair. She has gone home to Reedwick.' },
  inq_c_lie_ask: { of: 'whisperer', by: 'inq_c_lie', text: 'Osric pays the linen room. There has never been a Dorcas in it.' },
  inq_c_lie_go: { of: 'whisperer', by: 'inq_c_lie', text: 'There is a Dorcas at Reedwick, in the churchyard. She has been there four years.' },
  inq_m_bad: { of: 'marshal', text: 'Sir Brannoch\'s daughter answers every letter from Drakespire. No other ward\'s father gets a line.' },
  inq_m_bad_go: { of: 'marshal', by: 'inq_m_bad', text: 'The Queen reads the letters first. She only lets one out if she has a use for the father.' },
  inq_m_good: { of: 'marshal', text: 'Sir Brannoch writes to his daughter at Drakespire three times a month. She has never answered.' },
  inq_m_good_go: { of: 'marshal', by: 'inq_m_good', text: 'His letters are in a box at Drakespire. Wenna has been told that he doesn\'t write.' },
  inq_m_lie: { of: 'marshal', text: 'Ilse has a witness: Perrin, a groom, saddled Sir Brannoch\'s horse that night. He was kicked in the spring, and is dead.' },
  inq_m_lie_ask: { of: 'whisperer', by: 'inq_m_lie', text: 'Sir Brannoch knew a Perrin in that yard. It was a horse.' },
  inq_m_lie_go: { of: 'whisperer', by: 'inq_m_lie', text: 'No groom was kicked in the spring. Nobody in the yard has heard of one.' },
  inq_w_bad: { of: 'whisperer', text: 'Ilse pays for a house on Tallow Row. Nobody lives there. A table and two chairs, and it is dusted.' },
  inq_w_bad_go: { of: 'whisperer', by: 'inq_w_bad', text: 'On the eleventh of the month a man goes in at Tallow Row for an hour. He has a priest\'s haircut.' },
  inq_w_good: { of: 'whisperer', text: 'Ilse pays for a house on Tallow Row. Her father lives there. He thinks that she sells ribbon.' },
  inq_w_good_go: { of: 'whisperer', by: 'inq_w_good', text: 'He has kept all the ribbon.' },

  // said to your face, alone
  clear_c: { of: 'chancellor', text: 'Osric has kept your first tooth in his pocket for fifteen years. He had nothing else to show you.' },
  clear_m: { of: 'marshal', text: 'Sir Brannoch was asleep in the next room that night, and heard nothing. He has not forgiven himself.' },
  clear_w: { of: 'whisperer', text: 'Ilse did not know. She thinks that that is the worst thing anybody could say about her.' },
};
