// main.js — game state and flow for THE ROOM RE-KEYS ITSELF: re-key from a
// seed, examine props, find the clue hidden in plain sight, work the 3
// chained locks in order, read the plaque for the final lock, escape, and
// re-key again. Hints unlock only once the room has stalled.

import { ROOM_THEMES, CHAIN_TEMPLATES } from './data.js';
import { generateChain } from './generator.js';
import { drawRoom, hotspotAt, HOTSPOTS, ROOM_W, ROOM_H } from './room.js';
import { renderLockPanel, renderClueTokens } from './input.js';
import { createAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('room');
const ctx = canvas.getContext('2d');
const audio = createAudio();

const FLAVOR = {
  window: 'Rain, and a moon that has been scratched out and redrawn.',
  painting: 'A house under too many stars. One window lit. Yours?',
  portrait: 'The eyes do not follow you. That is somehow worse.',
  clock: 'It ticks in a rhythm that is almost a word.',
  vent: 'Warm air, smelling of dust and somebody else\'s cooking.',
  map: 'Contour rings around a place with no name, only a cross.',
  mirror: 'Your reflection is a half-second late tonight.',
  shelf: 'Books with the titles worn off, spines at uneven heights.',
  coat: 'A coat still holding the shape of its owner.',
  safe: 'Scratches arc around the dial, worn by hopeful fingers.',
  drawer: 'Drawers labelled in a hand you almost recognise.',
  desk: 'Scratches on the desktop, grouped like tally marks.',
  typewriter: 'The ribbon remembers every letter it ever struck.',
  teapot: 'Still warm. The steam curls in deliberate shapes.',
  candle: 'Wax drips frozen mid-fall, at telling heights.',
  radio: 'Static, then bursts. Bursts, then static.',
  globe: 'Pins in oceans. Someone was looking for something drowned.',
  aquarium: 'Bubble columns rise in uneven regiments.',
  phonograph: 'The grooves catch the light like a fingerprint.',
  plant: 'Leaves counted by nobody. Until now.',
  lamp: 'It blinks when the room thinks you are not looking.',
  rug: 'Fringe knots, tied and retied over years.',
  tiles: 'Cracked tiles in a grid that begs to be read.',
  floorboard: 'Nails in rows. One board sounds hollow.',
};

let chain;
let solved;
let foundClues;
let inventory;
let selectedItemId;
let examined;
let hiddenFound;
let hover;
let attempts;
let failedSinceProgress;
let lastProgressAt;
let startedAt;
let penaltySeconds;
let hintCooldownUntil;
let escapes;
let escapedCells;
let escaped;
let activeClueStage;
let panel;
let message;

function nowSeconds() { return (Date.now() - startedAt) / 1000 + penaltySeconds; }
function formatTime(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }
function currentStage() { return solved.findIndex((s) => !s); }

function setMessage(text) { message = text; $('message').textContent = text; }

function objectiveText() {
  if (escaped) return 'You are out. Re-key the room and no walkthrough survives.';
  const stage = currentStage();
  const lock = chain.locks[stage];
  if (!foundClues[stage]) {
    return stage === 0
      ? `Find what answers Lock 1 (${lock.typeName}) — a clue is hidden in plain sight.`
      : `Lock ${stage} coughed up a clue. Read it in the notebook.`;
  }
  if (lock.isFinal) return 'FINAL LOCK: the plaque rule + your first code + the last clue. Understanding, not brute force.';
  return `Work Lock ${stage + 1} (${lock.typeName}) from clue ${stage + 1} in the notebook.`;
}

function renderSeedWall() {
  const wall = $('seed-wall');
  wall.innerHTML = '';
  for (let template = 0; template < CHAIN_TEMPLATES.length; template++) {
    for (let theme = 0; theme < ROOM_THEMES.length; theme++) {
      const cellSeed = template * ROOM_THEMES.length + theme;
      // Wall shows 8 columns x 16 rows: column = template, row = theme.
      const btn = document.createElement('button');
      btn.textContent = String(cellSeed + 1);
      btn.title = `${ROOM_THEMES[theme].name} × ${CHAIN_TEMPLATES[template].name} (seed ${cellSeed})`;
      btn.style.gridColumn = String(template + 1);
      btn.style.gridRow = String(theme + 1);
      if (chain.chainIndex === cellSeed) btn.className = 'active';
      else if (escapedCells.has(cellSeed)) btn.className = 'escaped';
      btn.addEventListener('click', () => { audio.click(); startRun(cellSeed); });
      wall.append(btn);
    }
  }
}

function renderSide() {
  $('hud-seed').textContent = `SEED ${chain.seed}`;
  $('hud-chain').textContent = `chain ${chain.chainIndex + 1} / 128 · ${chain.theme.name}`;
  $('hud-escapes').textContent = `${escapes} escape${escapes === 1 ? '' : 's'}`;
  $('hud-attempts').textContent = `${attempts} failed ${attempts === 1 ? 'try' : 'tries'}`;
  $('mood-line').textContent = `${chain.theme.mood} Chain shape: ${chain.template.name}.`;
  $('plaque-text').textContent = chain.ruleText;
  $('seed-input').value = chain.seed;
  $('objective').textContent = objectiveText();

  const progress = $('lock-progress');
  progress.innerHTML = '';
  chain.locks.forEach((lock, i) => {
    const li = document.createElement('li');
    li.className = solved[i] ? 'open' : i === currentStage() ? 'active' : '';
    li.innerHTML = `<span>${lock.isFinal ? 'FINAL' : `LOCK ${i + 1}`} · ${lock.typeName}</span><strong>${solved[i] ? 'OPEN' : i === currentStage() ? 'NOW' : 'SEALED'}</strong>`;
    progress.append(li);
  });

  const inv = $('inventory');
  inv.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const item = inventory[i];
    const slot = document.createElement('div');
    slot.className = `inv-slot${item ? ' filled' : ''}${item && item.id === selectedItemId ? ' selected' : ''}`;
    slot.innerHTML = item ? `<span class="inv-icon">${item.icon}</span>${item.name}` : '<span class="inv-icon">·</span>empty';
    if (item) slot.addEventListener('click', () => {
      selectedItemId = selectedItemId === item.id ? null : item.id;
      audio.click();
      setMessage(selectedItemId ? `Selected: ${item.name}. Feed it to a lock that wants it.` : 'Put it back in your pocket.');
      renderSide();
    });
    inv.append(slot);
  }

  const cards = $('clue-cards');
  cards.innerHTML = '';
  chain.clues.forEach((clue, i) => {
    const card = document.createElement('button');
    card.className = `clue-card${foundClues[i] ? '' : ' locked'}${activeClueStage === i && foundClues[i] ? ' selected' : ''}`;
    card.textContent = foundClues[i]
      ? `Clue ${i + 1}: ${clue.typeName}`
      : `Clue ${i + 1}: ${i === 0 ? 'hidden in the room' : `inside Lock ${i}`}`;
    if (foundClues[i]) card.addEventListener('click', () => { activeClueStage = i; audio.examine(); renderSide(); });
    cards.append(card);
  });
  const detail = $('clue-detail');
  if (foundClues[activeClueStage]) renderClueTokens(detail, chain.clues[activeClueStage]);
  else detail.innerHTML = '<div class="clue-legend">No clue read yet. The glint in the room is hidden in plain sight.</div>';

  renderLockFace();
  renderSeedWall();
}

