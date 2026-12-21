// data.js — every countable thing in THE ROOM RE-KEYS ITSELF lives here as a
// plain array, so the scale in the title is counted from these structures,
// never claimed: 16 room themes x 8 chain templates = 128 seeded lock-chains,
// 24 clue types, 12 lock types. test/playtest.mjs imports this same file.

export const TITLE = 'THE ROOM RE-KEYS ITSELF';
export const TAGLINE = '128 seeded lock-chains — the same room re-keys its whole lock-and-clue chain from a seed every run, so no walkthrough survives twice.';

// 16 room themes: name, uneasy palette, wallpaper pattern, one-line mood.
export const ROOM_THEMES = [
  { id: 'flooded-archive', name: 'Flooded Archive', wall: '#2e3d3a', wall2: '#22302d', floor: '#4a3a28', accent: '#d8b25c', trim: '#141c1a', pattern: 'stripes', mood: 'Paper swells. Ink runs uphill.' },
  { id: 'moth-greenhouse', name: 'Moth Greenhouse', wall: '#33402c', wall2: '#26331f', floor: '#3d3122', accent: '#cfe08a', trim: '#18210f', pattern: 'dots', mood: 'Something keeps landing on the glass, from inside.' },
  { id: 'night-tram', name: 'Night Tram Depot', wall: '#2b3348', wall2: '#1f2638', floor: '#33302e', accent: '#e0a458', trim: '#12161f', pattern: 'rails', mood: 'The last tram left. Its bell did not.' },
  { id: 'bone-observatory', name: 'Bone Observatory', wall: '#3a3350', wall2: '#2a2440', floor: '#40342a', accent: '#b8c7e8', trim: '#171226', pattern: 'stars', mood: 'The telescope points at the ceiling. It insists.' },
  { id: 'rusted-bathhouse', name: 'Rusted Bathhouse', wall: '#40342e', wall2: '#31261f', floor: '#2e3a3a', accent: '#7fc4bd', trim: '#1c130e', pattern: 'tiles', mood: 'Every tap drips in a different key.' },
  { id: 'velvet-projection', name: 'Velvet Projection Room', wall: '#42262e', wall2: '#301a21', floor: '#33241c', accent: '#e8c97a', trim: '#1d0f14', pattern: 'diamonds', mood: 'The film is blank. The audience is not.' },
  { id: 'salt-cellar', name: 'Salt Cellar', wall: '#3d3a30', wall2: '#2d2a22', floor: '#4c4234', accent: '#efe6cf', trim: '#1a1812', pattern: 'grid', mood: 'Salt in every corner, as if something were kept out.' },
  { id: 'clock-repair', name: 'Clock Repair Shop', wall: '#38302a', wall2: '#2a231d', floor: '#463527', accent: '#d9a441', trim: '#171208', pattern: 'rings', mood: 'Forty clocks. None agree. One is right twice.' },
  { id: 'paper-theatre', name: 'Paper Theatre', wall: '#463a4a', wall2: '#342a38', floor: '#3a2e26', accent: '#f0b8c8', trim: '#1e1622', pattern: 'stripes', mood: 'The sets are paper. The draught is real.' },
  { id: 'drowned-radio', name: 'Drowned Radio Station', wall: '#26383e', wall2: '#1a2a30', floor: '#33302a', accent: '#8fd0d8', trim: '#0e1a1e', pattern: 'waves', mood: 'Static, then your name, then static.' },
  { id: 'amber-apiary', name: 'Amber Apiary', wall: '#45351e', wall2: '#332612', floor: '#3d2f1e', accent: '#f2b33d', trim: '#1f1506', pattern: 'hex', mood: 'The hum stops whenever you look at it.' },
  { id: 'frozen-pantry', name: 'Frozen Pantry', wall: '#2f3e46', wall2: '#22303a', floor: '#39424a', accent: '#cfe8f2', trim: '#121e26', pattern: 'grid', mood: 'Frost writes on the inside of the jars.' },
  { id: 'ink-well', name: 'Ink Well Office', wall: '#2c2c38', wall2: '#1f1f2a', floor: '#38302a', accent: '#9aa8e8', trim: '#101018', pattern: 'dots', mood: 'Every signature here is yours, dated tomorrow.' },
  { id: 'root-cellar-bar', name: 'Root Cellar Bar', wall: '#3a2e22', wall2: '#2b2116', floor: '#2e2620', accent: '#a8c686', trim: '#160f08', pattern: 'diamonds', mood: 'One stool is always warm.' },
  { id: 'glass-menagerie', name: 'Glass Menagerie', wall: '#2e4040', wall2: '#213030', floor: '#3c3630', accent: '#a8e0d0', trim: '#101c1c', pattern: 'tiles', mood: 'Glass animals, all facing the door.' },
  { id: 'last-lighthouse', name: 'Last Lighthouse Room', wall: '#333c4c', wall2: '#242c3a', floor: '#40382c', accent: '#f2d38a', trim: '#141a24', pattern: 'waves', mood: 'The lamp turns. The sea is a wall now.' },
];

