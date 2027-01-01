// Act I, the Small Crown: the bridge, the bank, the Baron, the dragon, and who sits where at the Feast.
// The family and the fire are in spine.js, the north in north.js, and who did it in council.js.
import { decision, wall } from '../events.js';
import { flag, who, chose, seen, rel, status, owns } from '../data/storylib.js';

const atWar = (S, h) => status(S, h) === 'war';
const free = (S, h) => ['peace', 'truce', 'war'].indexOf(status(S, h)) >= 0;
const T = S => (S.traitor && S.traitor.seat) || 'chancellor';

// Red Corwin has asked for the marshal's chair before, and did not get it
const refused = S => !!chose(S, 'new_marshal') && chose(S, 'new_marshal') !== 'corwin';
const led = S => (who(S, 'marshal') ? 'They follow the orders of your marshal.' : flag(S, 'own_host') ? 'They follow your own orders.' : 'They have just lost their marshal.');

// ------------------------------------------------------------------- the bridge
decision({
  id: 'harrow_bridge', kind: 'story', title: "The Baron's men on your bridge", scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  trigger: S => S.t === 1,
  text: S => `Soldiers of your neighbour, Baron Ulric, have taken Harrow bridge, on the road to your farming valley. They have put up a table on your side, and every farmer who wants to cross has to pay.` + ({
    wear: ` Their sergeant asks you if the chain is comfortable.`,
    link: ` Their sergeant has half a chain link on a string around his neck.`,
    forge: ` Their sergeant says that the Baron wants his iron chain back.`,
  }[chose(S, 'toll_chain')] || ``) + `\nBehind the table there are spears. In front of it your farmers wait with their carts, in the rain. All of them have turned around to see what you will do.`,
  options: [
    { id: 'clear', label: 'Attack, and clear the bridge', hint: 'Your first battle. Sir Brannoch will tell you what to do.',
      effects: [{ do: 'battle', foe: 'varkald', at: 'harrowdale', win: 'bridge_won', lose: 'bridge_lost', size: 0.7, kind: 'bridge', why: 'If you win, the road is free, and their toll box is yours. If you lose, you lose soldiers, but no land.' }, { rel: -6, house: 'varkald', why: "You have attacked his soldiers." }], hidden: [],
      advocate: 'marshal', advice: { marshal: "It's a small fight, {grace}. You'll never get a better one to learn on." },
      outcome: `Just before it starts, it's so quiet that you can hear the river, and somebody's cow. Then everyone is running, and so are you.` },
    { id: 'pay', label: 'Pay the toll', hint: 'Nobody dies today. But it is your own bridge.',
      effects: [{ gold: -20 }, { lords: -5,
      why: "Their new ruler has paid to use a bridge that belongs to the crown." }], hidden: [{ flag: 'toll_paid' }],
      advocate: 'chancellor', outcome: `You count the money out onto the table. The sergeant gives you a receipt and wishes you a good harvest. Not one of the farmers will look at you. All the way home you go over the soldiers' faces in your mind, so that you will know them again.`,
      council: { chancellor: ["It's only twenty gold, {grace}. But your lords will be ashamed of it.", "It's only twenty gold, {grace}. By tomorrow nobody will talk about it any more.", "All those farmers went home and told what they had seen."] } },
    { id: 'cards', label: 'Play cards with their sergeant', hint: 'You might make a friend. The farmers still can\'t cross.',
      effects: [{ rel: 7, house: 'varkald',
      why: "The Baron laughed when he heard it. He would have liked to play too." }, { commons: -4,
      why: "It rained on them and on their barley, and you were playing cards." }], hidden: [{ flag: 'toll_cards' }, { later: 'toll_cards_debt', in: 3 }],
      outcome: `You sit down in the rain and play until dark. The sergeant is called Piers, and his face tells you every card he has. The farmers go home the long way round. By the end you have won his coat, with all its buttons, and he still owes you.`,
      council: { whisperer: ["He'll lose, and then he'll owe you something. That could be useful one day.", "He's only a sergeant. You will never hear of him again.", "He always pays what he owes, even if he has to walk all night to do it.", 'toll_cards_debt'] } },
  ],
});
decision({
  id: 'bridge_won', kind: 'chain', title: 'You have won the bridge', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `It was over in less time than breakfast, and you have won. Seven men are dead. Three of them are yours, and you talked to one of those three this morning.\nThe Baron's toll box is still standing on the table, full of your farmers' money. Under the table lies his sergeant, Piers, with a broken leg. And the farmers are still waiting in line, because nobody has told them that they can go.`,
  options: [
    { id: 'give', label: 'Give the farmers their money', hint: "Nobody can prove what he paid. You'd have to trust them.",
      effects: [{ commons: 8,
      why: "Nobody has ever given them anything back before." }], hidden: [{ flag: 'bridge_won' }],
      outcome: `They come to the table one at a time and say what they paid, and nobody asks them to prove it. When the last cart has gone, there are still four pennies in the box. Somebody took less than his share. You never find out who it was.`,
      council: { chancellor: ["Most of them will tell you the truth, {grace}. They know each other.", "Every one of them will say that he paid double.", "They had to say it out loud, in front of their neighbours."] } },
    { id: 'keep', label: 'Keep it for your castle wall', hint: 'There is a hole in the wall, and the Baron knows it.',
      effects: [{ gold: 40 }, { lords: 3,
      why: "A strong wall is good for everybody who owns something." }, { commons: -3 }], hidden: [{ flag: 'bridge_won' }],
      outcome: `It will buy a lot of stone. The farmers stand at the side of the road and watch their money go past them on a cart. You can see them working out how much of it was theirs.`,
      council: { marshal: ["We'll have a better wall. And the farmers will know who paid for it.", "The farmers won't mind, {grace}. The wall protects them too.", "It was their own money, and they had to stand there and watch it go."] } },
    { id: 'home', label: 'Send the sergeant home', hint: 'With his leg set, and half of the money, so that nobody punishes him.',
      effects: [{ honor: 5 }, { rel: 6, house: 'varkald' }, { gold: 20 }], hidden: [{ flag: 'bridge_won' }, { flag: 'piers_home' }],
      outcome: `He goes home on a cart, with the box on his knees. He doesn't thank you. He gives you a warning instead. "Next time the Baron will come himself. Listen for the singing. If he sings all night, he has made up his mind to fight."`,
      council: { whisperer: ["The Baron will like you for it. He thinks a lot of people who are fair.", "The Baron will laugh at us. Nobody sends money back.", "The Baron robs people, but he always gives them a receipt. He has his own idea of what is fair."] } },
  ],
});
decision({
  id: 'bridge_lost', kind: 'chain', title: 'You have lost the bridge', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `It was over in less time than breakfast, and you have lost. Fourteen men are dead, and all of them are yours. This morning one of them talked to you about the weather.\nAcross the river the Baron's soldiers have sat down at their table again. They don't shout anything. Their sergeant takes off his hat, and stands there in the rain until the last of your dead is on the cart. At home the families are waiting.`,
  options: [
    { id: 'mine', label: 'Take the blame', hint: 'Tell the families that it was your order, and nobody else\'s.',
      effects: [{ honor: 7 }, { lords: -4,
      why: "They would rather have heard that it was somebody else's mistake." }], hidden: [{ flag: 'bridge_lost' }],
      outcome: `You say it in the castle yard, in front of all of them. A woman near the front asks you what the plan was. You explain it to her. She listens carefully, and nods, as if it had been quite a good plan.` },
    { id: 'dig', label: 'Dig the graves yourself', hint: "Fourteen of them. You won't make a speech.",
      effects: [{ commons: 6 }, { lords: -3,
      why: "They stand beside the graves in their good boots, and don't know where to look." }], hidden: [{ flag: 'bridge_lost' }],
      outcome: `You take a spade and dig with the others. Fourteen graves are more than you would think. At first people try to take the spade away from you. By dark your hands are bleeding, and nobody tries any more.` },
    { id: 'learn', label: 'Find out what went wrong', hint: 'There will be another battle. You have to be better.',
      effects: [{ unit: 'spears', n: 1, xp: 1 }, { commons: -3, why: "You didn't come to the funerals." }], hidden: [{ flag: 'bridge_lost' }],
      outcome: `"We stood in a line on a bridge," says {marshal}. "So did they, and they got there first." You look at the whole fight on the tablecloth, in salt, with arrows, until you could win it. In the morning a hundred new men stand in the yard to learn it.` },
  ],
});
decision({
  id: 'toll_cards_debt', kind: 'chain', cause: false, title: 'The sergeant pays his debt', scene: 'kitchen', speaker: 'petitioner', speakerName: "Sergeant Piers, the Baron's man", order: 40,
  when: S => free(S, 'varkald') || status(S, 'varkald') === 'pact',
  text: `At the bridge you played cards with Sergeant Piers, one of Baron Ulric's men, and won more than he could pay. Tonight he stands at your kitchen door in the rain, without a coat. It's yours now, he says.\nHe has come to pay you the rest. It's a list of the guards at Tollgate, the Baron's border town: who sleeps on duty, and which door they keep open with a brick. The Baron would hang him for it.`,
  options: [
    { id: 'take', label: 'Take the list', hint: 'One day it could open that town to you.',
      effects: [{ rel: -4, house: 'varkald',
      why: "At Tollgate somebody has noticed that a list is missing." }], hidden: [{ flag: 'tollgate_roster' }],
      outcome: `He shows you on the map which door it is. Then he asks if there might be a little soup. He didn't want to mention it until he had paid.`,
      council: { whisperer: ["The list is real. One day that door will be worth more to us than a hundred soldiers.", "It's a trap, {grace}. Nobody sells his own town for a game of cards.", "He wasn't selling anything. He had lost, and he pays what he owes."] } },
    { id: 'stay', label: 'Ask him to stay with you', hint: 'A good soldier. The Baron never gets his name right.',
      effects: [{ unit: 'spears' }, { rel: -7, house: 'varkald' }], hidden: [{ flag: 'piers_stayed' }],
      outcome: `He thinks about it for so long that his soup goes cold. Then he walks out to the end of the road, and comes back with a hundred more of the Baron's soldiers. They have been standing in the rain to see how it went.`,
      council: { marshal: ["He's a good soldier. And he won't be the only one who is tired of the Baron.", "He'll say no, {grace}. A man doesn't change sides for a bed.", "He thought about it for a whole evening. The Baron had never once got his name right."] } },
    { id: 'coat', label: 'Give him back his coat', hint: 'And his list. It was only a game of cards.',
      effects: [{ honor: 4 }, { rel: 5, house: 'varkald',
      why: "Piers tells it at Tollgate, and the Baron hears about the game." }], hidden: [{ flag: 'piers_coat' }],
      outcome: `He puts the list in his pocket. Then he puts on the coat, right there in the kitchen, and wants to button it up. There are no buttons on it. You had won those too, and cut them off, and forgotten.`,
      council: { whisperer: ["He'll tell them all about it at Tollgate. It will do us no harm.", "He'll think that you are a fool, and so will the Baron.", "The Baron likes a good game of cards, and people who play it fairly."] } },
  ],
});

