// NOON SHADOWS — rules. Pure state machine: no DOM, no clock, no random
// beyond the seed, so the headless test plays the whole chain in Node.

import {
  HOURS, NINE_TOOLS, TWELVE_CHAINED_CLUES, SYMBOLS, FLAVOUR,
  seededCode, seededSymbolOrder,
} from './data.js';

export function newGame(seed = 20261221, mode = 'story') {
  return {
    seed, mode, hour: 9, started: true, escaped: false, ending: null,
    tools: [], selected: null, clues: [], hintsUsed: 0, moves: 0,
    flags: {}, digitsSeen: [false, false, false, false],
    code: seededCode(seed), symbolOrder: seededSymbolOrder(seed),
    dialShown: ['leaf', 'leaf', 'leaf'],
    locks: { keypad: false, dial: false, chain: false },
    message: 'Locked in the glasshouse. The plaque says the room keeps its keys in its shadows.',
    banner: 'turn the sun dial — the shadows are the keys',
    lastProgressMove: 0,
  };
}

function say(state, message, banner) {
  state.message = message;
  if (banner) state.banner = banner;
  return state;
}

function clue(state, index) {
  if (!state.clues.includes(index)) {
    state.clues.push(index);
    state.clues.sort((a, b) => a - b);
    state.lastProgressMove = state.moves;
  }
}

function take(state, toolId, message) {
  if (!state.tools.includes(toolId)) state.tools.push(toolId);
  state.selected = toolId;
  state.lastProgressMove = state.moves;
  return say(state, message);
}

export function shadowAngleForHour(hour) {
  return { 9: -52, 10: -30, 11: -12, 12: 4 }[hour] ?? 0;
}

export function shadowLengthForHour(hour) {
  return { 9: 1.0, 10: 0.82, 11: 0.62, 12: 0.4 }[hour] ?? 0.5;
}

export function readShadowDigits(state) {
  // Which keypad digits the current hour's alignments reveal, if the
  // room has been prepared (flower watered, dial oiled).
  const seen = [];
  if (state.hour === 10 && state.flags.flowerBloomed) seen.push(0);
  if (state.hour === 11 && state.flags.dialOiled) seen.push(1, 2);
  if (state.hour === 12 && state.flags.dialOiled) seen.push(3);
  return seen;
}

export function turnSunDial(state, hour) {
  state.moves++;
  if (!HOURS.includes(hour)) return say(state, 'The dial only knows 9, 10, 11 and noon.');
  if (!state.flags.dialOiled && hour !== 9) {
    clue(state, 2);
    return say(state,
      'The sun dial grinds and refuses. Rust. It wants oil before it will turn.',
      'the sun dial is rusted — find oil');
  }
  state.hour = hour;
  const fresh = readShadowDigits(state).filter((i) => !state.digitsSeen[i]);
  for (const i of readShadowDigits(state)) state.digitsSeen[i] = true;
  if (hour === 10 && state.flags.flowerBloomed) {
    clue(state, 3);
    return say(state,
      `10:00. The watering can's shadow points at ${state.code[0]} on the tiles. First digit read.`,
      `the watering can's shadow points at ${state.code[0]}`);
  }
  if (hour === 11) {
    clue(state, 4);
    if (state.flags.prismPlaced) clue(state, 7);
    return say(state,
      `11:00. Ladder rails and the brass globe throw ${state.code[1]} and ${state.code[2]} across the tiles.`,
      `ladder + globe shadows read ${state.code[1]} · ${state.code[2]}`);
  }
  if (hour === 12) {
    clue(state, 5);
    return say(state,
      `Noon. The wall-clock hand's shadow writes ${state.code[3]}. The code is whole — if you read every hour.`,
      `the clock hand's shadow writes ${state.code[3]}`);
  }
  return say(state, '9:00. Long west shadows. Nothing lines up yet — the room is still waking.',
    '9:00 — shadows point west, nothing lines up');
}

export function tryKeypadCode(state, digits) {
  state.moves++;
  if (!state.flags.vineCut) {
    return say(state, 'Vine covers the keypad. Something sharp first.');
  }
  if (!state.digitsSeen.every(Boolean)) {
    clue(state, 6);
    const missing = state.digitsSeen.map((v, i) => (v ? null : i + 1)).filter(Boolean);
    return say(state,
      `The keypad stays dark. It only trusts a code whose hours you have read — digit ${missing.join(', ')} still unread.`,
      'read every shadow hour before the keypad trusts you');
  }
  if (digits.join('') !== state.code.join('')) {
    return say(state, 'Wrong code. The brass keys cool under your fingers. Read the tiles again.');
  }
  state.locks.keypad = true;
  state.lastProgressMove = state.moves;
  return checkEscape(state, 'The keypad lock clicks open. One of three.');
}

