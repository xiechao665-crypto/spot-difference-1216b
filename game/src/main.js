// Paws & Pastries — renderer, input, markers, particles, screenshot staging.
// Both panels repaint every frame from the same clock, so animated steam,
// snow and bubbles match exactly; only the seven listed details differ.

import { SCENES, PICTURE_W, PICTURE_H } from './scenes.js';
import {
  createGame, applyClick, applyHint, tickClock, remainingCount,
  starRating, formatClock,
} from './logic.js';
import { playFound, playWrong, playHint, playWin, playLose } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvasLeft = $('canvas-left');
const canvasRight = $('canvas-right');
const ctxLeft = canvasLeft.getContext('2d');
const ctxRight = canvasRight.getContext('2d');

let sceneIndex = 0;
let scene = SCENES[0];
let state = createGame(scene);
let particles = [];
let wrongMarks = [];
let hintPulseUntil = 0;
let cursor = { panel: 0, x: 280, y: 210, visible: false };
let startedAt = performance.now();
let lastFrame = performance.now();
const bestStars = SCENES.map(() => 0);

// ------------------------------------------------------------ scene tabs
const tabsEl = $('scene-tabs');
SCENES.forEach((s, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'scene-tab';
  btn.dataset.index = String(i);
  btn.addEventListener('click', () => startScene(i));
  tabsEl.appendChild(btn);
});

function refreshTabs() {
  [...tabsEl.children].forEach((btn, i) => {
    btn.classList.toggle('active', i === sceneIndex);
    const stars = bestStars[i]
      ? `<span class="tab-stars">${'★'.repeat(bestStars[i])}</span>`
      : '';
    btn.innerHTML = `${i + 1}. ${SCENES[i].title}${stars}`;
  });
}

function setMessage(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

function startScene(index) {
  sceneIndex = index;
  scene = SCENES[index];
  state = createGame(scene);
  particles = [];
  wrongMarks = [];
  hintPulseUntil = 0;
  cursor.visible = false;
  $('overlay').hidden = true;
  $('btn-pause').textContent = 'Pause';
  setMessage(
    `Find all ${state.total} differences in “${scene.title}”. ` +
    'Click either picture — wrong clicks cost 5 seconds.',
  );
  refreshTabs();
  refreshHud();
}

function refreshHud() {
  $('hud-scene').textContent = scene.title;
  $('hud-remaining').textContent = String(remainingCount(state));
  $('hud-total').textContent = String(state.total);
  $('hud-found').textContent = `${state.foundIds.length} found`;
  $('hud-score').textContent = String(state.score);
  $('hud-streak').textContent = state.streak > 1 ? `×${state.streak}` : '—';
  $('hud-time').textContent = formatClock(state.timeLeft);
  $('hint-count').textContent = `(${state.hintsLeft})`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.status !== 'playing';
  const frac = Math.max(0, state.timeLeft / state.timeTotal);
  $('timebar-fill').style.width = `${frac * 100}%`;
  document.querySelector('.timer-chip').classList.toggle(
    'low', state.timeLeft <= 30 && state.status === 'playing',
  );
}

// --------------------------------------------------------------- drawing
function drawRing(c, x, y, r, color, width, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,248,234,.95)';
  c.lineWidth = width + 4;
  c.stroke();
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
  c.restore();
}

