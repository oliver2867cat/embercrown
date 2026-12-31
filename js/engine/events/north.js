// The north thread: the people who walk, the cook who feeds one, the village at supper, and what everybody does once they know.
// Finished cards, like spine.js. Spoilers throughout. See docs/spec/story.md, sections 2, 3, 5 and 6.
import { decision, wall } from '../events.js';
import { home, bond, chose, seen, winter, revealed, emberLog, lastDraw, deed, flag, rel, status, who, lampLit, shutIn } from '../data/storylib.js';

// a ruler people have learned to be careful of
const hard = S => S.dread >= 35 || !!flag(S, 'hanged_at_ford') || !!flag(S, 'walkers_shot') || !!flag(S, 'ulric_dead') || chose(S, 'feast_lost') === 'hang';

// ---------------------------------------------------------------------------------- the man in the stable
decision({
  id: 'grey_cloak', kind: 'story', title: 'The man in the doorway', scene: 'snow', speaker: 'ashwalker', order: 20,
  trigger: S => S.t >= 3 && S.t <= 5,
  text: `A man in a grey cloak has walked out of the north in a snowstorm. Nobody has come down that road since Eskarne let its fire go out, twenty years ago. The guards took him straight to the Hearth to thaw. He has stopped in the doorway and won't come in. "I'll take the stable, thank you," he says. "The horses make their own heat."`,
  options: [
    { id: 'stable', label: 'Give him the stable', hint: 'There is room beside the bay mare.',
      effects: [{ grain: -5 }, { commons: 3 }], hidden: [{ flag: 'ashwalker_kept' }],
      outcome: `He thanks you, and the groom, and the horses. By morning he has cleaned out three stalls. The groom says he counts under his breath as he works, like someone doing accounts, and that he had got into the thousands.` },
    { id: 'ask', label: 'Ask what he saw', hint: 'He may not want to say.',
      effects: [{ honor: 2 }], hidden: [{ flag: 'ashwalker_kept' }, { flag: 'asked_north' }],
      outcome: `"The same as last year," he says. "A little nearer." He is looking past you at the fire, the way you would look at a large dog that belonged to somebody else. Then he asks, again, about the stable.` },
    { id: 'road', label: 'Send him on', hint: 'One more mouth, and an odd one.',
      effects: [{ grain: 5 }, { honor: -3 }], hidden: [{ flag: 'ashwalker_sent' }],
      outcome: `He bows, and does it properly, the way they did in your grandfather's day. In the morning you find that he has stopped on the way out to dig a grave the sexton had given up on. The ground is like iron.` },
  ],
});
decision({
  id: 'ashwalker_errand', kind: 'story', title: 'An hour of your time', scene: 'snow', speaker: 'ashwalker', order: 30, act: [2, 3],
  trigger: S => S.t >= 13 && !revealed(S),
  text: S => (flag(S, 'ashwalker_sent') ? `The man you sent away has stood at the crossroads for two days, waiting to be noticed. ` : `The hermit has come as far as the yard. `) +
    `He would like an hour of your time, he says, and it is two days north. He asks as if he wanted to borrow a cup. "It isn't pleasant. I have been putting off troubling you. ` +
    (hard(S) ? `They say you're hard. I was hoping so."` : `I wouldn't, if you were a worse {ruler}."`),
  options: [
    { id: 'go', label: 'Go with him', hint: 'Two days there and two days back.',
      effects: [{ lords: -3 }], hidden: [{ flag: 'went_north' }, { later: 'quiet_village', in: 1 }],
      outcome: `You take two guards and a parcel from Cook. On the second morning there are no birds. You only notice because one of the guards has begun to whistle, and then stops.` },
    { id: 'here', label: 'Tell me here, then', hint: 'You are busy. You are always busy.',
      effects: [], hidden: [{ later: 'ashwalker_errand_2', in: 2 }],
      outcome: `"I could," he says. "You wouldn't believe me. I didn't, when it was said to me, and it was said by somebody I liked." He goes back the way he came. He will ask again.` },
    { id: 'no', label: 'Not this year', hint: 'There is always something to get in.',
      effects: [{ lords: 3 }], hidden: [{ later: 'ashwalker_errand_2', in: 4 }],
      outcome: `"No," he agrees. "It's a bad year for it. Next year will be a bad year for it as well." He puts up his hood and goes by himself. He has borrowed a spade.` },
  ],
});
decision({
  id: 'ashwalker_errand_2', kind: 'chain', title: 'He asks again', scene: 'hall', speaker: 'ashwalker', cause: false,
  when: S => !revealed(S),
  text: `He is in the hall again, mud to the knee, with a spade over his shoulder. He puts something down in front of you, on top of your list. It is a child's shoe. "There's another one, {grace}," he says. "I'm sorry. I had hoped it would be farther off. I couldn't find the other one."`,
  options: [
    { id: 'go', label: 'Go with him', hint: 'The list will still be here.',
      effects: [{ lords: -3 }], hidden: [{ flag: 'went_north' }, { later: 'quiet_village', in: 1 }],
      outcome: `"Thank you," he says, and you have the odd feeling that he had already forgiven you for saying no. He walks. You ride, for the first mile, and then it seems ridiculous, and you get down.` },
    { id: 'no', label: 'Say no', hint: 'He has never told you what it is.',
      effects: [{ lords: 3 }], hidden: [{ flag: 'refused_north' }],
      outcome: `He nods. He has nodded like that to other people, you think, in other halls. He puts the spade back on his shoulder. He leaves the shoe. It is on your table for a week, because nobody likes to be the one to move it.` },
  ],
});

