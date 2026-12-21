// room.js — draws the one room in a single frame on canvas: back wall, side
// walls, floor, the triple-locked door, the final-rule plaque, and all 24
// clue-carrier props as clickable hotspots. The theme palette and pattern
// come from data.js; a glint marks what is hidden in plain sight.

export const ROOM_W = 760;
export const ROOM_H = 560;

// Clickable prop rectangles (canvas coordinates), one per clue carrier.
export const HOTSPOTS = {
  window: { x: 168, y: 84, w: 92, h: 128, label: 'Window' },
  painting: { x: 276, y: 84, w: 118, h: 88, label: 'Painting' },
  portrait: { x: 408, y: 84, w: 66, h: 96, label: 'Portrait' },
  clock: { x: 486, y: 78, w: 66, h: 66, label: 'Clock' },
  vent: { x: 560, y: 70, w: 52, h: 40, label: 'Vent' },
  map: { x: 276, y: 186, w: 118, h: 78, label: 'Map' },
  mirror: { x: 54, y: 120, w: 74, h: 118, label: 'Mirror' },
  shelf: { x: 168, y: 228, w: 92, h: 96, label: 'Bookshelf' },
  coat: { x: 408, y: 192, w: 56, h: 110, label: 'Coat' },
  safe: { x: 640, y: 210, w: 84, h: 84, label: 'Safe' },
  drawer: { x: 640, y: 306, w: 84, h: 78, label: 'Drawers' },
  desk: { x: 238, y: 356, w: 210, h: 66, label: 'Desk' },
  typewriter: { x: 262, y: 318, w: 74, h: 42, label: 'Typewriter' },
  teapot: { x: 352, y: 322, w: 44, h: 38, label: 'Teapot' },
  candle: { x: 408, y: 312, w: 30, h: 48, label: 'Candle' },
  radio: { x: 590, y: 336, w: 66, h: 44, label: 'Radio' },
  globe: { x: 150, y: 336, w: 62, h: 76, label: 'Globe' },
  aquarium: { x: 36, y: 424, w: 96, h: 72, label: 'Aquarium' },
  phonograph: { x: 44, y: 330, w: 84, h: 72, label: 'Phonograph' },
  plant: { x: 664, y: 404, w: 64, h: 96, label: 'Plant' },
  lamp: { x: 96, y: 248, w: 44, h: 120, label: 'Lamp' },
  rug: { x: 250, y: 448, w: 270, h: 74, label: 'Rug' },
  tiles: { x: 540, y: 448, w: 150, h: 74, label: 'Floor tiles' },
  floorboard: { x: 60, y: 470, w: 150, h: 52, label: 'Floorboards' },
};
export const DOOR = { x: 472, y: 150, w: 112, h: 252 };

export function hotspotAt(x, y) {
  if (x >= DOOR.x && x <= DOOR.x + DOOR.w && y >= DOOR.y && y <= DOOR.y + DOOR.h) return 'door';
  for (const [id, r] of Object.entries(HOTSPOTS)) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
  }
  return null;
}