function drawPanel(c, changed, t, panelIndex) {
  c.clearRect(0, 0, PICTURE_W, PICTURE_H);
  scene.paint(c, changed, t);
  // rings on every found difference, mirrored on both panels
  for (const diff of scene.diffs) {
    if (!state.foundIds.includes(diff.id)) continue;
    const pulse = 1 + Math.sin(t * 3 + diff.x) * 0.04;
    drawRing(c, diff.x, diff.y, Math.min(diff.r, 34) * pulse, '#d9552c', 4.5);
    c.save();
    c.fillStyle = '#1f7a6d';
    c.beginPath();
    c.arc(diff.x + Math.min(diff.r, 34) * 0.72, diff.y - Math.min(diff.r, 34) * 0.72, 10, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#fff8ea';
    c.lineWidth = 2.5;
    c.stroke();
    c.strokeStyle = '#fff8ea';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    const bx = diff.x + Math.min(diff.r, 34) * 0.72;
    const by = diff.y - Math.min(diff.r, 34) * 0.72;
    c.beginPath();
    c.moveTo(bx - 4.5, by);
    c.lineTo(bx - 1, by + 4);
    c.lineTo(bx + 5, by - 4.5);
    c.stroke();
    c.restore();
  }
  // hint pulse on one unfound difference
  if (state.lastHintId && performance.now() < hintPulseUntil) {
    const diff = scene.diffs.find((d) => d.id === state.lastHintId);
    if (diff && !state.foundIds.includes(diff.id)) {
      const phase = (performance.now() % 900) / 900;
      drawRing(c, diff.x, diff.y, 18 + phase * 30, '#f2b234', 4, 1 - phase * 0.75);
      drawRing(c, diff.x, diff.y, 16, '#f2b234', 3.5, 0.95);
    }
  }
  // fading crosses where wrong clicks landed (this panel only)
  const now = performance.now();
  for (const mark of wrongMarks) {
    if (mark.panel !== panelIndex) continue;
    const age = (now - mark.at) / 900;
    if (age >= 1) continue;
    c.save();
    c.globalAlpha = 1 - age;
    c.strokeStyle = '#c0392b';
    c.lineWidth = 5;
    c.lineCap = 'round';
    const r = 13;
    c.beginPath();
    c.moveTo(mark.x - r, mark.y - r);
    c.lineTo(mark.x + r, mark.y + r);
    c.moveTo(mark.x + r, mark.y - r);
    c.lineTo(mark.x - r, mark.y + r);
    c.stroke();
    c.restore();
  }
  // keyboard cursor ring
  if (cursor.visible && cursor.panel === panelIndex && state.status === 'playing') {
    drawRing(c, cursor.x, cursor.y, 26, '#1f7a6d', 3.5, 0.95);
    c.save();
    c.fillStyle = '#1f7a6d';
    c.beginPath();
    c.arc(cursor.x, cursor.y, 3.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  // confetti bursts on finds
  for (const p of particles) {
    if (p.panel !== panelIndex) continue;
    c.save();
    c.globalAlpha = Math.max(0, 1 - p.age / p.life);
    c.fillStyle = p.color;
    c.beginPath();
    c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  if (state.status === 'paused') {
    c.save();
    c.fillStyle = 'rgba(61,43,31,.55)';
    c.fillRect(0, 0, PICTURE_W, PICTURE_H);
    c.fillStyle = '#fff8ea';
    c.font = 'bold 40px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('Paused', PICTURE_W / 2, PICTURE_H / 2);
    c.restore();
  }
}

function burst(x, y) {
  const colors = ['#d9552c', '#f2b234', '#1f7a6d', '#e87aa1', '#4a90c9'];
  for (const panel of [0, 1]) {
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 130;
      particles.push({
        panel, x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 60,
        size: 2.5 + Math.random() * 3.5,
        color: colors[i % colors.length],
        age: 0,
        life: 0.75 + Math.random() * 0.4,
      });
    }
  }
}

// ------------------------------------------------------------------ play
function showOverlay(won) {
  const stars = starRating(state);
  if (won) bestStars[sceneIndex] = Math.max(bestStars[sceneIndex], stars);
  $('overlay-stars').innerHTML = won
    ? '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`
    : '<span class="dim">★★★</span>';
  $('overlay-title').textContent = won
    ? (sceneIndex === SCENES.length - 1 ? 'Final scene complete!' : 'Scene complete!')
    : 'Time ran out';
  const left = remainingCount(state);
  $('overlay-text').textContent = won
    ? `All ${state.total} differences found in “${scene.title}” with ` +
      `${formatClock(state.timeLeft)} to spare. Score ${state.score}` +
      (state.mistakes === 0 && state.hintsUsed === 0
        ? ' — a flawless hunt, no mistakes, no hints!'
        : ` · ${state.mistakes} wrong click${state.mistakes === 1 ? '' : 's'}` +
          ` · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used.`)
    : `${left} difference${left === 1 ? '' : 's'} still hiding in “${scene.title}”. ` +
      `You found ${state.foundIds.length} of ${state.total} for ${state.score} points.`;
  $('btn-overlay-main').textContent = won
    ? (sceneIndex === SCENES.length - 1 ? 'Back to the café' : 'Next scene')
    : 'Try again';
  $('overlay').hidden = false;
  refreshTabs();
}

function handleMark(panel, x, y) {
  const event = applyClick(scene, state, x, y);
  if (event.kind === 'found') {
    burst(event.diff.x, event.diff.y);
    playFound(event.streak);
    const left = remainingCount(state);
    setMessage(
      left === 0
        ? `Found ${event.diff.label} — that's all of them!`
        : `Found ${event.diff.label}! +${event.points} points` +
          (event.streak > 1 ? ` · streak ×${event.streak}` : '') +
          ` · ${left} remaining.`,
      'good',
    );
    if (event.won) {
      playWin();
      showOverlay(true);
    }
  } else if (event.kind === 'wrong') {
    wrongMarks.push({ panel, x, y, at: performance.now() });
    playWrong();
    setMessage('Not a difference — 5 seconds gone. Keep looking…', 'bad');
    if (event.lost) {
      playLose();
      showOverlay(false);
    }
  }
  refreshHud();
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PICTURE_W,
    y: ((event.clientY - rect.top) / rect.height) * PICTURE_H,
  };
}

[canvasLeft, canvasRight].forEach((canvas, panel) => {
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    cursor.panel = panel;
    cursor.x = x;
    cursor.y = y;
    handleMark(panel, x, y);
  });
});

