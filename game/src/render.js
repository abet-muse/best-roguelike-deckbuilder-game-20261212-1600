// Ember Vault — DOM rendering. Dark vault art style, high-contrast badges on dark backing,
// color-coded card types (strike=ember red, guard=steel blue, art=arcane violet),
// enemy + intent centered at top, hand + big Energy counter along the bottom.
import { CARDS } from './cards.js';
import { NODE_INFO } from './map.js';
import { currentIntent } from './enemies.js';

const TYPE_COLOR = { strike: '#e0654a', guard: '#4a90d9', art: '#9a5ae0' };
export function cardHTML(id, idx, playable) {
  const c = CARDS[id];
  const col = TYPE_COLOR[c.type];
  return `<button class="card ${playable ? '' : 'disabled'}" data-play="${idx}" style="--tc:${col}" title="Press ${idx + 1}">
    <span class="cost">${c.cost}</span><span class="cicon">${c.icon}</span>
    <span class="cname">${c.name}</span><span class="ctype">${c.type.toUpperCase()}</span>
    <span class="ctext">${c.text}</span><span class="ckey">${idx + 1}</span></button>`;
}
function hpBar(hp, max, cls) {
  const pct = Math.max(0, Math.round((hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${Math.max(0, hp)} / ${max} HP</span></div>`;
}
export function render(run, root) {
  if (run.screen === 'map') { root.innerHTML = mapHTML(run); drawMapPaths(run, root); }
  else if (run.screen === 'combat') root.innerHTML = combatHTML(run);
  else if (run.screen === 'reward' || run.screen === 'reward_pending') root.innerHTML = rewardHTML(run);
  else if (run.screen === 'victory') root.innerHTML = endHTML(run, true);
  else if (run.screen === 'defeat') root.innerHTML = endHTML(run, false);
}
function header(run) {
  return `<header><span class="logo">🏮 EMBER VAULT</span><span class="sub">Cards of the Deep Delve</span>
  <span class="hstat">❤️ ${run.hp}/${run.maxHp} HP</span><span class="hstat">🪙 ${run.gold} Gold</span>
  <span class="hstat">🃏 Deck: ${run.deck.length} cards</span></header>`;
}
export function mapHTML(run) {
  const rows = [];
  const all = [...run.map.rows].reverse();
  for (const row of all) {
    rows.push(`<div class="maprow"><span class="actlabel">ACT ${row[0].act}</span>` + row.map(n => nodeHTML(run, n)).join('') + `</div>`);
  }
  const boss = run.map.boss;
  return `${header(run)}<main class="mapscreen"><h1>🗺️ The Vault Map — choose your path</h1>
  <p class="hint">Every path ends at the <b class="bossred">👹 BOSS — The Vault Warden</b>. Follow the glowing ember routes upward — all roads converge on the FINAL BOSS. Click a glowing room to delve onward.</p>
  <div class="mapwrap"><svg class="map-svg" aria-hidden="true"></svg>
  <div class="maprow bossrow"><span class="actlabel">FINAL</span>${nodeHTML(run, boss)}</div>${rows.join('')}
  </div>
  <div class="legend">${Object.entries(NODE_INFO).map(([k, v]) => `<span><i style="background:${v.color}">${v.icon}</i> ${v.label}</span>`).join('')}</div>
  <p class="logline">${run.log[run.log.length - 1] || ''}</p></main>`;
}
// Draw visible connecting routes on the map: for every node, a glowing ember
// line to each node in its `next` list (Act row -> next Act row), with all
// Act 3 routes converging on the FINAL BOSS node. Lines are drawn in an SVG
// overlay behind the nodes, using the nodes' real rendered positions.
function drawMapPaths(run, root) {
  const wrap = root.querySelector('.mapwrap');
  const svg = root.querySelector('.map-svg');
  if (!wrap || !svg) return;
  const wrapRect = wrap.getBoundingClientRect();
  const centers = {};
  for (const el of root.querySelectorAll('[data-node]')) {
    const r = el.getBoundingClientRect();
    centers[el.dataset.node] = { x: r.left - wrapRect.left + r.width / 2, y: r.top - wrapRect.top + r.height / 2 };
  }
  const allNodes = [...run.map.rows.flat(), run.map.boss];
  const NS = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', `0 0 ${wrapRect.width} ${wrapRect.height}`);
  const defs = document.createElementNS(NS, 'defs');
  defs.innerHTML = `<marker id="emberArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ffd23e"/></marker>`;
  svg.appendChild(defs);
  for (const n of allNodes) {
    const from = centers[n.id];
    if (!from) continue;
    for (const nextId of n.next) {
      const to = centers[nextId];
      if (!to) continue;
      const isBossLeg = nextId === 'boss';
      const isAvailLeg = run.map.available.includes(nextId) || run.map.available.includes(n.id);
      const midY = (from.y + to.y) / 2;
      const d = `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;
      for (const [cls, stroke, width, dash] of [
        ['route-glow', isBossLeg ? 'rgba(255,51,85,.55)' : 'rgba(232,163,58,.45)', isBossLeg ? 11 : 9, ''],
        ['route-core', isBossLeg ? '#ff5a76' : (isAvailLeg ? '#ffd23e' : '#e8a33a'), isBossLeg ? 4.5 : 3.5, ''],
        ['route-dots', '#ffe9b0', 1.8, '2 7'],
      ]) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.setAttribute('class', cls);
        p.setAttribute('fill', 'none'); p.setAttribute('stroke', stroke);
        p.setAttribute('stroke-width', width); p.setAttribute('stroke-linecap', 'round');
        if (dash) p.setAttribute('stroke-dasharray', dash);
        if (cls === 'route-core') p.setAttribute('marker-end', 'url(#emberArrow)');
        svg.appendChild(p);
      }
    }
  }
}
function nodeHTML(run, n) {
  const info = NODE_INFO[n.kind];
  const avail = run.map.available.includes(n.id);
  return `<button class="node ${n.done ? 'done' : ''} ${avail ? 'avail' : ''}" data-node="${n.id}" style="--nc:${info.color}" ${avail ? '' : 'disabled'}>
    <span class="nicon">${info.icon}</span><span class="nlabel">${info.label}</span>${n.done ? '<span class="ndone">✔ cleared</span>' : ''}</button>`;
}
export function combatHTML(run) {
  const c = run.combat, e = c.enemy, intent = currentIntent(e);
  const stacks = [
    e.burn ? `<span class="stack burn">🔥 Burn ×${e.burn}</span>` : '',
    e.poison ? `<span class="stack poison">☠ Poison ×${e.poison}</span>` : '',
    e.vuln ? `<span class="stack vuln">👁 Vulnerable ×${e.vuln}</span>` : '',
    e.block ? `<span class="stack blk">🛡 Block ${e.block}</span>` : '',
    e.strength ? `<span class="stack str">💪 Strength +${e.strength}</span>` : '',
  ].join('');
  const floaters = c.floaters.map(f => `<span class="floater ${f.cls} ${f.who}">${f.text}</span>`).join('');
  return `${header(run)}<main class="combatscreen">
  <section class="enemy-zone">
    <div class="intent">⚠ NEXT MOVE — INTENT&nbsp; <b>${intent.label}</b></div>
    <div class="enemy-icon">${e.icon}</div><h2 class="enemy-name">${e.name}${e.boss ? ' 👑' : e.elite ? ' 💀 ELITE' : ''}</h2>
    ${hpBar(e.hp, e.maxHp, 'enemy')}<div class="stacks">${stacks || '<span class="stack none">no status</span>'}</div>
    <div class="floaters">${floaters}</div>
  </section>
  <section class="player-zone">
    <div class="pstats">${hpBar(run.hp, run.maxHp, 'player')}<span class="pblock">🛡 Block ${c.playerBlock}</span>${c.playerVuln ? `<span class="stack vuln">👁 Vulnerable ×${c.playerVuln}</span>` : ''}<span class="turn">Turn ${c.turn}</span></div>
    <div class="handrow">
      <div class="pile">DECK<br><b>${c.drawPile.length}</b><br>cards</div>
      <div class="hand">${c.hand.map((id, i) => cardHTML(id, i, CARDS[id].cost <= c.energy)).join('') || '<p class="emptyhand">No cards in hand</p>'}</div>
      <div class="pile">DISCARD<br><b>${c.discard.length}</b><br>cards</div>
    </div>
    <div class="controls"><div class="energy" title="Energy counter">⚡ ENERGY&nbsp; <b>${c.energy} / ${c.maxEnergy}</b></div>
    <button class="endturn" data-action="endturn">END TURN ⏭ <small>(Space)</small></button>
    <span class="hint2">Click a card or press 1–5 to play it</span></div>
  </section></main>`;
}
export function rewardHTML(run) {
  return `${header(run)}<main class="rewardscreen"><h1>🎁 Victory! Choose 1 card for your deck</h1>
  <p class="hint">Your deck so far: <b>${run.deck.length} cards</b> — ${run.deck.map(id => CARDS[id].name).join(', ')}</p>
  <div class="rewardrow">${run.rewards.map((card, i) => `<div class="rewardcard">${cardHTML(card.id, i, true).replace(`data-play="${i}"`, `data-reward="${i}"`)}<span class="synergy">${card.synergy ? 'Synergy: ' + card.synergy.toUpperCase() : 'New power for your deck'}</span></div>`).join('')}</div>
  <button class="skip" data-action="skip">Skip — take 10 Gold instead</button></main>`;
}
export function endHTML(run, won) {
  const s = run.stats;
  return `<main class="endscreen ${won ? 'won' : 'lost'}"><h1>${won ? '🏆 VICTORY! The Vault Warden falls!' : '💀 The vault claims another delver…'}</h1>
  <p class="endsub">${won ? 'You seize the Ember Heart and escape into daylight.' : 'Your lantern gutters out in the deep.'}</p>
  <div class="statgrid">
    <span>Final Deck<b>${run.deck.length} cards</b></span><span>Battles won<b>${s.battles}</b></span>
    <span>Elites slain<b>${s.elites}</b></span><span>Cards played<b>${s.cardsPlayed}</b></span>
    <span>Damage dealt<b>${s.damageDealt}</b></span><span>Damage taken<b>${s.damageTaken}</b></span>
    <span>Gold earned<b>${s.goldEarned}</b></span><span>HP left<b>${run.hp}/${run.maxHp}</b></span>
  </div>
  <h3>Your final deck</h3><p class="decklist">${run.deck.map(id => CARDS[id].icon + ' ' + CARDS[id].name).join(' · ')}</p>
  <button class="again" data-action="restart">🔄 New Delve (new seed)</button></main>`;
}
