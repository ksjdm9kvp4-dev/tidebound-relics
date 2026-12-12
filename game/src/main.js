// Tidebound Relics — run state machine and input. Screens: title, map,
// combat, draft, rest, event, shop, chest, victory/defeat, deck overlay.

import { CARDS, RELICS, cardDef, starterDeck } from './cards.js';
import { endTurn, heal, playCard, startCombat } from './combat.js';
import { generateMap } from './map.js';
import * as R from './render.js';
import { makeRng } from './rng.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
const rng = makeRng(seed);
let uidSeq = 100;

const ui = {
  screen: 'title', selected: null, floaters: [], draft: null, shop: null,
  event: null, chest: null, restMode: null, overlay: null, muted: false,
  freeze: false, returnTo: null,
};
let run = null;

function newRun() {
  run = {
    hp: 78, maxHp: 78, gold: 60, deck: starterDeck(), relics: [],
    map: generateMap(rng), at: null, reachable: [], floor: 0,
    combat: null, log: '', stats: { kills: 0, turns: 0 },
  };
  run.reachable = run.map.rows[0].map((n) => n.id);
}

function randomCardInst(rarityBias = 0) {
  const roll = rng.next() + rarityBias;
  const rarity = roll > 0.93 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
  const pool = Object.values(CARDS).filter((c) => c.rarity === rarity);
  const def = rng.pick(pool);
  return { uid: `c${uidSeq++}`, id: def.id, up: false };
}

function randomRelic() {
  const left = RELICS.filter((r) => !run.relics.includes(r.id));
  return left.length ? rng.pick(left).id : null;
}

function gainRelic(id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'salt-pearl') { run.maxHp += 8; heal(run, 8); }
}

function floatersFrom(events) {
  const alive = run.combat ? run.combat.enemies : [];
  for (const ev of events) {
    if (ev.type === 'hit') {
      const i = alive.findIndex((e) => e.uid === ev.uid);
      ui.floaters.push({ text: ev.amount > 0 ? `-${ev.amount}` : 'blocked', cls: 'f-dmg', x: 58 + i * 17, y: 30 });
      sfx.hit();
    } else if (ev.type === 'brine') {
      const i = alive.findIndex((e) => e.uid === ev.uid);
      ui.floaters.push({ text: `Brine -${ev.amount}`, cls: 'f-brine', x: 58 + i * 17, y: 24 });
    } else if (ev.type === 'kill') {
      run.stats.kills += 1;
      ui.floaters.push({ text: `${ev.name} felled!`, cls: 'f-kill', x: 62, y: 16 });
      sfx.kill();
    } else if (ev.type === 'playerHit') {
      ui.floaters.push({ text: ev.amount > 0 ? `-${ev.amount}` : 'blocked', cls: 'f-hurt', x: 16, y: 30 });
      if (ev.amount > 0) sfx.hurt(); else sfx.block();
    } else if (ev.type === 'note') {
      run.log = ev.text;
    } else if (ev.type === 'play') {
      sfx.play();
    }
  }
  if (!ui.freeze) setTimeout(() => { ui.floaters = []; render(); }, 1150);
}

function afterCombat() {
  const kind = run.combat.kind;
  run.stats.turns += run.combat.turn;
  if (run.relics.includes('kelp-rope')) heal(run, 3);
  if (kind === 'boss') { ui.screen = 'victory'; sfx.bell(); render(); return; }
  const gold = kind === 'elite' ? rng.int(38, 55) : rng.int(14, 26);
  run.gold += gold;
  const relic = kind === 'elite' ? randomRelic() : null;
  if (relic) gainRelic(relic);
  ui.draft = {
    title: kind === 'elite' ? 'Elite Felled!' : 'Victory',
    sub: `Spoils: ${gold} gold. Draft one card into your deck — or skip to stay lean.`,
    cards: [randomCardInst(kind === 'elite' ? 0.25 : 0), randomCardInst(), randomCardInst()],
    relic,
  };
  ui.screen = 'draft';
  sfx.reward();
  render();
}

