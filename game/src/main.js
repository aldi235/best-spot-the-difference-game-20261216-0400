// Marmalade Harbor — game shell: screens, HUD, input, scoring and saves.
//
// The pictures themselves live in paint-scenes-a.js / paint-scenes-b.js and
// the difference lists in scene-data.js. This file owns everything around
// them: title, gallery, help, the two-panel play screen, pause / win /
// time-up overlays, mouse + touch + keyboard input, and progress saved to
// localStorage. No network, no assets: every pixel is drawn here or by the
// painters, every sound is synthesised in audio.js.

import { SCENES, TOTAL_DIFFS } from './scene-data.js';
import {
  paintHarborDawn, paintGreenhouse, paintBakeryWindow, paintTrainPlatform,
} from './paint-scenes-a.js';
import {
  paintLibraryNook, paintMountainCamp, paintAquariumHall, paintNightMarket,
} from './paint-scenes-b.js';
import { circle, ring, ellipse, line, text, fillRR, rr, star, PANEL_W, PANEL_H } from './draw-helpers.js';
import { sfx, setMuted, isMuted } from './audio.js';

const PAINTERS = [
  paintHarborDawn, paintGreenhouse, paintBakeryWindow, paintTrainPlatform,
  paintLibraryNook, paintMountainCamp, paintAquariumHall, paintNightMarket,
];

const W = 1280;
const H = 720;
const PANELS = [
  { x: 24, y: 124, label: 'PICTURE 1' },
  { x: W - 24 - PANEL_W, y: 124, label: 'PICTURE 2' },
];
const SAVE_KEY = 'marmalade-harbor-v1';
const HINTS_PER_SCENE = 3;
const WRONG_TIME_PENALTY = 5;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// ---------------------------------------------------------------- progress
function loadProgress() {
  const fresh = { unlocked: 1, stars: {}, best: {}, muted: false, mode: 'timed' };
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    return { ...fresh, ...parsed, stars: parsed.stars ?? {}, best: parsed.best ?? {} };
  } catch {
    return fresh;
  }
}

const progress = loadProgress();
setMuted(progress.muted);

function saveProgress() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Private mode or a full store: the game still plays, it just forgets.
  }
}

// ------------------------------------------------------------------- state
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');

const state = {
  screen: 'title', // title | gallery | help | play
  phase: 'playing', // playing | paused | won | timeup
  sceneIndex: 0,
  mode: progress.mode === 'zen' ? 'zen' : 'timed',
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: HINTS_PER_SCENE,
  hintsUsed: 0,
  timeLeft: 0,
  elapsed: 0,
  earnedStars: 0,
  timeBonus: 0,
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],
  lastFoundId: null,
  lastFoundAt: 0,
  shakeUntil: 0,
  message: '',
  messageUntil: 0,
  crosshair: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  clock: 0,
  frozen: Boolean(shotMode),
  lastTickSecond: -1,
};

let buttons = [];
let hover = { x: -1, y: -1 };
const thumbCache = new Map();

function scene() {
  return SCENES[state.sceneIndex];
}

function announce(message) {
  if (statusEl) statusEl.textContent = message;
}

function showMessage(message, seconds = 2.4) {
  state.message = message;
  state.messageUntil = state.clock + seconds;
  announce(message);
}

// -------------------------------------------------------------- scene flow
function startScene(index, mode = state.mode) {
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.mode = mode;
  progress.mode = mode;
  saveProgress();
  state.screen = 'play';
  state.phase = 'playing';
  state.found = new Set();
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hintsUsed = 0;
  state.timeLeft = scene().seconds;
  state.elapsed = 0;
  state.earnedStars = 0;
  state.timeBonus = 0;
  state.hintId = null;
  state.wrongMarks = [];
  state.lastFoundId = null;
  state.crosshair = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  state.lastTickSecond = -1;
  showMessage(`${scene().name} — find ${scene().diffs.length} differences!`, 3);
}

function starsForRun() {
  const faults = state.mistakes + state.hintsUsed;
  const timeFrac = state.mode === 'timed' ? state.timeLeft / scene().seconds : 1;
  if (faults === 0 && timeFrac > 0.22) return 3;
  if (faults <= 3) return 2;
  return 1;
}

