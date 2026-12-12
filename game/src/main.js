// Ember Vault: Cards of the Deep Delve — boot, input wiring, deterministic screenshot states.
// Screenshot modes (fixed seed 20261212): ?shot=map | ?shot=combat | ?shot=reward | ?shot=victory
// Kit aliases are honoured too: ?shot=start -> map, ?shot=play -> combat, ?shot=end -> victory.
import { createRun } from './state.js';
import { render } from './render.js';
import { playCard, endTurn, startCombat } from './combat.js';
import { enterNode, afterCombat, chooseReward, skipReward } from './run.js';
import { findNode } from './map.js';
import { CARDS } from './cards.js';
import { sfx } from './audio.js';

const FIXED_SEED = 20261212;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = createRun(FIXED_SEED);
const root = document.getElementById('app');

function refresh() {
  if (run.screen === 'reward_pending') afterCombat(run);
  render(run, root);
}
function setupShot(name) {
  if (name === 'map' || name === 'start') { run.screen = 'map'; }
  else if (name === 'combat' || name === 'play') {
    const node = findNode(run.map, run.map.available[0]);
    startCombat(run, node);
    const c = run.combat, e = c.enemy;
    // Mid-combat cover state: full hand of 5, Energy 3/3, telegraphed Attack 12, Burn stacks ON the enemy.
    e.name = 'Mossback Golem'; e.icon = '🗿'; e.maxHp = 44; e.hp = 31;
    e.moves = [{ k: 'attack', v: 12, label: '⚔ Attack 12' }]; e.moveIdx = 0;
    e.burn = 4; e.poison = 2; e.block = 0;
    c.hand = ['shield_riposte', 'wildfire_surge', 'sidestep', 'ember_slash', 'ash_shield'];
    c.drawPile = run.deck.slice(0, 7); c.discard = ['twin_fangs', 'cinder_cut'];
    c.energy = 3; c.maxEnergy = 3; c.playerBlock = 8; c.turn = 2;
    c.floaters = [{ text: '🔥 Burn ×4 on enemy', cls: 'dot', who: 'enemy' }, { text: '-13', cls: 'dmg', who: 'enemy' }];
    run.hp = 48;
  }
  else if (name === 'reward') {
    run.rewards = [CARDS.shield_riposte, CARDS.wildfire_surge, CARDS.sidestep];
    run.deck = [...run.deck, 'cinder_cut', 'venom_flood'];
    run.screen = 'reward';
  }
  else if (name === 'victory' || name === 'end') {
    run.deck = [...run.deck, 'shield_riposte', 'wildfire_surge', 'ember_nova', 'venom_flood', 'rune_surge'];
    run.stats = { battles: 7, elites: 2, cardsPlayed: 63, damageDealt: 412, damageTaken: 88, goldEarned: 265, turns: 31 };
    run.hp = 27; run.gold = 305; run.screen = 'victory';
  }
}
if (shot) setupShot(shot);
refresh();

root.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-play],[data-node],[data-reward],[data-action]');
  if (!t) return;
  if (t.dataset.play !== undefined && run.screen === 'combat') { run.combat.floaters = []; playCard(run, +t.dataset.play); }
  else if (t.dataset.node) enterNode(run, t.dataset.node);
  else if (t.dataset.reward !== undefined) chooseReward(run, +t.dataset.reward);
  else if (t.dataset.action === 'endturn') { run.combat.floaters = []; endTurn(run); }
  else if (t.dataset.action === 'skip') skipReward(run);
  else if (t.dataset.action === 'restart') { run = createRun((Math.random() * 1e9) | 0); }
  refresh();
});
window.addEventListener('keydown', (ev) => {
  if (run.screen === 'combat') {
    if (ev.code === 'Space') { ev.preventDefault(); run.combat.floaters = []; endTurn(run); refresh(); }
    const n = parseInt(ev.key, 10);
    if (n >= 1 && n <= 5) { run.combat.floaters = []; playCard(run, n - 1); refresh(); }
  }
});
