// Rendering: every screen as HTML/SVG strings. Cards, enemies, the map and
// the keeper are drawn with inline SVG and CSS gradients — no image files,
// so the whole game is legible at a glance and loads offline.

import { CARDS, ICONS, RELICS, cardDef, cardText } from './cards.js';
import { intentLabel, intentOf } from './enemies.js';
import { NODE_INFO } from './map.js';

export const icon = (name, size = 44) =>
  `<svg viewBox="0 0 44 44" width="${size}" height="${size}" aria-hidden="true">${ICONS[name] || ''}</svg>`;

const RARITY = { starter: '#9db4c0', common: '#d8e6ee', uncommon: '#57c8e8', rare: '#ffb84d' };

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const playable = opts.playable !== false;
  const sel = opts.selected ? ' selected' : '';
  const dis = opts.dim ? ' dim' : '';
  return `<div class="card${sel}${dis}" data-action="${opts.action || 'card'}" data-idx="${opts.idx ?? ''}"
    style="--hue:${def.hue};--rarity:${RARITY[def.rarity]}" title="${def.name}">
    <div class="card-cost">${def.cost}</div>
    <div class="card-name">${def.name}${inst.up ? '<span class="plus">+</span>' : ''}</div>
    <div class="card-art">${icon(def.icon, 62)}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${cardText(def)}</div>
    ${opts.price ? `<div class="card-price">${opts.price} gold</div>` : ''}
    ${!playable ? '<div class="card-lock">not enough energy</div>' : ''}
  </div>`;
}

export function relicHtml(id) {
  const r = RELICS.find((x) => x.id === id);
  return `<span class="relic" style="--hue:${r.hue}" title="${r.name} — ${r.text}">${icon(r.icon, 22)}</span>`;
}