export function cycleDialSymbol(state, slot) {
  state.moves++;
  const order = SYMBOLS.map((s) => s.id);
  const at = order.indexOf(state.dialShown[slot]);
  state.dialShown[slot] = order[(at + 1) % order.length];
  return say(state, `Dial ${slot + 1}: ${state.dialShown[slot].toUpperCase()}.`);
}

export function trySymbolDial(state) {
  state.moves++;
  if (!state.flags.spectrumSeen) {
    return say(state, 'Three symbols, no order. The room must show you the order first — light, split at 11.');
  }
  if (state.dialShown.join() !== state.symbolOrder.join()) {
    return say(state, 'The dial lock turns, considers, and refuses. Leaf, flower, fruit — as the light said.');
  }
  state.locks.dial = true;
  state.lastProgressMove = state.moves;
  return checkEscape(state, 'The symbol dial opens with a soft wooden knock. Two of three.');
}

export function checkEscape(state, message) {
  if (state.locks.keypad && state.locks.dial && state.locks.chain) {
    state.escaped = true;
    state.ending = 'noon';
    clue(state, 11);
    return say(state, 'The chain falls. Noon light floods in — out, before the shadows vanish.',
      'ESCAPED — out before noon');
  }
  return say(state, message);
}

export function useToolOnHotspot(state, hotspotId) {
  state.moves++;
  const tool = state.selected;
  const has = (id) => state.tools.includes(id);

  switch (hotspotId) {
    case 'shears':
      return take(state, 'shears', 'Taken: pruning shears. Fresh sap on the blades.');
    case 'magnifier':
      return take(state, 'lens', 'Taken: magnifier. The tiles look handwritten up close.');
    case 'watering-can':
      return take(state, 'can', state.flags.canFull
        ? 'Taken: watering can, full and sloshing.'
        : 'Taken: watering can. Empty. The tap is right there.');
    case 'tap':
      if (has('can')) {
        state.flags.canFull = true;
        return say(state, 'The can fills, cold and heavy. Something dry wants this.');
      }
      return say(state, 'A brass tap. It drips in a slow, clocklike way.');
    case 'dry-flower':
      if (tool === 'can' && state.flags.canFull) {
        state.flags.flowerBloomed = true;
        clue(state, 1);
        return say(state,
          'Water wakes the yellow flower. Its petals open numbered — but the number is only readable in shadow, at 10.',
          'the flower bloomed — read its shadow at 10:00');
      }
      if (tool === 'can') return say(state, 'An empty can helps no flower. Fill it at the tap.');
      return say(state, 'A dry yellow flower under the window, petals shut like a fist. Thirsty.');
    case 'vine':
    case 'keypad-lock':
      if (tool === 'shears' && !state.flags.vineCut) {
        state.flags.vineCut = true;
        clue(state, 0);
        return say(state,
          'Snip. The vine falls away from a brass keypad: four digits, no code in sight. The room must write it.',
          'keypad revealed — where is the code written?');
      }
      if (state.flags.vineCut) return say(state, 'The keypad waits. Four digits, read from shadow, in order.');
      return say(state, 'Vine has grown over the keypad lock, fresh and green. Something sharp.');
    case 'heavy-pot':
      if (!state.flags.potMoved) {
        state.flags.potMoved = true;
        return say(state, 'You heave the heavy pot aside. Behind it, the table drawer can finally open.');
      }
      return say(state, 'The heavy pot, moved. Its ring of damp marks where it stood for years.');
    case 'table-drawer':
      if (!state.flags.potMoved) return say(state, 'The drawer is jammed by the heavy pot beside the table.');
      if (!has('oil')) {
        clue(state, 2);
        return take(state, 'oil', 'In the drawer: an oil can, and a note — “for the dial, before noon.”');
      }
      return say(state, 'The drawer holds seed labels and a bent spoon.');
    case 'sun-dial':
      if (tool === 'oil' && !state.flags.dialOiled) {
        state.flags.dialOiled = true;
        state.lastProgressMove = state.moves;
        return say(state,
          'Oil sighs into the rust. The great dial turns freely now: 9, 10, 11, noon. Turn it.',
          'the sun dial turns — 9 · 10 · 11 · 12');
      }
      return say(state, state.flags.dialOiled
        ? 'The sun dial, oiled and eager. Pick an hour below it.'
        : 'A great brass sun dial, rusted at 9. It wants oil.');
    case 'prism':
      return take(state, 'prism', 'Taken: glass prism. It throws a small rainbow on your wrist.');
    case 'twine':
      return take(state, 'twine', 'Taken: ball of twine, waxed and strong.');
    case 'seed-packet':
      clue(state, 8);
      return take(state, 'seeds',
        `Taken: seed packet. “Sow in order: ${state.symbolOrder.join(', then ')}.”`);
    case 'tool-roll':
      if (!has('cutter')) return take(state, 'cutter', 'In the tool roll: a glass cutter. A roof shortcut, perhaps — at a price.');
      return say(state, 'The tool roll, empty now but for a whetstone.');
    case 'door-mat':
      if (!has('coin')) return take(state, 'coin', 'Under the mat: a copper coin, worn smooth. It fits something with screws.');
      return say(state, 'The door mat. Under it, only dust in the shape of a coin.');
    case 'floor-vent':
      if (tool === 'coin' && !state.flags.ventOpen) {
        state.flags.ventOpen = true;
        clue(state, 9);
        return say(state,
          'The coin turns the vent screws. Inside, far down: a small brass key, just out of reach.',
          'a key in the vent — too deep for fingers');
      }
      if (tool === 'twine' && state.flags.ventOpen && !state.flags.keyRetrieved) {
        state.flags.keyRetrieved = true;
        clue(state, 10);
        return say(state,
          'Twine looped, lowered, tightened around the key. Up it comes, green with age. The chain lock’s key.',
          'small brass key retrieved');
      }
      if (state.flags.keyRetrieved) return say(state, 'The vent, empty. Warm air rises from below the glasshouse.');
      return say(state, 'A floor vent, screwed shut with slot-head screws. A coin would fit.');
    case 'chain-lock':
      if (state.flags.keyRetrieved && !state.locks.chain) {
        state.locks.chain = true;
        state.lastProgressMove = state.moves;
        return checkEscape(state, 'The small key turns. The chain lock opens and the chain sighs down.');
      }
      return say(state, 'A chain and a small brass keyhole. The key is somewhere in this room.');
    case 'dial-lock':
      if (tool === 'prism' || tool === 'lens') return placePrism(state);
      return say(state, state.flags.spectrumSeen
        ? 'The symbol dial: three wheels — leaf, flower, fruit. Set the order the light showed.'
        : 'A dial lock with three symbol wheels. No order is written anywhere. Light might know.');
    case 'arched-window':
    case 'skylight':
      if (tool === 'prism') return placePrism(state);
      return say(state, FLAVOUR[hotspotId]);
    case 'cracked-pane':
      if (tool === 'cutter') {
        state.escaped = true;
        state.ending = 'dusk';
        return say(state,
          'The cutter scores the cracked pane; you climb to the roof as the light fails. Out — but the room keeps its secret.',
          'ESCAPED BY THE ROOF — the dusk ending');
      }
      return say(state, 'A cracked roof pane. A glass cutter could open it — a shortcut, not an answer.');
    case 'journal':
      return say(state, `Journal: ${state.clues.length} of 12 clues. Press J to read them.`);
    case 'tile-shadow': {
      const seen = readShadowDigits(state);
      if (seen.length) {
        for (const i of seen) state.digitsSeen[i] = true;
        return say(state, `On the tiles, shadow-writing: ${seen.map((i) => state.code[i]).join(' · ')}.`);
      }
      return say(state, 'Tile shadows, long and meaningless — at this hour. Turn the sun.');
    }
    default:
      if (FLAVOUR[hotspotId]) return say(state, FLAVOUR[hotspotId]);
      return say(state, 'Nothing answers there — yet. The shadows might, at another hour.');
  }
}