// ---------------------------------------------------------------------------------- the first ones
decision({
  id: 'fog_walkers', kind: 'story', title: 'Eleven, barefoot', scene: 'snow', speaker: 'marshal', order: 30,
  trigger: S => S.t >= 6 && S.t <= 9,
  text: `Eleven people came up the road to Lastlight at dusk, barefoot in the frost. They came from our side. They walked as far as the gate, and are standing with their faces against it. "They're not armed," says {marshal}. "They're not anything. One's got a silver fir on his belt. The lads have arrows on the string, {grace}, and they'd like to be told."`,
  options: [
    { id: 'loose', label: 'Shoot', hint: 'Eleven. It would be quick.',
      effects: [{ dread: 4 }, { commons: -4 }], hidden: [{ flag: 'walkers_shot' }, { later: 'by_his_ears', in: 4 }],
      outcome: `It is not quick. They do not run, or call out, or seem to mind. In the morning the lads bury them with their faces covered, and none of them will say why.` },
    { id: 'open', label: 'Open the gate', hint: 'There is nothing north of it. They seem to know.',
      effects: [{ unrest: 5, p: 'lastlight' }, { honor: 3 }], hidden: [{ flag: 'walkers_let_go' }],
      outcome: `They go through in single file, north, without looking at anybody. The last one stops and turns round, and shuts the gate behind her, and tries it to make sure. {marshal} does not say anything for the rest of the evening.` },
    { id: 'kitchen', label: 'Bring them to the cook-fire', hint: 'Cook will have something to say.',
      effects: [{ grain: -10 }, { commons: 2 }], hidden: [{ flag: 'walkers_penned' }, { later: 'walker_weeps', in: 2 }],
      outcome: `They ride down to Cinderfell in a cart, like very quiet furniture. Cook looks them over, says they want feeding, and puts a ladle in the nearest hand. The hand closes on it.` },
  ],
});
decision({
  id: 'by_his_ears', kind: 'chain', title: 'By his ears', scene: 'snow', cause: false, speaker: 'petitioner', speakerName: 'A bowman from Lastlight',
  text: `One of the lads from Lastlight has asked to see you. He has been practising in the yard. It is about the eleven. "We covered their faces because I knew one, {grace}. He's from my village. We'd buried him in the spring. I knew him by his ears." He turns his hat round. He would like to know what it was they shot.`,
  options: [
    { id: 'dig', label: 'Open the grave', hint: 'His mother will have to be told.',
      effects: [{ unrest: 5, p: 'harrowdale', if: S => S.prov.harrowdale.owner === 'player', why: 'His village is in Harrowdale. They will all be there.' }, { gold: -10, why: 'For the diggers.' }], hidden: [{ flag: 'grave_opened' }],
      outcome: `They open it at noon with half the village there. The lid has been pushed up from underneath. In the coffin there is a clean shirt, folded, and nothing else. His mother asks if she can have the shirt.` },
    { id: 'unsure', label: 'Say you do not know', hint: 'He will have to go back up there.',
      effects: [{ honor: 4 }, { commons: -2 }], hidden: [{ flag: 'told_lad_truth' }],
      outcome: `"That's worse," he says, "but thank you." He goes back to Lastlight on foot. The sergeant writes that he has asked for the day watch, and that so has everybody else.` },
    { id: 'mercy', label: 'Tell him it was mercy', hint: 'You were not there.',
      effects: [{ commons: 4 }, { honor: -4 }], hidden: [{ flag: 'told_lad_mercy' }],
      outcome: `"Right," he says. "Only he didn't look like he needed one, {grace}. He looked like he was going somewhere." He puts his hat on, and remembers, and takes it off again, and thanks you for your time.` },
  ],
});
decision({
  id: 'walker_weeps', kind: 'chain', title: 'Flour on everything', scene: 'kitchen', cause: false, speaker: 'petitioner', speakerName: 'Cook',
  text: `Ten of them got up one night and went north. The one with the buckle stayed by the bread oven. This morning, Cook reports, he began to cry, and doesn't know why, and has got flour on everything. "I've called him Buckle. He can stop here, if nobody minds. He's no trouble." Cook lowers her voice. "He's a terrible baker."`,
  options: [
    { id: 'keep', label: 'Let him stay', hint: 'One more mouth. It is a small one.',
      effects: [{ grain: -8 }], hidden: [{ flag: 'buckle' }, { later: 'buckle_word', in: 5 }],
      outcome: `Cook nods, as if you had passed something, and gives him turnips to peel. He does one. He goes back for a bit that he missed. Then he does another.` },
    { id: 'keepers', label: 'Give him to the Keepers', hint: 'Dawnspire asks for any that come in.',
      effects: [{ keepers: 5 }, { rel: 4, house: 'sarn' }], hidden: [{ flag: 'buckle_sarn' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: 'They always ask for them, child. They never say why.', whisperer: 'He frightens the maids. Let him frighten somebody else\'s.' },
      outcome: `Two Keepers come for him with a closed cart. He goes where he is led. He looks back once, at the oven. Cook says nothing at all to you for a fortnight.` },
    { id: 'out', label: 'Put him outside the wall', hint: 'It is where he came from.',
      effects: [{ dread: 3 }, { unrest: -3, p: 'seat' }], hidden: [{ flag: 'buckle_out' }],
      outcome: `He goes without looking round. He has left the ladle on the step, very clean. Your supper is cold until the spring, and when you mention it, Cook says, "Is it?"` },
  ],
});
decision({
  id: 'buckle_word', kind: 'chain', title: 'One word', scene: 'kitchen', cause: false, speaker: 'petitioner', speakerName: 'Cook',
  when: S => !!flag(S, 'buckle'),
  text: `Could you come down to the kitchen, says Cook. Now, if it's no trouble. Buckle has been peeling turnips for a year. He has a hat; Cook bought it. This morning he looked into the pot, and breathed in, and said a word, and Cook wants you to hear it. He puts the knife down first. "Soup," he says.`,
  options: [
    { id: 'agree', label: 'Agree that it is soup', hint: 'It is quite good soup.',
      effects: [{ commons: 3 }], hidden: [{ flag: 'buckle_warm' }],
      outcome: `He nods. He seems to feel that it went well. Cook is looking hard at the ceiling. "Feel his hand," says Cook. "Go on. He's warm."` },
    { id: 'ask', label: 'Ask where he came from', hint: 'He may not want to find out.',
      effects: [{ honor: 2 }], hidden: [{ flag: 'buckle_warm' }, { flag: 'buckle_asked' }],
      outcome: `He thinks for so long that the pot boils over. "There was a lot of snow," he says. "I was carrying something." He looks at his hands, both sides. "I hadn't finished."` },
  ],
});
decision({
  id: 'buckle_soup', kind: 'story', title: 'The knife rack', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Wick, the kitchen boy', order: 45,
  trigger: S => !!flag(S, 'buckle_warm') && !flag(S, 'buckle_gone') && S.t >= seen(S, 'buckle_word') + 2 && (revealed(S) || !!flag(S, 'ashwalker_kept')),
  text: `Buckle saw the hermit cross the yard this morning. He put down his turnip and went the colour of the wall. He knew him, says Wick. He went straight in to where the knives are. You run. By the time you get to the stable it has already happened. Buckle is sitting on an upturned bucket. He has brought him soup.`,
  options: [
    { id: 'listen', label: 'Stay and listen', hint: 'You haven\'t been seen.',
      effects: [{ honor: 3 }], hidden: [{ flag: 'buckle_king' }],
      outcome: `"Eat it while it's hot, Majesty," says Buckle, sternly. Nobody laughs. The hermit holds the bowl in both hands. It is the first time you have seen him near anything warm.` },
    { id: 'cook', label: 'Ask how Cook did it', hint: 'He was as cold as a stone once.',
      effects: [{ commons: 3 }], hidden: [{ flag: 'warm_house' }, { flag: 'buckle_king' }],
      outcome: `"Done?" says Cook. "Wood on the fire. Soup. Somebody to talk at him. You don't leave them on their own, that's all, and you don't stop." Cook considers. "It's not a miracle. It takes about two years."` },
  ],
});

// ---------------------------------------------------------------------------------- the watch book
decision({
  id: 'no_one_came', kind: 'story', title: 'The watch book', scene: 'snow', speaker: 'petitioner', speakerName: 'The keep\'s bookbinder', order: 28,
  trigger: S => S.t >= 5 && S.t <= 10 && !revealed(S),
  text: `The watch book from Lastlight has come down to be rebound. It is mostly weather. But every midwinter, for twelve years, there is a line in your father's hand. He must have gone up there himself, in the snow, to write it. It is the same three words each time. "No one came."`,
  options: [
    { id: 'bind', label: 'Have it bound', hint: 'Good news, twelve times over.',
      effects: [{ gold: -8 }, { lords: 2 }],
      outcome: `Calfskin and new thread. The bookbinder found it a soothing piece of work. "Twelve quiet winters," he says, smoothing the page flat. "You'd be glad to write that."` },
    { id: 'watch', label: 'Stand the watch yourself', hint: 'Midwinter. On the wall. Alone.',
      effects: [{ unrest: 3, p: 'seat' }], hidden: [{ flag: 'stood_watch' }],
      outcome: `{marshal} says it is a waste of a night's sleep. You say that your father did it twelve times. {marshal} starts to answer that, and stops, and goes to find you a better coat.` },
  ],
});
decision({
  id: 'your_watch', kind: 'story', title: 'Midwinter', scene: 'snow', speaker: 'petitioner', speakerName: 'The sergeant of the watch', order: 20,
  trigger: S => !!flag(S, 'stood_watch') && winter(S) && S.t > seen(S, 'no_one_came') && !shutIn(S),
  text: S => `Nothing, all night. In the morning there are footprints on the last hill. One pair, small, bare. They come from the north as far as the top, where you can see the keep` +
    (flag(S, 'lamp_gate') ? ` and its gate lamp` : flag(S, 'lamp') ? ` and one lit window` : ``) + `. They stop there, side by side, trodden deep, and go back. The sergeant is not surprised. "Most winters," he says. "Never the same night."`,
  options: [
    { id: 'none', label: 'Write "No one came"', hint: 'It is what he would have seen.',
      effects: [{ honor: 2 }], hidden: [{ flag: 'watched' }],
      outcome: `You put it under his twelve, in your own hand. It is beginning to look like a family business. The sergeant blots it for you. "He used to ask us," he says. "Every year. We never liked to tell him about the feet."` },
    { id: 'someone', label: 'Write "Someone did"', hint: 'Whoever reads it next may wonder.',
      effects: [{ dread: 2 }], hidden: [{ flag: 'watched' }, { flag: 'wrote_someone' }],
      outcome: `The sergeant reads it over your shoulder and doesn't pretend otherwise. "He used to ask us," he says. "Every year. Had anybody come. We never liked to tell him about the feet."` },
  ],
});
decision({
  id: 'about_the_lamp', kind: 'story', title: 'About the lamp', scene: 'window', speaker: 'petitioner', speakerName: 'Old Pask, lampman', order: 18,
  trigger: S => winter(S) && S.t >= 13 && S.t <= 23 && !revealed(S) && !!chose(S, 'north_lamp') && !shutIn(S),
  text: S => (flag(S, 'lamp')
    ? `Old Pask has come about the lamp. When he goes up to light it, there is a woman on the last hill, standing in the snow. He thought that you ought to know. "She doesn't want anything," says Pask. "She waits until I've got it lit, and then she goes." He turns his hat round. "I've got into the way of waving."`
    : flag(S, 'lamp_gate')
      ? `Old Pask has come about the lamp that you moved. There are footprints all round the keep this morning, close in under the wall. Bare feet, and small. They stop below every window. "I used to see her up on the hill," says Pask. "She'd look at the light, and then she'd go home. I don't think she can find it."`
      : `Old Pask has come about the lamp that you put out. There is a woman on the last hill. She has stood there for three nights, in the snow, looking at that window. "She always used to go, once I'd lit it," says Pask. "I never liked to mention it." He has brought the lamp with him, in case. He has polished it.`),
  options: [
    { id: 'lamp', label: S => (flag(S, 'lamp') ? 'Go up and wave' : 'Put the lamp back'), hint: S => (flag(S, 'lamp') ? 'You would feel ridiculous.' : 'It is only twelve gold.'),
      effects: [{ gold: -12, if: S => !flag(S, 'lamp') }], hidden: [{ flag: 'waved', if: S => !!flag(S, 'lamp') }, { flag: 'lamp_back', if: S => !flag(S, 'lamp') }, { flag: 'lamp' }, { unflag: 'lamp_gate' }, { unflag: 'lamp_out' }],
      outcome: S => (flag(S, 'lamp') ? `It is freezing up there. You stand beside him at the window, and put your hand up. It is nearly dark, and she is a long way off, and it is hard to be certain. You think that she puts up hers.`
        : `Pask is up the ladder before you have finished saying it. You go out into the yard to look. It is only a small light. A long way off, on the hill, something that you had taken for a post turns round, and walks away.`) },
    { id: 'shoes', label: 'Leave some shoes out', hint: 'She will catch her death.',
      effects: [{ commons: 2 }], hidden: [{ flag: 'left_shoes' }],
      outcome: `There is a pair at the back of your mother's press, hardly worn. They look about the right size. Pask takes them up the hill, and stands them side by side in the snow. In the morning they have gone.` },
    { id: 'fetch', label: 'Have her fetched in', hint: 'She can\'t stay out there.',
      effects: [{ unrest: 2, p: 'seat' }], hidden: [{ flag: 'sent_blanket' }],
      outcome: `Two of the guard go up with a blanket. They are back within the hour, and they still have it. "She took it, {grace}," says the elder. "She had a look at it. Then she put it round Tam here, and did up the pin."` },
  ],
});
decision({
  id: 'crypt_faces', kind: 'story', title: 'A face for the tomb', scene: 'crypt', speaker: 'petitioner', speakerName: 'Hob, a mason', order: 40,
  trigger: S => S.t >= 8 && S.t <= 13,
  text: `Hob needs a face for your father's tomb. As he was, old, in his boots? Or young, and barefoot, like the first kings? You had never noticed. The oldest ones are all young. "The books say war," says Hob. "None of them's got a scar." He'd match your mother's, but your father closed that one himself, the winter the river froze, and wouldn't be helped.`,
  options: [
    { id: 'old', label: 'As he was', hint: 'He had earned every line.',
      effects: [{ gold: -15 }, { honor: 4 }], hidden: [{ flag: 'father_true' }],
      outcome: `Hob gets the frown on the first day and spends a week trying to take it out again. He has done the hands from memory. "Little burns, all over," he says. "Like a baker's."` },
    { id: 'young', label: 'Young, like the others', hint: 'The lords will like the company he keeps.',
      effects: [{ gold: -15 }, { lords: 6 }], hidden: [{ flag: 'father_young' }],
      outcome: `He lies there now at twenty-five, handsome, with cold feet, in a row of strangers. The lords file past and approve. You have been counting how many of them there are.` },
    { id: 'why', label: 'Ask the archive why', hint: 'Somebody must have written it down.',
      effects: [{ gold: -10 }, { keepers: -2 }], hidden: [{ flag: 'ansel_asked' }],
      outcome: `Brother Ansel, who is twenty and afraid of you, brings up the oldest book there is and opens it at the place. The page has been cut out, close to the spine, by somebody careful. "I'm sorry," he says, as if he had done it.` },
  ],
});

// ---------------------------------------------------------------------------------- Act II, on the way to the turn
decision({
  id: 'quiet_village', kind: 'chain', title: 'Nineteen bowls', scene: 'waste', speaker: 'ashwalker', urgent: true, long: true, cause: false,
  text: S => {
    const l = lastDraw(S);
    const day = flag(S, 'liora_fire') ? `is the ninth of Deepwinter. You know that date. It is the morning your sister woke up, and ate nine eggs.`
      : l ? `is for the day you ${deed(l)}.`
        : ({ send: `is for the day of the Jubilee, when thirty of yours walked home.`, ring: `is for the day of the Jubilee. You can remember how clear the bells were.`,
          quiet: `is for the day of the Jubilee, when they rang every bell in the north but yours.` }[chose(S, 'jubilee')] || `is for the day of the Luminary's Jubilee, when Sarn healed a thousand, and all the bells rang.`);
    const since = S.t - (flag(S, 'liora_fire') ? 3 : l ? l.t : 11), quiet = since <= 2 ? 'for weeks' : since <= 4 ? 'for the best part of a year' : 'for years';
    return `Skelby is the last village up a long valley. It had been quiet ${quiet} before anybody thought to wonder. It is colder indoors than out. Fourteen people at four tables, bowls full, cheeks red, hard as stones. The hermit is burying them, and could use a hand. There are nineteen bowls. There is a notch in the doorpost for each day of the cold. The last one ` + day;
  },
  options: [
    { id: 'dig', label: 'Dig', hint: 'The ground is like iron.',
      effects: [{ honor: 5 }, { keepers: -3 }], hidden: [{ flag: 'dug' }, { later: 'what_was_there', in: 0 }],
      outcome: `He shows you how to use the pick without hurting your back. He says something over each of them. It is the ninth grave before you realise it is only their names. He went through the house first, to find out.` },
    { id: 'post', label: 'Take the doorpost home', hint: 'It is proof. You are not sure of what.',
      effects: [{ dread: 2 }, { lords: 2 }], hidden: [{ flag: 'doorpost' }, { later: 'what_was_there', in: 0 }],
      outcome: `It rides back beside you in the cart like a passenger. You have it stood in a corner of the council chamber. Nobody asks. Nobody hangs a cloak on it, either, though it is just the right height.` },
    { id: 'bowls', label: 'Ask about the other five', hint: 'Fourteen people. Nineteen bowls.',
      effects: [{ keepers: -2 }], hidden: [{ flag: 'asked_bowls' }, { later: 'what_was_there', in: 0 }],
      outcome: `"They got up," he says, and goes on digging. A few spadefuls later he seems to feel that this was rude. "Some do. On the tenth night. I think it's the ones who were in the middle of something."` },
    { id: 'us', label: 'It was us, wasn\'t it?', hint: 'You have been looking at that last notch.',
      effects: [{ honor: 3 }, { keepers: -4 }], hidden: [{ flag: 'guessed' }, { later: 'what_was_there', in: 0 }],
      outcome: `The pick stops. "I wondered if you'd say it," he says. "I'd a whole speech." It is getting dark, and there are five still to do. "I'll come to your door. When you've slept. It isn't a thing to be told standing in the snow."` },
  ],
});
decision({
  id: 'what_was_there', kind: 'chain', title: 'Kept warm', scene: 'kitchen', speaker: S => (home(S) ? 'liora' : 'petitioner'), speakerName: S => (home(S) ? 'Liora' : 'Cook'), order: 1, urgent: true,
  text: S => (home(S) ? `Liora has waited up, and kept your supper warm.` + (flag(S, 'liora_fire') ? ` She looks well. She has looked so well, ever since that winter.` : ``) : `Cook has waited up, and kept your supper warm. She takes off her apron and sits down across from you.`) +
    ` "Well?" she says. "What did he want you to see?" You feel in your coat for your gloves, and there is a spoon there. You must have picked it up. It is a small one. It has somebody's tooth marks in it.`,
  options: [
    { id: 'tell', label: 'Tell her what you saw', hint: S => (flag(S, 'liora_fire') && home(S) ? 'You could leave out the date.' : 'She will want to know why.'),
      effects: [], hidden: [{ flag: 'told_supper' }, { inc: 'bond' }],
      outcome: S => (flag(S, 'liora_fire') && home(S) ? `You tell her about the tables, and the bowls, and one very short grave. You don't mention the doorpost. "You've left something out," says your sister. You eat your supper. She watches you do it, all the way to the end.`
        : `You tell her. She gets up, and fetches another spoon, and pulls the dish over, and the two of you eat all of it, down to the bottom, because it is hot, and it is there.`) },
    { id: 'cold', label: 'Say it was the cold', hint: 'It was.',
      effects: [], hidden: [{ flag: 'said_cold' }],
      outcome: `"Just the cold?" "Just the cold," you say. You had not known that one could tell a lie by telling the truth. She takes your plate. "You haven't touched it," she says.` },
    { id: 'drawer', label: 'Put it in the drawer', hint: 'With the other spoons. It is only a spoon.',
      effects: [], hidden: [{ flag: 'spoon' }],
      outcome: `You open the drawer, and drop it in, and shut it. You won't ever know, after that, which one it is. You think about it at breakfast. You will think about it at every breakfast, for years.` },
  ],
});
decision({
  id: 'letter_one', kind: 'story', title: 'The council table rocks', scene: 'council', speaker: 'none', order: 13,
  trigger: S => S.t >= 13 && S.t <= 19 && !revealed(S),
  text: `The council table has always rocked. A mason has found out why. There is a wad of paper under one leg, and it is a list, in your father's hand.\nHarrowdale barley, 1.\nThe shrine roof, 3.\nOld Hale's lungs, 1.\nA fine day for the wedding, 2.\nIt goes on overleaf. One line has been scratched out so hard that the pen went through.`,
  options: [
    { id: 'council', label: 'Read it to the council', hint: 'They served him for longer than you did.',
      effects: [{ loyalty: 5, seat: 'all' }], hidden: [{ flag: 'letter_read' }],
      outcome: S => (who(S, 'marshal') === 'brannoch'
        ? `"Old Hale," says Sir Brannoch. "That's my father. They said that he wouldn't see the spring, and he had ten more years." He holds the paper nearer to the candle. "One what?" he says.`
        : `"It isn't money," says {chancellor}. "He'd have carried it over." It goes all the way round the table and comes back to you. "One what?" says {marshal}.`) },
    { id: 'liora', label: 'Show it to Liora', hint: 'She has kept nothing of his.', req: S => (home(S) ? null : 'She is not here.'),
      effects: [], hidden: [{ flag: 'letter_to_liora' }, { inc: 'bond' }],
      outcome: `"I remember that wedding," says Liora. "We had it outside. In March. Everybody said how lucky it was." She turns the paper over, and turns it back. She has stopped smiling. "Two what?" she says.` },
    { id: 'back', label: 'Put it back', hint: 'He can\'t have meant anybody to find it.',
      effects: [{ lords: 2 }], hidden: [{ flag: 'letter_hidden' }],
      outcome: `You fold it up along his folds, and kneel down, and put it back where he put it. The table still rocks. It had never used to trouble you.` },
  ],
});
decision({
  id: 'solmere_gate', kind: 'story', title: 'The High Hearth', scene: 'ruin', speaker: 'none', order: 10, urgent: true, fired: 'engine',
  text: `The High Hearth of the empire, that failed and took the world with it. It is a hole you could drop a village into. Along the edge, in rows, are buckets. Hundreds of them, the ropes rotted to the handles. Somebody stacked them. You have seen people run from a disaster. They do not put the buckets back.`,
  options: [
    { id: 'ring', label: 'Take the Emperor\'s ring', hint: 'It was left on the top step.',
      effects: [{ honor: 4 }, { lords: 4 }], hidden: [{ flag: 'aurelian_ring' }],
      outcome: `It is where a man would put it if he needed both hands. On the inside, where only the wearer would know, someone has scratched a line with a nail. "It was not an accident. A."` },
    { id: 'read', label: 'Read the wall behind them', hint: 'There is writing. A great deal of it.',
      effects: [{ keepers: -2 }], hidden: [{ flag: 'solmere_read' }],
      outcome: `Four hundred names, in four hundred hands, and some of them only crosses. At the top, in capitals: WE PUT IT OUT. WE WOULD LIKE TO BE FORGIVEN. And under that, smaller, in a different hand: or thanked.` },
    { id: 'light', label: 'Ask how to relight it', hint: 'Somebody in Dawnspire will know.', agenda: 'sarn',
      advice: { whisperer: 'They have people there who study nothing else. It costs a stamp, {grace}.' },
      effects: [{ rel: 12, house: 'sarn' }, { keepers: 5 }], hidden: [{ flag: 'asked_high_hearth' }],
      outcome: `The answer comes so quickly that they must have had it ready. There are drawings. There is a list of what it would need, with quantities. The last line of the list says only "the north".` },
  ],
});

// ---------------------------------------------------------------------------------- after the turn
// Liora asks, unless she has known since the night of the rake
const asks = S => home(S) && !chose(S, 'her_bag');
decision({
  id: 'who_knows', kind: 'story', title: 'You are being nice', scene: 'hall', speaker: S => (asks(S) ? 'liora' : 'chancellor'), order: 6, urgent: true,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t > seen(S, 'what_now') && (chose(S, 'what_now') !== 'feed' || !home(S) || !!chose(S, 'her_bag')),
  text: S => (asks(S)
    ? `You have told nobody${S.flags.letter_read ? ` what the list means. It has been a season` : ` who didn't know. It has been a whole season`} and you have sat through ninety dinners. ${S.liora && S.liora.role === 'envoy' ? `Liora is home from the Quay for a week, and it has taken her one evening.` : `Now Liora is in the doorway with her arms folded.`} "You're being nice to people," she says. "${who(S, 'warden') === 'thessaly' ? `Thessaly` : `Cook`} keeps crying in cupboards. The hermit has started saying good morning to you as if you were ill. What is it?"`
    : `You have told nobody${S.flags.letter_read ? ` what the list means. It has been a season` : ` who didn't know. It has been a whole season`} and you have sat through ninety dinners. {chancellor} has begun leaving a chair free beside you, in case you should want to say something, and tonight sits down in it. "You have been thanking the servants, {grace}," says {chancellor}. "All of them. By name. What is it?"`),
  options: [
    { id: 'realm', label: 'Tell the realm', hint: 'All of it. Aloud, from the steps.',
      effects: [{ honor: 10 }, { commons: -8 }, { keepers: -12 }, { rel: -20, house: 'sarn' }, { rel: 12, house: 'hollin' }], hidden: [{ flag: 'told_realm' }, { later: 'the_steps', in: 0 }],
      outcome: `You try it on the dog first. It sounds no better aloud. You take out everything about your father, and then you put it all back in. In the morning you have the bell rung.` },
    { id: 'council', label: 'Tell the council', hint: 'Four people can keep a secret.',
      effects: [{ loyalty: 5, seat: 'all' }], hidden: [{ flag: 'told_council_truth' }, { later: 'it_gets_out', in: 5 }],
      outcome: `{chancellor} asks for the figures, and halfway through them asks you to stop. {marshal} goes and stands in the yard. It is agreed that nobody will say anything until there is something better to say.` },
    { id: 'bury', label: 'Say that you are tired', hint: 'It would break them. It might.',
      effects: [{ keepers: 3 }], hidden: [{ flag: 'buried_truth' }, { later: 'it_gets_out', in: 7 }],
      outcome: S => (asks(S) ? `She doesn't answer. She has your mother's way of waiting. "That's what he used to say," says Liora, and goes up to bed.`
        : `{chancellor} folds a napkin into four. "That is what your father used to say," says {chancellor}, and passes the bread.`) },
  ],
});
decision({
  id: 'the_steps', kind: 'chain', title: 'Four minutes', scene: 'village', speaker: 'petitioner', speakerName: 'A woman with a boy', order: 0, urgent: true, long: true, cause: false,
  text: `You had written out four pages. It takes four minutes, from the steps, and nobody coughs. That night, street by street, they put out their hearth-lights and lay ordinary fires, and sit up to keep them in. One woman hasn't gone home. There is a boy of six asleep on her shoulder. He had the red sleep, three winters ago, and she carried him to Dawnspire, and he was up again by the Friday. She would only like to know who it was.`,
  options: [
    { id: 'tell', label: S => (flag(S, 'liora_fire') ? 'Tell her about yours' : 'Say that you don\'t know'), hint: S => (flag(S, 'liora_fire') ? 'There were fourteen.' : 'It is true. It is no use to her.'),
      effects: [{ honor: 4 }], hidden: [{ flag: 'square_boy' }],
      outcome: S => (flag(S, 'liora_fire') ? `You tell her their names, and what you had got for them. She listens to all fourteen. "Mine was only the one, I expect," she says at last. "He wasn't very big." She looks down at him. "He's to be told, though. When he's older."`
        : `Nobody does, you say. It doesn't keep a list. She nods for some time. "Well, he's to be told," she says. "When he's older. He's to be told that there was somebody." She does up his top button.`) },
    { id: 'mine', label: 'Say it was your doing', hint: 'The crown\'s fire. The crown\'s fault.',
      effects: [{ commons: 4 }], hidden: [{ flag: 'square_boy' }],
      outcome: `She thinks about it. "That's kind, {grace}," she says. "Only it was me that asked. I was on my knees. I'd have asked for anything." She moves him to the other shoulder. He doesn't wake up.` },
    { id: 'carry', label: 'Offer to carry the boy', hint: 'It is late, and he is getting heavy.',
      effects: [{ commons: 3 }, { keepers: 2 }], hidden: [{ flag: 'square_boy' }],
      outcome: `She looks at you as if nobody had ever offered. You go down through the dark streets side by side, past all the small new fires, and neither of you says any more about it. He is as warm as a loaf.` },
  ],
});
decision({
  id: 'it_gets_out', kind: 'chain', title: 'Nailed to the granary', scene: 'village', speaker: 'herald', urgent: true, cause: false,
  when: S => !flag(S, 'told_realm'),
  text: S => `It is nailed to the granary door, in ${flag(S, 'crowns_told') ? `some herald's` : `somebody else's`} words. They are not bad words. They have most of it right. Three hundred people are standing there, and those who can read are reading it to those who can't. ` +
    (flag(S, 'buried_truth') ? `At the bottom, so that there can be no doubt, is your own seal, cut from a letter about something else.` : `Nobody has touched the granary. They are all looking up the hill, at the smoke from your chimney.`),
  options: [
    { id: 'read', label: 'Read the rest aloud', hint: 'They have left some things out.',
      effects: [{ honor: 4 }, { commons: -9 }, { keepers: -8 }, { rel: -15, house: 'sarn' }], hidden: [{ flag: 'told_realm' }, { flag: 'told_late' }],
      outcome: `You take it down, and read it to them properly, and put in the parts they missed. When you have finished, a woman near the front says, "How long have you known?" You tell her that, too.` },
    { id: 'lie', label: 'Call it a Sarn lie', hint: 'Some of them will want to believe you.',
      effects: [{ honor: -9 }, { commons: 3 }, { rel: -20, house: 'sarn' }], hidden: [{ flag: 'lied_about_fire' }],
      outcome: `It works, on the whole. They go home. But that winter you notice that people have stopped holding their children up to the Hearth, and have begun holding them a little behind.` },
    { id: 'burn', label: 'Have it taken down', hint: 'It will be up again tomorrow.',
      effects: [{ dread: 7 }, { commons: -13 }], hidden: [{ flag: 'burned_the_paper' }],
      outcome: `By the next morning there are forty of them, on forty doors, in forty kinds of handwriting. One is on yours.` },
  ],
});
// She came home after everybody had been told, so she was not on the steps that day.
const awayThen = S => ['she_comes_back', 'liora_comes_back'].some(id => chose(S, id) && seen(S, id) > seen(S, 'who_knows'));
decision({
  id: 'liora_learns', kind: 'story', title: 'What were their names', scene: 'hall', speaker: 'liora', order: 5, urgent: true,
  trigger: S => revealed(S) && home(S) && !!flag(S, 'liora_fire') && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows'),
  text: S => (flag(S, 'told_realm') && !awayThen(S) ? `She stood behind you on the steps when you told them all, and she hasn't said a word since. Now she has counted back. ` : `She knows. ${who(S, 'warden') === 'thessaly' ? `Thessaly` : `Cook`} told her, or the hermit did, or she can count. `) + `You can see it from the far end of the hall. She walks the whole length of it, between the tables, with everybody watching, and stops in front of you, and asks quite quietly what their names were.`,
  options: [
    { id: 'names', label: 'Read them to her', hint: 'The hermit has them, on a list.',
      effects: [{ honor: 5 }], hidden: [{ flag: 'named_them' }, { inc: 'bond' }],
      outcome: `Piet. Petra, and her mother. Both Quentins. Pim, who was four. She says each one after you, to get it right. In the morning she goes down to the almshouse and takes off her rings and starts on the floors.` },
    { id: 'dont', label: 'Say you do not know', hint: 'She has always known when you lie.',
      effects: [{ dread: 2 }], hidden: [{ flag: 'lied_names' }],
      outcome: `"Yes, you do," says Liora. She waits a little longer, in case. Then she goes out to the stable in her stockings and asks the hermit, and he tells her, all fourteen, and what they had been having for supper.` },
    { id: 'again', label: 'I would do it again', hint: 'It is true. That is the trouble.',
      effects: [], hidden: [{ flag: 'do_it_again' }, { inc: 'bond' }],
      outcome: `She does not speak to you for a month. You pass on the stairs like ships. Then one evening she sits down beside you at supper, and takes hold of your hand, and goes on eating with the other one.` },
  ],
});
decision({
  id: 'liora_sorry', kind: 'story', title: 'Pass the bread', scene: 'hall', speaker: 'liora', order: 5, urgent: true,
  trigger: S => revealed(S) && home(S) && !flag(S, 'liora_fire') && !chose(S, 'her_bag') && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows'),
  text: `Liora has not been angry for a week, and it is frightening everyone. She finds you by the well. "I called him a murderer," she says. "At dinner. I was ten. I said he let her die because he was mean. And he said, 'Pass the bread.'" There is more, but she cannot do the next bit, so she just stands there.`,
  options: [
    { id: 'let', label: 'He let you think it', hint: 'It must have been the safest thing.',
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'forgave_him' }],
      outcome: `"Because if I knew, I'd have..." She stops. She is working it out, all of it, twelve years of dinners. "He must have been so lonely," says Liora. "The stupid man. The stupid, stupid man."` },
    { id: 'knew', label: 'He knew you loved him', hint: 'You do not know that he did.',
      effects: [{ commons: 2 }], hidden: [{ inc: 'bond' }],
      outcome: `"He did not." She blows her nose on your sleeve, the one with the ink on it. "But that's kind. You're a terrible liar. It's the nicest thing about you."` },
    { id: 'stay', label: 'Stand there too', hint: 'There is a council waiting for you.',
      effects: [{ loyalty: -2, seat: 'all' }], hidden: [{ inc: 'bond' }, { flag: 'stood_there' }],
      outcome: `A page comes to say that the council is waiting, and sees you both, and goes away again. A bucket comes up from the well with nobody pulling it, or so it seems, and then it turns out that you are both holding the rope.` },
  ],
});
// what it was that you wanted, on the day that Skelby paid for: one word, as he will hear it
const GOT = { thin_harvest: 'Barley', bless: 'Barley', first_council: 'A warm evening', mend: 'Some other people', kindle: 'A fire', forge: 'Swords', recruit: 'Swords', emberguard: 'Swords', calm: 'A quiet town',
  farsight: 'A look at the map', ward: 'A wall', wardstone: 'A wall', high: 'A battle', battle: 'A battle' };
