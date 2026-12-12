// The tower climb: 8 branching floors of rooms, then the bell chamber.
// Node types are dealt by floor so every route mixes fights with breathing
// room, and every node keeps at least one path in and one path out.

export const NODE_INFO = {
  battle: { label: 'Battle', icon: 'storm' },
  elite: { label: 'Elite', icon: 'bell' },
  rest: { label: 'Lantern Rest', icon: 'flame' },
  event: { label: 'Strange Tide', icon: 'eye' },
  shop: { label: 'Driftwood Trader', icon: 'shell' },
  chest: { label: 'Relic Chest', icon: 'sun' },
  boss: { label: 'The Drowned Bell', icon: 'bell' },
};

const FLOOR_DECKS = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle', 'battle'],
  ['battle', 'battle', 'shop', 'battle'],
  ['elite', 'battle', 'event', 'battle'],
  ['battle', 'rest', 'battle', 'elite'],
  ['event', 'battle', 'chest', 'battle'],
  ['elite', 'battle', 'shop', 'battle'],
  ['rest', 'battle', 'rest'],
];

export function generateMap(rng) {
  const rows = FLOOR_DECKS.map((deck, floor) => {
    const types = rng.shuffle(deck);
    return types.map((type, i) => ({
      id: `f${floor}n${i}`, floor, slot: i, slots: types.length,
      type, next: [], visited: false,
    }));
  });
  const boss = { id: 'boss', floor: 8, slot: 0, slots: 1, type: 'boss', next: [], visited: false };
  const all = [...rows, [boss]];
  for (let f = 0; f < all.length - 1; f++) {
    const here = all[f];
    const above = all[f + 1];
    for (const node of here) {
      const x = node.slots === 1 ? 0.5 : node.slot / (node.slots - 1);
      const sorted = above
        .map((n) => ({ n, d: Math.abs((n.slots === 1 ? 0.5 : n.slot / (n.slots - 1)) - x) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(sorted[0].n.id);
      if (sorted[1] && sorted[1].d < 0.45 && rng.chance(0.65)) node.next.push(sorted[1].n.id);
    }
    // No orphan rooms: every node above needs a path in.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const x = up.slots === 1 ? 0.5 : up.slot / (up.slots - 1);
        const nearest = here
          .slice()
          .sort((a, b) => Math.abs(a.slot / Math.max(1, a.slots - 1) - x)
            - Math.abs(b.slot / Math.max(1, b.slots - 1) - x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { rows: all, byId: Object.fromEntries(all.flat().map((n) => [n.id, n])) };
}

export function encounterTier(floor) {
  if (floor <= 1) return 'early';
  if (floor <= 4) return 'mid';
  return 'late';
}
