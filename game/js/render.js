// NOON SHADOWS — the one room, drawn every frame on canvas: cream paper,
// terracotta and brass, a great sun dial, shadows that move with the hour
// and write the lock codes on the tiles, a door with three labelled locks,
// and the inventory of found tools along the bottom.

import { NINE_TOOLS, SYMBOLS, TWELVE_CHAINED_CLUES, THREE_MODES } from './data.js';
import { shadowAngleForHour, shadowLengthForHour, scoreFor } from './logic.js';

export const W = 1280;
export const H = 800;

const CREAM = '#f6ecd7';
const PAPER = '#fdf6e3';
const INK = '#33241a';
const TERRA = '#b3402a';
const BRASS = '#a97b24';
const BRASS_L = '#d9a441';
const LEAF = '#4d7c3a';
const LEAF_D = '#33582a';
const SHADOW = 'rgba(62,38,52,0.42)';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, s, x, y, size, color = INK, align = 'left', weight = '400', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,50,25,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len, 0);
  ctx.stroke();
  ctx.restore();
}

function plant(ctx, x, y, scale, tones = [LEAF, LEAF_D, '#6a9a4a']) {
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.34;
    leaf(ctx, x, y, (54 + (i % 4) * 16) * scale, a, tones[i % tones.length]);
  }
}

function pot(ctx, x, y, w, h, color = TERRA) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 8, y + h);
  ctx.lineTo(x + 8, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x, y, w, 7);
}

export function drawMasthead(ctx, state, ui) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, 72);
  ctx.fillStyle = TERRA;
  ctx.fillRect(0, 70, W, 3);
  text(ctx, 'NOON SHADOWS', 26, 30, 42, INK, 'left', '700');
  text(ctx, 'THE GLASSHOUSE GAZETTE · one room · three locks · twelve clues', 28, 58, 14, '#7a5a3a', 'left', '700');
  text(ctx, `${state.hour}:00`, 1010, 28, 38, TERRA, 'center', '700');
  text(ctx, state.hour === 12 ? 'NOON' : 'HOUR OF LIGHT', 1010, 56, 13, '#7a5a3a', 'center', '700');
  text(ctx, `CLUES ${state.clues.length}/12`, 1140, 28, 24, INK, 'center', '700');
  text(ctx, THREE_MODES.find((m) => m.id === state.mode)?.name.toUpperCase() ?? '', 1140, 56, 13, '#7a5a3a', 'center', '700');
  if (ui.timedLeft != null) {
    const m = Math.floor(ui.timedLeft / 60);
    const s = String(Math.floor(ui.timedLeft % 60)).padStart(2, '0');
    text(ctx, `${m}:${s}`, 880, 30, 30, TERRA, 'center', '700');
    text(ctx, 'TO NOON', 880, 56, 12, '#7a5a3a', 'center', '700');
  }
}

export function drawBanner(ctx, state) {
  ctx.fillStyle = TERRA;
  ctx.fillRect(0, 73, W, 34);
  text(ctx, `☀  ${state.banner}`, W / 2, 90, 21, '#fff3d6', 'center', '700');
}

function drawGlasshouse(ctx, state) {
  const grad = ctx.createLinearGradient(0, 107, 0, 648);
  grad.addColorStop(0, '#f9e8bd');
  grad.addColorStop(0.55, '#f3ddae');
  grad.addColorStop(1, '#e8c98f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 107, W, 541);
  // arched glass panes
  ctx.strokeStyle = 'rgba(122,90,58,0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const x = 280 + i * 105;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 210);
    ctx.quadraticCurveTo(x + 52, 118, x + 105, 210);
    ctx.lineTo(x + 105, 470);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(280, 300); ctx.lineTo(1015, 300);
  ctx.moveTo(280, 400); ctx.lineTo(1015, 400);
  ctx.stroke();
  // sun glow moving with the hour
  const sunX = 420 + (state.hour - 9) * 170;
  const glow = ctx.createRadialGradient(sunX, 150, 10, sunX, 150, 260);
  glow.addColorStop(0, 'rgba(255,214,110,0.85)');
  glow.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 107, W, 420);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(sunX, 150, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.stroke();
  // floor tiles in perspective
  ctx.fillStyle = '#e6d3ac';
  ctx.fillRect(0, 470, W, 178);
  ctx.strokeStyle = 'rgba(122,90,58,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 112 - 40, 648);
    ctx.lineTo(340 + i * 52, 470);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const y = 470 + i * i * 7 + i * 18;
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(W, y);
    ctx.stroke();
  }
}