// ------------------------------------------------------------------- the bank
decision({
  id: 'bank_letter', kind: 'story', title: 'The bank wants its money', scene: 'hall', speaker: 'merrow', speakerName: 'Mister Sallow, from the Merrow Bank', order: 30,
  trigger: S => S.t >= 1 && S.t <= 3 && S.debt && S.debt.owed > 0,
  text: `Your father borrowed {debt} gold from the Merrow Bank, and died before he could pay it back. Now it's your debt. The bank has sent Mister Sallow, with a black ribbon on his hat.\n"The bank is very sorry for your loss," he says. "It would also like its money." Then he looks at your servants and lowers his voice. If you can't pay, the bank will take something else. He thought that you knew what it was.`,
  options: [
    { id: 'swear', label: 'Promise to pay back every coin', hint: 'By the autumn of Year 3. He gives you back this year\'s interest.',
      effects: [{ oath: 'debt_merrow' }, { gold: 45, why: 'This year\'s interest. He gave it back to you, because you gave him a date.' }], hidden: [],
      advocate: 'chancellor', advice: { chancellor: 'It can be done, {grace}, if nothing goes wrong for three years.' },
      outcome: `He writes down the date, and turns the paper around for you to sign. "Your father would never give me a date," says Mister Sallow. He says it kindly, as if he had been fond of him.` },
    { id: 'wool', label: 'Sell them your wool', hint: "Two years of it, in advance. You don't have much else to sell.",
      effects: [{ do: 'wool', n: 8, for: 8 }, { debt: -90 }, { rel: 7, house: 'merrow' }], hidden: [{ flag: 'wool_sold' }], agenda: 'merrow',
      outcome: `He is delighted. The bank has always admired your sheep, he says. You are halfway up the stairs before you start to wonder when the bank came to look at them.`,
      council: { chancellor: ["It takes ninety gold off the debt. And for two years we'll miss every penny of it.", "Wool grows back, {grace}. We'll hardly notice that it's gone.", "The wool did grow back. But for two years it belonged to the bank."] } },
    { id: 'ask', label: 'Ask what the bank would take', hint: 'Send the servants out first. Better to know it now.',
      effects: [{ lords: -3,
      why: "You sent everybody out of the room. Now they think that you have something to hide." }, { rel: 4, house: 'merrow',
      why: "The bank likes a customer who asks the right question." }], hidden: [{ flag: 'knows_security' }],
      outcome: `"The fire, {grace}," says Mister Sallow. "The magic fire under your castle. It is worth ten times the loan, and we were surprised. But your father said that it was the only thing in the house he could do without."`,
      council: { whisperer: ["He'll tell you. I think that he came here to be asked.", "He'll never say it, {grace}. Bankers don't say such things out loud.", "He thought that you knew. He only didn't want to say it in front of the servants."] } },
  ],
});

