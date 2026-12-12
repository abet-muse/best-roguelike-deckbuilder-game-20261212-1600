// Ember Vault — branching room map: 3 acts (rows of nodes), paths converge on the BOSS.
// Node kinds: battle ⚔, elite 💀, rest 🔥 (heal/shop), treasure 💰, boss 👹 (final, ends the run path).
export const NODE_INFO = {
  battle:   { icon:'⚔️', label:'Battle',   color:'#e0654a' },
  elite:    { icon:'💀', label:'Elite',    color:'#b45ae0' },
  rest:     { icon:'🔥', label:'Rest / Shop', color:'#4ac07a' },
  treasure: { icon:'💰', label:'Treasure', color:'#e8c33a' },
  boss:     { icon:'👹', label:'BOSS — Vault Warden', color:'#ff3355' },
};
// Deterministic layout (seeded by caller rng): act rows 1..3, each 3 nodes, then boss.
export function buildMap(rng) {
  const acts = [];
  const kindsAct = [
    ['battle','battle','treasure'],
    ['battle','elite','rest'],
    ['elite','battle','rest'],
  ];
  for (let a = 0; a < 3; a++) {
    const row = kindsAct[a].map((kind, i) => ({ id:`a${a+1}n${i}`, act:a+1, col:i, kind, done:false, next:[] }));
    acts.push(row);
  }
  // Edges: each node connects to same column and one neighbour in the next row (branching).
  for (let a = 0; a < 2; a++) {
    for (const n of acts[a]) {
      const targets = new Set([n.col, (n.col + (Math.floor(rng()*3)-1) + 3) % 3]);
      n.next = [...targets].map(c => acts[a+1][c].id);
    }
  }
  const boss = { id:'boss', act:4, col:1, kind:'boss', done:false, next:[] };
  for (const n of acts[2]) n.next = ['boss'];
  return { rows: acts, boss, currentId: null, available: acts[0].map(n => n.id) };
}
export function findNode(map, id) {
  for (const row of map.rows) for (const n of row) if (n.id === id) return n;
  return map.boss.id === id ? map.boss : null;
}
export function completeNode(map, id) {
  const n = findNode(map, id); if (n) n.done = true;
  map.currentId = id;
  map.available = n ? n.next.slice() : [];
  return map;
}