function renderLockFace() {
  const stage = currentStage();
  if (escaped || stage === -1) {
    $('lock-panel').innerHTML = `<div class="lock-title">THE DOOR STANDS OPEN</div>
      <div class="lock-help">Escaped seed ${chain.seed} in ${formatTime(nowSeconds())} with ${attempts} failed tries.<br>
      Re-key the room — every code, clue and lock changes.</div>`;
    const again = document.createElement('button');
    again.className = 'try-btn'; again.textContent = 'Random re-key';
    again.addEventListener('click', () => startRun(Math.floor(Math.random() * 100000)));
    $('lock-panel').append(again);
    panel = null;
    return;
  }
  panel = renderLockPanel($('lock-panel'), chain.locks[stage], {
    onSubmit: attemptLock,
    onTick: () => audio.tick(),
    getSelectedItem: () => inventory.find((i) => i.id === selectedItemId) || null,
  });
}

function markProgress() { lastProgressAt = Date.now(); failedSinceProgress = 0; }

function findClue(stage, whereText) {
  if (foundClues[stage]) return;
  foundClues[stage] = true;
  activeClueStage = stage;
  markProgress();
  const clue = chain.clues[stage];
  setMessage(`${whereText} Clue ${stage + 1}: ${clue.typeName}. ${clue.legend}`);
}