// Stylised drowned creatures, one silhouette family per shape.
export function enemyArt(shape, hue) {
  const body = `hsl(${hue} 45% 32%)`;
  const dark = `hsl(${hue} 55% 18%)`;
  const glow = `hsl(${(hue + 160) % 360} 95% 72%)`;
  const eyes = (x1, x2, y, r = 4) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="${glow}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${glow}"/>`;
  const shapes = {
    crab: `<ellipse cx="70" cy="86" rx="42" ry="30" fill="${body}"/>
      <circle cx="24" cy="58" r="17" fill="${dark}"/><circle cx="116" cy="58" r="17" fill="${dark}"/>
      <path d="M18 50l-12-14M122 50l12-14" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <path d="M36 108l-16 14M104 108l16 14M52 112l-8 14M88 112l8 14" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
      <path d="M58 62V44M82 62V44" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>${eyes(58, 82, 42, 5)}`,
    eel: `<path d="M14 108C44 60 66 118 96 66c8-14 20-20 30-18" fill="none" stroke="${body}" stroke-width="24" stroke-linecap="round"/>
      <path d="M14 108C44 60 66 118 96 66" fill="none" stroke="${glow}" stroke-width="4" stroke-linecap="round" opacity=".7"/>
      <path d="M118 34l14-16M124 52l18-6" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>${eyes(120, 132, 44, 4)}`,
    wraith: `<path d="M70 12c26 0 40 20 40 46 0 30-8 52-14 66l-10-14-10 16-10-16-10 14c-6-14-14-36-14-66 0-26 14-46 40-46z" fill="${body}" opacity=".92"/>
      <path d="M44 70c-14 4-22 14-24 28M96 70c14 4 22 14 24 28" fill="none" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>
      ${eyes(56, 84, 52, 6)}<ellipse cx="70" cy="78" rx="9" ry="13" fill="${dark}"/>`,
    brute: `<ellipse cx="70" cy="80" rx="46" ry="44" fill="${body}"/>
      <circle cx="40" cy="52" r="13" fill="${dark}"/><circle cx="100" cy="52" r="13" fill="${dark}"/>
      <circle cx="52" cy="40" r="8" fill="${dark}"/><circle cx="88" cy="40" r="8" fill="${dark}"/>
      <path d="M26 92l-14 26M114 92l14 26" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>
      ${eyes(56, 84, 72, 5)}<path d="M52 96c10 7 26 7 36 0l-6 10H58z" fill="${dark}"/>`,
    acolyte: `<path d="M70 10c20 0 32 16 32 38l8 74H30l8-74c0-22 12-38 32-38z" fill="${body}"/>
      <ellipse cx="70" cy="46" rx="19" ry="23" fill="${dark}"/>${eyes(62, 78, 44, 4)}
      <path d="M40 84l-16 22M100 84l16 22" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="70" cy="92" r="9" fill="none" stroke="${glow}" stroke-width="4"/>`,
    gull: `<ellipse cx="70" cy="82" rx="34" ry="30" fill="${body}"/>
      <path d="M40 66C18 44 8 30 4 12c20 2 38 14 48 32zM100 66c22-22 32-36 36-54-20 2-38 14-48 32z" fill="${dark}"/>
      <circle cx="70" cy="48" r="17" fill="${body}"/>
      <path d="M84 50l26 6-24 8z" fill="hsl(38 90% 55%)"/>${eyes(62, 76, 46, 4)}
      <path d="M58 110v14M82 110v14" stroke="hsl(38 90% 55%)" stroke-width="5" stroke-linecap="round"/>`,
    knight: `<path d="M38 128V62c0-26 14-44 32-44s32 18 32 44v66z" fill="${body}"/>
      <path d="M70 18c-4-12-14-18-26-18 4 10 12 16 22 18M70 18c4-12 14-18 26-18-4 10-12 16-22 18" fill="${dark}"/>
      <rect x="48" y="52" width="44" height="9" rx="4" fill="${dark}"/>${eyes(60, 80, 56, 4)}
      <path d="M30 78l-18 34M110 78l18-40" stroke="${dark}" stroke-width="11" stroke-linecap="round"/>
      <path d="M128 38l6-30" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>`,
    warden: `<path d="M70 14a38 38 0 0 1 38 38c0 20 8 26 8 26H24s8-6 8-26a38 38 0 0 1 38-38z" fill="${body}"/>
      <rect x="20" y="78" width="100" height="12" rx="6" fill="${dark}"/>
      <circle cx="70" cy="104" r="12" fill="${dark}"/>${eyes(54, 86, 52, 6)}
      <path d="M32 96l-14 28M108 96l14 28" stroke="${dark}" stroke-width="11" stroke-linecap="round"/>`,
    bell: `<path d="M70 8a44 44 0 0 1 44 44c0 24 10 32 10 32H16s10-8 10-32A44 44 0 0 1 70 8z" fill="${body}"/>
      <path d="M70 8v76M44 22c-8 16-10 38-6 62M96 22c8 16 10 38 6 62" stroke="${dark}" stroke-width="5" fill="none" opacity=".6"/>
      <rect x="12" y="84" width="116" height="14" rx="7" fill="${dark}"/>
      <circle cx="70" cy="112" r="14" fill="${dark}"/>${eyes(50, 90, 52, 7)}
      <path d="M96 18l-10 16 12 8-14 18" stroke="${glow}" stroke-width="4" fill="none" stroke-linejoin="round" opacity=".9"/>
      <path d="M40 74h60" stroke="${dark}" stroke-width="5" opacity=".55"/>`,
  };
  return `<svg viewBox="0 0 140 140" class="enemy-svg">${shapes[shape] || shapes.brute}</svg>`;
}

export function keeperArt() {
  return `<svg viewBox="0 0 140 170" class="keeper-svg">
    <path d="M70 34c16 0 26 12 26 30l10 92H34l10-92c0-18 10-30 26-30z" fill="#17384a"/>
    <path d="M70 34c16 0 26 12 26 30l3 26H41l3-26c0-18 10-30 26-30z" fill="#1f4a61"/>
    <ellipse cx="70" cy="58" rx="15" ry="18" fill="#0a1e2b"/>
    <circle cx="64" cy="56" r="3" fill="#ffd98a"/><circle cx="76" cy="56" r="3" fill="#ffd98a"/>
    <path d="M44 92l-24 34M96 92l26-20" stroke="#17384a" stroke-width="13" stroke-linecap="round"/>
    <circle cx="126" cy="64" r="17" fill="#ffca6a" opacity=".28"/>
    <rect x="117" y="52" width="18" height="24" rx="4" fill="#2b1d0e"/>
    <circle cx="126" cy="64" r="7" fill="#ffd98a"/>
    <path d="M52 156h36" stroke="#ffb84d" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

function statusBadges(list) {
  return list.filter(([, v]) => v > 0)
    .map(([name, v, cls]) => `<span class="badge ${cls}">${name} ${v}</span>`).join('');
}

export function topBar(run, ui) {
  return `<header class="topbar">
    <div class="brand">TIDEBOUND RELICS</div>
    <div class="stat hp-stat" title="Health">♥ ${run.hp}/${run.maxHp}
      <span class="hpbar"><span style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></span></span></div>
    <div class="stat" title="Gold">◉ ${run.gold}</div>
    <div class="stat" title="Floor">Floor ${Math.min(9, run.floor + 1)} / 9</div>
    <div class="relics">${run.relics.map(relicHtml).join('') || '<span class="muted">no relics yet</span>'}</div>
    <button class="chip" data-action="deck">Deck (${run.deck.length})</button>
    <button class="chip" data-action="map-view">Map</button>
    <button class="chip" data-action="mute">${ui.muted ? 'Sound off' : 'Sound on'}</button>
  </header>`;
}

export function combatHtml(run, ui) {
  const c = run.combat;
  const enemies = c.enemies.map((e) => {
    const move = intentOf(e);
    const intentCls = move.kind === 'attack' ? 'intent-atk' : 'intent-other';
    const intentIcon = move.kind === 'attack' ? 'storm' : move.kind === 'block' ? 'shield'
      : move.kind === 'buff' ? 'flame' : 'eye';
    const dead = e.hp <= 0;
    return `<div class="enemy ${dead ? 'dead' : ''} ${ui.selected !== null && !dead ? 'targetable' : ''}"
        data-action="enemy" data-uid="${e.uid}" style="--escale:${e.scale}">
      ${dead ? '' : `<div class="intent ${intentCls}" title="Intent: ${intentLabel(move)}">${icon(intentIcon, 20)}<b>${intentLabel(move)}</b></div>`}
      <div class="enemy-body">${enemyArt(e.shape, e.hue)}</div>
      <div class="enemy-name">${e.name}${e.elite ? ' ★' : ''}</div>
      <div class="hpbar enemy-hp"><span style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></span>
        <label>${Math.max(0, e.hp)}/${e.maxHp}${e.block ? ` · 🛡${e.block}` : ''}</label></div>
      <div class="badges">${statusBadges([['Brine', e.brine, 'b-brine'], ['Exposed', e.exposed, 'b-exp'],
        ['Sapped', e.sapped, 'b-sap'], ['Fury', e.strength, 'b-fury']])}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) => {
    const def = cardDef(inst);
    return `<div class="hand-slot" style="--i:${i};--n:${c.hand.length}">
      ${cardHtml(inst, { idx: i, selected: ui.selected === i, dim: def.cost > c.energy, playable: def.cost <= c.energy })}
      <div class="hotkey">${i + 1}</div></div>`;
  }).join('');
  const floaters = ui.floaters.map((f) =>
    `<div class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${f.text}</div>`).join('');
  return `<section class="combat">
    <div class="arena">
      <div class="keeper">
        <div class="keeper-body">${keeperArt()}</div>
        <div class="enemy-name">The Keeper</div>
        <div class="hpbar enemy-hp"><span style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></span>
          <label>${run.hp}/${run.maxHp}${c.playerBlock ? ` · 🛡${c.playerBlock}` : ''}</label></div>
        <div class="badges">${statusBadges([['Fury', c.strength, 'b-fury'],
          ['Exposed', c.playerExposed, 'b-exp'], ['Sapped', c.playerSapped, 'b-sap'],
          ['Plating', c.plating, 'b-block'], ['Flow', c.flow, 'b-block'], ['Regen', c.regen, 'b-heal']])}</div>
      </div>
      <div class="enemies">${enemies}</div>
      ${floaters}
    </div>
    <div class="combat-log">${run.log || ''}${ui.selected !== null ? ' <b>Choose a target.</b>' : ''}</div>
    <div class="hand-row">
      <div class="pile" title="Draw pile">${icon('wave', 30)}<b>${c.drawPile.length}</b><span>draw</span></div>
      <div class="energy" title="Energy"><b>${c.energy}</b><span>/ ${c.maxEnergy}</span><label>ENERGY</label></div>
      <div class="hand">${hand || '<div class="muted hand-empty">No cards in hand</div>'}</div>
      <button class="end-turn" data-action="end-turn">End Turn<br><small>E</small></button>
      <div class="pile" title="Discard pile">${icon('shell', 30)}<b>${c.discard.length}</b><span>discard</span></div>
    </div>
  </section>`;
}

export function mapHtml(run, ui) {
  const { rows, byId } = run.map;
  const pos = (n) => ({
    x: n.slots === 1 ? 50 : 14 + (n.slot / (n.slots - 1)) * 72,
    y: 93.5 - n.floor * 10.55,
  });
  let lines = '';
  for (const n of Object.values(byId)) {
    for (const nextId of n.next) {
      const a = pos(n);
      const b = pos(byId[nextId]);
      const lit = n.visited && byId[nextId].visited;
      const open = run.reachable.includes(nextId) && n.id === run.at;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${lit ? 'lit' : ''} ${open ? 'open' : ''}"/>`;
    }
  }
  const nodes = Object.values(byId).map((n) => {
    const p = pos(n);
    const reachable = run.reachable.includes(n.id);
    const here = run.at === n.id;
    const info = NODE_INFO[n.type];
    return `<button class="map-node node-${n.type} ${reachable ? 'reachable' : ''} ${n.visited ? 'visited' : ''} ${here ? 'here' : ''}"
      style="left:${p.x}%;top:${p.y}%" data-action="node" data-id="${n.id}" ${reachable ? '' : 'disabled'}
      title="${info.label}">${icon(info.icon, n.type === 'boss' ? 34 : 23)}<span>${info.label}</span></button>`;
  }).join('');
  return `<section class="map-screen">
    <div class="map-head"><h2>The Drowned Tower</h2>
      <p>Choose your route upward. Every room ends the run a little closer to the bell — or ends it.</p></div>
    <div class="map-board">
      <svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
      <div class="map-legend">
        <span>${icon('storm', 18)} Battle</span><span>${icon('bell', 18)} Elite / Boss</span>
        <span>${icon('flame', 18)} Rest</span><span>${icon('eye', 18)} Strange Tide</span>
        <span>${icon('shell', 18)} Trader</span><span>${icon('sun', 18)} Relic Chest</span>
      </div>
    </div>
  </section>`;
}

export function draftHtml(run, ui) {
  const d = ui.draft;
  const cards = d.cards.map((inst, i) =>
    `<div class="draft-slot">${cardHtml(inst, { idx: i, action: 'draft-card' })}</div>`).join('');
  return `<section class="panel-screen">
    <h2>${d.title}</h2>
    <p class="panel-sub">${d.sub}</p>
    ${d.relic ? `<div class="relic-gain">${relicHtml(d.relic)}
      <b>${RELICS.find((r) => r.id === d.relic).name}</b>
      <span>${RELICS.find((r) => r.id === d.relic).text}</span></div>` : ''}
    <div class="draft-row">${cards}</div>
    <button class="big-btn ghost" data-action="draft-skip">Skip — keep the deck lean</button>
  </section>`;
}

export function restHtml(run, ui) {
  if (ui.restMode === 'upgrade') {
    const cards = run.deck.map((inst, i) => inst.up ? '' :
      `<div class="draft-slot small">${cardHtml(inst, { idx: i, action: 'upgrade-card' })}</div>`).join('');
    return `<section class="panel-screen"><h2>Stoke the Lantern</h2>
      <p class="panel-sub">Choose a card to upgrade for the rest of the run.</p>
      <div class="draft-row wrap">${cards}</div>
      <button class="big-btn ghost" data-action="rest-back">Back</button></section>`;
  }
  return `<section class="panel-screen">
    <div class="rest-art">${icon('flame', 90)}</div>
    <h2>Lantern Rest</h2>
    <p class="panel-sub">A dry ledge, a lit lantern, a moment above the waterline. HP ${run.hp}/${run.maxHp}.</p>
    <div class="choice-row">
      <button class="choice" data-action="rest-heal"><b>Rest</b><span>Heal ${Math.round(run.maxHp * 0.3)} HP</span></button>
      <button class="choice" data-action="rest-upgrade"><b>Stoke</b><span>Upgrade a card</span></button>
    </div>
  </section>`;
}

export function eventHtml(run, ui) {
  const ev = ui.event;
  return `<section class="panel-screen">
    <div class="rest-art">${icon(ev.icon, 90)}</div>
    <h2>${ev.title}</h2>
    <p class="panel-sub event-text">${ev.text}</p>
    <div class="choice-row">
      ${ev.choices.map((ch, i) =>
        `<button class="choice" data-action="event-choice" data-idx="${i}"><b>${ch.label}</b><span>${ch.hint}</span></button>`).join('')}
    </div>
  </section>`;
}

export function shopHtml(run, ui) {
  const s = ui.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="draft-slot sold">sold</div>'
    : `<div class="draft-slot">${cardHtml(item.inst, { idx: i, action: 'shop-card', price: item.price, dim: run.gold < item.price })}</div>`).join('');
  const relic = RELICS.find((r) => r.id === s.relic);
  return `<section class="panel-screen">
    <h2>Driftwood Trader</h2>
    <p class="panel-sub">“Everything washed up is for sale, Keeper. Gold ${run.gold}.”</p>
    <div class="draft-row">${cards}</div>
    <div class="choice-row">
      ${s.relicSold ? '' : `<button class="choice" data-action="shop-relic" ${run.gold < s.relicPrice ? 'disabled' : ''}>
        <b>${relic.name} — ${s.relicPrice} gold</b><span>${relic.text}</span></button>`}
      ${s.removed ? '' : `<button class="choice" data-action="shop-remove" ${run.gold < 50 ? 'disabled' : ''}>
        <b>Card Removal — 50 gold</b><span>Thin the deck: remove one card forever</span></button>`}
      <button class="choice" data-action="leave"><b>Leave</b><span>Climb on</span></button>
    </div>
  </section>`;
}