// ------------------------------------------------------------------- the Baron
decision({
  id: 'toll_closed', kind: 'story', outside: true, title: 'The Baron closes your road', scene: 'field', speaker: 'varkald', order: 6, urgent: true,
  trigger: S => S.t >= 5 && S.t <= 8 && ['peace', 'truce'].indexOf(status(S, 'varkald')) >= 0 && who(S, 'marshal') !== undefined,
  text: S => `Baron Ulric of Varkald, your neighbour, has come in person, with a hundred riders, a striped tent, and a live goose for his dinner. He has blocked the road between your castle and the south. From today every cart that uses it will pay him double.\n` + (status(S, 'varkald') === 'truce' ? `But you have a truce, you say. "I'm not fighting," he tells you happily. "I'm only standing here."` : `"There is no tax as honest as a bridge," he tells you happily. "A man can always swim."`) + ` All your trade uses that road. Your lords are waiting to see if you will fight.`,
  options: [
    { id: 'double', label: 'Pay him double', hint: 'It buys you a year of peace, perhaps.',
      effects: [{ gold: -60, scale: true }, { lords: -7, why: "They had already put on their armour." }, { rel: 5, house: 'varkald',
      why: "He likes people who pay without arguing." }], hidden: [{ flag: 'toll_paid' }, { flag: 'baron_paid' }],
      advocate: 'chancellor', outcome: `He counts the money, moving his lips, and seems a little disappointed. He leaves you the goose anyway. It bites your steward, and nobody ever has the courage to cook it.`,
      council: { chancellor: ["It will keep the road open for a while. Your lords will be ashamed of you.", "It's cheaper than a war, {grace}. Your lords can count, they'll see that too.", "Your lords hadn't come to count. They had come to fight."] } },
    { id: 'war', label: 'Declare war on him', hint: 'You choose the day and the place. People will die for that road.',
      effects: [{ war: 'varkald' }, { lords: 6, why: "They have waited for this for years." }, { dread: 3 }], hidden: [],
      advocate: 'marshal', outcome: `He is so pleased that he throws his arms around you. "Thursday?" asks Baron Ulric. That night there is light in the striped tent until late, and you can hear him singing.`,
      council: { marshal: ["Your lords will cheer. And he'll come with everything he has.", "He won't dare to fight, {grace}. He only wanted to see if you would pay.", "He had hoped for it all morning. There is nothing that he likes better than a good war."] } },
    { id: 'champions', label: 'Let two champions fight for it', hint: 'One of yours against one of his. It could go either way.',
      effects: [{ lords: 3,
      why: "It's the old way to settle a quarrel, and they love it." }, { do: 'roll', odds: 0.5, win: 'champion_won', lose: 'champion_lost', why: 'If ours wins, the Baron pays you, and leaves the road alone for a year or more. If ours loses, you owe him a season\'s toll, or it is war.' }], hidden: [],
      outcome: `They find a flat place by the river, and both sides bring something to eat. You ask {marshal} to choose a champion. "That won't be necessary," says {marshal}, and starts to take off a perfectly good coat.`,
      council: { marshal: ["I can't promise you anything, {grace}. But only two men can get hurt."] } },
    { id: 'dinner', label: 'Invite him to dinner', hint: 'He likes food, songs and company. It might just work.',
      req: S => (chose(S, 'toll_chain') === 'forge' ? 'Your guards are holding spears made from his chain. He has noticed.' : chose(S, 'harrow_bridge') === 'clear' && !flag(S, 'piers_home') ? "He won't eat with you. He knew some of the men who died on that bridge." : null),
      effects: [{ gold: -20, why: 'Dinner for a hundred riders.' }, { rel: 22, house: 'varkald',
      why: "Everybody pays him. Hardly anybody ever invites him." }, { pact: 'varkald', for: 6 }, { commons: -3,
      why: "He has robbed them for years, and you gave him wine." }], hidden: [{ flag: 'ulric_dined' }],
      outcome: `He stays all afternoon. He sings twice, and he cries once, about a horse. He is ten miles up the road before he remembers the toll, and then he is too embarrassed to come back. He sends a man to say that the road is open.`,
      council: { whisperer: ["He'll stay much too long. And after that it will be hard for him to rob you.", "He'll eat everything that we have, and tomorrow the road will still be closed.", "He had cried at your table. He can't rob people once he has cried in front of them."] } },
  ],
});
decision({
  id: 'champion_won', kind: 'chain', title: 'Your champion wins', scene: 'field', speaker: 'varkald', order: 0, urgent: true,
  text: `{marshal}, your marshal, goes down in the first minute, and then gets up again, which nobody had expected. Four minutes later the Baron's champion is sitting in the river and doesn't know his own name. You have won.\nBaron Ulric takes out a purse, looks at it, puts it away, and takes out a bigger one. "Fair is fair," he says. But his chin is trembling. He had bet his horse on this fight, and now it belongs to you.`,
  options: [
    { id: 'purse', label: 'Take the gold and the horse', hint: `You won them fairly. He loves that horse.`,
      effects: [{ gold: 50 }, { lords: 6,
      why: "Most of them had bet on your man as well." }, { pact: 'varkald', for: 5 }], hidden: [{ flag: 'champion_won' }],
      outcome: `The striped tent comes down that evening, and the Baron goes home on foot. {marshal} can't lift a cup for a month, and tells the story to anybody who will hold one.`,
      council: { chancellor: ["He'll pay, and he'll keep his word. He has never cheated at a bet in his life.", "He'll find some reason not to pay, {grace}. That man never lets go of a coin.", "He takes money from everybody. But he never cheats."] } },
    { id: 'horse', label: 'Give him back his horse', hint: 'He has had it since it was born. He would never forget this.',
      effects: [{ rel: 20, house: 'varkald',
      why: "He tells everyone he meets that you gave him back his horse." }, { honor: 4 }, { pact: 'varkald', for: 6 }], hidden: [{ flag: 'champion_won' }, { flag: 'ulric_horse' }],
      outcome: `He can't speak. He shakes your hand, and forgets to let go of it. Then he gets onto his horse and rides it once around your whole army, very slowly, so that everybody can see how beautiful it is.`,
      council: { whisperer: ["He'll never forget it. I think that he loves that horse more than his castle.", "He'll laugh at you, and sell it tomorrow. Nobody in that family ever says thank you.", "He had been there when that horse was born."] } },
  ],
});
decision({
  id: 'champion_lost', kind: 'chain', title: 'Your champion loses', scene: 'field', speaker: 'varkald', order: 0, urgent: true,
  text: `{marshal}, your marshal, goes down in the first minute, gets up again, and goes down again. After four minutes it's over, and you have lost. Baron Ulric runs across the grass himself, with a flask, and kneels down. "Still breathing," he says. "Good. That was a good fight."\nHe is very decent about it. But you gave your word, and now you owe him a whole season's toll.`,
  options: [
    { id: 'pay', label: 'Pay him what you owe', hint: 'It was a fair fight, and everybody saw it.',
      effects: [{ gold: -65, scale: true }, { honor: 5 }, { pact: 'varkald', for: 4 }], hidden: [{ flag: 'champion_lost' }],
      outcome: `"I'll say this for you," says Baron Ulric, and then he can't think of what it is. So he gives you his goose. {marshal} comes home on a cart, next to it.`,
      council: { whisperer: ["He'll respect you for it. And he'll leave the road alone for a year.", "He'll be back for more before the summer is over. A man like that is never satisfied.", "He robs everybody. But he would never rob somebody who has paid a bet."] } },
    { id: 'dispute', label: "Say that it wasn't fair", hint: 'The grass was wet, you say. He knelt down in it himself.',
      effects: [{ war: 'varkald' }, { honor: -7 }, { lords: 2,
      why: "Some of them wanted this war from the start." }], hidden: [{ flag: 'champion_lost' }],
      outcome: `The Baron looks at the grass, and then at you. He isn't angry. He looks like a man who has bitten on a stone. That night nobody sings in the striped tent. In the morning it is gone, and he is on his way home to fetch his army.`,
      council: { whisperer: ["Nobody will believe us, {grace}. Tomorrow we'll be at war.", "He's in a good mood. He'll laugh, and do it again on dry grass.", "He had been proud of that fight, and proud of you. You spoiled it."] } },
  ],
});
decision({
  id: 'varkald_raid', kind: 'story', outside: true, title: 'The Baron burns your barns', scene: 'burning', speaker: 'marshal', order: 12, urgent: true,
  trigger: S => S.t >= 6 && S.t <= 11 && atWar(S, 'varkald') && S.prov.harrowdale.owner === 'player',
  text: `Before dawn, riders of your neighbour, Baron Ulric, attacked Harrowdale, your farming valley. They set fire to two barns, stole sixty plough horses, and nailed a receipt to a doorpost, because the Baron likes everything to be in order. It lists the barns and the horses.\nIt doesn't mention the old blacksmith. He ran back into the fire to save his bellows, and the roof came down on him. The barns are still burning. The riders are an hour ahead.`,
  options: [
    { id: 'ride', label: 'Ride after them', hint: 'Plough horses are slow. You might catch them at the river.',
      effects: [{ do: 'battle', foe: 'varkald', at: 'harrowdale', win: 'raid_won', lose: 'raid_lost', size: 0.85, kind: 'field', why: 'If you win, the horses come home, and some of his riders with them. If you lose, you lose soldiers, but no land.' }], hidden: [],
      advocate: 'marshal', advice: { marshal: "They're leading sixty slow horses, {grace}. We can still catch them." },
      outcome: `They are easy to follow, even in the dark. They have ridden straight through the middle of your winter wheat.` },
    { id: 'bar', label: 'Put the fires out first', hint: 'You save some of the grain. The horses will be gone.',
      effects: [{ commons: 5 }, { grain: -12 }, { lords: -4,
      why: "The raiders got away, and everybody saw that nobody followed them." }], hidden: [],
      outcome: `You stand in line with the farmers and pass buckets until noon. You save one of the barns. In spring there are no horses, so the farmers pull the ploughs themselves, six to a rope. You pull with them for one morning, and can't stand up straight for two days.`,
      council: { chancellor: ["We'll save some of it. But without horses there is nobody to pull the ploughs in spring.", "We'll save most of it, and buy new horses at the next market.", "There weren't any horses to buy. Nobody in the valley had one left."] } },
    { id: 'burn', label: 'Burn something of his', hint: "An eye for an eye. But it's his farmers who live there, not he.",
      effects: [{ dread: 6 }, { honor: -6 }, { gold: 25, why: "Your riders took the miller's savings." }], hidden: [{ flag: 'burned_mill' }],
      outcome: `Your riders cross the river and find a mill at a place called Quernside. It burns like paper. The miller stands in the road with his cat in his arms. He has worked there all his life. He asks your captain, very politely, if he should sign a receipt.`,
      council: { whisperer: ["People will be afraid of you. And it's some poor man over there who will pay for it.", "The Baron will understand that language. He'll leave our barns alone after this.", "The Baron hardly noticed. The mill had belonged to the miller."] } },
  ],
});
decision({
  id: 'raid_won', kind: 'chain', title: 'You caught them at the river', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `You caught the Baron's riders at the river, because a plough horse won't hurry for anybody. You have all sixty horses back, and six prisoners, who are sitting on the bank in a row.\nThe youngest is sixteen, and he is holding the old blacksmith's bellows. The old man threw them out to him through the door, he says, just before the roof came down. He doesn't know why he kept them.`,
  options: [
    { id: 'widow', label: "Take the boy to the smith's widow", hint: 'She can decide about him. The other five go home.',
      effects: [{ commons: 6 }, { honor: 4 }, { unrest: -8, p: 'harrowdale' }], hidden: [{ flag: 'bellows_boy' }],
      outcome: `The widow looks at the boy, and then at the bellows. "He never let me touch those," she says. Then she shows the boy where the forge is. He is still there at midsummer. She has given him her husband's leather apron, and taken it in at the sides.`,
      council: { warden: ["She'll look at him for a long time, child. Then she'll give him something to do.", "She'll want to see him hang, child. Who could blame her?", "He had saved the bellows. It was all that she got back from that fire."] } },
    { id: 'ransom', label: 'Sell them back to the Baron', hint: 'Six men, and a bill. He always pays his bills.',
      effects: [{ gold: 60, scale: true }, { rel: 4, house: 'varkald' }], hidden: [],
      outcome: `You send the Baron a bill for six men, one night in your jail, and six bowls of soup. He pays it the next day, to the last penny. He has only one complaint. He thinks that the soup was too expensive.`,
      council: { chancellor: ["He'll pay, if it's a proper bill. He likes to see everything written down.", "He won't pay a penny, {grace}. Not for six men who let themselves be caught.", "He had left you a receipt for the horses. To him this was only the other half of it."] } },
    { id: 'hang', label: 'Hang all six', hint: 'Here at the river, where the next riders will see them.',
      effects: [{ dread: 8 }, { honor: -6 }], hidden: [{ flag: 'hanged_at_ford' }],
      outcome: `There aren't enough trees, so it takes most of the afternoon. The boy goes last. He asks if somebody could give the bellows back. The stolen horses stand and watch, patiently, with their harness still on.`,
      council: { marshal: ["His riders will think twice before they come again. But nobody here will forget that boy.", "It's what everybody expects, {grace}. Nobody will think worse of you for it.", "One of them was sixteen. Many of the people who watched have children of that age."] } },
  ],
});
decision({
  id: 'raid_lost', kind: 'chain', title: 'The Baron set a trap for you', scene: 'field', speaker: 'marshal', order: 0, urgent: true,
  text: `You rode after the Baron's raiders, straight into a trap. They had left your stolen horses in the river, where you couldn't miss them, and were hiding in the trees on both sides. It's a very old trick. {marshal} even knows what it's called.\nNow you are riding home with the wounded, past the burned barns. People run out to cheer for you. Then they see how few of you are left.`,
  options: [
    { id: 'walk', label: 'Give your horse to the wounded', hint: `You would walk home with your soldiers, all fourteen miles.`,
      effects: [{ commons: 5 }, { lords: -4,
      why: "If the ruler walks, they have to walk as well." }, { honor: 3 }], hidden: [],
      outcome: `It's fourteen miles. After about six of them, one of the wounded men on your horse begins to tell a joke. It's a very long joke. Nobody stops him. By the time you can see the castle, everybody has understood that it doesn't have an ending.`,
      council: { marshal: ["The men will never forget it. Your lords will hate every mile.", "Your lords will follow your example gladly, {grace}.", "It was fourteen miles, and it rained. None of them had asked to be an example."] } },
    { id: 'wall', label: 'Build a wall around the valley', hint: "Expensive. But he won't surprise these people again.",
      effects: [{ gold: -45, scale: true }, { fort: 1, p: 'harrowdale' }], hidden: [],
      outcome: `They build it from the stones of the burned barns. On one of the stones somebody had marked how tall a child was, year after year, up to the age of seven. The mason turns that side inward, so that the family can see it.` },
  ],
});
decision({
  id: 'tollgate_terms', kind: 'story', title: 'The Baron wants peace', scene: 'field', speaker: 'varkald', speakerName: "The Baron's messenger", fired: 'engine', urgent: true, order: 4,
  text: `You are winning the war against Baron Ulric. Now he has sent you his messenger, the same one who brought you the iron chain. The man has got very thin. The Baron isn't asking for peace, he says. The Baron only wants to know what it would cost to make you stop.\nThen the door shuts, and he drops his voice. "He is asking, {grace}. He walks up and down all night, and says the names of his bridges."`,
  options: [
    { id: 'knee', label: 'Make him kneel to you', hint: 'He keeps his castle, and serves you from now on.',
      effects: [{ vassal: 'varkald' }, { honor: 4 }, { lords: 4,
      why: "They have waited twenty-six years to see that." }], hidden: [{ flag: 'ulric_vassal' }],
      req: S => (rel(S, 'varkald') < -70 ? 'He hates you too much. He would rather die in his castle.' : null),
      outcome: `He kneels in the middle of the road, in the mud, in front of both armies. Then he can't get up again. It takes two to lift him, you on one arm and the messenger on the other. "Thank you," says Baron Ulric, and is furious with himself.`,
      council: { whisperer: ["He'll keep his word. He robs people, but he has never lied to anybody.", "He'll kneel today. Next spring he'll be back on the road with his men.", "He had given his word in front of two armies. To him that's worth more than a castle."] } },
    { id: 'gold', label: 'Take all his gold', hint: S => (owns(S, 'tollgate') ? 'Peace, and he is a poor man. The road is yours already.' : 'Peace, and he is a poor man. But he keeps the road.'),
      effects: [{ peace: 'varkald' }, { gold: 140 }], hidden: [],
      outcome: `The money comes in twenty-six toll boxes, one for every year that he has robbed your road. Most of it is in pennies. Your farmers stand at the roadside to watch it come home. Some of them take off their hats to it.`,
      council: { chancellor: ["He'll pay, {grace}. I think that he has kept every penny he ever took from us.", "He'll say that he has spent it all, and we'll never see half of it.", "He had never spent any of it. He only liked to have it, in boxes, with the year on the lid."] } },
    { id: 'irontor', label: "Say that you'll take his castle", hint: 'The war goes on until you stand in Irontor. More people will die.',
      effects: [{ dread: 5 }, { lords: 5, why: "There is land to win over there." }, { commons: -4, why: "They had hoped that it was over." }], hidden: [],
      outcome: `"Tell him that I'm coming to Irontor," you say. The messenger writes it down, and asks you how Irontor is spelled. Then he shakes his head, and says that of course he knows how it's spelled. He was born there.`,
      council: { marshal: ["Nobody has ever taken that castle, {grace}. It will cost us a lot of men."] } },
  ],
});
decision({
  id: 'ulric_in_chains', kind: 'story', title: 'Baron Ulric in chains', scene: 'hall', speaker: 'varkald', fired: 'engine', urgent: true, order: 3,
  text: S => `You have taken Irontor, the Baron's castle, and the Baron with it. Four men carry him into your hall, tied to his own chair, because he won't walk. His wife has packed him a lunch.\n` + ({
    wear: `"I sent you a chain once," says Baron Ulric. "You wore it better than I do." `,
    link: `"I sent you a chain once," says Baron Ulric. "I see that you had more of it." `,
    forge: `"I sent you a chain once," says Baron Ulric. "I've met it again since. As spears." `,
  }[chose(S, 'toll_chain')] || `"I sent you a chain once," says Baron Ulric. "I didn't expect to get it back." `) + `He looks around your hall. "It's smaller than I thought," he says. "I've been charging you too much." Your lords want his head.`,
  options: [
    { id: 'chair', label: 'Give him his castle back', hint: 'He would serve you from now on. Your lords came to see him die.',
      effects: [{ vassal: 'varkald' }, { honor: 6 }, { lords: -4,
      why: "They had wanted his head, and some of them had wanted his castle." }], hidden: [{ flag: 'ulric_vassal' }],
      outcome: `He stares at you. Then he puts his big face in his hands and cries, loudly, and somebody has to find him a napkin. "Nobody tells you what to do about that," says Baron Ulric. "Somebody being decent. My grandfather never said a word about it."`,
      council: { whisperer: ["He'll serve you faithfully. He has never broken his word. Your lords will be furious.", "He'll thank you nicely, go home, and start to build up his army again.", "In his whole life nobody had ever been decent to him without a reason."] } },
    { id: 'cell', label: 'Lock him up', hint: 'He lives, in your dungeon. His wife will have to go home alone.',
      effects: [{ dread: 5 }, { lords: 4,
      why: "On Sundays they bring their guests to look at him." }, { unrest: 8, p: 'irontor' }], hidden: [{ flag: 'ulric_jailed' }],
      outcome: S => (chose(S, 'toll_chain') === 'wear' ? `You send for his iron chain, and count the links for him, aloud, all four hundred. At about sixty he begins to count with you. ` : `He wants to know what the rent is. `) + `Your jailers become fond of him. In the evenings you can hear the whole dungeon singing.`,
      council: { marshal: ["He won't make any trouble in there. His people out there will.", "Without him his people will give up, {grace}. They only ever followed the noise.", "He had taxed them too. But everybody at Irontor had grown up with his songs."] } },
    { id: 'block', label: 'Have him beheaded', hint: 'He will never rob your road again. He has a wife and a son.',
      effects: [{ dread: 10 }, { honor: -7 }, { unrest: 14, p: 'irontor' }], hidden: [{ flag: 'ulric_dead' }],
      outcome: `He sings all the way across the yard. It's a funny song about a miller, with a great many verses, and he gets through nearly all of them. That evening his wife sends for his body, and for the lunch basket.`,
      council: { marshal: ["Everybody will fear you. And at Irontor they'll hate you for a long time.", "At Irontor nobody will cry for him. He taxed them as well.", "He had taxed them, and he had sung at all their weddings."] } },
  ],
});