function enterNode(node) {
  node.visited = true;
  run.at = node.id;
  run.floor = node.floor;
  run.reachable = node.next.slice();
  ui.selected = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, rng, node.type, node.floor);
    ui.screen = 'combat';
    if (node.type === 'boss') sfx.bell();
  } else if (node.type === 'rest') {
    ui.restMode = null;
    ui.screen = 'rest';
  } else if (node.type === 'chest') {
    const a = randomRelic();
    let b = randomRelic();
    if (b === a) b = randomRelic();
    ui.chest = [a, b].filter(Boolean);
    ui.screen = ui.chest.length ? 'chest' : 'map';
    if (!ui.chest.length) run.gold += 60;
  } else if (node.type === 'shop') {
    ui.shop = {
      cards: [0, 1, 2].map(() => {
        const inst = randomCardInst(0.1);
        const rarity = CARDS[inst.id].rarity;
        return { inst, price: rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55, sold: false };
      }),
      relic: randomRelic(), relicPrice: 140, relicSold: false, removed: false,
    };
    ui.screen = 'shop';
  } else if (node.type === 'event') {
    ui.event = makeEvent();
    ui.screen = 'event';
  }
  render();
}

function makeEvent() {
  const events = [
    {
      icon: 'eye', title: 'The Listening Pool',
      text: 'A still pool reflects a Keeper who is not quite you. It offers a trade, in a voice like dripping water.',
      choices: [
        { label: 'Offer blood', hint: 'Lose 8 HP, gain a rare card', apply() { run.hp = Math.max(1, run.hp - 8); run.deck.push({ uid: `c${uidSeq++}`, id: rng.pick(Object.values(CARDS).filter((c) => c.rarity === 'rare')).id, up: false }); } },
        { label: 'Offer gold', hint: 'Pay 40 gold, heal 18 HP', apply() { run.gold = Math.max(0, run.gold - 40); heal(run, 18); } },
        { label: 'Walk away', hint: 'Nothing happens', apply() {} },
      ],
    },
    {
      icon: 'shell', title: 'A Wrecked Cart',
      text: 'A trader\'s cart, long drowned. Something glints between the crates — and something else shifts in the dark.',
      choices: [
        { label: 'Search the crates', hint: 'Gain 55 gold', apply() { run.gold += 55; } },
        { label: 'Take the glinting thing', hint: 'Gain a relic, lose 6 HP', apply() { gainRelic(randomRelic()); run.hp = Math.max(1, run.hp - 6); } },
      ],
    },
    {
      icon: 'flame', title: 'Shrine of Embers',
      text: 'An ember shrine, still warm under a handspan of seawater. The old Keepers left offerings here before the bell.',
      choices: [
        { label: 'Pray', hint: 'Upgrade a random card', apply() { const plain = run.deck.filter((c) => !c.up); if (plain.length) rng.pick(plain).up = true; } },
        { label: 'Warm your hands', hint: 'Heal 14 HP', apply() { heal(run, 14); } },
      ],
    },
  ];
  return rng.pick(events);
}

function tryPlayCard(idx) {
  const c = run.combat;
  const inst = c.hand[idx];
  if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > c.energy) { run.log = 'Not enough energy for that card.'; render(); return; }
  if (def.target === 'enemy' && c.enemies.filter((e) => e.hp > 0).length > 1 && ui.selected !== idx) {
    ui.selected = idx;
    render();
    return;
  }
  ui.selected = null;
  const events = playCard(run, rng, idx, null);
  floatersFrom(events);
  if (run.combat.over && run.combat.won) setTimeout(afterCombat, ui.freeze ? 0 : 700);
  render();
}