const paid = S => emberLog(S).filter(e => e.t <= (seen(S, 'quiet_village') > 0 ? seen(S, 'quiet_village') : S.t)).pop() || null;
decision({
  id: 'what_did_you_get', kind: 'story', title: 'The man from Skelby', scene: 'hall', speaker: 'petitioner', speakerName: 'A man from Skelby', order: 34,
  trigger: S => !!flag(S, 'told_realm') && S.t <= 31 && S.t > Math.max(seen(S, 'who_knows'), seen(S, 'it_gets_out')),
  text: `He has walked in past the porter with his hat on. He was at his sister's, for the baby, the night that Skelby sat down to supper. He had four at that table. "You told them what it does," he shouts. "You never said what you wanted it for. So what did you get? For mine? What did you GET?"`,
  options: [
    { id: 'tell', label: 'Tell him', hint: 'You do know. You looked it up.',
      effects: [{ honor: 4 }], hidden: [{ flag: 'told_skelby' }],
      outcome: S => {
        const l = paid(S);
        if (flag(S, 'liora_fire') && home(S)) return `"Her," you say. He walks up to Liora, and has a good look, as you would at a horse. She lets him. "What's your name?" says Liora. "You don't get that," he says. "You've had enough off me."`;
        if (flag(S, 'liora_fire')) return `"My sister," you say. "She was ill." "And is she well now?" She is, you tell him. He had not been expecting that. He had walked three days to hate it. "Good," says the man from Skelby. "Good. Well."`;
        if (l) return (GOT[l.why] ? `"${GOT[l.why]}," you say.` : `You tell him that you would have to look it up.`) + ` He waits for the rest of it. The whole hall is waiting for the rest of it. There isn't any.`;
        return `"Nothing," you say. "It was the Jubilee, at Dawnspire. They healed a thousand people." "Who?" says the man. You can't tell him one of their names. He tells you all of his.`;
      } },
    { id: 'land', label: 'Offer him land', hint: 'It is what you have got.',
      effects: [{ gold: -40, scale: true }, { commons: 2 }], hidden: [],
      outcome: `"I've got land," he says. "I've got Skelby. I've got ALL of it." He takes a bread roll off your table, and goes. You had him followed. He sleeps in a different house up there every night, to keep them aired.` },
    { id: 'out', label: 'Have him taken out', hint: 'There are two hundred people listening.',
      effects: [{ dread: 5 }, { commons: -7 }], hidden: [{ flag: 'skelby_out' }],
      outcome: `It takes three of them. He is still asking when they get him to the gate, and he has a voice that was made for calling cows. You can hear him from the hall, and then from your own room, with the shutters closed.` },
  ],
});
decision({
  id: 'thessaly_breaks', kind: 'story', title: 'Forty years of good morning', scene: 'hearth', speaker: 'warden', order: 25,
  trigger: S => revealed(S) && who(S, 'warden') === 'thessaly' && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 3,
  text: `Thessaly has come to hand you her keys, and hasn't let go of them. "Forty years I've told people what it cost me," she says. "I had the children wave to it. I've been going back over them at night, every one, and who it was." She looks up at you, and stops. "Give me a job, child. Something that's only what it looks like."`,
  options: [
    { id: 'sick', label: 'A house for the sick', hint: 'Willow bark and clean sheets.',
      effects: [{ gold: -60, scale: true }, { commons: 6 }], hidden: [{ flag: 'thessaly_healer' }],
      outcome: `She is bad at it for a month and then she is frightening at it. People get better slowly, and complain the whole way. She says it is the loveliest noise she has ever heard.` },
    { id: 'keep', label: 'Keep the door for me', hint: 'Let nobody feed it. Not even me.',
      effects: [{ loyalty: 15, seat: 'warden' }, { keepers: -4 }], hidden: [{ flag: 'thessaly_keeps' }],
      outcome: `She has a chair moved to the top of the stair and sits in it with a stick across her knees. It is a small stick. In all that first month there is only one person she has to turn back, and it is you.` },
    { id: 'stair', label: 'Let her go down', hint: 'She says she\'d like to have paid for one.',
      effects: [{ honor: -4 }], hidden: [{ flag: 'thessaly_burned' }, { do: 'seat_falls', seat: 'warden', fate: 'dead' }],
      outcome: `She kisses you on the forehead, hard, like a seal on a letter, and leaves her shoes on the top step. For a whole season after that nobody north of the river dies of the cold. Not one.` },
  ],
});
decision({
  id: 'warm_house', kind: 'story', title: 'Six ordinary fires', scene: 'shrine', speaker: 'hollin', order: 35, long: true,
  trigger: S => S.t >= 13 && (rel(S, 'hollin') >= 50 || status(S, 'hollin') === 'ally' || status(S, 'hollin') === 'vassal') && !!status(S, 'hollin') && S.t >= seen(S, 'road_people') + 2,
  text: S => (flag(S, 'rowan_asked') ? `You have gone up to see what your father went up to see. ` : `Thane Rowan had asked you up to hunt. There is no hunt. `) +
    `There is a long hall, deep in the wood, that isn't on any map. Six ordinary fires. On the benches are some thirty grey people, in good coats. They got up in the night and walked, like the others, and his people went out after them, and fetched them in. Beside every one of them there is somebody talking. "Ten years," says Rowan, and puts another log on. "That one hummed, last week." Everybody stops, to listen. She hums.`,
  options: [
    { id: 'wood', label: 'Send wood, and company', hint: 'It takes years. He says so.',
      effects: [{ mat: -30 }, { rel: 12, house: 'hollin' }], hidden: [{ flag: 'warm_house' }],
      outcome: S => (flag(S, 'liora_bark') ? `"And the bark?" you ask him. "Does nothing," says Rowan. "People like to have something to do with their hands." By spring there are two of them humming, and a disagreement about the tune.`
        : `Two hundred loads of split oak, and fifty volunteers who are told only to bring a story. Most of them bring knitting too. By spring there are two people humming, and a disagreement about the tune.`) },
    { id: 'bring', label: 'Ask to bring yours here', hint: 'You have some. Everybody has some.',
      effects: [{ commons: 5 }], hidden: [{ flag: 'warm_house' }],
      outcome: `"Don't bring them," says Rowan. "Build a hall. Any hall. It wants to be warm, and a bit too loud." It is the longest speech that anyone can remember the Thane making.` },
    { id: 'fight', label: 'Ask if they would fight', hint: 'Nothing seems to hurt them.',
      effects: [{ rel: -15, house: 'hollin' }, { dread: 4 }], hidden: [{ flag: 'warm_house' }],
      outcome: `Rowan lets a log burn right through before he answers. "I showed this to your father," he says. "He took his coat off, and gave it to the nearest one, and went out and cut wood until it was dark."` },
  ],
});