function placePrism(state) {
  if (!state.tools.includes('prism')) return say(state, 'You need the prism from the seed shelf first.');
  state.flags.prismPlaced = true;
  if (state.hour === 11) {
    state.flags.spectrumSeen = true;
    clue(state, 7);
    clue(state, 8);
    return say(state,
      `11:00 light through the prism: a spectrum falls on the door — ${state.symbolOrder.join(' → ')}. The dial order.`,
      `spectrum order: ${state.symbolOrder.join(' → ')}`);
  }
  return say(state, 'The prism throws a weak rainbow. At 11 the light would strike it squarely.');
}

export function hintFor(state) {
  state.hintsUsed++;
  const next = TWELVE_CHAINED_CLUES.findIndex((_, i) => !state.clues.includes(i));
  if (next === -1) return say(state, 'No hints left to give: open the door.');
  return say(state, `Hint: ${TWELVE_CHAINED_CLUES[next]}`);
}

export function scoreFor(state) {
  const base = state.ending === 'noon' ? 1000 : state.ending === 'dusk' ? 450 : 0;
  return Math.max(0, base + state.clues.length * 40
    + Object.values(state.locks).filter(Boolean).length * 120
    - state.hintsUsed * 60 - Math.max(0, state.moves - 40) * 2);
}

export function toolName(id) {
  return NINE_TOOLS.find((t) => t.id === id)?.name ?? id;
}