// ------------------------------------------------------------------- a hundred and twenty men with nothing to do
decision({
  id: 'corwin_offer', kind: 'story', outside: true, title: 'An army in your field', scene: 'field', speaker: 'petitioner', speakerName: 'Red Corwin, captain of mercenaries', order: 45,
  trigger: S => S.t >= 6 && S.t <= 19 && who(S, 'marshal') !== 'corwin',
  text: S => (refused(S) ? `Red Corwin is back. You didn't want him as your marshal. Now his two` : `Two`) + ` hundred mercenaries have put up their tents in the field below your castle. They fight for anybody who pays them. At the moment nobody does.\n` +
    (refused(S) ? `` : `Their captain is called Red Corwin. `) + `He has a hole in his hat. "We'll stay until the weather changes, {grace}, whether you pay us or not," he says. "I recommend paying us." He says it kindly, as if he were telling you that it might rain.`,
  options: [
    { id: 'hire', label: 'Hire them', hint: 'Good soldiers for a year and a half. Expensive ones.',
      effects: [{ gold: -65, scale: true }, { sellswords: 2, for: 6 }, { commons: -3,
      why: "Nobody likes to see two hundred strangers with swords in the inn." }], hidden: [{ flag: 'corwin_hired' }],
      advocate: 'marshal', advice: { marshal: "Pay them, {grace}. I'd rather have them where I can count them." },
      outcome: `He reads the contract from beginning to end, with one finger under the words, and asks you to change one of them. It's the word "loyal". He would like it to say "punctual".`,
      council: { chancellor: ["They'll earn their money. But people won't like to have them in the inns.", "They'll take our gold and be gone before the first battle, {grace}.", "Corwin reads every word of a contract before he signs it. Then he keeps it."] } },
    { id: 'land', label: 'Give them land to farm', hint: 'Empty fields in Harrowdale. None of them has ever planted anything.', req: S => (owns(S, 'harrowdale') ? null : "You don't rule the farming valley of Harrowdale any more."),
      effects: [{ pop: 1, p: 'harrowdale',
      why: "Their wives and children came after them. So did their cousins." }, { lords: -5,
      why: "It's good land. They had wanted it for their own sons." }], hidden: [{ flag: 'corwin_settled' }, { later: 'corwin_ploughs', in: 4 }],
      outcome: `Nobody says a word. Then one of them bends down, picks up a handful of earth and looks at it. He doesn't seem to know where to put it. "What do you do with it?" asks Red Corwin.`,
      council: { whisperer: ["They may surprise us, {grace}. Give them a year.", "By next spring they'll be robbing people again. Men like that don't change.", "Nobody had ever given them anything before that they could keep.", 'corwin_ploughs'] } },
    { id: 'road', label: 'Send them away', hint: 'They will have to live on something. Your roads are lonely.',
      effects: [{ lords: 4,
      why: "They don't trust soldiers who can be bought by anybody." }], hidden: [{ later: 'corwin_robs', in: 3 }],
      outcome: `He takes off his hat to you, and he means it. By noon they have packed their tents and washed their pots, and the field is cleaner than they found it. They march away to the north, where your road runs through empty country.`,
      council: { marshal: ["They won't go far, {grace}. We'll hear from them again.", "They'll go home. Everybody has a home somewhere.", "None of them had a home. That's why they were mercenaries.", 'corwin_robs'] } },
  ],
});
decision({
  id: 'corwin_ploughs', kind: 'chain', outside: true, at: 'harrowdale', cause: false, title: 'The mercenaries grow something', scene: 'farm', speaker: 'petitioner', speakerName: 'Red Corwin, a farmer now', order: 60,
  when: S => who(S, 'marshal') !== 'corwin' && owns(S, 'harrowdale'),
  text: `Last year you gave land to Red Corwin and his two hundred mercenaries. Now you ride out to look at it. They have ploughed it the way an army marches: dead straight for half a mile, and then the whole field turns left.\n"Habit," says Red Corwin. He is hiding something behind his back. Then he holds it out to you, with both hands. It's a turnip, the first thing that any of them has ever grown.`,
  options: [
    { id: 'eat', label: 'Eat the turnip', hint: 'Two hundred killers are watching your face.',
      effects: [{ grain: 14,
      why: "After that they plough the rest of their fields as well." }, { commons: 5 }], hidden: [{ flag: 'corwin_farmer' }],
      outcome: `It is a terrible turnip. You eat the whole thing, raw, in front of two hundred men who used to kill people for money. Not one of them breathes until you have finished.`,
      council: { whisperer: ["They'll plant anything for you after that.", "They'll laugh at you behind your back. They are still soldiers.", "It was the first thing that any of them had ever made."] } },
    { id: 'levy', label: 'Ask if they would still fight', hint: 'One day you may need soldiers more than turnips.',
      effects: [{ unit: 'menatarms' }, { manpower: 1 }, { commons: -3,
      why: "Their neighbours had just begun to lend them tools." }], hidden: [],
      outcome: `"All of us," says Red Corwin, after a while. "It's just that we'd want to be home by August." He looks at the turnip, and puts it away in his coat.`,
      council: { marshal: ["They'll come if you call them. But they won't be happy about it.", "They'll jump at it, {grace}. No soldier wants to grow turnips.", "They did want to grow turnips."] } },
  ],
});
decision({
  id: 'corwin_robs', kind: 'chain', cause: false, title: 'Robbers with good manners', scene: 'snow', speaker: 'chancellor', order: 60,
  when: S => who(S, 'marshal') !== 'corwin',
  text: `You sent Red Corwin and his two hundred mercenaries away without pay. Now they are robbing the carts on your north road, very politely. They take one cart in ten, and give the driver a ticket, so that nobody robs him twice.\n{chancellor}, who looks after your money, is a little embarrassed to tell you the rest. No other robber dares to go near that road any more. It has never been so safe.`,
  options: [
    { id: 'warden', label: 'Put him in charge of the road', hint: 'He is doing the job already. But he is a robber.',
      effects: [{ gold: 35, scale: true }, { commons: 4,
      why: "No robber dares to come near the road, and now there is light on it." }, { lords: -6,
      why: "A thief is wearing the badge of the crown." }], hidden: [{ flag: 'corwin_road' }],
      outcome: `He asks for a badge. You have one made, and he wears it on his hat, over the hole. From then on he takes one cart in twenty, and there is a lamp at every milestone.`,
      council: { chancellor: ["It will work, {grace}. He's strangely honest. Your lords will choke on it.", "With your badge on his hat he'll rob them twice as much.", "He had never wanted to be a robber. He had only wanted somebody to pay him for guarding a road."] } },
    { id: 'cut', label: 'Ask him for half', hint: 'In secret. You would be robbing your own people.',
      effects: [{ gold: 70, scale: true }, { honor: -6 }], hidden: [{ flag: 'road_half' }],
      outcome: `It comes on the first of every month, in a flour sack, with a list of every cart. He never cheats you by a single penny. It's a strange feeling, to be the least honest person on that road.`,
      council: { chancellor: ["He'll pay you your half, to the last penny. You'll be the one who feels like a thief.", "He'll cheat us, {grace}. He's a robber.", "He never cheats anybody he has an agreement with. He only robs the others."] } },
    { id: 'hunt', label: 'Hunt them down', hint: "It's your road. But they fight better than your men.",
      effects: [{ loseMen: 0.08 }, { lords: 6,
      why: "They have asked for it since the first ticket." }, { dread: 4 }], hidden: [{ flag: 'corwin_hunted' }],
      outcome: `It takes three weeks and costs you good men. At the end somebody brings you Corwin's sword. A contract is tied to it: for his pay he would have guarded that road for you. He only needed your name on it. Soon there are new robbers, and these aren't polite.`,
      council: { marshal: ["We'll win, but we'll lose good men. And then the other robbers will come back.", "Two weeks, {grace}. They'll run as soon as they see real soldiers.", "They were real soldiers. They had only lost their work."] } },
  ],
});