function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function circle(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function poly(ctx, points, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fill();
}

function drawWallPattern(ctx, theme) {
  ctx.save();
  ctx.beginPath(); ctx.rect(150, 52, 460, 330); ctx.clip();
  ctx.globalAlpha = 0.16; ctx.strokeStyle = theme.accent; ctx.fillStyle = theme.accent; ctx.lineWidth = 2;
  if (theme.pattern === 'stripes') for (let x = 160; x < 620; x += 34) line(ctx, x, 52, x, 382, theme.accent, 5);
  else if (theme.pattern === 'dots' || theme.pattern === 'stars') {
    for (let x = 170; x < 610; x += 42) for (let y = 74; y < 380; y += 42) circle(ctx, x + ((y / 42) % 2) * 18, y, theme.pattern === 'stars' ? 2.4 : 3.4, theme.accent);
  } else if (theme.pattern === 'tiles' || theme.pattern === 'grid') {
    for (let x = 150; x <= 610; x += 46) line(ctx, x, 52, x, 382, theme.accent, 2);
    for (let y = 52; y <= 382; y += 46) line(ctx, 150, y, 610, y, theme.accent, 2);
  } else if (theme.pattern === 'waves') {
    for (let y = 84; y < 382; y += 38) { ctx.beginPath(); for (let x = 150; x <= 610; x += 8) ctx.lineTo(x, y + Math.sin(x / 26) * 7); ctx.stroke(); }
  } else if (theme.pattern === 'diamonds' || theme.pattern === 'hex') {
    for (let x = 176; x < 610; x += 52) for (let y = 82; y < 382; y += 52) {
      ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 16, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 16, y); ctx.closePath(); ctx.stroke();
    }
  } else if (theme.pattern === 'rings') {
    for (let x = 190; x < 610; x += 84) for (let y = 96; y < 382; y += 84) { ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke(); }
  } else if (theme.pattern === 'rails') {
    for (let y = 92; y < 382; y += 54) { line(ctx, 150, y, 610, y, theme.accent, 3); line(ctx, 150, y + 12, 610, y + 12, theme.accent, 3); }
  }
  ctx.restore();
}

function drawDoor(ctx, theme, chain, solved, escaped, t) {
  const { x, y, w, h } = DOOR;
  rect(ctx, x - 8, y - 10, w + 16, h + 10, theme.trim);
  if (escaped) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#fff3cf'); grad.addColorStop(1, '#e8b45c');
    rect(ctx, x, y, w, h, grad);
    poly(ctx, [[x + w, y + 8], [x + w + 34, y + 30], [x + w + 34, y + h], [x + w, y + h]], '#5a4630');
    ctx.fillStyle = '#4a3418'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('OUT', x + w / 2, y + 64);
    return;
  }
  rect(ctx, x, y, w, h, '#4c3626');
  for (let i = 1; i < 4; i++) line(ctx, x + (w / 4) * i, y, x + (w / 4) * i, y + h, '#38261a', 3);
  rect(ctx, x, y + 34, w, 10, '#38261a'); rect(ctx, x, y + h - 44, w, 10, '#38261a');
  circle(ctx, x + 16, y + h / 2, 7, theme.accent);
  // Three lock plates down the door, one per chained lock.
  chain.locks.forEach((lock, i) => {
    const ly = y + 48 + i * 72;
    const open = solved[i];
    rect(ctx, x + 34, ly, 62, 52, open ? '#2e5c3e' : '#22252c');
    ctx.strokeStyle = open ? '#7fd49a' : theme.accent; ctx.lineWidth = 2;
    ctx.strokeRect(x + 34, ly, 62, 52);
    ctx.fillStyle = open ? '#b8f0c8' : '#e8e2d2'; ctx.textAlign = 'center';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(open ? 'OPEN' : `LOCK ${i + 1}`, x + 65, ly + 22);
    ctx.font = '11px Georgia, serif'; ctx.fillStyle = '#c9c2ae';
    ctx.fillText(lock.typeName, x + 65, ly + 39);
    if (!open && i === solved.findIndex((s) => !s)) {
      ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t / 280);
      ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3; ctx.strokeRect(x + 31, ly - 3, 68, 58);
      ctx.globalAlpha = 1;
    }
  });
  // Plaque on the door: the final rule lives here from the first second
  // (full text in the side panel, where it can actually be read).
  rect(ctx, x + 8, y + 8, w - 16, 26, '#1d1a14');
  ctx.strokeStyle = theme.accent; ctx.lineWidth = 1.5; ctx.strokeRect(x + 8, y + 8, w - 16, 26);
  ctx.fillStyle = theme.accent; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('FINAL RULE', x + w / 2, y + 26);
}

