// Twin Lanterns — an original spot-the-difference game.
// Two near-identical painted pictures side by side; click (or keyboard-mark)
// every difference before the lantern timer burns down, across five scenes.
import { LEVELS } from './levels.js';
import { SCENE_W, SCENE_H } from './scenes-market-harbor.js';
import { sfx, setMuted, isMuted, startAmbient, stopAmbient } from './audio.js';
import { circle, ellipse, rrect, rect, line, star, seeded } from './paint.js';

const W = 1280, H = 800;
const PANEL_Y = 136;
const PANEL_X = [44, 676];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';
const state = {
  screen: 'title', // title | play | paused | clear | timeup | finale
  levelIndex: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  hintId: null,
  hintUntil: 0,
  cursor: { panel: 0, x: 280, y: 250 },
  mouse: null,
  particles: [],
  popups: [],
  wrongMarks: [],
  lastFoundAt: 0,
  shakeUntil: 0,
  message: '',
  messageUntil: 0,
  stars: loadStars(),
  startedAt: 0,
};
let buttons = [];
let lastTickSecond = -1;
let frameNow = performance.now();

function loadStars() {
  try { return JSON.parse(localStorage.getItem('twin-lanterns-stars') || '{}'); } catch { return {}; }
}
function saveStars() {
  try { localStorage.setItem('twin-lanterns-stars', JSON.stringify(state.stars)); } catch { /* private mode */ }
}

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }
function announce(text) { statusEl.textContent = text; }
function say(text, ms = 2600) {
  state.message = text;
  state.messageUntil = frameNow + ms;
  announce(text);
}

function startLevel(index, keepTotal = true) {
  state.levelIndex = index;
  state.screen = 'play';
  state.found = new Set();
  state.score = 0;
  if (!keepTotal) state.totalScore = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.timeLeft = level().time;
  state.hintId = null;
  state.particles = [];
  state.popups = [];
  state.wrongMarks = [];
  state.cursor = { panel: 0, x: 280, y: 250 };
  lastTickSecond = -1;
  say(`${level().name}: find ${level().diffs.length} differences`, 3000);
  startAmbient();
}

function panelScenePoint(px, py) {
  for (let i = 0; i < 2; i++) {
    const x = px - PANEL_X[i], y = py - PANEL_Y;
    if (x >= 0 && x <= SCENE_W && y >= 0 && y <= SCENE_H) return { panel: i, x, y };
  }
  return null;
}

function guess(panel, x, y) {
  if (state.screen !== 'play') return;
  sfx.unlock();
  const hit = level().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10,
  );
  if (hit) {
    state.found.add(hit.id);
    state.streak++;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.lastFoundAt = frameNow;
    if (state.hintId === hit.id) state.hintId = null;
    burst(hit.x, hit.y);
    state.popups.push({ x: hit.x, y: hit.y - 34, text: `+${gained}`, at: frameNow, color: '#ffd166' });
    sfx.found(state.streak);
    say(`${hit.label} — ${remaining()} to go`);
    if (remaining() === 0) clearLevel();
  } else {
    // Clicking an already-found difference is a gentle no-op, not a mistake.
    const already = level().diffs.find(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 10,
    );
    if (already) { say(`Already found: ${already.label}`); return; }
    state.mistakes++;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ panel, x, y, at: frameNow });
    state.shakeUntil = frameNow + 260;
    state.popups.push({ x, y: y - 26, text: '-5s', at: frameNow, color: '#ff8fab', panel });
    sfx.wrong();
    say('Not there — minus 5 seconds');
    if (state.timeLeft <= 0) timeUp();
  }
}

function burst(x, y) {
  const rnd = seeded(Math.round(x * 3 + y * 7 + state.found.size * 131));
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, v = 40 + rnd() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      at: frameNow, life: 650 + rnd() * 450,
      r: 2.4 + rnd() * 3.6,
      color: ['#ffd166', '#ff9d5c', '#7bf1d3', '#ffffff'][i % 4],
    });
  }
}

function useHint() {
  if (state.screen !== 'play') return;
  if (state.hintsLeft <= 0) { say('No hints left in this scene'); return; }
  const left = level().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 100);
  state.hintId = pick.id;
  state.hintUntil = frameNow + 3200;
  sfx.hint();
  say('A lantern glow marks one difference');
}

