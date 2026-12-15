// Scenes 1-2: Lantern Market and Harbor at Dawn.
// Each painter draws the same picture twice; `alt` holds the difference ids
// that the right-hand picture changes, so a difference lives in exactly one place.
import { circle, ellipse, rect, rrect, poly, line, curve, star, skyGradient, starField, glow, lantern, person, cat, windowGrid, cloud, bird, seeded } from './paint.js';

export const SCENE_W = 560;
export const SCENE_H = 500;

function lanternString(c, x1, y1, x2, y2, sag, count, palette, altId, alt, altIndex, altColor) {
  curve(c, x1, y1, (x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2, 'rgba(30,20,40,0.8)', 2);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = x1 + (x2 - x1) * t;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    line(c, x, y, x, y + 8, 'rgba(30,20,40,0.8)', 1.6);
    let col = palette[i % palette.length];
    if (altId && i === altIndex && alt.has(altId)) col = altColor;
    lantern(c, x, y + 24, 15, col);
  }
}

export function drawMarket(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#241b4d'], [0.45, '#5b2a63'], [0.72, '#c65d4e'], [1, '#e8935a']]);
  starField(c, 11, 70, SCENE_W, 190);
  // Moon (difference: moon)
  glow(c, 472, 64, 74, 'rgba(255,230,160,0.35)');
  circle(c, 472, 64, 31, '#ffeec2');
  circle(c, 460, 54, 6, '#f0d9a0'); circle(c, 484, 76, 4.5, '#f0d9a0'); circle(c, 478, 48, 3.4, '#f0d9a0');
  if (alt.has('moon')) circle(c, 490, 50, 27, '#3a2560');
  cloud(c, 110, 58, 52, '#4a2c66', 0.85);
  cloud(c, 330, 42, 42, '#55316e', 0.8);
  bird(c, 205, 92, 11, '#2c1e44'); bird(c, 238, 76, 8, '#2c1e44'); bird(c, 168, 118, 7, '#2c1e44');

  // Far rooftops
  poly(c, [[0, 250], [60, 205], [120, 250], [185, 198], [255, 250], [325, 210], [395, 250], [465, 202], [560, 252], [560, 500], [0, 500]], '#37234f');
  // Buildings left and right
  rect(c, 0, 150, 150, 350, '#4a2c52');
  poly(c, [[-8, 152], [75, 108], [158, 152]], '#2e1c40');
  rect(c, 410, 140, 150, 360, '#53304f');
  poly(c, [[402, 142], [485, 96], [568, 142]], '#33204a');
  rect(c, 150, 205, 92, 295, '#5d3555');
  rect(c, 330, 198, 84, 302, '#633a58');
  // One window goes dark (difference: window) — drawn by hand inside the grid.
  windowGrid(c, 22, 178, 4, 4, 32, 40, 31, 0.6, [2, 1]);
  rrect(c, 22 + 2 * 32, 178 + 40, 18.6, 24.8, 2, alt.has('window') ? '#3d3a5c' : '#ffd98a');
  windowGrid(c, 432, 170, 4, 4, 32, 40, 47, 0.55);
  windowGrid(c, 164, 228, 3, 3, 28, 38, 59, 0.5);
  windowGrid(c, 342, 222, 3, 3, 26, 38, 67, 0.5);

  // Cat on the right awning beam (difference: cat)
  if (!alt.has('cat')) cat(c, 428, 288, 26, '#241d38');

  // Lantern strings (difference: lantern — the middle teal lantern turns pink)
  lanternString(c, -10, 128, 300, 96, 34, 7, ['#ff9d5c', '#ffd166', '#ef476f', '#ffd166'], null, alt, -1);
  lanternString(c, 250, 92, 575, 132, 36, 7, ['#ffd166', '#ff9d5c', '#06d6a0', '#ffd166'], 'lantern', alt, 3, '#ef476f');
  lanternString(c, 30, 212, 530, 196, 30, 9, ['#ef476f', '#ffd166', '#ff9d5c', '#ffd166'], null, alt, -1);

  // Street
  poly(c, [[120, 500], [205, 348], [360, 348], [452, 500]], '#6e4457');
  poly(c, [[205, 348], [360, 348], [380, 500], [185, 500]], '#7d4f5e');
  const rnd = seeded(7);
  for (let i = 0; i < 46; i++) {
    const y = 360 + rnd() * 132, spread = 60 + (y - 348) * 0.75;
    ellipse(c, 282 + (rnd() - 0.5) * 2 * spread, y, 9 + rnd() * 16, 3 + rnd() * 3, 'rgba(255,190,130,0.13)');
  }
  ellipse(c, 282, 466, 74, 10, 'rgba(255,209,102,0.20)');
  ellipse(c, 282, 466, 40, 6, 'rgba(255,240,200,0.25)');

  // Left stall with striped awning and a painted sign (difference: sign)
  rect(c, 18, 338, 168, 118, '#7a4a35');
  rect(c, 18, 338, 168, 14, '#96603f');
  for (let i = 0; i < 6; i++) poly(c, [[8 + i * 32, 338], [40 + i * 32, 338], [30 + i * 32, 296], [0 + i * 32, 296]], i % 2 ? '#f4e3c2' : '#c94f4f');
  line(c, 30, 338, 30, 456, '#5a3524', 5); line(c, 174, 338, 174, 456, '#5a3524', 5);
  rrect(c, 62, 352, 84, 52, 6, '#f7ead0');
  if (alt.has('sign')) {
    star(c, 104, 378, 19, '#e07a3f');
  } else {
    ellipse(c, 100, 378, 24, 12, '#3f8ea6');
    poly(c, [[122, 378], [140, 364], [140, 392]], '#3f8ea6');
    circle(c, 88, 374, 3.2, '#17323c');
    curve(c, 96, 366, 104, 378, 96, 390, '#2b6a7d', 2.4);
  }
  // Fruit crates (difference: fruit — oranges become green apples)
  for (const [cx, cy] of [[44, 432], [104, 440], [150, 430]]) {
    rrect(c, cx - 26, cy - 4, 52, 26, 3, '#8a5a38');
    line(c, cx - 26, cy + 8, cx + 26, cy + 8, '#6e452a', 2.4);
    const fruit = alt.has('fruit') && cx === 104 ? '#8fce62' : '#ff9d3c';
    for (let i = 0; i < 5; i++) circle(c, cx - 18 + i * 9, cy - 8 - (i % 2) * 6, 6.4, fruit);
    circle(c, cx, cy - 19, 6.4, fruit);
  }

  // Right stall, teal awning (difference: awning stripes turn violet)
  rect(c, 380, 340, 164, 116, '#6e4636');
  rect(c, 380, 340, 164, 14, '#8a5a40');
  const stripeA = '#2a9d8f';
  for (let i = 0; i < 6; i++) poly(c, [[372 + i * 31, 340], [403 + i * 31, 340], [394 + i * 31, 298], [364 + i * 31, 298]], i % 2 ? '#f4e3c2' : stripeA);
  line(c, 392, 340, 392, 456, '#54331f', 5); line(c, 532, 340, 532, 456, '#54331f', 5);
  // Bowls with steam (difference: steam)
  for (const bx of [418, 466, 512]) {
    ellipse(c, bx, 392, 19, 7, '#e8eef2');
    poly(c, [[bx - 19, 392], [bx + 19, 392], [bx + 11, 408], [bx - 11, 408]], '#b8433f');
    ellipse(c, bx, 390, 15, 4.6, '#f2b25c');
    if (!(alt.has('steam') && bx === 466)) {
      curve(c, bx - 6, 382, bx - 11, 368, bx - 5, 356, 'rgba(255,244,220,0.75)', 2.6);
      curve(c, bx + 6, 382, bx + 11, 368, bx + 5, 356, 'rgba(255,244,220,0.6)', 2.6);
    }
  }
  for (let i = 0; i < 4; i++) { rrect(c, 402 + i * 36, 424, 26, 30, 4, ['#c94f4f', '#e9a13b', '#2a9d8f', '#7b5ea7'][i]); circle(c, 415 + i * 36, 436, 5, '#f7ead0'); }

  // Shoppers
  person(c, 238, 452, 74, '#2a9d8f', '#f2c49b', '#e9c46a');
  person(c, 306, 462, 82, '#c94f4f');
  person(c, 352, 446, 66, '#4361ee', '#c98a5e', '#f4e3c2');
  person(c, 205, 428, 56, '#7b5ea7', '#f2c49b');
  person(c, 330, 420, 50, '#e07a3f', '#8a5a3b');
  // Hanging flag over the street (difference: flag shape)
  line(c, 282, 238, 282, 262, '#2c1e44', 2.4);
  poly(c, [[262, 262], [302, 262], [282, 302]], '#ffd166'); star(c, 282, 276, 8, '#c94f4f');
  // Foreground lanterns framing the corners
  lantern(c, 34, 470, 26, '#ef476f');
  lantern(c, 528, 466, 28, '#ff9d5c');
}