// ------------------------------------------------------------------- the dragon
decision({
  id: 'drake_shadow', kind: 'story', title: 'The dragon flies over', scene: 'drake', speaker: 'dravane', order: 25, long: true,
  trigger: S => S.t >= 7 && S.t <= 9 && !atWar(S, 'dravane'),
  text: S => `A shadow passes over your castle, and every dog in the yard lies down. You had heard that Queen Seraphine of Dravane has a dragon. You had never seen it. It takes a long time to pass.\nAn hour later you get a letter. "That was Nightjar. He is quite tame. I would like to know if you are. Seraphine. P.S. Sir Brannoch's daughter feeds him. She has a way with him."\n` +
    (who(S, 'marshal') === 'brannoch' ? `Brannoch, your marshal, reads the last line twice. ` : ``) + `His daughter Wenna has been the Queen's hostage since she was eight.`,
  options: [
    { id: 'equal', label: "Write back that you aren't tame", hint: 'She may respect you for it. She also has a dragon.',
      effects: [{ lords: 5,
      why: "They have all read your answer, and they are proud of it." }, { honor: 2 }, { rel: -4, house: 'dravane',
      why: "She likes your answer. Her generals don't." }], hidden: [{ flag: 'not_tame' }],
      outcome: `Her answer comes the next day. It's one word long. "Good."`,
      council: { whisperer: ["She'll like it. The people around her won't.", "She'll be angry, {grace}. She has burned people for less.", "Everybody is afraid of her. It had been a long time since anybody wrote back like that."] } },
    { id: 'neighbour', label: 'Write back that you are', hint: 'She has fourteen hundred soldiers. You would be safer.',
      effects: [{ rel: 14, house: 'dravane', why: "She is fond of things that are tame." }, { lords: -5,
      why: "Everybody at court has heard about the collar." }], hidden: [{ flag: 'tame' }], agenda: 'dravane',
      outcome: `She sends you a present. It's a dog collar, made of soft leather, and very beautiful. It's a joke, of course. It is exactly your size.`,
      council: { marshal: ["She'll be kind to you after that, {grace}. The way you are kind to a dog.", S => (who(S, 'marshal') === 'brannoch' ? "She'll see a friend in us, {grace}. And my girl stands next to that animal every day." : "She'll see a friend in us, {grace}. Nobody sets a dragon on a friend."), "She likes you better now. But she sent a collar. That's how one likes a dog, and not a friend."] } },
    { id: 'invite', label: 'Invite her to the Feast', hint: 'In autumn all the great houses will be your guests.',
      effects: [{ rel: 8, house: 'dravane' }, { gold: -15 }], hidden: [{ flag: 'seraphine_invited' }],
      outcome: `"Will there be dancing?" she writes back. "He likes to watch." Your gardener asks you, very carefully, how much a dragon weighs.`,
      council: { chancellor: ["She'll come. And then we'll have to feed whatever she comes on.", "She'll never come, {grace}. People like her don't visit people like us.", "Hardly anybody dares to invite her. They're afraid that she'll say yes."] } },
  ],
});

