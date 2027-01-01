// The north thread: the people who walk, the cook who feeds one, the village at supper, and what everybody does once they know.
// Finished cards, like spine.js. Spoilers throughout. See docs/spec/story.md, sections 2, 3, 5 and 6.
import { on, say, applyEffect } from '../core.js';
import { decision, wall } from '../events.js';
import { home, bond, chose, seen, winter, revealed, realmKnows, skelby, deed, flag, rel, status, who, lampLit, shutIn } from '../data/storylib.js';

// a ruler people have learned to be careful of
const hard = S => S.dread >= 35 || !!flag(S, 'hanged_at_ford') || !!flag(S, 'walkers_shot') || !!flag(S, 'ulric_dead') || chose(S, 'feast_lost') === 'hang';

// ---------------------------------------------------------------------------------- the man in the stable
decision({
  id: 'grey_cloak', kind: 'story', outside: true, title: 'The man from the dead north', scene: 'snow', speaker: 'ashwalker', order: 20,
  trigger: S => S.t >= 3 && S.t <= 8,
  text: `An old man has walked out of the Grey, the dead mist in the north. Nobody has come down that road alive since the kingdom of Eskarne froze to death, twenty years ago. Your guards say that nothing good ever came out of that mist.\nThey took him, half frozen, to your magic fire. He stopped at the door and wouldn't go near it. "Let me sleep in the stable, please," he says. "The horses make their own heat."`,
  options: [
    { id: 'stable', label: 'Let him sleep in the stable', hint: "He will eat your bread, and nobody knows who he is.",
      effects: [{ grain: -5 }, { commons: 3 }], hidden: [{ flag: 'ashwalker_kept' }],
      outcome: `By morning he has cleaned out three stalls and thanked the horses. The groom heard him counting under his breath as he worked, like a man who is adding up a long bill. He had got into the thousands. The servants like him. They call him the hermit.`,
      council: { marshal: ["He'll work for his bread. Old men who ask for a stable usually do.", "He'll be gone by morning, and so will one of your horses.", "{marshal} expected a thief. All that this man wanted was a place to sleep, far away from the fire."] } },
    { id: 'ask', label: 'Ask what he saw up there', hint: "He can stay. But you want to know what is in that mist.",
      effects: [{ honor: 2,
      why: "You listened to an old man whom your guards wanted to throw out." }], hidden: [{ flag: 'ashwalker_kept' }, { flag: 'asked_north' }],
      outcome: `"The same as last year," he says. "Only a little nearer." All the time he is looking past you at the magic fire, the way people look at a big dog that has bitten them before. Then he asks again if he may have the stable. You let him.`,
      council: { whisperer: ["He'll tell you a little, and keep back the part that matters.", "He's old and hungry. For a bowl of soup he'll tell you everything.", "He wasn't waiting for soup. Whatever he knows, he is afraid that nobody will believe it."] } },
    { id: 'road', label: 'Send him away', hint: "Your guards would be glad. It's freezing out there.",
      effects: [{ unrest: -3, p: 'seat',
      why: "People were afraid of somebody who had come out of that mist." }, { honor: -3,
      why: "You sent an old man back out into the frost." }], hidden: [{ flag: 'ashwalker_sent' }],
      outcome: `He makes a deep bow, the way people did in your grandfather's time, and goes. Next morning you hear what he did on the way out. Your gravedigger had given up on a grave, because the ground was like iron. The old man had stopped and dug it for him.`,
      council: { marshal: ["He'll go quietly. I don't think anybody will be proud of it.", "He'll be back with twenty others. Beggars always tell their friends.", "He has no friends to tell. Nobody else has come down that road in twenty years."] } },
  ], speakerName: 'An old man in a grey cloak',
});
decision({
  id: 'ashwalker_errand', kind: 'story', outside: true, title: 'Two days north with the hermit', scene: 'snow', speaker: 'ashwalker', order: 30, act: [2, 3],
  trigger: S => S.t >= 13 && !revealed(S),
  text: S => (flag(S, 'ashwalker_sent') ? `The old man who walked out of the Grey, the dead mist in the north, has come back. You sent him away once. ` : `The hermit, the old man who walked out of the Grey, has come to your door. `) +
    `He wants to show you something, in a valley two days' ride north. He won't say what it is. Your lords are expecting you at a council this week.\n"It isn't pleasant, {grace}," he says. "I have put off asking you. ` +
    (hard(S) ? `People say that you're hard. I was hoping that it's true."` : `I wouldn't ask, if you were a worse {ruler}."`),
  options: [
    { id: 'go', label: 'Ride north with him', hint: "Four days away from home. Your lords will have to wait.",
      effects: [{ lords: -3,
      why: "They came for a council, and you had gone off with a beggar." }], hidden: [{ flag: 'went_north' }, { later: 'quiet_village', in: 0 }],
      outcome: `You take two guards and a parcel of food from Cook. On the second morning there isn't a single bird to be heard. You only notice it because one of your guards starts to whistle, to fill the silence, and then stops.`,
      council: { chancellor: ["The lords will be offended. A beggar gets four days, and they get none.", "The lords will hardly notice. Four days are nothing.", "They had ridden a long way to see you, and they found an empty chair."] } },
    { id: 'here', label: 'Tell him to say it here', hint: "You are busy, and he could simply tell you.",
      effects: [], hidden: [{ later: 'ashwalker_errand_2', in: 2 }],
      outcome: `"I could," he says. "You wouldn't believe me. I didn't believe it either, and the man who told me was a friend." He goes back the way he came. He will ask you again.`,
      council: { whisperer: ["He won't tell you here. He'll go away, and he'll come back.", "He'll tell you at once. Old men can't keep a secret.", "It isn't a secret that he wants to keep. He knows that nobody believes it who hasn't seen it."] } },
    { id: 'no', label: 'Tell him: not this year', hint: "Your lords get their council. He has to go alone.",
      effects: [{ lords: 3 }], hidden: [{ later: 'ashwalker_errand_2', in: 4 }],
      outcome: `"No," he agrees. "It's a bad year for it. Next year will be a bad year too." He asks for a spade from your yard. "Somebody has to dig," he says, and walks back north by himself. Your lords get their council.`,
      council: { chancellor: ["The lords will be pleased. I don't think the old man will give up.", "The lords will be pleased, and that's the last we'll see of him.", "He has only borrowed that spade. He means to bring it back."] } },
  ], speakerName: 'The hermit from the north',
});
decision({
  id: 'ashwalker_errand_2', kind: 'chain', outside: true, title: "He has brought a child's shoe", scene: 'hall', speaker: 'ashwalker', cause: false,
  when: S => !revealed(S),
  text: `The hermit, the old man who walked out of the Grey, still wants you to ride north with him. You said no to him before. Now he is back in your hall, muddy to the knees, with a spade over his shoulder.\nHe puts something on your table. It's a child's shoe. "I found it in a village two days from here," he says. "I'm sorry, {grace}. I couldn't find the other one." He won't say what happened there.`,
  options: [
    { id: 'go', label: 'Ride north with him', hint: "Four days away. Your lords are waiting in the next room.",
      effects: [{ lords: -3, why: "You walked out on them, with a beggar." }], hidden: [{ flag: 'went_north' }, { later: 'quiet_village', in: 0 }],
      outcome: `"Thank you," he says. You have the feeling that he had already forgiven you for saying no. He walks, and for the first mile you ride beside him. Then it feels wrong to sit up there, and you get down and walk too.`,
      council: { chancellor: ["The lords won't like it. They've been waiting since morning.", "The lords will understand. They have children too.", "Nobody told them about the shoe. They only saw you leave with a beggar."] } },
    { id: 'no', label: 'Send him away again', hint: "You will never know whose shoe it was.",
      effects: [{ lords: 3,
      why: "You stayed, and dealt with their business." }], hidden: [{ flag: 'refused_north' }],
      outcome: `He nods, as if other rulers had given him the same answer in other halls. He puts the spade back on his shoulder and goes. He leaves the shoe. It stands on your table for a week, because nobody wants to be the one who moves it.`,
      council: { whisperer: ["He won't ask a third time. But a man like that doesn't keep quiet for ever.", "By tomorrow nobody will think about that shoe any more.", "It had belonged to a child. Whoever walked through that hall had to look at it."] } },
  ], speakerName: 'The hermit from the north',
});