function winScene() {
  state.phase = 'won';
  state.earnedStars = starsForRun();
  state.timeBonus = state.mode === 'timed' ? Math.round(state.timeLeft) * 2 : 0;
  state.score += state.timeBonus;
  const id = scene().id;
  progress.stars[id] = Math.max(progress.stars[id] ?? 0, state.earnedStars);
  progress.best[id] = Math.max(progress.best[id] ?? 0, state.score);
  progress.unlocked = Math.max(progress.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  saveProgress();
  sfx.win();
  announce(`Scene complete. ${state.earnedStars} stars, score ${state.score}.`);
}

function timeUp() {
  state.phase = 'timeup';
  state.timeLeft = 0;
  sfx.lose();
  announce(`Time up. You found ${state.found.size} of ${scene().diffs.length}.`);
}

// ---------------------------------------------------------------- guessing
function guess(panel, x, y) {
  if (state.screen !== 'play' || state.phase !== 'playing') return 'ignored';
  const diffs = scene().diffs;
  let nearest = null;
  let nearestDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < nearestDist) {
      nearest = d;
      nearestDist = dist;
    }
  }
  if (nearest && state.found.has(nearest.id)) {
    showMessage('Already found that one — keep looking.', 1.6);
    sfx.click();
    return 'already';
  }
  if (nearest) {
    state.found.add(nearest.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 100 + (state.streak - 1) * 15;
    state.score += points;
    state.lastFoundId = nearest.id;
    state.lastFoundAt = state.clock;
    if (state.hintId === nearest.id) state.hintId = null;
    sfx.found(state.streak);
    const left = diffs.length - state.found.size;
    showMessage(
      left === 0 ? `Found it: ${nearest.label}!` : `+${points} — ${nearest.label}. ${left} to go.`,
      2.6,
    );
    if (left === 0) winScene();
    return 'found';
  }
  // A miss: score and clock penalty, a red cross, a shake.
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 25);
  state.wrongMarks.push({ panel, x, y, until: state.clock + 0.8 });
  state.shakeUntil = state.clock + 0.32;
  sfx.wrong();
  if (state.mode === 'timed') {
    state.timeLeft -= WRONG_TIME_PENALTY;
    showMessage(`Not there — minus ${WRONG_TIME_PENALTY} seconds.`, 1.8);
    if (state.timeLeft <= 0) timeUp();
  } else {
    showMessage('Not there — minus 25 points.', 1.8);
  }
  return 'wrong';
}

function useHint() {
  if (state.screen !== 'play' || state.phase !== 'playing') return false;
  const unfound = scene().diffs.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return false;
  if (state.hintsLeft <= 0) {
    showMessage('No hints left in this scene.', 1.8);
    sfx.click();
    return false;
  }
  const pick = unfound[(state.found.size + state.hintsUsed * 2) % unfound.length];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintId = pick.id;
  state.hintUntil = state.clock + 2.8;
  sfx.hint();
  showMessage(`Hint: look inside the amber ring. ${state.hintsLeft} hints left.`, 2.6);
  return true;
}

function toggleMute() {
  setMuted(!isMuted());
  progress.muted = isMuted();
  saveProgress();
  if (!isMuted()) sfx.click();
}

function toggleMode() {
  state.mode = state.mode === 'timed' ? 'zen' : 'timed';
  progress.mode = state.mode;
  saveProgress();
  sfx.click();
}

// ----------------------------------------------------------------- drawing
const INK = '#fdf3e3';
const DIM = '#cbb8dd';
const GOLD = '#ffb454';

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#33204f');
  g.addColorStop(0.6, '#241638');
  g.addColorStop(1, '#180f2a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // A scatter of harbour-light dots, fixed so frames are stable.
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173) % 1270) + 5;
    const y = ((i * 97) % 700) + 8;
    circle(ctx, x, y, i % 5 === 0 ? 2.2 : 1.3, `rgba(255,214,150,${0.10 + (i % 4) * 0.05})`);
  }
}

function addButton(x, y, w, h, label, action, opts = {}) {
  const btn = { x, y, w, h, label, action, ...opts };
  buttons.push(btn);
  const hot = hover.x >= x && hover.x <= x + w && hover.y >= y && hover.y <= y + h && !opts.disabled;
  const fill = opts.disabled ? '#4a3a5e' : opts.primary ? (hot ? '#ffc06e' : GOLD) : (hot ? '#553a75' : '#412a5e');
  const ink = opts.disabled ? '#9a86b3' : opts.primary ? '#3a2410' : INK;
  ctx.save();
  if (hot) { ctx.shadowColor = 'rgba(255,180,84,.45)'; ctx.shadowBlur = 16; }
  fillRR(ctx, x, y, w, h, Math.min(14, h / 2), fill);
  ctx.restore();
  ctx.strokeStyle = opts.primary ? 'rgba(255,240,210,.8)' : 'rgba(255,214,150,.35)';
  ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, h, Math.min(14, h / 2));
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 19, ink);
  return btn;
}

function thumbnail(index) {
  if (!thumbCache.has(index)) {
    const off = document.createElement('canvas');
    off.width = PANEL_W;
    off.height = PANEL_H;
    const octx = off.getContext('2d');
    PAINTERS[index](octx, () => false, 1.2);
    thumbCache.set(index, off);
  }
  return thumbCache.get(index);
}