// ------------------------------------------------------------------- the Feast, before
const GUEST = [{ rel: -3, house: 'all' }];
const seat1 = (h, text) => S => (status(S, h) === 'war' ? "You are at war with each other. That won't keep the guests away." : text);
// they know that one of the three did it, and nobody has been caught yet
const hunted = S => !!chose(S, 'he_did_not_fall') && !(S.traitor && (S.traitor.exposed || S.traitor.accused));
decision({
  id: 'feast_seat', kind: 'story', title: 'The chair beside you', scene: 'feast', speaker: 'chancellor', order: 7, urgent: true,
  trigger: S => S.t === 9,
  text: S => `In autumn the rulers of all the great houses will come to your castle for the Feast of Embers. Your father invited them shortly before he died, and it took them two years to agree on a day. ` + (chose(S, 'he_did_not_fall') ? `He was going to tell them his secret there.` : `He never said why.`) +
    `\nAll of them ask you the same thing: where will they sit? There is only one chair at your right hand. Whoever gets it is your friend, and the others will be offended.`,
  options: [
    { id: 'dravane', label: 'Queen Seraphine of Dravane', hint: seat1('dravane', 'She has the biggest army, and a dragon.'), effects: [{ rel: 15, house: 'dravane' }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'dravane' }], agenda: 'dravane',
      outcome: `She asks for only one thing. The window behind her chair has to stay open, so that the dragon can look in.`,
      council: { marshal: ["She'll be pleased. And everybody else will be too nervous to eat.", "With her beside you, {grace}, all the other guests will feel quite safe.", "It's hard to feel safe at dinner when a dragon is watching you eat."] } },
    { id: 'merrow', label: 'Lady Ysolde of Merrow', hint: seat1('merrow', 'She owns the bank that you owe money to.'), effects: [{ rel: 15, house: 'merrow',
    why: "She keeps a list of people who have been polite to her. It's short." }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'merrow' }], agenda: 'merrow',
      outcome: `She sends her own cushion, her own cup, and a man to count your spoons. He counts them before the Feast. He is going to count them again afterwards.`,
      council: { chancellor: ["She'll be pleased. She'll also count everything that stands on the table.", "We owe her money, {grace}. After this she'll be a friend, and friends don't count.", "She counts everything. That is how her family came to own the bank."] } },
    { id: 'sarn', label: 'The Luminary of Sarn', hint: 'The holy man. He heals the sick, and wants nothing for it.', effects: [{ rel: 15, house: 'sarn', why: "He tells everybody how kind you are." }, { keepers: 4,
    why: "Your priests are drawing straws for who may pour his water." }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'sarn' }], agenda: 'sarn',
      outcome: `He would have been happy with a stool beside the kitchen door, he writes. In the same letter he sends you a drawing of your hall. His chair is already marked on it.`,
      council: { whisperer: ["Your priests will be happy. And from that chair he'll see everything.", "He'd be happy anywhere, {grace}. He's the only one of them who never wants anything.", "He did want something: that chair. It was already marked on his drawing."] } },
    { id: 'hollin', label: 'Thane Rowan of Hollin', hint: seat1('hollin', 'Lord of the forest people. Nobody would expect it.'), effects: [{ rel: 15, house: 'hollin',
    why: "In a hundred years nobody had offered them the first chair." }].concat(GUEST), hidden: [{ flag: 'feast_seat', v: 'hollin' }],
      outcome: `He writes back on a piece of bark. He thanks you, and he will sit wherever you put him. He asks for only one thing: not near the fire. Not near any fire.`,
      council: { whisperer: ["He'll thank you, and say about three words all evening.", "He won't even come, {grace}. They never leave that forest.", "He would have come any year. Nobody had ever asked him to."] } },
  ],
});
decision({
  id: 'feast_door', kind: 'story', title: 'The guards at the Feast', scene: 'hall', speaker: 'marshal', order: 8, urgent: true,
  trigger: S => S.t === 9,
  text: S => `At the Feast, two hundred strangers will sit in your hall, and all of them will have a knife for the meat. The hall has eleven doors, and somebody has to guard them.\n{marshal} wants your own soldiers there. {chancellor} can hire guards, very cheaply. ` + (who(S, 'whisperer') ? `{whisperer} would use spies, dressed as waiters.` : `{whisperer}, who looks after your spies now, would use them, dressed as waiters.`) +
    (hunted(S) ? ` One of these three killed your father. Whoever you choose can lock you in with the guests, or let somebody in.` : ` Whoever you choose can lock all of you in, or let somebody in.`),
  options: [
    { id: 'marshal', label: '{marshal}\'s soldiers', hint: S => 'They know the castle. ' + led(S), effects: [{ loyalty: 5, seat: 'marshal' }, { lords: 2, why: "They know those soldiers by name." }], hidden: [{ flag: 'feast_door', v: 'marshal' }],
      outcome: `{marshal} walks around the hall twice, and tries the handle of every single door.` },
    { id: 'chancellor', label: '{chancellor}\'s hired guards', hint: 'Forty men for a good price. Nobody here knows them.', effects: [{ loyalty: 5, seat: 'chancellor' }, { gold: -15 }], hidden: [{ flag: 'feast_door', v: 'chancellor' }],
      outcome: `They arrive in the afternoon, in two wagons, and are quiet and polite. They have brought a drawing of the hall, with all eleven doors on it. "They have to know where to stand, {grace}," says {chancellor}.` },
    { id: 'whisperer', label: '{whisperer}\'s spies', hint: "Dressed as waiters. You won't know which ones they are.", effects: [{ loyalty: 5, seat: 'whisperer' }, { commons: 2 }], hidden: [{ flag: 'feast_door', v: 'whisperer' }],
      outcome: `All evening you try to guess which ones they are. You are almost certain about the girl with the soup.` },
    { id: 'own', label: 'Your own servants', hint: 'Cooks and stable boys. It costs money, and insults all three.', effects: [{ gold: -30 }, { loyalty: -4, seat: 'all' }], hidden: [{ flag: 'feast_door', v: 'own' }],
      outcome: `Cook takes the north door, with a rolling pin. Old Pask, who lights the lamps, takes the south door. At dinner that evening nobody on your council says a single word about it.` },
  ],
});
decision({
  id: 'bank_date', kind: 'story', title: 'You promised every coin', scene: 'hall', speaker: 'merrow', speakerName: 'Mister Sallow, from the Merrow Bank', order: -2, urgent: true, first: true, fired: 'engine',
  text: `In your first year you promised the Merrow Bank to pay back every coin of your father's debt by this autumn. You still owe {debt} gold. Mister Sallow, from the bank, has come a day early for the Feast, with the contract.\nHe turns it around, so that you can see your own signature. He doesn't say anything. He has taken off his hat and holds it in both hands, like somebody waiting for news of a sick friend.`,
  options: [
    { id: 'silver', label: "Sell him your mother's silver", hint: `With your gold it's just enough. It is almost all you have of her.`,
      effects: [{ keepOath: 'debt_merrow' }, { debt: -9999 }, { gold: -60, scale: true }, { lords: -7,
      why: "At the Feast the ruler's table will be laid with borrowed spoons." }], hidden: [{ flag: 'silver_sold' }],
      outcome: `He weighs it himself, on the kitchen scales, very carefully and very fairly, and then he crosses out the debt. He gives you back one spoon. A child has chewed on it, he says, and the bank can't put a price on that.`,
      council: { chancellor: ["He'll cross out the debt. And your lords will see that the silver is gone.", "He'll cross out the debt, and nobody needs to know how we paid.", "Your lords had eaten with that silver since they were children."] } },
    { id: 'wool', label: 'Give him your wool instead', hint: "Two years of it. That isn't what you promised, and you both know it.",
      req: S => (flag(S, 'wool_sold') ? 'The bank has your wool already.' : null),
      effects: [{ breakOath: 'debt_merrow' }, { do: 'wool', n: 16, for: 8 }, { debt: -190 }, { honor: 4 }], hidden: [{ flag: 'wool_sold' }],
      outcome: S => `"That isn't what it says here," says Mister Sallow. He holds the pen for a long time before he writes. "I'll put down that you offered." Then he asks to have his supper in the kitchen. ` +
        (T(S) === 'chancellor' ? `Tomorrow he has to read something out to your guests, he says.` : `He doesn't like to be watched while he eats.`) },
    { id: 'say', label: 'Admit that you broke your word', hint: "You can't pay. He would rather hear it from you.",
      effects: [{ breakOath: 'debt_merrow' }, { honor: 3 }], hidden: [],
      outcome: `"Thank you," says Mister Sallow, and writes it in the margin in very small letters. "Your father used to hide in the pantry when I came." He closes the book. He stays for supper, and eats everything as if he were sorry about it.` },
  ],
});