function shadowPoly(ctx, x, y, w, state, tall = 120) {
  const ang = shadowAngleForHour(state.hour) * Math.PI / 180;
  const len = tall * shadowLengthForHour(state.hour) * 2.4;
  const dx = Math.sin(ang) * len + len * 0.55;
  const dy = Math.cos(ang) * len * 0.42;
  ctx.fillStyle = SHADOW;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w + dx, y + dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.closePath();
  ctx.fill();
}

function drawShadows(ctx, state) {
  shadowPoly(ctx, 338, 404, 66, state, 90);   // watering can
  shadowPoly(ctx, 628, 510, 74, state, 150);  // ladder
  shadowPoly(ctx, 706, 396, 84, state, 110);  // globe
  shadowPoly(ctx, 96, 572, 110, state, 130);  // monstera
  shadowPoly(ctx, 286, 522, 250, state, 80);  // table
  shadowPoly(ctx, 1010, 584, 218, state, 90); // door
  // the digit the shadows write on the tiles
  let digit = null;
  let label = '';
  if (state.hour === 10 && state.flags.flowerBloomed) {
    digit = state.code[0]; label = `shadow reads ${digit}`;
  } else if (state.hour === 11 && state.flags.dialOiled) {
    digit = `${state.code[1]}·${state.code[2]}`; label = `shadows read ${digit}`;
  } else if (state.hour === 12 && state.flags.dialOiled) {
    digit = state.code[3]; label = `shadow reads ${digit}`;
  }
  if (digit != null) {
    ctx.save();
    ctx.translate(600, 578);
    ctx.transform(1, 0, -0.42, 0.62, 0, 0);
    ctx.fillStyle = 'rgba(51,36,26,0.78)';
    ctx.font = '700 150px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(digit), 0, 0);
    ctx.restore();
    rr(ctx, 478, 618, 244, 30, 6);
    ctx.fillStyle = INK;
    ctx.fill();
    text(ctx, label.toUpperCase(), 600, 633, 17, '#ffe9b0', 'center', '700');
  }
}

function drawSunDial(ctx, state) {
  const cx = 157, cy = 255, r = 104;
  ctx.fillStyle = 'rgba(62,38,52,0.30)';
  ctx.beginPath(); ctx.arc(cx + 14, cy + 16, r, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(cx - 30, cy - 36, 12, cx, cy, r);
  g.addColorStop(0, '#f2cd7e');
  g.addColorStop(1, '#b9832e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a5514';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(122,85,20,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r - 18, 0, Math.PI * 2); ctx.stroke();
  const marks = [[9, -2.25], [10, -1.45], [11, -0.65], [12, 0.15]];
  for (const [hour, a] of marks) {
    const x = cx + Math.cos(a) * (r - 34);
    const y = cy + Math.sin(a) * (r - 34);
    const active = state.hour === hour;
    ctx.fillStyle = active ? TERRA : '#5d4310';
    ctx.beginPath(); ctx.arc(x, y, active ? 21 : 17, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(hour), x, y + 1, active ? 22 : 19, '#fff3d6', 'center', '700');
  }
  const handA = { 9: -2.25, 10: -1.45, 11: -0.65, 12: 0.15 }[state.hour];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(handA) * (r - 52), cy + Math.sin(handA) * (r - 52));
  ctx.stroke();
  ctx.fillStyle = TERRA;
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'SUN DIAL', cx, cy + 52, 21, '#5d4310', 'center', '700');
  text(ctx, state.flags.dialOiled ? 'turn the hours ↓' : 'rusted — needs oil', cx, cy + 76, 15,
    state.flags.dialOiled ? LEAF_D : TERRA, 'center', '700');
  // hour buttons
  [9, 10, 11, 12].forEach((hour, i) => {
    const x = 66 + i * 48;
    rr(ctx, x, 372, 44, 34, 7);
    ctx.fillStyle = state.hour === hour ? TERRA : PAPER;
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text(ctx, String(hour), x + 22, 390, 19, state.hour === hour ? '#fff3d6' : INK, 'center', '700');
  });
}