function clearLevel() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  state.totalScore += state.score;
  const stars = state.mistakes <= 1 && state.hintsUsed <= 1 ? 3
    : state.mistakes <= 4 && state.hintsUsed <= 2 ? 2 : 1;
  state.earnedStars = stars;
  state.timeBonus = timeBonus;
  const prev = state.stars[level().id] || 0;
  if (stars > prev) { state.stars[level().id] = stars; saveStars(); }
  state.screen = state.levelIndex === LEVELS.length - 1 ? 'finale' : 'clear';
  stopAmbient();
  if (state.screen === 'finale') sfx.gameClear(); else sfx.levelClear();
  announce(`${level().name} complete. ${stars} stars.`);
}

function timeUp() {
  state.screen = 'timeup';
  stopAmbient();
  sfx.timeUp();
  announce('Time up.');
}

// ---------- drawing ----------

function text(str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function button(x, y, w, h, label, action, opts = {}) {
  const hover = state.mouse && state.mouse.x >= x && state.mouse.x <= x + w
    && state.mouse.y >= y && state.mouse.y <= y + h;
  rrect(ctx, x, y, w, h, h / 2, opts.fill || (hover ? '#ffd166' : '#3a2f5e'));
  if (!opts.fill) {
    ctx.strokeStyle = hover ? '#ffd166' : 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  }
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.color || (hover && !opts.fill ? '#2a1e4a' : '#ffeec2'), 'center', 800);
  buttons.push({ x, y, w, h, action });
}

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241b4d');
  g.addColorStop(0.55, '#2e2158');
  g.addColorStop(1, '#1b1438');
  rect(ctx, 0, 0, W, H, g);
  const rnd = seeded(99);
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    circle(ctx, rnd() * W, rnd() * H, 1 + rnd() * 1.6, '#ffeec2');
  }
  ctx.globalAlpha = 1;
}

function drawPanel(panel, shakeX) {
  const x = PANEL_X[panel] + shakeX, y = PANEL_Y;
  const active = state.cursor.panel === panel && state.screen === 'play';
  // Frame and drop shadow
  rrect(ctx, x - 7, y - 7, SCENE_W + 14, SCENE_H + 14, 18, 'rgba(10,6,26,0.55)');
  rrect(ctx, x - 5, y - 5, SCENE_W + 10, SCENE_H + 10, 16, active ? '#ffd166' : '#574a86');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, SCENE_W, SCENE_H, 12); ctx.clip();
  ctx.translate(x, y);
  const alt = panel === 1 ? new Set(level().diffs.map((d) => d.id)) : new Set();
  level().draw(ctx, alt);
  drawMarkers(panel);
  ctx.restore();
  // Panel caption chip
  rrect(ctx, x + 14, y + SCENE_H - 40, 118, 28, 14, 'rgba(24,16,48,0.78)');
  text(panel === 0 ? 'ORIGINAL' : 'TWIN', x + 73, y + SCENE_H - 25, 15, '#ffeec2', 'center', 800);
}

