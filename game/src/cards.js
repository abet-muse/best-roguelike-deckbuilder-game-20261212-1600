// Ember Vault — original card definitions. All names, art glyphs and numbers are our own.
// Types: strike (attack), guard (block), art (skill: draw/energy/status).
export const CARDS = {
  ember_slash:   { id:'ember_slash',   name:'Ember Slash',      cost:1, type:'strike', icon:'🗡️', dmg:7,  text:'Deal 7 damage. If enemy Burns, deal +3.', synergy:'burn' },
  cinder_cut:    { id:'cinder_cut',    name:'Cinder Cut',       cost:1, type:'strike', icon:'🔥', dmg:5, burn:2, text:'Deal 5 damage and apply 2 Burn.', synergy:'burn' },
  vault_breaker: { id:'vault_breaker', name:'Vault Breaker',    cost:2, type:'strike', icon:'🔨', dmg:14, text:'Deal 14 damage.', synergy:null },
  twin_fangs:    { id:'twin_fangs',    name:'Twin Fangs',       cost:1, type:'strike', icon:'🦷', dmg:4, hits:2, text:'Deal 4 damage twice.', synergy:null },
  poisoned_dart: { id:'poisoned_dart', name:'Nightshade Dart',  cost:1, type:'strike', icon:'🎯', dmg:3, poison:4, text:'Deal 3 damage and apply 4 Poison.', synergy:'poison' },
  venom_flood:   { id:'venom_flood',   name:'Venom Flood',      cost:2, type:'art',    icon:'🧪', poison:8, text:'Apply 8 Poison to the enemy.', synergy:'poison' },
  ash_shield:    { id:'ash_shield',    name:'Ash Shield',       cost:1, type:'guard',  icon:'🛡️', block:6, text:'Gain 6 Block.', synergy:null },
  iron_bulwark:  { id:'iron_bulwark',  name:'Iron Bulwark',     cost:2, type:'guard',  icon:'🏰', block:13, text:'Gain 13 Block.', synergy:null },
  sidestep:      { id:'sidestep',      name:'Lantern Sidestep', cost:0, type:'guard',  icon:'🏮', block:3, draw:1, text:'0-COST combo engine: Gain 3 Block. DRAW 1 card — keep the chain going.', synergy:'draw' },
  deep_breath:   { id:'deep_breath',   name:'Deep Breath',      cost:0, type:'art',    icon:'🌬️', energy:1, text:'Gain 1 Energy this turn.', synergy:'energy' },
  kindled_focus: { id:'kindled_focus', name:'Kindled Focus',    cost:1, type:'art',    icon:'✨', draw:2, text:'Draw 2 cards.', synergy:'draw' },
  rune_surge:    { id:'rune_surge',    name:'Rune Surge',       cost:1, type:'art',    icon:'🔷', energy:1, draw:1, text:'Gain 1 Energy. Draw 1 card.', synergy:'energy' },
  expose_flaw:   { id:'expose_flaw',   name:'Expose the Flaw',  cost:1, type:'art',    icon:'👁️', vuln:2, text:'Apply 2 Vulnerable (takes +50% damage).', synergy:null },
  crushing_mark: { id:'crushing_mark', name:'Crushing Mark',    cost:2, type:'strike', icon:'💥', dmg:9, vuln:2, text:'Deal 9 damage and apply 2 Vulnerable.', synergy:null },
  ember_nova:    { id:'ember_nova',    name:'Ember Nova',       cost:3, type:'strike', icon:'☄️', dmg:20, burn:3, text:'Deal 20 damage and apply 3 Burn.', synergy:'burn' },
  second_wind:   { id:'second_wind',   name:'Second Wind',      cost:1, type:'art',    icon:'🍃', heal:5, text:'Restore 5 HP.', synergy:null },
  gilded_edge:   { id:'gilded_edge',   name:'Gilded Edge',      cost:1, type:'strike', icon:'🪙', dmg:6, gold:6, text:'Deal 6 damage. Gain 6 Gold.', synergy:null },
  pyre_pact:     { id:'pyre_pact',     name:'Pyre Pact',        cost:0, type:'art',    icon:'📜', draw:2, selfDmg:3, text:'Lose 3 HP. Draw 2 cards.', synergy:'draw' },
  stalwart_heart:{ id:'stalwart_heart',name:'Stalwart Heart',   cost:2, type:'guard',  icon:'❤️', block:8, draw:1, text:'Gain 8 Block. Draw 1 card.', synergy:null },
  executioner:   { id:'executioner',   name:"Delver's Verdict", cost:2, type:'strike', icon:'⚖️', dmg:11, bonusLowHp:8, text:'Deal 11 damage. If enemy is below half HP, deal +8.', synergy:null },
  shield_riposte:{ id:'shield_riposte',name:'Shield Riposte',   cost:1, type:'guard',  icon:'🔰', block:5, blockScaleDmg:0, text:'Gain 5 Block, then COUNTER-ATTACK for damage equal to your Block.', synergy:'block' },
  wildfire_surge:{ id:'wildfire_surge',name:'Wildfire Surge',   cost:2, type:'strike', icon:'🌋', dmg:4, burnMultiplier:3, text:'Deal 4 damage + 3 for EVERY Burn stack on the enemy. Burn stays.', synergy:'burn' },
};
export const CARD_LIST = Object.values(CARDS);
export function starterDeck() {
  return ['ember_slash','ember_slash','ember_slash','cinder_cut','ash_shield','ash_shield','ash_shield','kindled_focus','expose_flaw','twin_fangs'];
}
export function rewardPool(rng) {
  const pool = CARD_LIST.filter(c => !['ember_slash','ash_shield'].includes(c.id));
  const picks = [];
  while (picks.length < 3) { const c = pool[Math.floor(rng()*pool.length)]; if (!picks.includes(c)) picks.push(c); }
  return picks;
}
