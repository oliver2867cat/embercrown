// Every promise a ruler can make. The rules that swear, watch and settle them are in js/engine/oaths.js.
//   to       whom it is sworn to: an estate id or a house id
//   text     the words sworn, as they appear in the Oath Ledger
//   about    what it asks, in plain words, for the one who is about to swear it
//   term     seasons until it is judged; 'reckoning' = judged by its scene in the last act; 'end' = held to the end of the reign
//   at       instead of term: the season index it is judged in
//   mark(S, ctx)  what is noted when the oath is sworn (a number, a town), kept on the oath as o.mark and handed back to check;
//            ctx is that of the card on which it was sworn
//   check(S, o) -> { state: 'open' | 'kept' | 'broken', progress: 0..1, note }
//            'broken' takes effect the moment it is true. 'kept' takes effect at once only if early: true, otherwise
//            it means "would be kept if it were judged today". An open oath that is not kept when it is judged is broken.
//   due      the decision raised when it is judged (the scene settles it with keepOath or breakOath)
import { oath } from '../oaths.js';
import { PROVINCES } from './provinces.js';

const held = S => Object.keys(S.prov || {}).filter(id => S.prov[id].owner === 'player');
const spent = S => (S.stats && S.stats.emberSpent) || 0;
const estate = (S, k) => Math.round((S.estates && S.estates[k]) || 0);
const clamp01 = x => Math.max(0, Math.min(1, x));
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

// an oath to leave the fire alone: broken by the first Ember drawn
const noEmber = (S, o) => {
  const drawn = spent(S) - (o.mark || 0);
  if (drawn > 0) return { state: 'broken', progress: 0, note: 'You drew on the fire.' };
  const left = o.due == null ? null : Math.max(0, o.due - S.t);
  return {
    state: 'kept', progress: left === null ? 1 : clamp01(1 - left / Math.max(1, o.due - o.made)),
    note: left === null ? 'No Ember drawn since you swore it.' : 'No Ember drawn. ' + plural(left, 'season', 'seasons') + ' to go.',
  };
};