function drawRoomObjects(ctx, state) {
  const has = (id) => state.tools.includes(id);
  // wall clock
  ctx.fillStyle = PAPER;
  ctx.beginPath(); ctx.arc(337, 169, 37, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(337, 169); ctx.lineTo(337, 142); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(337, 169); ctx.lineTo(356, 180); ctx.stroke();
  text(ctx, '12', 337, 126, 15, INK, 'center', '700');
  // dry / bloomed flower
  plant(ctx, 468, 356, 0.72, state.flags.flowerBloomed ? [LEAF, '#6a9a4a', LEAF_D] : ['#a98d4f', '#8f7740', '#bfa35e']);
  if (state.flags.flowerBloomed) {
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(468 + Math.cos(a) * 17, 302 + Math.sin(a) * 17, 13, 8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = TERRA;
    ctx.beginPath(); ctx.arc(468, 302, 12, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(state.code[0]), 468, 303, 16, '#fff3d6', 'center', '700');
  } else {
    ctx.fillStyle = '#a98d4f';
    ctx.beginPath(); ctx.arc(468, 306, 11, 0, Math.PI * 2); ctx.fill();
  }
  pot(ctx, 440, 356, 56, 40);
  text(ctx, state.flags.flowerBloomed ? 'bloomed ✿' : 'dry flower', 468, 412, 14, '#7a5a3a', 'center', '700');
  if (state.flags.canFull) {
    ctx.fillStyle = '#7d9b76';
    rr(ctx, 512, 372, 52, 34, 6); ctx.fill();
    ctx.strokeStyle = '#55704e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(512, 380); ctx.lineTo(488, 364); ctx.stroke();
    text(ctx, '♒', 538, 390, 22, '#fff3d6', 'center', '700');
  }
  // tap + watering can
  ctx.strokeStyle = BRASS; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(300, 392); ctx.lineTo(300, 348); ctx.lineTo(330, 348); ctx.stroke();
  ctx.fillStyle = TERRA;
  ctx.beginPath(); ctx.arc(300, 340, 10, 0, Math.PI * 2); ctx.fill();
  if (!has('can')) {
    ctx.fillStyle = '#7d9b76';
    rr(ctx, 340, 364, 58, 38, 6); ctx.fill();
    ctx.strokeStyle = '#55704e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(398, 372); ctx.lineTo(424, 356); ctx.stroke();
    text(ctx, '♒', 369, 384, 24, '#fff3d6', 'center', '700');
  }
  // botanist table
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(286, 448, 250, 16);
  ctx.fillRect(300, 464, 14, 58);
  ctx.fillRect(508, 464, 14, 58);
  ctx.fillStyle = '#6f4525';
  ctx.fillRect(452, 452, 76, 42);
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3;
  ctx.strokeRect(452, 452, 76, 42);
  ctx.fillStyle = BRASS_L;
  ctx.beginPath(); ctx.arc(490, 473, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'drawer', 490, 508, 13, '#7a5a3a', 'center', '700');
  if (!has('shears')) text(ctx, '✂ shears', 337, 420, 18, TERRA, 'center', '700');
  if (!has('lens')) text(ctx, '◎ lens', 411, 420, 18, '#33582a', 'center', '700');
  if (!has('cutter')) text(ctx, '◆ tool roll', 580, 420, 16, INK, 'center', '700');
  ctx.fillStyle = '#7a3b2a'; ctx.fillRect(392, 428, 52, 10);
  ctx.fillStyle = '#33582a'; ctx.fillRect(398, 418, 44, 10);
  ctx.fillStyle = '#f2c230'; ctx.fillRect(404, 408, 36, 10);
  text(ctx, 'labels', 418, 402, 12, '#7a5a3a', 'center', '700');
  plant(ctx, 322, 448, 0.5);
  pot(ctx, 302, 448, 40, 30);
  // heavy pot
  const potX = state.flags.potMoved ? 560 : 548;
  plant(ctx, potX + 31, 458, 0.62);
  pot(ctx, potX, 458, 62, 52, '#9a4a30');
  // ladder
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(640, 510); ctx.lineTo(656, 214); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(694, 510); ctx.lineTo(684, 214); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const y = 252 + i * 40;
    ctx.beginPath(); ctx.moveTo(654 - i * 1.6, y); ctx.lineTo(686 - i * 0.4, y); ctx.stroke();
  }
  // seed shelf + items
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(640, 186, 170, 12);
  ctx.fillRect(640, 140, 170, 10);
  // seed jars stay on the shelf even after tools are taken
  for (let i = 0; i < 5; i++) {
    rr(ctx, 648 + i * 32, 156, 24, 28, 4);
    ctx.fillStyle = ['#c99327', '#4d7c3a', '#b3402a', '#7a5a8a', '#a97b24'][i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(51,36,26,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (!has('prism') || state.flags.prismPlaced) {
    ctx.fillStyle = 'rgba(150,210,235,0.85)';
    ctx.beginPath();
    ctx.moveTo(676, 108); ctx.lineTo(696, 140); ctx.lineTo(656, 140);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a7d94'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  if (!has('twine')) text(ctx, '◍', 730, 126, 30, TERRA, 'center', '700');
  if (!has('seeds')) {
    rr(ctx, 760, 106, 44, 34, 4);
    ctx.fillStyle = '#f2c230'; ctx.fill();
    ctx.strokeStyle = BRASS; ctx.stroke();
    text(ctx, '❀', 782, 124, 22, TERRA, 'center', '700');
  }
  text(ctx, 'seed shelf', 725, 212, 14, '#7a5a3a', 'center', '700');
  // brass globe
  ctx.fillStyle = '#c99327';
  ctx.beginPath(); ctx.arc(748, 344, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a5514'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(122,85,20,0.75)'; ctx.lineWidth = 2;
  for (const k of [-0.6, 0, 0.6]) {
    ctx.beginPath(); ctx.ellipse(748, 344, 42 * Math.abs(Math.cos(k * 1.4)) + 4, 42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(748, 344, 42, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6f4525';
  ctx.fillRect(742, 386, 12, 26);
  ctx.fillRect(718, 410, 60, 10);
  text(ctx, 'brass globe', 748, 436, 14, '#7a5a3a', 'center', '700');
  // monstera + fern + orchid + cacti
  plant(ctx, 151, 540, 1.25);
  pot(ctx, 112, 540, 78, 58);
  plant(ctx, 254, 532, 0.9);
  pot(ctx, 222, 532, 64, 46, '#9a4a30');
  plant(ctx, 867, 398, 0.8, ['#b06a9a', LEAF, '#8a4a7a']);
  pot(ctx, 838, 398, 58, 44, '#7a5a8a');
  for (let i = 0; i < 3; i++) {
    const x = 928 + i * 28;
    ctx.fillStyle = LEAF_D;
    rr(ctx, x, 470 - (i % 2) * 18, 18, 52 + (i % 2) * 18, 9); ctx.fill();
    pot(ctx, x - 4, 522, 26, 22);
  }
  // journal + pinboard
  rr(ctx, 846, 140, 86, 54, 5);
  ctx.fillStyle = '#7a3b2a'; ctx.fill();
  text(ctx, 'JOURNAL', 889, 160, 16, '#ffe9b0', 'center', '700');
  text(ctx, `${state.clues.length}/12 clues · J`, 889, 180, 13, '#ffe9b0', 'center', '700');
  rr(ctx, 846, 214, 96, 84, 4);
  ctx.fillStyle = '#e9d8ae'; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.stroke();
  text(ctx, '“Oil the dial.”', 894, 236, 13, INK, 'center', '700');
  text(ctx, '“Water the', 894, 256, 13, INK, 'center', '700');
  text(ctx, 'yellow one.”', 894, 274, 13, INK, 'center', '700');
  // floor vent + mat
  rr(ctx, 820, 540, 96, 44, 5);
  ctx.fillStyle = state.flags.ventOpen ? '#2e2118' : '#8a7a5e';
  ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(253,246,227,0.7)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(832, 550 + i * 9); ctx.lineTo(904, 550 + i * 9); ctx.stroke();
  }
  text(ctx, state.flags.keyRetrieved ? 'vent — empty' : 'floor vent', 868, 600, 14, '#7a5a3a', 'center', '700');
  rr(ctx, 1006, 592, 150, 34, 5);
  ctx.fillStyle = '#a4553a'; ctx.fill();
  text(ctx, 'mat', 1081, 610, 14, '#ffe9b0', 'center', '700');
  // cracked pane
  ctx.strokeStyle = 'rgba(74,125,148,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(860, 110); ctx.lineTo(892, 140); ctx.lineTo(872, 166);
  ctx.moveTo(892, 140); ctx.lineTo(928, 128);
  ctx.moveTo(892, 140); ctx.lineTo(900, 172);
  ctx.stroke();
}

function drawSpectrum(ctx, state) {
  if (!state.flags.prismPlaced || state.hour !== 11) return;
  const colors = ['#4d7c3a', '#f2c230', '#b3402a'];
  colors.forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(676, 124);
    ctx.lineTo(1140, 268 + i * 34);
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
  rr(ctx, 742, 176, 252, 32, 7);
  ctx.fillStyle = INK; ctx.fill();
  text(ctx, state.symbolOrder.join(' → ').toUpperCase(), 868, 193, 17, '#ffe9b0', 'center', '700');
}

function drawDoor(ctx, state) {
  const x = 1010, y = 132, w = 218, h = 452;
  ctx.fillStyle = state.escaped && state.ending === 'noon' ? '#fff0bc' : '#9a5a36';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = 'rgba(93,58,30,0.65)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * w / 4, y + 8); ctx.lineTo(x + i * w / 4, y + h - 8); ctx.stroke();
  }
  rr(ctx, 1018, 146, 202, 44, 7);
  ctx.fillStyle = INK; ctx.fill();
  text(ctx, 'ONE DOOR · 3 LOCKS', 1119, 169, 20, '#ffe9b0', 'center', '700');
  if (!state.flags.vineCut) {
    for (let i = 0; i < 9; i++) leaf(ctx, 1026 + i * 11, 224 + (i % 3) * 10, 44, 0.5 + i * 0.22, i % 2 ? LEAF : LEAF_D);
    text(ctx, 'vine', 1071, 214, 15, LEAF_D, 'center', '700');
  }
  // keypad lock
  rr(ctx, 1030, 238, 82, 118, 9);
  ctx.fillStyle = state.locks.keypad ? '#55704e' : '#3a2c20'; ctx.fill();
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, 'KEYPAD', 1071, 256, 17, '#ffe9b0', 'center', '700');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const bx = 1042 + c * 22, by = 274 + r * 22;
    rr(ctx, bx, by, 18, 18, 4);
    ctx.fillStyle = '#f6ecd7'; ctx.fill();
    text(ctx, String(r * 3 + c + 1), bx + 9, by + 10, 12, INK, 'center', '700');
  }
  text(ctx, state.locks.keypad ? 'OPEN ✓' : state.digitsSeen.map((v, i) => (v ? state.code[i] : '·')).join(' '),
    1071, 346, 16, state.locks.keypad ? '#cfe8b8' : '#ffe9b0', 'center', '700');
  // symbol dial lock
  rr(ctx, 1132, 238, 82, 118, 9);
  ctx.fillStyle = state.locks.dial ? '#55704e' : '#3a2c20'; ctx.fill();
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, 'DIAL', 1173, 256, 17, '#ffe9b0', 'center', '700');
  state.dialShown.forEach((id, i) => {
    const sym = SYMBOLS.find((s) => s.id === id);
    ctx.fillStyle = PAPER;
    ctx.beginPath(); ctx.arc(1152 + i * 21, 292, 15, 0, Math.PI * 2); ctx.fill();
    text(ctx, sym.glyph, 1152 + i * 21, 293, 17, sym.color, 'center', '700');
  });
  text(ctx, state.locks.dial ? 'OPEN ✓' : '3 symbols', 1173, 330, 13, '#ffe9b0', 'center', '700');
  text(ctx, state.flags.spectrumSeen ? state.symbolOrder.map((v) => v[0].toUpperCase()).join('→') : 'order ?', 1173, 348, 13,
    state.flags.spectrumSeen ? '#cfe8b8' : '#cbb894', 'center', '700');
  // chain lock
  rr(ctx, 1052, 392, 140, 74, 9);
  ctx.fillStyle = state.locks.chain ? '#55704e' : '#3a2c20'; ctx.fill();
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, 'CHAIN', 1122, 410, 18, '#ffe9b0', 'center', '700');
  ctx.strokeStyle = state.locks.chain ? '#cfe8b8' : '#d9c9a3';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(1072 + i * 20, 438, 11, 7, i % 2 ? 0.7 : -0.7, 0, Math.PI * 2);
    ctx.stroke();
  }
  text(ctx, state.locks.chain ? 'OPEN ✓' : state.flags.keyRetrieved ? 'key in hand' : 'small key missing',
    1122, 458, 14, state.locks.chain ? '#cfe8b8' : '#ffe9b0', 'center', '700');
  // handle + light under door
  ctx.fillStyle = BRASS_L;
  ctx.beginPath(); ctx.arc(1196, 500, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,224,130,0.9)';
  ctx.fillRect(x + 10, y + h - 8, w - 20, 5);
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(0, 684, W, 116);
  text(ctx, 'INVENTORY', 22, 706, 16, '#ffe9b0', 'left', '700');
  text(ctx, `${state.tools.length}/9 tools`, 22, 730, 13, '#cbb894', 'left', '400');
  text(ctx, 'keys 1–9 · H hint', 22, 750, 13, '#cbb894', 'left', '400');
  text(ctx, 'J journal · Esc close', 22, 770, 13, '#cbb894', 'left', '400');
  const x0 = 168, slotW = 120, gap = 4;
  NINE_TOOLS.forEach((tool, i) => {
    const x = x0 + i * (slotW + gap);
    const found = state.tools.includes(tool.id);
    const selected = state.selected === tool.id;
    rr(ctx, x, 694, slotW, 94, 9);
    ctx.fillStyle = selected ? '#f2c230' : found ? PAPER : 'rgba(253,246,227,0.14)';
    ctx.fill();
    ctx.strokeStyle = selected ? TERRA : BRASS;
    ctx.lineWidth = selected ? 4 : 2;
    ctx.stroke();
    text(ctx, found ? tool.icon : '?', x + slotW / 2, 722, 32,
      found ? TERRA : 'rgba(255,233,176,0.55)', 'center', '700');
    const words = tool.name.split(' ');
    const lines = words.length > 1 ? [words.slice(0, -1).join(' '), words.at(-1)] : words;
    lines.forEach((line, li) => {
      text(ctx, found ? line : '· · ·', x + slotW / 2, 750 + li * 17, 14.5,
        found ? INK : 'rgba(255,233,176,0.55)', 'center', '700');
    });
    text(ctx, String(i + 1), x + 13, 706, 13, found ? '#7a5a3a' : 'rgba(255,233,176,0.5)', 'center', '700');
  });
}

export function drawMessage(ctx, state, ui) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 648, W, 36);
  ctx.fillStyle = TERRA;
  ctx.fillRect(0, 648, W, 2);
  const hover = ui.hoverName ? `${ui.hoverName} — ` : '';
  text(ctx, hover + state.message, 24, 667, 17.5, INK, 'left', '400');
}

