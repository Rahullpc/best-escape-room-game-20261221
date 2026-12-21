// NOON SHADOWS — data: nine tools, twelve chained clues, forty-eight
// hotspots, six shadow alignments, three locks, three modes, two endings.
// Everything the title promises is named here and used by the rules.

export const TITLE = 'NOON SHADOWS';
export const HOURS = [9, 10, 11, 12];

export const NINE_TOOLS = [
  { id: 'shears', name: 'Pruning shears', icon: '✂', where: 'botanist table' },
  { id: 'can', name: 'Watering can', icon: '♒', where: 'under the tap' },
  { id: 'oil', name: 'Oil can', icon: '⚱', where: 'table drawer' },
  { id: 'prism', name: 'Glass prism', icon: '△', where: 'seed shelf' },
  { id: 'lens', name: 'Magnifier', icon: '◎', where: 'botanist table' },
  { id: 'coin', name: 'Copper coin', icon: '◉', where: 'under the mat' },
  { id: 'twine', name: 'Ball of twine', icon: '◍', where: 'seed shelf' },
  { id: 'seeds', name: 'Seed packet', icon: '❀', where: 'seed shelf' },
  { id: 'cutter', name: 'Glass cutter', icon: '◆', where: 'tool roll' },
];

export const TWELVE_CHAINED_CLUES = [
  'The vine over the keypad is fresh — something sharp on the table cut it before.',
  'A dry flower under the window is thirsty; water wakes its numbered petals.',
  'The sun dial is rusted stiff; the drawer smells of machine oil.',
  'At 10:00 the watering can shadow points at the first keypad digit.',
  'At 11:00 the ladder and the globe throw the second and third digits.',
  'At 12:00 the wall-clock hand shadow writes the fourth digit.',
  'The keypad only trusts a code whose hours you have actually read.',
  'At 11:00 a prism splits the light: green, gold, red across the door.',
  'The seed packet says what grows first: leaf, then flower, then fruit.',
  'A copper coin fits the vent screws in the floor.',
  'Twine tied to the fallen vent key pulls it out of the dark.',
  'Three locks, three answers: digits read, symbols grown, key retrieved.',
];

export const SIX_SHADOW_ALIGNMENTS = [
  { hour: 9, object: 'sun dial hand', reads: 'the room wakes; shadows point west' },
  { hour: 10, object: 'watering can', reads: 'first keypad digit on the tiles' },
  { hour: 11, object: 'ladder rails', reads: 'second keypad digit on the tiles' },
  { hour: 11, object: 'brass globe', reads: 'third keypad digit on the tiles' },
  { hour: 12, object: 'wall clock hand', reads: 'fourth keypad digit on the tiles' },
  { hour: 11, object: 'glass prism', reads: 'green-gold-red spectrum order' },
];

export const THREE_LOCKS = [
  { id: 'keypad', label: 'KEYPAD', kind: '4-digit brass keypad' },
  { id: 'dial', label: 'DIAL', kind: '3-symbol leaf/flower/fruit dial' },
  { id: 'chain', label: 'CHAIN', kind: 'chain and small brass key' },
];

export const THREE_MODES = [
  { id: 'story', name: 'Story', note: 'hints after 90 quiet seconds' },
  { id: 'timed', name: 'Timed Noon', note: '15 real minutes to noon' },
  { id: 'hard', name: 'Hard Shadows', note: 'no hotspot glow, slow hints' },
];

export const TWO_ENDINGS = [
  { id: 'noon', name: 'Out before noon', note: 'all three locks answered' },
  { id: 'dusk', name: 'The dusk roof', note: 'glass cutter shortcut, lower score' },
];

export const SYMBOLS = [
  { id: 'leaf', glyph: '❧', name: 'LEAF', color: '#4d7c3a' },
  { id: 'flower', glyph: '✿', name: 'FLOWER', color: '#c99327' },
  { id: 'fruit', glyph: '●', name: 'FRUIT', color: '#b3402a' },
];