export function drawHarbor(c, alt) {
  skyGradient(c, SCENE_W, SCENE_H, [[0, '#8ec9e8'], [0.42, '#cfe8f2'], [0.62, '#ffe3b3'], [0.66, '#ffd9a0'], [1, '#2e7fa8']]);
  circle(c, 96, 84, 34, '#fff3c4');
  glow(c, 96, 84, 96, 'rgba(255,230,150,0.45)');
  cloud(c, 250, 66, 56, '#ffffff', 0.95);
  cloud(c, 452, 48, 44, '#ffffff', 0.9);
  cloud(c, 150, 140, 40, '#fdf6ec', 0.85);
  bird(c, 330, 110, 12, '#3d5a73'); bird(c, 368, 92, 9, '#3d5a73'); bird(c, 300, 132, 8, '#3d5a73');
  // Gulls on posts (difference: gull)
  // Distant headland + lighthouse (difference: lighthouse stripe)
  poly(c, [[400, 318], [470, 252], [560, 286], [560, 340], [400, 340]], '#5d8a72');
  poly(c, [[0, 330], [90, 288], [180, 322], [180, 345], [0, 345]], '#6d9a7d');
  const lhX = 492;
  poly(c, [[lhX - 17, 268], [lhX + 17, 268], [lhX + 12, 176], [lhX - 12, 176]], '#f7f3e8');
  rect(c, lhX - 15.4, 238, 30.8, 17, alt.has('lighthouse') ? '#2a9d8f' : '#d1495b');
  rect(c, lhX - 13.8, 202, 27.6, 16, '#d1495b');
  rect(c, lhX - 11, 156, 22, 22, '#ffd166');
  poly(c, [[lhX - 16, 156], [lhX + 16, 156], [lhX, 134]], '#37415c');
  glow(c, lhX, 167, 44, 'rgba(255,220,120,0.5)');
  rect(c, lhX - 5, 246, 10, 22, '#37415c');

  // Sea
  rect(c, 0, 332, SCENE_W, 168, '#2e7fa8');
  const rnd = seeded(23);
  for (let i = 0; i < 90; i++) {
    const y = 340 + rnd() * 150, x = rnd() * 520;
    line(c, x, y, x + 14 + rnd() * 30, y, 'rgba(255,255,255,0.28)', 2);
  }
  for (let i = 0; i < 26; i++) {
    const y = 342 + i * 6.2;
    line(c, 60 + (rnd() - 0.5) * 70, y, 128 + (rnd() - 0.5) * 70, y, 'rgba(255,225,150,0.5)', 2.6);
  }

  // Big fishing boat (difference: sail colour)
  const bx = 238, by = 392;
  poly(c, [[bx - 92, by], [bx + 98, by], [bx + 66, by + 38], [bx - 58, by + 38]], '#b8433f');
  rect(c, bx - 92, by - 8, 190, 10, '#7a3b2e');
  line(c, bx, by - 6, bx, by - 148, '#6e4a2f', 5);
  poly(c, [[bx + 4, by - 146], [bx + 4, by - 18], [bx + 76, by - 18]], alt.has('sail') ? '#ffd166' : '#f7ead0');
  poly(c, [[bx - 4, by - 132], [bx - 4, by - 18], [bx - 62, by - 18]], '#f2d8ae');
  // Pennant (difference: pennant)
  if (alt.has('pennant')) poly(c, [[bx, by - 148], [bx + 30, by - 140], [bx, by - 130]], '#2a9d8f');
  else poly(c, [[bx, by - 148], [bx + 30, by - 140], [bx, by - 130]], '#ef476f');
  for (let i = 0; i < 5; i++) circle(c, bx - 56 + i * 28, by + 16, 7, '#ffe9c9');
  rrect(c, bx - 78, by - 34, 44, 26, 4, '#4361ee');
  rrect(c, bx + 34, by - 30, 38, 22, 4, '#e9a13b');
  person(c, bx - 18, by - 6, 46, '#2a9d8f');
  // Reflection
  ellipse(c, bx, by + 52, 92, 9, 'rgba(184,67,63,0.35)');

  // Small rowboat (difference: oar / fish in bucket)
  const rx = 452, ry = 438;
  poly(c, [[rx - 62, ry], [rx + 66, ry], [rx + 42, ry + 30], [rx - 38, ry + 30]], '#2a7f8f');
  rect(c, rx - 58, ry - 6, 120, 8, '#1d5c69');
  person(c, rx - 8, ry - 4, 44, '#e9c46a', '#c98a5e', '#b8433f');
  if (!alt.has('oar')) line(c, rx + 6, ry - 18, rx + 52, ry + 16, '#8a5a38', 4.5);
  ellipse(c, rx, ry + 36, 58, 7, 'rgba(42,127,143,0.4)');

  // Pier, crates, barrels, gull
  poly(c, [[0, 500], [0, 428], [168, 428], [196, 500]], '#8a6242');
  for (let i = 0; i < 7; i++) line(c, 8 + i * 26, 432, 16 + i * 26, 498, 'rgba(70,45,25,0.5)', 3);
  rect(c, 0, 420, 172, 10, '#6e4a2f');
  for (const px of [26, 84, 142]) rect(c, px, 428, 10, 58, '#5d3f28');
  rrect(c, 24, 382, 46, 40, 3, '#a9713f'); line(c, 24, 402, 70, 402, '#7d5228', 3); line(c, 47, 382, 47, 422, '#7d5228', 3);
  rrect(c, 76, 392, 38, 30, 3, '#96603a'); line(c, 76, 407, 114, 407, '#74471f', 3);
  // Barrel of fish (difference: fish tail colour / count)
  poly(c, [[126, 386], [162, 386], [157, 424], [131, 424]], '#7d5228');
  ellipse(c, 144, 386, 18, 6, '#5d3f28');
  poly(c, [[138, 384], [128, 366], [146, 372]], alt.has('fish') ? '#ef476f' : '#9fc6d8');
  poly(c, [[152, 384], [160, 368], [144, 374]], '#9fc6d8');
  // Lamp post + gull
  line(c, 108, 420, 108, 330, '#37415c', 5);
  curve(c, 108, 330, 132, 322, 142, 338, '#37415c', 4);
  lantern(c, 144, 356, 13, '#ffd166');
  if (!alt.has('gull')) {
    ellipse(c, 108, 322, 15, 9, '#ffffff');
    circle(c, 121, 315, 7, '#ffffff');
    poly(c, [[127, 315], [138, 318], [127, 320]], '#f2a03d');
    circle(c, 122, 314, 1.8, '#22304a');
    curve(c, 96, 320, 104, 312, 114, 318, '#c9d6e2', 3);
  }
  // Buoy (difference: buoy stripes)
  const ux = 356, uy = 452;
  poly(c, [[ux - 16, uy + 18], [ux + 16, uy + 18], [ux + 9, uy - 16], [ux - 9, uy - 16]], alt.has('buoy') ? '#2a9d8f' : '#ef476f');
  rect(c, ux - 13, uy - 2, 26, 9, '#ffffff');
  circle(c, ux, uy - 22, 6, '#ffd166');
  ellipse(c, ux, uy + 26, 26, 5, 'rgba(255,255,255,0.35)');
  // Foreground waves
  for (let i = 0; i < 8; i++) {
    curve(c, 200 + i * 46, 486, 222 + i * 46, 476, 244 + i * 46, 486, 'rgba(255,255,255,0.45)', 3);
  }
}