function drawPicture(index, side, x, y, w, h, t) {
  ctx.save();
  rr(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(w / PANEL_W, h / PANEL_H);
  PAINTERS[index](ctx, (id) => side === 1 && SCENES[index].diffs.some((d) => d.id === id), t);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,214,150,.55)';
  ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function drawMarker(d, panel, popScale) {
  const cx = panel.x + d.x;
  const cy = panel.y + d.y;
  const r = Math.max(26, d.r * 0.78) * popScale;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 6;
  ring(ctx, cx, cy, r, '#ffffff', 7);
  ring(ctx, cx, cy, r, '#2fbf71', 4);
  ctx.restore();
  // Check badge on the ring's shoulder.
  const bx = cx + r * 0.72;
  const by = cy - r * 0.72;
  circle(ctx, bx, by, 15, '#2fbf71');
  ring(ctx, bx, by, 15, '#ffffff', 3);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 7, by);
  ctx.lineTo(bx - 2, by + 6);
  ctx.lineTo(bx + 8, by - 6);
  ctx.stroke();
}

function drawHintRing(d, panel) {
  const cx = panel.x + d.x;
  const cy = panel.y + d.y;
  const pulse = 1 + Math.sin(state.clock * 7) * 0.10;
  const r = Math.max(34, d.r * 0.95) * pulse;
  ctx.save();
  ctx.shadowColor = 'rgba(255,180,84,.9)';
  ctx.shadowBlur = 22;
  ring(ctx, cx, cy, r, '#ffb454', 6);
  ring(ctx, cx, cy, r + 12 + Math.sin(state.clock * 7) * 4, 'rgba(255,180,84,.55)', 3.4);
  ctx.restore();
  star(ctx, cx, cy - r - 16, 11, '#ffd166');
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawPlay() {
  const sc = scene();
  const total = sc.diffs.length;
  const foundCount = state.found.size;
  const left = total - foundCount;

  // HUD: scene name, the big counter, clock and score.
  text(ctx, `${state.sceneIndex + 1} · ${sc.name.toUpperCase()}`, 24, 34, 21, GOLD, 'left');
  text(ctx, sc.blurb, 24, 62, 15, DIM, 'left', 400);
  text(ctx, `FOUND ${foundCount} OF ${total} · ${left} LEFT`, W / 2, 40, 40, INK);
  // Progress bar under the counter.
  const barW = 440;
  const barX = W / 2 - barW / 2;
  fillRR(ctx, barX, 68, barW, 16, 8, '#412a5e');
  if (foundCount > 0) {
    const fillW = Math.max(16, (barW * foundCount) / total);
    const g = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    g.addColorStop(0, '#2fbf71');
    g.addColorStop(1, '#ffd166');
    ctx.fillStyle = g;
    rr(ctx, barX, 68, fillW, 16, 8);
    ctx.fill();
  }
  for (let i = 1; i < total; i++) {
    line(ctx, barX + (barW * i) / total, 69, barX + (barW * i) / total, 83, 'rgba(24,15,42,.65)', 2.4);
  }
  const lowTime = state.mode === 'timed' && state.timeLeft <= 15 && state.phase === 'playing';
  const clockLabel = state.mode === 'timed' ? formatClock(state.timeLeft) : formatClock(state.elapsed);
  text(ctx, state.mode === 'timed' ? 'TIME' : 'ZEN', W - 24, 22, 14, DIM, 'right');
  text(ctx, clockLabel, W - 24, 50, 36, lowTime && Math.sin(state.clock * 8) > 0 ? '#ff7d6b' : INK, 'right');
  text(ctx, `SCORE ${state.score}`, W - 24, 82, 19, GOLD, 'right');
  if (state.streak >= 2) {
    text(ctx, `STREAK x${state.streak}`, W - 24, 106, 16, '#ff9f68', 'right');
  }
  text(ctx, `HINTS ${'●'.repeat(state.hintsLeft)}${'○'.repeat(HINTS_PER_SCENE - state.hintsLeft)}`, 24, 92, 16, DIM, 'left');
  if (state.mistakes > 0) text(ctx, `MISSES ${state.mistakes}`, 24, 112, 14, '#ff9f9f', 'left');

  // The two pictures, with a shake on a miss.
  const shaking = state.clock < state.shakeUntil;
  const shakeX = shaking ? Math.sin(state.clock * 90) * 5 : 0;
  PANELS.forEach((panel, side) => {
    const px = panel.x + shakeX;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 24;
    fillRR(ctx, px, panel.y, PANEL_W, PANEL_H, 14, '#000000');
    ctx.restore();
    drawPicture(state.sceneIndex, side, px, panel.y, PANEL_W, PANEL_H, state.clock);
    // Picture label chip.
    fillRR(ctx, px + 12, panel.y + 12, 104, 28, 14, 'rgba(24,15,42,.72)');
    text(ctx, panel.label, px + 64, panel.y + 27, 14, INK);
    // Found markers on both panels.
    for (const d of sc.diffs) {
      if (!state.found.has(d.id)) continue;
      let pop = 1;
      if (d.id === state.lastFoundId) {
        const age = state.clock - state.lastFoundAt;
        if (age < 0.35) pop = 1 + Math.sin((age / 0.35) * Math.PI) * 0.22;
      }
      drawMarker(d, { x: px, y: panel.y }, pop);
    }
    // Hint ring on both panels.
    if (state.hintId && state.clock < state.hintUntil) {
      const d = sc.diffs.find((item) => item.id === state.hintId);
      if (d && !state.found.has(d.id)) drawHintRing(d, { x: px, y: panel.y });
    }
    // Wrong-click crosses.
    for (const mark of state.wrongMarks) {
      if (mark.panel !== side || state.clock > mark.until) continue;
      const fade = Math.min(1, (mark.until - state.clock) / 0.5);
      ctx.save();
      ctx.globalAlpha = fade;
      const mx = px + mark.x;
      const my = panel.y + mark.y;
      circle(ctx, mx, my, 20, 'rgba(217,43,58,.85)');
      ring(ctx, mx, my, 20, '#ffffff', 3);
      line(ctx, mx - 9, my - 9, mx + 9, my + 9, '#ffffff', 5);
      line(ctx, mx + 9, my - 9, mx - 9, my + 9, '#ffffff', 5);
      ctx.restore();
    }
    // Keyboard crosshair, mirrored faintly on the other picture.
    if (state.crosshair.visible && state.phase === 'playing') {
      const active = state.crosshair.panel === side;
      const cx = px + state.crosshair.x;
      const cy = panel.y + state.crosshair.y;
      ctx.save();
      ctx.globalAlpha = active ? 1 : 0.45;
      ring(ctx, cx, cy, 22, active ? '#ffd166' : '#ffffff', 3.4);
      line(ctx, cx - 30, cy, cx - 12, cy, '#ffd166', 3.4);
      line(ctx, cx + 12, cy, cx + 30, cy, '#ffd166', 3.4);
      line(ctx, cx, cy - 30, cx, cy - 12, '#ffd166', 3.4);
      line(ctx, cx, cy + 12, cx, cy + 30, '#ffd166', 3.4);
      circle(ctx, cx, cy, 3.4, '#ffd166');
      ctx.restore();
    }
  });

  // Bottom bar: message and controls (hidden under an overlay card).
  if (state.phase === 'playing') {
    if (state.message && state.clock < state.messageUntil) {
      text(ctx, state.message, W / 2, 670, 20, '#ffe9c8');
    } else {
      text(ctx, 'Click a difference in either picture · H hint · P pause · M mute · arrows + Enter work too',
        W / 2, 670, 16, DIM, 'center', 400);
    }
    addButton(24, 664, 150, 44, `Hint (${state.hintsLeft})`, () => useHint(),
      { disabled: state.hintsLeft <= 0, size: 18 });
    addButton(186, 664, 130, 44, 'Pause', () => togglePause(), { size: 18 });
    addButton(964, 664, 130, 44, isMuted() ? 'Unmute' : 'Mute', () => toggleMute(), { size: 18 });
    addButton(1106, 664, 150, 44, 'Gallery', () => { state.screen = 'gallery'; sfx.click(); }, { size: 18 });
  }

  if (state.phase === 'paused') drawPauseOverlay();
  if (state.phase === 'won') drawWinOverlay();
  if (state.phase === 'timeup') drawTimeUpOverlay();
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(16,9,30,.68)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - w / 2;
  const y = H / 2 - h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)';
  ctx.shadowBlur = 34;
  fillRR(ctx, x, y, w, h, 22, '#2c1c47');
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,214,150,.5)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 22);
  ctx.stroke();
  return { x, y, w, h };
}