decision({
  id: 'cut_page', kind: 'story', title: 'It says a king', scene: 'crypt', speaker: 'petitioner', speakerName: 'Brother Ansel', order: 15, patient: 25,
  // he speaks of the longest night, and may go out into it; and nobody asks for the warden's keys after that (new_warden in council.js)
  trigger: S => revealed(S) && winter(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 3 && (!!who(S, 'warden') || !!chose(S, 'new_warden')),
  text: `Brother Ansel has found the page that was cut from the oldest book, sewn into a hymnal. "On the longest night the king gives away his coat," he reads, "and his shoes, and goes out, and the fire is fed, and it takes no one else." He has already unlaced his own. "It says a king," says Ansel. "I don't see that it need be."`,
  options: [
    { id: 'faces', label: 'Have him lace them up', hint: 'He is about the age that they were.',
      effects: [{ honor: 3 }], hidden: [{ flag: 'knows_bargain' }],
      outcome: `He does, on the wrong feet. When he has gone you take a lamp down to the tombs. Twenty-four. Twenty-six. Nineteen. Bare stone toes, all along the row. You are saying something under your breath, and it rhymes.` },
    { id: 'who', label: 'Ask who cut it', hint: 'Somebody wanted to grow old.',
      effects: [{ rel: -4, house: 'sarn' }], hidden: [{ flag: 'knows_bargain' }, { flag: 'knows_oriel' }],
      outcome: `"Saint Oriel. The first Luminary. It's his knife mark. We've got the knife, {grace}, in a gold box. I dust it." Ansel has one shoe back on. "He lived to be ninety," he says, and stops with the other in his hand.` },
    { id: 'let', label: 'Let him go', hint: 'It would be only one. And he has offered.',
      effects: [{ commons: 6 }, { honor: -7 }], hidden: [{ flag: 'knows_bargain' }, { flag: 'ansel_went' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `On the longest night he gives his coat to the porter, and thanks him for taking it, and goes out by the north gate. Afterwards you send for the parish books, and add up everybody whom the cold took that night. It is one.` },
    { id: 'burn', label: 'Burn the page', hint: 'Nobody need know that there is a choice.',
      effects: [{ keepers: 3 }, { dread: 3 }], hidden: [{ flag: 'knows_bargain' }, { flag: 'burned_page' }],
      outcome: `It goes up like a leaf. "I know it by heart, {grace}," says Ansel. "I'm sorry. I read things twice." He laces up his shoes. He makes a proper double bow, as you would for a journey.` },
  ],
});
// he knew it by heart
decision({
  id: 'by_heart', kind: 'story', title: 'The longest night', scene: 'snow', speaker: 'petitioner', speakerName: 'The night porter', order: 4, urgent: true,
  cause: 'Because you burned the page.',
  trigger: S => !!flag(S, 'burned_page') && winter(S) && S.t > seen(S, 'cut_page'),
  text: `The night porter is wearing Brother Ansel's coat. "He made me take it, {grace}. He said, would I do him a kindness. He gave his boots to a carter who hadn't asked." It was the coldest night in living memory, and nobody else died of it, from here to the river. They have carried him in. He has a list of drains in his pocket.`,
  options: [
    { id: 'kings', label: 'Lay him with the kings', hint: 'There is a space at the end of the row.',
      effects: [{ gold: -15 }, { honor: 4 }, { commons: 4 }], hidden: [{ flag: 'ansel_king' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `Hob needs no telling about the feet. He gets the eyebrows wrong, the way they really were. It is the only one of them all that looks like the person. People begin to leave gloves.` },
    { id: 'page', label: 'Have it written out again', hint: 'You burned it. Somebody must remember it.',
      effects: [{ keepers: -6 }, { honor: 6 }], hidden: [{ flag: 'page_back' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `He had been telling people for months. The porter has the beginning, and the carter knows how it ends. One of Cook's pie thieves has the middle, and has set it to a tune. You nail it to the door of the archive yourself.` },
    { id: 'cold', label: 'Put down "the cold"', hint: 'It was.',
      effects: [{ honor: -6 }, { lords: 3 }], hidden: [{ flag: 'ansel_hidden' }, { do: 'seat_falls', seat: 'warden', fate: 'dead', if: S => who(S, 'warden') === 'ansel' }],
      outcome: `"Ansel, archivist, of the cold." The clerk asks you what his other name was. He had been in the house for seven years. The clerk leaves a gap for it, and rules a neat line underneath.` },
  ],
});
// ---------------------------------------------------------------------------------- the ninth night
// Company and an ordinary fire are the right thing to do, and sometimes they are not enough. One Ember would be.
const wickHere = S => flag(S, 'wick') !== 'lost';
decision({
  id: 'twelve_nights', kind: 'story', title: 'The ninth night', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 7, urgent: true, long: true,
  trigger: S => revealed(S) && S.t >= 21 && S.t <= 27 && (winter(S) || S.t % 4 === 2) && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows'),
  text: S => `Wick, the kitchen boy, has the red sleep. He is twelve, and he gives his gloves away. Cook has done all of it: the wood, the soup, the talking. This is the ninth night, and he isn't any warmer. "I know it works," says Cook. ` +
    (chose(S, 'the_stair') === 'soup' ? `"It didn't for the little one, I know that. ` : `"`) + (flag(S, 'buckle_warm') ? `It worked for Buckle. ` : flag(S, 'liora_nursed') || flag(S, 'liora_bark') ? `It worked for your sister. ` : `My mother swore by it. `) +
    `It only wants longer than he's got." She hasn't said the other thing. She has looked at the door of the Hearth stair, once, and then moved her chair, to have her back to it.`,
  options: [
    { id: 'one', label: 'One Ember', hint: S => ((S.oaths || []).some(o => o.id === 'cold_crown' && o.status === 'open') ? 'You swore. Not once, not for anyone. It is only one.' : 'Just one. Nobody would ever ask you whose.'),
      effects: [{ ember: -1 }], hidden: [{ flag: 'wick', v: 'woke' }, { later: 'the_ladder', in: 1 }],
      outcome: `He sits up in the middle of the story about the goose, and wants to know what happened to the dog. There is no dog in it. Cook goes into the larder and shuts the door. You can hear her in there, being happy.` },
    { id: 'sit', label: 'Take the tenth night yourself', hint: 'Somebody should be talking when he goes.',
      effects: [{ lords: -2 }, { commons: 4 }], hidden: [{ flag: 'wick', v: 'lost' }, { flag: 'buckle_gone', if: S => !!flag(S, 'buckle_warm') }],
      outcome: S => `You do the goose story, with the voices. He gets up in the middle of it. He goes out past you in his nightshirt, ` +
        (flag(S, 'buckle_warm') ? `and Buckle takes the good coat down off its hook, and goes after him.` : `and you go with him as far as the gate, still telling it, because he hadn't heard the end.`) },
    { id: 'ask', label: 'Ask Cook what she wants', hint: 'She has had him since he was six.',
      effects: [{ honor: 4 }], hidden: [{ flag: 'wick', v: 'lost' }, { flag: 'asked_cook' }],
      outcome: `"I want him back," says Cook. "And you'd go and find me somebody else's. And I'd know. I'd see it on you at breakfast." On the tenth night he gets up. She does up his top button, and lets him by.` },
  ],
});
// one Ember, and whoever was coldest
decision({
  id: 'the_ladder', kind: 'chain', title: 'The lamp wasn\'t lit', scene: 'window', speaker: 'petitioner', speakerName: 'The keep\'s bookbinder', order: 2, urgent: true, cause: false,
  text: S => (flag(S, 'lamp') || flag(S, 'lamp_gate')
    ? `Nobody lit the lamp last night. They found Old Pask at the top of his ladder, the can in one hand and the taper in the other, red-cheeked, hard as a post. `
    : `They have found Old Pask on the end of his bed, with that lamp in his lap, half polished, red-cheeked, hard as a post. `) +
    `He slept over the oil store. He never liked to mention the cold. The hermit went up to see. He came down with one small stone.`,
  options: [
    { id: 'light', label: 'Light it yourself', hint: 'It is getting dark, and somebody should.',
      effects: [{ honor: 2 }], hidden: [{ flag: 'pask_cold' }, { flag: 'lamp', if: S => !flag(S, 'lamp_gate') }],
      outcome: `He had trimmed the wick already. You hold on to the top of the ladder, and look out at the last hill. You can't see anybody. You wave, in case. He always did.` },
    { id: 'wick', label: 'Tell Wick', hint: 'He will ask how old Pask was.',
      effects: [], hidden: [{ flag: 'pask_cold' }, { flag: 'wick_knows' }, { flag: 'lamp', if: S => !flag(S, 'lamp_gate') }],
      outcome: `He asks how old Pask was. You tell him, and he does the sum, out loud, with himself on the other side of it. After that it is Wick who goes up with the ladder, every night. He won't have anybody hold it for him.` },
    { id: 'bury', label: 'Bury him deep', hint: 'With a stone on it. You know why.',
      effects: [{ dread: 2 }], hidden: [{ flag: 'pask_cold' }],
      outcome: `You see to the stone yourself. On the tenth night it is lifted off, and laid to one side, out of the way of people's feet. His ladder has gone as well. There are drops of oil all the way to the north gate.` },
  ],
});

// ---------------------------------------------------------------------------------- the last evening
// she told you once that she was happy on about thirty days a year
const roof = S => !!flag(S, 'her_boots') && ['peace', 'truce', 'pact', 'ally', 'vassal'].indexOf(status(S, 'dravane')) >= 0;
decision({
  id: 'last_evening', kind: 'story', title: 'Four lights', scene: 'window', speaker: 'none', order: 1, urgent: true, fired: 'engine',
  text: S => `The wall is as ready as it is going to be. Everyone has been ordered to sleep, and nobody is asleep. From here you can see four lights: the kitchen, the stable, your father's old room, where you must have left a candle, and ` +
    (roof(S) ? `a lantern up on the tiles, next to a large yellow eye.` : `the guardroom.`) + ` There is time for one of them.`,
  options: [
    { id: 'kitchen', label: 'The kitchen', hint: S => (home(S) ? 'The walnuts are out.' : 'Cook never goes to bed.'),
      effects: [{ do: 'ready', k: 'folk', n: 6 }], hidden: [{ inc: 'bond' }, { flag: 'last_kitchen' }],
      outcome: S => (home(S) ? `You play until the bowl is empty and neither of you can remember who owes what. "If it's cold," says Liora at the door, not looking at you. "Where you're going. Wear the stupid hat."`
        : `Cook gives you an apron and no choice. There are six hundred loaves to shape before morning. Yours are the worst ones, and Cook puts them at the front.`) },
    { id: 'guardroom', label: S => (roof(S) ? 'The roof' : 'The guardroom'), hint: S => (roof(S) ? 'Her boots are under your chair again.' : 'They are writing letters.'),
      effects: [{ do: 'ready', k: 'host', n: 6 }], hidden: [{ flag: 'last_guardroom', if: S => !roof(S) }, { flag: 'last_roof', if: S => roof(S) }],
      outcome: S => (roof(S) ? `Seraphine has her back against the dragon, and has left you some of him. "I'm putting this one down," she says. You ask which the others were. She tells you them in order, with the dates. None of them is a battle.`
        : `{marshal} is writing letters for the ones who can't, and wants to know how to spell "beloved". You take half the pile. It is astonishing how many of them want to say the same three words, and how hard they work to find others.`) },
    { id: 'stable', label: 'The stable', hint: 'The horses make their own heat.',
      effects: [{ do: 'ready', k: 'walls', n: 6 }], hidden: [{ flag: 'last_stable' }],
      outcome: S => (flag(S, 'buckle') ? `Buckle has brought three bowls, as if he knew. Nobody says much. When you get up, the hermit says, "Thank you for the stable," very politely, like someone who is leaving in the morning.`
        : `He moves over in the straw to make room. You sit with your backs against the same warm horse. When you get up he says, "Thank you for the stable," very politely, like someone who is leaving in the morning.`) },
    { id: 'father', label: 'Your father\'s room', hint: 'His chair is too low for you.',
      effects: [{ honor: 3 }], hidden: [{ flag: 'last_father' }],
      outcome: S => `You sit in it anyway, and see what he could see from there. The length of the corridor. The door of the room you slept in when you were small. And past that, exactly framed, the north window` +
        (flag(S, 'lamp') ? `, with the lamp in it.` : `, and no lamp.`) },
  ],
});

// ---------------------------------------------------------------------------------- who is on the wall
wall({ who: 'Buckle', when: S => !!flag(S, 'buckle_warm') && !flag(S, 'buckle_gone'), text: 'Buckle is filling the big pot, to take out beyond the gate later on. They haven\'t tried hard to stop him.' });
wall({ who: 'Buckle', when: S => !!flag(S, 'buckle_out'), text: 'Cook has left a clean ladle on the step outside the gate, and dares anybody to move it.' });
wall({ who: 'Cook', when: S => chose(S, 'walker_weeps') !== null, text: 'Cook is up here with a cauldron, feeding people who say they are not hungry, and being right.' });
wall({ who: 'The sergeant', when: S => !!flag(S, 'watched') && flag(S, 'stand') === 'lastlight' && !chose(S, 'two_hundred'), text: 'The watch book has come down from Lastlight on its own, with a boy. The last line isn\'t the sergeant\'s writing.' });
wall({ who: 'The sergeant', when: S => !!flag(S, 'watched') && flag(S, 'stand') !== 'lastlight', text: 'The old sergeant from Lastlight has the watch book under his arm. He has left tonight\'s line empty.' });
wall({ who: 'Hob', when: S => chose(S, 'crypt_faces') !== null, text: 'Hob the mason is setting one last stone. He has carved a face on the inside, where only he will know.' });
wall({ who: 'Wick', when: S => chose(S, 'the_ladder') === 'wick', text: 'Wick is up the ladder with the oil. There\'s a war on, you tell him. "There\'s a lamp on," says Wick.' });
wall({ who: 'Pask', when: S => !!flag(S, 'lamp') && !flag(S, 'pask_cold'), text: 'Old Pask passes with his ladder and oil. There\'s a war on, you tell him. "There\'s a lamp on," says Pask.' });
wall({ who: 'Thessaly', when: S => !!flag(S, 'thessaly_healer'), text: 'Mother Thessaly has laid out sixty clean beds and is telling them, loudly, that they had better stay clean.' });
wall({ who: 'The lads', when: S => !!flag(S, 'walkers_shot'), text: 'The lads who shot the eleven have asked to stand together. They will not say what they saw. They have brought blankets.' });
wall({ who: 'The gate', when: S => !!flag(S, 'walkers_let_go'), text: 'They used to leave the north gate on the latch. By morning it was always shut. Tonight it is barred.' });
wall({ who: 'The bowman', when: S => !!flag(S, 'told_lad_truth'), text: 'The bowman who knew one by his ears has come up with no arrows, and a list of names from his village.' });
wall({ who: 'Prue', when: S => !!flag(S, 'prue_knows'), text: 'Prue is spreading ash on the icy steps. She has a white hair now. She says that she got it honestly.' });
wall({ who: 'Prue', when: S => !!flag(S, 'prue_praised'), text: 'Prue is sitting up with the fire, as somebody has to. She still thinks it is her that pays.' });
wall({ who: 'The man from Skelby', when: S => !!chose(S, 'what_did_you_get'), text: 'The man from Skelby has the north corner. He has told the sergeant to tell you that he hasn\'t come for you.' });
wall({ who: 'The porter', when: S => !!flag(S, 'ansel_went') || !!chose(S, 'by_heart'), text: 'The porter has Brother Ansel\'s coat on. It is too small for him. He won\'t hear of a better one.' });