function drawProps(ctx, theme, t) {
  const A = theme.accent;
  // Window with moon and rain
  rect(ctx, 168, 84, 92, 128, '#16202e'); rect(ctx, 168, 84, 92, 128, 'rgba(0,0,0,0)');
  ctx.strokeStyle = theme.trim; ctx.lineWidth = 6; ctx.strokeRect(168, 84, 92, 128);
  line(ctx, 214, 84, 214, 212, theme.trim, 4); line(ctx, 168, 148, 260, 148, theme.trim, 4);
  circle(ctx, 238, 108, 13, '#e8e4cc'); circle(ctx, 232, 104, 11, '#16202e');
  ctx.strokeStyle = 'rgba(170,200,230,0.5)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) { const rx = 176 + ((i * 37) % 76); const ry = 92 + ((i * 53 + Math.floor(t / 90)) % 108); line(ctx, rx, ry, rx - 3, ry + 11, 'rgba(170,200,230,0.5)', 1.5); }
  // Painting: a house under too many stars
  rect(ctx, 276, 84, 118, 88, '#1c2436'); ctx.strokeStyle = A; ctx.lineWidth = 5; ctx.strokeRect(276, 84, 118, 88);
  for (let i = 0; i < 22; i++) circle(ctx, 284 + ((i * 41) % 102), 92 + ((i * 29) % 52), 1.8, '#f2e8c8');
  poly(ctx, [[312, 150], [335, 128], [358, 150]], '#0f141f'); rect(ctx, 318, 150, 34, 18, '#0f141f'); rect(ctx, 330, 154, 8, 10, '#ffd97a');
  // Portrait whose eyes follow nothing
  rect(ctx, 408, 84, 66, 96, '#2a2118'); ctx.strokeStyle = A; ctx.lineWidth = 4; ctx.strokeRect(408, 84, 66, 96);
  circle(ctx, 441, 122, 20, '#c8a888'); poly(ctx, [[418, 180], [428, 148], [454, 148], [464, 180]], '#3a2e3e');
  circle(ctx, 434, 120, 2.6, '#14100c'); circle(ctx, 448, 120, 2.6, '#14100c');
  ctx.strokeStyle = '#6a4a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(441, 136, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Clock
  circle(ctx, 519, 111, 33, '#e8e0c8'); ctx.strokeStyle = theme.trim; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(519, 111, 33, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; line(ctx, 519 + Math.sin(a) * 26, 111 - Math.cos(a) * 26, 519 + Math.sin(a) * 30, 111 - Math.cos(a) * 30, '#4a4030', 2); }
  line(ctx, 519, 111, 519 + 14, 111 - 10, '#2a2418', 4); line(ctx, 519, 111, 519 - 6, 111 - 24, '#2a2418', 3);
  // Vent
  rect(ctx, 560, 70, 52, 40, '#23262c'); ctx.strokeStyle = '#4a4e58'; ctx.lineWidth = 2; ctx.strokeRect(560, 70, 52, 40);
  for (let i = 0; i < 4; i++) line(ctx, 566, 79 + i * 8, 606, 79 + i * 8, '#565c68', 3);
  // Map with contour rings
  rect(ctx, 276, 186, 118, 78, '#d8c9a3'); ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 3; ctx.strokeRect(276, 186, 118, 78);
  ctx.strokeStyle = '#9a7f52'; ctx.lineWidth = 1.6;
  [10, 19, 28].forEach((r) => { ctx.beginPath(); ctx.arc(322, 224, r, 0, Math.PI * 2); ctx.stroke(); });
  ctx.strokeStyle = '#7a4a3a'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(286, 252); ctx.quadraticCurveTo(340, 200, 384, 240); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#a03a2e'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('×', 386, 244);
  // Mirror
  poly(ctx, [[58, 124], [124, 112], [124, 232], [58, 242]], '#9fb8bc');
  poly(ctx, [[66, 150], [104, 128], [88, 196], [62, 210]], 'rgba(255,255,255,0.35)');
  ctx.strokeStyle = A; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(58, 124); ctx.lineTo(124, 112); ctx.lineTo(124, 232); ctx.lineTo(58, 242); ctx.closePath(); ctx.stroke();
  // Bookshelf
  rect(ctx, 168, 228, 92, 96, '#3c2c1e');
  const spineColors = ['#8a4a3e', '#4e6a5a', '#5a5a8a', '#a8843e', '#6a4a6e', '#3e6a7a', '#9a5a4a', '#54683e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 238 + shelf * 30;
    for (let i = 0; i < 8; i++) rect(ctx, 174 + i * 10.5, sy + ((i * 7 + shelf * 3) % 5), 8, 24 - ((i * 7 + shelf * 3) % 5), spineColors[(i + shelf * 3) % 8]);
    rect(ctx, 168, sy + 25, 92, 4, '#2c1e12');
  }
  // Coat on a hook
  circle(ctx, 436, 196, 4, A);
  poly(ctx, [[420, 204], [452, 204], [460, 302], [412, 302]], '#3e4a42');
  line(ctx, 436, 204, 436, 300, '#2c362f', 3);
  rect(ctx, 418, 262, 14, 16, '#33403a'); rect(ctx, 442, 262, 14, 16, '#33403a');
  // Safe and drawers (right wall)
  poly(ctx, [[640, 210], [724, 196], [724, 282], [640, 294]], '#2c3038');
  circle(ctx, 682, 244, 24, '#3c424e'); ctx.strokeStyle = A; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(682, 244, 24, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; circle(ctx, 682 + Math.sin(a) * 19, 244 - Math.cos(a) * 19, 1.8, '#c9c2ae'); }
  line(ctx, 682, 244, 682 + 12, 244 - 14, A, 4);
  poly(ctx, [[640, 306], [724, 294], [724, 372], [640, 384]], '#4a3826');
  for (let i = 0; i < 3; i++) { const dy = 312 + i * 24; line(ctx, 646, dy + 18, 718, dy + 8, '#33261a', 3); rect(ctx, 672, dy + 6, 22, 5, A); }
  // Desk with typewriter, teapot, candle, radio
  rect(ctx, 238, 368, 210, 12, '#4a3624'); rect(ctx, 248, 380, 12, 62, '#3a2a1c'); rect(ctx, 426, 380, 12, 62, '#3a2a1c');
  rect(ctx, 262, 338, 74, 30, '#26262e'); rect(ctx, 274, 318, 50, 26, '#e8e2d0');
  ctx.fillStyle = '#5a5348'; ctx.font = '8px monospace'; ctx.textAlign = 'left';
  ctx.fillText('the room re-keys', 278, 330); ctx.fillText('itself again…', 278, 340);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) circle(ctx, 270 + i * 7.4, 348 + r * 7, 2.4, '#c9c2ae');
  circle(ctx, 374, 344, 17, '#7a8a92'); poly(ctx, [[356, 338], [342, 330], [354, 350]], '#7a8a92');
  ctx.strokeStyle = '#5a6a72'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(392, 342, 10, -1.1, 1.1); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,235,240,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(348, 326); ctx.quadraticCurveTo(342, 314 + Math.sin(t / 400) * 3, 350, 304); ctx.stroke();
  rect(ctx, 416, 330, 12, 30, '#e8ddc2'); rect(ctx, 410, 358, 24, 5, A);
  const flick = Math.sin(t / 90) * 2;
  poly(ctx, [[422, 312 + flick], [428, 326], [416, 326]], '#ffb84e'); circle(ctx, 422, 322, 4, '#ffe9a8');
  rect(ctx, 590, 344, 66, 38, '#5a4030'); circle(ctx, 608, 363, 12, '#2c2018');
  ctx.strokeStyle = '#8a6a4e'; ctx.lineWidth = 2; [8, 5].forEach((r) => { ctx.beginPath(); ctx.arc(608, 363, r, 0, Math.PI * 2); ctx.stroke(); });
  rect(ctx, 628, 354, 22, 8, '#e8c97a'); circle(ctx, 634, 372, 4, A); circle(ctx, 648, 372, 4, A);
  line(ctx, 650, 344, 678, 306, '#9aa0a8', 2);
  rect(ctx, 586, 382, 74, 8, '#3a2c1c');
  // Globe, aquarium, phonograph, plant, lamp
  circle(ctx, 181, 366, 27, '#4e7a8a'); ctx.strokeStyle = '#7fae9a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(181, 366, 27, 11, 0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(181, 366, 11, 27, 0.4, 0, Math.PI * 2); ctx.stroke();
  poly(ctx, [[168, 404], [194, 404], [186, 390], [176, 390]], '#3a2c1c');
  rect(ctx, 36, 424, 96, 62, 'rgba(90,160,170,0.4)'); ctx.strokeStyle = '#3a4a4e'; ctx.lineWidth = 4; ctx.strokeRect(36, 424, 96, 62);
  rect(ctx, 36, 486, 96, 10, '#3a2c1c');
  for (let i = 0; i < 12; i++) circle(ctx, 46 + ((i * 29) % 76), 478 - ((i * 37 + Math.floor(t / 160)) % 44), 2.2, 'rgba(220,245,250,0.8)');
  poly(ctx, [[64, 460], [82, 452], [82, 468]], '#e08a4e'); circle(ctx, 60, 460, 5, '#e08a4e');
  rect(ctx, 52, 372, 68, 30, '#4a3424'); circle(ctx, 80, 372, 20, '#1c1c22'); circle(ctx, 80, 372, 6, A);
  poly(ctx, [[96, 356], [128, 322], [134, 362]], '#c8a24e');
  poly(ctx, [[682, 500], [716, 500], [708, 452], [690, 452]], '#7a4a34');
  ctx.strokeStyle = '#4e7a4a'; ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42; ctx.beginPath(); ctx.moveTo(699, 456); ctx.quadraticCurveTo(699 + Math.cos(a) * 26, 456 + Math.sin(a) * 34, 699 + Math.cos(a) * 42, 456 + Math.sin(a) * 52 + 12); ctx.stroke(); }
  line(ctx, 118, 368, 118, 276, '#2c2c30', 5); poly(ctx, [[96, 276], [140, 276], [130, 248], [106, 248]], '#e8c97a');
  circle(ctx, 118, 368, 14, '#2c2c30');
  // Rug, tiles, floorboards
  poly(ctx, [[268, 452], [502, 452], [524, 522], [246, 522]], '#5e2f38');
  poly(ctx, [[292, 464], [478, 464], [492, 512], [278, 512]], '#6e3a44');
  ctx.strokeStyle = A; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(385, 470); ctx.lineTo(430, 488); ctx.lineTo(385, 506); ctx.lineTo(340, 488); ctx.closePath(); ctx.stroke();
  for (let i = 0; i < 9; i++) line(ctx, 258 + i * 30, 522, 256 + i * 30, 534, '#c9b8a0', 2);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const tx = 546 + c * 36; const ty = 452 + r * 24;
    poly(ctx, [[tx, ty], [tx + 34, ty], [tx + 30, ty + 22], [tx - 4, ty + 22]], (r + c) % 2 ? '#3e4a4c' : '#546264');
  }
  ctx.strokeStyle = 'rgba(20,26,28,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(600, 456); ctx.lineTo(612, 470); ctx.lineTo(604, 484); ctx.stroke();
  for (let i = 0; i < 4; i++) { const fy = 476 + i * 13; poly(ctx, [[64, fy], [206, fy - 6], [210, fy + 6], [68, fy + 12]], i % 2 ? '#4e3a28' : '#5a4430'); }
  [84, 128, 176].forEach((nx) => { circle(ctx, nx, 482, 2, '#c9c2ae'); circle(ctx, nx + 8, 508, 2, '#c9c2ae'); });
}

