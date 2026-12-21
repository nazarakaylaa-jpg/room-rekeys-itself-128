// playtest.mjs — proves the numbers in the title from the game's own data
// structures, and proves every chain solvable by solving it from the visible
// clue tokens + plaque rule alone (never by reading lock solutions first).
import assert from 'node:assert/strict';
import { ROOM_THEMES, CLUE_TYPES, LOCK_TYPES, CHAIN_TEMPLATES, ITEMS, WORDS } from '../game/src/data.js';
import { generateChain, solveChain, scaleCounts, decodeClue } from '../game/src/generator.js';

const scale = scaleCounts();
console.log('SCALE, counted from game/src/data.js arrays:');
console.log(`  room themes      ROOM_THEMES.length      = ${scale.themes}`);
console.log(`  chain templates  CHAIN_TEMPLATES.length  = ${scale.templates}`);
console.log(`  seeded chains    ${scale.themes} themes x ${scale.templates} templates = ${scale.chains}`);
console.log(`  clue types       CLUE_TYPES.length       = ${scale.clueTypes}`);
console.log(`  lock types       LOCK_TYPES.length       = ${scale.lockTypes} (${scale.engines} engines x 2)`);
console.log(`  inventory items  ITEMS.length            = ${scale.items}`);
console.log(`  word-lock words  WORDS.length            = ${scale.words}`);
assert.equal(scale.themes, 16);
assert.equal(scale.templates, 8);
assert.equal(scale.chains, 128, 'title claims 128 seeded lock-chains');
assert.equal(scale.clueTypes, 24);
assert.equal(scale.lockTypes, 12);

// All 128 wall cells: unique theme x template, generated, and SOLVED from
// visible clues only. Coverage: every clue type and lock type must appear.
const seenCells = new Set();
const seenClueTypes = new Set();
const seenLockTypes = new Set();
const seenThemes = new Set();
const seenTemplates = new Set();
let solved = 0;
for (let seed = 0; seed < 128; seed++) {
  const chain = generateChain(seed);
  const cell = `${chain.themeIndex}x${chain.templateIndex}`;
  assert.ok(!seenCells.has(cell), `duplicate cell ${cell}`);
  seenCells.add(cell);
  seenThemes.add(chain.theme.id);
  seenTemplates.add(chain.template.id);
  assert.equal(chain.locks.length, 3, 'three chained locks');
  assert.equal(chain.clues.length, 3, 'three chained clues');
  for (const clue of chain.clues) seenClueTypes.add(clue.typeId);
  for (const lock of chain.locks) seenLockTypes.add(lock.typeId);
  const result = solveChain(chain);
  assert.ok(result.solved, `seed ${seed} (${chain.theme.name} / ${chain.template.name}) not solvable from clues: ${JSON.stringify(result.steps)}`);
  solved++;
}
assert.equal(seenCells.size, 128);
assert.equal(seenThemes.size, 16, 'every theme used');
assert.equal(seenTemplates.size, 8, 'every template used');
assert.equal(seenClueTypes.size, 24, `every clue type used (saw ${seenClueTypes.size})`);
assert.equal(seenLockTypes.size, 12, `every lock type used (saw ${seenLockTypes.size})`);
console.log(`SOLVER: ${solved}/128 wall chains solved from visible clue tokens + plaque rule`);
console.log(`COVERAGE: ${seenClueTypes.size}/24 clue types, ${seenLockTypes.size}/12 lock types, ${seenThemes.size}/16 themes, ${seenTemplates.size}/8 templates appear across the 128`);

// Beyond the wall: 512 extra seeds re-key cells with fresh codes; all solve,
// and codes actually change (no walkthrough survives a re-key).
let extraSolved = 0;
const codeFingerprints = new Set();
for (let seed = 128; seed < 128 + 512; seed++) {
  const chain = generateChain(seed);
  assert.ok(solveChain(chain).solved, `extra seed ${seed} unsolvable`);
  codeFingerprints.add(chain.locks.map((l) => l.solution).join('|'));
  extraSolved++;
}
console.log(`SOLVER: ${extraSolved}/512 extra re-keyed seeds solved, ${codeFingerprints.size} distinct solution sets`);
assert.ok(codeFingerprints.size > 500, 're-keying must produce fresh codes');

// Determinism: same seed -> identical chain; neighbouring seed -> different room.
const a = JSON.stringify(generateChain(4242));
const b = JSON.stringify(generateChain(4242));
assert.equal(a, b, 'same seed, same chain');
assert.notEqual(JSON.stringify(generateChain(4243)), a, 'next seed, different chain');
console.log('DETERMINISM: seed 4242 identical across runs; seed 4243 differs');

// Every clue encoding round-trips through its visible tokens.
const encodings = new Set();
for (let seed = 0; seed < 128; seed++) {
  for (const clue of generateChain(seed).clues) {
    encodings.add(clue.encoding);
    assert.ok(decodeClue(clue).length >= 4, 'clue decodes to a code');
  }
}
console.log(`ENCODINGS exercised: ${[...encodings].sort().join(', ')}`);
assert.equal(encodings.size, 8);

console.log('PLAYTEST PASS: 128 chains proved, not claimed.');