function drawStarsRow(cx, cy, earned, size = 34) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.3);
    const pop = 1 + Math.max(0, Math.sin(state.clock * 3 + i)) * 0.05;
    star(ctx, x, cy, size * pop, i < earned ? '#ffd166' : '#55406e');
    if (i < earned) star(ctx, x, cy, size * 0.55, '#ffe9a8');
  }
}

function togglePause() {
  if (state.screen !== 'play') return;
  if (state.phase === 'playing') state.phase = 'paused';
  else if (state.phase === 'paused') state.phase = 'playing';
  else return;
  sfx.click();
}

function drawPauseOverlay() {
  const card = overlayCard(460, 380);
  text(ctx, 'Paused', W / 2, card.y + 62, 44, INK);
  text(ctx, `${scene().name} · found ${state.found.size} of ${scene().diffs.length}`,
    W / 2, card.y + 104, 18, DIM, 'center', 400);
  addButton(W / 2 - 150, card.y + 140, 300, 54, 'Resume', () => togglePause(), { primary: true, size: 21 });
  addButton(W / 2 - 150, card.y + 208, 300, 50, 'Restart scene', () => startScene(state.sceneIndex), { size: 19 });
  addButton(W / 2 - 150, card.y + 270, 144, 50, isMuted() ? 'Unmute' : 'Mute', () => toggleMute(), { size: 18 });
  addButton(W / 2 + 6, card.y + 270, 144, 50, 'Gallery', () => { state.screen = 'gallery'; }, { size: 18 });
}

