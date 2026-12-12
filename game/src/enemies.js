// Ember Vault — original enemies with telegraphed intent patterns.
// Intent kinds: attack, defend, debuff, buff, summon-burn. The intent for the NEXT turn is always shown.
export const ENEMIES = {
  soot_rat:      { id:'soot_rat',      name:'Soot Rat',        icon:'🐀', hp:26, moves:[{k:'attack',v:6,label:'⚔ Attack 6'},{k:'attack',v:8,label:'⚔ Attack 8'},{k:'debuff',v:1,label:'☠ Debuff: Weak'}] },
  tunnel_bat:    { id:'tunnel_bat',    name:'Tunnel Bat',      icon:'🦇', hp:22, moves:[{k:'attack',v:5,label:'⚔ Attack 5'},{k:'attack',v:5,label:'⚔ Attack 5'},{k:'attack',v:9,label:'⚔ Attack 9'}] },
  moss_golem:    { id:'moss_golem',    name:'Mossback Golem',  icon:'🗿', hp:44, moves:[{k:'attack',v:12,label:'⚔ Attack 12'},{k:'defend',v:8,label:'🛡 Defend +8 Block'},{k:'attack',v:13,label:'⚔ Attack 13'}] },
  ember_imp:     { id:'ember_imp',     name:'Ember Imp',       icon:'👺', hp:30, moves:[{k:'attack',v:7,label:'⚔ Attack 7'},{k:'debuff',v:2,label:'☠ Debuff: Burn you'},{k:'attack',v:11,label:'⚔ Attack 11'}] },
  coin_mimic:    { id:'coin_mimic',    name:'Coin Mimic',      icon:'🧰', hp:38, elite:true, moves:[{k:'attack',v:11,label:'⚔ Attack 11'},{k:'attack',v:7,label:'⚔ Attack 7 ×2 hits'},{k:'defend',v:10,label:'🛡 Defend +10 Block'}] },
  warden_knight: { id:'warden_knight', name:'Rust Warden',     icon:'🤖', hp:56, elite:true, moves:[{k:'attack',v:13,label:'⚔ Attack 13'},{k:'buff',v:2,label:'💪 Buff: +2 Strength'},{k:'attack',v:16,label:'⚔ Attack 16'}] },
  vault_warden:  { id:'vault_warden',  name:'THE VAULT WARDEN',icon:'👹', hp:96, boss:true, moves:[{k:'attack',v:14,label:'⚔ Attack 14'},{k:'debuff',v:2,label:'☠ Debuff: Vulnerable'},{k:'attack',v:18,label:'⚔ Attack 18'},{k:'defend',v:12,label:'🛡 Defend +12 Block'},{k:'attack',v:22,label:'⚔ Attack 22'}] },
};
export function makeEnemy(id, rng) {
  const base = ENEMIES[id];
  return { ...base, maxHp: base.hp, hp: base.hp, block: 0, burn: 0, poison: 0, vuln: 0, strength: 0,
           moveIdx: Math.floor(rng() * base.moves.length) };
}
export function currentIntent(e) { return e.moves[e.moveIdx % e.moves.length]; }
export function advanceIntent(e, rng) { e.moveIdx = (e.moveIdx + 1 + Math.floor(rng()*1)) % e.moves.length; }
export function encountersFor(kind, act, rng) {
  if (kind === 'boss') return ['vault_warden'];
  if (kind === 'elite') return [act >= 2 ? 'warden_knight' : 'coin_mimic'];
  const pool = act === 1 ? ['soot_rat','tunnel_bat','ember_imp'] : act === 2 ? ['moss_golem','ember_imp','tunnel_bat'] : ['moss_golem','ember_imp','soot_rat'];
  return [pool[Math.floor(rng()*pool.length)]];
}
