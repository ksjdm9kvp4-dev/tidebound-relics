// The card pool of Tidebound Relics. Every card is data: cost, type, rarity,
// target and a flat effect bag the combat engine interprets. `up` holds the
// upgraded numbers; text is generated from the numbers so it never lies.

export const ICONS = {
  wave: '<path d="M4 26c6-9 12-9 18 0s12 9 18 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M4 38c6-9 12-9 18 0s12 9 18 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".55"/>',
  shield: '<path d="M22 4l16 6v12c0 10-7 16-16 20C13 38 6 32 6 22V10z" fill="currentColor" opacity=".9"/><path d="M22 10l10 4v8c0 7-4 11-10 14-6-3-10-7-10-14v-8z" fill="#0b2233" opacity=".45"/>',
  flame: '<path d="M22 3c3 8 12 12 12 22a12 12 0 1 1-24 0c0-6 4-9 6-14 2 3 3 4 5 5-1-5 0-9 1-13z" fill="currentColor"/>',
  eel: '<path d="M6 34c10-16 22-4 30-18" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="37" cy="14" r="4" fill="currentColor"/><path d="M10 38l-4 5M18 36l-3 6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  anchor: '<circle cx="22" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 12v26M10 22H6a16 16 0 0 0 32 0h-4M6 22l-2-6M6 22l6-2M38 22l2-6M38 22l-6-2" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  bell: '<path d="M22 6a14 14 0 0 1 14 14c0 8 3 10 3 10H5s3-2 3-10A14 14 0 0 1 22 6z" fill="currentColor"/><circle cx="22" cy="37" r="4" fill="currentColor"/>',
  coral: '<path d="M22 42V24M22 30c-6 0-10-4-10-11M22 26c6 0 10-4 10-11M12 19V9M32 15V5M22 24V12" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  storm: '<path d="M26 3L10 26h10l-4 15L34 16H23z" fill="currentColor"/>',
  eye: '<path d="M3 22c6-9 12-13 19-13s13 4 19 13c-6 9-12 13-19 13S9 31 3 22z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="22" cy="22" r="6" fill="currentColor"/>',
  shell: '<path d="M22 42C10 36 5 27 7 17 9 8 15 4 22 4s13 4 15 13c2 10-3 19-15 25z" fill="currentColor" opacity=".9"/><path d="M22 42V8M14 38C11 28 11 17 15 7M30 38c3-10 3-21-1-31" stroke="#0b2233" stroke-width="3" fill="none" opacity=".4"/>',
  drop: '<path d="M22 4c6 9 12 15 12 23a12 12 0 1 1-24 0c0-8 6-14 12-23z" fill="currentColor"/>',
  heart: '<path d="M22 40S6 29 6 17a9 9 0 0 1 16-6 9 9 0 0 1 16 6c0 12-16 23-16 23z" fill="currentColor"/>',
  wind: '<path d="M6 16h22a6 6 0 1 0-6-6M4 26h28a6 6 0 1 1-6 6M8 36h14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  sun: '<circle cx="22" cy="22" r="9" fill="currentColor"/><path d="M22 3v6M22 35v6M3 22h6M35 22h6M9 9l4 4M31 31l4 4M35 9l-4 4M13 31l-4 4" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
};

const C = (id, name, cost, type, rarity, target, icon, hue, fx, up) =>
  ({ id, name, cost, type, rarity, target, icon, hue, fx, up: up || {} });