export function removeHtml(run) {
  const cards = run.deck.map((inst, i) =>
    `<div class="draft-slot small">${cardHtml(inst, { idx: i, action: 'remove-card' })}</div>`).join('');
  return `<section class="panel-screen"><h2>Remove a Card</h2>
    <p class="panel-sub">It drifts away on the tide, forever.</p>
    <div class="draft-row wrap">${cards}</div></section>`;
}

export function chestHtml(run, ui) {
  const picks = ui.chest.map((id, i) => {
    const r = RELICS.find((x) => x.id === id);
    return `<button class="choice relic-choice" data-action="chest-pick" data-idx="${i}">
      <span class="relic big" style="--hue:${r.hue}">${icon(r.icon, 44)}</span>
      <b>${r.name}</b><span>${r.text}</span></button>`;
  }).join('');
  return `<section class="panel-screen">
    <div class="rest-art">${icon('sun', 90)}</div>
    <h2>Relic Chest</h2>
    <p class="panel-sub">Barnacled, salt-crusted, and humming faintly. Take one relic.</p>
    <div class="choice-row">${picks}</div>
  </section>`;
}

export function titleHtml(run, ui) {
  return `<section class="title-screen">
    <div class="title-art">${keeperArt()}<div class="title-bell">${enemyArt('bell', 40)}</div></div>
    <h1>TIDEBOUND<br>RELICS</h1>
    <p class="tagline">A roguelike deckbuilder. Climb the drowned tower, draft a deck
      from the tide's leavings, read every enemy's intent — and silence the Drowned Bell.</p>
    <button class="big-btn" data-action="start">Begin the Climb</button>
    <div class="howto">
      <div><b>Map</b><span>Pick a route: battles, elites, rests, traders, strange tides.</span></div>
      <div><b>Combat</b><span>3 Energy a turn. Click a card, then a target. Keys 1–9, E ends turn.</span></div>
      <div><b>Build</b><span>Draft a card after every fight. Brine, Exposed, Sapped and Fury combo.</span></div>
      <div><b>Intents</b><span>The badge over each enemy is exactly what it will do. Plan around it.</span></div>
    </div>
  </section>`;
}