function overlayPanel(ctx, w, h) {
  ctx.fillStyle = 'rgba(51,36,26,0.55)';
  ctx.fillRect(0, 107, W, 541);
  const x = (W - w) / 2, y = 107 + (541 - h) / 2;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = PAPER; ctx.fill();
  ctx.strokeStyle = TERRA; ctx.lineWidth = 4; ctx.stroke();
  return { x, y };
}

export function drawKeypadOverlay(ctx, state, ui) {
  const { x, y } = overlayPanel(ctx, 760, 460);
  text(ctx, 'BRASS KEYPAD', x + 200, y + 48, 34, INK, 'center', '700');
  text(ctx, 'four digits, read from shadow in order', x + 200, y + 82, 16, '#7a5a3a', 'center', '700');
  rr(ctx, x + 92, y + 104, 216, 58, 9);
  ctx.fillStyle = INK; ctx.fill();
  text(ctx, (ui.keypadEntry || '').padEnd(4, '·').split('').join(' '), x + 200, y + 134, 36, '#ffe9b0', 'center', '700');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const bx = x + 110 + c * 64, by = y + 182 + r * 64;
    rr(ctx, bx, by, 56, 56, 10);
    ctx.fillStyle = '#f6ecd7'; ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(r * 3 + c + 1), bx + 28, by + 29, 26, INK, 'center', '700');
  }
  rr(ctx, x + 110, y + 374, 180, 52, 10);
  ctx.fillStyle = TERRA; ctx.fill();
  text(ctx, 'ENTER', x + 200, y + 401, 22, '#fff3d6', 'center', '700');
  // journal side: digits read so far
  text(ctx, 'SHADOW JOURNAL', x + 560, y + 48, 24, INK, 'center', '700');
  const rows = [
    ['10:00 watering can', 0], ['11:00 ladder', 1],
    ['11:00 brass globe', 2], ['12:00 clock hand', 3],
  ];
  rows.forEach(([label, i], r) => {
    const ry = y + 104 + r * 62;
    rr(ctx, x + 420, ry, 280, 50, 8);
    ctx.fillStyle = state.digitsSeen[i] ? '#e4efcf' : '#efe3c4'; ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, label, x + 438, ry + 26, 17, INK, 'left', '700');
    text(ctx, state.digitsSeen[i] ? String(state.code[i]) : '?', x + 664, ry + 26, 30,
      state.digitsSeen[i] ? TERRA : '#7a5a3a', 'center', '700');
  });
  text(ctx, 'Esc closes · the keypad trusts only read hours', x + 560, y + 380, 15, '#7a5a3a', 'center', '700');
  text(ctx, state.locks.keypad ? 'KEYPAD LOCK OPEN ✓' : 'KEYPAD LOCK SHUT', x + 560, y + 412, 19,
    state.locks.keypad ? LEAF_D : TERRA, 'center', '700');
}