function attemptLock(answer) {
  const stage = currentStage();
  if (stage === -1) return;
  const lock = chain.locks[stage];
  if (answer === lock.solution) {
    solved[stage] = true;
    markProgress();
    if (lock.isFinal) {
      escaped = true;
      escapes++;
      escapedCells.add(chain.chainIndex);
      audio.escape();
      setMessage(`The final lock turns on understanding, not luck. You are out of the ${chain.theme.name} — seed ${chain.seed}, ${formatTime(nowSeconds())}, ${attempts} failed tries. The room is already re-keying itself.`);
    } else {
      audio.unlock();
      const reward = chain.rewards[stage];
      if (reward && !inventory.some((i) => i.id === reward.id)) inventory.push(reward);
      setMessage(`Lock ${stage + 1} (${lock.typeName}) opens with a heavy clunk. Inside: ${reward ? `a ${reward.name.toLowerCase()} and ` : ''}the next clue.`);
      findClue(stage + 1, 'Tucked inside,');
      // Keep the unlock message, clue detail is in the notebook.
      setMessage(`Lock ${stage + 1} (${lock.typeName}) opens with a heavy clunk. Inside: ${reward ? `a ${reward.name.toLowerCase()} for your inventory, and ` : ''}clue ${stage + 2} (${chain.clues[stage + 1].typeName}) — read it in the notebook.`);
    }
  } else {
    attempts++;
    failedSinceProgress++;
    audio.error();
    canvas.classList.remove('shake'); void canvas.offsetWidth; canvas.classList.add('shake');
    setMessage(lock.engine === 'item'
      ? 'The socket rejects it. The clue names what it wants — read clue ' + (stage + 1) + ' again.'
      : `Wrong. The ${lock.typeName} resets with a smug click. Re-read clue ${stage + 1}; the room does not reward brute force.`);
  }
  renderSide();
}

function examine(carrier) {
  if (escaped) { setMessage('The doorway is bright and ordinary. That is the strangest part.'); return; }
  examined.add(carrier);
  const clue0 = chain.clues[0];
  if (carrier === clue0.carrier && !foundClues[0]) {
    audio.examine();
    findClue(0, `Hidden in plain sight at the ${HOTSPOTS[carrier].label.toLowerCase()}.`);
  } else if (carrier === chain.hidingCarrier && !hiddenFound) {
    hiddenFound = true;
    markProgress();
    if (!inventory.some((i) => i.id === chain.hiddenItem.id)) inventory.push(chain.hiddenItem);
    audio.pickup();
    setMessage(`Behind the ${HOTSPOTS[carrier].label.toLowerCase()}: a ${chain.hiddenItem.name.toLowerCase()}, pocketed. ${FLAVOR[carrier] || ''}`);
  } else {
    audio.click();
    setMessage(FLAVOR[carrier] || 'Nothing but dust and intent.');
  }
  renderSide();
}

function hintText() {
  const stage = currentStage();
  if (stage === -1) return 'You are already out.';
  const lock = chain.locks[stage];
  if (!foundClues[stage]) {
    return `Hint: clue ${stage + 1} is at the ${HOTSPOTS[chain.clues[stage].carrier].label.toLowerCase()} — look for the glint.`;
  }
  if (lock.isFinal) return `Hint: plaque rule — ${chain.ruleText} Your first code is clue ${chain.baseStage + 1}; the last clue is clue 3.`;
  if (lock.engine === 'item') return `Hint: clue ${stage + 1} spells the item it wants, letter by letter. Check your inventory.`;
  return `Hint: clue ${stage + 1} (${chain.clues[stage].typeName}) encodes the ${lock.typeName} code directly. ${chain.clues[stage].legend}`;
}

function updateHintButton() {
  const stalledSeconds = (Date.now() - lastProgressAt) / 1000;
  const stalled = stalledSeconds >= 45 || failedSinceProgress >= 3;
  const cooling = Date.now() < hintCooldownUntil;
  const btn = $('hint-btn');
  btn.disabled = !stalled || cooling || escaped;
  btn.textContent = escaped ? 'Hint (out)' : cooling
    ? `Hint (cooling ${Math.ceil((hintCooldownUntil - Date.now()) / 1000)}s)`
    : stalled ? 'Hint (+30s)' : `Hint (stalls in ${Math.max(0, Math.ceil(45 - stalledSeconds))}s)`;
}