// 24 clue types: a carrier prop in the room (hidden in plain sight) plus an
// encoding the player must read. Encodings are implemented in generator.js.
export const CLUE_TYPES = [
  { id: 'painting-stars', name: 'Stars in the painting', carrier: 'painting', encoding: 'count' },
  { id: 'clock-hands', name: 'Clock hands', carrier: 'clock', encoding: 'clock' },
  { id: 'book-spines', name: 'Book spine heights', carrier: 'shelf', encoding: 'bars' },
  { id: 'rug-fringe', name: 'Rug fringe knots', carrier: 'rug', encoding: 'count' },
  { id: 'mirror-fog', name: 'Writing in mirror fog', carrier: 'mirror', encoding: 'mirror' },
  { id: 'radio-morse', name: 'Radio morse bursts', carrier: 'radio', encoding: 'morse' },
  { id: 'window-rain', name: 'Rain tracks on glass', carrier: 'window', encoding: 'bars' },
  { id: 'tile-cracks', name: 'Cracked floor tiles', carrier: 'tiles', encoding: 'position' },
  { id: 'lamp-blinks', name: 'Lamp blink pattern', carrier: 'lamp', encoding: 'morse' },
  { id: 'desk-scratches', name: 'Scratches on the desk', carrier: 'desk', encoding: 'count' },
  { id: 'vent-whistle', name: 'Vent whistle notes', carrier: 'vent', encoding: 'note' },
  { id: 'portrait-eyes', name: 'Portrait eye directions', carrier: 'portrait', encoding: 'position' },
  { id: 'globe-pins', name: 'Pins in the globe', carrier: 'globe', encoding: 'position' },
  { id: 'teapot-steam', name: 'Teapot steam curls', carrier: 'teapot', encoding: 'count' },
  { id: 'coat-pockets', name: 'Coat pocket contents', carrier: 'coat', encoding: 'plain' },
  { id: 'candle-drips', name: 'Candle wax drips', carrier: 'candle', encoding: 'bars' },
  { id: 'aquarium-bubbles', name: 'Aquarium bubble columns', carrier: 'aquarium', encoding: 'bars' },
  { id: 'typewriter-ribbon', name: 'Typewriter ribbon', carrier: 'typewriter', encoding: 'mirror' },
  { id: 'map-contours', name: 'Map contour rings', carrier: 'map', encoding: 'count' },
  { id: 'phonograph-grooves', name: 'Phonograph grooves', carrier: 'phonograph', encoding: 'note' },
  { id: 'plant-leaves', name: 'Plant leaf counts', carrier: 'plant', encoding: 'count' },
  { id: 'drawer-labels', name: 'Drawer label letters', carrier: 'drawer', encoding: 'plain' },
  { id: 'safe-scratches', name: 'Scratches round the safe dial', carrier: 'safe', encoding: 'clock' },
  { id: 'floorboard-nails', name: 'Floorboard nail rows', carrier: 'floorboard', encoding: 'position' },
];

// 12 lock types: two named mechanisms per interaction engine (6 engines).
export const LOCK_TYPES = [
  { id: 'brass-keypad', name: 'Brass Keypad', engine: 'keypad', icon: '1234' },
  { id: 'bone-keypad', name: 'Bone Keypad', engine: 'keypad', icon: '1234' },
  { id: 'safe-dial', name: 'Safe Dial', engine: 'dial', icon: '◎' },
  { id: 'tide-dial', name: 'Tide Dial', engine: 'dial', icon: '◎' },
  { id: 'word-wheels', name: 'Word Wheels', engine: 'word', icon: 'ABCD' },
  { id: 'name-plate', name: 'Name Plate', engine: 'word', icon: 'ABCD' },
  { id: 'symbol-ring', name: 'Symbol Ring', engine: 'symbols', icon: '◆▲●■' },
  { id: 'star-ring', name: 'Star Ring', engine: 'symbols', icon: '◆▲●■' },
  { id: 'keyhole', name: 'Hungry Keyhole', engine: 'item', icon: '⚿' },
  { id: 'crank-socket', name: 'Crank Socket', engine: 'item', icon: '⚙' },
  { id: 'bell-sequence', name: 'Bell Sequence', engine: 'sequence', icon: '♪♪♪' },
  { id: 'lamp-sequence', name: 'Lamp Sequence', engine: 'sequence', icon: '●●●' },
];

