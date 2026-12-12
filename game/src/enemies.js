// The drowned things that guard the tower. Each enemy is a body (SVG shapes
// drawn by render.js from `shape` + `hue`), a health pool and a move pattern.
// The next move is always shown as an intent before it lands.

const E = (id, name, hp, shape, hue, scale, moves) => ({ id, name, hp, shape, hue, scale, moves });
const atk = (dmg, hits = 1) => ({ kind: 'attack', dmg, hits });
const blk = (amt) => ({ kind: 'block', amt });
const buff = (strength) => ({ kind: 'buff', strength });
const debuff = (what, amt) => ({ kind: 'debuff', what, amt });

export const ENEMIES = Object.fromEntries([
  E('mire-crab', 'Mire Crab', 30, 'crab', 14, 1, [atk(7), blk(8), atk(10)]),
  E('glass-eel', 'Glass Eel', 28, 'eel', 168, 0.95, [atk(4, 2), atk(8), debuff('sapped', 1)]),
  E('kelp-wraith', 'Kelp Wraith', 36, 'wraith', 132, 1.05, [debuff('exposed', 2), atk(9), atk(6), blk(7)]),
  E('barnacle-brute', 'Barnacle Brute', 50, 'brute', 28, 1.15, [atk(12), blk(10), atk(8, 2)]),
  E('drowned-acolyte', 'Drowned Acolyte', 38, 'acolyte', 262, 1, [buff(2), atk(7), atk(10)]),
  E('storm-gull', 'Storm Gull', 30, 'gull', 205, 0.9, [atk(5, 2), atk(9), debuff('sapped', 2)]),
  E('coral-knight', 'Coral Knight', 80, 'knight', 352, 1.25, [atk(13), blk(14), atk(7, 2), buff(2)]),
  E('bell-warden', 'Bell Warden', 88, 'warden', 44, 1.3, [atk(15), debuff('exposed', 2), atk(9, 2), blk(12)]),
  E('drowned-bell', 'The Drowned Bell', 132, 'bell', 40, 1.65,
    [atk(14), blk(16), atk(8, 3), debuff('sapped', 2), atk(22)]),
].map((e) => [e.id, e]));

export const ENCOUNTERS = {
  early: [['mire-crab'], ['glass-eel', 'glass-eel'], ['kelp-wraith'], ['storm-gull', 'mire-crab']],
  mid: [['barnacle-brute'], ['drowned-acolyte', 'glass-eel'], ['kelp-wraith', 'storm-gull'],
    ['mire-crab', 'mire-crab', 'storm-gull'], ['drowned-acolyte', 'kelp-wraith']],
  late: [['barnacle-brute', 'drowned-acolyte'], ['kelp-wraith', 'kelp-wraith'],
    ['barnacle-brute', 'glass-eel', 'glass-eel'], ['drowned-acolyte', 'drowned-acolyte']],
  elite: [['coral-knight'], ['bell-warden']],
  boss: [['drowned-bell']],
};

export function spawnEnemy(id, rng, floor, eliteOrBoss) {
  const base = ENEMIES[id];
  const hpScale = 1 + Math.max(0, floor - 1) * 0.06;
  const hp = Math.round(base.hp * (eliteOrBoss ? 1 : hpScale) * rng.int(95, 108) / 100);
  return {
    uid: `${id}-${rng.int(1000, 9999)}`,
    id, name: base.name, shape: base.shape, hue: base.hue, scale: base.scale,
    hp, maxHp: hp, block: 0, strength: 0, brine: 0, exposed: 0, sapped: 0,
    moves: base.moves, moveIdx: rng.int(0, base.moves.length - 1),
    elite: !!eliteOrBoss, flash: 0, enraged: false,
  };
}

export function intentOf(enemy) {
  const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
  if (move.kind === 'attack') {
    const weak = enemy.sapped > 0 ? 0.75 : 1;
    return { ...move, dmg: Math.max(0, Math.floor((move.dmg + enemy.strength) * weak)) };
  }
  return move;
}

export function intentLabel(move) {
  if (move.kind === 'attack') return move.hits > 1 ? `${move.dmg}×${move.hits}` : `${move.dmg}`;
  if (move.kind === 'block') return `Block ${move.amt}`;
  if (move.kind === 'buff') return `+${move.strength} Fury`;
  return move.what === 'exposed' ? `Exposed ${move.amt}` : `Sapped ${move.amt}`;
}