function drawWinOverlay() {
  const sc = scene();
  const card = overlayCard(720, 520);
  text(ctx, 'Scene complete!', W / 2, card.y + 52, 42, INK);
  drawStarsRow(W / 2, card.y + 112, state.earnedStars, 32);
  const lines = [
    `Score ${state.score}${state.timeBonus ? `  (includes +${state.timeBonus} time bonus)` : ''}`,
    `Best streak x${Math.max(1, state.bestStreak)} · misses ${state.mistakes} · hints used ${state.hintsUsed}`,
    state.mode === 'timed'
      ? `Time left ${formatClock(state.timeLeft)} of ${formatClock(sc.seconds)}`
      : `Zen time ${formatClock(state.elapsed)}`,
  ];
  lines.forEach((ln, i) => text(ctx, ln, W / 2, card.y + 162 + i * 30, 19, i === 0 ? GOLD : DIM, 'center', i === 0 ? 700 : 400));
  // What you found, read back.
  text(ctx, 'You spotted:', W / 2, card.y + 262, 16, DIM);
  sc.diffs.forEach((d, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    text(ctx, `✓ ${d.label}`, card.x + 52 + col * 330, card.y + 292 + row * 26, 15, '#d8c9ec', 'left', 400);
  });
  const btnY = card.y + card.h - 76;
  const hasNext = state.sceneIndex + 1 < SCENES.length;
  if (hasNext) {
    addButton(W / 2 - 330, btnY, 210, 54, 'Next scene ▸', () => startScene(state.sceneIndex + 1), { primary: true, size: 20 });
  } else {
    addButton(W / 2 - 330, btnY, 210, 54, 'Gallery', () => { state.screen = 'gallery'; }, { primary: true, size: 20 });
  }
  addButton(W / 2 - 104, btnY, 208, 54, 'Replay', () => startScene(state.sceneIndex), { size: 20 });
  addButton(W / 2 + 120, btnY, 210, 54, 'Gallery', () => { state.screen = 'gallery'; }, { size: 20 });
}

function drawTimeUpOverlay() {
  const sc = scene();
  const card = overlayCard(560, 420);
  text(ctx, 'Time up!', W / 2, card.y + 60, 44, '#ff9f8a');
  text(ctx, `You found ${state.found.size} of ${sc.diffs.length} in ${sc.name}.`,
    W / 2, card.y + 108, 20, INK, 'center', 400);
  const missed = sc.diffs.filter((d) => !state.found.has(d.id));
  text(ctx, 'Still hiding:', W / 2, card.y + 150, 16, DIM);
  missed.slice(0, 5).forEach((d, i) => {
    text(ctx, `· ${d.label}`, W / 2, card.y + 182 + i * 27, 17, '#d8c9ec', 'center', 400);
  });
  if (missed.length > 5) {
    text(ctx, `…and ${missed.length - 5} more`, W / 2, card.y + 182 + 5 * 27, 16, DIM, 'center', 400);
  }
  const btnY = card.y + card.h - 78;
  addButton(W / 2 - 256, btnY, 240, 54, 'Try again', () => startScene(state.sceneIndex), { primary: true, size: 20 });
  addButton(W / 2 + 16, btnY, 240, 54, 'Gallery', () => { state.screen = 'gallery'; }, { size: 20 });
}

function totalStars() {
  return SCENES.reduce((sum, s) => sum + (progress.stars[s.id] ?? 0), 0);
}

