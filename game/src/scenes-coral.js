// Scene 5: Coral Kingdom — the deep, busy finale.
import { circle, ellipse, rect, rrect, poly, line, curve, star, skyGradient, glow, seeded } from './paint.js';
import { SCENE_W, SCENE_H } from './scenes-market-harbor.js';

function fish(c, x, y, s, body, fin, flip = 1, stripes = null) {
  c.save(); c.translate(x, y); c.scale(flip, 1);
  ellipse(c, 0, 0, s, s * 0.52, body);
  poly(c, [[-s * 0.85, 0], [-s * 1.5, -s * 0.55], [-s * 1.5, s * 0.55]], fin);
  poly(c, [[-s * 0.1, -s * 0.45], [s * 0.35, -s * 0.45], [s * 0.1, -s * 0.85]], fin);
  if (stripes) {
    c.save();
    c.beginPath(); c.ellipse(0, 0, s, s * 0.52, 0, 0, Math.PI * 2); c.clip();
    for (const sx of stripes) rect(c, sx * s - s * 0.11, -s * 0.6, s * 0.22, s * 1.2, fin);
    c.restore();
  }
  circle(c, s * 0.58, -s * 0.14, s * 0.11, '#ffffff');
  circle(c, s * 0.62, -s * 0.14, s * 0.06, '#14213d');
  curve(c, s * 0.72, s * 0.16, s * 0.86, s * 0.2, s * 0.94, s * 0.1, 'rgba(20,33,61,0.6)', 2);
  c.restore();
}

function coralBranch(c, x, y, s, col, seed) {
  const rnd = seeded(seed);
  function branch(bx, by, len, ang, w, depth) {
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    line(c, bx, by, ex, ey, col, w);
    circle(c, ex, ey, w * 0.55, col);
    if (depth === 0) return;
    branch(ex, ey, len * 0.72, ang - 0.42 - rnd() * 0.2, w * 0.72, depth - 1);
    branch(ex, ey, len * 0.72, ang + 0.42 + rnd() * 0.2, w * 0.72, depth - 1);
  }
  branch(x, y, s, -Math.PI / 2, 9, 4);
}

function anemone(c, x, y, s, col) {
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    curve(c, x, y, x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7 - s * 0.2,
      x + Math.cos(a) * s, y + Math.sin(a) * s * 0.55 - s * 0.35, col, 4.5);
    circle(c, x + Math.cos(a) * s, y + Math.sin(a) * s * 0.55 - s * 0.35, 3.6, col);
  }
  ellipse(c, x, y + 4, s * 0.55, s * 0.3, col);
}