export function drawDialOverlay(ctx, state) {
  const { x, y } = overlayPanel(ctx, 700, 420);
  text(ctx, 'SYMBOL DIAL', x + 350, y + 52, 36, INK, 'center', '700');
  text(ctx, state.flags.spectrumSeen
    ? `the spectrum said: ${state.symbolOrder.join(' → ')}`
    : 'the order is written in split light, at 11', x + 350, y + 90, 18, '#7a5a3a', 'center', '700');
  state.dialShown.forEach((id, i) => {
    const sym = SYMBOLS.find((s) => s.id === id);
    const cx = x + 170 + i * 180;
    ctx.fillStyle = PAPER;
    ctx.beginPath(); ctx.arc(cx, y + 205, 72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 5; ctx.stroke();
    text(ctx, sym.glyph, cx, y + 196, 64, sym.color, 'center', '700');
    text(ctx, sym.name, cx, y + 246, 19, INK, 'center', '700');
    text(ctx, 'click to turn', cx, y + 300, 14, '#7a5a3a', 'center', '700');
  });
  rr(ctx, x + 240, y + 330, 220, 54, 10);
  ctx.fillStyle = TERRA; ctx.fill();
  text(ctx, 'TRY THE DIAL', x + 350, y + 358, 21, '#fff3d6', 'center', '700');
}

export function drawJournalOverlay(ctx, state) {
  const { x, y } = overlayPanel(ctx, 820, 500);
  text(ctx, 'CLUE JOURNAL', x + 410, y + 44, 34, INK, 'center', '700');
  text(ctx, `${state.clues.length} of 12 chained clues found`, x + 410, y + 76, 16, '#7a5a3a', 'center', '700');
  TWELVE_CHAINED_CLUES.forEach((clueText, i) => {
    const found = state.clues.includes(i);
    const cy = y + 108 + i * 31;
    text(ctx, found ? '✓' : '·', x + 52, cy, 19, found ? LEAF_D : '#b09a72', 'center', '700');
    text(ctx, found ? clueText : '— not yet read in the room —', x + 78, cy, 16.5,
      found ? INK : '#b09a72', 'left', found ? '700' : '400');
  });
}

export function drawTitle(ctx, state, ui) {
  ctx.fillStyle = 'rgba(51,36,26,0.45)';
  ctx.fillRect(0, 107, W, 541);
  const { x, y } = (() => {
    const w = 760, h = 470;
    const px = (W - w) / 2, py = 107 + (541 - h) / 2;
    rr(ctx, px, py, w, h, 16);
    ctx.fillStyle = PAPER; ctx.fill();
    ctx.strokeStyle = TERRA; ctx.lineWidth = 5; ctx.stroke();
    return { x: px, y: py };
  })();
  text(ctx, 'NOON SHADOWS', x + 380, y + 66, 58, INK, 'center', '700');
  text(ctx, 'turn the sun dial — the room’s shadows become the keys', x + 380, y + 112, 21, TERRA, 'center', '700');
  text(ctx, '1 room · 3 locks · 12 chained clues · 9 tools · 4 hours of light', x + 380, y + 146, 18, '#7a5a3a', 'center', '700');
  text(ctx, 'Line the shadows up to read each lock code before noon.', x + 380, y + 182, 18, INK, 'center', '400');
  THREE_MODES.forEach((mode, i) => {
    const bx = x + 70 + i * 215;
    rr(ctx, bx, y + 222, 195, 104, 12);
    ctx.fillStyle = ui.modePick === mode.id ? '#f2c230' : '#f6ecd7';
    ctx.fill();
    ctx.strokeStyle = ui.modePick === mode.id ? TERRA : BRASS;
    ctx.lineWidth = ui.modePick === mode.id ? 4 : 2.5;
    ctx.stroke();
    text(ctx, mode.name, bx + 97, y + 258, 22, INK, 'center', '700');
    text(ctx, mode.note, bx + 97, y + 292, 14.5, '#7a5a3a', 'center', '700');
  });
  rr(ctx, x + 250, y + 356, 260, 62, 12);
  ctx.fillStyle = TERRA; ctx.fill();
  text(ctx, 'ENTER THE GLASSHOUSE', x + 380, y + 388, 21, '#fff3d6', 'center', '700');
  text(ctx, 'mouse + keyboard · Tab cycles hotspots · H hint · J journal', x + 380, y + 442, 15, '#7a5a3a', 'center', '700');
}

export function drawEnding(ctx, state) {
  const { x, y } = overlayPanel(ctx, 720, 440);
  const noon = state.ending === 'noon';
  text(ctx, noon ? 'OUT BEFORE NOON' : 'THE DUSK ROOF', x + 360, y + 64, 44, INK, 'center', '700');
  text(ctx, noon
    ? 'Three locks answered: digits read, symbols grown, key retrieved.'
    : 'Out through the roof glass. The room keeps its secret — this time.',
  x + 360, y + 112, 18, TERRA, 'center', '700');
  const rows = [
    ['Clues found', `${state.clues.length} / 12`],
    ['Locks opened', `${Object.values(state.locks).filter(Boolean).length} / 3`],
    ['Tools carried', `${state.tools.length} / 9`],
    ['Hints used', String(state.hintsUsed)],
    ['Moves', String(state.moves)],
    ['Score', String(scoreFor(state))],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 164 + i * 36;
    text(ctx, label, x + 190, ry, 19, '#7a5a3a', 'left', '700');
    text(ctx, value, x + 530, ry, 21, INK, 'right', '700');
  });
  rr(ctx, x + 230, y + 362, 260, 54, 11);
  ctx.fillStyle = TERRA; ctx.fill();
  text(ctx, 'PLAY AGAIN', x + 360, y + 390, 21, '#fff3d6', 'center', '700');
}

export function drawScene(ctx, state, ui) {
  ctx.clearRect(0, 0, W, H);
  drawMasthead(ctx, state, ui);
  drawBanner(ctx, state);
  drawGlasshouse(ctx, state);
  drawShadows(ctx, state);
  drawRoomObjects(ctx, state);
  drawSpectrum(ctx, state);
  drawSunDial(ctx, state);
  drawDoor(ctx, state);
  if (ui.hoverRect && state.mode !== 'hard' && !ui.overlay) {
    const r = ui.hoverRect;
    ctx.strokeStyle = TERRA;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 6]);
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawMessage(ctx, state, ui);
  drawInventory(ctx, state);
  if (ui.overlay === 'keypad') drawKeypadOverlay(ctx, state, ui);
  if (ui.overlay === 'dial') drawDialOverlay(ctx, state);
  if (ui.overlay === 'journal') drawJournalOverlay(ctx, state);
  if (ui.overlay === 'title') drawTitle(ctx, state, ui);
  if (state.escaped && ui.overlay !== 'title') drawEnding(ctx, state);
}
