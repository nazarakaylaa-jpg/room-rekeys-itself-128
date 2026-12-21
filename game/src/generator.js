// generator.js — the re-keying engine. A seed deterministically generates one
// whole lock chain: theme, template, 3 chained locks, 3 encoded clues, hidden
// and rewarded items, and a final lock whose solution is COMPUTED from the
// first code plus the last clue by the rule on the plaque. decodeClue() and
// solveChain() read only what the player can see (clue tokens + plaque rule),
// which is how test/playtest.mjs proves every one of the 128 chains solvable.

import { ROOM_THEMES, CLUE_TYPES, LOCK_TYPES, CHAIN_TEMPLATES, FINAL_RULES, ITEMS, WORDS } from './data.js';

// Deterministic PRNG (mulberry32) so a seed always re-keys to the same room.
export function seededRandom(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function scaleCounts() {
  return {
    themes: ROOM_THEMES.length,
    templates: CHAIN_TEMPLATES.length,
    chains: ROOM_THEMES.length * CHAIN_TEMPLATES.length,
    clueTypes: CLUE_TYPES.length,
    lockTypes: LOCK_TYPES.length,
    engines: [...new Set(LOCK_TYPES.map((l) => l.engine))].length,
    items: ITEMS.length,
    words: WORDS.length,
  };
}

// --- clue encoding: code string -> visible tokens the player must read ---
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

export const ENCODING_LEGENDS = {
  count: 'Count the marks in each group. Digits count themselves; letters count A=1 … Z=26.',
  bars: 'Read each bar height. Digits are their height; letters are A=1 … Z=26.',
  clock: 'Each clock: value = hour (12 counts as 0), plus 12 if the minute hand is at :30, plus 24 if at :45.',
  position: 'Each mark sits in a 6-column grid, read left to right, top to bottom, starting at 0. Letters are A=1 … Z=26.',
  mirror: 'Read it in a mirror: the whole string is backwards.',
  morse: 'Morse code, one character per burst.',
  note: 'Notes climb C D E F G A B, then the next octave. C3 = 0 (or A, for letters).',
  plain: 'Written plainly, hidden in plain sight.',
};

function charValue(ch, charset) {
  return charset === 'letters' ? ch.charCodeAt(0) - 64 : Number(ch);
}
function valueChar(value, charset) {
  return charset === 'letters' ? String.fromCharCode(64 + value) : String(value);
}

export function encodeClue(code, clueType) {
  const charset = /^[A-Z]+$/.test(code) ? 'letters' : 'digits';
  const values = [...code].map((ch) => charValue(ch, charset));
  let tokens;
  switch (clueType.encoding) {
    case 'count': tokens = values.map((n) => ({ n })); break;
    case 'bars': tokens = values.map((n) => ({ n })); break;
    case 'clock': tokens = values.map((v) => ({ hour: v % 12 === 0 ? 12 : v % 12, minute: v >= 24 ? 45 : v >= 12 ? 30 : 0 })); break;
    case 'position': tokens = values.map((v) => ({ row: Math.floor(v / 6) + 1, col: (v % 6) + 1 })); break;
    case 'mirror': tokens = [{ text: [...code].reverse().join('') }]; break;
    case 'morse': tokens = [...code].map((ch) => ({ code: MORSE[ch] })); break;
    case 'note': tokens = values.map((v) => ({ note: NOTES[v % 7] + (3 + Math.floor(v / 7)) })); break;
    default: tokens = [...code].map((ch) => ({ ch }));
  }
  return {
    typeId: clueType.id, typeName: clueType.name, carrier: clueType.carrier,
    encoding: clueType.encoding, charset, tokens, legend: ENCODING_LEGENDS[clueType.encoding],
  };
}

// Decode ONLY the visible tokens — the solver's (and the player's) view.
export function decodeClue(clue) {
  const { encoding, charset, tokens } = clue;
  if (encoding === 'mirror') return [...tokens[0].text].reverse().join('');
  if (encoding === 'plain') return tokens.map((t) => t.ch).join('');
  if (encoding === 'morse') {
    const inv = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
    return tokens.map((t) => inv[t.code]).join('');
  }
  const values = tokens.map((t) => {
    if (encoding === 'count' || encoding === 'bars') return t.n;
    if (encoding === 'clock') return (t.hour % 12) + (t.minute === 45 ? 24 : t.minute === 30 ? 12 : 0);
    if (encoding === 'position') return (t.row - 1) * 6 + (t.col - 1);
    if (encoding === 'note') return NOTES.indexOf(t.note[0]) + 7 * (Number(t.note[1]) - 3);
    throw new Error(`unknown encoding ${encoding}`);
  });
  return values.map((v) => valueChar(v, charset)).join('');
}

// --- final-lock rule: base code + last clue digits -> final solution ---
export function applyFinalRule(rule, baseCode, lastDigits, finalEngine) {
  const add = [...lastDigits].map(Number);
  if (rule === 'shift-letters') {
    return [...baseCode].map((ch, i) => String.fromCharCode(65 + ((ch.charCodeAt(0) - 65 + add[i]) % 26))).join('');
  }
  const modulus = finalEngine === 'symbols' ? 6 : finalEngine === 'sequence' ? 4 : 10;
  let base = [...baseCode].map(Number);
  if (rule === 'reverse-add') base = base.reverse();
  if (rule === 'complement-add') base = base.map((d) => 9 - d);
  if (rule === 'swap-add') base = [...base.slice(2), ...base.slice(0, 2)];
  return base.map((d, i) => String((d + add[i]) % modulus)).join('');
}

export function finalRuleText(rule, finalEngine) {
  const max = finalEngine === 'symbols' ? 5 : 9;
  return FINAL_RULES[rule].replace('wrap past 9', `wrap past ${max}`);
}

function randomCode(rng, engine) {
  const digit = (max) => String(Math.floor(rng() * max));
  switch (engine) {
    case 'keypad': case 'dial': return Array.from({ length: 4 }, () => digit(10)).join('');
    case 'symbols': return Array.from({ length: 4 }, () => digit(6)).join('');
    case 'sequence': return Array.from({ length: 4 }, () => digit(4)).join('');
    case 'word': return WORDS[Math.floor(rng() * WORDS.length)];
    default: return null;
  }
}

// Generate the full chain for a seed. Theme = seed mod 16, template =
// (seed div 16) mod 8, so seeds 0..127 are exactly the 128 wall cells and
// larger seeds re-key the same cell with fresh codes.
export function generateChain(seed) {
  const s = Math.abs(Math.floor(seed)) || 0;
  const themeIndex = s % ROOM_THEMES.length;
  const templateIndex = Math.floor(s / ROOM_THEMES.length) % CHAIN_TEMPLATES.length;
  const chainIndex = templateIndex * ROOM_THEMES.length + themeIndex;
  const theme = ROOM_THEMES[themeIndex];
  const template = CHAIN_TEMPLATES[templateIndex];
  const rng = seededRandom((s + 1) * 2654435761);

  const usedItems = new Set();
  const pickItem = () => {
    let item;
    do { item = ITEMS[Math.floor(rng() * ITEMS.length)]; } while (usedItems.has(item.id));
    usedItems.add(item.id);
    return item;
  };

  const locks = [];
  const clues = [];
  let baseStage = -1;
  let baseCode = null;
  let lastDigits = null;

  for (let stage = 0; stage < 3; stage++) {
    const engine = template.engines[stage];
    const variants = LOCK_TYPES.filter((l) => l.engine === engine);
    const lockType = variants[(themeIndex + templateIndex + stage) % variants.length];
    const clueType = CLUE_TYPES[(chainIndex + stage * 8) % CLUE_TYPES.length];
    const isFinal = stage === 2;

    let solution;
    let clueCode;
    if (engine === 'item') {
      const item = pickItem();
      solution = item.id;
      clueCode = item.name.toUpperCase().replace(/[^A-Z]/g, '');
      locks.push({ stage, engine, typeId: lockType.id, typeName: lockType.name, icon: lockType.icon, solution, itemId: item.id, isFinal });
    } else if (isFinal) {
      lastDigits = Array.from({ length: 4 }, () => String(Math.floor(rng() * 10))).join('');
      solution = applyFinalRule(template.rule, baseCode, lastDigits, engine);
      clueCode = lastDigits;
      locks.push({ stage, engine, typeId: lockType.id, typeName: lockType.name, icon: lockType.icon, solution, isFinal });
    } else {
      solution = randomCode(rng, engine);
      clueCode = solution;
      if (baseStage === -1) { baseStage = stage; baseCode = solution; }
      locks.push({ stage, engine, typeId: lockType.id, typeName: lockType.name, icon: lockType.icon, solution, isFinal });
    }
    clues.push({ stage, ...encodeClue(clueCode, clueType), foundWhere: stage === 0 ? 'room' : `lock-${stage - 1}` });
  }

  // Rewards: lock 1 and lock 2 each cough up an item; if lock 2 is an item
  // lock, lock 1's reward IS the item it wants (the chain answers itself).
  const rewards = [null, null, null];
  if (locks[1].engine === 'item') {
    rewards[0] = ITEMS.find((i) => i.id === locks[1].itemId);
    usedItems.add(rewards[0].id);
  } else rewards[0] = pickItem();
  rewards[1] = pickItem();

  // One item hidden in the room from the start: the required item when lock 1
  // is an item lock, otherwise a findable extra for the inventory.
  const hiddenItem = locks[0].engine === 'item'
    ? ITEMS.find((i) => i.id === locks[0].itemId)
    : pickItem();
  const hidingCarriers = ['drawer', 'coat', 'desk', 'plant', 'rug', 'shelf'];
  let hidingCarrier = hidingCarriers[Math.floor(rng() * hidingCarriers.length)];
  if (hidingCarrier === clues[0].carrier) hidingCarrier = hidingCarriers[(hidingCarriers.indexOf(hidingCarrier) + 1) % hidingCarriers.length];

  return {
    seed: s, themeIndex, templateIndex, chainIndex, theme, template,
    locks, clues, rewards, hiddenItem, hidingCarrier,
    baseStage, rule: template.rule, ruleText: finalRuleText(template.rule, locks[2].engine),
  };
}

// Solve a chain the way a player must: decode each clue's visible tokens,
// match item names, and compute the final lock from the plaque rule.
export function solveChain(chain) {
  const steps = [];
  const decoded = chain.clues.map((clue) => decodeClue(clue));
  for (let stage = 0; stage < 3; stage++) {
    const lock = chain.locks[stage];
    let answer;
    if (lock.engine === 'item') {
      const item = ITEMS.find((i) => i.name.toUpperCase().replace(/[^A-Z]/g, '') === decoded[stage]);
      answer = item ? item.id : null;
    } else if (stage === 2) {
      answer = applyFinalRule(chain.rule, decoded[chain.baseStage], decoded[2], lock.engine);
    } else answer = decoded[stage];
    steps.push({ stage, engine: lock.engine, answer, correct: answer === lock.solution });
  }
  return { decoded, steps, solved: steps.every((st) => st.correct) };
}