function drawTitle() {
  text(ctx, 'MARMALADE HARBOR', W / 2, 74, 64, INK);
  text(ctx, 'S P O T   T H E   D I F F E R E N C E', W / 2, 122, 24, GOLD);
  text(ctx, `Eight hand-drawn scenes · ${TOTAL_DIFFS} differences · timed or zen`,
    W / 2, 154, 18, DIM, 'center', 400);
  // A live preview: the harbor, both pictures, three finds marked.
  const pw = 452;
  const ph = (pw * PANEL_H) / PANEL_W;
  const py = 182;
  drawPicture(0, 0, W / 2 - pw - 14, py, pw, ph, state.clock);
  drawPicture(0, 1, W / 2 + 14, py, pw, ph, state.clock);
  const scale = pw / PANEL_W;
  for (const d of [SCENES[0].diffs[0], SCENES[0].diffs[3], SCENES[0].diffs[4]]) {
    for (const px of [W / 2 - pw - 14, W / 2 + 14]) {
      ring(ctx, px + d.x * scale, py + d.y * scale, Math.max(17, d.r * 0.78 * scale), '#ffffff', 5);
      ring(ctx, px + d.x * scale, py + d.y * scale, Math.max(17, d.r * 0.78 * scale), '#2fbf71', 3);
    }
  }
  fillRR(ctx, W / 2 - 190, py + ph - 46, 380, 38, 19, 'rgba(24,15,42,.85)');
  text(ctx, 'FOUND 3 OF 7 · 4 LEFT', W / 2, py + ph - 26, 21, INK);
  const nextScene = Math.min(progress.unlocked - 1, SCENES.length - 1);
  addButton(W / 2 - 330, 600, 210, 58, progress.unlocked > 1 ? 'Continue ▸' : 'Play ▸',
    () => startScene(nextScene), { primary: true, size: 22 });
  addButton(W / 2 - 104, 600, 208, 58, 'Gallery', () => { state.screen = 'gallery'; sfx.click(); }, { size: 21 });
  addButton(W / 2 + 120, 600, 210, 58, 'How to play', () => { state.screen = 'help'; sfx.click(); }, { size: 21 });
  addButton(24, 664, 220, 44, state.mode === 'timed' ? 'Mode: Timed' : 'Mode: Zen',
    () => toggleMode(), { size: 18 });
  addButton(W - 244, 664, 220, 44, isMuted() ? 'Sound: Off' : 'Sound: On',
    () => toggleMute(), { size: 18 });
  text(ctx, `★ ${totalStars()} of ${SCENES.length * 3} stars earned`, W / 2, 686, 17, DIM);
}

function drawGallery() {
  text(ctx, 'Scene Gallery', 24, 48, 40, INK, 'left');
  text(ctx, `★ ${totalStars()} / ${SCENES.length * 3} · finish a scene to unlock the next`,
    24, 84, 17, DIM, 'left', 400);
  addButton(W - 470, 24, 220, 48, state.mode === 'timed' ? 'Mode: Timed' : 'Mode: Zen',
    () => toggleMode(), { size: 18 });
  addButton(W - 234, 24, 210, 48, '‹ Title', () => { state.screen = 'title'; sfx.click(); }, { size: 19 });
  const cardW = 296;
  const cardH = 272;
  SCENES.forEach((sc, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 24 + col * (cardW + 16);
    const y = 112 + row * (cardH + 18);
    const locked = i >= progress.unlocked;
    const hot = hover.x >= x && hover.x <= x + cardW && hover.y >= y && hover.y <= y + cardH && !locked;
    ctx.save();
    if (hot) { ctx.shadowColor = 'rgba(255,180,84,.5)'; ctx.shadowBlur = 20; }
    fillRR(ctx, x, y, cardW, cardH, 16, hot ? '#3d2860' : '#2c1c47');
    ctx.restore();
    ctx.strokeStyle = hot ? GOLD : 'rgba(255,214,150,.3)';
    ctx.lineWidth = hot ? 2.6 : 1.6;
    rr(ctx, x, y, cardW, cardH, 16);
    ctx.stroke();
    // Thumbnail.
    ctx.save();
    rr(ctx, x + 12, y + 12, cardW - 24, 176, 10);
    ctx.clip();
    ctx.drawImage(thumbnail(i), x + 12, y + 12, cardW - 24, 176);
    if (locked) {
      ctx.fillStyle = 'rgba(20,12,36,.72)';
      ctx.fillRect(x + 12, y + 12, cardW - 24, 176);
    }
    ctx.restore();
    if (locked) {
      text(ctx, '🔒', x + cardW / 2, y + 92, 44, INK);
      text(ctx, 'Finish the scene before', x + cardW / 2, y + 136, 16, DIM, 'center', 400);
    }
    text(ctx, `${i + 1}. ${sc.name}`, x + 16, y + 212, 20, locked ? DIM : INK, 'left');
    text(ctx, `${sc.diffs.length} differences · ${formatClock(sc.seconds)}`,
      x + 16, y + 238, 15, DIM, 'left', 400);
    const earned = progress.stars[sc.id] ?? 0;
    for (let s = 0; s < 3; s++) {
      star(ctx, x + cardW - 76 + s * 30, y + 254, 12, s < earned ? '#ffd166' : '#55406e');
    }
    if (progress.best[sc.id]) {
      text(ctx, `best ${progress.best[sc.id]}`, x + 16, y + 256, 14, GOLD, 'left', 400);
    }
    buttons.push({
      x, y, w: cardW, h: cardH, label: sc.name, disabled: locked,
      action: () => { if (!locked) startScene(i); },
    });
  });
}