export const CARDS = Object.fromEntries([
  // --- starter deck ---
  C('salt-lash', 'Salt Lash', 1, 'attack', 'starter', 'enemy', 'wave', 199, { dmg: 6 }, { dmg: 9 }),
  C('lantern-guard', 'Lantern Guard', 1, 'skill', 'starter', 'none', 'shield', 42, { block: 5 }, { block: 8 }),
  C('rip-current', 'Rip Current', 1, 'attack', 'starter', 'enemy', 'eel', 174, { dmg: 4, draw: 1 }, { dmg: 7, draw: 1 }),
  C('kindle', 'Kindle', 1, 'power', 'starter', 'none', 'flame', 24, { strength: 1 }, { strength: 2 }),
  // --- common ---
  C('glass-shard', 'Glass Shard', 0, 'attack', 'common', 'enemy', 'storm', 190, { dmg: 4 }, { dmg: 6 }),
  C('kelp-snare', 'Kelp Snare', 1, 'attack', 'common', 'enemy', 'coral', 140, { dmg: 5, sapped: 2 }, { dmg: 7, sapped: 3 }),
  C('tide-wall', 'Tide Wall', 2, 'skill', 'common', 'none', 'wave', 210, { block: 11 }, { block: 15 }),
  C('brine-dart', 'Brine Dart', 1, 'attack', 'common', 'enemy', 'drop', 96, { dmg: 3, brine: 3 }, { dmg: 4, brine: 5 }),
  C('foam-step', 'Foam Step', 1, 'skill', 'common', 'none', 'wind', 186, { draw: 2 }, { draw: 3 }),
  C('second-wind', 'Second Wind', 1, 'skill', 'common', 'none', 'shell', 160, { block: 4, draw: 1 }, { block: 7, draw: 1 }),
  C('surge-strike', 'Surge Strike', 2, 'attack', 'common', 'enemy', 'wave', 205, { dmg: 13 }, { dmg: 18 }),
  C('anchor-drop', 'Anchor Drop', 2, 'attack', 'common', 'enemy', 'anchor', 220, { dmg: 10, exposed: 2 }, { dmg: 13, exposed: 3 }),
  C('mending-mist', 'Mending Mist', 1, 'skill', 'common', 'none', 'heart', 330, { heal: 4, exhaust: true }, { heal: 7, exhaust: true }),
  C('barnacle-armor', 'Barnacle Armor', 1, 'power', 'common', 'none', 'shell', 28, { plating: 2 }, { plating: 3 }),
  // --- uncommon ---
  C('storm-surge', 'Storm Surge', 2, 'attack', 'uncommon', 'all', 'storm', 258, { dmg: 9 }, { dmg: 13 }),
  C('eel-lash', 'Eel Lash', 1, 'attack', 'uncommon', 'enemy', 'eel', 150, { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }),
  C('undertow', 'Undertow', 1, 'skill', 'uncommon', 'enemy', 'eye', 275, { exposed: 3, draw: 1 }, { exposed: 4, draw: 1 }),
  C('deep-breath', 'Deep Breath', 0, 'skill', 'uncommon', 'none', 'wind', 168, { energy: 1, draw: 1, exhaust: true }, { energy: 1, draw: 2, exhaust: true }),
  C('coral-blade', 'Coral Blade', 1, 'attack', 'uncommon', 'enemy', 'coral', 352, { dmg: 8 }, { dmg: 11 }),
  C('whirlpool', 'Whirlpool', 2, 'attack', 'uncommon', 'all', 'wave', 232, { dmg: 7, sapped: 1 }, { dmg: 9, sapped: 2 }),
  C('lantern-flare', 'Lantern Flare', 1, 'attack', 'uncommon', 'enemy', 'sun', 38, { dmg: 6, strength: 1 }, { dmg: 9, strength: 1 }),
  C('tide-charm', 'Tide Charm', 2, 'power', 'uncommon', 'none', 'drop', 196, { flow: 1 }, { cost: 1, flow: 1 }),
  C('salt-bath', 'Salt Bath', 1, 'skill', 'uncommon', 'none', 'drop', 120, { brineAll: 4, block: 4 }, { brineAll: 6, block: 6 }),
  // --- rare ---
  C('bell-toll', 'Toll the Deep Bell', 3, 'attack', 'rare', 'all', 'bell', 44, { dmg: 16, exposed: 2 }, { dmg: 22, exposed: 2 }),
  C('leviathan-heart', 'Leviathan Heart', 2, 'power', 'rare', 'none', 'heart', 0, { strength: 2, regen: 2 }, { strength: 3, regen: 2 }),
  C('maelstrom', 'Maelstrom', 3, 'attack', 'rare', 'all', 'wave', 244, { dmg: 11, brine: 4 }, { dmg: 14, brine: 6 }),
  C('phoenix-lantern', 'Phoenix Lantern', 2, 'power', 'rare', 'none', 'flame', 16, { regen: 3, plating: 1 }, { cost: 1, regen: 3, plating: 1 }),
  C('final-light', 'Final Light', 2, 'attack', 'rare', 'enemy', 'sun', 48, { dmg: 17, heal: 6, exhaust: true }, { dmg: 23, heal: 8, exhaust: true }),
].map((c) => [c.id, c]));