export function drawCoral(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#1b6ca8'], [0.5, '#155e8a'], [1, '#0d3f66']]);
  // Light rays from the surface
  for (let i = 0; i < 5; i++) {
    poly(c, [[60 + i * 110, 0], [110 + i * 110, 0], [180 + i * 110, 500], [60 + i * 110, 500]], 'rgba(190,235,255,0.07)');
  }
  const rnd = seeded(55);
  for (let i = 0; i < 70; i++) {
    c.globalAlpha = 0.15 + rnd() * 0.4;
    circle(c, rnd() * SCENE_W, rnd() * SCENE_H, 1 + rnd() * 2.6, '#dff4ff');
  }
  c.globalAlpha = 1;
  // Bubble trails (difference: one bubble ring)
  for (const [bx, by, n] of [[92, 300, 6], [470, 260, 7], [300, 180, 5]]) {
    for (let i = 0; i < n; i++) {
      const x = bx + Math.sin(i * 1.4) * 9, y = by - i * 30, r = 4 + i * 1.1;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(220,245,255,0.75)'; c.lineWidth = 1.8; c.stroke();
      circle(c, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,0.9)');
    }
  }
  if (!alt.has('bubblering')) {
    c.beginPath(); c.arc(386, 108, 17, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(220,245,255,0.9)'; c.lineWidth = 3.4; c.stroke();
    circle(c, 379, 101, 3.4, 'rgba(255,255,255,0.95)');
  }

  // Distant reef silhouettes
  poly(c, [[0, 500], [0, 392], [90, 352], [180, 402], [280, 362], [390, 408], [480, 366], [560, 400], [560, 500]], '#0f4a73');
  // Sandy floor
  poly(c, [[0, 500], [0, 448], [150, 430], [330, 444], [470, 428], [560, 446], [560, 500]], '#e8d8ae');
  for (let i = 0; i < 40; i++) ellipse(c, rnd() * 560, 452 + rnd() * 42, 7 + rnd() * 12, 2.6, 'rgba(190,160,105,0.45)');

  // Sunken arch / ruins
  rrect(c, 196, 318, 26, 128, 6, '#7d8fa3');
  rrect(c, 338, 318, 26, 128, 6, '#7d8fa3');
  rrect(c, 186, 296, 188, 30, 8, '#93a7ba');
  for (let i = 0; i < 5; i++) line(c, 222 + i * 34, 298, 222 + i * 34, 324, 'rgba(70,90,110,0.6)', 3);
  // Gem set in the arch (difference: gem colour)
  poly(c, [[280, 288], [296, 306], [280, 326], [264, 306]], alt.has('gem') ? '#ef476f' : '#35e0c8');
  poly(c, [[280, 288], [296, 306], [264, 306]], 'rgba(255,255,255,0.45)');
  glow(c, 280, 306, 40, 'rgba(120,255,230,0.25)');

  // Corals and plants
  coralBranch(c, 70, 462, 52, '#ff7b8a', 3);
  coralBranch(c, 500, 466, 58, '#ff9d5c', 5);
  coralBranch(c, 150, 470, 38, '#c77dff', 8);
  anemone(c, 428, 452, 34, '#ef6fb0');
  anemone(c, 116, 452, 26, alt.has('anemone') ? '#35e0c8' : '#ffb35c');
  for (let i = 0; i < 22; i++) {
    const x = 16 + i * 25 + rnd() * 10;
    if (x > 200 && x < 360) continue;
    const h = 44 + rnd() * 62;
    curve(c, x, 472, x - 12, 472 - h * 0.55, x + 6, 472 - h, i % 2 ? '#2e9e7b' : '#3fbf8f', 5);
  }
  // Brain coral + starfish (difference: starfish colour)
  circle(c, 238, 458, 30, '#e9a13b');
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.arc(238, 458, 8 + i * 6.5, 0.4, Math.PI * 1.7);
    c.strokeStyle = 'rgba(140,85,25,0.65)'; c.lineWidth = 3; c.stroke();
  }
  star(c, 342, 468, 20, alt.has('starfish') ? '#7fd4ff' : '#ff8c5c', -Math.PI / 2 + 0.4);
  for (let i = 0; i < 6; i++) circle(c, 342 + (rnd() - 0.5) * 22, 468 + (rnd() - 0.5) * 22, 2, 'rgba(255,255,255,0.75)');
  // Shells
  for (const [sx, sy, col] of [[60, 486, '#f6c8d8'], [470, 490, '#f2e3c2'], [180, 490, '#d8c8f6']]) {
    c.beginPath(); c.arc(sx, sy, 14, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = col; c.fill();
    for (let i = -2; i <= 2; i++) line(c, sx, sy, sx + i * 6, sy - 13, 'rgba(150,110,130,0.55)', 2);
  }
  // Treasure chest (difference: pearl / gold glow)
  rrect(c, 452, 404, 74, 40, 5, '#7a4a2e');
  c.beginPath(); c.arc(489, 404, 37, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = '#96603a'; c.fill();
  rect(c, 452, 400, 74, 8, '#5d3a20');
  rrect(c, 480, 396, 18, 24, 3, '#ffd166');
  circle(c, 489, 408, 4.4, '#7a4a2e');
  if (alt.has('pearl')) { circle(c, 489, 388, 9, '#ffffff'); glow(c, 489, 388, 30, 'rgba(255,255,255,0.5)'); }
  else { for (let i = 0; i < 6; i++) circle(c, 464 + i * 10, 396 - (i % 2) * 5, 6, '#ffd166'); }

  // Turtle (difference: shell pattern spot)
  const tx = 150, ty = 150;
  ellipse(c, tx, ty, 58, 38, '#3f9e6e');
  ellipse(c, tx, ty - 4, 48, 30, '#57b97f');
  for (const [px, py, pr] of [[-26, -12, 13], [4, -18, 15], [30, -6, 12], [-8, 8, 13], [24, 12, 10]]) {
    poly(c, [[tx + px, ty + py - pr], [tx + px + pr, ty + py - pr * 0.4], [tx + px + pr * 0.7, ty + py + pr * 0.8], [tx + px - pr * 0.7, ty + py + pr * 0.8], [tx + px - pr, ty + py - pr * 0.4]], '#2e7d55');
  }
  if (alt.has('turtle')) star(c, tx + 4, ty - 18, 10, '#ffd166');
  circle(c, tx + 66, ty - 6, 17, '#57b97f');
  circle(c, tx + 72, ty - 11, 3, '#14213d');
  curve(c, tx + 72, ty + 2, tx + 78, ty + 5, tx + 82, ty, '#1d5c3d', 2.2);
  ellipse(c, tx - 38, ty + 34, 22, 10, '#3f9e6e', 0.7);
  ellipse(c, tx + 36, ty + 36, 22, 10, '#3f9e6e', -0.6);
  ellipse(c, tx - 52, ty - 26, 18, 9, '#3f9e6e', -0.7);

  // Octopus in the arch (difference: bow / colour of one arm tip)
  const ox = 280, oy = 392;
  c.beginPath(); c.arc(ox, oy - 26, 34, Math.PI, Math.PI * 2); c.closePath(); c.fillStyle = '#b565d8'; c.fill();
  rect(c, ox - 34, oy - 28, 68, 16, '#b565d8');
  for (let i = 0; i < 6; i++) {
    const sx = ox - 28 + i * 11.5;
    curve(c, sx, oy - 12, sx - 8 + (i % 2) * 16, oy + 18, sx + (i % 2 ? 14 : -14), oy + 34, '#b565d8', 9);
  }
  circle(c, ox - 13, oy - 34, 6.4, '#ffffff'); circle(c, ox + 13, oy - 34, 6.4, '#ffffff');
  circle(c, ox - 12, oy - 33, 3.2, '#2a1a3d'); circle(c, ox + 14, oy - 33, 3.2, '#2a1a3d');
  curve(c, ox - 8, oy - 18, ox, oy - 12, ox + 8, oy - 18, '#5d2a7d', 2.6);
  circle(c, ox - 24, oy - 22, 5.4, 'rgba(255,150,190,0.75)');
  circle(c, ox + 24, oy - 22, 5.4, 'rgba(255,150,190,0.75)');
  if (alt.has('bow')) {
    poly(c, [[ox + 16, oy - 62], [ox + 36, oy - 72], [ox + 36, oy - 50]], '#ef476f');
    poly(c, [[ox + 16, oy - 62], [ox - 2, oy - 72], [ox - 2, oy - 50]], '#ef476f');
    circle(c, ox + 16, oy - 61, 5.4, '#ffd166');
  }

  // Fish school (difference: one fish's stripes)
  fish(c, 392, 168, 34, '#ffd166', '#f2762e', -1, [-0.35, 0.15]);
  fish(c, 470, 118, 26, '#7fd4ff', '#4361ee', -1);
  fish(c, 96, 262, 28, '#ff8fab', '#ef476f', 1);
  fish(c, 448, 268, 24, '#b8f1cc', '#2e9e7b', -1);
  fish(c, 330, 84, 22, '#ffa8c5', '#d1495b', 1);
  fish(c, 210, 240, 20, '#ffe29a', '#e9a13b', 1, alt.has('stripes') ? null : [-0.3, 0.2]);
  const school = seeded(71);
  for (let i = 0; i < 14; i++) {
    fish(c, 380 + school() * 160, 180 + school() * 90, 8 + school() * 5, 'rgba(190,230,255,0.85)', 'rgba(120,190,235,0.85)', -1);
  }
  // Seahorse (difference: crown)
  const hx = 66, hy = 352;
  curve(c, hx, hy - 44, hx + 26, hy - 20, hx + 8, hy + 16, '#f2b25c', 13);
  curve(c, hx + 8, hy + 16, hx - 14, hy + 34, hx + 4, hy + 44, '#f2b25c', 9);
  circle(c, hx + 2, hy - 50, 13, '#f2b25c');
  poly(c, [[hx + 12, hy - 54], [hx + 34, hy - 48], [hx + 12, hy - 42]], '#e9a13b');
  circle(c, hx + 6, hy - 54, 2.8, '#7a4a12');
  poly(c, [[hx - 8, hy - 20], [hx - 30, hy - 34], [hx - 26, hy - 4]], 'rgba(255,209,102,0.85)');
  if (alt.has('crown')) {
    poly(c, [[hx - 10, hy - 62], [hx - 10, hy - 76], [hx - 2, hy - 66], [hx + 4, hy - 78], [hx + 10, hy - 66], [hx + 16, hy - 74], [hx + 16, hy - 60]], '#ffd166');
  } else {
    for (let i = 0; i < 3; i++) line(c, hx - 6 + i * 7, hy - 60, hx - 8 + i * 7, hy - 72, '#e9a13b', 3.4);
  }
  // Jellyfish (difference: glow colour)
  const jx = 512, jy = 196;
  glow(c, jx, jy, 52, alt.has('jelly') ? 'rgba(120,255,210,0.35)' : 'rgba(255,150,220,0.32)');
  c.beginPath(); c.arc(jx, jy, 26, Math.PI, Math.PI * 2); c.closePath();
  c.fillStyle = alt.has('jelly') ? 'rgba(120,240,205,0.9)' : 'rgba(255,168,220,0.9)'; c.fill();
  for (let i = 0; i < 5; i++) {
    curve(c, jx - 18 + i * 9, jy + 2, jx - 26 + i * 12, jy + 30, jx - 16 + i * 9, jy + 56,
      alt.has('jelly') ? 'rgba(120,240,205,0.8)' : 'rgba(255,168,220,0.8)', 3.6);
  }
  circle(c, jx - 8, jy - 12, 2.6, '#5d2a4d'); circle(c, jx + 8, jy - 12, 2.6, '#5d2a4d');
  curve(c, jx - 5, jy - 4, jx, jy, jx + 5, jy - 4, '#5d2a4d', 2);
}