// 48 named hotspots over the one room. Rects are in the 1280x800 stage.
export const FORTY_EIGHT_HOTSPOTS = [
  ['sun-dial', 'Sun dial', 52, 150, 210, 210],
  ['hour-9', 'Hour 9', 66, 372, 44, 34],
  ['hour-10', 'Hour 10', 114, 372, 44, 34],
  ['hour-11', 'Hour 11', 162, 372, 44, 34],
  ['hour-12', 'Hour 12', 210, 372, 44, 34],
  ['wall-clock', 'Wall clock', 300, 132, 74, 74],
  ['arched-window', 'Arched window', 392, 120, 150, 190],
  ['dry-flower', 'Dry flower', 430, 300, 76, 66],
  ['tap', 'Brass tap', 286, 330, 56, 62],
  ['watering-can', 'Watering can', 338, 356, 66, 48],
  ['botanist-table', 'Botanist table', 286, 430, 250, 92],
  ['shears', 'Pruning shears', 306, 402, 62, 34],
  ['magnifier', 'Magnifier', 382, 400, 58, 34],
  ['table-drawer', 'Table drawer', 452, 452, 76, 44],
  ['heavy-pot', 'Heavy pot', 548, 452, 62, 62],
  ['ladder', 'Ladder', 628, 210, 74, 300],
  ['brass-globe', 'Brass globe', 706, 300, 84, 96],
  ['seed-shelf', 'Seed shelf', 640, 140, 170, 54],
  ['prism', 'Glass prism', 652, 108, 48, 36],
  ['twine', 'Ball of twine', 706, 108, 48, 36],
  ['seed-packet', 'Seed packet', 758, 106, 48, 38],
  ['tool-roll', 'Tool roll', 548, 398, 64, 36],
  ['door', 'Glasshouse door', 1010, 132, 218, 452],
  ['keypad-lock', 'Keypad lock', 1030, 238, 82, 118],
  ['dial-lock', 'Symbol dial lock', 1132, 238, 82, 118],
  ['chain-lock', 'Chain lock', 1052, 392, 140, 74],
  ['vine', 'Vine over keypad', 1022, 210, 98, 44],
  ['floor-vent', 'Floor vent', 820, 540, 96, 44],
  ['door-mat', 'Door mat', 1006, 592, 150, 34],
  ['cracked-pane', 'Cracked roof pane', 830, 104, 110, 70],
  ['monstera', 'Monstera', 96, 452, 110, 120],
  ['fern', 'Fern bench', 206, 486, 96, 84],
  ['orchid', 'Orchid stand', 830, 330, 74, 110],
  ['cactus-row', 'Cactus row', 916, 452, 80, 76],
  ['hanging-ivy', 'Hanging ivy', 548, 120, 70, 120],
  ['water-butt', 'Water butt', 120, 580, 84, 66],
  ['tile-shadow', 'Tile shadows', 430, 540, 330, 92],
  ['journal', 'Clue journal', 846, 140, 86, 54],
  ['thermometer', 'Thermometer', 946, 150, 34, 110],
  ['rain-chain', 'Rain chain', 968, 120, 30, 220],
  ['seed-trays', 'Seed trays', 640, 452, 150, 56],
  ['clay-pots', 'Clay pots', 800, 462, 92, 58],
  ['garden-gloves', 'Garden gloves', 470, 404, 54, 30],
  ['plant-labels', 'Plant labels', 906, 330, 62, 66],
  ['brass-plaque', 'Brass plaque', 1018, 160, 120, 40],
  ['skylight', 'Skylight', 700, 84, 180, 36],
  ['stone-sink', 'Stone sink', 250, 520, 110, 62],
  ['note-pinboard', 'Note pinboard', 846, 214, 96, 84],
].map(([id, name, x, y, w, h]) => ({ id, name, x, y, w, h }));

export function seededCode(seed) {
  let s = (seed >>> 0) || 20261221;
  const digits = [];
  for (let i = 0; i < 4; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    digits.push(1 + ((s >>> 16) % 9));
  }
  return digits;
}

export function seededSymbolOrder(seed) {
  const base = ['leaf', 'flower', 'fruit'];
  const rot = Math.abs(seed | 0) % 3;
  return base.slice(rot).concat(base.slice(0, rot));
}

export const FLAVOUR = {
  'arched-window': 'Condensation writes nothing. The garden beyond is all glare.',
  monstera: 'A monstera the size of a doorway. Its shadow is a second door.',
  fern: 'Ferns, misted hourly by a timer that has stopped at 9.',
  orchid: 'Orchids labelled in a careful hand: DO NOT MOVE BEFORE NOON.',
  'cactus-row': 'Cacti in terracotta. Each one casts a sundial of its own.',
  'hanging-ivy': 'Ivy reaches for the skylight, patient as a clock hand.',
  'water-butt': 'Rain water, warm as tea. Something glints at the bottom.',
  thermometer: 'Thirty-one degrees and climbing toward noon.',
  'rain-chain': 'A copper rain chain, dry. It ticks faintly as it warms.',
  'seed-trays': 'Seed trays in rows: leaf, flower, fruit — in that order.',
  'clay-pots': 'Clay pots, nested. One is heavier than clay should be.',
  'garden-gloves': 'Gloves stiff with sap. The left one holds a plant label.',
  'plant-labels': 'Labels: SOWN, SPROUTED, BLOOMED, FRUITED. A whole year.',
  'brass-plaque': 'Plaque: “THE ROOM KEEPS ITS KEYS IN ITS SHADOWS.”',
  skylight: 'The skylight is the sun dial’s other half.',
  'stone-sink': 'A stone sink, green at the edges, smelling of rain.',
  'note-pinboard': 'Notes: “Oil the dial.” “Water the yellow one.” “Trust noon.”',
  'botanist-table': 'The botanist’s table: labels, twine ends, a ring from a mug.',
  'seed-shelf': 'The seed shelf. Everything here is labelled by season.',
  'wall-clock': 'The wall clock is stopped — but its hand still casts a shadow.',
  ladder: 'A ladder to the high shelf. Its rails throw long bars at 11.',
  'brass-globe': 'A brass globe of the garden. At 11 its shadow is a digit.',
  door: 'One door, three locks. The garden is right there, being green.',
};
