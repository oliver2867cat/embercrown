// How each power answers an envoy, in its own voice: what it decides, and why. At most 45 words a line. Tokens: {name}, {grace}, {house}, {n}.
//   yes / no by kind of offer (`again`: a second truce); war is what they say to a declaration
//   runa speaks for the Baron when he is dead or in your jail, verity for the Luminary when he is in your castle, as a prisoner or a guest
export const LINES = {
  varkald: {
    yes: {
      gift: 'Baron Ulric opened the chest in front of all his guests, and counted the money aloud. "Look at that," he said. "Somebody was brought up well." He is telling everybody that you sent double.',
      pact: '"I like you better than I like the long walk to your castle," says Baron Ulric. So your people trade now, and his soldiers stay at home. He spat into his hand before he shook on it. Your envoy is still washing.',
      alliance: 'Baron Ulric hit your envoy on the back so hard that he fell into the soup. "If anybody attacks you, write to me," he says. "And write the name of the place nice and large. Last time I rode to the wrong war."',
      marriage: 'Baron Ulric cried, and then he sang, and then your envoy had to sing too. The wedding is at midwinter. You have to bring your own chair. He has invited four hundred people, and he owns sixty chairs.',
      tribute: 'The Baron read your letter, walked round the table, and read it again. "I know a toll when I see one," he said. "I have just never had to pay one." The first cart of gold left the same night.',
      submit: 'Baron Ulric took off his fur hat, for the first time that anybody can remember. He is bald. "I keep my castle, and you give the orders," he said. "But I go on singing." Your envoy said that this was allowed.',
      truce: '"At last!" said the Baron. "I mean: very well, if you insist." For two years nobody attacks anybody. Your envoy had to stay for supper, and the Baron sang.',
      again: '"You again!" said the Baron, quite pleased. His clerk had kept the paper from the last truce, so they only had to change the date. For two years nobody attacks anybody.',
      call: '"A war!" said Baron Ulric. "Wonderful! Against whom?" He had both boots on before your envoy could tell him.',
    },
    no: {
      pact: '"But I live on the tolls from that road," says Baron Ulric. "If we are friends, I can\'t charge you." He was quite nice about it, and gave your envoy a pie for the way home.',
      alliance: '"I don\'t know you well enough to die for you," says Baron Ulric. "I hardly know you well enough to drink with you." Then he drank with your envoy until the morning. It is still no.',
      marriage: 'The Baron laughed until somebody had to hit him on the back. Then he saw that your envoy wasn\'t laughing. He said that he was very flattered, and that the answer is no.',
      tribute: '"You want money from me?" shouted Baron Ulric. "You can\'t do that to me. I do that to you!" Your envoy came home on a mule. The Baron has kept his horse, for the toll.',
      submit: '"Kneel?" said Baron Ulric. "With my knees?" When he had stopped laughing, he had your envoy thrown out. He has kept his horse, for the toll.',
      truce: '"Stop now? I\'m still enjoying myself," said the Baron. "Ask me again when I\'m tired of it." The war goes on.',
      call: '"I would love to," said the Baron, "but it\'s my knee." He showed your envoy the knee. There was nothing wrong with it.',
    },
    war: 'Your messenger had only read out three words when the Baron began to cheer. He has sent you a goose, for good luck, and a bill for the goose.',
  },
  runa: {
    yes: {
      gift: 'Runa Varkald locked your gold away without counting it. "Say thank you from me," she said. She didn\'t offer your envoy a chair. But she did say thank you.',
      pact: '"I have a road to look after, and no time to hate people," says Runa Varkald. "So yes. We trade, and we leave each other alone. Nobody has to enjoy it."',
      alliance: '"You will never be my friend," said Runa Varkald. "But we can have the same enemies." She signed. If somebody attacks you, you can call her.',
      marriage: '"My husband always said that one day your family and mine would sit at one table," said Runa Varkald. She has agreed to the wedding. There will be no singing.',
      tribute: 'Runa Varkald read your letter standing up, and signed it standing up. "I was proud once," she said. "It was expensive." The first cart of gold is on its way.',
      submit: 'Runa Varkald knelt, and got up again before anybody could help her. "I keep my castle, and you give the orders," she said. "Please give good ones."',
      truce: '"I am tired of writing to mothers," said Runa Varkald. "Yes. Let us both stop." For two years nobody attacks anybody.',
      again: '"We have done this before," said Runa Varkald. "I remember the table. Give me the pen." For two years nobody attacks anybody.',
      call: '"I gave you my word," said Runa Varkald. "So your war is my war. You don\'t have to thank me." Your envoy thanked her anyway. She was already on her horse.',
    },
    no: {
      pact: '"With the people who took my husband?" said Runa Varkald. "No." She didn\'t say it loudly. Your envoy would have felt better if she had.',
      alliance: '"You took my husband," said Runa Varkald, "and now you want my soldiers as well?" She waited, in case your envoy had an answer to that. He didn\'t.',
      marriage: '"No," said Runa Varkald. She waited for a moment, to see if anything else needed to be said. It didn\'t.',
      tribute: '"I have iron, soldiers and a good memory," said Runa Varkald. "If you want my money, come and ask me yourself."',
      submit: '"You already have one Varkald," said Runa Varkald. "You won\'t get another."',
      truce: '"I will stop when I am tired," said Runa Varkald. "I don\'t sleep. But I am not tired." The war goes on.',
      call: '"Fight your own war," said Runa Varkald, and went on counting sacks of iron.',
    },
    war: 'Runa Varkald read it twice, and folded it up. "Good," she said. "I didn\'t know how to begin."',
  },
  merrow: {
    yes: {
      gift: 'Lady Ysolde of the bank thanks you for your "deposit". She has a book with a page for everybody who has ever been kind to her. Yours is no longer the shortest page.',
      pact: '"How sensible," writes Lady Ysolde. "Nobody earns anything on an empty road." Three of her wagons arrived together with the letter. She must have loaded them before you asked.',
      alliance: 'Lady Ysolde has worked out what it would cost her if you lost a war. It was more than it would cost to help you. "So you may count on us," she writes.',
      marriage: 'Lady Ysolde asked to see your accounts first, and read them for two evenings. "I find that I should like to," she writes. Nobody at the bank has ever heard her say that about anything.',
      tribute: 'Lady Ysolde pays. She paid the whole sum, and a day early. The letter that came with it says, very politely, that she is keeping a copy of everything.',
      submit: 'Lady Ysolde signed without blinking. She keeps the bank, and you give the orders. "I have had worse customers," she said.',
      truce: 'Lady Ysolde has worked out what this war costs her every day. She read the number to your envoy, and then she signed. For two years nobody attacks anybody.',
      again: 'Lady Ysolde took the last truce out of a drawer, and wrote a new date on it. For two years nobody attacks anybody. She says that the drawer is getting full.',
      call: '"We promised it, and we always pay what we owe," writes Lady Ysolde. From today your enemy is hers too.',
    },
    no: {
      pact: 'Lady Ysolde says that it is a charming idea, and that she will think about it. She said so through a gap in the door. Then she closed the door.',
      alliance: '"If I help you, I may lose money. If I don\'t, I keep it," writes Lady Ysolde. "You see how difficult this is for me." She signs it "with deep regret".',
      marriage: '"We never marry customers," says Lady Ysolde. "It makes it so hard to send them a bill." She was very nice about it.',
      tribute: 'Lady Ysolde asked your envoy to say the sum again, slowly, so that her clerk could enjoy it too. Then she sent you a bill for the clerk\'s time.',
      submit: '"Nobody has ever asked a bank to kneel," said Lady Ysolde. She thought about it, and she laughed, which she hardly ever does. Then she said no.',
      truce: 'Lady Ysolde has looked at the numbers. So far this war has cost her less than she had expected. She will write to you if that changes.',
      call: 'Lady Ysolde has read your alliance again, and found a word on page nine. She has to help you "when convenient". It isn\'t convenient.',
    },
    war: 'Lady Ysolde thanked your messenger, and offered him tea. Then she asked him which of your farms were insured.',
  },
  dravane: {
    yes: {
      gift: 'Queen Seraphine took the bag in her hand, and said how much was in it. She was right to the coin. "Nobody else has given me anything this year," she said, and put it away herself.',
      pact: '"Everybody who wants something from me begins with how beautiful my dragon is," says Queen Seraphine. "You didn\'t. Good. Then we trade, and I leave you alone."',
      alliance: '"I have thought about it for as long as it took you to say it," Queen Seraphine told your envoy. "Yes. If somebody attacks you, write to me. I am usually early."',
      marriage: '"Yes," said Queen Seraphine, before your envoy had finished the sentence. He asked if there would be a celebration. "That was it," she said.',
      tribute: 'Queen Seraphine read your letter at the window for a long time, with her back to your envoy. "So this is how it feels," she said. She has always been the one who was paid.',
      submit: 'Queen Seraphine took off her crown to sign. "Tell them that it is heavier than it looks," she said. She keeps her castle, and you give the orders.',
      truce: '"I know the mother of every soldier that I have lost," said Queen Seraphine. For two years nobody attacks anybody. "After that we shall see who is stronger."',
      again: '"I have signed this before," said Queen Seraphine, "and with this pen." For two years nobody attacks anybody. "Next time, bring me a better reason."',
      call: '"Finally," said Queen Seraphine. She asked to see your map of the war, and corrected two mistakes in it.',
    },
    no: {
      pact: '"Why should I?" asked Queen Seraphine. Your envoy had written down eleven good reasons. She listened to all eleven. "No," she said.',
      alliance: '"My soldiers have mothers," said Queen Seraphine. "What do I tell them? That their sons died for somebody I hardly know?" The answer is no.',
      marriage: '"Do you know how many people have asked me for a wedding?" said Queen Seraphine. "Twenty-six. They all got the same letter." Your envoy has brought yours.',
      tribute: 'Queen Seraphine didn\'t say a word. She took your envoy to the window, and let him count the soldiers in her yard. It took him an hour. Then he went home.',
      submit: '"I was ten when they crowned me," said Queen Seraphine. "I haven\'t knelt to anybody since." She had your envoy shown out by the small door. He had to bend down to get through it.',
      truce: '"Only the side that is losing asks for a truce," said Queen Seraphine. "Thank you for telling me." The war goes on.',
      call: 'Queen Seraphine has read why you are at war. "That isn\'t worth one of my soldiers," she said.',
    },
    war: 'Queen Seraphine gave your messenger the letter back. She had corrected the date. "I can be there earlier than that," she said.',
  },
  hollin: {
    yes: {
      gift: 'Thane Rowan kept half of it, and gave the other half to the first village he came to. He has sent you a smoked trout. In the forest that counts as a long letter.',
      pact: '"You have kept your word so far," said Thane Rowan. "I\'ve been watching." Then he cut a line into his door post. There is one line for everybody he trusts. Now there are four.',
      alliance: 'Thane Rowan walked with your envoy to the oldest tree in the forest, and stood there for an hour. "If you are in trouble, we\'ll come," he said at last. He said nothing else all day.',
      marriage: '"Family, then," said Thane Rowan. "That\'s harder than being friends. I hope somebody has told you." He has planted a tree for the wedding. In sixty years it will be a nice one.',
      tribute: 'Thane Rowan put his bow down on the table. "I don\'t say that you\'re right," he said. "I say that there are children here." They will pay.',
      submit: 'Thane Rowan took the string off his bow, and gave it to your envoy. Without the string it\'s only a stick. "We\'ll do what you say," he said. "Don\'t say anything stupid."',
      truce: '"There are enough graves under my trees," said Thane Rowan. For two years nobody attacks anybody. By the evening his archers had all gone home. At least, your soldiers couldn\'t see any.',
      again: '"Twice," said Thane Rowan, and held up two fingers, in case you had lost count. For two years nobody attacks anybody.',
      call: '"You asked," said Thane Rowan. "So it\'s our war too." He already had his boots on. In the forest they hear everything early.',
    },
    no: {
      pact: '"Come back when you have kept a promise that was hard to keep," said Thane Rowan. He gave your envoy a lantern, so that he could find his way out of the forest.',
      alliance: 'Thane Rowan thought about it all through supper. "No," he said, when the cheese came. "I don\'t know you yet. I only know what you say about yourself."',
      marriage: '"You can\'t plant a tree and sit under it on the same day," said Thane Rowan. Your envoy asked what that meant. It meant no.',
      tribute: 'Nobody gave your envoy an answer. When he came back to his horse, there was an arrow stuck in the saddle. He thinks that this was the answer.',
      submit: '"We don\'t kneel," said Thane Rowan. "The ground is wet." It was the kindest way he knew to say no.',
      truce: '"My people are angry," said Thane Rowan. "Ask us again when we are only sad." The war goes on.',
      call: 'Thane Rowan says that this isn\'t the kind of war that he promised to help you with. He is sorry. Your envoy says that he did look sorry.',
    },
    war: 'Thane Rowan nodded, and thanked your messenger for coming so far. Then he walked through the hall and put out the lamps, one after another. In the forest that means war.',
  },
  sarn: {
    yes: {
      gift: 'The Luminary has bought blankets for the poor with your gold. Your name is sewn into every one of them, in large letters. You hadn\'t asked for that.',
      pact: '"Of course," said the Luminary, before your envoy had finished. "How could I say no to a neighbour?" He would also like to mend the roofs of your shrines. It didn\'t sound like a question.',
      alliance: 'The Luminary kissed your envoy on both cheeks. "Now you will never be alone again," he said. If somebody attacks you, his soldiers will help you. Your envoy rode home rather fast.',
      marriage: 'The Luminary is so happy that he wants to hold the service himself. He has already chosen the hymns. There are thirty-four of them.',
      tribute: 'The Luminary says that he isn\'t angry with you. He will pay. The gold comes in the collecting boxes of his churches. He has left the labels on. They say: "For the hungry."',
      submit: 'The Luminary knelt down in front of your envoy, slowly, because of his knees. "I have knelt all my life," he said. "One gets used to it." He stays in Sarn, and you give the orders.',
      truce: 'The Luminary has all the bells rung, because there is peace. For two years nobody attacks anybody. He never wanted this war, he says, and he will pray for whoever did.',
      again: 'The Luminary has all the bells rung again. For two years nobody attacks anybody. The bell ringers know the tune by now, he says. He says it very kindly.',
      call: '"Then it is our war too," said the Luminary. His soldiers march with a candle in one hand, and they sing. Nobody has ever been able to stop them singing.',
    },
    no: {
      pact: 'The Luminary held your envoy\'s hand for a long time. He is so very sorry, he says, but you aren\'t ready yet. He has sent you a book, and marked the pages that are about you.',
      alliance: '"I would so like to say yes," said the Luminary. "But people tell me things about you." He didn\'t want to say which people, or which things.',
      marriage: '"I would so like to," said the Luminary, and looked at his candles for a while. "Ask me again when people speak better of you." He said it so kindly that your envoy thanked him.',
      tribute: 'The Luminary wasn\'t angry. He asked everybody in the church to pray for you, loudly, and by name. Your envoy had to stay until all six hundred had finished.',
      submit: '"I kneel every morning," said the Luminary. "But not to you." He smiled when he said it. Your envoy has dreamed about that smile twice.',
      truce: 'The Luminary says that he can\'t make peace with somebody who is in the wrong. The war goes on. He has sent soup for your wounded. It is good soup.',
      call: 'The Luminary has looked for your war in the holy books, and he can\'t find it. So he can\'t help you with it, he says.',
    },
    war: 'The Luminary blessed your messenger, and gave him dry socks for the way home. Then he had the great bell rung for three days, to call his soldiers.',
  },
  verity: {
    yes: {
      gift: 'Sister Verity has bought blankets with your gold, and sent you a list of everybody who got one. At the bottom, in smaller letters, she asks if the Luminary still has his cough.',
      pact: '"He always said that you would be a good neighbour one day," said Sister Verity. She signed on the line where the Luminary used to sign. Then she looked at it for a while.',
      alliance: '"He would want us to help you," said Sister Verity. "I\'m not sure that I do. But he would." If somebody attacks you, you can call her.',
      marriage: 'Sister Verity read your letter aloud in the kitchen, and nobody knew where to look. Then the old cook said that the Luminary would have cried with joy. "He would," said Sister Verity. "So yes."',
      tribute: 'Sister Verity paid you out of the collecting boxes, in small coins, on the steps of the church, where everybody could see it. She asks you to count them. She has.',
      submit: 'Sister Verity knelt, and got up again with flour on her knees. "You give the orders, and nobody here goes hungry," she said. "That\'s all I want."',
      truce: '"We only ever wanted him back," said Sister Verity. "But I can stop." For two years nobody attacks anybody. She went straight from the table to the wounded.',
      again: '"Again, then," said Sister Verity. She had kept the paper from the last time, and there was still room on it. For two years nobody attacks anybody.',
      call: '"Then it\'s our war too," said Sister Verity. She has never done this before. She went to look for a helmet, and came back with one that was much too big for her.',
    },
    no: {
      pact: 'Sister Verity let your envoy finish. Then she asked if the Luminary\'s room in your castle has a window. Your envoy didn\'t know. She didn\'t sign.',
      alliance: '"You have our Luminary in your castle," said Sister Verity, "and now you want our soldiers as well?" She gave your envoy some bread for the way home. The answer is no.',
      marriage: '"I can\'t say yes to that," said Sister Verity. "Only he could. You know where he is. Ask him yourself."',
      tribute: 'Sister Verity showed your envoy the queue of hungry people at the gate, from one end to the other. It took the whole morning. "Which of them shall I tell?" she asked.',
      submit: '"I can\'t kneel to you," said Sister Verity. "I have a hall full of sick people. Somebody here has to stay on their feet."',
      truce: '"Send him home," said Sister Verity, "and I\'ll sign it before he has his shoes off." Until then the war goes on.',
      call: 'Sister Verity says that she has to ask the Luminary first. She has written the question down for him. He is in your castle, so your envoy has brought it back with him.',
    },
    war: 'Sister Verity gave your messenger dry socks, because the Luminary would have done it. Then she went and rang the great bell herself. It is heavier than she had thought.',
  },
  lanternford: {
    yes: {
      gift: 'The town voted on what to do with your gold. Now it is a small bridge. There is a sign on it with your name. They have even spelled it right.',
      pact: 'Nine voted for you, and two against. "Those two are against everything," says Speaker Tarn. From tonight the lamps on your side of the road will be lit too.',
      alliance: 'It was so close that Speaker Tarn had to count twice. "We will help you in a war," she says. "But then you have to sit through the meeting about it."',
      marriage: 'The town voted yes. Then it voted on who gets to marry into your family, and that took until midnight. Eleven people had volunteered, and ten of them cried.',
      tribute: 'Half of the town wanted to say no. The other half had seen your army. "We will pay," says Speaker Tarn. She encloses a receipt, and asks you to sign it.',
      submit: '"You give the orders now," said Speaker Tarn. "But we would like to go on voting. You don\'t have to listen." Your envoy said that it would be all right.',
      truce: 'The town voted against the war, nine to two. For two years nobody attacks anybody. Speaker Tarn would like her stretchers back when you have finished with them.',
      again: 'The town voted against the war for the second time. For two years nobody attacks anybody. Speaker Tarn has had the next vote printed in the calendar.',
      call: 'Speaker Tarn read out your letter, and nobody spoke. Then the bakers stood up and said that they would fight. After that none of the others dared to stay in their seats.',
    },
    no: {
      pact: 'They voted twice, because Speaker Tarn couldn\'t believe it the first time. It is no. "But it was a friendly no," she says.',
      alliance: 'The town doesn\'t want to fight in other people\'s wars. Speaker Tarn had put up both hands for you, and was told that this isn\'t allowed.',
      marriage: '"A town can\'t marry anybody," says Speaker Tarn. "We would have to vote on who does it, and then every year on whether they are happy." The answer is no.',
      tribute: 'The town voted eleven to nothing against paying you. That has never happened before. "You have really brought us together," says Speaker Tarn.',
      submit: 'People laughed when Speaker Tarn read out your letter. Then they saw that you meant it. "We don\'t kneel here," she says. "We can hardly get people to sit down."',
      truce: 'The people who wanted peace left the meeting, because of a quarrel about the chairs. So the others won the vote, and the war goes on. Speaker Tarn is ashamed. Please ask again soon, she says.',
      call: 'The town voted about your war. Only six people had read what it is about, and all six were against it. They won\'t help you.',
    },
    war: 'Speaker Tarn asked to have it in writing. It was in writing. She asked for two more copies. While your messenger was still copying, they shut the gates.',
  },
  stonekin: {
    yes: {
      gift: 'The Stonekin weighed your gold, and carved the number into the wall. "That will still be there when we are both dead," says Elder Dagny. She means it nicely.',
      pact: 'It took four days. For the first three nobody said a word. On the fourth Elder Dagny said: "Yes." Your envoy cried a little.',
      alliance: 'Elder Dagny has had your name carved over the door of their mountain, under the names of all their other friends. The last one before you is three hundred years old.',
      marriage: '"Your people are too loud, and mine are too slow," said Elder Dagny. Then she asked what one wears to one of your weddings. That was the yes.',
      tribute: 'Elder Dagny put the first sack of gold on the table herself. Nobody in the hall would look at your envoy. They will pay, and they will remember every coin.',
      submit: 'Elder Dagny put her axe on the table, with the handle towards your envoy. That means that it is yours now. They stay in their mountain, and you give the orders.',
      truce: '"Good," said Elder Dagny. "War makes dust." For two years nobody attacks anybody. They have gone back into their mountain, and shut the door.',
      again: '"Good. Again," said Elder Dagny. For two years nobody attacks anybody. This time they have left the door open, about as wide as a hand.',
      call: '"You asked politely," said Elder Dagny. "Not many people do." They have taken the big axes down from the wall.',
    },
    no: {
      pact: 'Elder Dagny thought about it for nine days. Then your envoy gave up and left. "Good," she said. "I can\'t think when he breathes like that." For now it is a no.',
      alliance: '"We had a friend once," said Elder Dagny. "Three hundred years ago. We are still tired from it." The answer is no.',
      marriage: '"We don\'t do that," said Elder Dagny. Your envoy asked what it was that they didn\'t do. "Talk about it," she said.',
      tribute: 'Elder Dagny showed your envoy the front door of the mountain. It is made of stone, and four feet thick. She let him knock on it. Then she sent him home.',
      submit: '"We don\'t kneel," said Elder Dagny. "We dig." She gave your envoy a shovel, and waited to see if he would laugh. He didn\'t dare.',
      truce: '"It takes us three years to get angry," said Elder Dagny. "You can\'t ask us to stop in a day." The war goes on.',
      call: '"Nobody in the mountain wants this war," said Elder Dagny. "I have asked them all. It took a while." They won\'t help you.',
    },
    war: '"All right," said Elder Dagny. All the way down the mountain your messenger could hear them sharpening their axes.',
  },
  fens: {
    yes: {
      gift: '"Nobody ever sends us presents," says Cutter Maud. "We usually have to come and get them." She has given your envoy back his ring, his belt, and one of his boots.',
      pact: '"Done, cousin," says Cutter Maud. "From now on your boats are as safe as your houses." She thought about that. "No. Safer. Lock your houses."',
      alliance: '"So if somebody robs you, we rob them," says Cutter Maud. "And we can keep what we find?" Your envoy said yes. He isn\'t sure that he was allowed to.',
      marriage: 'There was a party. Your envoy can\'t remember all of it. He came home with an eel tattooed on one arm, and the marriage contract on the other.',
      tribute: '"All right, you win," says Cutter Maud. The first chest of gold has arrived. Your steward is quite sure that he knows the chest. It was stolen from you last year.',
      submit: '"I have never worked for anybody," says Cutter Maud. "Is there a hat?" From now on you give the orders. Your envoy gave her his hat.',
      truce: '"Let\'s call it a draw," says Cutter Maud. "I keep what is in the boat, and you keep what I couldn\'t lift." For two years nobody attacks anybody.',
      again: '"Same as last time, then," says Cutter Maud. For two years nobody attacks anybody. "I never did give you your boots back, did I?" She didn\'t offer to.',
      call: '"What do we get out of it?" asked Cutter Maud. Your envoy said that the enemy has a great many wagons. She was gone before he had finished the word.',
    },
    no: {
      pact: '"I\'d only break it, love," says Cutter Maud, "and then we would both feel bad." Your envoy says that it was the most honest answer he has had all year.',
      alliance: '"Fight for you? We don\'t even fight for ourselves," says Cutter Maud. "We run away. That\'s why there are still so many of us."',
      marriage: '"I\'ve been married," says Cutter Maud. "He sank." She doesn\'t want to hear any more about weddings.',
      tribute: 'They gave your envoy a boat to go home in. It had a hole in it. He says that they all stood on the bank and waved.',
      submit: '"Kneel? In a marsh?" says Cutter Maud. "You would never see us again." They laughed for so long that your envoy went home by himself.',
      truce: '"But we\'re having such a nice time," says Cutter Maud. The war goes on.',
      call: 'Cutter Maud would love to help, but it\'s her back. She said that while she was carrying off your envoy\'s saddle.',
    },
    war: '"You didn\'t have to write," says Cutter Maud. "We would have come anyway."',
  },
};
// After the bank has closed its doors (flag bank_broke) Lady Ysolde is the same woman, without a bank.
LINES.ysolde = {
  yes: Object.assign({}, LINES.merrow.yes, {
    gift: 'Lady Ysolde took your gold out to the people who lost their savings in her bank. It was enough for eleven of them. She has sent you their names.',
    pact: '"I have no bank any more, but I still have ships," writes Lady Ysolde. "So yes. Let us trade." She has signed it in pencil, to save the ink.',
    marriage: 'Lady Ysolde asked to see your accounts first, and read them for two evenings. "I find that I should like to," she writes. She hasn\'t said that about anything since the bank closed.',
    submit: '"Everybody who used to be afraid of me has lost his money with me," said Lady Ysolde. Then she signed. She keeps her castle, and you give the orders.',
    call: '"My word is the last thing I own that is still worth something," writes Lady Ysolde. From today your enemy is hers too.',
  }),
  no: Object.assign({}, LINES.merrow.no, {
    marriage: '"You told the whole market that I was ruined," said Lady Ysolde. "That isn\'t how one begins a courtship." She was very nice about it. The answer is no.',
    tribute: '"From what?" asked Lady Ysolde. She took your envoy down to the vault, and let him look. He could hear his own steps in there. She won\'t pay.',
    submit: '"I have lost a bank," said Lady Ysolde. "I should like to keep my knees." So the answer is no.',
  }),
  war: LINES.merrow.war,
};
// What they say to the second present and the third, and after that by turns; and when a pact is signed again.
export const MORE = {
  varkald: {
    gift: ['Baron Ulric has had a shelf put up for your presents. "There is room for one more," he told your envoy, and showed him where. He has sent you a cheese. It is a very large cheese.',
      '"What do they want from me?" asked Baron Ulric, and looked into the chest as if something might jump out. Nothing, said your envoy. The Baron doesn\'t believe it. But he has kept the gold.'],
    pact: ['Baron Ulric has never kept a pact to the very end before, and he is proud of it. "Three more years," he said. He pressed his seal into the wax so hard that the table cracked.'],
  },
  runa: {
    gift: ['This time Runa Varkald offered your envoy a chair. She didn\'t say anything about it, and neither did he. The gold will go to the widows, she said.',
      'Runa Varkald has written down what she bought with your last present: eleven roofs, and a cow. She gave your envoy the list. "So that you know," she said.'],
    pact: ['"It has worked," said Runa Varkald. She sounded surprised. "So we go on." She signed first this time.'],
  },
  merrow: {
    gift: ['Your page in Lady Ysolde\'s book is quite a long one by now. She reads it aloud to other customers, she writes, to encourage them.',
      'Your envoy called it a present. Lady Ysolde has thought about that word for some time, she writes. She has decided that she likes it.'],
    pact: ['"With pleasure," writes Lady Ysolde. She had had the new contract copied out already. Only the date was missing, and she had left a space for it.'],
  },
  ysolde: {
    gift: ['Another forty people have got their savings back, writes Lady Ysolde. She is going through the list in order. Her own name is at the very end of it.',
      'With your gold the list is a page shorter now, writes Lady Ysolde. She has sold the last of the bank\'s chairs as well. She signs the letter standing up.'],
    pact: ['"You are the only one who still asks me," writes Lady Ysolde. She has signed it, in ink this time.'],
  },
  dravane: {
    gift: ['Queen Seraphine weighed the bag in her hand again. "You are two coins short," she said. She was right. Your envoy had bought himself lunch on the way. She let him keep the two coins.',
      'Queen Seraphine keeps a list of what you have sent her. Next to it there is a second list, for what she has sent you. It is empty. "It bothers me," she told your envoy.'],
    pact: ['"You kept the last one," said Queen Seraphine. "I checked." She signed the new one without reading it. Her generals had never seen her do that.'],
  },
  hollin: {
    gift: ['Thane Rowan gave it to the next village along the path. He goes round the whole forest like that, and there are forty-one villages. Your envoy has brought home another trout.',
      'Your envoy came through the forest without seeing a single archer, and was proud of it. They had seen him. When he knocked, Thane Rowan had already put a second cup on the table.'],
    pact: ['Thane Rowan showed your envoy his door post. The line that he had cut for you is still there. He took out his knife, and made it a little deeper.'],
  },
  sarn: {
    gift: ['This time the Luminary has bought candles, four hundred of them. They burned for you all night, he writes. He doesn\'t say what he thinks you need them for.',
      '"So generous," said the Luminary, and held your envoy\'s hand in both of his. "One might almost think that something was troubling them." Nothing was, said your envoy. The Luminary is praying for you anyway.'],
    pact: ['The Luminary signed it with tears in his eyes. He cries easily. Then he asked how the roofs of your shrines were, and if he could send somebody to look at them.'],
  },
  verity: {
    gift: ['Sister Verity has bought beans with it, and flour, and one new pot. The old one had a hole in it. Two hundred and six people say thank you, she writes. She has counted them.',
      '"The Luminary would say that the holy fire makes you so generous," writes Sister Verity. "I think that it\'s your conscience." She thanks you either way.'],
    pact: ['Sister Verity signed it at the kitchen table. The last time she had written the Luminary\'s name on the line. This time she wrote her own.'],
  },
  lanternford: {
    gift: ['The town voted on it for a whole evening. They have built a second bridge, right beside the first one. It doesn\'t lead anywhere yet, says Speaker Tarn. That will be the next vote.',
      'This time they couldn\'t agree on what to buy. So every house in town got threepence, and had to sign for it. Speaker Tarn has sent you all six hundred receipts.'],
    pact: ['This time they all voted for you. "The two who are against everything were in bed with a cold," says Speaker Tarn. She admits that she hurried a little.'],
  },
  stonekin: {
    gift: ['The number on the wall has been changed. It took them nine days, says Elder Dagny. First they had to agree on who would hold the chisel.',
      'Elder Dagny put your gold beside the gold from the last time, and looked at both for a while. "Yours is getting better," she said. Your envoy thinks that it was a joke.'],
    pact: ['This time it only took two days. "We know you now," said Elder Dagny. For the Stonekin two days are hardly any time at all.'],
  },
  fens: {
    gift: ['"Another one!" says Cutter Maud. "Now I\'ll have to steal something for you, love." Your envoy begged her not to. A week later a very good clock arrived. You have no idea whose it is.',
      'Cutter Maud had put out a chair for your envoy, and a lamp, so that he could find it in the fog. Nobody stole anything from him. He says that he felt a little left out.'],
    pact: ['"Is it three years already?" says Cutter Maud. "And nobody broke it? Somebody should have told us." She has signed again. She did it with your envoy\'s own pen, and then she kept the pen.'],
  },
};
// From the fourth present on, and the third pact: nobody has anything new to say about it, and nobody says the old thing again.
export const STILL_YES = {
  gift: ['{leader} counted the {n} gold, wrote a receipt for it, and asked your envoy how his children were. They know each other quite well by now.',
    'Your envoy handed over the {n} gold, and {leader} said thank you. There was nothing new to talk about, he says. He thinks that this is a good sign.',
    '{leader} took the {n} gold, and sent you warm greetings. Your envoy was home again before anybody had missed him.'],
  pact: ['{leader} signed it again without reading it. For three more years you will trade, and use each other\'s roads.',
    'The new pact is the old one with another date on it. {leader} signed it, and asked your envoy to stay for supper.'],
};
// When the same offer is turned down once more. Nobody gives his first answer twice.
export const STILL_NO = {
  any: ['{leader} let your envoy finish, and then gave him the same answer as the last time, word for word. It is still no.',
    'Your envoy had learned a new speech by heart for {leader}. He got as far as the second sentence. The answer is still no.'],
  truce: ['"You have asked me that already," said {leader}. "Nothing has changed since then." The war goes on.',
    'This time your envoy had to wait in a tent for three days. Then {leader} sent somebody out to him with a piece of paper. There was one word on it: no. The war goes on.'],
};
// Who it is that answers, the first time that you write to them.
// a new pact with whoever broke the last one: all of them answer alike
export const FAITHLESS = '{leader} read the whole pact aloud, and then one line of it again: the one about keeping it. You had broken the last one. Your envoy looked at the floor. In the end {leader} signed.';
export const INTRO = {
  runa: 'Runa Varkald, the Baron\'s wife, leads the house now.', merrow: 'Lady Ysolde leads the house, and owns the bank.', ysolde: 'Lady Ysolde still leads the house. She used to own a bank.', dravane: 'Queen Seraphine rules there.',
  hollin: 'Thane Rowan is the lord of the forest people.', sarn: 'The Luminary, their holy man, rules the city.', verity: 'Their holy man, the Luminary, is in your castle. Until he comes home, Sister Verity leads the city.',
  lanternford: 'It is a free town without a lord. Speaker Tarn leads its meetings.', stonekin: 'They are miners and live inside a mountain. Elder Dagny leads them.', fens: 'They are smugglers and live in the marshes. Cutter Maud leads them.', varkald: 'Baron Ulric leads the house.',
};
// where each answer is heard
export const SCENE = { varkald: 'feast', merrow: 'harbour', dravane: 'drake', hollin: 'forest', sarn: 'shrine', lanternford: 'council', stonekin: 'mine', fens: 'marsh' };
export const LABEL = {
  gift: 'Send a gift', pact: 'Propose a pact', alliance: 'Ask for an alliance', marriage: 'Offer a marriage', truce: 'Offer a truce', call: 'Call them to war', tribute: 'Demand tribute', submit: 'Demand that they kneel', war: 'Declare war',
};
export const HINT = {
  gift: 'They always take it, and they like you better for it.', pact: 'You trade, use each other\'s roads, and can hire their soldiers.', alliance: 'When you are at war, you can call them to help.', marriage: 'They will never be the ones to start a war with you.',
  truce: 'Two years without war. Everybody keeps what they hold.', call: 'They attack your enemy, and may send you up to three companies.', tribute: 'They pay you gold every season for two years, and hate it.', submit: 'They keep their castle, and from then on they serve you.', war: 'You can\'t take it back.',
};
export const TITLE = {
  yes: { gift: 'They take your gift', pact: 'You have a pact', alliance: 'You have an ally', marriage: 'There will be a wedding', truce: 'They agree to a truce', call: 'They join your war', tribute: 'They will pay you', submit: 'They kneel to you', war: 'You have declared war' },
  no: { pact: 'They don\'t want a pact', alliance: 'They don\'t want to be allies', marriage: 'They don\'t want a wedding', truce: 'They want to go on fighting', call: 'They won\'t join your war', tribute: 'They won\'t pay', submit: 'They won\'t kneel' },
};
export const SAID = {
  gift: 'You sent {h} {n} gold.', pact: 'You offered {h} a pact.', alliance: 'You asked {h} for an alliance.', truce: 'You offered {h} a truce.', call: 'You called {h} to war.', tribute: 'You demanded tribute from {h}.', submit: 'You told {h} to kneel.', war: 'You declared war on {h}.',
  ruler: 'You offered {h} a wedding. You would marry one of them yourself.', liora: 'You offered {h} a wedding. Your sister Liora would marry one of them, and had agreed to it.',
};