function useHint() {
  const diff = applyHint(scene, state);
  if (!diff) {
    setMessage(state.hintsLeft <= 0 ? 'No hints left in this scene.' : 'Nothing left to hint at.', 'bad');
    return;
  }
  hintPulseUntil = performance.now() + 2600;
  playHint();
  setMessage(`Hint: watch the golden ring — something near there changed. (−60 points)`);
  refreshHud();
}

function togglePause() {
  if (state.status === 'playing') {
    state.status = 'paused';
    $('btn-pause').textContent = 'Resume';
    setMessage('Paused. Press P or Resume when you are ready.');
  } else if (state.status === 'paused') {
    state.status = 'playing';
    $('btn-pause').textContent = 'Pause';
    setMessage('Back to the hunt!');
  }
  refreshHud();
}

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => startScene(sceneIndex));
$('btn-overlay-again').addEventListener('click', () => startScene(sceneIndex));
$('btn-overlay-main').addEventListener('click', () => {
  if (state.status === 'won') startScene((sceneIndex + 1) % SCENES.length);
  else startScene(sceneIndex);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= String(SCENES.length)) {
    startScene(Number(key) - 1);
    return;
  }
  if (key === 'h') { useHint(); return; }
  if (key === 'p') { togglePause(); return; }
  if (key === 'r') { startScene(sceneIndex); return; }
  if (key === 'tab') {
    event.preventDefault();
    cursor.visible = true;
    cursor.panel = cursor.panel === 0 ? 1 : 0;
    return;
  }
  const step = event.shiftKey ? 26 : 13;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    cursor.visible = true;
    cursor.x = Math.min(PICTURE_W - 8, Math.max(8, cursor.x + moves[key][0]));
    cursor.y = Math.min(PICTURE_H - 8, Math.max(8, cursor.y + moves[key][1]));
    return;
  }
  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    cursor.visible = true;
    handleMark(cursor.panel, cursor.x, cursor.y);
  }
});

// ------------------------------------------------------------ main loop
const changedSet = () => new Set(scene.diffs.map((d) => d.id));

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (tickClock(state, dt)) {
    playLose();
    setMessage('Time ran out!', 'bad');
    showOverlay(false);
  }
  for (const p of particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
  }
  particles = particles.filter((p) => p.age < p.life);
  wrongMarks = wrongMarks.filter((m) => now - m.at < 950);
  const t = (now - startedAt) / 1000;
  drawPanel(ctxLeft, new Set(), t, 0);
  drawPanel(ctxRight, changedSet(), t, 1);
  refreshHud();
  requestAnimationFrame(frame);
}

// ------------------------------------------------- screenshot staging
// ?shot=play|kite|tram|win stages a real mid-game state (found rings,
// several still hiding, remaining counter) for the maker's screenshots.
function stageShot(name) {
  const stage = (index, foundCount, timeLeft, score, streak, message) => {
    startScene(index);
    state.foundIds = scene.diffs.slice(0, foundCount).map((d) => d.id);
    state.timeLeft = timeLeft;
    state.score = score;
    state.streak = streak;
    state.bestStreak = streak;
    if (message) setMessage(message, 'good');
    refreshHud();
  };
  if (name === 'play') {
    stage(0, 3, 107, 430, 3, 'Found the star on the menu! +180 points · streak ×3 · 4 remaining.');
  } else if (name === 'kite') {
    stage(1, 2, 94, 270, 2, 'Found the big kite colours! +150 points · streak ×2 · 5 remaining.');
  } else if (name === 'tram') {
    stage(2, 4, 121, 660, 4, 'Found the cat passenger! +210 points · streak ×4 · 3 remaining.');
  } else if (name === 'win') {
    stage(3, 7, 68, 1240, 7, "Found the treasure chest lid — that's all of them!");
    state.status = 'won';
    state.mistakes = 1;
    showOverlay(true);
    refreshHud();
  }
}

startScene(0);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
requestAnimationFrame(frame);

// Test hook: lets automated checks drive real clicks and read state.
window.__paws = {
  get state() { return state; },
  get scene() { return scene; },
  mark: (panel, x, y) => handleMark(panel, x, y),
  startScene,
  scenes: SCENES,
};