// ------------------------------------------------------------------- the Feast, after
const SORRY = { chancellor: 'merrow', marshal: 'dravane', whisperer: 'sarn' };
const won = S => !!chose(S, 'feast_won');
const foe = S => status(S, SORRY[T(S)]) === 'war';
decision({
  id: 'name_the_patron', kind: 'story', title: 'They say they knew nothing', scene: 'council', speaker: 'none', order: 1, urgent: true, long: true,
  trigger: S => S.t >= 11 && S.t <= 14 && !!flag(S, 'judged') && S.traitor && S.traitor.struck,
  setup: S => ({ h: SORRY[T(S)] }),
  text: S => ({
    chancellor: `Osric betrayed you to the Merrow Bank, and at the Feast the bank's men held every door of your own hall. Now Lady Ysolde, who owns the bank` + (flag(S, 'feast_seat') === 'merrow' ? ` and sat beside you that night` : ``) + `, writes that she is horrified. She knew nothing about it. She has thrown out Mister Sallow. ` + (foe(S) ? `You are at war with each other, she says, but she would never do a thing like that. She sends you a ham.` : won(S) ? `She is still your friend, and your banker, and she sends you a ham.` : `She has heard that you lost some silver, and would love to lend you more. She sends you a ham.`) + `\nIt's a lie, and a very good one. Everybody at your table has read it. They are all looking at the ham.`,
    marshal: `Sir Brannoch betrayed you to Queen Seraphine, and at the Feast four hundred of her soldiers came through the dark to your back gate. ` + (foe(S) ? `You are at war with her. But that night had nothing to do with the war, she writes. Some of her men got lost in the dark.` : won(S) ? `Now she writes that she has lost four hundred men on a night march. They had bad maps, she says. She would like her flags back.`
      : chose(S, 'feast_paid') ? `Now she writes that some of her men got lost on a night march. She has heard that you were very kind to them. She will spend your gold on better maps.`
        : `Now she sends back the horses that they stole that night, with ribbons in their manes. Some of her men got lost on a night march, she writes, and took them home by mistake.`) + `\nIt's a lie, and she doesn't even try to hide it. Everybody at your table has read the letter. They are waiting for you.`,
    whisperer: `Ilse betrayed you to the Luminary of Sarn, and at the Feast his believers came for you with knives and torches. ` + (flag(S, 'feast_seat') === 'sarn' ? `He had sat beside you, and left early. ` : `He was in the hall too, and had left early. `) + `Now he writes that he wept` + (foe(S) ? `, war or no war.` : `.`) + ` A few poor souls, he says, who loved the holy fire too much. ` + (won(S) ? `He will pray for you for a month, and he is sending you a bell.` : `He has heard that your papers were burned, and offers you his clerks. He is sending you a bell.`) + `\nIt's a lie, and everybody at your table knows it. In a small voice, {warden} asks how big the bell is.`,
  }[T(S)]),
  options: [
    { id: 'aloud', label: 'Tell the whole land the truth', hint: 'In every market square. Then everybody knows, and so does the next kingdom.',
      effects: [{ honor: 6 }, { commons: 4 }, { lords: 3,
      why: "They were in that hall too, and now they know whom to hate." }, { rel: -20, house: 'patron' }], hidden: [{ flag: 'patron_named' }],
      outcome: S => ({
        chancellor: `It is read out in every market: who stood at the doors, and who had paid them. By the end of the week people have begun to bring you hams of their own, with little letters. You have never seen so many hams.`,
        marshal: won(S) ? `You have it read out in every market. You send the flags back, washed and folded, and with them a list of her dead, with their names and ages. The youngest of them was fifteen.`
          : `You write it all down: who was there, and where they stood, and when. You have it read out in every market, and send the Queen a copy. She sends it back with the spelling corrected.`,
        whisperer: `It is read out in every market. The bell arrives anyway. You have it melted down in the town square, and it makes six hundred cooking pots. People say that they can taste it in the soup.`,
      }[T(S)]),
      council: { whisperer: ["Everybody will stand behind you. Only that house will hate you for it, for ever.", "They'll have to say that they are sorry, once everybody knows.", "They were never sorry that they did it. They were only sorry that it didn't work."] } },
    { id: 'war', label: 'Declare war on them', hint: 'Every great house would understand. Your army might not be ready.', req: S => (foe(S) ? 'You are at war with them already.' : null),
      effects: [{ war: 'patron' }, { lords: 5, why: "They were in that hall too." }, { dread: 6 }], hidden: [{ flag: 'patron_named' }],
      outcome: S => ({
        chancellor: `You send the ham back, with a herald in full armour. He declares war on House Merrow, and asks for a receipt. Lady Ysolde writes him one herself. She has beautiful handwriting. Next to "Reason" she has written: "A mistake by one of our clerks."`,
        marshal: `Your herald throws your glove on the floor of her hall, as the custom is. The Queen gets up and picks it up herself. She asks him if you would like it back. He says that it isn't that kind of glove. "Then I'll bring it," she says.`,
        whisperer: `The bell has got as far as the river when you have it turned around. First you have one word cut into it: WAR. Four oxen pull it home to him. He can hear it coming for two days.`,
      }[T(S)]),
      council: { marshal: ["Your lords will follow you, {grace}. I'm not sure that we are ready.", "They'll beg for peace as soon as they hear of it.", "They had expected it since the night of the Feast."] } },
    { id: 'hold', label: 'Blackmail them', hint: S => `You have ${({ chancellor: 'Osric', marshal: 'Brannoch', whisperer: 'Ilse' })[T(S)]}'s signed confession. They would pay to keep it quiet.`,
      effects: [{ gold: 90, scale: true }, { dread: 4 }, { honor: -4 }], hidden: [{ flag: 'patron_held' }],
      outcome: `You write that you understand completely. At the end you mention a signed confession, which is in a safe place. The answer comes quickly. It's very warm, and there is a lot of gold in it. There will be more next year, it says. You hadn't even asked for that.`,
      council: { chancellor: ["They'll pay, and they'll pay well. You won't feel clean afterwards.", "They'll deny everything, and we won't see a penny.", "The truth would have cost them much more."] } },
    { id: 'thank', label: S => ({ chancellor: 'Thank her for the ham', marshal: won(S) ? 'Send the flags back' : 'Thank her for the letter', whisperer: 'Thank him for the bell' }[T(S)]), hint: "Pretend that you believe it. You aren't strong enough to fight them yet.",
      effects: [{ rel: 10, house: 'patron' }, { lords: -6,
      why: "They were in that hall too, and you have said thank you." }, { commons: -3,
      why: "People had waited for you to say who did it." }], hidden: [{ flag: 'patron_hidden' }],
      outcome: S => `It takes you most of the evening to write three polite lines. Afterwards you go down to the hall. ` + (chose(S, 'feast_paid') ? `They have put the chairs back in order. You still know which one the traitor sat on.` : `They have scrubbed the floor. You still know where the blood was, and you walk around it.`),
      council: { whisperer: ["It gives us time. But your own people will be ashamed of that letter.", "Your people will understand it, {grace}. Everybody knows that we're too weak to fight.", "They had been in that hall themselves. They had expected more than a polite letter."] } },
  ],
});