export function endHtml(run, ui) {
  const won = ui.screen === 'victory';
  return `<section class="panel-screen end-screen">
    <div class="rest-art">${icon(won ? 'sun' : 'bell', 100)}</div>
    <h2>${won ? 'The Bell Falls Silent' : 'The Tide Takes Another Keeper'}</h2>
    <p class="panel-sub">${won
      ? 'Dawn breaks over a tower that no longer drowns. The lanterns along the coast light themselves.'
      : `You reached floor ${Math.min(9, run.floor + 1)} of 9. The deck you built drifts down to wait for the next Keeper.`}</p>
    <div class="end-stats">
      <div><b>${run.stats.kills}</b><span>enemies felled</span></div>
      <div><b>${run.deck.length}</b><span>cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>relics held</span></div>
      <div><b>${run.stats.turns}</b><span>turns fought</span></div>
    </div>
    <button class="big-btn" data-action="restart">Climb Again</button>
  </section>`;
}

export function deckOverlayHtml(run) {
  const cards = run.deck
    .slice()
    .sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || a.id.localeCompare(b.id))
    .map((inst) => `<div class="draft-slot small">${cardHtml(inst, { action: 'noop' })}</div>`).join('');
  return `<div class="overlay"><section class="panel-screen overlay-panel">
    <h2>Your Deck (${run.deck.length})</h2>
    <div class="draft-row wrap scroll">${cards}</div>
    <button class="big-btn" data-action="close-overlay">Close</button>
  </section></div>`;
}
