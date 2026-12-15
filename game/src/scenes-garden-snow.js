// Scenes 3-4: Tea Garden Pond and Snow Observatory Village.
import { circle, ellipse, rect, rrect, poly, line, curve, star, skyGradient, starField, glow, lantern, person, cat, tree, flower, windowGrid, cloud, bird, seeded } from './paint.js';
import { SCENE_W, SCENE_H } from './scenes-market-harbor.js';

export function drawGarden(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#bfe6d8'], [0.5, '#e8f3d8'], [1, '#cfe3ae']]);
  circle(c, 500, 62, 30, '#fff0b8');
  glow(c, 500, 62, 84, 'rgba(255,240,170,0.5)');
  cloud(c, 120, 58, 52, '#ffffff', 0.95);
  cloud(c, 330, 44, 42, '#ffffff', 0.9);
  bird(c, 215, 96, 10, '#4a6b5d'); bird(c, 248, 80, 7, '#4a6b5d');

  // Hills and bamboo grove
  ellipse(c, 90, 300, 240, 130, '#8fbf7f');
  ellipse(c, 480, 310, 250, 140, '#7fb374');
  const rnd = seeded(41);
  for (let i = 0; i < 26; i++) {
    const x = 8 + i * 21 + rnd() * 8;
    if (x > 190 && x < 380) continue;
    const h = 150 + rnd() * 90;
    rect(c, x, 300 - h, 7, h, i % 2 ? '#5d9a68' : '#6fae76');
    for (let j = 1; j < 5; j++) line(c, x, 300 - h + j * h / 5, x + 7, 300 - h + j * h / 5, '#4a7f55', 2);
    ellipse(c, x + 12, 300 - h + 12, 16, 5, '#7fbf87', -0.5);
    ellipse(c, x - 6, 300 - h + 30, 14, 5, '#8fce97', 0.5);
  }

  // Tea house
  rect(c, 196, 238, 168, 104, '#f3e5c8');
  poly(c, [[182, 242], [280, 188], [378, 242], [356, 242], [280, 204], [204, 242]], '#7a4a35');
  poly(c, [[182, 242], [280, 188], [378, 242]], '#96603f');
  for (let i = 0; i < 7; i++) line(c, 214 + i * 22, 232 - Math.abs(i - 3) * -4, 224 + i * 20, 210 + Math.abs(i - 3) * 6, 'rgba(90,55,30,0.45)', 2.4);
  rect(c, 258, 282, 44, 60, '#8a5a38');
  circle(c, 294, 314, 3.4, '#ffd166');
  // Round window (difference: window flower / curtain colour)
  circle(c, 226, 276, 19, '#fff8e6');
  c.beginPath(); c.arc(226, 276, 19, 0, Math.PI * 2); c.strokeStyle = '#8a5a38'; c.lineWidth = 4; c.stroke();
  line(c, 207, 276, 245, 276, '#8a5a38', 3); line(c, 226, 257, 226, 295, '#8a5a38', 3);
  if (alt.has('roundwindow')) flower(c, 226, 276, 9, '#ef476f');
  rrect(c, 316, 258, 36, 42, 3, '#cfe8dd');
  line(c, 334, 258, 334, 300, '#8a5a38', 3); line(c, 316, 279, 352, 279, '#8a5a38', 3);
  // Sign by the door (difference: sign symbol)
  rrect(c, 310, 308, 34, 34, 4, '#37415c');
  if (alt.has('teasign')) star(c, 327, 325, 11, '#ffd166');
  else { ellipse(c, 327, 328, 11, 7, '#ffd166'); curve(c, 338, 322, 346, 325, 338, 330, '#ffd166', 2.6); curve(c, 322, 318, 319, 311, 323, 305, '#ffffff', 2.2); }
  // Lanterns under the eaves
  lantern(c, 214, 262, 12, '#ef476f');
  lantern(c, 346, 262, 12, '#ffd166');

  // Cherry tree (difference: blossom colour on one cluster)
  tree(c, 96, 356, 150, '#f6b8c8');
  const blossom = alt.has('blossom') ? '#ffffff' : '#f6b8c8';
  circle(c, 66, 238, 24, blossom); circle(c, 92, 222, 20, blossom);
  for (let i = 0; i < 22; i++) {
    const px = 40 + rnd() * 150, py = 280 + rnd() * 120;
    ellipse(c, px, py, 5, 3, 'rgba(246,170,195,0.8)', rnd() * 3);
  }
  tree(c, 478, 362, 132, '#6fae76');
  // Stone lantern (difference: its light)
  rect(c, 452, 386, 10, 44, '#9aa3a8');
  rrect(c, 438, 356, 38, 30, 4, '#aeb8bc');
  rrect(c, 447, 363, 20, 16, 2, alt.has('stonelight') ? '#5d6b72' : '#ffd98a');
  poly(c, [[432, 358], [482, 358], [457, 338]], '#8b969c');
  circle(c, 457, 334, 5, '#8b969c');

  // Pond with koi (differences: koi colour, lily flower)
  ellipse(c, 280, 428, 252, 66, '#7fc4bd');
  ellipse(c, 280, 422, 232, 56, '#93d2c9');
  for (let i = 0; i < 18; i++) {
    const x = 70 + rnd() * 420, y = 392 + rnd() * 66;
    curve(c, x, y, x + 14, y - 5, x + 28, y, 'rgba(255,255,255,0.5)', 2.2);
  }
  function koi(x, y, s, col, flip) {
    c.save(); c.translate(x, y); c.scale(flip, 1);
    ellipse(c, 0, 0, s, s * 0.38, col);
    poly(c, [[-s, 0], [-s * 1.45, -s * 0.42], [-s * 1.45, s * 0.42]], col);
    circle(c, s * 0.62, -s * 0.1, s * 0.09, '#22304a');
    ellipse(c, s * 0.1, 0, s * 0.34, s * 0.2, 'rgba(255,255,255,0.55)');
    c.restore();
  }
  koi(168, 430, 30, alt.has('koi') ? '#4361ee' : '#f2762e', 1);
  koi(372, 448, 26, '#f7f3e8', -1);
  koi(292, 410, 20, '#ef476f', 1);
  koi(452, 418, 18, '#f2b25c', -1);
  for (const [lx, ly, lr] of [[110, 458, 26], [228, 462, 20], [420, 466, 24], [330, 436, 15]]) {
    c.beginPath(); c.arc(lx, ly, lr, 0.35, Math.PI * 2 - 0.35); c.lineTo(lx, ly); c.closePath();
    c.fillStyle = '#4e9a62'; c.fill();
  }
  if (!alt.has('lily')) flower(c, 228, 456, 11, '#f6a8c1');
  else flower(c, 228, 456, 11, '#ffd166');

  // Stepping stones + gardener + cat (difference: cat)
  for (const [sx, sy, sr] of [[150, 382, 26], [214, 392, 22], [352, 390, 24], [414, 380, 20]]) {
    ellipse(c, sx, sy, sr, sr * 0.36, '#b9c0bd');
    ellipse(c, sx - 4, sy - 3, sr * 0.7, sr * 0.24, '#ccd3cf');
  }
  person(c, 150, 378, 62, '#2a7f6f', '#f2c49b', '#e9c46a');
  line(c, 162, 344, 186, 372, '#8a5a38', 4);
  if (!alt.has('gardencat')) cat(c, 398, 372, 22, '#e8e2d4');
  // Flower beds (difference: one flower colour)
  for (let i = 0; i < 16; i++) {
    const x = 26 + i * 13, y = 486 - (i % 3) * 7;
    line(c, x, y + 12, x, y, '#4e9a62', 2.4);
    flower(c, x, y - 4, 7, i === 9 && alt.has('bedflower') ? '#4361ee' : ['#ef476f', '#ffd166', '#f6a8c1', '#ffffff'][i % 4]);
  }
  for (let i = 0; i < 12; i++) {
    const x = 420 + i * 12, y = 488 - (i % 3) * 7;
    line(c, x, y + 12, x, y, '#4e9a62', 2.4);
    flower(c, x, y - 4, 7, ['#ffd166', '#ef476f', '#ffffff', '#f6a8c1'][i % 4]);
  }
  // Bamboo fence
  for (let i = 0; i < 10; i++) rect(c, 18 + i * 16, 330, 6, 44, '#c9a86a');
  line(c, 14, 344, 170, 344, '#a98a52', 4); line(c, 14, 362, 170, 362, '#a98a52', 4);
}