function handleAction(action, el) {
  if (action === 'start' || action === 'restart') { newRun(); ui.screen = 'map'; }
  else if (action === 'mute') { ui.muted = sfx.toggleMute(); }
  else if (action === 'deck') ui.overlay = 'deck';
  else if (action === 'close-overlay') ui.overlay = null;
  else if (action === 'map-view') {
    if (ui.screen !== 'map') { ui.returnTo = ui.screen; ui.screen = 'map'; ui.mapPeek = true; }
  } else if (action === 'node') {
    if (ui.mapPeek) { ui.screen = ui.returnTo || 'map'; ui.mapPeek = false; }
    else if (run.reachable.includes(el.dataset.id)) enterNode(run.map.byId[el.dataset.id]);
    render();
    return;
  } else if (action === 'card') tryPlayCard(Number(el.dataset.idx));
  else if (action === 'enemy') {
    if (ui.selected !== null) {
      const idx = ui.selected;
      ui.selected = null;
      const events = playCard(run, rng, idx, el.dataset.uid);
      floatersFrom(events);
      if (run.combat.over && run.combat.won) setTimeout(afterCombat, ui.freeze ? 0 : 700);
    }
  } else if (action === 'end-turn') {
    ui.selected = null;
    const events = endTurn(run, rng);
    floatersFrom(events);
    sfx.turn();
    if (run.combat.over && run.combat.won) setTimeout(afterCombat, ui.freeze ? 0 : 700);
    if (run.combat.over && !run.combat.won) { ui.screen = 'defeat'; }
  } else if (action === 'draft-card') {
    run.deck.push(ui.draft.cards[Number(el.dataset.idx)]);
    ui.draft = null;
    ui.screen = 'map';
  } else if (action === 'draft-skip') { ui.draft = null; ui.screen = 'map'; }
  else if (action === 'rest-heal') { heal(run, Math.round(run.maxHp * 0.3)); ui.screen = 'map'; }
  else if (action === 'rest-upgrade') ui.restMode = 'upgrade';
  else if (action === 'rest-back') ui.restMode = null;
  else if (action === 'upgrade-card') {
    run.deck[Number(el.dataset.idx)].up = true;
    ui.restMode = null;
    ui.screen = 'map';
  } else if (action === 'event-choice') {
    ui.event.choices[Number(el.dataset.idx)].apply();
    ui.event = null;
    ui.screen = 'map';
  } else if (action === 'chest-pick') {
    gainRelic(ui.chest[Number(el.dataset.idx)]);
    ui.chest = null;
    ui.screen = 'map';
    sfx.reward();
  } else if (action === 'shop-card') {
    const item = ui.shop.cards[Number(el.dataset.idx)];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.inst);
      sfx.reward();
    }
  } else if (action === 'shop-relic') {
    if (!ui.shop.relicSold && run.gold >= ui.shop.relicPrice) {
      run.gold -= ui.shop.relicPrice;
      ui.shop.relicSold = true;
      gainRelic(ui.shop.relic);
      sfx.reward();
    }
  } else if (action === 'shop-remove') {
    if (run.gold >= 50 && !ui.shop.removed) { run.gold -= 50; ui.shop.removed = true; ui.screen = 'remove'; }
  } else if (action === 'remove-card') {
    run.deck.splice(Number(el.dataset.idx), 1);
    ui.screen = 'shop';
  } else if (action === 'leave') ui.screen = 'map';
  render();
}