// ---------------------------------------------------------------------------------- the first ones
decision({
  id: 'fog_walkers', kind: 'story', outside: true, title: 'Eleven barefoot people at the gate', scene: 'snow', speaker: 'marshal', order: 30,
  trigger: S => S.t >= 6 && S.t <= 9,
  text: `Eleven people have walked up to Lastlight, your fort in the north, barefoot in the frost. They came from your own side, and they want to go on into the Grey, where nobody can live. They are standing with their faces pressed against the gate.\n"They don't speak, and they don't seem to feel the cold," says {marshal}, your marshal. "One wears the silver fir tree of Eskarne on his belt. My men are scared, {grace}. They want an order."`,
  options: [
    { id: 'loose', label: 'Shoot them', hint: "They aren't armed. Your men are afraid of them.",
      effects: [{ dread: 4,
      why: "People hear that you had eleven barefoot strangers shot." }, { commons: -4,
      why: "They had no weapons, and they had done nothing." }], hidden: [{ flag: 'walkers_shot' }, { later: 'by_his_ears', in: 4 }],
      outcome: `It takes a long time. The eleven don't run, and they don't scream, and they don't seem to mind. In the morning your men bury them. They have covered all the faces with cloth first, and nobody will tell you why.`,
      council: { marshal: ["They'll do it, {grace}. They won't sleep well afterwards.", "It will be quick, and then the men can sleep again.", "It wasn't quick. And the men had to see the faces."] } },
    { id: 'open', label: 'Open the gate for them', hint: "They would walk into the mist, where everything is dead.",
      effects: [{ unrest: 5, p: 'lastlight',
      why: "The people at the fort saw them go, and now they bolt their doors." }, { honor: 3,
      why: "They had done nothing wrong, and you let them go where they wanted." }], hidden: [{ flag: 'walkers_let_go' }],
      outcome: `They walk through, one behind the other, and go north without looking at anyone. The last one is a woman. She stops, turns around and pulls the gate shut behind her. Then she tries it, to make sure that it's closed. {marshal} doesn't say another word that evening.`,
      council: { marshal: ["They'll go through and harm nobody. But it will frighten the whole fort.", "The moment we open that gate, something out there will come in.", "Nothing came in. The last of them even closed the gate behind her."] } },
    { id: 'kitchen', label: 'Bring them to your kitchen', hint: "Cook gets eleven strange guests, and they have to be fed.",
      effects: [{ grain: -10 }, { commons: 2,
      why: "You gave them soup, when everybody else was reaching for a bow." }], hidden: [{ flag: 'walkers_penned' }, { later: 'walker_weeps', in: 2 }],
      outcome: `They ride down to the capital on a cart and don't make a sound. Cook looks them over and says that they need feeding. She puts a ladle into the nearest hand, which is as cold as stone. The hand closes around it.`,
      council: { marshal: ["They won't hurt anybody. I can't promise that they'll eat.", "They'll go wild as soon as they're locked in. Somebody will get hurt.", "They only stood there. Cook says that she has had much worse guests."] } },
  ],
});
decision({
  id: 'by_his_ears', kind: 'chain', title: 'He knew one of the eleven', scene: 'snow', cause: false, speaker: 'petitioner', speakerName: 'An archer from Lastlight',
  text: `Last year you ordered your men to shoot eleven barefoot people at the gate of Lastlight, your fort in the north. Now one of the archers has come to see you.\n"We covered their faces because I knew one of them," he says. "He's from my village, {grace}. He had died long before that night. I helped to bury him. I knew him by his ears." He wants you to tell him what it was that they shot.`,
  options: [
    { id: 'dig', label: "Open the man's grave", hint: "Then you will know. His mother will have to be told.",
      effects: [{ unrest: 5, p: 'harrowdale', if: S => S.prov.harrowdale.owner === 'player', why: "His village is in Harrowdale. They all saw the empty coffin." }, { gold: -10, why: "For the men who did the digging." }], hidden: [{ flag: 'grave_opened' }],
      outcome: `They open the grave at noon, and half the village is watching. The lid of the coffin has been pushed open from the inside. There is nothing in it but a clean shirt, neatly folded. His mother asks if she may keep the shirt.`,
      council: { warden: ["That village won't sleep well afterwards, child, whatever you find.", "He'll be lying there, child, and then that boy can go home in peace.", "Nobody was lying there. And everybody in that village has buried somebody in the same yard."] } },
    { id: 'unsure', label: "Tell him that you don't know", hint: "It's the truth. He has to take it back up there.",
      effects: [{ honor: 4, why: "You didn't pretend to know." }, { commons: -2,
      why: "Now the soldiers tell everybody that you don't know either." }], hidden: [{ flag: 'told_lad_truth' }],
      outcome: `"That's worse," he says. "But thank you." He walks back to Lastlight. A week later the sergeant writes to you. The archer has asked to stand guard only in daylight, and so has everybody else.`,
      council: { marshal: ["He'll respect you for it. It won't help any of them to sleep.", "He'll run away within a week. A soldier needs an answer.", "He had expected a lie. He went back up because he didn't get one."] } },
    { id: 'mercy', label: 'Tell him that it was mercy', hint: "It would comfort him. You don't know if it's true.",
      effects: [{ commons: 4 }, { honor: -4,
      why: "You told him something that you don't know." }], hidden: [{ flag: 'told_lad_mercy' }],
      outcome: `"Maybe," he says. "Only he didn't look unhappy, {grace}. He looked like he was on his way somewhere." He puts his hat on and thanks you for your time. His friends at the fort like your answer much better than he does.`,
      council: { whisperer: ["The others will be glad to hear it. I don't think that he'll believe you.", "He'll believe it, because he wants to. So will all the others.", "He had seen the man's face, and you hadn't."] } },
  ],
});
decision({
  id: 'walker_weeps', kind: 'chain', title: 'The cold man in your kitchen', scene: 'kitchen', cause: false, speaker: 'petitioner', speakerName: 'Cook',
  text: `You had eleven silent, barefoot people brought from your northern fort to your kitchen. One night ten of them got up and walked away north. The last one stayed beside the bread oven. This morning he began to cry, and he doesn't know why.\nCook calls him Buckle, because of his belt. "He can stay, if nobody minds," she says. "He's a terrible baker." But his skin is still as cold as stone, and the maids are afraid of him.`,
  options: [
    { id: 'keep', label: 'Let him stay with Cook', hint: "One more mouth to feed. The maids won't like it.",
      effects: [{ grain: -8 }], hidden: [{ flag: 'buckle' }, { later: 'buckle_word', in: 5 }],
      outcome: `Cook nods, as if you had passed a test, and gives him turnips to peel. He peels one. Then he notices a bit of skin that he has missed, and goes back for it. Then he picks up the next one.`,
      council: { whisperer: ["He'll do no harm. The maids will get used to him.", "Two of the maids will leave before the month is over.", "Nobody left. Cook made the most frightened maid sit next to him and show him how to peel."] } },
    { id: 'keepers', label: 'Give him to the priests', hint: "The holy city of Sarn asks for such people. It never says why.",
      effects: [{ keepers: 5,
      why: "They had asked for him, and you didn't ask any questions." }, { rel: 4, house: 'sarn' }], hidden: [{ flag: 'buckle_sarn' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: "They ask for such people every year, child. Somebody there must know how to help them." },
      outcome: `Two priests come for him with a closed cart. He goes wherever they lead him. Once he looks back, at the oven. For two weeks Cook doesn't say a single word to you. For years nobody can tell you what became of him.`,
      council: { whisperer: ["The priests will be pleased with you. Cook won't be.", "They know such people better than we do. They'll take good care of him, and write to us.", "No letter ever came. Nobody had asked the priests what they wanted him for."] } },
    { id: 'out', label: 'Put him outside the walls', hint: "The maids can sleep again. He has nowhere to go.",
      effects: [{ dread: 3,
      why: "You put a crying man out into the cold." }, { unrest: -3, p: 'seat',
      why: "The whole town had been afraid of the man with the cold hands." }], hidden: [{ flag: 'buckle_out' }],
      outcome: `He goes without looking back. He has washed his ladle and left it on the kitchen step. For half a year your supper is cold every night. When you mention it, Cook says, "Is it?"`,
      council: { whisperer: ["The maids will be glad. Cook won't forgive you for it.", "Cook will shrug. She has a hundred people to feed.", "She had already given him a name."] } },
  ],
});
decision({
  id: 'buckle_word', kind: 'chain', title: 'His first word', scene: 'kitchen', cause: false, speaker: 'petitioner', speakerName: 'Cook',
  when: S => !!flag(S, 'buckle'),
  text: `Buckle is the cold, silent man whom you let stay in your kitchen. For a year he has peeled turnips there and never spoken. Cook has bought him a hat.\nThis morning he looked into the pot, breathed in, and said a word. Cook has sent for you, because she wants you to hear it too. He puts down his knife first. "Soup," he says.`,
  options: [
    { id: 'agree', label: "Tell him that he's right", hint: "He is waiting to hear if he got it right.",
      effects: [{ commons: 3,
      why: "The whole town talks about the man who said 'soup'." }], hidden: [{ flag: 'buckle_warm' }],
      outcome: `He nods. He seems to think that it went well. Cook is staring hard at the ceiling. "Feel his hand," she says. "Go on." You take it. A year ago it was as cold as stone. Now it's warm.` },
    { id: 'ask', label: 'Ask him where he came from', hint: "Nobody knows who he was. It may hurt him to remember.",
      effects: [{ honor: 2,
      why: "You asked him as you would ask anybody else." }], hidden: [{ flag: 'buckle_warm' }, { flag: 'buckle_asked' }],
      outcome: `He thinks for so long that the soup boils over. "There was a lot of snow," he says at last. "I was carrying something." He looks at both sides of his hands. Cook says that they have been warm for a week now. "I hadn't finished," he tells you.` },
  ],
});
decision({
  id: 'buckle_soup', kind: 'story', title: 'He knows who the hermit is', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Wick, the kitchen boy', order: 45,
  trigger: S => !!flag(S, 'buckle_warm') && !flag(S, 'buckle_gone') && S.t >= seen(S, 'buckle_word') + 2 && (revealed(S) || !!flag(S, 'ashwalker_kept')),
  text: `Buckle, the man who was as cold as stone when he came to your kitchen, saw the hermit in the yard this morning. Buckle turned as white as flour. "He knows that old man," says Wick, the kitchen boy. "He went straight to the drawer with the knives."\nYou run to the stable, sure that you are too late. But there is no blood. Buckle is sitting on a bucket beside the hermit. He has brought him soup.`,
  options: [
    { id: 'listen', label: 'Stay hidden and listen', hint: "They haven't seen you. You might learn who the hermit is.",
      effects: [{ honor: 3,
      why: "You kept to yourself what you had heard." }], hidden: [{ flag: 'buckle_king' }],
      outcome: `"Eat it while it's hot, Majesty," Buckle says sternly. Neither of them laughs. The hermit holds the bowl in both hands. He sleeps in your stable and has holes in his cloak, and somebody has just spoken to him as one speaks to a king.` },
    { id: 'cook', label: 'Ask Cook how she did it', hint: "Nobody else has ever warmed one of them up again.",
      effects: [{ commons: 3,
      why: "Cook tells everybody how it's done, and they try it at home." }], hidden: [{ flag: 'warm_house' }, { flag: 'buckle_king' }],
      outcome: `"How? Wood on the fire," says Cook. "Soup. Somebody who talks to him. You don't leave them alone, that's all, and you don't stop." She thinks about it. "It isn't a miracle. It took about two years."` },
  ],
});

// ---------------------------------------------------------------------------------- the watch book
decision({
  id: 'no_one_came', kind: 'story', outside: true, title: "Three words in your father's hand", scene: 'snow', speaker: 'petitioner', speakerName: 'The castle bookbinder', order: 28,
  trigger: S => S.t >= 5 && S.t <= 10 && !revealed(S),
  text: `The watch book from Lastlight, your fort in the north, has come down to get a new cover. The guards write in it what they see every night. Mostly it's the weather.\nBut once every winter, for twelve years, there is a line in your father's handwriting. He must have gone up there and stood guard himself, in the snow. He wrote the same three words each time: "No one came." Nobody knows whom he was waiting for.`,
  options: [
    { id: 'bind', label: 'Give the book its new cover', hint: "Twelve quiet winters. You could leave it at that.",
      effects: [{ gold: -8 }, { lords: 2,
      why: "They prefer a ruler who leaves the night watch to the guards." }],
      outcome: `It gets a cover of new calfskin. The bookbinder has enjoyed the work. "Twelve quiet winters," he says, and strokes the page flat. "He must have been glad to write that." Your father pressed so hard that you can feel the words on the other side.`,
      council: { chancellor: ["It will cost a few coins, and the book goes back where it belongs."] } },
    { id: 'watch', label: 'Stand guard up there yourself', hint: "Alone, in the snow, at midwinter. As he did.",
      effects: [{ unrest: 3, p: 'seat',
      why: "People don't like to hear that you will be up there alone." }], hidden: [{ flag: 'stood_watch' }],
      outcome: `{marshal}, your marshal, says that it's a waste of a good night's sleep. You say that your father did it twelve times. {marshal} starts to answer, and stops, and goes to find you a thicker coat. You will go at midwinter.`,
      council: { marshal: ["I can't promise that you'll see nothing. The guards up there don't like to talk about it.", "You'll see snow, {grace}. There's nothing else up there to see.", "Most winters there are footprints on the last hill. The guards had never told your father.", 'your_watch'] } },
  ],
});
decision({
  id: 'your_watch', kind: 'story', title: 'Footprints on the last hill', scene: 'snow', speaker: 'petitioner', speakerName: 'The sergeant of the watch', order: 4,
  trigger: S => !!flag(S, 'stood_watch') && winter(S) && S.t > seen(S, 'no_one_came') && !shutIn(S),
  text: S => `You have stood guard at your northern fort all night, alone in the snow, as your father did every winter. You saw nobody. But in the morning there are footprints on the last hill. They are small, and the feet were bare.\nThey come out of the north as far as the top. From there you can see your castle` +
    (flag(S, 'lamp_gate') ? ` and the lamp at its gate` : flag(S, 'lamp') ? ` and one lit window` : ``) + `. Somebody stood there for a long time, and then went back. "Most winters," says the sergeant. "Never the same night." He hands you the book and a pen.`,
  options: [
    { id: 'none', label: 'Write "No one came"', hint: "Your father's words. You know that they aren't true.",
      effects: [{ honor: 2,
      why: "The guards are glad that you wrote the same words as he did." }], hidden: [{ flag: 'watched' }],
      outcome: `You write it under his twelve lines, in your own hand. The sergeant dries the ink for you. "Every year he asked us if anybody had come," he says. "We always said no. We didn't like to tell him about the bare feet."` },
    { id: 'someone', label: 'Write "Someone was here"', hint: "It's the truth. It will frighten whoever reads it next.",
      effects: [{ dread: 2,
      why: "From now on every guard up there reads that line before dark." }], hidden: [{ flag: 'watched' }, { flag: 'wrote_someone' }],
      outcome: `The sergeant reads it over your shoulder. "Every year he asked us if anybody had come," he says. "We always said no. We didn't like to tell him about the bare feet." Then he closes the book and looks at the hill again.` },
  ], long: true,
});
decision({
  id: 'about_the_lamp', kind: 'story', title: 'The woman on the last hill', scene: 'window', speaker: 'petitioner', speakerName: 'Old Pask, who lights the lamps', order: 18,
  trigger: S => winter(S) && S.t >= 13 && S.t <= 23 && !revealed(S) && !!chose(S, 'north_lamp') && !shutIn(S),
  text: S => (flag(S, 'lamp')
    ? `Every winter night Old Pask lights the lamp in your north window. Your father ordered it, and never said why. Now Pask has something to tell you. A woman stands on the last hill, in the snow. Her feet are bare.\n"She doesn't want anything," he says. "She waits until I've lit the lamp, and then she goes away again. She has come every winter for twelve years." He turns his hat around in his hands. "I always wave to her."`
    : flag(S, 'lamp_gate')
      ? `You had the lamp moved from your north window to the gate. Now Old Pask, who lights it, has found footprints all around your castle. They are small, and the feet were bare. They stop under every window.\n"That's the woman from the last hill," he says. "Every winter she used to stand up there in the snow. She looked at the lamp, and then she went away again. I don't think that she can find it."`
      : `You had the lamp in your north window put out. Now Old Pask, who used to light it, has come to see you. A woman is standing on the last hill, barefoot. She has stood there for three nights in the snow, looking at that dark window.\n"She came every winter," he says. "She always went away again when I had lit it. I never liked to mention it." He has brought the old lamp with him. He has polished it.`),
  options: [
    { id: 'lamp', label: S => (flag(S, 'lamp') ? 'Go up and wave to her' : 'Put the lamp back'), hint: S => (flag(S, 'lamp') ? "You have no idea who she is." : 'Twelve gold a year, for a light that she can find.'),
      effects: [{ gold: -12, if: S => !flag(S, 'lamp') }], hidden: [{ flag: 'waved', if: S => !!flag(S, 'lamp') }, { flag: 'lamp_back', if: S => !flag(S, 'lamp') }, { flag: 'lamp' }, { unflag: 'lamp_gate' }, { unflag: 'lamp_out' }],
      outcome: S => (flag(S, 'lamp') ? `It's freezing up there. You stand next to Pask at the window and lift your hand. It's nearly dark, and she is a long way off, so you can't be certain. But you think that she lifts hers.`
      : `Pask is up the ladder before you have finished speaking. You go out into the yard to look at it, one small light. Far away on the hill something moves that you had taken for a post. It turns around, and walks away into the north.`) },
    { id: 'shoes', label: 'Leave her some warm shoes', hint: "Nobody should stand barefoot in this snow.",
      effects: [{ commons: 2,
      why: "Pask has told the whole town about the shoes." }], hidden: [{ flag: 'left_shoes' }],
      outcome: `At the back of your mother's closet there is a pair that she hardly ever wore. They look about the right size. Pask carries them up the hill and puts them side by side in the snow. In the morning they are gone.`,
      council: { warden: ["She'll take them, child, I think. And people will like you for it.", "They'll still be standing there in the spring, child. She didn't come for shoes.", "She comes for the lamp. But in twelve years nobody had ever offered her shoes."] } },
    { id: 'fetch', label: 'Bring her in from the cold', hint: "She will freeze out there. She may not want to come.",
      effects: [{ unrest: 2, p: 'seat',
      why: "Now the guards talk about her, and people look up at the hill." }], hidden: [{ flag: 'sent_blanket' }],
      outcome: `Two guards go up with a blanket. An hour later they are back, and they still have it. "She took it, {grace}," says the older one. "She had a look at it. Then she put it around young Tam here, and closed the pin for him."`,
      council: { marshal: ["She won't come with the guards. She could have knocked at the gate any night.", "Two men and a blanket. She'll be sitting in the kitchen within the hour.", "She hadn't come to be warmed. She only wanted to see that lamp burning."] } },
  ], long: true,
});
decision({
  id: 'crypt_faces', kind: 'story', title: "A face for your father's tomb", scene: 'crypt', speaker: 'petitioner', speakerName: 'Hob, a stonemason', order: 40,
  trigger: S => S.t >= 8 && S.t <= 13,
  text: `Hob, a stonemason, is carving your father's tomb, and he needs to know what to carve. The old man whom everybody knew, in his boots? Or a young man with bare feet, like the first kings of this land?\nThe oldest kings in this crypt are all young, and none of them is wearing shoes. "The books say that they died in battle," says Hob. "But I've looked at all of them. Not one has a scar."`,
  options: [
    { id: 'old', label: 'Carve him as he was', hint: "Old and tired, with a frown. People would know him.",
      effects: [{ gold: -15 }, { honor: 4,
      why: "You didn't make him prettier than he was." }], hidden: [{ flag: 'father_true' }],
      outcome: `Hob carves the frown on the first day, and then the small burns on his hands. "Like a baker's," he says. He wanted to clean your mother's tomb next door, too. "Your father closed that one himself," he says. "He wouldn't let anybody help him. It's crooked."`,
      council: { chancellor: ["It's honest. People will stop in front of it and recognize him.", "The lords will laugh at the boots, and nobody else will come.", "The lords laughed once. Everybody else stopped, because they knew that frown."] } },
    { id: 'young', label: 'Young, like the first kings', hint: "Your lords would be proud of him. Nobody would know him.",
      effects: [{ gold: -15 }, { lords: 6 }], hidden: [{ flag: 'father_young' }],
      outcome: `He lies there now at twenty-five, handsome and barefoot, in a row of strangers. Your lords walk past and approve. Hob has read all the dates in that row. "Not one of the first kings lived to be thirty," he says.`,
      council: { chancellor: ["The lords will like it. The servants will ask who it is.", "Everybody will like it. Nobody wants to look at an old man's boots.", "The old servants had loved the man with the boots. They walked past, and asked whose tomb it was."] } },
    { id: 'why', label: 'Find out how they died', hint: "It must be in the old books. The priests don't like questions.",
      effects: [{ gold: -10, why: "The priests want a gift before they open that book." }, { keepers: -2,
      why: "You had their holiest book opened, for a question about dead men's feet." }], hidden: [{ flag: 'ansel_asked' }],
      outcome: `Brother Ansel, who looks after your old books, is twenty and afraid of you. He opens the oldest one at the right place. One page is missing. Somebody has cut it out with a very sharp knife. "I'm sorry," he says, as if he had done it.`,
      council: { warden: ["Those books are very old, child. I don't think that they'll tell you.", "It will say that they died in battle, child. It says so everywhere.", "Somebody had cut that page out of the oldest book, a long time ago."] } },
  ],
});

// ---------------------------------------------------------------------------------- Act II, on the way to the turn
decision({
  id: 'quiet_village', kind: 'chain', outside: true, title: 'Fourteen dead, nineteen bowls', scene: 'waste', speaker: 'ashwalker', speakerName: 'The hermit from the north', urgent: true, long: true, cause: false,
  text: S => {
    const l = skelby(S);
    const day = flag(S, 'liora_fire') ? `on the ninth of Deepwinter. You know that date. It's the day your sister woke up.`
      : l ? `on the day you ${deed(l)}.`
        : ({ send: `on the great healing day in Sarn, when thirty of your sick walked home.`, ring: `on the great healing day in Sarn, when you had all your bells rung.`,
          quiet: `on the great healing day in Sarn, when every bell in the north rang except yours.` }[chose(S, 'jubilee')] || `on the great healing day in Sarn, when a thousand sick people were healed.`);
    const since = S.t - (flag(S, 'liora_fire') ? 3 : l ? l.t : 11), quiet = since <= 1 ? 'for weeks' : since <= 2 ? 'for months' : since <= 4 ? 'for most of a year' : 'for years';
    return `The hermit has brought you to Skelby, the last village in a long valley. Nobody had heard from it ${quiet}. Fourteen people are sitting at supper, with red cheeks, frozen as hard as stone. There are bowls for nineteen.\nIn the doorpost they had cut a notch for every day of the cold. The last one was cut ` + day + ` The old man has begun to dig graves. The ground is like iron.`;
  },
  options: [
    { id: 'dig', label: 'Help him dig the graves', hint: "Fourteen of them. It will take you until tomorrow.",
      effects: [{ honor: 5,
      why: "You buried fourteen strangers with your own hands." }, { keepers: -3,
      why: "Burying the dead is their work, and nobody had sent for them." }], hidden: [{ flag: 'dug' }, { later: 'what_was_there', in: 0 }],
      outcome: `He shows you how to use the pick without hurting your back. He says a few words over every grave. At the ninth one you understand what they are: it's only the names. He had gone through the whole house before you came, to find out what they were called.` },
    { id: 'post', label: 'Take the doorpost home', hint: "Your lords should see those notches. You can't explain them.",
      effects: [{ dread: 2,
      why: "The doorpost of a dead village stands in your council room." }, { lords: 2,
      why: "You showed them something that you could have kept to yourself." }], hidden: [{ flag: 'doorpost' }, { later: 'what_was_there', in: 0 }],
      outcome: `It rides home beside you on the cart. You have it set up in a corner of your council room. Your lords ask what it is, and you tell them about the fourteen. After that they talk more quietly in there. Nobody ever hangs his cloak on it.` },
    { id: 'bowls', label: 'Ask about the missing five', hint: "Nineteen bowls, and only fourteen people.",
      effects: [{ keepers: -2,
      why: "The priests teach that the dead lie still. Your guards told them what you had asked." }], hidden: [{ flag: 'asked_bowls' }, { later: 'what_was_there', in: 0 }],
      outcome: `"They got up," he says, and goes on digging. After a while he seems to feel that this was rude. "Some of them do. On the tenth night. They get up and walk north." There are five empty chairs. All of them have been pushed back from the table.` },
    { id: 'us', label: 'Ask him if it was your fault', hint: "The last notch, and that day. It may be chance.",
      effects: [{ honor: 3,
      why: "You asked about your own fault, aloud, in front of your guards." }, { keepers: -4,
      why: "Your guards repeated the question at home, and the priests heard it." }], hidden: [{ flag: 'guessed' }, { later: 'what_was_there', in: 0 }],
      outcome: `The pick stops. The hermit looks at you for a while. "I'll come to your door, when you have slept," he says. "You shouldn't have to hear that standing in the snow." It's getting dark, and there are five graves still to dig. You pick up the other spade.` },
  ],
});
decision({
  id: 'what_was_there', kind: 'chain', title: 'The spoon in your pocket', scene: 'kitchen', speaker: S => (home(S) ? 'liora' : 'petitioner'), speakerName: S => (home(S) ? 'Liora, your sister' : 'Cook'), order: 1, urgent: true,
  text: S => (home(S) ? `Your sister Liora has waited up for you and kept your supper warm. ` + (flag(S, 'liora_fire') ? `She has been so well since the magic fire woke her. ` : ``) : `Cook has waited up for you and kept your supper warm. She sits down across from you. `) +
    `You are back from Skelby, the village where fourteen people froze to death at supper. "Well?" she says. "What did the hermit want you to see?"\nYou feel in your pocket for your gloves and find a spoon. You must have picked it up at that table. It's small, with a child's tooth marks in it.`,
  options: [
    { id: 'tell', label: 'Tell her what you saw', hint: S => (flag(S, 'liora_fire') && home(S) ? "All of it, except the date. It's the day she woke up." : "She will want to know why it happened. You don't know."),
      effects: [], hidden: [{ flag: 'told_supper' }, { inc: 'bond' }],
      outcome: S => (flag(S, 'liora_fire') && home(S) ? `You tell her about the tables, and the bowls, and one very short grave. You don't mention the notches in the doorpost. "You've left something out," says your sister. You eat your supper without answering. She watches you until the plate is empty.`
      : `You tell her everything. She says nothing. She gets up, fetches another spoon and pulls the dish over, and the two of you eat all of it, down to the bottom, because it's hot, and because you can.`) },
    { id: 'cold', label: 'Say that it was the cold', hint: "It's true. It isn't everything.",
      effects: [], hidden: [{ flag: 'said_cold' }],
      outcome: `"Just the cold?" she asks. "Just the cold," you say. You didn't know that you could tell a lie with a true sentence. She reaches over and takes your plate. "You haven't eaten anything," she says.` },
    { id: 'drawer', label: 'Hide the spoon in the drawer', hint: "With all the other spoons. She won't have seen it.",
      effects: [], hidden: [{ flag: 'spoon' }],
      outcome: `You wait until she looks away. Then you drop it into the drawer with the others and push it shut. Now you can't tell any more which one it is. You think about that at breakfast the next morning. You will think about it at every breakfast.` },
  ],
});
decision({
  id: 'letter_one', kind: 'story', title: 'The list under the council table', scene: 'council', speaker: 'none', order: 13,
  trigger: S => S.t >= 13 && S.t <= 19 && !revealed(S),
  text: `The council table has always rocked. Today a carpenter found out why. Under one leg there was a folded paper, a list in your father's handwriting.\nHarrowdale barley, 1.\nThe shrine roof, 3.\nOld Hale's lungs, 1.\nA fine day for the wedding, 2.\nOne line is scratched out so hard that the pen went through the paper. These were all miracles of the magic fire. But what was he counting? And why did he hide it?`,
  options: [
    { id: 'council', label: 'Read it to the council', hint: "They served him for years. One of them may understand it.",
      effects: [{ loyalty: 5, seat: 'all',
      why: "You could have kept it from them, and you laid it on the table." }], hidden: [{ flag: 'letter_read' }],
      outcome: S => (who(S, 'marshal') === 'brannoch'
      ? `"Old Hale was my father," says Sir Brannoch, your marshal. "He was dying of his lungs. Then your father used the fire for him, and he had ten more years." He holds the paper closer to the candle. "One what?" he says. Nobody can tell him.`
      : `"It isn't money," says {chancellor}, who looks after yours. "He would have added it up." The paper goes all the way around the table and comes back to you. "One what?" says {marshal}, your marshal. Nobody knows.`),
      council: { chancellor: ["They'll be glad that you trust them. I don't think that any of us can explain it.", "One of us is sure to know what it means. He told us everything.", "He hadn't told them about it. He had hidden it under their own table."] } },
    { id: 'liora', label: 'Show it to Liora', hint: "Your sister was angry with him for years. She was there, too.", req: S => (!home(S) ? "Your sister isn't here." : S.liora.role === 'envoy' && S.t < seen(S, 'liora_task') + 2 ? "Your sister is abroad, as your envoy." : null),
      effects: [], hidden: [{ flag: 'letter_to_liora' }, { inc: 'bond' }],
      outcome: `"I remember that wedding," says Liora. "It was in March, and we ate outside. It was so warm that I took my shoes off. Everybody said how lucky they were." She turns the paper over, and back again. She isn't smiling any more. "Two what?" she says.` },
    { id: 'back', label: 'Put it back under the leg', hint: "He hid it. Maybe nobody was supposed to find it.",
      effects: [{ lords: 2,
      why: "You didn't keep them waiting for the sake of an old piece of paper." }], hidden: [{ flag: 'letter_hidden' }],
      outcome: `You fold it up as he had folded it, kneel down and put it back. Then you send the carpenter away and call your lords in. The table still rocks. It never used to bother you. Now you think of that list every time it does.`,
      council: { chancellor: ["Nobody will ask about it. I don't think that you'll forget it, though.", "By tomorrow you'll have forgotten all about it.", "It's hard to forget something that you have knelt down to hide."] } },
  ],
});
decision({
  id: 'solmere_gate', kind: 'story', title: 'Four hundred buckets', scene: 'ruin', speaker: 'none', order: 10, urgent: true, fired: 'engine',
  text: `You are standing in Solmere, the drowned capital of the old empire. The greatest magic fire of all burned here. A hundred years ago it went out, and the empire fell. It was an accident, everybody says. Now there is only a hole, as big as a village.\nBut along the edge stand hundreds of buckets, in neat rows. People who run from an accident don't tidy up their buckets first. You have time for one thing before dark.`,
  options: [
    { id: 'ring', label: "Take the Emperor's ring", hint: "It's lying on the top step, as if he had just taken it off.",
      effects: [{ honor: 4,
      why: "You read the message out at home, though no priest wanted to hear it." }, { lords: 4,
      why: "You brought the last Emperor's ring home." }], hidden: [{ flag: 'aurelian_ring' }],
      outcome: `A man puts his ring down there when he needs both hands. On the inside, where only he would have seen it, somebody has scratched a line with a nail: "It was not an accident. A." The last Emperor's name was Aurelian.`,
      council: { chancellor: ["The lords will be proud to see that ring come home.", "It's an old ring. After a hundred years nobody will care about it.", "It was the last Emperor's own ring, and there was a message on the inside."] } },
    { id: 'read', label: 'Read the names on the wall', hint: "There are hundreds, each one in another handwriting.",
      effects: [{ keepers: -2,
      why: "They have always taught that it was an accident." }], hidden: [{ flag: 'solmere_read' }],
      outcome: `There are four hundred names, one for every bucket, and some of them are only crosses. Above them stands in big letters: WE PUT IT OUT. WE WOULD LIKE TO BE FORGIVEN. Somebody has added two words below, very small: "Or thanked."`,
      council: { warden: ["Our priests won't like what you find there, child. They never liked that place.", "It will be prayers, child. People always write prayers in such places.", "It wasn't a prayer. Four hundred people had signed what they did."] } },
    { id: 'light', label: 'Ask Sarn how to light it again', hint: "The priests of the holy city know more about fires than anyone.", agenda: 'sarn',
      effects: [{ rel: 12, house: 'sarn' }, { keepers: 5,
      why: "They dream of the day when the great fire burns again." }], hidden: [{ flag: 'asked_high_hearth' }],
      outcome: `The answer from the holy city comes so quickly that they must have had it ready. There are drawings. There is a list of everything that such a fire would burn, with the amounts. The last line of the list has no amount. It says only: "The north."`,
      council: { whisperer: ["Sarn will be delighted. They'll answer at once, and they'll want to do it with you.", "They'll have to search their oldest books first. We won't hear from them for a year.", "The answer was lying ready. They have wanted to light that fire for years, and never told anybody."] } },
  ],
});

// ---------------------------------------------------------------------------------- after the turn
// Liora asks, unless she has known since the night of the rake
const asks = S => home(S) && !chose(S, 'her_bag');
// your sister heard it from the hermit, and she has gone away with it
const tookIt = S => !!chose(S, 'her_bag') && !home(S);
// whoever was in the room knows it as well: the guards, if you called them, and your sister, if the hermit has told her and she stayed
const theySay = S => { const l = ['the hermit', '{warden}'].concat(chose(S, 'her_bag') && home(S) ? ['your sister Liora'] : [], chose(S, 'fire_tally') === 'out' ? ['two guards'] : []), last = l.pop(); return l.join(', ') + ' and ' + last; };
// What you have told every ruler yourself is no longer a secret that your council could keep: nobody is blamed for it any more.
on('answer', (S, x) => { if (x.id === 'council_of_crowns' && x.k === 'tell') S.unproven = (S.unproven || []).filter(u => u.at !== 'it_gets_out' || u.right); });
decision({
  id: 'who_knows', kind: 'story', title: 'You have told nobody', scene: 'hall', speaker: S => (asks(S) ? 'liora' : 'chancellor'), order: 6, urgent: true,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t > seen(S, 'what_now') && (chose(S, 'what_now') !== 'feed' || !home(S) || !!chose(S, 'her_bag')),
  text: S => `You know that whenever the magic fire helps one person, it freezes another to death. In your castle only ` + theySay(S) + ` know it, too. ` + (tookIt(S) ? `Your sister found out, and left you for it. ` : ``) + `For a whole season you have told nobody else.\n` + (asks(S)
    ? (S.liora && S.liora.role === 'envoy' ? `Your sister Liora is home from Merrow's harbour, and noticed on the first evening. ` : `Now your sister Liora is standing in your door with her arms folded. `) + `"You're being nice to people," she says. "${who(S, 'warden') === 'thessaly' ? `Mother Thessaly` : `Cook`} cries in the pantry. The hermit talks to you as if you were sick. What is it?"`
    : `Tonight {chancellor}, your chancellor, sits down beside you at supper. "You have been thanking the servants, {grace}," says {chancellor}. "All of them, by name. What is it?"`),
  options: [
    { id: 'realm', label: 'Tell the whole kingdom', hint: "From the castle steps, tomorrow. You can never take it back.",
      effects: [{ honor: 10 }, { commons: -8,
      why: "Half of them have asked the fire for help. Now they know who paid." }, { keepers: -12,
      why: "They have given their lives to that fire, and you called it a killer." }, { rel: -20, house: 'sarn', why: "The holy city lives by its fire." }, { rel: 12, house: 'hollin',
      why: "The forest people put their own fire out long ago. Nobody ever asked them why." }], hidden: [{ flag: 'told_realm' }, { later: 'the_steps', in: 0 }],
      outcome: `You try the speech out on the kitchen dog first. It doesn't sound any better aloud. You take out everything about your father, and then you put it all back in. In the morning you have the big bell rung.`,
      council: { whisperer: ["Many will hate it, and Sarn will be furious. The forest people will trust you at last.", "It will hurt them for a day, and then they'll thank you for the truth.", "Nobody says thank you for a truth like that. They have to live with it now."] } },
    { id: 'council', label: 'Tell only the council', hint: "Three more people who would have to keep quiet.",
      effects: [{ loyalty: 5, seat: 'all',
      why: "You trusted them with the worst thing that you know." }], hidden: [{ flag: 'told_council_truth' }, { later: 'it_gets_out', in: 5 }],
      outcome: `{chancellor}, your chancellor, asks for the numbers, and halfway through asks you to stop. {marshal}, your marshal, goes out and stands in the yard. You all agree to say nothing until there is something better to say.`,
      council: { whisperer: ["They'll stand by you. But it will get out. Something like that always does.", "Four people can keep a secret, if it's a terrible one.", S => (tookIt(S) ? "Your sister knew it, too. She had never promised anybody to keep quiet." : "A secret like that is too heavy. One of them had to tell somebody."), 'it_gets_out'] } },
    { id: 'bury', label: 'Say that you are only tired', hint: "You spare them the truth. You go on carrying it alone.",
      effects: [{ keepers: 3,
      why: "The priests had been worried about you. You told them, too, that it was nothing." }], hidden: [{ flag: 'buried_truth' }, { later: 'it_gets_out', in: 7 }],
      outcome: S => (asks(S) ? `She doesn't answer. She stands there and waits, just as your mother used to. "That's what Father always said," says Liora at last, and goes up to bed.`
      : `{chancellor} folds a napkin, very slowly, into four. "That's what your father always said," says {chancellor}, and passes you the bread.`) },
  ],
});
decision({
  id: 'the_steps', kind: 'chain', title: 'A woman with a sleeping boy', scene: 'village', speaker: 'petitioner', speakerName: 'A woman with a boy', order: 0, urgent: true, long: true, cause: false,
  text: `This morning you stood on the castle steps and told your people the truth: whenever the magic fire heals somebody, it freezes somebody else to death. Nobody coughed. Tonight, street by street, they are putting out their holy lights and lighting ordinary fires.\nOne woman hasn't gone home. A boy of six is asleep on her shoulder. Three winters ago he had the red sleep, and she carried him all the way to the holy fire in Sarn. It healed him. She only wants to know who died for him.`,
  options: [
    { id: 'tell', label: S => (flag(S, 'liora_fire') ? 'Tell her who died for your sister' : 'Tell her that nobody knows'), hint: S => (flag(S, 'liora_fire') ? "Fourteen people, in a village called Skelby. She isn't the only one." : "It's the truth. She has waited all day for an answer."),
      effects: [{ honor: 4,
      why: "You gave her a true answer, though it was no comfort." }], hidden: [{ flag: 'square_boy' }],
      outcome: S => (flag(S, 'liora_fire') ? `You tell her how your sister was healed, and you tell her the names of the fourteen. She listens to all of them. "For mine it was only one, I think," she says at last. "He wasn't very big." She looks down at him. "I'll tell him. When he's older."`
      : `"Nobody does," you say. "The fire doesn't keep a list." She nods for a long time. "I'll tell him anyway," she says. "When he's older. He should know that there was somebody." She pulls his hat down over his ears and takes him home.`) },
    { id: 'mine', label: 'Say that it was your fault', hint: "It wasn't. But it would take the weight off her.",
      effects: [{ commons: 4,
      why: "People hear that you wanted to take the blame for them." }], hidden: [{ flag: 'square_boy' }],
      outcome: `She thinks about it. "That's kind of you," she says. "But it was me who asked. I was on my knees. I would have asked for anything." She moves the boy to her other shoulder. He doesn't wake up.` },
    { id: 'carry', label: 'Carry the boy home for her', hint: "You have no answer for her. It's late, and he is heavy.",
      effects: [{ commons: 3,
      why: "The whole street saw who was carrying him." }, { keepers: 2,
      why: "A young priest saw you go by, and took off his hat." }], hidden: [{ flag: 'square_boy' }],
      outcome: `She looks at you as if nobody had ever offered before. You walk down through the dark streets side by side, past all the small new fires, and neither of you says any more about it. The boy snores. He is as warm as a loaf of bread.` },
  ],
});
decision({
  id: 'it_gets_out', kind: 'chain', title: 'Somebody has told them', scene: 'village', speaker: 'herald', urgent: true, cause: false,
  when: S => !flag(S, 'told_realm'),
  text: S => `You know that the magic fire kills a stranger for everyone it helps. ` + (flag(S, 'crowns_told') ? `You told every ruler in the land, but never your own people` : flag(S, 'buried_truth') ? `You have kept it secret` : `You told your council, but never your own people`) + `. This morning the whole story was nailed to the granary door, ` + (flag(S, 'crowns_told') ? `in some foreign handwriting` : S.liora && S.liora.role === 'rebel' && chose(S, 'cold_villages') ? `in your sister's handwriting` : `in a handwriting that nobody knows`) + `. Most of it is right.\nThree hundred people are listening to those who can read. ` +
    (flag(S, 'buried_truth') && !flag(S, 'crowns_told') ? `At the bottom is your own seal, cut from some other letter, as proof. ` : ``) + `Now they look up at the castle, and wait to hear what you say.`,
  options: [
    { id: 'read', label: 'Go down and tell them everything', hint: "The paper has left some things out. You knew them all along.",
      effects: [{ honor: 4,
      why: "You read them even the parts that the paper had left out." }, { commons: -9, why: "You had known all that time, and said nothing." }, { keepers: -8,
      why: "You said it aloud, and they have to go on tending that fire." }, { rel: -15, house: 'sarn', why: "The holy city lives by its fire." }], hidden: [{ flag: 'told_realm' }, { flag: 'told_late' }],
      outcome: `You take the paper down and read it to them slowly, and you put in the parts that were missing. When you have finished, a woman near the front asks, "How long have you known?" You tell her that, too. It has been more than a year.`,
      council: { whisperer: ["They'll be angry that you waited. They'd be angrier if somebody else had told them the rest.", "Once you've said it yourself, they'll forgive you for waiting.", "All that time they had gone on asking the fire for help, and you had let them."] } },
    { id: 'lie', label: 'Say that Sarn made it all up', hint: "The holy city is far away, and some of them want to believe you.", req: S => (flag(S, 'crowns_told') ? 'You said it yourself, in front of every ruler in the land.' : null),
      effects: [{ honor: -9,
      why: "You blamed somebody else for the truth." }, { commons: 3,
      why: "They went home glad that it wasn't true." }, { rel: -20, house: 'sarn',
      why: "You called them liars in front of three hundred people." }], hidden: [{ flag: 'lied_about_fire' }],
      outcome: S => `Most of them believe you, and go home. ` + (flag(S, 'sarn_warden') && !who(S, 'warden') ? `Your priest from Sarn still tends the fire, and prays for you, aloud. ` : ``) + `But that winter you notice something. On holy days people used to hold their children up to the magic fire, for luck. Now they stand in front of them.`,
      council: { whisperer: ["Most of them will believe you. They want to. Sarn won't forgive you for it.", "They'll all believe you, and next week nobody will talk about it.", "They wanted to believe you. But they weren't going to bet their children on it."] } },
    { id: 'burn', label: 'Burn the paper', hint: "You send your guards, and you don't explain anything.",
      effects: [{ dread: 7,
      why: "Your guards drove people away from a piece of paper." }, { commons: -13,
      why: "Nobody burns a lie. Now they all know that it's true." }], hidden: [{ flag: 'burned_the_paper' }],
      outcome: `Your guards burn it in the street and send everybody home. The next morning there are forty papers, on forty doors, in forty different handwritings. One of them is on yours.`,
      council: { marshal: ["My men can burn it. Tomorrow there will be another one, and people will be furious.", "We burn it, we send them home, and that will be the end of it.", "Three hundred people had heard it by then. Forty of them could write."] } },
  ],
});
// She came home after everybody had been told, so she was not on the steps that day.
const awayThen = S => ['she_comes_back', 'liora_comes_back'].some(id => chose(S, id) && seen(S, id) > seen(S, 'who_knows'));
decision({
  id: 'liora_learns', kind: 'story', title: 'She wants to know their names', scene: 'hall', speaker: 'liora', order: 5, urgent: true,
  trigger: S => revealed(S) && home(S) && !!flag(S, 'liora_fire') && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows'),
  text: S => (chose(S, 'her_bag') === 'back' ? `Your sister Liora wanted to leave you because the magic fire kills people. You gave it up, and she stayed. ` : chose(S, 'her_bag') ? `Your sister Liora left you because the magic fire kills people. Now she is home again. ` : flag(S, 'told_realm') && !awayThen(S) ? `Your sister Liora stood behind you on the steps when you told everybody that the magic fire kills. She hasn't said a word since. ` : `Your sister Liora has found out that the magic fire kills. ${who(S, 'warden') === 'thessaly' ? `Mother Thessaly, who tends it, has told her. ` : `The hermit has told her. `}`) +
    `And ` + (chose(S, 'her_bag') && chose(S, 'her_bag') !== 'back' ? `while she was away` : `now`) + ` she has counted back. On the day when it healed her of the red sleep, fourteen people froze to death at their supper.\n` + (realmKnows(S) ? `She walks the whole length of the hall, between the tables, with everybody watching. She stops in front of you.` : `Nobody else knows, so she waits until it's night. Then she comes into your room, and shuts the door behind her.`) + ` "What were their names?" she asks.`,
  options: [
    { id: 'names', label: 'Read her the names', hint: "The hermit has written them all down for you.",
      effects: [{ honor: 5,
      why: "You read all fourteen names aloud, in front of the whole hall.", if: realmKnows }, { honor: 5,
      why: "You read her all fourteen names, and left nobody out.", if: S => !realmKnows(S) }], hidden: [{ flag: 'named_them' }, { inc: 'bond' }],
      outcome: `"Piet," you read. "Petra, and her mother. Both Quentins. Pim, who was four." She repeats every name after you, to get it right. In the morning she goes down to the house for the poor, takes off her rings and starts to scrub the floors.` },
    { id: 'dont', label: "Say that you don't know", hint: "It would spare her. She has always known when you lie.",
      effects: [{ honor: -2,
      why: "The whole hall heard you lie to your own sister.", if: realmKnows }, { honor: -2,
      why: "You lied to your own sister, and she knew it.", if: S => !realmKnows(S) }], hidden: [{ flag: 'lied_names' }],
      outcome: `"Yes, you do," says Liora. She waits a little longer, in case you change your mind. Then she runs out to the stable in her socks and asks the hermit. He tells her all fourteen names, and what they were having for supper.` },
    { id: 'again', label: 'Say that you would do it again', hint: "It's the truth. You would let them all die, to keep her.",
      effects: [], hidden: [{ flag: 'do_it_again' }, { inc: 'bond' }],
      outcome: `For a month she doesn't speak to you. You pass each other on the stairs like strangers. Then one evening she sits down beside you at supper and takes your hand. She doesn't let go of it, and she eats her soup with the other one.` },
  ],
});
decision({
  id: 'liora_sorry', kind: 'story', title: 'She called your father a murderer', scene: 'hall', speaker: 'liora', order: 5, urgent: true,
  trigger: S => revealed(S) && home(S) && !flag(S, 'liora_fire') && !chose(S, 'her_bag') && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows'),
  text: S => `When your mother lay dying, your father wouldn't use the magic fire to save her, and he didn't say why. At ten, your sister Liora called him a murderer for it, at dinner. All he said was, "Pass the bread."\n` + (chose(S, 'who_knows') === 'realm' ? `Now she knows why` : `The hermit has told her why`) + `: the fire would have killed somebody else. She is standing beside you at the well, and can't stop shaking. It's too late to say sorry to him. She can only tell you.`,
  options: [
    { id: 'let', label: 'Say that he never told you either', hint: "He let her hate him, and never told her the reason.",
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'forgave_him' }],
      outcome: `"Because we'd have told everybody," says Liora slowly. She thinks about it, about twelve years of dinners. "He must have been so lonely," she says. "The stupid man. The stupid, stupid man." Then she cries, and you hold her until it's over.` },
    { id: 'knew', label: 'Say that he knew she loved him', hint: "You don't know if that's true. She needs to hear it.",
      effects: [{ commons: 2,
      why: "Nobody in that street went to bed hungry that night." }], hidden: [{ inc: 'bond' }],
      outcome: `"He did not," says Liora. She blows her nose on your sleeve. "But that's kind. You're a terrible liar. It's the nicest thing about you." That evening she takes bread to every house in the poorest street, and she makes them all pass it.` },
    { id: 'stay', label: 'Say nothing, and stay with her', hint: "Your council is waiting for you upstairs.",
      effects: [{ loyalty: -2, seat: 'all',
      why: "They waited for an hour, and nobody told them why." }], hidden: [{ inc: 'bond' }, { flag: 'stood_there' }],
      outcome: `A page comes to tell you that the council is waiting. He sees the two of you, and goes away again. After a while Liora starts to pull up the bucket, just to have something to do. You take hold of the rope too.` },
  ], speakerName: 'Liora, your sister',
});
// what it was that you wanted, on the day that Skelby paid for: one word, as he will hear it
const GOT = { thin_harvest: 'Barley', bless: 'Barley', mend: 'Other people\'s lives', forge: 'A season of building', recruit: 'Soldiers', calm: 'One quiet evening',
  farsight: 'A look at my enemies', ward: 'A year without the mist', high: 'A battle', battle: 'A battle', mist: 'A battle', strike_w: 'Light', tanners_fever: 'Other people\'s lives', rain_seller: 'Rain', wolf_winter: 'Sheep', first_snow: 'A warm street' };
