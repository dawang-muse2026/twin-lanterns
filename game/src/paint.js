// Shared painting helpers for every Twin Lanterns scene.
// All art is original vector painting on canvas: no images, no fonts, no network.

export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
}

export function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function line(c, x1, y1, x2, y2, stroke, width = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}

export function curve(c, x1, y1, cx, cy, x2, y2, stroke, width = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}

export function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}

export function skyGradient(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  rect(c, 0, 0, w, h, g);
}

export function starField(c, seed, count, w, maxY, alpha = 0.9) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = rnd() * maxY, r = 0.8 + rnd() * 1.7;
    c.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    circle(c, x, y, r, '#fff6d8');
  }
  c.globalAlpha = 1;
}

export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  circle(c, x, y, r, g);
}

export function lantern(c, x, y, r, body, rib = 'rgba(90,30,20,0.35)') {
  glow(c, x, y, r * 2.6, 'rgba(255,190,90,0.20)');
  ellipse(c, x, y, r * 0.82, r, body);
  c.strokeStyle = rib; c.lineWidth = 1.4;
  for (const t of [-0.55, -0.25, 0, 0.25, 0.55]) {
    c.beginPath();
    c.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.cos(t * 1.2)), r, 0, 0, Math.PI * 2);
    c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1;
  }
  rect(c, x - r * 0.34, y - r - 3, r * 0.68, 5, '#7a3b22');
  rect(c, x - r * 0.34, y + r - 2, r * 0.68, 5, '#7a3b22');
  line(c, x, y + r + 3, x, y + r + 13, '#e8b34b', 2);
  circle(c, x, y + r + 15, 2.6, '#e8b34b');
}

export function person(c, x, y, s, coat, skin = '#f2c49b', hat = null) {
  // y is the ground line; s is overall height.
  ellipse(c, x, y - s * 0.34, s * 0.21, s * 0.36, coat);
  circle(c, x, y - s * 0.82, s * 0.17, skin);
  c.beginPath(); c.arc(x, y - s * 0.86, s * 0.175, Math.PI, Math.PI * 2);
  c.fillStyle = '#3a2a3f'; c.fill();
  if (hat) {
    ellipse(c, x, y - s * 0.94, s * 0.27, s * 0.07, hat);
    rrect(c, x - s * 0.15, y - s * 1.08, s * 0.3, s * 0.16, s * 0.06, hat);
  }
  line(c, x - s * 0.1, y - s * 0.12, x - s * 0.13, y, '#2c2438', s * 0.09);
  line(c, x + s * 0.1, y - s * 0.12, x + s * 0.15, y, '#2c2438', s * 0.09);
}

export function cat(c, x, y, s, fur = '#2e2a3d') {
  ellipse(c, x, y, s * 0.55, s * 0.34, fur);
  circle(c, x + s * 0.48, y - s * 0.3, s * 0.3, fur);
  poly(c, [[x + s * 0.3, y - s * 0.52], [x + s * 0.36, y - s * 0.85], [x + s * 0.52, y - s * 0.56]], fur);
  poly(c, [[x + s * 0.55, y - s * 0.56], [x + s * 0.72, y - s * 0.85], [x + s * 0.76, y - s * 0.48]], fur);
  curve(c, x - s * 0.5, y, x - s * 0.95, y - s * 0.5, x - s * 0.8, y - s * 0.95, fur, s * 0.14);
  circle(c, x + s * 0.56, y - s * 0.32, s * 0.045, '#ffd76a');
  circle(c, x + s * 0.4, y - s * 0.32, s * 0.045, '#ffd76a');
}

export function tree(c, x, y, s, leaf, trunk = '#5a3d2a') {
  line(c, x, y, x, y - s * 0.55, trunk, s * 0.13);
  line(c, x, y - s * 0.4, x - s * 0.3, y - s * 0.68, trunk, s * 0.08);
  line(c, x, y - s * 0.45, x + s * 0.32, y - s * 0.72, trunk, s * 0.08);
  const rnd = seeded(Math.round(x * 7 + y));
  for (let i = 0; i < 9; i++) {
    circle(c, x + (rnd() - 0.5) * s * 0.95, y - s * (0.72 + rnd() * 0.42), s * (0.24 + rnd() * 0.16), leaf);
  }
}

export function flower(c, x, y, r, petal, centre = '#ffd76a') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.58, petal);
  }
  circle(c, x, y, r * 0.42, centre);
}

export function windowGrid(c, x, y, cols, rows, dx, dy, litSeed, litRatio = 0.55, skip = null) {
  const rnd = seeded(litSeed);
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const lit = rnd() < litRatio;
      if (skip && skip[0] === col && skip[1] === r) continue;
      const wx = x + col * dx, wy = y + r * dy;
      rrect(c, wx, wy, dx * 0.58, dy * 0.62, 2, lit ? '#ffd98a' : '#3d3a5c');
      if (lit) line(c, wx + dx * 0.29, wy, wx + dx * 0.29, wy + dy * 0.62, 'rgba(120,70,20,0.55)', 1.4);
    }
  }
}

export function cloud(c, x, y, s, fill, alpha = 1) {
  c.globalAlpha = alpha;
  ellipse(c, x, y, s, s * 0.34, fill);
  ellipse(c, x - s * 0.55, y + s * 0.08, s * 0.62, s * 0.27, fill);
  ellipse(c, x + s * 0.58, y + s * 0.06, s * 0.66, s * 0.29, fill);
  ellipse(c, x + s * 0.1, y - s * 0.22, s * 0.55, s * 0.3, fill);
  c.globalAlpha = 1;
}

export function bird(c, x, y, s, stroke) {
  curve(c, x - s, y, x - s * 0.4, y - s * 0.55, x, y, stroke, 2.2);
  curve(c, x, y, x + s * 0.4, y - s * 0.55, x + s, y, stroke, 2.2);
}