function render() {
  const app = document.getElementById('app');
  if (!run) newRun();
  let body = '';
  if (ui.screen === 'title') body = R.titleHtml(run, ui);
  else if (ui.screen === 'map') body = R.topBar(run, ui) + R.mapHtml(run, ui);
  else if (ui.screen === 'combat') body = R.topBar(run, ui) + R.combatHtml(run, ui);
  else if (ui.screen === 'draft') body = R.topBar(run, ui) + R.draftHtml(run, ui);
  else if (ui.screen === 'rest') body = R.topBar(run, ui) + R.restHtml(run, ui);
  else if (ui.screen === 'event') body = R.topBar(run, ui) + R.eventHtml(run, ui);
  else if (ui.screen === 'shop') body = R.topBar(run, ui) + R.shopHtml(run, ui);
  else if (ui.screen === 'remove') body = R.topBar(run, ui) + R.removeHtml(run);
  else if (ui.screen === 'chest') body = R.topBar(run, ui) + R.chestHtml(run, ui);
  else body = R.topBar(run, ui) + R.endHtml(run, ui);
  if (ui.overlay === 'deck') body += R.deckOverlayHtml(run);
  app.innerHTML = body;
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (el && !el.disabled) handleAction(el.dataset.action, el);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'm' || ev.key === 'M') { ui.muted = sfx.toggleMute(); render(); return; }
  if (ui.screen === 'title' && ev.key === 'Enter') { handleAction('start', document.body); return; }
  if (ui.screen !== 'combat') return;
  if (ev.key === 'Escape') { ui.selected = null; render(); }
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') handleAction('end-turn', document.body);
  else if (/^[1-9]$/.test(ev.key)) tryPlayCard(Number(ev.key) - 1);
});

// Screenshot staging (?shot=combat|map|draft|boss): build a real mid-run
// state through the game's own functions so shots show genuine play.
function stageShot(kind) {
  ui.freeze = true;
  newRun();
  run.hp = 54; run.gold = 132; run.floor = 4;
  run.relics = ['brass-compass', 'ember-core', 'eel-charm'];
  const extra = ['storm-surge', 'brine-dart', 'coral-blade', 'tide-wall', 'kelp-snare', 'lantern-flare'];
  for (const id of extra) run.deck.push({ uid: `c${uidSeq++}`, id, up: id === 'coral-blade' });
  // Walk a plausible route so the map shows a lit trail.
  let node = run.map.rows[0][1];
  for (let f = 0; f < 4; f++) {
    node.visited = true;
    run.at = node.id;
    run.reachable = node.next.slice();
    node = run.map.byId[node.next[0]];
  }
  run.floor = 4;
  if (kind === 'map') { ui.screen = 'map'; return; }
  if (kind === 'draft') {
    ui.draft = {
      title: 'Elite Felled!',
      sub: 'Spoils: 47 gold. Draft one card into your deck — or skip to stay lean.',
      cards: [
        { uid: 'd1', id: 'maelstrom', up: false },
        { uid: 'd2', id: 'tide-charm', up: false },
        { uid: 'd3', id: 'eel-lash', up: true },
      ],
      relic: 'storm-bottle',
    };
    run.relics.push('storm-bottle');
    ui.screen = 'draft';
    return;
  }
  startCombat(run, rng, kind === 'boss' ? 'boss' : 'elite', kind === 'boss' ? 8 : 4);
  if (kind === 'boss') { run.floor = 8; run.hp = 47; }
  const c = run.combat;
  // A curated, readable hand and a fight already in motion.
  c.hand = [
    { uid: 'h1', id: 'storm-surge', up: false },
    { uid: 'h2', id: 'brine-dart', up: true },
    { uid: 'h3', id: 'lantern-guard', up: true },
    { uid: 'h4', id: 'coral-blade', up: true },
    { uid: 'h5', id: 'foam-step', up: false },
  ];
  c.energy = 3;
  c.strength = 2;
  c.playerBlock = 5;
  c.turn = 3;
  if (c.enemies[0]) { c.enemies[0].moveIdx = c.enemies[0].moves.findIndex((m) => m.kind === 'attack'); c.enemies[0].brine = 4; c.enemies[0].exposed = 2; c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62); }
  if (c.enemies[1]) { c.enemies[1].sapped = 1; c.enemies[1].hp = Math.round(c.enemies[1].maxHp * 0.8); }
  run.log = kind === 'boss'
    ? 'The Drowned Bell tolls. Its intent is written plain — answer it.'
    : 'Turn 3 — Brine ticks, Exposed amplifies. Spend all 3 Energy.';
  ui.floaters = [
    { text: '-13', cls: 'f-dmg', x: 60, y: 28 },
    { text: 'Brine -4', cls: 'f-brine', x: 74, y: 22 },
  ];
  ui.screen = 'combat';
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else newRun();
render();