decision({
  id: 'what_did_you_get', kind: 'story', outside: true, title: 'The last man from Skelby', scene: 'hall', speaker: 'petitioner', speakerName: 'A man from Skelby', order: 34,
  trigger: S => !!flag(S, 'told_realm') && S.t <= 31 && S.t > Math.max(seen(S, 'who_knows'), seen(S, 'it_gets_out')),
  text: `You have told your people that the magic fire takes a life for every miracle. In the village of Skelby it took fourteen in one night, while they were sitting at supper. One man was away. Now he has walked into your hall, with his hat on.\n"I had four people at that table," he shouts. "You told us what the fire does. You never said what you wanted it for. So what did you get for my four?"`,
  options: [
    { id: 'tell', label: 'Tell him what you got for them', hint: S => (flag(S, 'liora_fire') ? `It was the day your sister woke up.` : skelby(S) ? `It was the day you ${deed(skelby(S))}.` : `It was the great healing day in Sarn, and not your fire.`),
      effects: [{ honor: 4,
      why: "You answered him, in front of the whole hall." }], hidden: [{ flag: 'told_skelby' }],
      outcome: S => {
      const l = skelby(S);
      if (flag(S, 'liora_fire') && home(S)) return `"Her," you say. He walks up to your sister and looks at her for a long time, from head to foot. She lets him. "What's your name?" Liora asks him. "You don't get that," he says. "You've had enough from me."`;
      if (flag(S, 'liora_fire')) return `"My sister was dying," you say. He asks if she is well now, and you say that she is. He had walked for three days so that he could hate your answer. "Good," he says. "Good. Well." He takes off his hat, and doesn't know where to go.`;
      if (l && GOT[l.why]) return `"${GOT[l.why]}," you say. He waits for more. The whole hall is waiting for more, but there isn't any. "${GOT[l.why]}," says the man. He says it again at the door, to your guard, as if the guard could explain it.`;
      if (l) return `You have to tell him that you don't remember. It was one of many. He waits for more. The whole hall is waiting for more, but there isn't any. "You don't remember," says the man. He says it again at the door, to your guard.`;
      return `"Nothing," you say. "It was the great healing day in Sarn. They healed a thousand people." He asks you who they were, and you can't tell him one single name. So he tells you his four. He makes you repeat them.`;
    },
      council: { whisperer: ["Whatever you tell him, it won't be enough. But people will see that you answered.", "He only wants an honest answer. Once he has it, he'll go home in peace.", "No answer was big enough for the four people at that table."] } },
    { id: 'land', label: 'Offer him land and money', hint: "It won't bring anybody back. It's what you have to give.",
      effects: [{ gold: -40, scale: true }, { commons: 2,
      why: "You sent him the money, though he had shouted at you." }], hidden: [],
      outcome: `"I've got land," he says. "I've got the whole of Skelby." He takes a bread roll from your table and leaves. You send him the money anyway, and he mends the roofs with it. He sleeps in a different house every night, so that none of them stands empty.`,
      council: { chancellor: ["He won't thank us for it. But it's right to offer, and people will see that.", "He is a poor man. He'll take the land, and we'll never hear of him again.", "He had a whole village full of empty houses. He didn't need more land."] } },
    { id: 'out', label: 'Have him thrown out', hint: "Two hundred people are listening, and he won't stop.",
      effects: [{ dread: 5,
      why: "Three guards dragged him through the whole hall." }, { commons: -7,
      why: "All that he had asked was what his family had died for." }], hidden: [{ flag: 'skelby_out' }],
      outcome: `It takes three guards. At the gate he is still shouting his question, and he has a voice that is used to calling cows. You can hear him in the hall. Later you can hear him in your bedroom, with the shutters closed.`,
      council: { marshal: ["My men can get him out. They can't make two hundred people forget what he asked.", "As soon as he is outside he'll be quiet, and supper can go on.", "He had walked for three days to ask that question. A closed gate didn't stop him."] } },
  ],
});
decision({
  id: 'thessaly_breaks', kind: 'story', title: 'Thessaly brings you her keys', scene: 'hearth', speaker: 'warden', order: 25,
  trigger: S => revealed(S) && who(S, 'warden') === 'thessaly' && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 3,
  text: `For forty years Mother Thessaly has tended your magic fire. She believed that it took a little of her own life every time, and she was proud of it. Now she knows that strangers froze to death for them.\nShe wants to give you back her keys, but she can't let go of them. "I had the children wave to it," she says. "Give me honest work, child. Or let me go down there, and pay for once myself."`,
  options: [
    { id: 'sick', label: 'Give her a house for the sick', hint: "Clean sheets and willow tea. No magic.",
      effects: [{ gold: -60, scale: true }, { commons: 6,
      why: "There is a clean bed now for anybody who is sick." }], hidden: [{ flag: 'thessaly_healer' }],
      outcome: `For a month she is bad at it. After that she is so good at it that everybody is afraid of her. Without magic people get better slowly, and they complain the whole time. She says that it's the loveliest noise she has ever heard.`,
      council: { chancellor: ["It will be expensive, and every poor family in the town will bless you for it.", "Without the fire she's just an old woman. Nobody will bring her their sick.", "They came because somebody washed them and sat with them. Nobody had ever done that before."] } },
    { id: 'keep', label: 'Make her guard the fire', hint: "She is to let nobody use it. Not even you.",
      effects: [{ loyalty: 15, seat: 'warden',
      why: "You trusted her with the fire, after everything." }, { keepers: -4,
      why: "They aren't allowed near their own fire any more." }], hidden: [{ flag: 'thessaly_keeps' }],
      outcome: S => (chose(S, 'the_stair') === 'wall' ? `She puts a chair in front of the wall that you built across the stairs, and sits there with a stick. It's a small stick. The priests complain that nobody can get to the fire any more. In the whole first month only one person brings a hammer. It's you.`
        : `She puts a chair at the top of the stairs and sits there, with a stick across her knees. It's a small stick. The priests complain that she won't let them pass. In the whole first month only one person really tries to. It's you.`),
      council: { whisperer: ["Nobody will get past her. The priests will take it badly.", "She has never said no to anybody who was sick. She'll let the first one through.", "She knows now what a yes costs. She turned away even you."] } },
    { id: 'stair', label: 'Let her go down to the fire', hint: "She wants to give it her own life. She won't come back.",
      effects: [{ honor: -4,
      why: "She was old and in despair, and you let her go." }], hidden: [{ flag: 'thessaly_burned' }, { do: 'seat_falls', seat: 'warden', fate: 'dead' }],
      outcome: S => `She kisses you on the forehead, hard. ` + (chose(S, 'the_stair') === 'wall' ? `Two masons take some stones out of the wall that you built. She leaves her shoes beside the gap, and goes down the stairs to the fire.` : `Then she leaves her shoes on the top step and goes down the stairs to the fire.`) + ` For a whole season after that, nobody north of the river freezes to death. Not one.` },
  ],
});
// "She is to let nobody use it. Not even you." Whoever goes down to the fire after that has gone past her. Said once.
const AFAR = ['battle', 'mist', 'recruit', 'wardstone', 'emberguard'];      // these don't go down the stairs
on('ember', (S, x, ev) => {
  if (!flag(S, 'thessaly_keeps') || flag(S, 'went_past_her') || who(S, 'warden') !== 'thessaly' || AFAR.indexOf(x.why) >= 0) return;
  S.flags.went_past_her = true;
  applyEffect(S, { loyalty: -15, seat: 'warden' }, {}, ev);
  say(ev, 'You had told Mother Thessaly to let nobody near the fire, not even you. She was sitting at the top of the stairs. You went past her.', 'bad');
});
decision({
  id: 'warm_house', kind: 'story', outside: true, title: 'The hall that is on no map', scene: 'forest', speaker: 'hollin', order: 35, long: true,
  trigger: S => S.t >= 13 && (rel(S, 'hollin') >= 50 || status(S, 'hollin') === 'ally' || status(S, 'hollin') === 'vassal') && !!status(S, 'hollin') && S.t >= seen(S, 'road_people') + 2,
  text: S => `Thane Rowan, lord of the forest people, has brought you to a ` + (flag(S, 'rowan_asked') ? `hall deep in the woods, as he once brought your father` : `secret hall, deep in the woods`) + `. Six ordinary fires are burning. Thirty people sit there, as cold as stone. They had the red sleep, and got up and walked north. Rowan's people fetched them back.\nBeside each of them sits somebody who talks to them, day and night. "Ten years," says Rowan. "That one hummed last week." Everybody goes quiet, to listen. She is humming. There is no magic in it, only time.`,
  options: [
    { id: 'wood', label: 'Send him wood and helpers', hint: "It takes years. Most of the work is talking.",
      effects: [{ mat: -30 }, { rel: 12, house: 'hollin',
      why: "Nobody had ever offered to help him with it before." }], hidden: [{ flag: 'warm_house' }],
      outcome: S => (flag(S, 'liora_bark') ? `"And your tea?" you ask. His healer had given your sister tea made of bark. "Does nothing," says Rowan. "The helpers like to have something to do." He takes your wood. A few months later two of the cold ones are humming, and they can't agree on the tune.`
      : `You send two hundred loads of oak, and fifty volunteers, who have been told to bring only stories. Most of them bring their knitting too. A few months later two of the cold ones are humming, and they can't agree on the tune.`),
      council: { chancellor: ["It's a lot of wood for thirty people. But the forest people will never forget it.", "With enough help he'll have all thirty on their feet in a few months.", "After ten years one of them had started to hum. Now there are two."] } },
    { id: 'bring', label: 'Ask to bring your own sick here', hint: "There are people like these in your kingdom too.",
      effects: [{ commons: 5,
      why: "Now your capital has a hall like that, and somebody always sits up." }], hidden: [{ flag: 'warm_house' }],
      outcome: `"Don't bring them," says Rowan. "Build a hall. Any hall. It has to be warm, and a bit too loud." It's the longest speech that anybody has ever heard from him. You go home and do what he says.`,
      council: { warden: ["He has no room, child. But I think that he'll tell you how it's done.", "He'll take them all in, child. Look at him. He can't say no to anybody.", "His benches were full. And it needs no forest, only a fire and somebody who talks."] } },
    { id: 'fight', label: 'Ask if they could fight for you', hint: "They don't feel the cold, and nothing seems to hurt them.",
      effects: [{ rel: -15, house: 'hollin',
      why: "He showed you his greatest secret, and you saw soldiers." }, { dread: 4,
      why: "People have heard what you wanted to do with the cold ones." }], hidden: [{ flag: 'warm_house' }],
      outcome: `Rowan lets a whole log burn down before he answers. "I showed this to your father too," he says. "He took off his coat and gave it to the nearest one. Then he went outside and chopped wood until dark." He rides home ahead of you.`,
      council: { marshal: ["He'll be offended. He didn't bring them back from the dead to lose them in a war.", "He'll think about it. Soldiers who can't freeze are worth a lot.", "He had spent ten years on them. You had looked at them for an hour."] } },
  ],
});