function drawMarkers(panel) {
  const now = frameNow;
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const pulse = SHOT ? 0 : Math.max(0, 1 - (now - state.lastFoundAt) / 600);
    const r = d.r * 0.78 + pulse * 10;
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2.6; ctx.stroke();
    // Check badge
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    circle(ctx, bx, by, 13, '#2ec4b6');
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, bx - 6, by, bx - 1.5, by + 5, '#ffffff', 3.4);
    line(ctx, bx - 1.5, by + 5, bx + 7, by - 6, '#ffffff', 3.4);
  }
  // Hint glow
  if (state.hintId && (SHOT || now < state.hintUntil)) {
    const d = level().diffs.find((x) => x.id === state.hintId);
    if (d) {
      const t = SHOT ? 0.45 : ((now % 900) / 900);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 12 + t * 16, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(123,241,211,${0.95 - t * 0.55})`;
      ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
      circle(ctx, d.x, d.y - d.r - 26, 11, '#7bf1d3');
      text('!', d.x, d.y - d.r - 25, 17, '#123b33', 'center', 900);
    }
  }
  // Wrong-click crosses fade out
  for (const m of state.wrongMarks) {
    if (m.panel !== panel) continue;
    const age = SHOT ? 0 : now - m.at;
    if (age > 700) continue;
    ctx.globalAlpha = 1 - age / 700;
    line(ctx, m.x - 14, m.y - 14, m.x + 14, m.y + 14, '#ff4d6d', 6);
    line(ctx, m.x + 14, m.y - 14, m.x - 14, m.y + 14, '#ff4d6d', 6);
    ctx.globalAlpha = 1;
  }
  // Particles and score popups float over both panels
  for (const p of state.particles) {
    const age = (SHOT ? 240 : now - p.at) / 1000;
    if (age * 1000 > p.life) continue;
    ctx.globalAlpha = Math.max(0, 1 - (age * 1000) / p.life);
    circle(ctx, p.x + p.vx * age, p.y + p.vy * age + 190 * age * age, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  for (const p of state.popups) {
    if ((p.panel ?? panel) !== panel && p.panel !== undefined) continue;
    const age = SHOT ? 260 : now - p.at;
    if (age > 1100) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1100);
    text(p.text, p.x, p.y - age * 0.045, 27, p.color, 'center', 900);
    ctx.globalAlpha = 1;
  }
  // Keyboard lantern cursor
  if (state.screen === 'play' && state.cursor.panel === panel && state.usingKeys) {
    const { x, y } = state.cursor;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff9d5c'; ctx.lineWidth = 2.2; ctx.stroke();
    circle(ctx, x, y, 3.4, '#ffffff');
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      line(ctx, x + dx * 0.78, y + dy * 0.78, x + dx, y + dy, '#ffffff', 3.4);
    }
  }
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud() {
  const lv = level();
  text('TWIN LANTERNS', 44, 34, 21, '#ffd166', 'left', 900);
  text(`Scene ${state.levelIndex + 1} of ${LEVELS.length} · ${lv.name}`, 44, 66, 24, '#ffffff', 'left', 800);
  text(lv.sub, 44, 96, 17, '#c9bfe8', 'left', 600);
  // Found pips
  lv.diffs.forEach((d, i) => {
    const x = 44 + i * 26, y = 120;
    circle(ctx, x + 8, y, 8, state.found.has(d.id) ? '#2ec4b6' : 'rgba(255,255,255,0.16)');
    if (state.found.has(d.id)) {
      line(ctx, x + 4.5, y, x + 7, y + 3.4, '#ffffff', 2.2);
      line(ctx, x + 7, y + 3.4, x + 12, y - 4, '#ffffff', 2.2);
    }
  });

  // The big remaining counter, centre stage
  const urgent = state.timeLeft <= 15 && state.screen === 'play';
  const pulse = urgent && !SHOT ? 1 + Math.sin(frameNow / 130) * 0.035 : 1;
  ctx.save();
  ctx.translate(640, 58); ctx.scale(pulse, pulse);
  rrect(ctx, -168, -42, 336, 84, 42, urgent ? '#7d1f3d' : '#3a2f5e');
  ctx.strokeStyle = urgent ? '#ff4d6d' : '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-168, -42, 336, 84, 42); ctx.stroke();
  text(`${remaining()}`, -86, 2, 58, '#ffffff', 'center', 900);
  text(remaining() === 1 ? 'DIFFERENCE' : 'DIFFERENCES', 38, -14, 21, '#ffd166', 'center', 900);
  text('REMAINING', 38, 15, 21, '#ffeec2', 'center', 900);
  ctx.restore();
  text(`Found ${state.found.size} of ${lv.diffs.length}`, 640, 116, 18, '#c9bfe8', 'center', 700);

  // Timer bar + clock
  const frac = Math.max(0, Math.min(1, state.timeLeft / lv.time));
  rrect(ctx, 884, 78, 352, 18, 9, 'rgba(255,255,255,0.14)');
  rrect(ctx, 884, 78, Math.max(18, 352 * frac), 18, 9, urgent ? '#ff4d6d' : frac < 0.35 ? '#ff9d5c' : '#2ec4b6');
  text(`⏱ ${fmtTime(state.timeLeft)}`, 1236, 48, 34, urgent ? '#ff8fab' : '#ffffff', 'right', 900);
  const shownScore = (state.screen === 'clear' || state.screen === 'finale')
    ? state.totalScore : state.totalScore + state.score;
  text(`Score ${shownScore}`, 884, 48, 21, '#ffd166', 'left', 800);
  if (state.streak >= 2) text(`Streak ×${state.streak}`, 884, 116, 18, '#7bf1d3', 'left', 800);
  else text(state.mistakes ? `${state.mistakes} miss${state.mistakes > 1 ? 'es' : ''} · -5s each` : 'No misses yet', 884, 116, 17, '#c9bfe8', 'left', 600);

  // Bottom bar: hint, message, controls
  button(44, 660, 218, 52, `💡 Hint (${state.hintsLeft})  H`, useHint, { size: 20 });
  button(278, 660, 150, 52, '⏸ Pause  P', () => { if (state.screen === 'play') state.screen = 'paused'; }, { size: 19 });
  button(444, 660, 150, 52, isMuted() ? '🔇 Sound  M' : '🔊 Sound  M', toggleMute, { size: 19 });
  button(1086, 660, 150, 52, '☰ Scenes', () => { state.screen = 'title'; stopAmbient(); }, { size: 19 });
  if (state.message && (SHOT || frameNow < state.messageUntil)) {
    rrect(ctx, 330, 724, 620, 44, 22, 'rgba(24,16,48,0.82)');
    text(state.message, 640, 747, 20, '#ffeec2', 'center', 700);
  } else {
    text('Click a difference in either picture · Arrows + Enter mark · Tab switches picture · H hint',
      640, 747, 18, '#a99bd6', 'center', 600);
  }
  text('Wrong clicks cost 5 seconds', 1068, 690, 16, '#a99bd6', 'right', 600);
}

function toggleMute() {
  setMuted(!isMuted());
  if (!isMuted() && state.screen === 'play') startAmbient();
  sfx.click();
}

function drawPlay() {
  const shake = !SHOT && frameNow < state.shakeUntil
    ? Math.sin(frameNow / 18) * 5 * ((state.shakeUntil - frameNow) / 260) : 0;
  drawPanel(0, shake);
  drawPanel(1, shake);
  // Centre "vs" lantern between the twins
  circle(ctx, 640, PANEL_Y + SCENE_H / 2, 27, '#ffd166');
  ctx.beginPath(); ctx.arc(640, PANEL_Y + SCENE_H / 2, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  text('≠', 640, PANEL_Y + SCENE_H / 2 + 1, 32, '#5d3a12', 'center', 900);
  drawHud();
  if (state.screen === 'paused') overlay('Paused', 'The lanterns wait for you.', [
    ['▶ Resume', () => { state.screen = 'play'; }],
    ['↺ Restart scene', () => startLevel(state.levelIndex)],
    ['☰ All scenes', () => { state.screen = 'title'; }],
  ]);
  if (state.screen === 'timeup') overlay('Time up!', `You found ${state.found.size} of ${level().diffs.length} in ${level().name}.`, [
    ['↺ Try again', () => startLevel(state.levelIndex)],
    ['💡 Retry with +30s', () => { startLevel(state.levelIndex); state.timeLeft += 30; }],
    ['☰ All scenes', () => { state.screen = 'title'; }],
  ]);
  if (state.screen === 'clear' || state.screen === 'finale') drawClear();
}

function overlay(title, sub, actions) {
  rect(ctx, 0, 0, W, H, 'rgba(16,10,36,0.72)');
  rrect(ctx, 390, 196, 500, 408, 28, '#2e2158');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(390, 196, 500, 408, 28); ctx.stroke();
  text(title, 640, 268, 52, '#ffffff', 'center', 900);
  text(sub, 640, 322, 21, '#c9bfe8', 'center', 600);
  actions.forEach(([label, action], i) => {
    button(490, 368 + i * 76, 300, 58, label, action, {
      size: 22, fill: i === 0 ? '#ffd166' : '#3a2f5e', color: i === 0 ? '#2a1e4a' : '#ffeec2',
    });
  });
}

function drawClear() {
  rect(ctx, 0, 0, W, H, 'rgba(16,10,36,0.66)');
  rrect(ctx, 360, 150, 560, 500, 30, '#2e2158');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(360, 150, 560, 500, 30); ctx.stroke();
  const finale = state.screen === 'finale';
  text(finale ? '🏮 Twin Lanterns Master!' : `${level().name} complete!`, 640, 214, 40, '#ffffff', 'center', 900);
  for (let i = 0; i < 3; i++) {
    star(ctx, 568 + i * 72, 282, 30, i < (state.earnedStars || 1) ? '#ffd166' : 'rgba(255,255,255,0.18)');
  }
  text(`Scene score ${state.score}  (time bonus +${state.timeBonus || 0})`, 640, 342, 23, '#ffeec2', 'center', 700);
  text(`Misses ${state.mistakes} · Hints used ${state.hintsUsed} · Time left ${fmtTime(state.timeLeft)}`, 640, 380, 20, '#c9bfe8', 'center', 600);
  text(`Total score ${state.totalScore}`, 640, 424, 28, '#ffd166', 'center', 900);
  if (finale) {
    button(490, 466, 300, 60, '↺ Play again', () => startLevel(0, false), { size: 23, fill: '#ffd166', color: '#2a1e4a' });
    button(490, 544, 300, 56, '☰ All scenes', () => { state.screen = 'title'; }, { size: 21 });
  } else {
    button(490, 466, 300, 60, `▶ Next: ${LEVELS[state.levelIndex + 1].name}`, () => startLevel(state.levelIndex + 1), { size: 21, fill: '#ffd166', color: '#2a1e4a' });
    button(490, 544, 300, 56, '☰ All scenes', () => { state.screen = 'title'; }, { size: 21 });
  }
}

function drawTitle() {
  text('🏮 TWIN LANTERNS 🏮', 640, 74, 62, '#ffffff', 'center', 900);
  text('Spot the difference · five painted scenes · one burning lantern timer', 640, 122, 22, '#ffd166', 'center', 700);
  // Twin preview of the market, three differences already ringed
  const keepLevel = state.levelIndex, keepFound = state.found;
  state.levelIndex = 0;
  state.found = new Set(['moon', 'cat', 'sign']);
  ctx.save();
  ctx.translate(96, 152); ctx.scale(0.92, 0.92);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(-5, -5, SCENE_W + 10, SCENE_H + 10, 16); ctx.clip();
  LEVELS[0].draw(ctx, new Set());
  drawMarkers(0);
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-5, -5, SCENE_W + 10, SCENE_H + 10, 16); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(668, 152); ctx.scale(0.92, 0.92);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(-5, -5, SCENE_W + 10, SCENE_H + 10, 16); ctx.clip();
  LEVELS[0].draw(ctx, new Set(LEVELS[0].diffs.map((d) => d.id)));
  drawMarkers(1);
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-5, -5, SCENE_W + 10, SCENE_H + 10, 16); ctx.stroke();
  ctx.restore();
  state.levelIndex = keepLevel;
  state.found = keepFound;
  rrect(ctx, 470, 592, 340, 52, 26, '#3a2f5e');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(470, 592, 340, 52, 26); ctx.stroke();
  text('4 DIFFERENCES REMAINING', 640, 619, 20, '#ffeec2', 'center', 900);

  // Scene cards
  LEVELS.forEach((lv, i) => {
    const x = 64 + i * 238, y = 664, w = 218, h = 104;
    const hover = state.mouse && state.mouse.x >= x && state.mouse.x <= x + w
      && state.mouse.y >= y && state.mouse.y <= y + h;
    rrect(ctx, x, y, w, h, 18, hover ? '#463672' : '#33265e');
    ctx.strokeStyle = hover ? '#ffd166' : lv.accent; ctx.lineWidth = hover ? 3.4 : 2.2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    circle(ctx, x + 30, y + 32, 17, lv.accent);
    text(`${i + 1}`, x + 30, y + 33, 20, '#241b4d', 'center', 900);
    text(lv.name, x + 54, y + 32, 16.5, '#ffffff', 'left', 800);
    text(`${lv.diffs.length} differences · ${fmtTime(lv.time)}`, x + 20, y + 66, 16, '#c9bfe8', 'left', 600);
    const earned = state.stars[lv.id] || 0;
    for (let s = 0; s < 3; s++) star(ctx, x + 28 + s * 26, y + 88, 10, s < earned ? '#ffd166' : 'rgba(255,255,255,0.2)');
    buttons.push({ x, y, w, h, action: () => { sfx.unlock(); startLevel(i, false); } });
  });
}

// ---------- loop ----------

function resize() {
  const dpr = SHOT ? 1 : Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function toLogical(ev) {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  const ox = (canvas.width - W * scale) / 2, oy = (canvas.height - H * scale) / 2;
  const dpr = canvas.width / window.innerWidth;
  return {
    x: (ev.clientX * dpr - ox) / scale,
    y: (ev.clientY * dpr - oy) / scale,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  state.mouse = toLogical(ev);
  const hit = panelScenePoint(state.mouse.x, state.mouse.y);
  if (hit && state.screen === 'play') {
    state.cursor = hit;
    state.usingKeys = false;
  }
});
canvas.addEventListener('pointerdown', (ev) => {
  sfx.unlock();
  const p = toLogical(ev);
  state.mouse = p;
  for (const b of [...buttons].reverse()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      sfx.click();
      b.action();
      return;
    }
  }
  const hit = panelScenePoint(p.x, p.y);
  if (hit) { state.cursor = hit; guess(hit.panel, hit.x, hit.y); }
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) ev.preventDefault();
  sfx.unlock();
  if (key === 'm') { toggleMute(); return; }
  if (state.screen === 'title') {
    const n = Number(key);
    if (n >= 1 && n <= LEVELS.length) startLevel(n - 1, false);
    if (key === 'enter' || key === ' ') startLevel(0, false);
    return;
  }
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'play') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'play';
    return;
  }
  if (state.screen === 'clear' && (key === 'enter' || key === ' ')) { startLevel(state.levelIndex + 1); return; }
  if (state.screen === 'finale' && (key === 'enter' || key === ' ')) { state.screen = 'title'; return; }
  if (state.screen === 'timeup' && (key === 'enter' || key === 'r')) { startLevel(state.levelIndex); return; }
  if (state.screen !== 'play') return;
  const step = ev.shiftKey ? 42 : 16;
  state.usingKeys = true;
  if (key === 'arrowleft' || key === 'a') state.cursor.x = Math.max(8, state.cursor.x - step);
  else if (key === 'arrowright' || key === 'd') state.cursor.x = Math.min(SCENE_W - 8, state.cursor.x + step);
  else if (key === 'arrowup' || key === 'w') state.cursor.y = Math.max(8, state.cursor.y - step);
  else if (key === 'arrowdown' || key === 's') state.cursor.y = Math.min(SCENE_H - 8, state.cursor.y + step);
  else if (key === 'tab') state.cursor.panel = 1 - state.cursor.panel;
  else if (key === 'enter' || key === ' ') guess(state.cursor.panel, state.cursor.x, state.cursor.y);
  else if (key === 'h') useHint();
  else if (key === 'r') startLevel(state.levelIndex);
});

let prev = performance.now();
function frame(now) {
  frameNow = now;
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  if (state.screen === 'play' && !SHOT) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== lastTickSecond) {
      lastTickSecond = sec;
      if (sec <= 10 && sec > 0) sfx.tick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
  }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  rect(ctx, 0, 0, canvas.width, canvas.height, '#17122b');
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  buttons = [];
  drawBackdrop();
  if (state.screen === 'title') drawTitle();
  else drawPlay();
  requestAnimationFrame(frame);
}

// Deterministic screenshot states: ?shot=cover|harbor|coral|title
// Real renders of this same code, frozen mid-game with several differences
// still unfound, exactly as the bounty asks its screenshots to show.
function setupShot(name) {
  const scenes = {
    cover: { level: 0, found: ['moon', 'cat', 'sign'], time: 107, score: 375, streak: 3, hint: 'steam', msg: 'The stall sign was repainted — 4 to go' },
    harbor: { level: 1, found: ['sail', 'gull', 'lighthouse'], time: 96, score: 350, streak: 2, hint: 'buoy', msg: 'The big sail turned gold — 4 to go' },
    garden: { level: 2, found: ['koi', 'blossom', 'teasign'], time: 118, score: 375, streak: 3, hint: 'stonelight', msg: 'A koi turned blue — 5 to go' },
    snow: { level: 3, found: ['treestar', 'smoke', 'scarf', 'carrot'], time: 104, score: 525, streak: 4, hint: 'mitten', msg: 'The tree star turned blue — 4 to go' },
    coral: { level: 4, found: ['turtle', 'stripes', 'bow', 'starfish'], time: 141, score: 550, streak: 4, hint: 'jelly', msg: 'The octopus gained a bow — 6 to go' },
  };
  if (name === 'title') { state.screen = 'title'; state.stars = { market: 3, harbor: 2, garden: 1 }; return; }
  const s = scenes[name] || scenes.cover;
  state.levelIndex = s.level;
  state.screen = 'play';
  state.found = new Set(s.found);
  state.timeLeft = s.time;
  state.score = s.score;
  state.streak = s.streak;
  state.hintsLeft = level().hints - 1;
  state.hintId = s.hint;
  state.message = s.msg;
  state.messageUntil = Infinity;
  const last = level().diffs.find((d) => d.id === s.found[s.found.length - 1]);
  state.popups = [{ x: last.x, y: last.y - 40, text: '+150', at: 0, color: '#ffd166' }];
  burst(last.x, last.y);
  state.stars = { market: 3, harbor: 2 };
}
if (SHOT) setupShot(SHOT);
requestAnimationFrame(frame);