// 8 chain templates: the order of the 3 chained locks, and the final-lock
// rule that combines clue 1 with clue 3 (understanding, not brute force).
export const CHAIN_TEMPLATES = [
  { id: 'dial-keypad-symbols', name: 'Dial, Keypad, Symbols', engines: ['dial', 'keypad', 'symbols'], rule: 'reverse-add' },
  { id: 'keypad-dial-word', name: 'Keypad, Dial, Word', engines: ['keypad', 'dial', 'word'], rule: 'shift-letters' },
  { id: 'symbols-item-keypad', name: 'Symbols, Item, Keypad', engines: ['symbols', 'item', 'keypad'], rule: 'complement-add' },
  { id: 'item-sequence-dial', name: 'Item, Sequence, Dial', engines: ['item', 'sequence', 'dial'], rule: 'swap-add' },
  { id: 'word-symbols-keypad', name: 'Word, Symbols, Keypad', engines: ['word', 'symbols', 'keypad'], rule: 'reverse-add' },
  { id: 'sequence-dial-word', name: 'Sequence, Dial, Word', engines: ['sequence', 'dial', 'word'], rule: 'shift-letters' },
  { id: 'keypad-item-dial', name: 'Keypad, Item, Dial', engines: ['keypad', 'item', 'dial'], rule: 'complement-add' },
  { id: 'dial-sequence-symbols', name: 'Dial, Sequence, Symbols', engines: ['dial', 'sequence', 'symbols'], rule: 'swap-add' },
];

// Final-lock rules, written on the plaque over the door from the first second.
export const FINAL_RULES = {
  'reverse-add': 'Read the FIRST code backwards, then add the LAST clue to it, digit by digit (wrap past 9).',
  'complement-add': 'Turn the FIRST code into its nines-complement (9 minus each digit), then add the LAST clue digit by digit (wrap past 9).',
  'swap-add': 'Swap the two halves of the FIRST code, then add the LAST clue digit by digit (wrap past 9).',
  'shift-letters': 'Shift each letter of the FIRST word forward by the matching digit of the LAST clue (wrap past Z).',
};

// Inventory items the room can hide or a lock can cough up.
export const ITEMS = [
  { id: 'brass-key', name: 'Brass key', icon: '⚿' },
  { id: 'iron-crank', name: 'Iron crank', icon: '⚙' },
  { id: 'glass-fuse', name: 'Glass fuse', icon: '▭' },
  { id: 'magnet', name: 'Horseshoe magnet', icon: '∩' },
  { id: 'uv-torch', name: 'Violet torch', icon: '✦' },
  { id: 'winding-key', name: 'Winding key', icon: '♾' },
  { id: 'bone-token', name: 'Bone token', icon: '○' },
  { id: 'copper-coin', name: 'Copper coin', icon: '◎' },
  { id: 'silver-hook', name: 'Silver hook', icon: '⌒' },
  { id: 'lead-weight', name: 'Lead weight', icon: '▼' },
  { id: 'oil-can', name: 'Oil can', icon: '▽' },
  { id: 'tin-whistle', name: 'Tin whistle', icon: '♪' },
];

// Words the word locks can demand (the clue spells one out, encoded).
export const WORDS = [
  'MOTH', 'TIDE', 'BONE', 'RUST', 'WOLF', 'SALT', 'ECHO', 'DUSK',
  'FERN', 'GALE', 'HUSH', 'IRON', 'JADE', 'KEEL', 'LAMP', 'MIST',
  'NINE', 'ONYX', 'PALE', 'QUAY', 'ROOT', 'SEAL', 'TOMB', 'VOID',
  'VEIL', 'WICK', 'YARN', 'ZERO', 'ASHY', 'BRIM', 'COLD', 'DUNE',
];

// Symbol and sequence alphabets (codes are digit strings indexing these).
export const SYMBOLS = ['◆', '▲', '●', '■', '★', '☾'];
export const SEQUENCE_COLORS = [
  { name: 'red', hex: '#d8544e' }, { name: 'amber', hex: '#e0a458' },
  { name: 'teal', hex: '#4eb8a8' }, { name: 'violet', hex: '#9a7fd4' },
];