decision({
  id: 'cut_page', kind: 'story', title: 'The page that was cut out', scene: 'crypt', speaker: 'petitioner', speakerName: 'Brother Ansel, a young priest', order: 15, patient: 25,
  // he speaks of the longest night, and may go out into it; and nobody asks for the warden's keys after that (new_warden in council.js)
  trigger: S => revealed(S) && winter(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 3 && (!!who(S, 'warden') || !!chose(S, 'new_warden')),
  text: S => `Brother Ansel, ` + (who(S, 'warden') === 'ansel' ? `the young priest who tends your fire,` : `the young priest who looks after your books,`) + ` has found a page that somebody cut out of your oldest book. "On the longest night the king gives away his coat and shoes," he reads, "and goes out into the snow. Then the cold takes him, and nobody else."\nThe longest night is this week, and Ansel has already taken off his shoes. "It says a king," he tells you. "I don't think that it has to be one."`,
  options: [
    { id: 'faces', label: 'Make him put his shoes back on', hint: "He is twenty. You won't buy a quiet night with his life.",
      effects: [{ honor: 3,
      why: "He had offered you his life, and you said no." }], hidden: [{ flag: 'knows_bargain' }],
      outcome: `He does it, and gets them on the wrong feet. When he has gone you take a lamp down to the tombs of the first kings. They died at twenty-four, at twenty-six, at nineteen. They all lie there with bare stone feet, and now you know why.` },
    { id: 'who', label: 'Ask who cut the page out', hint: "Somebody wanted the kings to forget it.",
      effects: [{ rel: -4, house: 'sarn',
      why: "They don't like questions about their first saint." }], hidden: [{ flag: 'knows_bargain' }, { flag: 'knows_oriel' }],
      outcome: `"Saint Oriel, the first Luminary of Sarn," says Ansel. "It's the mark of his knife. We have the knife, in a gold box. I dust it." He has one shoe back on. "The kings went out and died," he says slowly. "He stayed at home, and lived to be ninety."`,
      council: { whisperer: ["If it leads to somebody holy, we'll have made an enemy there.", "It was hundreds of years ago. Nobody will mind if you ask.", "The man has been dead for hundreds of years, but the holy city still prays to him."] } },
    { id: 'let', label: 'Let him go out into the snow', hint: "He offers his own life. That night nobody else would freeze.",
      effects: [{ commons: 6,
      why: "Not one of them lost anybody that night." }, { honor: -7,
      why: "It was your place to go, and you let a boy of twenty do it." }], hidden: [{ flag: 'knows_bargain' }, { flag: 'ansel_went' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `On the longest night he gives his coat to the night porter, thanks him for taking it, and walks out through the north gate. Later you have everybody counted who froze to death that night, in the whole kingdom. There is one.`,
      council: { marshal: ["He means it, {grace}. He won't turn back, and people will never forget him.", "He'll stand out there for an hour. Then he'll knock, and ask for his coat.", "He had thanked the porter for taking it. He never meant to come back."] } },
    { id: 'burn', label: 'Burn the page', hint: "Then nobody will learn that there was ever another way.",
      effects: [{ keepers: 3,
      why: "The older priests were afraid that somebody would read it out." }, { dread: 3,
      why: "Ansel told the other priests what you had done with it." }], hidden: [{ flag: 'knows_bargain' }, { flag: 'burned_page' }],
      outcome: `It burns up like a dry leaf. "I know it by heart, {grace}," says Ansel. "I'm sorry. I read everything twice." He puts his shoes back on and ties them. Then he makes you a very deep bow, the way people do before a long journey.`,
      council: { whisperer: ["You can burn the page. The boy has read it, and he doesn't forget things.", "When it's gone, it's gone. In a year nobody will remember that it was there.", "Ansel knew every word of it by heart. And he is a priest. He tells people things."] } },
  ],
});
// he knew it by heart
decision({
  id: 'by_heart', kind: 'story', title: 'Brother Ansel gave away his coat', scene: 'snow', speaker: 'petitioner', speakerName: 'The night porter', order: 4, urgent: true,
  cause: 'Because you burned the page.',
  trigger: S => !!flag(S, 'burned_page') && winter(S) && S.t > seen(S, 'cut_page'),
  text: S => `Last night was the coldest that anybody can remember, and only one person froze to death: Brother Ansel, the young priest who ` + (who(S, 'warden') === 'ansel' ? `tended your fire` : `looked after your books`) + `. He had given away his coat and boots, and walked out into the snow.\nYou had burned the old page that says how one life, freely given, can keep the cold from everybody else. He knew it by heart. Now they have carried him in, and people are asking you why he died.`,
  options: [
    { id: 'kings', label: 'Bury him among the kings', hint: "The first kings died the same way. There is one place left.",
      effects: [{ gold: -15 }, { honor: 4,
      why: "You gave him the place that he had earned." }, { commons: 4,
      why: "All of them are alive, and they know whom to thank." }], hidden: [{ flag: 'ansel_king' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `Nobody has to tell Hob, the stonemason, to leave the feet bare. He gets the eyebrows crooked, which is how they really were. Of all the faces down there it's the only one that looks like the person. People have begun to leave gloves on it.` },
    { id: 'page', label: 'Have the page written out again', hint: "You burned it. Somebody must still know the words.",
      effects: [{ keepers: -6,
      why: "Now everybody can read what was cut out of their holy book." }, { honor: 6,
      why: "You put back what you had burned, in front of everybody." }], hidden: [{ flag: 'page_back' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `He had been telling people for months. The night porter, who got his coat, knows the beginning. The carter who got his boots knows the end. A kitchen boy has made a song of the rest. You nail the page to the library door yourself.` },
    { id: 'cold', label: 'Say that it was an accident', hint: "Then nobody will ask you about the page.",
      effects: [{ honor: -6,
      why: "You know why he died, and you didn't say it." }, { lords: 3,
      why: "They were afraid that people would expect the same of them." }], hidden: [{ flag: 'ansel_hidden' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `"Ansel, priest, died of the cold," writes the clerk. He asks you for Ansel's family name. You don't know it. The boy had lived in your castle for seven years. The clerk leaves a gap for it, and draws a neat line underneath.` },
  ],
});
// ---------------------------------------------------------------------------------- the ninth night
// Company and an ordinary fire are the right thing to do, and sometimes they are not enough. One Ember would be.
const wickHere = S => flag(S, 'wick') !== 'lost';
// what soup and company have done for others before him
const worked = S => { const no = chose(S, 'the_stair') === 'soup', yes = flag(S, 'buckle_warm') ? `Buckle, her cold kitchen man` : flag(S, 'liora_nursed') || flag(S, 'liora_bark') ? `your sister Liora` : ``; return yes ? `That worked for ${yes}` + (no ? `, but not for the boy from your stairs. ` : `. `) : no ? `It wasn't enough for the boy from your stairs. ` : ``; };
decision({
  id: 'twelve_nights', kind: 'story', title: "The kitchen boy won't wake up", scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 7, urgent: true, long: true,
  trigger: S => revealed(S) && S.t >= 21 && S.t <= 27 && (winter(S) || S.t % 4 === 2) && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows'),
  text: S => `Wick, the kitchen boy, has the red sleep. He is twelve. Cook has sat with him for nine nights, with soup and stories. ` +
    worked(S) +
    `But Wick isn't getting any warmer. Tomorrow night he will get up and walk away north.\nBehind the next door is the magic fire. It could wake him in a minute, and a stranger would freeze to death for it. ` + (realmKnows(S) ? `Cook knows that.` : `Tonight you have told Cook.`) + ` She has turned her chair away from that door.`,
  options: [
    { id: 'one', label: 'Use the magic fire, just once', hint: S => ((S.oaths || []).some(o => o.id === 'cold_crown' && o.status === 'open') ? "You swore that you would never use it again. He would live." : "He would live. Somebody else would die, and you won't know who."),
      effects: [{ ember: -1 }], hidden: [{ flag: 'wick', v: 'woke' }, { later: 'the_ladder', in: 1 }],
      outcome: `He sits up in the middle of Cook's story about the goose, and wants to know what happened to the dog. There is no dog in the story. Cook goes into the pantry and shuts the door. You can hear her in there, crying for joy.` },
    { id: 'sit', label: 'Sit with him on the tenth night', hint: "It may not save him. But he shouldn't be alone when he goes.",
      effects: [{ lords: -2,
      why: "They had waited for you at supper that night." }, { commons: 4,
      why: "You sat up all night with a kitchen boy." }], hidden: [{ flag: 'wick', v: 'lost' }, { flag: 'buckle_gone', if: S => !!flag(S, 'buckle_warm') }],
      outcome: S => `You tell him the story about the goose, with all the voices. In the middle of it he gets up, and walks past you in his nightshirt. ` +
      (flag(S, 'buckle_warm') ? `Buckle takes the good coat down from its hook and goes after him.` : `You go with him as far as the north gate. You are still telling it, because he hasn't heard the end.`) },
    { id: 'ask', label: 'Ask Cook what she wants', hint: "She has looked after him since he was six.",
      effects: [{ honor: 4,
      why: "You asked her, and you did what she said." }], hidden: [{ flag: 'wick', v: 'lost' }, { flag: 'asked_cook' }],
      outcome: `"I want him back," says Cook. "But not if somebody else's boy has to pay for it. I'd see it in your face every morning at breakfast." On the tenth night he gets up. She does up his top button, and lets him go.` },
  ],
});
// one Ember, and whoever was coldest
decision({
  id: 'the_ladder', kind: 'chain', title: 'Somebody died for the kitchen boy', scene: 'window', speaker: 'petitioner', speakerName: 'Cook', order: 2, urgent: true, cause: false,
  text: S => `You woke Wick, the kitchen boy, with the magic fire. Now you know who paid for it. ` +
    (flag(S, 'lamp') || flag(S, 'lamp_gate')
      ? `Old Pask, who lit your lamp every winter night, was found at the top of his ladder, with the oil can in his hand. His cheeks were red, and he was frozen hard.`
      : `Old Pask, who used to light the lamp in your north window, was found on his bed, with that lamp in his lap. His cheeks were red, and he was frozen hard.`) +
    `\n` + (flag(S, 'lamp') || flag(S, 'lamp_gate') ? `It was the coldest place in the castle.` : `His room was the coldest in the castle.`) + ` "He never said a word," says Cook. It's getting dark` + (lampLit(S) ? `, and nobody has lit the lamp` : ``) + `. Wick doesn't know yet.`,
  options: [
    { id: 'light', label: 'Light the lamp yourself', hint: S => (lampLit(S) ? `He did it for twelve years. Tonight there is nobody else.` : `He did it for twelve years, until you had it taken down.`),
      effects: [{ honor: 2,
      why: "You did his work for him, on the night after he died." }], hidden: [{ flag: 'pask_cold' }, { flag: 'lamp', if: S => !flag(S, 'lamp_gate') }],
      outcome: S => (lampLit(S) ? `He had already cut the wick for tonight. You stand at the top of the ladder, hold on with one hand, and look out at the last hill.` : `He had gone on cleaning it every evening, in case you changed your mind. You hang it in the north window again, light it, and look out at the last hill.`) + ` You can't see anybody there. You wave all the same. Cook says that he always did.` },
    { id: 'wick', label: 'Tell Wick who died for him', hint: "He is twelve. He has a right to know, and it will hurt him.",
      effects: [], hidden: [{ flag: 'pask_cold' }, { flag: 'wick_knows' }, { flag: 'lamp', if: S => !flag(S, 'lamp_gate') }],
      outcome: `He asks how old Pask was. You tell him, and he does the sum out loud: Pask's years on one side, and his own on the other. After that it's Wick who goes up with the ladder every night. He won't let anybody hold it for him.` },
    { id: 'bury', label: 'Bury him deep, under a stone', hint: "On the tenth night those who froze get up and walk north.",
      effects: [{ dread: 2,
      why: "Everybody in town has seen the open grave." }], hidden: [{ flag: 'pask_cold' }],
      outcome: `You put the stone on his grave yourself. On the tenth night somebody lifts it off from below and lays it to one side, where nobody can trip over it. His ladder is gone too. There are drops of lamp oil all the way to the north gate.` },
  ],
});

// ---------------------------------------------------------------------------------- the last evening
// she told you once that she was happy on about thirty days a year
const roof = S => !!flag(S, 'her_boots') && ['peace', 'truce', 'pact', 'ally', 'vassal'].indexOf(status(S, 'dravane')) >= 0;
decision({
  id: 'last_evening', kind: 'story', title: 'Four lights are still burning', scene: 'window', speaker: 'none', order: 1, urgent: true, fired: 'engine',
  text: S => `In a few hours the cold ones will be at your walls. Everything that can be done has been done. You have ordered everybody to sleep, and nobody is asleep.\nFrom the yard you can see four lights: one in the kitchen, one in the stable, one in your father's old room, and ` +
    (roof(S) ? `one up on the roof, where Queen Seraphine is sitting beside her dragon.` : `one in the guardroom.`) + ` It may be your last evening. You have time for one of them.`,
  options: [
    { id: 'kitchen', label: 'Go to the kitchen', hint: S => (home(S) ? "Your sister has put the walnuts out. You always play for them." : "Cook is still baking. She never goes to bed."),
      effects: [{ do: 'ready', k: 'folk', n: 6, why: "Word goes round that you're sitting in the kitchen, and it calms people." }], hidden: [{ inc: 'bond' }, { flag: 'last_kitchen' }],
      outcome: S => (home(S) ? `You and Liora play until the bowl is empty, and neither of you can remember who owes what. At the door she stops, and doesn't look at you. "If it's cold where you're going," says your sister, "wear the stupid hat."`
      : `Cook ties an apron on you without asking. There are six hundred loaves to shape before morning. Yours are the worst ones. She puts them in the front row, where everybody can see them.`) },
    { id: 'guardroom', label: S => (roof(S) ? 'Go up to the roof' : 'Go to the guardroom'), hint: S => (roof(S) ? "Queen Seraphine has left you room beside the dragon." : "The soldiers are writing letters home."),
      effects: [{ do: 'ready', k: 'host', n: 6, if: S => !roof(S), why: "They know now that their letters will be sent." }, { do: 'ready', k: 'host', n: 6, if: S => roof(S), why: "The Queen means to have a thirty-first day." }], hidden: [{ flag: 'last_guardroom', if: S => !roof(S) }, { flag: 'last_roof', if: S => roof(S) }],
      outcome: S => (roof(S) ? `The Queen is leaning against the warm dragon. "I have had about thirty happy days in my life," she says. "I'm going to count this one." You ask about the others, and she tells you every one of them, with the date. None of them was a battle.`
      : `{marshal}, your marshal, is writing letters for the soldiers who can't write, and wants to know how to spell "beloved". You take half of the pile. Nearly all of them want to say the same three words, and it takes them a long time to get there.`) },
    { id: 'stable', label: 'Go to the stable', hint: "The hermit is sitting there, with the horses.",
      effects: [{ do: 'ready', k: 'walls', n: 6, why: "The guards on the wall have seen how calm you are." }], hidden: [{ flag: 'last_stable' }],
      outcome: S => (flag(S, 'buckle') && !flag(S, 'buckle_gone') ? `Buckle from the kitchen has brought three bowls of soup, as if he had known that you would come. Nobody says much. When you get up, the hermit says, "Thank you for the stable." He says it very politely, like a guest who is leaving in the morning.`
      : `The hermit moves over in the straw, and you sit with your backs against the same warm horse. Nobody says much. When you get up he says, "Thank you for the stable." He says it very politely, like a guest who is leaving in the morning.`) },
    { id: 'father', label: "Go to your father's room", hint: "From his chair you can see the north window.",
      effects: [{ honor: 3,
      why: "For one evening you sat where he had sat, and you understood him." }], hidden: [{ flag: 'last_father' }],
      outcome: S => `You sit down in his chair and look up. From here he could see the whole corridor, and the door of the room where you slept as a child. Behind it, exactly in the middle, is the north window.` +
      (flag(S, 'lamp') ? ` The lamp is burning in it.` : ` There is no lamp in it any more.`) },
  ],
});

// ---------------------------------------------------------------------------------- who is on the wall
wall({ who: 'Buckle', when: S => !!flag(S, 'buckle_warm') && !flag(S, 'buckle_gone'), text: "Buckle, who once stood silent at your gate, is filling the soup pot. He'll take it out to the cold ones." });
wall({ who: 'Buckle', when: S => !!flag(S, 'buckle_out'), text: "You sent Buckle out into the cold. Cook has put a clean ladle outside the gate for him. Nobody dares touch it." });
wall({ who: 'Buckle', when: S => !!flag(S, 'buckle_sarn'), text: "Buckle, whom you gave to the priests, is back with Cook. For years they have tried to warm people like him." });
wall({ who: 'Cook', when: S => chose(S, 'walker_weeps') !== null, text: "Cook is up here with a pot of soup. Everybody says that they aren't hungry, and everybody eats." });
wall({ who: 'The sergeant', when: S => !!flag(S, 'watched') && flag(S, 'stand') === 'lastlight' && !chose(S, 'two_hundred'), text: "A boy has brought the watch book from Lastlight. The sergeant stayed there. His last line says: 'Everyone came.'" });
wall({ who: 'The sergeant', when: S => !!flag(S, 'watched') && flag(S, 'stand') !== 'lastlight', text: "The old sergeant from Lastlight has brought the watch book. Tonight's line is still empty. He says that you should write it." });
wall({ who: 'Hob', when: S => chose(S, 'crypt_faces') !== null, text: "Hob, the stonemason, is setting one last stone. He has carved a face on the inside, where only he will know." });
wall({ who: 'Wick', when: S => chose(S, 'the_ladder') === 'wick', text: "Wick, the kitchen boy whom you woke, is up the ladder. War or no war, the lamp has to be lit." });
wall({ who: 'Pask', when: S => !!flag(S, 'lamp') && !flag(S, 'pask_cold'), text: "Old Pask goes by with his ladder and his oil. War or no war, he says, the lamp has to be lit." });
wall({ who: 'Thessaly', when: S => !!flag(S, 'thessaly_healer'), text: "Mother Thessaly has made up sixty clean beds for the wounded. She tells everybody that they had better stay empty." });
wall({ who: 'The lads', when: S => !!flag(S, 'walkers_shot'), text: "The archers who shot the eleven barefoot people are standing together. They haven't brought many arrows. They have brought blankets." });
wall({ who: 'The gate', when: S => !!flag(S, 'walkers_let_go'), text: "Eleven barefoot people once walked through Lastlight, and shut the gate behind them. Tonight your own gate is barred." });
wall({ who: 'The bowman', when: S => !!flag(S, 'told_lad_truth'), text: "The archer who knew a dead man by his ears has brought no arrows, only a list of names from his village." });
wall({ who: 'Prue', when: S => !!flag(S, 'prue_knows'), text: "Prue, the girl who tends the fire, is spreading ash on the icy steps, so that nobody slips." });
wall({ who: 'Prue', when: S => !!flag(S, 'prue_praised'), text: "Prue, the girl who tends the fire, is sitting up with it. She still believes that only she pays for it." });
wall({ who: 'The man from Skelby', when: S => !!chose(S, 'what_did_you_get'), text: "The last man from Skelby is guarding the north corner. He wants you to know that he hasn't come for your sake." });
wall({ who: 'The porter', when: S => !!flag(S, 'ansel_went') || !!chose(S, 'by_heart'), text: "The night porter is wearing Brother Ansel's coat. It's too small for him. He won't hear of a better one." });