function drawHelp() {
  text(ctx, 'How to play', W / 2, 64, 44, INK);
  const card = { x: 240, y: 104, w: 800, h: 500 };
  fillRR(ctx, card.x, card.y, card.w, card.h, 20, '#2c1c47');
  ctx.strokeStyle = 'rgba(255,214,150,.4)';
  ctx.lineWidth = 2;
  rr(ctx, card.x, card.y, card.w, card.h, 20);
  ctx.stroke();
  const rows = [
    ['Two pictures, almost twins', 'Each scene shows the same picture twice — with a handful of quiet changes in the right one: a colour swapped, an object missing, a sign rewritten.'],
    ['Click either picture', 'Spot a change and click it in whichever picture you like. A green ring and a check mark it on both. Clicking a found one again costs nothing.'],
    ['Misses cost you', 'A wrong click loses 25 points and, in timed mode, 5 seconds. Three hints per scene pulse an amber ring around a hiding difference (−50 points each).'],
    ['Streaks and stars', 'Finds in a row build a streak worth bonus points. Finish clean and quick for three stars, and unlock the next scene.'],
    ['Timed or zen', 'Timed mode races the clock shown for each scene. Zen mode counts up, never ends, and is for slow Sunday looking.'],
    ['Keys', 'Arrows move a crosshair (Tab swaps picture), Enter marks it, H hints, P or Esc pauses, M mutes. Touch works too.'],
  ];
  rows.forEach(([head, body], i) => {
    const y = card.y + 48 + i * 76;
    circle(ctx, card.x + 44, y, 17, GOLD);
    text(ctx, String(i + 1), card.x + 44, y + 1, 18, '#3a2410');
    text(ctx, head, card.x + 78, y - 12, 20, INK, 'left');
    // Wrap the body by hand at a comfortable width.
    const words = body.split(' ');
    let lineText = '';
    let ly = y + 14;
    ctx.font = '400 16px "Trebuchet MS","Segoe UI",system-ui,sans-serif';
    for (const word of words) {
      if (ctx.measureText(`${lineText} ${word}`).width > card.w - 120 && lineText) {
        text(ctx, lineText, card.x + 78, ly, 16, DIM, 'left', 400);
        ly += 21;
        lineText = word;
      } else {
        lineText = lineText ? `${lineText} ${word}` : word;
      }
    }
    if (lineText) text(ctx, lineText, card.x + 78, ly, 16, DIM, 'left', 400);
  });
  addButton(W / 2 - 330, 628, 210, 54, '‹ Title', () => { state.screen = 'title'; sfx.click(); }, { size: 20 });
  addButton(W / 2 - 104, 628, 208, 54, 'Gallery', () => { state.screen = 'gallery'; sfx.click(); }, { size: 20 });
  addButton(W / 2 + 120, 628, 210, 54, 'Play ▸', () => startScene(0), { primary: true, size: 20 });
}

// ------------------------------------------------------------------- input
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  hover = toLogical(event);
});

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  canvas.focus();
  sfx.unlock();
  const pos = toLogical(event);
  hover = pos;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (b.disabled) continue;
    if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (state.screen === 'play' && state.phase === 'playing') {
    for (let side = 0; side < 2; side++) {
      const panel = PANELS[side];
      if (pos.x >= panel.x && pos.x <= panel.x + PANEL_W && pos.y >= panel.y && pos.y <= panel.y + PANEL_H) {
        state.crosshair.panel = side;
        state.crosshair.x = pos.x - panel.x;
        state.crosshair.y = pos.y - panel.y;
        guess(side, pos.x - panel.x, pos.y - panel.y);
        return;
      }
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(key)) {
    event.preventDefault();
  }
  sfx.unlock();
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (state.screen !== 'play') {
    if (key === 'Enter' || key === ' ') {
      if (state.screen === 'title') startScene(Math.min(progress.unlocked - 1, SCENES.length - 1));
      else if (state.screen === 'help') state.screen = 'gallery';
    }
    if (key === 'Escape') state.screen = 'title';
    return;
  }
  if (key === 'p' || key === 'P' || key === 'Escape') { togglePause(); return; }
  if (state.phase === 'won' && (key === 'n' || key === 'N' || key === 'Enter')) {
    if (state.sceneIndex + 1 < SCENES.length) startScene(state.sceneIndex + 1);
    else state.screen = 'gallery';
    return;
  }
  if ((state.phase === 'won' || state.phase === 'timeup') && (key === 'r' || key === 'R')) {
    startScene(state.sceneIndex);
    return;
  }
  if (state.phase !== 'playing') return;
  const step = event.shiftKey ? 42 : 16;
  const ch = state.crosshair;
  if (key.startsWith('Arrow')) {
    ch.visible = true;
    if (key === 'ArrowLeft') ch.x -= step;
    if (key === 'ArrowRight') ch.x += step;
    if (key === 'ArrowUp') ch.y -= step;
    if (key === 'ArrowDown') ch.y += step;
    ch.x = Math.max(8, Math.min(PANEL_W - 8, ch.x));
    ch.y = Math.max(8, Math.min(PANEL_H - 8, ch.y));
  } else if (key === 'Tab') {
    ch.visible = true;
    ch.panel = 1 - ch.panel;
  } else if (key === 'Enter' || key === ' ') {
    ch.visible = true;
    guess(ch.panel, ch.x, ch.y);
  } else if (key === 'h' || key === 'H') {
    useHint();
  }
});

