// input.js — the six lock faces the player actually touches: brass keypad,
// rotating dial wheels, word wheels, symbol ring, bell/lamp sequence, and
// the item socket. Each returns a press(key) handler so keyboard and mouse
// drive the same entry state; onSubmit(answer) fires the attempt.

import { SYMBOLS, SEQUENCE_COLORS } from './data.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

export function renderLockPanel(container, lock, hooks) {
  container.innerHTML = '';
  const { onSubmit, onTick, getSelectedItem } = hooks;
  const title = el('div', 'lock-title', `${lock.isFinal ? 'FINAL LOCK' : `LOCK ${lock.stage + 1}`} — ${lock.typeName}`);
  container.append(title);

  if (lock.engine === 'keypad') {
    let entry = '';
    const display = el('div', 'code-display', '· · · ·');
    const grid = el('div', 'keypad-grid');
    const show = () => { display.textContent = [0, 1, 2, 3].map((i) => entry[i] ?? '·').join(' '); };
    const press = (key) => {
      if (/^[0-9]$/.test(key) && entry.length < 4) { entry += key; onTick(); }
      else if (key === 'Backspace') entry = entry.slice(0, -1);
      else if (key === 'Enter' && entry.length === 4) { onSubmit(entry); entry = ''; }
      show();
    };
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'DEL', '0', 'ENTER'].forEach((label) => {
      const btn = el('button', label.length > 1 ? 'key-btn key-word' : 'key-btn', label);
      btn.addEventListener('click', () => press(label === 'DEL' ? 'Backspace' : label === 'ENTER' ? 'Enter' : label));
      grid.append(btn);
    });
    container.append(display, grid, el('div', 'lock-help', 'Type the 4-digit code from the clue. Enter tries it.'));
    return { press };
  }

  if (lock.engine === 'dial' || lock.engine === 'word') {
    const isWord = lock.engine === 'word';
    const alphabet = isWord ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '0123456789';
    const wheels = [0, 0, 0, 0];
    const row = el('div', 'wheel-row');
    const faces = [];
    wheels.forEach((_, i) => {
      const col = el('div', 'wheel-col');
      const up = el('button', 'wheel-btn', '▲');
      const face = el('div', 'wheel-face', alphabet[0]);
      const down = el('button', 'wheel-btn', '▼');
      const turn = (dir) => {
        wheels[i] = (wheels[i] + dir + alphabet.length) % alphabet.length;
        face.textContent = alphabet[wheels[i]];
        face.classList.remove('turn'); void face.offsetWidth; face.classList.add('turn');
        onTick();
      };
      up.addEventListener('click', () => turn(1));
      down.addEventListener('click', () => turn(-1));
      face.addEventListener('click', () => turn(1));
      faces.push(face);
      col.append(up, face, down);
      row.append(col);
    });
    const tryBtn = el('button', 'try-btn', isWord ? 'Try the word' : 'Turn the dial');
    const submit = () => onSubmit(wheels.map((w) => alphabet[w]).join(''));
    tryBtn.addEventListener('click', submit);
    container.append(row, tryBtn, el('div', 'lock-help', isWord
      ? 'Click a wheel (or type letters) to spell what the clue spells.'
      : 'Click ▲▼ to rotate each dial wheel to the clue digits.'));
    let cursor = 0;
    return {
      press(key) {
        if (key === 'Enter') submit();
        else if (isWord && /^[a-zA-Z]$/.test(key)) {
          wheels[cursor] = alphabet.indexOf(key.toUpperCase());
          faces[cursor].textContent = key.toUpperCase();
          cursor = Math.min(3, cursor + 1); onTick();
        } else if (!isWord && /^[0-9]$/.test(key)) {
          wheels[cursor] = Number(key);
          faces[cursor].textContent = key;
          cursor = Math.min(3, cursor + 1); onTick();
        } else if (key === 'Backspace') cursor = Math.max(0, cursor - 1);
      },
    };
  }

  if (lock.engine === 'symbols' || lock.engine === 'sequence') {
    const isSymbols = lock.engine === 'symbols';
    let entry = '';
    const display = el('div', 'code-display symbols-display');
    const show = () => {
      display.innerHTML = '';
      [0, 1, 2, 3].forEach((i) => {
        const slot = el('span', 'symbol-slot', entry[i] == null ? '·' : isSymbols ? SYMBOLS[Number(entry[i])] : '●');
        if (!isSymbols && entry[i] != null) slot.style.color = SEQUENCE_COLORS[Number(entry[i])].hex;
        display.append(slot);
      });
    };
    const grid = el('div', isSymbols ? 'symbol-grid' : 'sequence-grid');
    const choices = isSymbols ? SYMBOLS : SEQUENCE_COLORS;
    choices.forEach((choice, idx) => {
      const btn = el('button', 'key-btn symbol-btn', isSymbols ? choice : '●');
      if (!isSymbols) { btn.style.color = choice.hex; btn.title = choice.name; }
      btn.addEventListener('click', () => press(String(idx)));
      grid.append(btn);
    });
    const press = (key) => {
      if (/^[0-9]$/.test(key) && Number(key) < choices.length && entry.length < 4) { entry += key; onTick(); }
      else if (key === 'Backspace') entry = entry.slice(0, -1);
      else if (key === 'Enter' && entry.length === 4) { onSubmit(entry); entry = ''; }
      show();
      if (entry.length === 4) { const done = entry; entry = ''; setTimeout(() => { onSubmit(done); show(); }, 180); }
    };
    const clear = el('button', 'try-btn small', 'Clear');
    clear.addEventListener('click', () => press('Backspace'));
    container.append(display, grid, clear, el('div', 'lock-help', isSymbols
      ? 'Press the four symbols in the order the clue gives.'
      : 'Ring the four bells in the colour order the clue gives.'));
    show();
    return { press };
  }

  // Item socket: select an inventory item, then feed it to the lock.
  const socket = el('div', 'item-socket', lock.icon);
  const status = el('div', 'lock-help', 'Select an item from your inventory, then use it here.');
  const useBtn = el('button', 'try-btn', 'Use selected item');
  const submit = () => {
    const item = getSelectedItem();
    if (!item) { status.textContent = 'Nothing selected — click an inventory item first.'; return; }
    onSubmit(item.id);
  };
  useBtn.addEventListener('click', submit);
  container.append(socket, useBtn, status);
  return { press(key) { if (key === 'Enter') submit(); } };
}

