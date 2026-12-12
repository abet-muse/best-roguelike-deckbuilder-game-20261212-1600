// Ember Vault — seeded RNG + run state.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
import { starterDeck } from './cards.js';
import { buildMap } from './map.js';
export function createRun(seed) {
  const rng = mulberry32(seed);
  return {
    seed, rng,
    screen: 'map',               // map | combat | reward | victory | defeat
    hp: 62, maxHp: 62, gold: 40, block: 0,
    deck: starterDeck(),         // card ids the player owns (grows via rewards)
    map: buildMap(rng),
    combat: null, rewards: [], lastRewardFrom: null,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0, goldEarned: 0, turns: 0 },
    log: ['You light your lantern and descend into the Ember Vault…'],
  };
}