// ------------------------------------------------------------------- the first winter after the Feast
// The day that is cut into the doorpost in north.js (quiet_village). It comes round again in story_act2.js (jubilee_2).
decision({
  id: 'jubilee', kind: 'story', outside: true, title: 'The great healing day', scene: 'shrine', speaker: 'petitioner', speakerName: 'A priest from the holy city', order: 20, urgent: true,
  trigger: S => S.t === 11 && !!status(S, 'sarn') && status(S, 'sarn') !== 'war',
  text: S => `Once a year, when the first snow falls, the Luminary of Sarn heals the sick with his holy fire, all day long. Every town in the north rings its bells for him. ` +
    (T(S) === 'whisperer' && S.traitor && S.traitor.struck ? (flag(S, 'patron_named') ? `At the Feast his people tried to kill you, and everybody knows it.` : `His people tried to kill you at the Feast. Nobody mentions it.`) : `This year he is going to heal a thousand people.`) +
    `\nHe has kept thirty places for your town. Your sick are waiting in the castle yard, in the cold. Some of them had to be carried here. All of them have washed their faces.`,
  options: [
    { id: 'send', label: 'Send thirty of them to him', hint: 'He will heal them, and he asks for nothing.',
      effects: [{ gold: -10 }, { commons: 6 }, { rel: 6, house: 'sarn',
      why: "He thanks you for every one of them, by name." }], hidden: [], agenda: 'sarn',
      advocate: 'warden', advice: { warden: 'Let them go, child. This is what the fire is for.' },
      outcome: `Thirty people ride away on the carts, and all thirty walk home. One of them is carrying her crutches over her shoulder. A boy who had never heard a sound in his life stands under the bell tower with his mouth open, and won't come away.`,
      council: { whisperer: [null, "Thirty people will walk home healthy, {grace}. And it costs nobody anything.", "Somebody did pay for it. The fire took the warmth for those thirty from strangers, who were cold already.", 'fire_tally_2'] } },
    { id: 'ring', label: 'Ring the bells, but send nobody', hint: "It's a long, cold road, and they are very sick.",
      effects: [{ keepers: 4,
      why: "On this day no bell in the north may be missing." }, { commons: -2 }], hidden: [],
      outcome: `Your bells ring from first light. The air is so still that you can hear the next valley answer, and then the one after that, further and further up the road. The sick people in your yard listen for a while. Then they go home.`,
      council: { warden: ["The priests will be satisfied. Those thirty people won't be.", "Let them hear the bells, child. That's comfort enough for most of them.", "They hadn't washed their faces to hear a bell."] } },
    { id: 'quiet', label: 'Forbid the bells', hint: "Thane Rowan of the forest begged you to. He won't say why.",
      effects: [{ rel: 10, house: 'hollin',
      why: "On that night they sit up in the forest and count the bells. This year there was one less." }, { keepers: -7, why: "It's the holiest day of their year." }, { commons: -4,
      why: "Thirty families had hoped for this since the summer." }], hidden: [],
      advocate: 'whisperer', advice: { whisperer: 'On that night the forest people all sit up together until morning. Nobody will tell me why.' },
      outcome: `It's very quiet. The thirty of them stand around in your yard until it gets dark, in case you change your mind. Then they help one another down the hill. The last one turns around and waves to you.`,
      council: { warden: ["The priests will be furious, child. And those people will have to go home sick.", "People will understand it, child, if somebody explains it to them.", "Nobody could explain it. The Thane wouldn't say why, and so neither could you."] } },
  ],
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The goose', when: S => chose(S, 'toll_closed') === 'double' || chose(S, 'champion_lost') === 'pay', text: 'The goose that Baron Ulric left you has climbed onto the wall. Nobody dares to move it. They say it\'s good luck.' });
wall({ who: 'Sergeant Piers', when: S => !!flag(S, 'piers_stayed'), text: 'Sergeant Piers, who used to serve the Baron, is playing cards on the stairs, for buttons. He is losing again.' });
wall({ who: 'Sergeant Piers', when: S => !!flag(S, 'piers_home') && flag(S, 'ulric_vassal'), text: 'Sergeant Piers, whose broken leg you had set at the bridge, has limped here from Varkald to fight for you.' });
wall({ who: 'The bridge', when: S => !!flag(S, 'bridge_lost'), text: 'Somebody has written fourteen names beside the main gate: the men you lost at the bridge, in your first battle.' });
wall({ who: 'Corwin\'s men', when: S => !!flag(S, 'corwin_farmer') && who(S, 'marshal') !== 'corwin', text: 'Red Corwin\'s mercenaries, who became farmers, have marched in from their fields. They would like to be home by August, they say.' });
wall({ who: 'The bellows boy', when: S => !!flag(S, 'bellows_boy'), text: 'The blacksmith\'s widow has sent you the boy she took in. He keeps the fires hot, with the old man\'s bellows.' });
wall({ who: 'The ford', when: S => !!flag(S, 'hanged_at_ford'), text: 'The father of the boy you hanged at the river is tying ropes to the gate beams. He doesn\'t look at you.' });
wall({ who: 'The bell boy', when: S => chose(S, 'jubilee') === 'send', text: 'The boy who was deaf until the Luminary healed him is up in the bell tower. He asked to ring it.' });
