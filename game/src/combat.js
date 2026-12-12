// Ember Vault — turn-based combat loop.
// Player turn: draw 5, Energy refills to 3/3 (big counter), play cards by click or keys 1-5,
// End Turn (button or Space) -> enemy acts on its telegraphed intent -> status ticks (Burn/Poison).
import { CARDS } from './cards.js';
import { makeEnemy, currentIntent, advanceIntent, encountersFor } from './enemies.js';
import { shuffle } from './state.js';
import { sfx } from './audio.js';

export function startCombat(run, node) {
  const ids = encountersFor(node.kind, node.act, run.rng);
  const enemy = makeEnemy(ids[0], run.rng);
  run.combat = {
    node, enemy, turn: 1, energy: 3, maxEnergy: 3,
    drawPile: shuffle(run.deck, run.rng), hand: [], discard: [], exhaust: [],
    playerBlock: 0, playerVuln: 0, floaters: [], over: false,
  };
  run.screen = 'combat';
  drawCards(run, 5);
  run.log.push(`A ${enemy.name} blocks the corridor! Intent: ${currentIntent(enemy).label}`);
  return run.combat;
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) { c.drawPile = shuffle(c.discard, run.rng); c.discard = []; }
    if (c.drawPile.length === 0) break;
    c.hand.push(c.drawPile.pop());
  }
  sfx.draw();
}
function damageEnemy(run, raw, source) {
  const c = run.combat, e = c.enemy;
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg); e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; run.stats.damageDealt += dmg;
  c.floaters.push({ text: `-${dmg}`, cls: 'dmg', who: 'enemy' });
  if (blocked) c.floaters.push({ text: `🛡 ${blocked} blocked`, cls: 'blk', who: 'enemy' });
  sfx.hit();
  return dmg;
}
export function playCard(run, handIndex) {
  const c = run.combat; if (!c || c.over) return false;
  const id = c.hand[handIndex]; if (!id) return false;
  const card = CARDS[id];
  if (card.cost > c.energy) { c.floaters.push({ text: 'Not enough Energy!', cls: 'warn', who: 'player' }); return false; }
  c.energy -= card.cost; c.hand.splice(handIndex, 1); c.discard.push(id);
  run.stats.cardsPlayed++;
  const e = c.enemy;
  if (card.block) { c.playerBlock += card.block; c.floaters.push({ text: `+${card.block} Block`, cls: 'blk', who: 'player' }); sfx.block(); }
  if (card.blockScaleDmg !== undefined) { // Block/Fortify archetype: counter-attack scales off your Block (Round-2 fix: 0 base must still trigger)
    damageEnemy(run, c.playerBlock + card.blockScaleDmg, card.id);
    c.floaters.push({ text: '⚔ Counter-attack!', cls: 'dmg', who: 'enemy' });
  }
  if (card.dmg) {
    let d = card.dmg;
    if (card.id === 'ember_slash' && e.burn > 0) d += 3;
    if (card.burnMultiplier) d += e.burn * card.burnMultiplier; // DoT archetype: cash in Burn stacks
    if (card.bonusLowHp && e.hp < e.maxHp / 2) d += card.bonusLowHp;
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) damageEnemy(run, d, card.id);
  }
  if (card.burn)   { e.burn += card.burn; c.floaters.push({ text: `🔥 Burn +${card.burn} (now ${e.burn})`, cls: 'dot', who: 'enemy' }); }
  if (card.poison) { e.poison += card.poison; c.floaters.push({ text: `☠ Poison +${card.poison} (now ${e.poison})`, cls: 'dot', who: 'enemy' }); }
  if (card.vuln)   { e.vuln += card.vuln; c.floaters.push({ text: `👁 Vulnerable +${card.vuln}`, cls: 'dot', who: 'enemy' }); }
  if (card.energy) c.energy += card.energy;
  if (card.heal)   run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (card.gold)   { run.gold += card.gold; run.stats.goldEarned += card.gold; }
  if (card.selfDmg) hurtPlayer(run, card.selfDmg, true);
  if (card.draw) drawCards(run, card.draw);
  sfx.play();
  if (e.hp <= 0) endCombatWin(run);
  return true;
}
export function hurtPlayer(run, raw, ignoreBlock = false) {
  const c = run.combat;
  let dmg = raw;
  if (run.combat && run.combat.playerVuln > 0) dmg = Math.floor(dmg * 1.5);
  if (!ignoreBlock && c) { const b = Math.min(c.playerBlock, dmg); c.playerBlock -= b; dmg -= b; if (b) c.floaters.push({ text: `🛡 ${b} blocked`, cls: 'blk', who: 'player' }); }
  run.hp -= dmg; run.stats.damageTaken += dmg;
  c && c.floaters.push({ text: `-${dmg} HP`, cls: 'dmg', who: 'player' });
  sfx.hurt();
  if (run.hp <= 0) { run.hp = 0; run.screen = 'defeat'; if (c) c.over = true; sfx.lose(); }
}
export function endTurn(run) {
  const c = run.combat; if (!c || c.over) return;
  const e = c.enemy, intent = currentIntent(e);
  // Enemy acts on the intent it telegraphed.
  if (intent.k === 'attack') hurtPlayer(run, intent.v + (e.strength || 0));
  else if (intent.k === 'defend') { e.block += intent.v; c.floaters.push({ text: `🛡 Enemy +${intent.v} Block`, cls: 'blk', who: 'enemy' }); }
  else if (intent.k === 'debuff') { c.playerVuln += 1; c.floaters.push({ text: '☠ You are Vulnerable!', cls: 'warn', who: 'player' }); }
  else if (intent.k === 'buff') { e.strength = (e.strength || 0) + intent.v; c.floaters.push({ text: `💪 Enemy Strength +${intent.v}`, cls: 'warn', who: 'enemy' }); }
  if (run.screen === 'defeat') return;
  // Status ticks on the enemy: Burn and Poison stack counters deal damage, then decay.
  if (e.burn > 0) { e.hp -= e.burn; run.stats.damageDealt += e.burn; c.floaters.push({ text: `🔥 Burn ticks -${e.burn}`, cls: 'dot', who: 'enemy' }); e.burn = Math.max(0, e.burn - 1); }
  if (e.poison > 0) { e.hp -= e.poison; run.stats.damageDealt += e.poison; c.floaters.push({ text: `☠ Poison ticks -${e.poison}`, cls: 'dot', who: 'enemy' }); }
  if (e.vuln > 0) e.vuln -= 1;
  if (c.playerVuln > 0) c.playerVuln -= 1;
  advanceIntent(e, run.rng);
  if (e.hp <= 0) { endCombatWin(run); return; }
  // New player turn.
  c.discard.push(...c.hand); c.hand = [];
  c.turn++; run.stats.turns++; c.energy = c.maxEnergy; c.playerBlock = 0;
  drawCards(run, 5);
}
function endCombatWin(run) {
  const c = run.combat; c.over = true;
  run.stats.battles++; if (c.node.kind === 'elite') run.stats.elites++;
  const gold = c.node.kind === 'boss' ? 100 : c.node.kind === 'elite' ? 45 : 18 + Math.floor(run.rng() * 12);
  run.gold += gold; run.stats.goldEarned += gold;
  run.log.push(`Victory over ${c.enemy.name}! +${gold} Gold. Choose a card reward.`);
  sfx.win();
  if (c.node.kind === 'boss') { run.screen = 'victory'; return; }
  run.screen = 'reward_pending';
}