function startRun(seed) {
  chain = generateChain(seed);
  solved = [false, false, false];
  foundClues = [false, false, false];
  inventory = [];
  selectedItemId = null;
  examined = new Set();
  hiddenFound = false;
  attempts = 0;
  failedSinceProgress = 0;
  lastProgressAt = Date.now();
  startedAt = Date.now();
  penaltySeconds = 0;
  hintCooldownUntil = 0;
  escaped = false;
  activeClueStage = 0;
  setMessage(`The room re-keys itself: seed ${chain.seed}, the ${chain.theme.name}, chain ${chain.chainIndex + 1} of 128 (${chain.template.name}). Three locks, chained. The plaque over the door holds the final rule.`);
  renderSide();
}

// Canvas interaction: hover labels, click to examine, click door to focus lock.
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * (ROOM_W / rect.width), y: (event.clientY - rect.top) * (ROOM_H / rect.height) };
}
canvas.addEventListener('mousemove', (event) => {
  const pos = canvasPos(event);
  hover = hotspotAt(pos.x, pos.y);
  canvas.style.cursor = hover ? 'pointer' : 'default';
});
canvas.addEventListener('click', (event) => {
  const pos = canvasPos(event);
  const hit = hotspotAt(pos.x, pos.y);
  if (!hit) return;
  if (hit === 'door') {
    audio.click();
    const stage = currentStage();
    setMessage(escaped ? 'Out. The room behind you is already a different room.'
      : `The door wears three locks: ${chain.locks.map((l, i) => `${l.typeName}${solved[i] ? ' (open)' : ''}`).join(', ')}. Work ${stage === 2 ? 'the final lock' : `Lock ${stage + 1}`} on the lock face.`);
    renderSide();
    return;
  }
  examine(hit);
});
document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') return;
  if (panel && /^[0-9a-zA-Z]$/.test(event.key) || ['Enter', 'Backspace'].includes(event.key)) {
    if (panel) { panel.press(event.key); if (event.key === 'Backspace') event.preventDefault(); }
  }
});
$('hint-btn').addEventListener('click', () => {
  penaltySeconds += 30;
  hintCooldownUntil = Date.now() + 30000;
  lastProgressAt = Date.now();
  failedSinceProgress = 0;
  audio.examine();
  setMessage(hintText());
  renderSide();
});
$('seed-go').addEventListener('click', () => startRun(Number($('seed-input').value) || 0));
$('seed-random').addEventListener('click', () => startRun(Math.floor(Math.random() * 100000)));
$('hum-toggle').addEventListener('click', (event) => {
  event.target.textContent = `Room hum: ${audio.toggleHum() ? 'on' : 'off'}`;
});

// Screenshot staging (?shot=cover|dial|final|escaped&seed=N): drives the real
// state machine through reachable states so screenshots are honest renders.
function stageShot(shot, seed) {
  startRun(seed);
  const solveStage = (stage) => {
    if (stage === 0) { examine(chain.clues[0].carrier); examine(chain.hidingCarrier); }
    const lock = chain.locks[stage];
    if (lock.engine === 'item') selectedItemId = lock.itemId;
    attemptLock(lock.solution);
  };
  // Freeze the clock at a believable moment before staging the state.
  startedAt = Date.now() - (shot === 'escaped' ? 187000 : 96000);
  if (shot === 'cover') { solveStage(0); }
  else if (shot === 'dial') { examine(chain.clues[0].carrier); examine(chain.hidingCarrier); }
  else if (shot === 'final') { solveStage(0); solveStage(1); activeClueStage = 2; }
  else if (shot === 'escaped') { solveStage(0); solveStage(1); solveStage(2); }
  lastProgressAt = Date.now() - 20000;
  renderSide();
}

escapes = 0;
escapedCells = new Set();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = Number(params.get('seed'));
if (shot) stageShot(shot, Number.isFinite(seedParam) ? seedParam : 3);
else startRun(Number.isFinite(seedParam) && params.has('seed') ? seedParam : 3);

function frame(t) {
  const glintCarriers = [];
  if (!escaped && !foundClues[0]) glintCarriers.push(chain.clues[0].carrier);
  if (!escaped && !hiddenFound) glintCarriers.push(chain.hidingCarrier);
  drawRoom(ctx, { theme: chain.theme, chain, solved, escaped, hover, glintCarriers, examined, t });
  $('hud-time').textContent = formatTime(nowSeconds());
  updateHintButton();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