// Render a clue's visible tokens the way the room shows them (stars to count,
// bars to measure, clock faces, morse bursts…) for the notebook viewer.
export function renderClueTokens(container, clue) {
  container.innerHTML = '';
  const wrap = el('div', 'clue-tokens');
  if (clue.encoding === 'mirror') {
    wrap.append(el('div', 'mirror-text', clue.tokens[0].text));
  } else {
    clue.tokens.forEach((token) => {
      const chip = el('span', 'clue-chip');
      if (clue.encoding === 'count') chip.textContent = token.n === 0 ? '○ none' : '✦'.repeat(token.n);
      else if (clue.encoding === 'bars') {
        const bar = el('span', 'clue-bar');
        bar.style.height = `${8 + token.n * 3}px`;
        chip.append(bar);
      } else if (clue.encoding === 'clock') chip.textContent = `${token.hour}:${String(token.minute).padStart(2, '0')}`;
      else if (clue.encoding === 'position') chip.textContent = `row ${token.row} · col ${token.col}`;
      else if (clue.encoding === 'morse') chip.textContent = token.code.replaceAll('.', '·').replaceAll('-', '−');
      else if (clue.encoding === 'note') chip.textContent = `♪ ${token.note}`;
      else chip.textContent = token.ch;
      wrap.append(chip);
    });
  }
  container.append(wrap, el('div', 'clue-legend', clue.legend));
}
