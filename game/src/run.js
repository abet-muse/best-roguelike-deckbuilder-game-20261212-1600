// Ember Vault — run flow: map -> combat -> card reward (choose 1 of 3) -> next node -> BOSS -> victory/defeat.
import { findNode, completeNode } from './map.js';
import { startCombat } from './combat.js';
import { rewardPool } from './cards.js';
import { sfx } from './audio.js';

export function enterNode(run, nodeId) {
  const node = findNode(run.map, nodeId);
  if (!node || !run.map.available.includes(nodeId)) return;
  run.lastRewardFrom = nodeId;
  if (node.kind === 'rest') {
    run.hp = Math.min(run.maxHp, run.hp + 18);
    run.gold += 15;
    run.log.push('You rest by a brazier: +18 HP, and find 15 Gold in the ashes.');
    sfx.win(); finishNode(run, nodeId); return;
  }
  if (node.kind === 'treasure') {
    run.gold += 40; run.stats.goldEarned += 40;
    run.log.push('A treasure vault! +40 Gold. Choose a bonus card.');
    run.rewards = rewardPool(run.rng); run.screen = 'reward'; return;
  }
  startCombat(run, node); // battle / elite / boss
}
export function finishNode(run, nodeId) {
  completeNode(run.map, nodeId);
  run.combat = null;
  if (run.screen !== 'victory' && run.screen !== 'defeat') run.screen = 'map';
}
export function afterCombat(run) {
  // Called when combat screen reports a win and rewards are ready.
  if (run.screen === 'victory') return;
  run.rewards = rewardPool(run.rng);
  run.screen = 'reward';
}
export function chooseReward(run, idx) {
  const card = run.rewards[idx];
  if (card) { run.deck.push(card.id); run.log.push(`Added ${card.name} to your deck (now ${run.deck.length} cards).`); }
  sfx.click();
  finishNode(run, run.lastRewardFrom);
}
export function skipReward(run) {
  run.gold += 10; run.stats.goldEarned += 10;
  finishNode(run, run.lastRewardFrom);
}
