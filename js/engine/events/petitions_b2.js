// Court petitions, pack b2: invented names begin with K, L, M or N.
import { decision, wall } from '../events.js';
import { chose, flag, home, owns, revealed, status, winter } from '../data/storylib.js';

const war = (S, h) => status(S, h) === 'war';

// ---------------------------------------------------------------------------------------- the camp
decision({
  id: 'names_on_roll', kind: 'petition', act: [1, 2], title: 'The people who aren\'t on the list', scene: 'camp', speaker: 'petitioner', speakerName: 'Kerra Voss, from the refugee camp',
  when: S => S.t >= 1 && S.t <= 20 && owns(S, 'lastlight'),
  text: `Twenty years ago the kingdom of Eskarne froze to death. Seven hundred people who got out still live in a camp beside your north road. They have a school and a brewery by now, but they were never written down as your people.\nLast week their baker was robbed. Your guards wouldn't look for the thief, because the law only protects people on your list. "Then put us on it," says Kerra Voss. "Tax us. Hang us. Like anybody else."`,
  options: [
    { id: 'write', label: 'Make them your people', hint: 'They pay taxes, and your own poor have to share with them.',
      effects: [{ gold: 20, scale: true, sure: true }, { honor: 5 }, { commons: -6,
      why: "The poor in your capital had too little work before the camp came looking for it." }], hidden: [{ later: 'camp_school', in: 4 }],
      advocate: 'chancellor', outcome: `The clerk writes for three days. An old man tells him that he was born in Eskarne. "I can't put that," says the clerk. "That place doesn't exist any more." The old man spells it for him. So does everybody after him.`,
      council: { chancellor: ["They'll pay from the first day. Our own poor will say that strangers take their work.", "Everybody gains by it. They pay taxes, and a town this size won't even notice them.", "The camp's weavers work for less. In Tallow Row, the poorest street in town, people noticed within a week."] } },
    { id: 'spears', label: 'Only those who will fight for you', hint: 'Whoever takes a spear is protected by law. The others are not.',
      effects: [{ manpower: 3 }, { mat: -8, scale: true }, { commons: -2,
      why: "People don't like to see strangers with your army's spears." }], hidden: [{ later: 'camp_school', in: 4 }],
      advocate: 'marshal', outcome: `Kerra lets the camp vote on it. In the morning all seven hundred are standing in line for a spear, among them a baby, a man with one arm, and her mother, who is ninety. "You said whoever takes one," says Kerra. "Mother, hold it up."`,
      council: { marshal: ["They know what it means to lose a country. We'll get some very good soldiers.", "We'll be lucky if we get ten. Those people are bakers and brewers.", "They had lost one country because nobody could hold the gate. They didn't mean to lose another."] } },
    { id: 'no', label: 'Turn them down', hint: 'Your own poor come first. The camp stays outside the law.',
      effects: [{ commons: 4,
      why: "In the poor streets they were afraid for their work." }, { lords: 4,
      why: "They don't want seven hundred strangers with rights on their land." }, { honor: -5 }], hidden: [{ later: 'camp_school', in: 4 }],
      outcome: `Kerra writes down your answer. Within a week there is a table across the north road, and everyone who passes has to pay the camp a penny. You want her arrested. Your judge tells you that it can't be done. By law, there is nobody there.`,
      council: { whisperer: ["Our own people will be relieved. But I don't think the camp will sit still.", "They'll complain and stay quiet. What can they do? They have no rights.", "People who aren't protected by the law can't break it either. Kerra Voss worked that out on the way home."] } },
  ],
});
decision({
  id: 'camp_school', kind: 'chain', small: true, title: 'The boy who ate page sixteen', scene: 'green', speaker: 'petitioner', speakerName: 'Kerra Voss, from the refugee camp',
  text: (S, c) => (c.k === 'no' ? `Last year you wouldn't make the refugees from Eskarne your people, but their children go to school in your capital. ` : `Last year you made the refugees from Eskarne your people. Now their children go to school in your capital. `) +
    `Their schoolbook says, on page sixteen, that Eskarne froze because its people were too lazy to keep their magic fire burning.\nKerra Voss has a grandson of six. He tore the page out and ate it, and now the parents are fighting in the yard. "My husband held that city's gate for two nights," she says. "I want that page gone."`,
  options: [
    { id: 'theirs', label: 'Let the refugees write that page', hint: 'The priests wrote the book. Now strangers would correct them.',
      effects: [{ honor: 5 }, { commons: 4 }, { keepers: -7 }],
      outcome: `The new page doesn't explain anything. It is a list of all the streets in Eskarne, to be learned by heart. One evening you hear it through a window: the girls in the poorest street in town are skipping rope to it. The priests still teach from the old book.`,
      council: { warden: ["The priests won't forgive you for that page. The little ones will learn it gladly.", "The priests are reasonable people. They'll be glad to have a mistake corrected.", "The priests who wrote page sixteen had never thought that it was a mistake."] } },
    { id: 'tear', label: 'Tear page sixteen out', hint: 'Out of every book. Nobody is insulted, and nobody is told the truth.',
      effects: [{ keepers: 3,
      why: "The priests don't have to admit that they were wrong." }, { lords: 3,
      why: "It is done in an afternoon, and it costs them nothing." }, { honor: -3 }],
      outcome: `Now every new class wants to know what was on page sixteen. The teacher goes red and says nothing. So the big children tell the small ones behind the woodshed, and the way they tell it, the people of Eskarne were eaten.`,
      council: { whisperer: ["They'll talk more about the missing page than they ever talked about the book.", "In a month it will be forgotten. Nobody of six misses a page.", "After page fifteen came page seventeen, and even the small ones could count that far."] } },
    { id: 'own', label: 'Give the camp its own school', hint: 'No more fights. The children will grow up apart.',
      effects: [{ gold: -35, scale: true }, { commons: 6 }, { keepers: 2,
      why: "The priests keep their own school, and their book." }],
      advocate: 'warden', outcome: `The camp builds it in ten days, with three windows and a big map. Soon mothers from the poorest street in town are standing at the door. They have heard that it is the better school. They ask if there is room for a few more.`,
      council: { chancellor: ["It costs us something. But those people build fast, and the fighting will stop.", "We'll have two schools, and the two sides will never speak to each other again.", "Nobody had asked the mothers in town. They didn't care whose school it was, as long as it was good."] },
      advice: { warden: "Children learn nothing while they're afraid of the walk to school, child." } },
  ],
});
decision({
  id: 'camp_first', kind: 'petition', act: [3], title: 'They won\'t run a second time', scene: 'wall', speaker: 'petitioner', speakerName: 'Kerra Voss, from the refugee camp', weight: 4,
  when: S => ['write', 'spears'].indexOf(chose(S, 'names_on_roll')) >= 0,
  text: `The refugees from Eskarne are standing in your yard with everything they own on carts. It took them an hour. Twenty years ago they lost their country to the cold, and now the cold ones are coming south, to your capital.\nYou thought that they had come to say goodbye. But Kerra Voss, who leads them, wants something else. "Last time we ran," she says. "We've voted on it. This time we want the north wall."`,
  options: [
    { id: 'wall', label: 'Give them the north wall', hint: 'The cold ones will reach that wall first.',
      effects: [{ manpower: 3 }, { honor: 5 }, { commons: -4,
      why: "The town would feel safer with soldiers up there." }],
      outcome: `They go up street by street, as they once lived: Needle Lane, the Steps, both sides of Fish Hill. Then they leave twelve paces of the wall empty. That is for Harbour Street. Nobody from Harbour Street got out of Eskarne. All night the others stand beside the gap.`,
      council: { marshal: ["They'll stay up there longer than my own men. They know what running is like.", "They're bakers and grandmothers. They'll be down from that wall before midnight.", "They had run once, and had to live with it for twenty years."] } },
    { id: 'lead', label: 'Let them teach the town to flee', hint: 'They know how to pack a city. She has asked for the opposite.',
      effects: [{ commons: 8 }, { unrest: -8, p: 'seat' }, { manpower: -1,
      why: "Some who have learned how to leave do leave." }],
      advocate: 'whisperer', outcome: `Kerra Voss calls you a coward in front of everybody. Then she does it. She rings the town bell at three every morning, until your whole capital can be out on the road within an hour. Only one boy still goes back for his cat.`,
      council: { whisperer: ["People will curse the bell. Then they'll sleep better, because they know the way out.", "A bell at three in the morning means panic. They'll trample each other at the gate.", "People panic when they don't know what to do. She had shown them, street by street."] } },
    { id: 'spread', label: 'Put one of them in every company', hint: 'Your soldiers learn from them. The families are split up.',
      effects: [{ lords: 5,
      why: "Their sons stand up there, and now each has somebody beside him who has seen it before." }, { dread: -4 }, { honor: -2 }],
      advocate: 'marshal', outcome: `Now one of them sits at every fire on the wall. Around midnight the young soldiers always ask what it was like. "Long," says Kerra's brother. Then he takes a burnt stick and draws them the harbour of Eskarne on the stones, house by house.`,
      council: { marshal: ["The boys will ask them everything, and they'll be calmer for it.", "They'll frighten my men to death with their stories.", "The old people didn't talk about how their city died. They talked about the city."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the river
decision({
  id: 'river_moved', kind: 'petition', act: [1, 2], title: 'The river took a village', scene: 'hall', speaker: 'petitioner', speakerName: 'Lord Lambert of Otterby',
  when: S => S.t >= 2 && owns(S, 'harrowdale') && !!(S.prov.crownmarch && S.prov.crownmarch.owner === 'dravane') && !war(S, 'dravane') && !winter(S), setup: () => ({ p: 'harrowdale' }),
  text: `A river is the border between your farmland and Dravane, the kingdom of Queen Seraphine. On Tuesday night, after the rain, the river changed its course. Now it runs on the other side of Otterby, a village of sixty people.\nSo Otterby woke up in the Queen's country. Lord Lambert, who owns it, has swum across to ask for help. "Her tax collector has already been," he says. "He wants less than you do. My wife likes him."`,
  options: [
    { id: 'go', label: 'Let the Queen have the village', hint: 'The river is the border. Sixty people and a mill are hers now.', agenda: 'dravane',
      effects: [{ rel: 12, house: 'dravane' }, { honor: 3 }, { lords: -6 }], hidden: [{ later: 'river_back', in: 4 }],
      outcome: `Lord Lambert swims home. In the first month he writes the Queen eight letters about the state of her roads. She sends them on to you in a bundle, with a note: "Is he always like this?" Your other lords ask how close they live to the water.`,
      council: { marshal: ["The Queen will be pleased. Our own lords will ask which of them we give away next.", "It costs us one mill. Everybody will see that we keep to the law.", "The lords didn't see a law. They saw one of their own handed over with his house and his wife."] } },
    { id: 'stones', label: 'Move the border stones at night', hint: 'The stones will say that the village is yours. That is a lie.',
      effects: [{ lords: 6, why: "You got wet feet for one of them." }, { rel: -6, house: 'dravane' }, { honor: -2 }], hidden: [{ later: 'river_back', in: 4 }],
      advocate: 'marshal', outcome: `Halfway across the dark meadow your men meet the Queen's men. They are moving stones too, to take a field from you. Nobody knows what to say. Then they help each other with the biggest one. You keep Otterby. The Queen keeps the field, and gets a full report.`,
      council: { marshal: ["We'll have the village back by morning. But she'll find out, and she won't laugh.", "Eight men and one dark night. Nobody will ever know.", "The Queen's men had had the same idea, for the same night."] } },
    { id: 'river', label: 'Dig the river back', hint: 'Two hundred men with spades, for three weeks.',
      effects: [{ gold: -40, scale: true }, { commons: 4 }, { lords: 5 }], hidden: [{ later: 'river_back', in: 4 }],
      outcome: `It takes three weeks and a dam, and two hundred men are glad of the pay. Lord Lambert commands them from a chair. The river goes back into its old bed, and Otterby is home again. It only takes one short cut, through Lord Lambert's dining room.`,
      council: { chancellor: ["It's expensive. But the village comes back, and nobody can call it a theft.", "We'll pay for three weeks of digging, and the next rain will wash it all away.", "Two hundred men who have to live beside a river know how to build a dam."] } },
  ],
});
decision({
  id: 'river_back', kind: 'chain', small: true, title: 'Twenty soldiers on the wrong side', scene: 'dawn', speaker: 'petitioner', speakerName: 'Captain Nicol Mere, from Dravane',
  text: (S, c) => `Last year the river on your border moved, and a village of yours ended up in the country of Queen Seraphine, who has the dragon. ` +
    (c.k === 'go' ? `You let her keep it. ` : c.k === 'stones' ? `You moved the border stones at night to get it back. ` : `You had the river dug back. `) +
    `Last night it moved again. Now one of her toll houses stands on your side, with twenty soldiers in it.\nThey slept through it. Their captain, Nicol Mere, has come to your gate in his nightshirt. Is he invading you, he asks, or is he your prisoner?`,
  options: [
    { id: 'keep', label: 'Keep the toll house', hint: 'Everybody who crosses pays there. From now on they pay you.',
      effects: [{ gold: 50, scale: true, sure: true }, { lords: 4,
      why: "Free land, and somebody else's customers." }, { rel: -12, house: 'dravane' }],
      advocate: 'chancellor', outcome: `The twenty soldiers go on collecting the toll. Only now they collect it for you, and the Queen's own merchants have to pay it. You send her a bill for the soldiers' breakfast. She pays at once, and adds a note: "Enjoy it while you can."`,
      council: { chancellor: ["That house earns a great deal. The Queen won't forget who has it.", "It brings in a lot, and she has a hundred like it. She won't even miss it.", "It was the only toll house she had on that river."] } },
    { id: 'back', label: 'Send them home in your boats', hint: S => (chose(S, 'river_moved') === 'go' ? 'The village that you gave away will hear of it.' : 'You could have kept the toll house and its money.'),
      effects: [{ rel: 10, house: 'dravane' }, { honor: 3 }, { lords: -5,
      why: "A toll house fell into your lap, and you rowed it home." }],
      outcome: (S, c) => `You lend them three boats, and the Queen thanks you in writing. ` + (chose(S, 'river_moved') === 'go' ? `On the other bank stands Lord Lambert, whom you gave away last year, with his bags packed and his wife in tears. He has heard that you are sending people home now.` : `Halfway across, Captain Mere stops rowing to look at a heron, and the current takes him. When he climbs out he is in a third country, and has to ask his question again.`),
      council: { whisperer: ["The Queen likes good manners. Your lords would have liked the money.", "She'll think that we're afraid of her dragon.", "Nobody had given the Queen anything back in years. She was too surprised to think badly of it."] } },
    { id: 'ask', label: 'Let the twenty men choose', hint: 'Stay with you, or go home. Nobody ever asks a soldier.',
      effects: [{ commons: 4 }, { honor: 4 }, { rel: -4, house: 'dravane' }, { lords: -2,
      why: "First soldiers are asked what they want. Who will be next?" }],
      outcome: `The twenty soldiers hold a meeting on your stairs. Eleven of them stay, because they have been courting girls on this side of the river for years. Nine go home. In your towns people tell each other about it for weeks. The Queen doesn't like the story at all.`,
      council: { whisperer: ["People will like it. A queen who gives orders for a living won't.", "All twenty will run home. Nobody leaves the side that has the dragon.", "They weren't thinking of the dragon. Eleven of them had a girl over here."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the beacon
decision({
  id: 'beacon_daughter', kind: 'petition', act: [1, 2], title: 'Ten years at a dead man\'s work', scene: 'council', speaker: 'petitioner', speakerName: 'Nesta Loy, from Lastlight',
  when: S => S.t >= 1 && owns(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `On the tower at Lastlight, your fort in the north, a warning fire is lit when an enemy comes. Lionel, a cousin of your Lord Garrick, will pay you well to be its keeper. He already has a sash.\nBut old Nesta Loy has climbed your stairs to say that she does that work. Her father was the keeper. He died ten years ago, and she has watched in his place ever since. She told nobody, and nobody paid her.`,
  options: [
    { id: 'hers', label: 'Give her the post', hint: 'With ten years of back pay. Lionel goes home with his sash.',
      effects: [{ gold: -25, scale: true }, { commons: 6,
      why: "An old woman asked for what was hers, and got it." }, { lords: -4 }],
      advocate: 'chancellor', outcome: `Nesta Loy signs for the money. Then she asks where one complains about the hole in the tower roof. It has rained on her head since she was fifty-eight, but until today it wasn't her roof. Lord Garrick takes his cousin home without a word.`,
      council: { chancellor: ["Ten years' pay, all at once. And Lord Garrick will have to explain it to his cousin.", "She'll be happy with the post. She won't even think of the back pay.", "She had scratched every single night into the tower wall with a nail."] } },
    { id: 'cousin', label: 'Sell the post to Lionel', hint: 'He pays well. She has nothing else to live on.',
      effects: [{ gold: 30, scale: true, sure: true }, { lords: 6,
      why: "A post for a cousin is how things should be done." }, { commons: -5,
      why: "She did the work for ten years, and a lord's cousin got the post." }],
      outcome: `Every evening at eight Lionel climbs the tower in his sash. At ten he goes to bed. At a quarter past ten Nesta Loy comes up the back stairs and keeps watch until morning. The whole fort knows it. Nobody tells you for a year.`,
      council: { marshal: ["He has never stayed up all night in his life. The soldiers will see it, and they'll talk.", "It's a simple job, and he's keen. He'll have learned it within a week.", "Lionel had asked about the sash, the pay and the view. He had never asked about the hours."] } },
    { id: 'both', label: 'Make them share it', hint: 'Two keepers, half the pay each, one very small tower.',
      effects: [{ gold: -12, scale: true }, { lords: 3,
      why: "Lord Garrick's cousin has his sash and his tower." }, { commons: 2, why: "At least she is paid something now." }], hidden: [{ later: 'beacon_false', in: 4 }],
      advocate: 'whisperer', outcome: `They can't stand each other. She says that he stacks wood like a gentleman. He says that she hums. Neither will sleep while the other is awake, so the tower has never been watched so well. The captain asks if you could please move one of them.`,
      council: { whisperer: ["They'll hate each other. Nobody falls asleep next to somebody he hates.", "They'll quarrel about whose turn it is, and in the end nobody will keep watch.", "Each of them stayed awake to catch the other one sleeping."] } },
  ],
});
decision({
  id: 'beacon_false', kind: 'chain', small: true, title: 'The night all the bells rang', scene: 'dawn', speaker: 'petitioner', speakerName: 'Nesta Loy, from Lastlight', setup: S => (owns(S, 'lastlight') ? {} : null),
  text: `Last year you let old Nesta Loy and Lionel, a lord's cousin, share the warning fire at Lastlight, your fort in the north. Last night it was lit, and every bell in the country rang. Two thousand people stood on the walls until morning. No enemy came.\nLionel had broken his hip on the tower stairs. Nesta couldn't lift him, so she lit the fire to get help. By law, whoever lights it for nothing is hanged.`,
  options: [
    { id: 'law', label: 'Spare her, but take her post', hint: 'The fire must mean war and nothing else.',
      effects: [{ lords: 5,
      why: "They had stood on the wall in their nightshirts as well." }, { dread: 3 }, { commons: -5,
      why: "She saved a man's life, and it cost her the tower." }],
      advocate: 'marshal', outcome: `The new man has excellent eyes. Nesta Loy moves in with Lionel, who can't climb stairs any more, and keeps house for him. If the fire is a minute late, the captain gets two letters about it. They disagree about the minute.`,
      council: { whisperer: ["The lords will call it just. People will say that she saved a man and lost her home.", "Everybody was scared to death last night. They'll be glad that somebody pays for it.", "People were angry until they heard about the hip. Then they were sorry for her."] },
      advice: { marshal: "Men said goodbye to their wives last night, {grace}. Somebody has to answer for that." } },
    { id: 'bell', label: 'Give them a small bell', hint: 'For everything that isn\'t an enemy.',
      effects: [{ gold: -8 }, { commons: 5,
      why: "Nobody has to stand on a wall all night for a broken hip again." }, { honor: 2 }],
      outcome: `They ring it for everything: when they run out of milk, and when he cheats at cards. The soldiers groan. Then one night it rings and doesn't stop. Lionel has a fever, and four men carry him down to the doctor in time.`,
      council: { marshal: ["They'll ring it for every little thing. Better that than two thousand people on the walls.", "After a week nobody will listen to it, and then it's good for nothing.", "The soldiers complained about that bell every day. That is why they noticed when it didn't stop."] } },
    { id: 'again', label: 'Thank her in front of everybody', hint: 'She lit the signal for war, and it saved one man.',
      effects: [{ commons: 7 }, { unrest: 6, p: 'all' }, { lords: -3,
      why: "Somebody gives the signal for war by mistake, and you clap." }],
      outcome: `The whole square claps, and Lionel gets a chair with wheels. A week later a barn burns in the village of Reedwick, and they ring the bell for help. Nobody comes. "That'll be Lionel's hip again," people say in the next village, and go back to sleep.`,
      council: { marshal: ["People will love it. But the next time the bells ring, half of them will stay in bed.", "It will make them quicker. They'll see that we take every alarm seriously.", "They had stood in the cold all night for one man's hip. Nobody wanted to do that twice."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the patrol
decision({
  id: 'lost_patrol', kind: 'petition', act: [1, 2], title: 'Five men came back', scene: 'snow', speaker: 'marshal',
  when: S => (winter(S) || S.t % 4 === 0) && S.t >= 3 && owns(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `Six soldiers went out from Lastlight, your fort in the north, to patrol the snow. Five came back. Ask them about the sixth, Noll Kemp, and all five give the same answer, word for word: "He fell behind."\n{marshal}, your marshal, has noticed something worse. They had food for one week, and they were gone for three. Nobody starves for two weeks and comes home fatter.`,
  options: [
    { id: 'press', label: 'Question them one by one', hint: 'The youngest is seventeen. He cries at night.',
      effects: [{ dread: 4 }, { honor: 3 }, { manpower: -1,
      why: "Nobody at the fort wants to serve beside the five any more." }], hidden: [{ later: 'patrol_farm', in: 1 }],
      advocate: 'whisperer', outcome: `The youngest is called Kit. You ask him what they ate out there. "Ham," he says. Then he puts his hand over his mouth, because there was no ham in their packs. By evening he has told you where the farm is.`,
      council: { whisperer: ["The youngest will talk. I'm not sure that we'll like what he says.", "They'll stick to their story. They had three weeks to practise it.", "They had practised the story about Noll. Nobody had told Kit what to say about the food."] } },
    { id: 'second', label: 'Send six more men to look', hint: 'They would walk the same road, in the same snow.',
      effects: [{ grain: -8, scale: true }, { lords: 3,
      why: "They like it that you go and look for a missing man." }], hidden: [{ later: 'patrol_farm', in: 1 }],
      outcome: `The second patrol follows the road for five days and comes to a farm. They are back sooner than anyone expected, and none of them will eat. Their sergeant asks to speak to you alone.`,
      council: { marshal: ["They'll find out what happened. I hope that it was only the snow.", "They won't find a thing. Three weeks of snow cover everything.", "Snow covers a road. It doesn't cover a farm."] } },
    { id: 'let', label: 'Believe them', hint: 'You keep five soldiers. Noll\'s mother gets no answer.',
      effects: [{ manpower: 2 }, { lords: 2,
      why: "Nobody has to hear an ugly story about the army." }, { honor: -4 }], hidden: [{ later: 'patrol_mother', in: 3 }],
      advocate: 'marshal', outcome: `The five of them thank you, all together. After that they are never seen apart. They eat at the end of the table with their backs to the wall. When one of them stands up, the other four stop talking until he sits down again.`,
      council: { marshal: ["We keep five men. But the youngest looks as if he wants to tell somebody something.", "In a month it will be forgotten. Men get lost in the snow every winter.", "Kit, the youngest of the five, couldn't forget it.", 'patrol_mother'] } },
  ],
});
decision({
  id: 'patrol_farm', kind: 'chain', small: true, title: 'What they did at the farm', scene: 'ashes', speaker: 'marshal',
  text: `Now you know what the patrol did. They found a farm in the hills, with an old couple on it and a winter's supply of ham. They killed the old people and ate their food. Noll Kemp stood in the door to stop them, so they killed him too.\nThe couple's granddaughter, Lindy, saw it all from the hayloft. She is ten. She can name every one of the five.`,
  options: [
    { id: 'hang', label: 'Hang all five', hint: 'The whole army will be made to watch.',
      effects: [{ dread: 8 }, { honor: 4 }, { commons: 3,
      why: "Two old people on a lonely farm counted for something." }, { manpower: -2 }],
      advocate: 'marshal', outcome: `Kit goes last. He is seventeen. All the way up the ladder he begs the clerk to write one thing down: that Noll told them to stop. "He said it at the door. Did you write that?" The clerk writes it.`,
      council: { marshal: ["It costs us five men. The others will never forget why.", "The army will hate us for it. Five soldiers, for two old farmers.", "Noll Kemp had been a soldier too, and most of them had liked him."] } },
    { id: 'girl', label: 'Let Lindy decide', hint: 'She is ten years old. It was her family.',
      effects: [{ honor: 3 }, { commons: 5,
      why: "It was her family, and you let her speak." }, { lords: -6,
      why: "A farm girl sat in judgement over the army." }, { manpower: -2, why: "The five never come back to the army." }],
      outcome: `She doesn't ask for their deaths. She makes the five men dig three graves in the frozen ground while she sits on the wall and watches. Then she tells them to go. "Go where?" {marshal} asks her. "Away from people," says Lindy.`,
      council: { whisperer: ["People will love you for it. The lords will say that it's no way to hold court.", "She's ten, and they killed her family. She'll have them hanged, and that will be that.", "Lindy had already seen three people die. She didn't want to see five more."] } },
    { id: 'quiet', label: 'Hide what they did', hint: 'You keep five soldiers. Lindy will have to live with it.',
      effects: [{ manpower: 2 }, { lords: 5,
      why: "A scandal in the army would have shamed them too." }, { honor: -8 }],
      outcome: `You announce that Noll Kemp died in a snowstorm, and send the five to five different forts. Lindy gets work in the castle laundry. One morning she hears a voice in the yard that she knows. She puts down her basket and picks up a knife.`,
      council: { marshal: ["We keep five men. But a girl who can name them is still walking around.", "If they're in five different forts, nobody can ever put the story together.", "Soldiers from every fort come through the castle yard, and the laundry looks out on it."] } },
  ],
});
decision({
  id: 'patrol_mother', kind: 'chain', small: true, title: 'The soldier\'s mother', scene: 'hall', speaker: 'petitioner', speakerName: 'Nan Kemp, mother of a soldier',
  text: `Nine months ago you believed five soldiers who came back from the snow without the sixth. Nan Kemp is his mother. Nobody has told her how Noll died. Now she puts a purse on your table. It holds nine months of a soldier's pay.\nEvery month Kit, the youngest of the five, leaves his wages on her windowsill and runs away. "I'm not stupid," she says. "What is he paying me for?"`,
  options: [
    { id: 'say', label: 'Admit that you never asked', hint: 'You knew that their story was false, and you let it go.',
      effects: [{ honor: 6 }, { commons: -5 }, { dread: -2 }],
      outcome: `You tell her that the five came home fatter than they went, and that you asked no more questions. Nan Kemp puts the coins back into the purse, one by one. "So you knew there was something," she says. By evening her whole street knows it too.` },
    { id: 'fetch', label: 'Make Kit tell her himself', hint: 'He is seventeen. It will all come out.',
      effects: [{ honor: 4 }, { commons: 4, why: "A soldier's mother got the truth." }, { manpower: -2,
      why: "You had the other four arrested the same night." }, { lords: -3,
      why: "Now everybody knows what your army did at that farm." }],
      advocate: 'warden', outcome: `It all comes out of him: the farm, the two old people they killed for their ham, and Noll, who stood in the door to stop them. Nan Kemp listens to the end. "Did he hit anybody?" she asks. "He hit me," says Kit. She nods.`,
      advice: { warden: "The boy can't live with it, child. And she has a right to know." } },
    { id: 'pension', label: 'Give her a pension', hint: 'The paper says that he died doing his duty. You don\'t know that.',
      effects: [{ gold: -20, scale: true }, { commons: 4, why: "A poor woman was looked after." }, { honor: -4 }],
      advocate: 'chancellor', outcome: `She can't read, so you read it to her. She makes you say "died doing his duty" twice. Then she pushes the purse across to you. If Noll died like that, she says, the boy owes her nothing, and somebody should tell him so.`,
      advice: { chancellor: "Whatever happened up there, {grace}, she has to eat. And we have a form for it." } },
  ],
});

// ---------------------------------------------------------------------------------------- the sausages
decision({
  id: 'sausage_truce', kind: 'petition', act: [1, 2], title: 'Your soldiers eat with the enemy', scene: 'camp', speaker: 'marshal',
  when: S => S.t >= 2 && (war(S, 'varkald') || (winter(S) && !!S.prov.tollgate && S.prov.tollgate.owner === 'varkald' && ['ally', 'vassal'].indexOf(status(S, 'varkald')) < 0)),
  text: S => (war(S, 'varkald') ? `You are at war with Baron Ulric, but nobody has fought on his border for eight days. ` : `The post on Baron Ulric's border is your coldest, but since it snowed no soldier has asked to leave it. `) +
    `{marshal}, your marshal, rode out to see why. Between the two camps stands a long table. Your men bring onions, the Baron's men bring sausages, and every night they eat together. His cook, Kunz, puts apple in the sausages.\nBut men who eat together don't want to kill each other, and one day you may need them to.`,
  options: [
    { id: 'let', label: 'Let them go on eating', hint: 'Nobody dies there. Nobody will want to fight there either.',
      effects: [{ commons: 5,
      why: "Every soldier at that table has a mother at home." }, { manpower: 1 }, { lords: -6 }],
      outcome: `It lasts for months. Once there is a fight, about the mustard, and two men need stitches. Both sides are so ashamed that the next evening there is a cloth on the table. At dinner one of your lords asks you what he is paying an army for.`,
      council: { marshal: ["We'll lose no men out there. But your lords will ask what they pay them for.", "It will end with knives. You can't put two armies at one table.", "It was the only warm place on that border. Nobody wanted to be the one who lost it."] } },
    { id: 'back', label: 'Order them back to their posts', hint: 'They know each other by name now.',
      effects: [{ lords: 6, why: "An army is paid to stand guard." }, { dread: 4 }, { commons: -5, why: "The soldiers wrote home about Kunz." }],
      advocate: 'marshal', outcome: `They obey. The table is chopped up, and everybody goes back behind his own fence. On the third night one of your guards hears steps, shouts, and shoots. It was Kunz, the Baron's cook. He had brought them a pan, and it was still warm.`,
      council: { marshal: ["They'll obey. But sooner or later somebody will shoot a man he knows.", "In two days they'll have forgotten it. Soldiers are like that.", "Your soldiers had forgotten nothing, and neither had Kunz."] } },
    { id: 'use', label: 'Drug them and take them prisoner', hint: 'Sleeping poppy in the onions. The Baron will have to buy them back.',
      effects: [{ gold: 60, scale: true, sure: true }, { dread: 5 }, { honor: -8 }, { rel: -10, house: 'varkald', if: S => war(S, 'varkald') }, { rel: -24, house: 'varkald', if: S => !war(S, 'varkald') }],
      outcome: `Two hundred of the Baron's men wake up tied together in pairs, and he pays for every one of them. Kunz, his cook, stops in front of you on his way out. "I kept the best sausages for your boys," he says. "They're under the table, in a cloth."`,
      council: { chancellor: ["The Baron will pay. He won't forgive us for the way we did it.", "He'll pay, and then he'll laugh. He likes a good trick.", "The Baron likes a trick in a fight. This was done to men who were eating with yours."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the lady's servants
decision({
  id: 'forty_servants', kind: 'petition', act: [1, 2], title: 'Thirty servants who march in step', scene: 'dawn', speaker: 'dravane', speakerName: 'Lady Melisande, from Dravane',
  when: S => S.t >= 2 && S.t <= 22 && !war(S, 'dravane') && ['ally', 'vassal'].indexOf(status(S, 'dravane')) < 0,
  text: `Lady Melisande, from the court of Queen Seraphine of Dravane, wants to cross your land to visit her sister. She has thirty servants with her. They carried her trunks into your yard in step. Then somebody dropped a bucket, and all thirty reached for a sword that wasn't there.\nSo they are soldiers, and they'll see every road and well you have. But the Queen has the last dragon. Do you want to call her friend a liar?`,
  options: [
    { id: 'cross', label: 'Let them cross your land', hint: 'They pay the toll, and they keep their eyes open.', agenda: 'dravane',
      effects: [{ rel: 12, house: 'dravane' }, { gold: 15, scale: true }, { lords: -4,
      why: "The map shows the back roads to their castles as well." }],
      outcome: `They are through in a day, and they sing. A month later {whisperer}, your spy, finds a map of your country for sale at the market. It was drawn in Dravane, and it's much better than yours. It shows every well.`,
      council: { marshal: ["The Queen will be pleased. And they'll look at everything on the way.", "Thirty men can't hurt us. The Queen will remember that we were polite, and that's worth something.", "They hadn't come to hurt anybody. They had come to count your wells."] } },
    { id: 'escort', label: 'Send thirty of your men along', hint: 'One beside each servant, all the way to the border.',
      effects: [{ rel: 3, house: 'dravane' }, { manpower: -1 }, { lords: 4, why: "They like to see strangers watched." }],
      advocate: 'marshal', outcome: `It takes four days. They walk in pairs, and soon they are comparing their wages. You sent thirty men, and you get twenty-seven back. The other three wear the Queen's uniform now. They have written to their mothers about the food.`,
      council: { marshal: ["They won't see much with my men beside them. But they'll talk, and the Queen pays better.", "They won't see much, and my men will come home knowing all about them.", "On the second day somebody asked what the Queen pays."] } },
    { id: 'behind', label: 'Keep the servants here', hint: 'The lady may go on alone. Everybody will know what you think of her.',
      effects: [{ mat: 10, scale: true }, { rel: -8, house: 'dravane', why: "You have called her friend a liar." }, { dread: 2 }],
      outcome: `She goes on with one maid and a very large hat. The thirty men wait in your barracks. In her trunks you find rope, iron hooks and measuring tools. On the third day one of the men asks if there is any chance that her ladyship won't come back.`,
      council: { whisperer: ["The Queen will be offended, and she'll know that we saw through it.", "The Queen can't complain. She would have to admit that they're soldiers.", "She complained about her friend's servants, and she never once called them anything else."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the wedding
decision({
  id: 'border_wedding', kind: 'petition', act: [1, 2], title: 'Two mothers against a wedding', scene: 'hall', speaker: 'petitioner', speakerName: 'The two mothers',
  when: S => S.t >= 5 && owns(S, 'harrowdale') && !!S.prov.tollgate && S.prov.tollgate.owner === 'varkald', setup: () => ({ p: 'harrowdale' }),
  text: S => `Ned Larkin, from your farming valley, wants to marry Kati Brandt on Saturday, from the Baron's town across the border` + (war(S, 'varkald') ? `, war or no war` : ``) + `. The last time people from both sides met at a feast, three men died.\nThe two mothers have come to you together. They are sure that it will end in blood, but neither can say no to her own child. So you must forbid it. "Then they'll hate you," says Ned's mother, "and not us."`,
  options: [
    { id: 'bless', label: 'Allow the wedding', hint: 'You can\'t promise the mothers that nobody will die.',
      effects: [{ commons: 5 }, { rel: 5, house: 'varkald',
      why: "The Baron heard that it was a good feast." }, { lords: -5,
      why: "Some of them lost men to the people from across the border." }],
      advocate: 'warden', outcome: `The mothers are so angry with you that they talk about it all the way home. By the bridge they are walking arm in arm. On Saturday they stand at the door together and take the knife off every man who wants to come in. Nobody dies.`,
      council: { whisperer: ["Both mothers want the same thing: no blood. They may turn out to be useful.", "Three men died last time. There will be blood before the cake is cut.", "Last time nobody had taken the guests' knives away."] },
      advice: { warden: "They only want to get married, child. Somebody has to be the first to stop hating." } },
    { id: 'forbid', label: 'Forbid it', hint: 'The two will hate you, and not their mothers.',
      effects: [{ lords: 5,
      why: "They don't want family across the border." }, { dread: 3 }, { commons: -6 }],
      outcome: `Kati screams at you across the hall. The mothers hug their children and shake their heads at you, just as they had planned it. That same night a toll collector marries the two in the middle of the bridge. In both towns people drink to them, and not to you.`,
      council: { whisperer: ["They're in love, {grace}. They'll do it anyway, and people will be on their side.", "They'll cry for a month. Then each of them will marry somebody from his own side.", "All they needed was a bridge, one hour, and a man who knew the words."] } },
    { id: 'attend', label: 'Go to the wedding yourself', hint: 'You sit between the two mothers, and hope that it helps.',
      effects: [{ gold: -20, scale: true }, { commons: 6,
      why: "You sat in a barn for seven hours and ate what they ate." }, { honor: 2 }],
      outcome: `It lasts seven hours. "She's fat," says Ned's mother in your left ear. "He has no chin," says Kati's mother in your right one. You pass it on as praise, in both directions. By midnight each mother tells you what lovely manners the other one has.`,
      council: { marshal: ["I'll put guards at the doors. Nobody will want to start a fight at your table.", "Strong beer, and the Baron's people. They'll be at each other's throats before the cake.", "Nobody had ever sat with a ruler before. They were all on their best behaviour."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the cousin
decision({
  id: 'cousin_claim', kind: 'petition', act: [1, 2], title: 'Your cousin could take your crown', scene: 'council', speaker: 'petitioner', speakerName: 'Godric, your cousin',
  when: S => S.t >= 3 && S.t <= 18,
  text: `Your cousin Godric breeds ducks, and he has never wanted to do anything else. Looking for a book about ducks, he found an old law. It gives the crown to the family of the eldest daughter. That is his family, not yours.\nHe has brought it straight to you, and he's red in the face. "I thought you should see it first," he says. But three lords have come with him. They say that they are interested in ducks.`,
  options: [
    { id: 'laugh', label: 'Laugh about it with him', hint: 'He doesn\'t want your crown. The three lords aren\'t laughing.',
      effects: [{ commons: 4,
      why: "People like a ruler who can laugh about the crown." }, { dread: -3 }, { lords: -4 }], hidden: [{ later: 'cousin_dinner', in: 3 }],
      outcome: `Godric laughs until somebody has to bring him water. "I'd be terrible at it," he says, and goes home to his ducks. At the door Lord Cade, one of the three, bows to him, very low. He has never bowed to you like that.`,
      council: { whisperer: ["Your cousin means no harm. But those lords didn't come here for a joke.", "It's a good joke, and by tomorrow everybody will have forgotten it.", "The three lords had read the law too, and they hadn't found it funny."] } },
    { id: 'seat', label: 'Give him a seat on your council', hint: 'Then you can see who talks to him. So can everybody else.',
      effects: [{ lords: 5 }, { honor: 3 }, { commons: -3,
      why: "Your family gets one more chair at the big table." }], hidden: [{ later: 'cousin_dinner', in: 3 }],
      advocate: 'chancellor', outcome: `He listens to everyone, and he brings eggs. One day he asks a simple question about salt, and nobody in the room knows the answer. From then on, when you have decided something, the lords look over at Godric before they nod.`,
      council: { chancellor: ["We'll have him where we can see him. The lords will like it, and that worries me.", "He'll be asleep within an hour, and that will cure the lords of the idea.", "He didn't fall asleep. He asked good questions, and the lords were listening."] } },
    { id: 'tower', label: 'Lock him in the tower', hint: 'He has done nothing. But it is harder to crown a man in prison.',
      effects: [{ dread: 7 }, { honor: -5 }, { lords: -4,
      why: "If you lock up your own cousin, you can lock up anybody." }], hidden: [{ later: 'cousin_dinner', in: 3 }],
      advocate: 'whisperer', outcome: `He goes up without any fuss, and only asks if somebody could feed his ducks. There are three hundred. The next morning they come down the main road on foot, with half the town behind them, and settle in your yard, under his window.`,
      council: { whisperer: ["People will be afraid. They'll also be sorry for him, and that is worse.", "Nobody will miss him. He's a man with ducks.", "The ducks missed him, and they walked through the whole town to show it."] } },
  ],
});
decision({
  id: 'cousin_dinner', kind: 'chain', small: true, title: 'Three lords make him an offer', scene: 'feast', speaker: 'petitioner', speakerName: 'Godric, your cousin',
  text: (S, c) => `Your cousin Godric, who breeds ducks, once found an old law that gives him your crown. ` + (c.k === 'tower' ? `You locked him in the tower for it, and once a month you go up and have dinner with him. ` : c.k === 'seat' ? `You gave him a seat on your council, and he sits beside you at dinner. ` : `You both laughed about it, and today he has come to dinner. `) +
    `Now he's red in the face again. Lord Cade and two other lords have offered to make him king, and they have fixed a day.\n"I told them that it sounded lovely," he says. "I can't say no to people." He has written the date on his sleeve.`,
  options: [
    { id: 'spy', label: 'Send him back to spy on them', hint: 'He goes to their meetings. He has never kept a secret in his life.',
      effects: [{ lords: 5 }, { gold: -15, scale: true }], hidden: [{ later: 'cousin_crown', in: 4 }],
      advocate: 'whisperer', outcome: `He tells them at once that he is writing everything down for you. There is a long silence. Then Lord Cade begins to dictate. You get five pages of complaints, numbered, in Godric's round handwriting. Most of them are fair, and you pay for three.`,
      council: { whisperer: ["He'll tell them everything. But then at least we'll know what they want.", "He's perfect. Nobody would ever suspect him of spying.", "Nobody had to suspect him. He told them at the door."] } },
    { id: 'renounce', label: 'Make him refuse it in public', hint: 'He gives up his claim aloud, and the three lords have to listen.',
      effects: [{ honor: 5 }, { commons: 3 }, { lords: -5 }], hidden: [{ later: 'cousin_crown', in: 4 }],
      outcome: `Godric climbs onto a chair and gives the crown away in ninety seconds. You look after people, he says, and he looks after ducks, and it should stay that way. Grown men cry. "You see?" Lord Denholm says to his neighbour. "That's how a king should talk."`,
      council: { chancellor: ["People will love him for it. It won't make those lords like you any better.", "Once he has said no aloud, it's over. The lords will be glad to go home.", "It was the best speech that the lords had ever heard, and it wasn't yours."] } },
    { id: 'law', label: 'Cut the law out of the book', hint: 'No law, no claim. But other people\'s rights are in that book too.',
      effects: [{ dread: 5 }, { honor: -3 }, { lords: -3 }], hidden: [{ later: 'cousin_crown', in: 4 }],
      advocate: 'chancellor', outcome: `{chancellor}, your chancellor, scrapes the page clean. An older law comes out underneath. It gives the crown to a family called Nutt, who row a ferry. You shut the book. The next morning every lord sends somebody to look up his own page.`,
      council: { chancellor: ["The claim will be gone. But every lord has rights in that book, and they'll start to worry.", "It's one old page. Nobody has read it in ninety years, and nobody will miss it.", "Three lords had read it very carefully only a few months ago."] } },
  ],
});
decision({
  id: 'cousin_crown', kind: 'chain', small: true, title: 'They crowned him in a barn', scene: 'dawn', speaker: 'petitioner', speakerName: 'Godric, your cousin',
  text: S => (chose(S, 'cousin_claim') === 'tower' ? `Last night three lords stole your cousin Godric out of your tower and crowned him in a barn. ` : `Last night three lords crowned your cousin Godric in a barn. `) +
    `An old law gives him a claim to your throne, but he only wants his ducks. He has walked here to tell you, the crown stuck on his ears.\n"They had all sworn to obey me," he says. "So I ordered them to obey you." The three lords are standing in your yard, in the rain. By law all four are traitors.`,
  options: [
    { id: 'hang', label: 'Hang all four', hint: 'Godric too. He let them do it. Their land becomes yours.',
      effects: [{ dread: 11 }, { honor: -4 }, { lords: -9 }, { gold: 60, scale: true, sure: true }],
      advocate: 'marshal', outcome: `Godric says that he can understand that. The blacksmith has to file the crown off his head first, and his hands are shaking. So Godric tells him about ducks until it's done. No lord comes to your table for the rest of the year.`,
      council: { marshal: ["Nobody will ever try it again. They'll be too afraid, and not only the guilty ones.", "The other lords will be glad. Traitors make all of them look bad.", "The lords had known Godric since he was born."] } },
    { id: 'fine', label: 'Make the three lords pay', hint: 'They lose a fortune. Godric goes home to his ducks.',
      effects: [{ gold: 70, scale: true, sure: true }, { lords: -6 }, { commons: 3,
      why: "Everybody likes Godric, and he was allowed to go home." }],
      advocate: 'chancellor', outcome: `Each lord pays a piece of gold for every word of the oath, and it was a long oath. It takes butter and Cook's knee to get the crown off. It is better made than yours. Lord Cade says stiffly that they had wanted to do it properly.`,
      council: { chancellor: ["They'll pay, because the other choice is a rope. They won't forget it.", "They'll pay and be thankful. They expected to hang.", "A man soon forgets that he could have been hanged. He never forgets what he had to pay."] } },
    { id: 'barn', label: 'Let him be king of the barn', hint: 'One barn, three subjects. Nobody is punished.',
      effects: [{ commons: 6 }, { lords: 5, why: "Nobody lost his head or his land." }, { dread: -8 }],
      outcome: `King Godric rules the barn for ten weeks, and the three lords have to walk in backwards. People come for miles to see it. He settles a divorce, and a quarrel about a pig. Then the eggs hatch, and he gives up his throne. People cry.`,
      council: { whisperer: ["Everybody will laugh, even the lords. But nobody will be afraid of you.", "They'll see that we don't punish traitors. Soon there will be a king in every barn.", "After ten weeks of walking backwards, nobody wanted to be in those lords' shoes."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the nurse
decision({
  id: 'nurses_son', kind: 'petition', act: [1, 2], title: 'Your nurse\'s son killed a man', scene: 'hall', speaker: 'petitioner', speakerName: 'Mab Kettle, your old nurse',
  when: S => S.t >= 3,
  text: `Mab Kettle was your nurse. She brought you up together with her own son, Luke, and he taught you to whistle. On Friday Luke killed a man called Lew Moss in a quarrel over a game. He admits it. By law he must hang.\nMab has come to tell you herself. "I'm not asking for anything," she says, and she doesn't look at you. By the door stands the dead man's brother. He wants to hear what you say.`,
  options: [
    { id: 'pardon', label: 'Pardon him', hint: 'For her sake. The dead man had a wife and three boys.',
      effects: [{ dread: -3 }, { honor: -7 }, { commons: -5,
      why: "The dead man had neighbours, and they expected justice." }, { manpower: 1,
      why: "Luke joins the town guard. Nobody else would hire him." }], hidden: [{ later: 'nurse_brother', in: 2 }],
      outcome: `She thanks you in the voice she keeps for strangers. "I brought up two of you," she says. "I thought that at least you had turned out right." Then she takes Luke home. The dead man's brother is the last to leave. He looks at you for a long time.`,
      council: { chancellor: ["People will say that there's one law for them and another for your friends.", "People will understand it. She was as good as a mother to you.", "Everybody in that hall knew somebody whom the law had not spared."] } },
    { id: 'law', label: 'Let him hang', hint: 'As you would with anybody else\'s son.',
      effects: [{ honor: 7 }, { lords: 4,
      why: "The law was the law, even for somebody you love." }, { dread: 2 }], hidden: [{ later: 'nurse_minds', in: 4 }],
      advocate: 'chancellor', outcome: `On the morning of the hanging she goes to Luke first and does up his collar, because it's cold. Then she crosses the yard to you and does up yours. She doesn't say anything.`,
      council: { chancellor: ["Nobody will ever be able to say that you bend the law for your friends.", "She'll curse you in front of the whole town, and people will take her side.", "She had brought you up. She knew what you would say before she came."] } },
    { id: 'pension', label: 'Hang him, and pay her a pension', hint: 'She loses her son. At least she won\'t go hungry.',
      effects: [{ honor: 4 }, { gold: -15, scale: true }, { commons: 4,
      why: "Nobody asked you to look after a murderer's mother, and you did." }], hidden: [{ later: 'nurse_minds', in: 4 }],
      outcome: `Luke hangs on Monday. Mab sends the first money back with the string still tied, and the second too. The third she carries to the dead man's widow, who has three boys to feed. Your letter comes back to you. She has corrected the spelling.`,
      council: { whisperer: ["She's proud, she won't keep it. But people will hear that you tried.", "She'll be grateful. An old woman can't live on pride.", "She didn't want to be paid for her son."] } },
  ],
});
decision({
  id: 'nurse_brother', kind: 'chain', small: true, title: 'The dead man\'s brother', scene: 'hall', speaker: 'petitioner', speakerName: 'Nicholas Moss, who killed Luke',
  text: `You pardoned your old nurse's son, Luke Kettle, for killing Lew Moss. Last night Lew's brother Nicholas waited for Luke in a dark street and killed him. Then he walked to the castle and gave himself up.\n"I've only got one question," he says. "That pardon. Is it for everybody, or only for your friends?" Mab Kettle, your nurse, has come too, dressed in black. Luke was her only child. She asks you to let Nicholas go.`,
  options: [
    { id: 'pardon', label: 'Pardon him too', hint: 'Then two murders have been forgiven in one year.',
      effects: [{ commons: 5 }, { lords: -7,
      why: "They want to know if anybody still hangs in this country." }, { unrest: 6, p: 'seat' }],
      outcome: `Nicholas goes home to his brother's children. "That's enough now," Mab Kettle tells the whole hall, and nobody argues with her. On Monday seven people are waiting at your gate. Each of them has killed somebody, and they have heard that it's free.`,
      council: { chancellor: ["In the streets they'll call it fair. Then they'll ask what else is allowed.", "It ends the feud, and that's the end of it. Two families, two dead.", "Two pardons for murder in one year. In every village somebody had been counting."] } },
    { id: 'law', label: 'Hang him', hint: 'It is the law. He will ask why it wasn\'t the law for Luke.',
      effects: [{ lords: 6, why: "Murder is murder again." }, { dread: 4 }, { commons: -7 }],
      advocate: 'marshal', outcome: `You lie awake all night and look for the difference. At six you go down and explain it to him. Nicholas Moss listens to all of it. "No," he says. "But it was good of you to come down." At the hanging people turn their backs on you.`,
      council: { marshal: ["The lords will be relieved. In the street they'll say that you only spare your friends.", "It has to start some day. People will be glad that there is a law again.", "There was a law again, and the first man it hit was the one who had been wronged."] } },
    { id: 'wood', label: 'Let him work for your nurse', hint: 'He killed her son. He will carry her firewood for life.',
      effects: [{ honor: 5 }, { commons: 2,
      why: "People in that street had been afraid of the next murder." }, { lords: -5,
      why: "He killed a man, and his punishment is firewood." }],
      advocate: 'warden', outcome: `He is there every Saturday with the wood on his back. She doesn't let him in. She tells him through the door that it's the wrong sort, and he goes away and comes back with the right sort. One Saturday, in the pouring rain, she opens the door.`,
      council: { warden: ["It will be hard for both of them. But neither will be alone with it.", "She'll have to look at her son's killer every week. That will finish her.", "The house had been silent since Luke died. Somebody came every Saturday, even if only to be shouted at."] } },
  ],
});
decision({
  id: 'nurse_minds', kind: 'chain', small: true, title: 'They call the wrong woman Gran', scene: 'village', speaker: 'petitioner', speakerName: 'Nicholas Moss, a dead man\'s brother',
  text: `You had Luke Kettle, your old nurse's son, hanged for killing Lew Moss. Lew left three small boys and a widow, Keziah, who dyes cloth from morning to night. Lew's brother Nicholas has just found out who looks after the boys while she's at work.\n"It's Mab Kettle," he says. "Her son killed their father, and they call her Gran! Tell her to stop it, or I'll go over there and tell her myself."`,
  options: [
    { id: 'on', label: 'Let her go on', hint: 'The boys are washed and fed. Their uncle will go over there.',
      effects: [{ commons: 5 }, { honor: 2 }, { lords: -3,
      why: "An uncle has rights, they say, and an old nurse has none." }, { unrest: 3, p: 'seat',
      why: "Some of the neighbours say that a killer's mother has no business in that house." }],
      outcome: `He goes over there, in a rage. It's bath night. Mab Kettle has soap up to her elbows, and she doesn't say a word. She hands him a towel, and then the middle boy, and he has to hold on with both hands, because the boy is slippery.`,
      council: { whisperer: ["He'll go over there to shout. But he'll find three little boys, and not a murderer.", "He'll break her door down, and there will be another death in that family.", "He had come to shout at an old woman. He hadn't expected to be handed a wet child."] } },
    { id: 'away', label: 'Order her to stay away', hint: 'He is their uncle. The boys will be alone until evening.',
      effects: [{ lords: 5,
      why: "Family comes first. They would want the same." }, { dread: 2 }, { commons: -4 }],
      advocate: 'chancellor', outcome: `She does as she's told. But the street belongs to everybody, and every evening at six she is standing on it. The boys walk past her in a line behind their uncle. She tells each of them to do up his collar.`,
      council: { chancellor: ["He has the right to ask it. But the neighbours have seen those boys with her.", "She'll be relieved. It can't be easy for her to look at them.", "It was the only thing that she still got up for."] } },
    { id: 'keziah', label: 'Ask the boys\' mother', hint: 'She loses half a day\'s pay to come here.',
      effects: [{ honor: 4 }, { commons: 3,
      why: "You asked the one who has to live with it." }, { keepers: -2,
      why: "The priest had told the widow to send Mab Kettle away." }],
      outcome: `Her arms are blue up to the shoulder. "I know whose mother she is," says Keziah Moss. "Mab told me herself, the day after the hanging. Her hands had nothing to do any more, she said. I have three boys. Can I go? They take it out of my pay."`,
      council: { warden: ["She'll know more about it than the uncle does. Mothers usually do.", "She can't know whose mother the old woman is. It will break her heart.", "Mab Kettle had told her on the very first day."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the fool
decision({
  id: 'fools_joke', kind: 'petition', act: [1, 2], title: 'Your fool is making fun of you', scene: 'feast', speaker: 'petitioner', speakerName: 'Midge, your fool',
  when: S => S.t >= 4,
  text: S => `Midge, your fool, has put a kitchen sieve on her head like a crown, and now she is you. She does your walk and your voice in front of the whole hall. ` +
    (S.dread >= 40 ? `She sits down, and everybody in the front row pretends to be too frightened to chew. ` : S.res.gold < 40 ? `She picks up a silver spoon, asks what it cost, and quickly puts it back. ` : `She says "I see" just as you say it when you don't understand a word. `) +
    `Lord Denholm laughs until he slides off his chair.\nThen they remember that you are sitting there. The laughing stops. Three hundred people turn and look at you.`,
  options: [
    { id: 'laugh', label: 'Laugh with them', hint: 'You can take a joke. Three hundred people will see it.',
      effects: [{ commons: 5 }, { dread: -5 }, { lords: -3,
      why: "A fool is allowed to say what they aren't." }], hidden: [{ later: 'fools_husband', in: 2 }],
      outcome: `You laugh, and it comes out just as she did it a minute ago, with the same little snort. That finishes them. Lord Denholm has to be carried outside. For a month people do your snort behind your back. The kitchen boys do it to your face.`,
      council: { whisperer: ["They'll like you better for it, and they'll be a little less afraid of you.", "They'll respect you for it, and that will be the last joke about you.", "Until tonight nobody had known that jokes about you were allowed."] } },
    { id: 'answer', label: 'Stand up and imitate her', hint: 'You have watched her too. You may hit something that hurts.',
      effects: [{ lords: 5 }, { honor: 2 }, { commons: -3,
      why: "The servants saw her face, and they didn't laugh." }], hidden: [{ later: 'fools_husband', in: 2 }],
      advocate: 'whisperer', outcome: `You do her walk and her elbows. You do how she always turns around so that she can see the door. It's good, and the lords roar with laughter. Only Midge has stopped smiling. She hadn't known that anybody could see that.`,
      council: { whisperer: ["The lords will love it. I'm not so sure about her.", "She'll love it. A fool likes it when somebody plays along.", "She has a reason for watching that door."] } },
    { id: 'kitchens', label: 'Send her to the kitchen', hint: 'No more jokes at your table. She can peel turnips.',
      effects: [{ dread: 5 }, { lords: 3 }, { commons: -5,
      why: "She had said aloud what everybody thinks, and she was punished for it." }],
      outcome: `Dinner is quiet now. You can hear the lords swallow. On the third evening you hear something else, through the floor: the whole kitchen, twenty people, howling with laughter. At your table everybody looks very hard at his peas.`,
      council: { marshal: ["Nobody will laugh at you at dinner again. They'll do it somewhere else.", "That will be the end of it. Without the hall she's only a girl with a sieve.", "There were twenty people in the kitchen who had never been allowed to watch her before."] } },
  ],
});
decision({
  id: 'fools_husband', kind: 'chain', small: true, title: 'A husband comes for your fool', scene: 'hall', speaker: 'petitioner', speakerName: 'Marl Kinch, a horse dealer',
  text: (S, c) => `Marl Kinch, a horse dealer, is a friendly man in a good coat. He has come to fetch his wife, who ran away from him three years ago. There's no hurry, he says. She can finish her supper.\nHis wife is Midge, your fool, who made the whole hall laugh at you. ` +
    (c.k === 'answer' ? `Now you know why she always stood where she could see the door. ` : `She is hiding behind a cupboard, and it isn't a joke. `) + `She is shaking. But the law says that a wife belongs in her husband's house.`,
  options: [
    { id: 'law', label: 'Give her back to him', hint: 'The law is on his side. She is afraid of him.',
      effects: [{ lords: 6,
      why: "The law has been kept, even where it hurts." }, { keepers: 4,
      why: "She had made her vow in front of a priest." }, { commons: -7 }, { honor: -3 }],
      outcome: `She fetches her bundle. At the door he takes her arm above the elbow, and she matches her step to his at once, like somebody who has practised it. The people in the hall look at their plates. Nobody tells a joke there for a long time.`,
      council: { chancellor: ["The lords will say that the law is the law. The servants won't look you in the eye.", "It's a matter between husband and wife. In a week nobody will talk about it.", "Three hundred people had seen her shake when he came in."] } },
    { id: 'buy', label: 'Buy her freedom', hint: 'He deals in horses. He will name a price.',
      effects: [{ gold: -50, scale: true }, { commons: 5, why: "The hall got its fool back." }, { lords: -2,
      why: "If you buy wives free, whose wife is next?" }],
      advocate: 'chancellor', outcome: `He takes the money and gives you a receipt with her name on it. Midge nails it to the wall of her room. On feast days she reads it to the hall in his voice: "One mare, small, bites." He never dares to come back.`,
      council: { chancellor: ["He'll take it. That man has a price for everything.", "He'll take the money, and next year he'll be back for more.", "Midge read his receipt aloud so often that he couldn't show his face here again."] } },
    { id: 'do_him', label: 'Let her play him to the hall', hint: 'Her husband, as she knows him, in front of everybody. If she dares.',
      effects: [{ commons: 7,
      why: "Half the hall has known a man like that." }, { dread: 3 }, { lords: -6,
      why: "A wife put her husband on trial at dinner." }, { keepers: -3,
      why: "The priests say that what happens in a marriage is nobody's business." }],
      advocate: 'warden', outcome: `At first her voice shakes. She plays him coming home at night, putting down his keys, and being friendly. Nobody laughs. Now every person in the hall knows what happened in that house, and Marl Kinch has to walk past all of them to get out.`,
      council: { warden: ["She's frightened to death. But I have never seen her fail in front of a full hall.", "She can't do it. She's shaking too much to hold a spoon.", "She had always been shaking before she began. Nobody had ever noticed."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the taster
decision({
  id: 'taster_resigns', kind: 'petition', act: [1, 2], title: 'Your food taster wants to quit', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Mungo Lisle, your food taster',
  when: S => S.t >= 3,
  text: `For sixteen years Mungo Lisle has tasted every dish before your family eats it, in case it's poisoned. Now he wants to quit. It isn't because of the poison. He was never afraid of that.\n"It's the one bite," he says, close to tears. "One bite of the goose. One bite of the plum cake. Then they carry it away, and I hear you finishing it." But without him, any dinner could be your last.`,
  options: [
    { id: 'plate', label: 'Give him the whole dinner', hint: 'He stays. For you there will be something simple.',
      effects: [{ gold: -12, scale: true }, { lords: 3,
      why: "They eat from the same kitchen, and it's safe." }, { commons: 2,
      why: "The whole town loves the story of the ruler and the egg." }],
      outcome: `He eats all of it with his eyes shut, and wipes the plate with bread. Then he tells you that it was perfectly safe. You have an egg. On Tuesday you have an egg again. By Friday you know everything about eggs.`,
      council: { chancellor: ["He'll stay for life. It will cost us one good dinner every day.", "He'll want it for a week. Nobody can eat like that for long.", "He had sixteen years of dinners to catch up on."] } },
    { id: 'go', label: 'Let him go', hint: 'Nobody tastes your food any more.',
      effects: [{ commons: 3, why: "His pies are very good." }, { gold: 12, scale: true }, { lords: -3,
      why: "They eat at your table too, and somebody always took the first bite." }], hidden: [{ later: 'three_hams', in: 3 }],
      outcome: `He opens a pie shop by the castle gate, pays you rent, and is a happy man. You look for a new taster. Only one person applies, a thin man. He wants to know if he would be told beforehand which dishes are poisoned.`,
      council: { whisperer: ["He'll be happy. And by evening the whole town will know that nobody tastes your food.", "We'll have a new taster by Monday. There are always people who need work.", "Everybody in town knows what happens to a taster on a bad day."] } },
    { id: 'pot', label: 'Eat from the servants\' pot', hint: 'Whoever wants to poison you would have to poison two hundred.',
      effects: [{ commons: 6 }, { honor: 2 }, { lords: -6 }], hidden: [{ later: 'three_hams', in: 3 }],
      advocate: 'marshal', outcome: `You eat stew at the long table, between a stable boy and a man who cleans drains. At first nobody can swallow, they're so nervous. On the third day the stable boy asks if you want that bone. A week later the lords send down to ask what's so funny.`,
      council: { marshal: ["Nobody poisons a pot for two hundred. But your lords will sit upstairs without you.", "Within a week the lords will eat down there as well. They do whatever you do.", "The lords came as far as the door. Then they saw where the drain man was sitting."] } },
  ],
});
const noBaron = S => flag(S, 'ulric_dead') || flag(S, 'ulric_jailed');
decision({
  id: 'three_hams', kind: 'chain', small: true, title: 'One of these hams is poisoned', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Mungo Lisle, your old food taster', setup: S => (status(S, 'varkald') && status(S, 'merrow') ? {} : null),
  text: S => `Mungo Lisle used to taste your food for poison, until you let him go. He has come running from his pie shop. On Monday a gentleman asked him which poison nobody can taste in a ham. Mungo told him.\nSince Monday, three hams have arrived for you as presents. One is from Lord Farrant. One is from Lady Ysolde, who owns the bank. One is from ${noBaron(S) ? 'Runa Varkald, the Baron\'s ' + (flag(S, 'ulric_dead') ? 'widow' : 'wife') : 'Baron Ulric, your neighbour'}.`,
  options: [
    { id: 'burn', label: 'Burn all three', hint: 'And write to all of them how good it was.',
      effects: [{ dread: 2 }, { rel: 3, house: 'merrow', why: "Lady Ysolde loved your letter." }, { rel: 3, house: 'varkald',
      why: "Nobody had ever praised their ham before." }],
      outcome: `For a whole day the castle smells wonderful, and every dog in town stands at the wall. You write three charming letters. All three givers are so pleased that each of them sends you another ham.`,
      council: { chancellor: ["It costs us three hams, and nobody is insulted.", "The guilty one will see that you're still alive, and he'll give himself away.", "None of the three had done anything wrong. Those hams were only hams."] } },
    { id: 'givers', label: 'Serve each giver his own ham', hint: 'Invite all three to dinner. Whoever won\'t eat has something to hide.',
      effects: [{ gold: -20, scale: true }, { lords: 4,
      why: "Lord Farrant says that it was the best dinner in years." }, { dread: 4 }],
      advocate: 'whisperer', outcome: S => `Lord Farrant takes two helpings. Lady Ysolde's clerk takes three. ${noBaron(S) ? 'Runa Varkald eats everything' : 'The Baron\'s herald eats everything'} and asks for the bone. A week later {whisperer}, your spy, finds the man who had asked about the poison. He's a rat catcher. Rats, he says, are very fussy eaters.`,
      council: { whisperer: ["They'll understand why they were invited. They'll be careful with you for a while.", "One of them won't touch his plate. Then we'll have him.", "There had never been any poison, at least not for you."] } },
    { id: 'mungo', label: 'Let Mungo taste them', hint: 'He would know the poison. It would be his last ham.',
      effects: [{ commons: 4,
      why: "The whole town tells the story of Mungo and the three hams." }, { grain: 8, scale: true,
      why: "The givers hear how much it was liked, and send more." }, { honor: -3 }],
      outcome: `Mungo says that he has to be sure, and pulls up a chair. By ten at night he is sure. He is also terribly sick. The doctor listens to his stomach. It isn't poison, he says. It's what happens to a man who eats three hams.`,
      council: { chancellor: ["He won't stop at one bite, {grace}. He has waited sixteen years for this.", "He'll take one bite of each, and then we'll know.", "One bite was exactly what he had been so unhappy about."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the orphans

decision({
  id: 'temple_school', kind: 'petition', act: [1, 2], title: 'A free school for your orphans', scene: 'shrine', speaker: 'sarn', speakerName: 'Sister Lucasta, from holy Sarn',
  when: S => S.t >= 4 && S.t <= 22 && !war(S, 'sarn') && !!status(S, 'sarn'),
  text: S => `Thirty orphans live in ` + (home(S) ? `your sister Liora's` : `the`) + ` house for the poor, in eight beds. Now Sister Lucasta has come from the holy city of Sarn with carts and cushions. The priests will feed the children, teach them to read, and give each of them a bed.\nBut in return they must serve the priests until they are thirty. And not all of them want to go. Kitty, who is seven, has just bitten Sister Lucasta's hand to the bone.`,
  options: [
    { id: 'send', label: 'Send them to the priests\' school', hint: 'A bed each, and enough to eat. Then twenty years of service.', agenda: 'sarn',
      effects: [{ grain: 14, scale: true, why: "There are thirty fewer to feed." }, { keepers: 6,
      why: "Thirty children will learn to serve the fire." }, { rel: 10, house: 'sarn', why: "Sarn gets thirty new pairs of hands." }, { commons: -5 }], hidden: [{ later: 'kitty_letter', in: 4 }],
      outcome: S => `Kitty sits in the last cart. At the gate she grabs the post and won't let go. ` + (home(S) ? `Liora` : `The housekeeper`) + ` has to pull her fingers off it, one by one, and tells her how lovely it will be. People stand along the street and watch. Nobody waves.`,
      council: { whisperer: ["Sarn will be grateful. People here won't like to see children taken away on carts.", "They'll be warm and fed. Every poor mother in town will be thankful to you.", "The poor mothers had seen the children's faces on the carts."] } },
    { id: 'school', label: 'Build them a school here', hint: 'You pay for a roof, a teacher and thirty beds.',
      effects: [{ gold: -60, scale: true }, { commons: 7 }, { honor: 3 }],
      advocate: 'whisperer', outcome: `The roof is on within two months. The only teacher you can find is Lum, a retired sergeant, and he knows three things. Within a year all thirty can read a map, sharpen a knife, and swear in two languages. In the evenings their neighbours come to learn as well.`,
      council: { whisperer: ["It will cost us a lot, and people will love it. Finding a teacher will be harder.", "We'll pay for a roof, beds and a teacher, and within a month they'll all have run away.", "Kitty did run away, twice. Then Lum got out his maps, and she wanted to hear the rest."] } },
    { id: 'no', label: 'Keep them as they are', hint: 'Thirty children in eight beds, and you have to feed them.',
      effects: [{ commons: 4,
      why: "Nobody has to wave goodbye to a cart full of children." }, { keepers: -5,
      why: "The priests had offered to do it for nothing." }, { rel: -5, house: 'sarn',
      why: "They had sent carts and cushions, and got a bitten hand." }, { grain: -6, scale: true }],
      outcome: `Sister Lucasta drives away and leaves you the cushions. That night it rains in, and the thirty sleep in one heap. In the morning a baker stands at the door, holding his thumb. He and his wife would like to adopt one of them. The one who bit him.`,
      council: { whisperer: ["The poor will be glad. In Sarn they'll say that you let orphans lie in the rain.", "Sarn will have forgotten it in a week. What are thirty orphans to a holy city?", "Sister Lucasta came home with empty carts, and she showed everyone her hand."] } },
  ],
});
decision({
  id: 'kitty_letter', kind: 'chain', small: true, title: 'Thirty letters, all the same', scene: 'window', speaker: 'none',
  text: `Last year you sent thirty orphans to the priests' school in holy Sarn. Today each of them has written to you, beautifully: "I am well. I am warm. I like the porridge. Thank you for sending me." It is the same letter thirty times, down to the last comma.\nBut in one of them there are small tooth marks, each under a single letter. Read together, they say: FETCH ME. It is from Kitty, the girl who bit the priestess.`,
  options: [
    { id: 'fetch', label: 'Bring Kitty home', hint: 'Only she has asked. The other twenty-nine will watch her go.',
      effects: [{ gold: -15, scale: true }, { commons: 5,
      why: "Everybody in the poor streets has heard how she asked you." }, { rel: -7, house: 'sarn', why: "They want to know how you knew." }, { keepers: -3,
      why: "You took a pupil away from a holy school." }],
      outcome: `Kitty comes home with clean fingernails. She says thank you to everybody, even to doors, and sleeps with her hands on top of the blanket. In the seventh week the baker's boy steals her bun, and she bites him. The whole house celebrates with a cake.`,
      council: { whisperer: ["Sarn will ask how we knew. From now on they'll read every letter twice.", "Sarn will be glad to lose her. She's the one who bites.", "It wasn't about Kitty. The priests don't like it when somebody can see what is behind their letters."] } },
    { id: 'visit', label: 'Go there and see for yourself', hint: 'Three weeks on the road. They will know that you are coming.',
      effects: [{ rel: 6, house: 'sarn',
      why: "The holy city is proud that you came to see its school." }, { honor: 4,
      why: "You went to look, for the sake of one small girl." }, { lords: -4,
      why: "You were away for three weeks, and they had to wait." }],
      outcome: `There is a bed for each of them, and the porridge is good. "Are you happy here?" you ask. "Yes, thank you," say thirty voices at the same moment. Kitty says it too. But behind Sister Lucasta's back she shows you all her teeth. You ride home without her.`,
      council: { warden: ["They'll show you clean beds and clean faces. You won't learn much more than that, child.", "You'll see at once what is wrong. Little ones can't keep a secret.", "The priests had known for three weeks that you were coming, and the children had practised the answer."] } },
    { id: 'file', label: 'Believe the letters', hint: 'Thirty children say that they are warm and have enough to eat.',
      effects: [{ keepers: 4, why: "You didn't ask any questions." }, { rel: 5, house: 'sarn',
      why: "They had wondered if you would ask questions." }, { grain: 8, scale: true }, { commons: -4,
      why: "The maid had seen the tooth marks, and she told her street." }],
      advocate: 'chancellor', outcome: `At midsummer thirty more letters come, and thirty more at New Year. The words are the same, and the handwriting gets better every time. You hold the last bundle up to the window, one letter after another, and look for tooth marks. You don't find any.`,
      council: { whisperer: ["Sarn will be pleased. But the maid who brought that letter in can read, too.", "She's homesick. In a few months she'll write that she has made friends.", "She did write again. It was the same letter as all the others, only without the tooth marks."] },
      advice: { chancellor: "Thirty letters say that they're well, {grace}. Only one of them has been chewed." } },
  ],
});

// ---------------------------------------------------------------------------------------- the barns
decision({
  id: 'locked_granary', kind: 'petition', act: [1, 2], title: 'Lord Garrick\'s locked barns', scene: 'village', speaker: 'petitioner', speakerName: 'Moll Kite, from the poorest street',
  when: S => S.t >= 2 && (S.res.grain <= 25 || winter(S)),
  text: `People in your capital are hungry. Just outside the town stand Lord Garrick's barns, full of barley. He won't sell a single sack before the end of the month, when the price goes up.\nTonight two hundred people have come to his wall with torches. In front stands Moll Kite, with a baby on one arm and a crowbar in her hand. "You can smell it from the road!" she shouts. If you don't do something, she will.`,
  options: [
    { id: 'seize', label: 'Break open the barns', hint: 'Bread tonight. But every one of your lords has a barn.',
      effects: [{ grain: 18, scale: true }, { commons: 8 }, { lords: -11 }],
      advocate: 'marshal', outcome: `Moll Kite goes in first, shouting, and comes out silent. There is one row of sacks, all along the front. Behind it there are only boards, painted yellow like barley. Lord Garrick has come down from his wall. "Now you know," he says. He is as poor as she is.`,
      council: { marshal: ["They'll have bread tonight. Tomorrow every lord will put a second lock on his barn.", "There'll be enough in there for the whole winter. The lords will complain and get over it.", "Lord Garrick had painted those boards so that nobody would know. And every lord saw you break down his door."] } },
    { id: 'buy', label: 'Buy the grain with a bank loan', hint: 'He gets his high price. You will owe the Merrow Bank more.', agenda: 'merrow',
      effects: [{ grain: 24, scale: true }, { debt: 70 }, { lords: 6,
      why: "You paid a lord his price, and you left his door alone." }, { rel: 4, house: 'merrow' }], hidden: [{ later: 'garrick_boards', in: 1 }],
      outcome: `Lord Garrick takes the bank's money with both hands. But he won't let your drivers into his barns. He carries out every sack himself, all night long, in his good coat, a man of sixty, and he shuts the door behind him each time. By morning there is bread.`,
      council: { chancellor: ["The town will eat, and the lords will be content. But the bank will want interest.", "Everybody wins. The town eats, nobody is robbed, and a loan like this is soon paid back.", "The Merrow Bank takes fourteen percent. At that price nothing is soon paid back."] } },
    { id: 'dine', label: 'Make him dine in front of them', hint: 'A table in the road and two empty plates, until he sells.',
      effects: [{ grain: 9, scale: true }, { commons: 6 }, { honor: 2 }, { lords: -5,
      why: "You made one of them a show for the poor." }], hidden: [{ later: 'garrick_boards', in: 1 }],
      advocate: 'chancellor', outcome: `You have a table put in the road, and you invite him to dinner. There is no dinner. He has to sit, because you are sitting. Two hundred hungry people watch. At three in the morning his stomach growls so loudly that the baby wakes. He sends for the key.`,
      council: { chancellor: ["He can stand being hated. He can't stand being stared at. He'll sell us something, but not much.", "He'll sit there until breakfast and smile. That man has no shame at all.", "He was ashamed of something, and two hundred people were looking at him."] } },
  ],
});
decision({
  id: 'garrick_boards', kind: 'chain', small: true, title: 'What was in Garrick\'s barns', scene: 'bedroom', speaker: 'petitioner', speakerName: 'Lord Garrick, by the back stairs',
  text: `Last season a hungry crowd stood at Lord Garrick's locked barns. Now he has come up your back stairs at night, to tell you why he wouldn't open them. The barns were never full. Behind one row of sacks there were only boards, painted yellow.\nHe has had nothing for two years. "They all think that I'm a monster," he says. "Please don't tell them that I'm a beggar." If the bank hears of it, it will take his land.`,
  options: [
    { id: 'keep', label: 'Keep his secret', hint: 'People will go on hating him. You will have to help with that.',
      effects: [{ lords: 7,
      why: "He tells his friends that you can be trusted with trouble." }, { loyalty: 3, seat: 'chancellor', why: "He likes a ruler who can keep quiet." }, { honor: -2, why: "You lied in the market square." }, { commons: -2,
      why: "They saw you shout at him, and do nothing else." }],
      outcome: `On Sunday you shout at him in the market square, in front of everybody, and call him a greedy old man. He sneers at the crowd. He is very bad at sneering. That night he sends you a cheese to thank you. It's a small one.`,
      council: { chancellor: ["He'll be true to you for life. And the other lords will notice that you can keep quiet.", "A secret like that lasts a week. Then everybody will ask why you hid it from them.", "Hardly anybody knew, and Lord Garrick had painted the boards himself."] } },
    { id: 'tell', label: 'Tell the town that he is poor', hint: 'It is the truth. He has begged you not to say it.',
      effects: [{ commons: 5 }, { honor: 3, why: "Nobody is hated for a lie any more." }, { lords: -7,
      why: "They wonder what you would tell people about them." }],
      advocate: 'whisperer', outcome: `In the morning there is a loaf of bread on his wall. Later there is an onion. Then Moll Kite, who wanted to break down his doors, comes with her baby and a hot pie, and hammers on them. He hides behind the boards until dark.`,
      council: { whisperer: ["The hungry will forgive him. He won't forgive you, and neither will his friends.", "They'll be back with their torches. He let them starve at his wall, for a lie.", "They all knew what an empty cupboard looks like, and what people do to hide one."] } },
    { id: 'lend', label: 'Lend him seed for his fields', hint: 'He has land, and nothing to sow. It may take him years.',
      effects: [{ grain: -10, scale: true }, { gold: -15, scale: true }, { lords: 6,
      why: "You helped one of them, and you didn't talk about it." }, { commons: 3 }],
      outcome: `He pulls the plough himself, by moonlight, so that nobody will see it. Everybody sees it. A whole village stands behind the hedge in the dark and keeps quiet. When he comes out the next night, somebody has left a horse in his field.`,
      council: { chancellor: ["It will take him years to pay it back. But he will, and the lords won't forget it.", "That's good seed thrown away. The man has never touched a plough in his life.", "He hadn't. But the whole village was watching over the hedge, and they left him a horse."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the silver
decision({
  id: 'deep_vein', kind: 'petition', act: [1, 2], title: 'Silver under a bad roof', scene: 'mine', speaker: 'petitioner', speakerName: 'Kester Rudd, a miner',
  when: S => S.t >= 6 && owns(S, 'cinderfell'), setup: () => ({ p: 'cinderfell' }),
  text: `Kester Rudd, a miner, has taken you deep under the hill behind {p}, your capital. His men have found silver. It is as thick as his arm, and it runs straight into the rock. They all get a share, and they can't stop grinning.\nThen he lays your hand on one of the beams that hold up the roof. It is humming. "That's the weight of the hill," says Kester. Twenty-seven men work down here.`,
  options: [
    { id: 'dig', label: 'Tell them to dig now', hint: 'They want to. You\'ll all be rich within a year, if the roof holds.',
      effects: [{ commons: 2, why: "The miners will get their share." }, { do: 'roll', odds: 0.6, win: 'vein_silver', lose: 'vein_fall', in: 1, why: 'If the roof holds, there is silver. If it doesn\'t, there are men under it.' }],
      outcome: `The men cheer, but quietly, and they look up at the roof while they do it. On the way out Kester shows you his son Nye, who is fourteen. Nye is small, so he works at the very front, where it's narrow.`,
      council: { marshal: ["It may hold, and it may not. If it doesn't, we'll be digging for men."] } },
    { id: 'shore', label: 'Build a stronger roof first', hint: 'Then the mine is yours and safe. Until it\'s done, nobody gets paid.',
      effects: [{ mat: -22, scale: true }, { commons: -3 }, { grant: 'mine', p: 'ctx', sure: true }],
      advocate: 'marshal', outcome: `It takes a season and every oak in the lower forest, and the men curse you for each of them. Then Kester lays your hand on one of the new beams, and nothing moves. "Now she's only a hill," he says. From then on the silver comes up every week.`,
      council: { marshal: ["They'll curse us now. Next year they'll all still be alive to do it.", "By the time those beams are in, half the men will have gone to look for other work.", "Nobody walks away from silver that is as thick as his arm."] } },
    { id: 'bank', label: 'Let the bank\'s engineers dig', hint: 'They have iron beams and pumps. The Merrow Bank keeps the plans.', agenda: 'merrow',
      effects: [{ gold: 90, scale: true, sure: true }, { debt: 60,
      why: "The pumps and the iron beams are on the bill." }, { rel: 6, house: 'merrow',
      why: "The bank likes to know what is under a hill." }, { commons: -4,
      why: "Your own miners had to stand there and watch." }],
      outcome: `They come with a pump and iron beams, and nobody is hurt. In the evenings the engineers draw a plan. Before they leave, {whisperer}, your spy, gets a look at it. It goes far past the silver. It shows every tunnel that leads under your castle.`,
      council: { chancellor: ["Nobody will be hurt. But afterwards the bank will know that hill better than we do.", "They have iron and we have wood. They'll bring up the silver, take their share and go home.", "Somebody had told them to draw the whole hill, and your castle stands on it."] } },
    { id: 'close', label: 'Close the mine', hint: 'Nobody will die in it. Every man here knows what he is losing.',
      effects: [{ honor: 3, why: "You put their lives above your silver." }, { commons: -5 }],
      outcome: `They brick it up. On Sundays the miners' families walk up the hill with bread and cheese and sit down on top of the silver. They show their children where it runs. By spring somebody has planted a row of flowers along it, exactly as wide as a man's arm.`,
      council: { whisperer: ["They won't thank you. Nobody ever sees the accident that didn't happen.", "They have wives. The wives will thank you, and louder than the men complain.", "The wives had already been down there to look at the silver."] } },
  ],
});
decision({
  id: 'vein_silver', kind: 'chain', small: true, title: 'The mine has gone quiet', scene: 'mine', speaker: 'petitioner', speakerName: 'Kester Rudd, a miner',
  text: `Last season you let the miners dig under a humming roof, and it held. Now there is a heap of silver on your table. Kester Rudd, who leads the miners, has bought a hat. His men have each bought a cow, on credit, because there is more silver, ninety feet further in.\nBut something has changed. The beams have stopped humming, and Kester doesn't like it. "When she hums, I know what she's doing," he says. "Now I don't."`,
  options: [
    { id: 'stop', label: 'Stop while everybody is alive', hint: 'You keep this silver. They will have to give back the cows.',
      effects: [{ gold: 90, scale: true, sure: true }, { commons: -5 }, { honor: 3,
      why: "You didn't risk their lives a second time." }],
      advocate: 'chancellor', outcome: `Nothing falls down, and that is the trouble. Every payday the men work out what they would have had by now. "She'd have come down on you," Kester tells them. He can't prove it. He has had to sell the hat.`,
      council: { chancellor: ["We keep what we have. The men will count what they lost for the rest of their lives.", "They'll be content. They have more silver now than their fathers ever saw.", "They had already spent it. The cows were bought with the silver that is still in the rock."] } },
    { id: 'again', label: 'Send them further in', hint: 'More silver than the first time. It is more dangerous than the first time.',
      effects: [{ gold: 110, scale: true }, { commons: 4 }, { do: 'roll', odds: 0.4, win: 'vein_out', lose: 'vein_fall', in: 1, why: 'If the roof holds, they come up rich. If it doesn\'t, there are men under it.' }],
      outcome: `The men are glad. Kester takes off his new hat and puts it on your table. "I'll come back for that," he says. "It cost me eight pence." Then he goes to wake his son for the early shift.`,
      council: { marshal: ["He has worked in the rock all his life, and he's afraid. I think it will come down."] } },
  ],
});
decision({
  id: 'vein_out', kind: 'chain', small: true, title: 'The miners are too rich', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Lettice Rudd, a miner\'s wife',
  text: `You sent your miners in for the rest of the silver, and they came out alive. Now all twenty-seven are rich. They are at home all day, and their wives can't stand it.\nLettice Rudd, whose husband Kester leads them, has come in a new fur collar. "He gets up at five and sits in my kitchen with his hat on!" she says. "Find them a hole to dig, or I'll dig one for him."`,
  options: [
    { id: 'hole', label: 'Let them dig another mine', hint: 'There is no silver in the next hill, and all of them know it.',
      effects: [{ gold: 70, scale: true }, { commons: 6, why: "Twenty-seven families are happy again." }],
      outcome: `They go down at five in the morning and come up at six in the evening, black and happy. They find nothing, and they pay you every month for the right to look for it. Kester has carved ivy leaves into every beam. Lettice has her kitchen back.`,
      council: { chancellor: ["They'll pay us for the permit, find nothing, and be the happiest men in the country.", "There's nothing in that hill. In a month they'll be back here, and they'll blame us.", "They had silver. What they missed was getting up at five."] } },
    { id: 'wall', label: 'Let them repair your town walls', hint: 'They don\'t want any pay. They have only ever built downwards.',
      effects: [{ gold: 30, scale: true,
      why: "You had put this money aside for builders." }, { fort: 1, p: 'ctx' }, { commons: 2, why: "The wives have their kitchens back." }],
      advocate: 'marshal', outcome: `They begin with the bottom of the wall. Then they want to know what is under the bottom. In the end it's the best wall in the country. It goes up fourteen feet, and it goes down thirty, with stairs.`,
      council: { marshal: ["They know stone better than anyone. It will be a very good wall, and a strange one.", "They're miners. They've never built a wall. We'll have to pull it down and start again.", "They had spent their lives under roofs that they had built themselves. They don't build badly."] } },
    { id: 'rich', label: 'Tell her to live with it', hint: 'Her husband has earned his rest. More wives are waiting outside.',
      effects: [{ gold: 120, scale: true }, { commons: -6,
      why: "Twenty-seven wives tell the whole town what you said." }],
      outcome: `Three of the miners open inns, side by side, so that they have somewhere to be at five in the morning. The other miners drink there all day, and you do well out of the tax on beer. Lettice Rudd has had a lock put on her kitchen.`,
      council: { chancellor: ["They'll spend it all in this town, and we tax it. But those wives will hate you.", "They'll get used to it. In a month it will be quiet in every one of those kitchens.", "At five the next morning they were all up again, and looking for something to do."] } },
  ],
});
decision({
  id: 'vein_fall', kind: 'chain', small: true, title: 'Seven men are buried alive', scene: 'mine', speaker: 'petitioner', speakerName: 'Kester Rudd, who leads the miners',
  text: `You told the miners to dig, and this morning the roof came down. Seven of them are behind the fallen rock. They're alive. You can hear them knocking. One of them is Kester Rudd's son Nye, who is fourteen.\nTwenty men want to go in and dig them out. But the roof is still coming down, and Kester stands in their way. "They won't listen to me," he says. "You have to tell them no."`,
  options: [
    { id: 'dig', label: 'Let the twenty dig', hint: 'Twenty men under a falling roof, to save seven.',
      effects: [{ commons: 7, why: "You let them go in for their friends." }, { manpower: -3 }, { lords: -3,
      why: "They say that you let good men die for a few others." }],
      outcome: `By dawn they have made a hole as wide as a boy. Nye crawls out of it, and two men after him. Then the rest of the roof comes down. Kester holds his son by the shirt and counts the men who went in. He doesn't get to twenty.`,
      council: { marshal: ["They'll get some of them out. And some of the twenty will stay in there.", "Twenty strong men, taking turns. They'll have all seven out by breakfast.", "The roof was still moving. That's why Kester was standing in their way."] } },
    { id: 'no', label: 'Forbid it', hint: 'Nobody else will die. All of you will hear the knocking.',
      effects: [{ dread: 5 }, { honor: 5,
      why: "You gave the order that a father had to ask you for." }, { commons: -8, why: "Seven families know who forbade it." }],
      advocate: 'marshal', outcome: `They put down their shovels. Kester takes a hammer, goes up to the rock and knocks back, so that the seven know that somebody is there. He knocks the song that the miners sing on payday. He goes on all night. Toward morning nobody answers, and he goes on.`,
      council: { marshal: ["We'll save twenty men today, and not one of them will forgive you for it.", "They're miners. They know what a falling roof is, and they'll understand.", "They understood it. They could also hear their friends knocking."] } },
    { id: 'stonekin', label: 'Send for the Stonekin', hint: 'The best miners there are. Their mountains are two days away.', req: S => (!status(S, 'stonekin') || war(S, 'stonekin') ? 'The Stonekin wouldn\'t come if you called them.' : null),
      effects: [{ gold: -40, scale: true }, { rel: 6, house: 'stonekin',
      why: "They like it when somebody asks for their help." }, { commons: 3, why: "Six of the seven came home." }, { manpower: -1 }],
      outcome: `Five old women come down from the mountains with iron wedges. For an hour they only listen to the rock. Then they pull out a single stone. Six of the seven are alive. Nye is holding up the last one, and won't believe that he's dead.`,
      council: { marshal: ["If they have air for two days, the Stonekin will get them out. Maybe not all of them.", "Two days is too long. We'll be paying the Stonekin to dig up seven dead men.", "There was air behind the rock. And where twenty men would have moved a thousand stones, the Stonekin moved one."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the count
decision({
  id: 'the_count', kind: 'petition', act: [1, 2], title: 'Nobody has counted your people', scene: 'council', speaker: 'petitioner', speakerName: 'Nicodemus Lamb, a clerk',
  when: S => S.t >= 1 && S.t <= 12 && owns(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `Nicodemus Lamb, one of your clerks, has written a speech of thirty-seven pages. {marshal}, your marshal, is asleep by page five. On page twelve the clerk comes to the point. You know how many pigs there are in your country, because you tax them. But nobody has ever counted the people.\nHe wants to do it, with a mule, in a year. And your lords would have to show you how many people really live on their land.`,
  options: [
    { id: 'count', label: 'Let him count everybody', hint: 'A mule and a year\'s pay. The lords will have to open their books.',
      effects: [{ gold: -25, scale: true }, { manpower: 2,
      why: "Some of Lord Denholm's sixty men want to be soldiers." }, { lords: -5 }, { honor: 3,
      why: "Everybody is on your list now, the poor as well." }], hidden: [{ later: 'count_short', in: 4 }],
      advocate: 'chancellor', outcome: `He writes to you every week. "Reedwick, two hundred and twelve people. I was bitten by a dog," he writes. "Reedwick, two hundred and thirteen. The owner of the dog has come out from behind his door." On Lord Denholm's land he finds sixty men you had never heard of.`,
      council: { chancellor: ["We'll find people whom the lords have hidden from us. They won't enjoy it.", "He'll be back in a month, with half a list and a sick mule.", "He had been waiting for thirty years for somebody to say yes."] } },
    { id: 'grain', label: 'Count the grain instead', hint: 'It takes him a month. He would look into the lords\' barns.',
      effects: [{ grain: 15, scale: true }, { lords: -6 }],
      outcome: `He is back in a month with a list. Lord Denholm told him that he and his wife eat a cow and two hundred loaves every day. They live alone. That same evening some carts arrive from Lord Denholm, with grain that he had forgotten to mention.`,
      council: { chancellor: ["He'll find grain that the lords have hidden. They won't forgive him for it, or you.", "The lords keep honest books. It's a month's work for nothing.", "The books were very neat. They just said that two people ate two hundred loaves a day."] } },
    { id: 'self', label: 'Let the villages count themselves', hint: 'It costs nothing. You will have to believe what they write.',
      effects: [{ commons: 4 }, { lords: 3, why: "Nobody asked to see their books." }, { honor: -2,
      why: "Half the numbers on your list are made up." }],
      outcome: `The village of Candle Ford writes that it has six hundred people. Reedwick, which can't stand Candle Ford, writes eight hundred. Nether Ness, which isn't on any of your maps, writes: "Seven." Later that year a man walks thirty miles with another letter from Nether Ness. It says: "Eight."`,
      council: { whisperer: ["Every village will want to be bigger than the next one. We'll learn very little.", "They'll think that it's for a new tax, and write down half of everybody.", "Some of them thought so. But Reedwick wanted to be bigger than Candle Ford."] } },
  ],
});
decision({
  id: 'count_short', kind: 'chain', small: true, title: 'Fifty-six people are missing', scene: 'waste', speaker: 'petitioner', speakerName: 'Nicodemus Lamb, a clerk', setup: S => (owns(S, 'lastlight') ? {} : null),
  text: S => `Last year you sent the clerk Nicodemus Lamb to count your people. Now he is back. On the hill farms above {p}, your fort in the north, there should be three hundred and twelve people. He found two hundred and fifty-six.\nAll the missing ones lived along the same road. "The beds had been slept in," he says. "They had left the dogs." ` +
    (revealed(S) ? `You know where they are. They got up in the night and walked north, into the mist.` : `He would be so glad if you told him that he can't add.`),
  options: [
    { id: 'soldiers', label: 'Send him back with soldiers', hint: 'He doesn\'t want to go. But he knows every farm up there.',
      effects: [{ gold: -15, scale: true }, { honor: 4,
      why: "You didn't let them disappear without a question." }, { unrest: -4, p: 'ctx' }],
      advocate: 'marshal', outcome: `They find a farm that he had missed. An old woman is sitting there at a table that is laid for six. The others have only gone out for some air, she says. She has kept their dinner warm for so many weeks that nobody can tell what it was.`,
      council: { marshal: ["Fifty-six people don't just leave. We won't find them, but the others will see that we looked.", "They've gone over the hills because of the taxes. We'll find them within the week.", "People who run away from a tax take their dogs with them."] } },
    { id: 'big', label: 'Write down 312 all the same', hint: 'No questions and no panic. And the tax for 312 people.',
      effects: [{ gold: 30, scale: true, sure: true }, { lords: 5,
      why: "Nobody asks them how their people got lost." }, { honor: -5 }],
      advocate: 'chancellor', outcome: `In spring the hill farms pay the whole tax, for three hundred and twelve people. You ask how that is possible. Their neighbours have paid for those who are missing. They didn't want them to be in trouble when they come home.`,
      council: { chancellor: ["We'll get the full tax. I wouldn't ask who is paying it.", "It won't work. Nobody can collect a tax from fifty-six empty beds.", "The neighbours paid for the empty beds, out of their own pockets."] } },
    { id: 'names', label: 'Read out their names', hint: 'In the shrine at Lastlight. Then everybody will know about it.',
      effects: [{ commons: 6,
      why: "Their families had thought that nobody cared." }, { keepers: 3 }, { unrest: 6, p: 'ctx' }, { lords: -3,
      why: "Now every farmer in those hills wants to move south." }],
      outcome: `He reads them farm by farm, with their ages, like somebody reading out a bill. The shrine is full, and nobody coughs. When he has finished, he asks if he has left anybody out. Eight people put up their hands.`,
      council: { whisperer: ["They'll thank you for it. Afterwards they'll be a lot more afraid than they are now.", "It will calm them. People are only afraid of what they aren't told.", "There were eight more people missing, and until that evening nobody had added them up."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the wolves
decision({
  id: 'wolf_winter', kind: 'petition', act: [1, 2], title: 'The boy who pitied a wolf', scene: 'snow', speaker: 'petitioner', speakerName: 'Ned Lugg, a farmer\'s son',
  when: S => winter(S) && !revealed(S) && owns(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `Hungry wolves have come down to the farms at {p}, your farming valley. This week they have been in six barns. Last night one was among the calves, so Ned Lugg went in and shut the door behind him. He is fifteen, and a little slow.\n"The wolf was so frightened," says Ned. His father rolls up the boy's sleeve, and you see his arm. "Next time it'll be somebody smaller," says the father. "Do something."`,
  options: [
    { id: 'hunt', label: 'Let your lords hunt the wolves', hint: 'Forty horses, across fields where the winter wheat is growing.',
      effects: [{ lords: 8 }, { grain: -10, scale: true }, { commons: -3 }],
      outcome: `The lords have a wonderful day. They kill seven wolves, two of their own dogs, and a cow that Lord Farrant took for something else. They have also ridden across every field in the valley. Some farmers come to ask you if they could have the wolves back.`,
      council: { marshal: ["The lords will love it. The farmers will spend the spring looking at hoofprints.", "One good day with horses and dogs, and the valley is rid of them.", "Forty horses make a lot of noise. Most of the wolves had left before breakfast."] } },
    { id: 'bounty', label: 'Pay a penny for every wolf\'s ear', hint: 'The farmers do the hunting. You only get to see the ears.',
      effects: [{ gold: -25, scale: true }, { commons: 6 }],
      advocate: 'marshal', outcome: `By spring you have paid for six hundred ears. There were never more than sixty wolves. But the valley is quiet now. One night you ride through the middle of a village, and not one dog barks at you. There are no dogs left.`,
      council: { marshal: ["We'll get our ears. I only wonder what some of them will have belonged to.", "It won't cost us much. There can't be more than sixty wolves out there.", "A dog has two ears as well, and on a table they look just like a wolf's."] } },
    { id: 'feed', label: 'Feed the wolves', hint: 'Dead horses, left at the edge of the forest all winter.',
      effects: [{ mat: -6, scale: true }, { rel: 9, house: 'hollin',
      why: "The forest people say that a hungry neighbour should be fed." }, { commons: -3 }, { lords: -4 }, { honor: 2,
      why: "You listened to a boy whom nobody listens to." }],
      outcome: `The farmers say that it's a waste of meat, and the lords say that it's an insult. But the wolves come as far as the dead horse, eat, and go home again. Nobody loses another calf. Ned sits up there most evenings. He has given all of them names.`,
      council: { whisperer: ["It will work, and nobody will thank you for it. Except the forest people of Hollin.", "It will only bring more of them. By February every wolf in the north will be here.", "The wolves had only come down because they were hungry. Now they weren't."] } },
    { id: 'fire', label: 'Ring the farms with magic fire', hint: 'No blood at all. But the forest people of Hollin hate that fire.', agenda: 'sarn',
      effects: [{ ember: -2 }, { commons: 7 }, { keepers: 5 }, { rel: -5, house: 'hollin',
      why: "They never use that fire, and they can see yours from the forest." }],
      outcome: `The priests carry the magic fire out in iron baskets. All over {p} the snow slides off the roofs. The wolves sit at the edge of the light and howl, and people bring out chairs to listen. The forest people send your last letter back unopened.`,
      council: { whisperer: ["The farmers will love it. The forest people will see the light, and they won't forget it.", "It hurts nobody, not even the wolves. The forest people will have forgotten it by spring.", "The forest people put out their own magic fire long ago. They had a reason for it."] } },
  ],
});

wall({ who: 'the camp', when: S => chose(S, 'names_on_roll') === 'no', text: 'The refugees whom you turned away have left their camp. On the school door there is a note: "We have gone."' });
wall({ who: 'the patrol', when: S => chose(S, 'lost_patrol') === 'let' && chose(S, 'patrol_mother') !== 'fetch', text: 'The five soldiers who came back from the snow without Noll Kemp stand together. Nobody wants to stand next to them.' });
wall({ who: 'Kester', when: S => chose(S, 'vein_fall') === 'no', text: 'Kester Rudd lost his son in your mine. He stands at the far end, knocks on the stone, and listens.' });
wall({ who: 'Godric', when: S => chose(S, 'cousin_crown') === 'hang', text: 'The ducks of your cousin Godric, whom you hanged, are sitting along the north wall. The soldiers walk around them.' });
wall({ who: 'Mab', when: S => !!chose(S, 'nurses_son'), text: 'Mab Kettle, your old nurse, has come up without being asked. She goes from soldier to soldier and does up their collars.' });
wall({ who: 'Nesta', when: S => chose(S, 'beacon_daughter') === 'both' && chose(S, 'beacon_false') !== 'law', text: 'Old Nesta Loy, who keeps the warning fire, has carried Lionel up here on her back. They are arguing about the wood.' });
wall({ who: 'Midge', when: S => ['do_him', 'buy'].indexOf(chose(S, 'fools_husband')) >= 0, text: 'Midge, your fool, is playing Lord Denholm putting on his helmet. All along the wall the soldiers are laughing.' });
wall({ who: 'Ned', when: S => chose(S, 'wolf_winter') === 'feed', text: 'Ned Lugg, the boy who was sorry for the wolves, has brought one along on a rope. He says it\'s a dog.' });
wall({ who: 'Kunz', when: S => chose(S, 'sausage_truce') === 'let', text: 'Kunz, the Baron\'s cook, who fed both armies at one table, is frying sausages up here. Tonight they cost nothing.' });
wall({ who: 'Garrick', when: S => chose(S, 'garrick_boards') === 'tell', text: 'Lord Garrick, who was ashamed of being poor, is sharing a pie with Moll Kite. She has brought her crowbar.' });