export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  return { ...base, cost: base.up.cost ?? base.cost, fx: { ...base.fx, ...base.up } };
}

export function cardText(def) {
  const f = def.fx;
  const parts = [];
  if (f.dmg) parts.push(`Deal ${f.dmg}${f.hits > 1 ? ` damage ${f.hits} times` : ' damage'}${def.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (f.block) parts.push(`Gain ${f.block} Block.`);
  if (f.brine) parts.push(`Apply ${f.brine} Brine${def.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (f.brineAll) parts.push(`Apply ${f.brineAll} Brine to ALL enemies.`);
  if (f.exposed) parts.push(`Apply ${f.exposed} Exposed${def.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (f.sapped) parts.push(`Apply ${f.sapped} Sapped${def.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (f.strength) parts.push(def.type === 'power' ? `Gain ${f.strength} Fury.` : `Gain ${f.strength} Fury.`);
  if (f.plating) parts.push(`At the start of your turn, gain ${f.plating} Block.`);
  if (f.flow) parts.push(`Draw ${f.flow} extra card each turn.`);
  if (f.regen) parts.push(`Heal ${f.regen} HP at the start of your turn.`);
  if (f.draw) parts.push(`Draw ${f.draw} card${f.draw > 1 ? 's' : ''}.`);
  if (f.energy) parts.push(`Gain ${f.energy} Energy.`);
  if (f.heal) parts.push(`Heal ${f.heal} HP.`);
  if (f.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'sun', hue: 44, text: 'Draw 1 extra card on the first turn of each combat.' },
  { id: 'salt-pearl', name: 'Salt Pearl', icon: 'shell', hue: 320, text: 'Gain 8 Max HP and heal 8 HP.' },
  { id: 'ember-core', name: 'Ember Core', icon: 'flame', hue: 20, text: 'Gain 1 Energy on the first turn of each combat.' },
  { id: 'eel-charm', name: 'Eel Charm', icon: 'eel', hue: 150, text: 'Your Brine deals 1 extra damage each turn.' },
  { id: 'storm-bottle', name: 'Storm Bottle', icon: 'storm', hue: 258, text: 'Start each combat with 1 Fury.' },
  { id: 'kelp-rope', name: 'Kelp Rope', icon: 'coral', hue: 130, text: 'Heal 3 HP after each combat.' },
  { id: 'tideglass', name: 'Tideglass', icon: 'drop', hue: 196, text: 'Start each combat with 6 Block.' },
  { id: 'bell-clapper', name: 'Bell Clapper', icon: 'bell', hue: 48, text: 'Deal 25% more damage to Elites and the Boss.' },
];

export function starterDeck() {
  const ids = ['salt-lash', 'salt-lash', 'salt-lash', 'salt-lash',
    'lantern-guard', 'lantern-guard', 'lantern-guard', 'lantern-guard',
    'rip-current', 'kindle'];
  return ids.map((id, i) => ({ uid: `s${i}`, id, up: false }));
}
