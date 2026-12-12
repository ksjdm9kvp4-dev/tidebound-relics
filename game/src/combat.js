// Combat engine: turns, energy, the draw/hand/discard cycle, statuses
// (Brine ticks, Exposed amplifies, Sapped weakens, Fury adds damage) and
// enemy intents resolving in order. Pure state transitions on the run
// object; render.js only draws what is here, audio.js only listens.

import { cardDef } from './cards.js';
import { intentOf, spawnEnemy, ENCOUNTERS } from './enemies.js';

export function startCombat(run, rng, kind, floor) {
  const tier = kind === 'boss' ? 'boss' : kind === 'elite' ? 'elite'
    : floor <= 1 ? 'early' : floor <= 4 ? 'mid' : 'late';
  const group = rng.pick(ENCOUNTERS[tier]);
  run.combat = {
    kind, floor, turn: 0, energy: 0, maxEnergy: 3,
    drawPile: rng.shuffle(run.deck), hand: [], discard: [], exhaust: [],
    enemies: group.map((id) => spawnEnemy(id, rng, floor, kind !== 'battle')),
    strength: run.relics.includes('storm-bottle') ? 1 : 0,
    plating: 0, flow: 0, regen: 0, powers: [],
    playerBlock: run.relics.includes('tideglass') ? 6 : 0,
    playerExposed: 0, playerSapped: 0, over: false, won: false,
  };
  beginPlayerTurn(run, rng);
}

export function beginPlayerTurn(run, rng) {
  const c = run.combat;
  c.turn += 1;
  c.energy = c.maxEnergy + (c.turn === 1 && run.relics.includes('ember-core') ? 1 : 0);
  if (c.turn > 1) c.playerBlock = 0;
  if (c.plating) c.playerBlock += c.plating;
  if (c.regen) heal(run, c.regen);
  const drawCount = 5 + c.flow + (c.turn === 1 && run.relics.includes('brass-compass') ? 1 : 0);
  drawCards(run, rng, drawCount);
  run.log = c.turn === 1 ? 'The tide turns. Play your cards.' : `Turn ${c.turn} — energy restored.`;
}

export function drawCards(run, rng, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function heal(run, amt) {
  run.hp = Math.min(run.maxHp, run.hp + amt);
}

function damageEnemy(run, enemy, raw, events) {
  let dmg = raw;
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash = Date.now();
  events.push({ type: 'hit', uid: enemy.uid, amount: dmg, blocked });
  if (enemy.hp <= 0) events.push({ type: 'kill', uid: enemy.uid, name: enemy.name });
  if (enemy.id === 'drowned-bell' && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.strength += 3;
    events.push({ type: 'note', text: 'The Drowned Bell cracks — its tolling grows furious! (+3 Fury)' });
  }
}

export function playCard(run, rng, handIdx, targetUid) {
  const c = run.combat;
  const inst = c.hand[handIdx];
  if (!inst || c.over) return [];
  const def = cardDef(inst);
  if (def.cost > c.energy) return [];
  const target = c.enemies.find((e) => e.uid === targetUid && e.hp > 0)
    || c.enemies.find((e) => e.hp > 0);
  if (def.target === 'enemy' && !target) return [];
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  const f = def.fx;
  const events = [{ type: 'play', name: def.name }];
  const targets = def.target === 'all' ? c.enemies.filter((e) => e.hp > 0)
    : def.target === 'enemy' ? [target] : [];
  if (f.dmg) {
    const eliteBonus = run.relics.includes('bell-clapper') ? 1.25 : 1;
    for (const e of targets) {
      for (let h = 0; h < (f.hits || 1); h++) {
        if (e.hp <= 0) break;
        const base = f.dmg + c.strength;
        const scaled = e.elite ? Math.floor(base * eliteBonus) : base;
        damageEnemy(run, e, c.playerSapped > 0 ? Math.floor(scaled * 0.75) : scaled, events);
      }
    }
  }
  for (const e of targets) {
    if (f.brine) e.brine += f.brine;
    if (f.exposed) e.exposed += f.exposed;
    if (f.sapped) e.sapped += f.sapped;
  }
  if (f.brineAll) for (const e of c.enemies) if (e.hp > 0) e.brine += f.brineAll;
  if (f.block) c.playerBlock += f.block;
  if (f.strength) c.strength += f.strength;
  if (f.plating) c.plating += f.plating;
  if (f.flow) c.flow += f.flow;
  if (f.regen) c.regen += f.regen;
  if (f.energy) c.energy += f.energy;
  if (f.heal) heal(run, f.heal);
  if (f.draw) drawCards(run, rng, f.draw);
  if (def.type === 'power') c.powers.push(inst);
  else if (f.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  checkVictory(run, events);
  return events;
}

function checkVictory(run, events) {
  const c = run.combat;
  if (!c.over && c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    c.won = true;
    events.push({ type: 'victory' });
  }
}

export function endTurn(run, rng) {
  const c = run.combat;
  if (c.over) return [];
  const events = [];
  c.discard.push(...c.hand);
  c.hand = [];
  // Brine ticks at the end of the player's turn, then decays by 1.
  for (const e of c.enemies) {
    if (e.hp > 0 && e.brine > 0) {
      const tick = e.brine + (run.relics.includes('eel-charm') ? 1 : 0);
      e.hp -= tick;
      e.brine -= 1;
      events.push({ type: 'brine', uid: e.uid, amount: tick });
      if (e.hp <= 0) events.push({ type: 'kill', uid: e.uid, name: e.name });
    }
  }
  checkVictory(run, events);
  if (c.over) return events;
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    const move = intentOf(e);
    e.block = 0;
    if (move.kind === 'attack') {
      let total = 0;
      for (let h = 0; h < move.hits; h++) {
        let dmg = move.dmg;
        if (c.playerExposed > 0) dmg = Math.floor(dmg * 1.5);
        const blocked = Math.min(c.playerBlock, dmg);
        c.playerBlock -= blocked;
        total += dmg - blocked;
      }
      run.hp -= total;
      events.push({ type: 'playerHit', name: e.name, amount: total });
    } else if (move.kind === 'block') {
      e.block += move.amt;
      events.push({ type: 'enemyBlock', uid: e.uid, amount: move.amt });
    } else if (move.kind === 'buff') {
      e.strength += move.strength;
      events.push({ type: 'note', text: `${e.name} gathers Fury (+${move.strength}).` });
    } else if (move.what === 'exposed') {
      c.playerExposed += move.amt;
      events.push({ type: 'note', text: `${e.name} leaves you Exposed (${move.amt}).` });
    } else {
      c.playerSapped += move.amt;
      events.push({ type: 'note', text: `${e.name} leaves you Sapped (${move.amt}).` });
    }
    e.moveIdx += 1;
    if (run.hp <= 0) {
      run.hp = 0;
      c.over = true;
      c.won = false;
      events.push({ type: 'defeat' });
      return events;
    }
  }
  for (const e of c.enemies) {
    if (e.exposed > 0) e.exposed -= 1;
    if (e.sapped > 0) e.sapped -= 1;
  }
  if (c.playerExposed > 0) c.playerExposed -= 1;
  if (c.playerSapped > 0) c.playerSapped -= 1;
  beginPlayerTurn(run, rng);
  return events;
}