export function drawRoom(ctx, view) {
  const { theme, chain, solved, escaped, hover, glintCarriers, examined, t } = view;
  // Walls and floor in one-point perspective.
  rect(ctx, 0, 0, ROOM_W, ROOM_H, theme.wall2);
  poly(ctx, [[0, 0], [150, 52], [150, 382], [0, 470]], theme.wall2);
  poly(ctx, [[760, 0], [610, 52], [610, 382], [760, 470]], theme.wall2);
  rect(ctx, 150, 52, 460, 330, theme.wall);
  drawWallPattern(ctx, theme);
  poly(ctx, [[0, 470], [150, 382], [610, 382], [760, 470], [760, 560], [0, 560]], theme.floor);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) line(ctx, 150 + i * 57.5, 382, i * 95, 560, 'rgba(0,0,0,0.3)', 2);
  [404, 436, 478, 528].forEach((y) => line(ctx, 0, y + (y - 382) * 0.24, 760, y + (y - 382) * 0.24, 'rgba(0,0,0,0.22)', 2));
  rect(ctx, 150, 374, 460, 8, theme.trim);
  // Lamp glow and candle warmth over everything.
  const glow = ctx.createRadialGradient(118, 280, 10, 118, 280, 330);
  glow.addColorStop(0, 'rgba(255,205,110,0.30)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  rect(ctx, 0, 0, ROOM_W, ROOM_H, glow);
  const glow2 = ctx.createRadialGradient(422, 322, 4, 422, 322, 190);
  glow2.addColorStop(0, 'rgba(255,170,80,0.22)'); glow2.addColorStop(1, 'rgba(255,170,80,0)');
  rect(ctx, 0, 0, ROOM_W, ROOM_H, glow2);

  drawProps(ctx, theme, t);
  drawDoor(ctx, theme, chain, solved, escaped, t);

  // Glints: what is hidden in plain sight catches the eye second.
  for (const carrier of glintCarriers) {
    const r = HOTSPOTS[carrier];
    if (!r) continue;
    const gx = r.x + r.w - 8; const gy = r.y + 8;
    const pulse = 0.5 + 0.5 * Math.sin(t / 240);
    ctx.save(); ctx.globalAlpha = 0.45 + 0.55 * pulse; ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(gx, gy - 9); ctx.lineTo(gx + 2.6, gy - 2.6); ctx.lineTo(gx + 9, gy); ctx.lineTo(gx + 2.6, gy + 2.6);
    ctx.lineTo(gx, gy + 9); ctx.lineTo(gx - 2.6, gy + 2.6); ctx.lineTo(gx - 9, gy); ctx.lineTo(gx - 2.6, gy - 2.6);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // Examined ticks.
  ctx.fillStyle = '#9fd8ae'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  for (const carrier of examined) {
    const r = HOTSPOTS[carrier];
    if (r) ctx.fillText('✓', r.x + 3, r.y + 15);
  }
  // Hover label.
  if (hover && HOTSPOTS[hover]) {
    const r = HOTSPOTS[hover];
    ctx.strokeStyle = 'rgba(255,233,168,0.85)'; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(r.label).width + 16;
    rect(ctx, r.x, Math.max(4, r.y - 24), w, 20, 'rgba(16,14,10,0.88)');
    ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'left'; ctx.fillText(r.label, r.x + 8, Math.max(18, r.y - 10));
  }
  if (hover === 'door') {
    ctx.strokeStyle = 'rgba(255,233,168,0.85)'; ctx.lineWidth = 2; ctx.strokeRect(DOOR.x, DOOR.y, DOOR.w, DOOR.h);
  }
  // Vignette for unease.
  const vig = ctx.createRadialGradient(380, 280, 240, 380, 280, 560);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  rect(ctx, 0, 0, ROOM_W, ROOM_H, vig);
  // Room name plate.
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = 'rgba(14,12,9,0.82)'; ctx.fillRect(14, 12, ctx.measureText(theme.name.toUpperCase()).width + 26, 34);
  ctx.fillStyle = theme.accent; ctx.textAlign = 'left';
  ctx.fillText(theme.name.toUpperCase(), 26, 35);
}