oath({
  id: 'vow_shield', to: 'commons', title: 'Shield of the smallfolk', text: 'No one under my crown will starve.',
  about: 'It is judged when the game ends, in about nine years: the Commons must be at 50 or more. If your people go hungry twice before that, it is broken.',
  term: 'reckoning', due: 'due_shield',
  mark: S => (S.stats && S.stats.hunger) || 0,
  check: (S, o) => {
    const hungry = ((S.stats && S.stats.hunger) || 0) - (o.mark || 0), c = estate(S, 'commons');
    if (hungry >= 2) return { state: 'broken', progress: 0, note: 'Two hungry seasons. They counted.' };
    return { state: c >= 50 ? 'kept' : 'open', progress: clamp01(c / 50), note: 'Hungry seasons: ' + hungry + ' (two break it). Commons ' + c + ' of 50.' };
  },
  kept: [{ commons: 12 }, { honor: 8 }, { unrest: -8, p: 'all' }], broken: [{ commons: -14 }, { honor: -10 }, { unrest: 8, p: 'all' }],
});
oath({
  id: 'vow_restorer', to: 'lords', title: 'Restorer of the March', text: 'The March will be whole again, and I will hold every acre of it.',
  about: 'It is judged when the game ends, in about nine years: you must hold six towns, one of them Tollgate, and not have lost Harrowdale or Lastlight.',
  term: 'reckoning', due: 'due_restorer',
  check: S => {
    const h = held(S), toll = h.indexOf('tollgate') >= 0, lost = ['harrowdale', 'lastlight'].filter(p => h.indexOf(p) < 0), ok = h.length >= 6 && toll && !lost.length;
    return { state: ok ? 'kept' : 'open', progress: clamp01((Math.min(6, h.length) + (toll ? 1 : 0) - lost.length) / 7),
      note: 'Provinces of your own: ' + h.length + (h.length < 6 ? ' of 6. ' : '. It takes six. ') + (lost.length ? { harrowdale: 'Harrowdale', lastlight: 'Lastlight' }[lost[0]] + ' is lost, and it was yours to hold.' : 'Tollgate ' + (toll ? 'is yours.' : 'is not yours yet.')) +
        (h.length < 6 && Object.keys(S.houses || {}).some(x => S.houses[x].status === 'vassal') ? ' A vassal\'s land is his own, and isn\'t counted.' : '') };
  },
  kept: [{ lords: 12 }, { honor: 8 }, { manpower: 4 }], broken: [{ lords: -14 }, { honor: -10 }],
});
oath({
  id: 'vow_keeper', to: 'keepers', title: 'Keeper of the fire', text: 'The fire will not go out under me.',
  about: 'It is judged when the game ends, in about nine years: the fire under Cinderfell must still burn, and four of your towns must have a shrine.',
  term: 'reckoning', due: 'due_keeper',
  check: S => {
    const seat = S.prov && S.prov.cinderfell, n = held(S).filter(id => S.prov[id].b && S.prov[id].b.shrine).length;
    if (seat && seat.hearth && seat.hearth !== 'live') return { state: 'broken', progress: 0, note: 'The Hearth of Cinderfell is cold.' };
    return { state: n >= 4 ? 'kept' : 'open', progress: clamp01(n / 4), note: 'Provinces with a shrine: ' + n + ' of 4.' };
  },
  kept: [{ keepers: 12 }, { honor: 8 }, { ember: 3 }], broken: [{ keepers: -14 }, { honor: -10 }],
});
oath({
  id: 'debt_merrow', to: 'merrow', title: 'The bank paid in full', text: 'Every coin my father owed, before the Feast of Embers.',
  about: 'You must pay back everything you owe the bank before the autumn of Year 3.',
  at: 10, early: true, due: 'bank_date',
  mark: S => (S.debt && S.debt.owed) || 0,
  check: (S, o) => {
    const owed = (S.debt && S.debt.owed) || 0, was = Math.max(1, o.mark || owed || 1);
    return owed <= 0 ? { state: 'kept', progress: 1, note: 'Nothing owed.' } : { state: 'open', progress: clamp01(1 - owed / was), note: owed + ' gold still owed.' };
  },
  kept: [{ rel: 20, house: 'merrow' }, { honor: 8 }, { lords: 5 }], broken: [{ rel: -20, house: 'merrow' }, { honor: -8 }, { debt: 100 }],
});
// sworn in a letter to a town of yours that is under siege (events/inside.js); mark: which town
const enemy = (S, o) => o === 'rebels' || o === 'grey' || !!(S.houses && S.houses[o] && S.houses[o].status === 'war');
const ringed = (S, p) => (S.armies || []).some(a => a.siege && a.siege.p === p && a.owner !== 'player' && enemy(S, a.owner));
oath({
  id: 'relief', to: 'commons', title: 'We are coming', text: 'Hold on. We are coming.',
  about: 'You must drive the besiegers off before the gates open, or make peace with them.',
  term: 'end', early: true,
  mark: (S, c) => (c && c.p && ringed(S, c.p) ? c.p : held(S).filter(p => p !== 'cinderfell' && ringed(S, p))[0] || null),
  check: (S, o) => {
    const x = S.prov && S.prov[o.mark], name = PROVINCES[o.mark] ? PROVINCES[o.mark].name : 'The town';
    if (!x || x.owner !== 'player') return { state: 'broken', progress: 0, note: name + ' waited for you.' };
    return ringed(S, o.mark) ? { state: 'open', progress: 0.5, note: name + ' is still holding out.' } : { state: 'kept', progress: 1, note: 'The siege of ' + name + ' is over.' };
  },
  kept: [{ commons: 6 }, { honor: 6 }], broken: [{ commons: -8 }, { honor: -12 }],
});
oath({
  id: 'cold_year', to: 'hollin', title: 'A year without the fire', text: 'I will draw no Ember until the winter after this one.',
  about: 'You may spend no Ember for four seasons.',
  term: 4, mark: spent, check: noEmber,
  kept: [{ rel: 20, house: 'hollin' }, { honor: 5 }], broken: [{ rel: -25, house: 'hollin' }, { honor: -8 }],
});
oath({
  id: 'stag_oath', to: 'hollin', title: 'The stag oath', text: 'Four seasons without the fire, and then we are kin.',
  about: 'You may spend no Ember for four seasons. Then Hollin will be your ally.',
  term: 4, mark: spent, check: noEmber,
  kept: [{ ally: 'hollin' }, { rel: 20, house: 'hollin' }, { honor: 6 }], broken: [{ rel: -35, house: 'hollin' }, { honor: -10 }],
});
oath({
  id: 'cold_crown', to: 'commons', title: 'The cold crown', text: 'I will not draw on it again. Not once, not for anyone.',
  about: 'You may never spend Ember again.',
  term: 'end', mark: spent, check: noEmber,
  kept: [{ honor: 10 }], broken: [{ honor: -14 }, { commons: -10 }, { rel: -20, house: 'hollin' }],
});
oath({
  id: 'veterans_land', to: 'commons', title: 'Land for the men of Eskarne', text: 'Every one of you will have ground of your own.',
  about: 'You must hold five towns within two years, to have land to give away.',
  term: 8, early: true,
  check: S => {
    const n = held(S).length;
    return { state: n >= 5 ? 'kept' : 'open', progress: clamp01(n / 5), note: 'You need more land to give. Provinces ' + n + ' of 5.' };
  },
  kept: [{ commons: 7 }, { honor: 5 }, { unit: 'menatarms', n: 1, xp: 2 }], broken: [{ commons: -8 }, { honor: -7 }],
});
oath({
  id: 'two_crowns', to: 'dravane', title: 'The oath of two crowns', text: 'Her enemies are mine, and my road is hers.',
  about: 'You may never go to war with Queen Seraphine. Once, she will call on you for help.',
  term: 'end',
  check: S => {
    const d = S.houses && S.houses.dravane;
    if (d && d.status === 'war') return { state: 'broken', progress: 0, note: 'Your banners have met hers.' };
    return { state: 'kept', progress: 1, note: 'Kept, so far. She will call on you once.' };
  },
  kept: [{ honor: 6 }], broken: [{ honor: -12 }, { lords: -8 }, { rel: -30, house: 'dravane' }],
});
