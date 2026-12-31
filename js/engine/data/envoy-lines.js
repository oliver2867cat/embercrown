// How each power answers an envoy, in its own voice. At most 45 words a line. Tokens: {name}, {grace}, {house}, {n}.
//   yes / no by kind of offer; `bow` answers a demand (tribute, submit), `kin` an alliance or a marriage; war is what they say to a declaration
export const LINES = {
  varkald: {
    yes: {
      gift: 'He opened it in front of everyone and counted it twice. "Look at that," said the Baron. "Somebody was brought up properly." He is telling people that it was more.',
      pact: '"I\'ll be straight with you," says Baron Ulric. "I like you more than I like the walk." He spat in his palm and shook. Your envoy is still washing.',
      kin: 'He wept, and then he sang, and then he wanted your envoy to sing. "You\'ll come at midwinter," says the Baron. "Everybody will. Bring a chair."',
      bow: 'The Baron read it, and walked about, and read it again. "Tell your ruler I know a toll when I see one," he said. The first cart left the same night.',
      truce: '"Thank the Flame," said the Baron, and then, "I mean, very well." He has hung his sword back over the fire and asked after your marshal\'s knee.',
      again: '"You again," said the Baron. "Very well. My clerk has kept the last paper. We need only change the date."',
      call: '"A war? Whose?" said Baron Ulric. He was half into his boots before your envoy got to the name.',
    },
    no: {
      pact: '"With you? I\'ve not finished with you yet," says Baron Ulric, quite kindly, and gives your envoy some pie for the road.',
      kin: 'He laughed until he had to be hit on the back. When he saw that your envoy wasn\'t laughing, he said that he was very flattered, and no.',
      bow: '"That\'s my line," said Baron Ulric. "You can\'t have my line." Your envoy came home on a mule. The horse is being held against the toll.',
      truce: '"Now? I\'m winning," said the Baron. "Come back when I\'m not. I\'ll be easier to talk to."',
      call: '"I would," said the Baron, "but it\'s my knee." He showed your envoy the knee. It was a perfectly good knee.',
    },
    war: 'The herald got as far as the third word before the Baron cheered. He has sent you a goose, for luck, and a note of what it cost.',
  },
  runa: {
    yes: {
      gift: 'Runa Varkald put it in the chest with the others and locked it. "Tell them thank you," she said. She did not ask your envoy to sit.',
      pact: '"I have a road to keep and no patience," says Runa Varkald. "So yes. Neither of us has to enjoy it."',
      kin: '"He always said that it would end with your family and mine at one table," said Runa Varkald. She signed. She has not said whether he would have liked it.',
      bow: 'She read it standing up, and signed it standing up. "I was proud once," said Runa Varkald. "It was expensive. Take the gold."',
      truce: '"I\'ve run out of songs I can listen to," said Runa Varkald. "Yes. Stop. Let us both stop."',
      again: '"We have done this before," said Runa Varkald. "I remember the table. Give me the pen."',
      call: '"I have no reason to like you," said Runa Varkald. "But a word is a word." Her men are on the road.',
    },
    no: {
      pact: 'Runa Varkald listened to all of it. Then she asked your envoy what the Baron was singing, the last time that anybody heard him. Your envoy didn\'t know. She shut the door.',
      kin: '"No," said Runa Varkald. She seemed to be waiting to see whether anything else needed to be said, and it didn\'t.',
      bow: '"I have your road, your iron and a long memory," said Runa Varkald. "Come and ask me yourself."',
      truce: '"I will stop when I am tired," said Runa Varkald, "and I sleep very well now."',
      call: '"Fight your own," said Runa Varkald, and went on with the accounts.',
    },
    war: 'Runa Varkald read the declaration and folded it into four. "Good," she said. "I had been wondering how to begin."',
  },
  merrow: {
    yes: {
      gift: 'Lady Ysolde writes to thank you for your thoughtful deposit. She has put it down under goodwill. There is a column for that, and yours is no longer the shortest.',
      pact: '"How sensible," writes Lady Ysolde. "One hates to see a good road go to waste." Three wagons arrived with the letter. She had loaded them before she had your offer.',
      kin: 'Lady Ysolde has looked into it. She has looked into you. "I find that I should like to," she writes, and one feels that nobody was more surprised.',
      bow: 'She paid in full, and early, with a covering letter. The letter explains, very pleasantly, that she is keeping a copy.',
      truce: 'Lady Ysolde has closed the account called "war". She regrets the balance. She would be glad to see you at the quay, when it has been mended.',
      again: 'Lady Ysolde has had the last truce taken out of its drawer, and a line added at the foot. She notes that the drawer is getting full.',
      call: '"You have a claim on us, and we honour our paper," writes Lady Ysolde. The Heron Companies have been paid as far as the end of it.',
    },
    no: {
      pact: 'Lady Ysolde is charmed, and will consider it. She said that to your envoy at the door, in her coat, while he was still outside it.',
      kin: '"One should never marry one\'s debtors," said Lady Ysolde. "Or arm them." She was very nice about it. She sent soap.',
      bow: 'Lady Ysolde asked your envoy to say the sum again, slowly, so that the clerk could enjoy it. Then she sent you a bill for the clerk.',
      truce: 'Lady Ysolde finds that the war is doing better than expected this quarter. She will write if that changes.',
      call: 'Lady Ysolde has read the agreement, and draws your attention to a word on the ninth page. The word is "convenient".',
    },
    war: 'Lady Ysolde received it in the counting house, and thanked the herald, and asked him which of your farms were insured.',
  },
  dravane: {
    yes: {
      gift: 'Queen Seraphine weighed the bag in her hand and said the sum aloud. She was right to the coin. "Nobody else has given me anything this year," she said, and put it away herself.',
      pact: '"You are not as stupid as your road," says Queen Seraphine. "Very well. I will not come north. Do not make me regret the paper."',
      kin: '"I have thought about it for as long as it took you to say it," said Queen Seraphine. "Yes." The dragon opened one eye. That seems to have been all the ceremony there is.',
      bow: 'She read it at the window, for a long time, with her back to your envoy. "Tell them it is heavier than it looks," said Queen Seraphine, and took off the crown to sign.',
      truce: '"I lost eleven captains and I knew their mothers," said Queen Seraphine. "Eight seasons. After that we shall see who is older."',
      again: '"I have signed this before," said Queen Seraphine, "and with this pen." She looked at it for a while. "Very well. Bring me a better reason next time."',
      call: '"Finally," said Queen Seraphine. She asked for a map, and corrected it.',
    },
    no: {
      pact: '"What have you got that I would miss?" asked Queen Seraphine. She was not being rude. She waited, in case there was something.',
      kin: 'Queen Seraphine said that her house had been emperors when yours kept goats. Then she asked after the goats.',
      bow: '"Say that again," said Queen Seraphine, "and look at him while you say it." Your envoy looked at the dragon, and found that he had forgotten how it went.',
      truce: '"No," said Queen Seraphine. "I can count, and so can you."',
      call: '"This one you started," said Queen Seraphine. "I should like to see how you finish one."',
    },
    war: 'Queen Seraphine gave the herald back his own letter. She had changed the date. "I can be there sooner than that," she said.',
  },
  hollin: {
    yes: {
      gift: 'Thane Rowan gave half of it to the first village he came to. He sent you a smoked trout. In the Deep Wood, your envoy was told, that is quite a long speech.',
      pact: '"You have kept your word so far," said Thane Rowan. "I\'ve been watching to see." He cut a notch in the door post. There were not many others.',
      kin: 'He walked your envoy to the oldest tree in the wood and stood there for some time. "Kin, then," said Thane Rowan. "It\'s harder than being friends. I hope somebody told you."',
      bow: 'Thane Rowan put his bow on the table, unstrung. "I don\'t say that you\'re right," he said. "I say that there are children here."',
      truce: '"There\'s enough in the ground," said Thane Rowan. By the evening there was not a ranger to be seen, which may not mean very much.',
      again: '"Twice," said Thane Rowan. It is not clear whether he was counting truces, or something in the trees.',
      call: '"You asked," said Thane Rowan. "So we\'ll come." They were already coming. Your envoy met them on the way home.',
    },
    no: {
      pact: '"Come back when you\'ve kept a promise that hurt," said Thane Rowan. He gave your envoy a lantern for the path. It had a candle in it, and not Ember.',
      kin: 'Thane Rowan thought about it through the whole of supper. "No," he said, over the cheese. "I don\'t know you yet. I only know what you\'ve said."',
      bow: 'Nobody answered. There was an arrow in the gatepost when your envoy came out, and it hadn\'t been there when he went in.',
      truce: '"You came into the wood with axes," said Thane Rowan. "Go out of it first."',
      call: 'Thane Rowan says that this isn\'t what he gave his word to. He is sorry. He looked it.',
    },
    war: 'Thane Rowan nodded, and thanked the herald for coming so far. Then he walked round the hall and put out the lamps, one after another.',
  },
  sarn: {
    yes: {
      gift: 'The Luminary has bought blankets with it, and had your name sewn into every one. You asked for no such thing. There are nine hundred of them.',
      pact: '"Of course," said the Luminary, before your envoy had finished. "How could I say no to a neighbour? You will let us mend your shrines." It didn\'t sound like a question.',
      kin: 'The Luminary kissed your envoy on both cheeks. "Now you will never be alone again," he said. Your envoy says that it was kindly meant, and rode home quite fast.',
      bow: 'The Luminary has forgiven you for asking. The gold came in poor boxes. He has left the labels on.',
      truce: 'The Luminary has ordered the bells rung for you. He never wanted any of this, he says, and he will pray for the ones who did.',
      again: 'The Luminary has ordered the bells rung again. The ringers know the tune by now, he says. He says it very kindly.',
      call: 'The Lantern Host has started out, singing, with a candle for every man. The Luminary asks you not to let the candles go out. He asked twice.',
    },
    no: {
      pact: 'The Luminary took your envoy\'s hand and held it. He is so very sorry. He feels that you are not ready. He has marked some passages for you.',
      kin: '"My child," said the Luminary, "I would so like to." He looked at the candles for a while. "Come to me when you are burning a little brighter."',
      bow: 'The Luminary was not angry. He asked everyone in the room to pray for you, out loud, and by name, and your envoy had to stay until they had finished.',
      truce: 'The Luminary cannot make peace with a darkness, he says. He sends soup for your wounded. It is good soup.',
      call: 'The Luminary has looked for this war in the scriptures, and he can\'t find it.',
    },
    war: 'The Luminary blessed the herald, gave him dry socks, and rang the great bell. It went on for three days.',
  },
  verity: {
    yes: {
      gift: 'Sister Verity has bought blankets with it. She sent you a list of where they went, and at the bottom, smaller, a question about his cough.',
      pact: '"He always said that you would come round to us," said Sister Verity. She signed on the line where he used to sign, and then she looked at it for some time.',
      kin: 'Sister Verity read it to the whole kitchen, and nobody there knew where to look. Then the cook said that he would have cried. "He would," said Sister Verity. "Yes, then."',
      bow: 'Sister Verity paid it out of the poor box, in farthings, on the steps, where everyone could see. She asks you to count it. She did.',
      truce: '"We only ever wanted him back," said Sister Verity. "But I can stop." She has had the bells rung, not for long, and gone to find out who is hurt.',
      again: '"Again, then," said Sister Verity. She has kept the paper from the last time. There was still room on it.',
      call: 'The Lantern Host has started out, with a candle for every man. Sister Verity is walking in front. She has never done it before, and she is going much too fast.',
    },
    no: {
      pact: 'Sister Verity heard your envoy out. Then she asked if there is a window. In the cell, she said. Your envoy didn\'t know, and she didn\'t sign.',
      kin: '"I can\'t say yes to that," said Sister Verity. "It isn\'t mine to say. It\'s his, and you know where he is."',
      bow: 'Sister Verity did not raise her voice. She had your envoy shown the queue at the gate, from one end to the other. It took most of the morning. "Which of them should I tell?" she said.',
      truce: '"Send him home," said Sister Verity, "and I\'ll have it signed before he has his boots off."',
      call: 'Sister Verity says that she would have to ask him first. She has written the question down, and given it to your envoy, to take to the cell.',
    },
    war: 'Sister Verity read it by the door, and gave the herald dry socks, because he would have. Then she went and rang the great bell herself. It is heavier than she thought.',
  },
  lanternford: {
    yes: {
      gift: 'The gift was received, minuted, and referred to a committee, which has spent it on a bridge. There is a small plaque. They have spelled your name right.',
      pact: 'Carried, nine to two. "The two were against bridges," says Speaker Tarn. She would like you to know that the lamps on your side of the road will now be lit.',
      kin: 'Speaker Tarn says that it isn\'t strictly on the agenda, and that she had to sit down. Then there was a vote. Somebody had baked something for it.',
      bow: 'The motion to refuse was lost. So was the motion to be out when you called. Speaker Tarn encloses the first payment and a receipt for you to sign.',
      truce: 'The war is adjourned. Speaker Tarn thanks everybody for attending. She would like the stretchers back when you have finished with them.',
      again: 'The war is adjourned for the second time. Speaker Tarn has asked for it to be printed in the calendar.',
      call: 'Speaker Tarn read out your letter, and nobody spoke. Then the bakers\' guild said that they would go, and after that it was difficult for the others.',
    },
    no: {
      pact: 'It went to a vote. It went to a second vote, about the first one. "It\'s no," says Speaker Tarn, "but it is a very well argued no. I\'ve had it bound."',
      kin: 'Speaker Tarn says that the city can\'t. It would have to ask itself first, and it never likes the answer.',
      bow: 'Speaker Tarn says that the city has a word for this, and it is in the charter, and the charter is mostly about not doing it.',
      truce: 'The peace party walked out over a point of order. Speaker Tarn is mortified. She asks if you could try again in the spring.',
      call: 'There were not enough hands. Speaker Tarn put up both of hers, and was asked to sit down.',
    },
    war: 'Speaker Tarn asked for it in writing, and it was in writing. She asked for it in triplicate. By then they had shut the gates.',
  },
  stonekin: {
    yes: {
      gift: 'They weighed it, and they wrote it on the wall. Elder Dagny says that it will still be on the wall when the two of you are dead. She means it nicely.',
      pact: 'It took four days. On the first three nobody spoke. "Aye," said Elder Dagny, on the fourth, and your envoy cried a little.',
      kin: 'Elder Dagny has had your name cut into the lintel at Highdelve, under the others. The last one before yours is three hundred years old.',
      bow: 'Elder Dagny put her axe down on the table with the handle towards your envoy. Nobody in the hall would look at it.',
      truce: '"Aye," said Elder Dagny. "It\'s wet work." They have gone in, and shut the door behind them, and left your dead laid out in a row, with their boots on.',
      again: '"Aye. Again," said Elder Dagny. They have left the door open by the width of a hand this time.',
      call: '"You asked us right," said Elder Dagny. They came down the mountain that night, in step, and it was heard in Cinderfell before anybody could see them.',
    },
    no: {
      pact: 'Elder Dagny thought about it. She is still thinking. Your envoy left after nine days, and she said, "Good. I can\'t think with him breathing."',
      kin: '"We don\'t," said Elder Dagny. Your envoy asked what it was that they didn\'t. She said, "That."',
      bow: 'Elder Dagny showed your envoy the door. It is four feet thick. She wanted him to notice.',
      truce: '"You started digging," said Elder Dagny. "Finish."',
      call: 'Elder Dagny says that the mountain isn\'t in this one.',
    },
    war: 'Elder Dagny said, "Aye." Then all the way down the mountain your herald could hear them sharpening.',
  },
  fens: {
    yes: {
      gift: '"Nobody ever sends us anything," says Cutter Maud. "We generally fetch it." She has given your envoy back his watch, his buckles and one of his boots.',
      pact: '"Done, cousin," says Cutter Maud. "Your boats are safe as houses." She thought about it. "Safer than houses. Lock your houses."',
      kin: 'There was a party. Your envoy can\'t remember all of it. He came back with a tattoo of an eel, and the treaty is on the other arm.',
      bow: 'Cutter Maud says that it\'s a fair cop. The first payment has come, and the steward is fairly sure that he knows the spoons.',
      truce: '"Call it a draw," says Cutter Maud. "I\'ll keep what I\'ve got in the boat, and you can keep what I couldn\'t lift."',
      again: '"Same as last time, then," says Cutter Maud. "I never did give you your boots back, did I?"',
      call: '"Is there anything in it for us?" asked Cutter Maud. Your envoy said that there was a baggage train. She was gone before he had finished the word.',
    },
    no: {
      pact: '"I\'d only break it, love," says Cutter Maud, "and then we would both feel bad." It is the most honest answer that your envoy has had all year.',
      kin: 'Cutter Maud says that you\'re a lovely shape for a realm, but she\'s never been one for settling.',
      bow: 'They gave your envoy a boat to come home in. It had a hole in it. He says they were waving.',
      truce: '"But we\'re having such a nice time," says Cutter Maud.',
      call: 'Cutter Maud would love to, only the tide\'s wrong. Your envoy pointed out that it was a marsh. "There you are, then," she said.',
    },
    war: '"You needn\'t have gone to the trouble of writing," says Cutter Maud. "We\'d have come anyway."',
  },
};
// where each answer is heard
export const SCENE = { varkald: 'feast', merrow: 'harbour', dravane: 'drake', hollin: 'village', sarn: 'shrine', lanternford: 'council', stonekin: 'snow', fens: 'harbour' };
export const LABEL = {
  gift: 'Send a gift', pact: 'Propose a pact', alliance: 'Ask for an alliance', marriage: 'Offer a marriage', truce: 'Offer a truce', call: 'Call them to war', tribute: 'Demand tribute', submit: 'Demand that they kneel', war: 'Declare war',
};
export const HINT = {
  gift: 'It is always taken, and remembered.', pact: 'Trade, open roads, and their soldiers for hire.', alliance: 'They fight beside you when you call them.', marriage: 'It binds them for as long as it lasts.',
  truce: 'Eight seasons without war. Each keeps what it holds.', call: 'They send up to three companies, and harry your enemy.', tribute: 'Gold every season for two years. They will not love you for it.', submit: 'They keep their hall, and hold it from you.', war: 'There is no taking it back.',
};
export const TITLE = {
  yes: { gift: 'They have counted it', pact: 'Shaken on', alliance: 'Your wars are theirs', marriage: 'There will be a wedding', truce: 'They will stop', call: 'They are coming', tribute: 'They will pay', submit: 'They have knelt', war: 'It has been said' },
  no: { pact: 'Not this time', alliance: 'Not this time', marriage: 'A polite no', truce: 'They will not stop', call: 'They are not coming', tribute: 'They have said no', submit: 'They will not kneel' },
};
export const SAID = {
  gift: 'You sent {n} gold.', pact: 'You offered a pact.', alliance: 'You asked for an alliance.', truce: 'You offered a truce.', call: 'You called an ally to war.', tribute: 'You demanded tribute.', submit: 'You told them to kneel.', war: 'You declared war.',
  ruler: 'You offered your own hand.', liora: 'You offered Liora\'s hand. She had said that you might ask.',
};