export function drawSnow(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#1d2a52'], [0.55, '#3a4a7d'], [0.8, '#7d8fb8'], [1, '#dfe9f5']]);
  starField(c, 97, 90, SCENE_W, 230);
  // Aurora ribbons
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(-20, 92 + i * 26);
    c.bezierCurveTo(140, 30 + i * 22, 330, 130 + i * 18, 580, 52 + i * 24);
    c.lineTo(580, 84 + i * 24);
    c.bezierCurveTo(330, 160 + i * 18, 140, 62 + i * 22, -20, 124 + i * 26);
    c.closePath();
    c.fillStyle = ['rgba(94,234,190,0.20)', 'rgba(120,200,255,0.16)', 'rgba(190,140,255,0.13)'][i];
    c.fill();
  }
  circle(c, 74, 70, 27, '#f4f7ff');
  circle(c, 64, 62, 5, '#d9e2f2'); circle(c, 84, 80, 4, '#d9e2f2');
  if (alt.has('snowmoon')) star(c, 74, 70, 11, '#ffd166');
  // Mountains
  poly(c, [[0, 300], [110, 168], [220, 300]], '#54648f');
  poly(c, [[78, 206], [110, 168], [144, 208], [124, 198], [108, 212], [94, 198]], '#eef4fb');
  poly(c, [[330, 300], [452, 150], [560, 300]], '#4a5a85');
  poly(c, [[416, 192], [452, 150], [490, 194], [468, 182], [450, 198], [434, 184]], '#eef4fb');
  poly(c, [[150, 300], [268, 196], [386, 300]], '#62739c');
  poly(c, [[238, 226], [268, 196], [300, 228], [282, 218], [266, 232], [252, 218]], '#f4f8fd');

  // Observatory dome (difference: telescope angle / dome slit light)
  rect(c, 392, 292, 104, 74, '#e8e2d4');
  c.beginPath(); c.arc(444, 292, 56, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = '#b8433f'; c.fill();
  c.beginPath(); c.arc(444, 292, 56, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 5; c.stroke();
  rect(c, 436, 228, 16, 40, alt.has('domeslit') ? '#37415c' : '#ffd98a');
  c.save(); c.translate(444, 244); c.rotate(alt.has('telescope') ? 0.5 : -0.55);
  rrect(c, 0, -7, 62, 14, 6, '#ffd166'); rrect(c, 52, -9, 16, 18, 4, '#37415c');
  c.restore();
  rect(c, 430, 322, 28, 44, '#7a4a35');
  circle(c, 452, 346, 3, '#ffd166');
  windowGrid(c, 404, 308, 2, 2, 26, 26, 13, 0.75);
  windowGrid(c, 466, 308, 1, 2, 26, 26, 17, 0.8);

  // Village houses
  function house(x, y, w, h, wall, roof, seed) {
    rect(c, x, y, w, h, wall);
    poly(c, [[x - 10, y + 4], [x + w / 2, y - h * 0.52], [x + w + 10, y + 4]], roof);
    poly(c, [[x - 10, y + 4], [x + w / 2, y - h * 0.52], [x + w + 10, y + 4], [x + w - 2, y + 4], [x + w / 2, y - h * 0.4], [x + 2, y + 4]], '#f4f8fd');
    windowGrid(c, x + 14, y + 18, Math.max(2, Math.floor(w / 34)), 2, 32, 32, seed, 0.7);
    rect(c, x + w / 2 - 12, y + h - 40, 24, 40, '#6e4a2f');
    circle(c, x + w / 2 + 7, y + h - 20, 2.6, '#ffd166');
  }
  house(36, 300, 118, 84, '#c96f4a', '#7a3b2e', 21);
  house(176, 316, 104, 72, '#e0b184', '#8a4a3a', 29);
  // Chimney smoke (difference: smoke)
  rect(c, 128, 252, 16, 30, '#8b6a55');
  if (!alt.has('smoke')) {
    circle(c, 140, 238, 10, 'rgba(240,246,252,0.85)');
    circle(c, 152, 220, 13, 'rgba(240,246,252,0.7)');
    circle(c, 168, 198, 16, 'rgba(240,246,252,0.5)');
  }
  rect(c, 238, 282, 14, 26, '#8b6a55');
  circle(c, 248, 268, 8, 'rgba(240,246,252,0.8)');
  circle(c, 258, 252, 11, 'rgba(240,246,252,0.6)');

  // Snow ground, path, frozen pond
  rect(c, 0, 378, SCENE_W, 122, '#eef4fb');
  ellipse(c, 120, 392, 190, 26, '#f7fbff');
  ellipse(c, 470, 398, 170, 24, '#f7fbff');
  poly(c, [[240, 500], [268, 392], [306, 392], [348, 500]], '#d8e4f2');
  ellipse(c, 110, 452, 92, 30, '#bcd9ea');
  ellipse(c, 110, 448, 78, 24, '#cfe7f4');
  curve(c, 56, 446, 96, 438, 140, 448, 'rgba(255,255,255,0.8)', 2.4);
  curve(c, 76, 462, 112, 456, 152, 464, 'rgba(255,255,255,0.7)', 2.4);
  // Skater (difference: scarf colour)
  person(c, 118, 452, 58, '#4361ee', '#f2c49b', '#ef476f');
  curve(c, 124, 414, 146, 408, 158, 420, alt.has('scarf') ? '#ffd166' : '#ef476f', 6);
  line(c, 110, 452, 92, 460, '#37415c', 3); line(c, 128, 452, 148, 458, '#37415c', 3);

  // Pine trees with snow (difference: one tree's star / baubles)
  function pine(x, y, s, decorated) {
    rect(c, x - 4, y - 14, 8, 16, '#5a3d2a');
    for (let i = 0; i < 3; i++) {
      const w = s * (0.62 - i * 0.15), ty = y - 12 - i * s * 0.3;
      poly(c, [[x - w / 2, ty], [x + w / 2, ty], [x, ty - s * 0.42]], '#2e6b57');
      poly(c, [[x - w * 0.3, ty - s * 0.18], [x + w * 0.3, ty - s * 0.18], [x, ty - s * 0.42]], '#eef4fb');
    }
    if (decorated) {
      const cols = ['#ef476f', '#ffd166', '#7fd4ff', '#ffd166', '#ef476f'];
      cols.forEach((col, i) => circle(c, x + (i % 2 ? 13 : -13) * (1 - i * 0.12), y - 30 - i * 17, 4.4, col));
      star(c, x, y - s - 8, 10, alt.has('treestar') ? '#7fd4ff' : '#ffd166');
    }
  }
  pine(316, 404, 118, true);
  pine(24, 420, 92, false);
  pine(528, 424, 104, false);
  pine(372, 396, 76, false);

  // Snowman (difference: carrot / buttons)
  circle(c, 428, 452, 27, '#ffffff');
  circle(c, 428, 412, 19, '#ffffff');
  circle(c, 421, 408, 2.6, '#22304a'); circle(c, 435, 408, 2.6, '#22304a');
  if (alt.has('carrot')) poly(c, [[428, 414], [428, 436], [420, 414]], '#f2762e');
  else poly(c, [[428, 412], [450, 417], [428, 419]], '#f2762e');
  curve(c, 420, 422, 428, 428, 437, 422, '#22304a', 2);
  line(c, 406, 440, 378, 420, '#7a4a2e', 4); line(c, 450, 440, 478, 424, '#7a4a2e', 4);
  circle(c, 428, 444, 3.4, '#22304a'); circle(c, 428, 458, 3.4, '#22304a');
  rect(c, 408, 388, 40, 7, '#37415c'); rect(c, 416, 364, 24, 26, '#37415c'); rect(c, 416, 382, 24, 7, '#ef476f');

  // Sled + child, lamp, falling snow
  person(c, 216, 448, 52, '#ef476f', '#c98a5e', '#ffd166');
  curve(c, 182, 462, 222, 474, 262, 462, '#b8433f', 6);
  line(c, 262, 462, 276, 448, '#b8433f', 5);
  line(c, 512, 452, 512, 372, '#37415c', 5);
  lantern(c, 512, 360, 14, '#ffd166');
  const snow = seeded(123);
  for (let i = 0; i < 110; i++) {
    c.globalAlpha = 0.35 + snow() * 0.6;
    circle(c, snow() * SCENE_W, snow() * SCENE_H, 1.4 + snow() * 2.4, '#ffffff');
  }
  c.globalAlpha = 1;
  // Footprints (difference: one print missing is too subtle — a red mitten instead)
  for (let i = 0; i < 5; i++) ellipse(c, 268 + (i % 2) * 16, 486 - i * 17, 6, 9, 'rgba(160,185,215,0.65)', 0.25);
  if (!alt.has('mitten')) {
    ellipse(c, 336, 470, 9, 12, '#ef476f', 0.4);
    circle(c, 343, 462, 5, '#ef476f');
    rect(c, 328, 478, 14, 7, '#f7ead0');
  }
}
