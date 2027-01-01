// A chance in words: the same on a card, on the map and before a battle. The number always stands beside it.
const WORDS = [[95, 'Certain'], [80, 'Very likely'], [62, 'Likely'], [56, 'Fair chance'], [45, 'Even odds'], [20, 'Unlikely'], [6, 'Very unlikely'], [-Infinity, 'Hopeless']];
// percent: 0 to 100, counted the way it is shown
export const percentWord = percent => WORDS.filter(w => Math.round(percent) >= w[0])[0][1];
// "Likely victory", but "Even odds"
export const ofVictory = word => (/likely|certain/i.test(word) ? word + ' victory' : word);