// -------------------------------------------------------------------- loop
function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.frozen) {
    state.clock += dt;
    if (state.screen === 'play' && state.phase === 'playing') {
      state.elapsed += dt;
      if (state.mode === 'timed') {
        state.timeLeft -= dt;
        const whole = Math.ceil(state.timeLeft);
        if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
          state.lastTickSecond = whole;
          sfx.tick();
        }
        if (state.timeLeft <= 0) timeUp();
      }
    }
  }
  buttons = [];
  drawBackground();
  if (state.screen === 'title') drawTitle();
  else if (state.screen === 'gallery') drawGallery();
  else if (state.screen === 'help') drawHelp();
  else drawPlay();
  requestAnimationFrame(frame);
}

// ------------------------------------------------- screenshot / test setup
// ?shot=play|hint|gallery|win|title|help|pause|timeup poses the game for a
// screenshot: a fixed clock, a partly-found scene, no timer running.
function poseForShot(kind) {
  state.clock = 1.2;
  if (kind === 'gallery') {
    progress.unlocked = SCENES.length;
    progress.stars = { 'harbor-dawn': 3, greenhouse: 2, bakery: 3, 'train-platform': 1 };
    progress.best = { 'harbor-dawn': 940, greenhouse: 720, bakery: 1010 };
    state.screen = 'gallery';
    return;
  }
  if (kind === 'title' || kind === 'help') {
    state.screen = kind;
    return;
  }
  if (kind === 'hint') {
    startScene(1, 'timed');
    state.found = new Set(['tulip', 'watering-can']);
    state.score = 265;
    state.streak = 2;
    state.timeLeft = 104;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintId = 'butterfly';
    state.hintUntil = state.clock + 99;
    showMessage('Hint: look inside the amber ring. 2 hints left.', 99);
    return;
  }
  startScene(0, 'timed');
  if (kind === 'win') {
    state.found = new Set(scene().diffs.map((d) => d.id));
    state.score = 865;
    state.bestStreak = 5;
    state.mistakes = 1;
    state.hintsUsed = 1;
    state.hintsLeft = 2;
    state.timeLeft = 63;
    state.phase = 'won';
    state.earnedStars = 2;
    state.timeBonus = 126;
    state.score += state.timeBonus;
    showMessage('', 0);
    return;
  }
  state.found = new Set(['sail', 'cafe-sign', 'dock-cat']);
  state.score = 345;
  state.streak = 3;
  state.bestStreak = 3;
  state.timeLeft = 97;
  state.lastFoundId = 'sail';
  state.lastFoundAt = state.clock - 10;
  showMessage('+130 — the big sail changed colour. 4 to go.', 99);
  if (kind === 'pause') state.phase = 'paused';
  if (kind === 'timeup') {
    state.timeLeft = 0;
    state.phase = 'timeup';
  }
}

if (shotMode) poseForShot(shotMode);
requestAnimationFrame(frame);

// A small, honest hook for automated play-testing: read the state, start a
// scene, make a guess at panel coordinates, press a labelled button.
window.__game = {
  version: 'marmalade-harbor-1',
  sceneCount: SCENES.length,
  totalDiffs: TOTAL_DIFFS,
  state: () => ({
    screen: state.screen,
    phase: state.phase,
    sceneIndex: state.sceneIndex,
    sceneId: scene().id,
    mode: state.mode,
    found: [...state.found],
    foundCount: state.found.size,
    total: scene().diffs.length,
    score: state.score,
    streak: state.streak,
    mistakes: state.mistakes,
    hintsLeft: state.hintsLeft,
    timeLeft: state.timeLeft,
    elapsed: state.elapsed,
    earnedStars: state.earnedStars,
    unlocked: progress.unlocked,
    stars: { ...progress.stars },
    muted: isMuted(),
    message: state.message,
  }),
  diffs: () => scene().diffs.map((d) => ({ ...d, found: state.found.has(d.id) })),
  scenes: () => SCENES.map((s) => ({ id: s.id, name: s.name, diffs: s.diffs.length, seconds: s.seconds })),
  buttons: () => buttons.map((b) => ({
    label: b.label, x: b.x, y: b.y, w: b.w, h: b.h, disabled: Boolean(b.disabled),
  })),
  startScene: (index, mode) => { state.frozen = false; startScene(index, mode); },
  guess: (panel, x, y) => guess(panel, x, y),
  hint: () => useHint(),
  pause: () => togglePause(),
  setTimeLeft: (seconds) => { state.timeLeft = seconds; },
  clickButton: (label) => {
    const b = [...buttons].reverse().find((item) => item.label === label && !item.disabled);
    if (!b) return false;
    b.action();
    return true;
  },
};
