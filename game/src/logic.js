// Pure game rules for Paws & Pastries: no DOM, no canvas, fully testable.
// A scene is { id, title, seconds, diffs: [{id,x,y,r,label}] } in the
// 560x420 picture coordinate space shared by both panels.

export const WRONG_PENALTY_SECONDS = 5;
export const WRONG_PENALTY_POINTS = 40;
export const HINT_COST_POINTS = 60;
export const BASE_FIND_POINTS = 120;
export const STREAK_STEP_POINTS = 30;

export function createGame(scene) {
  return {
    sceneId: scene.id,
    total: scene.diffs.length,
    foundIds: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    timeLeft: scene.seconds,
    timeTotal: scene.seconds,
    status: 'playing', // 'playing' | 'paused' | 'won' | 'lost'
    lastHintId: null,
  };
}

export function remainingCount(state) {
  return state.total - state.foundIds.length;
}

export function isFound(state, diffId) {
  return state.foundIds.includes(diffId);
}

// Nearest unfound difference whose ring contains the point, or null.
// A generous radius keeps clicks fair on small details.
export function hitDifference(scene, state, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    if (isFound(state, diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

// Apply one click. Returns an event describing what happened so the
// renderer can play the right sound, marker and message.
export function applyClick(scene, state, x, y) {
  if (state.status !== 'playing') return { kind: 'ignored' };
  const diff = hitDifference(scene, state, x, y);
  if (diff) {
    state.foundIds.push(diff.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = BASE_FIND_POINTS + (state.streak - 1) * STREAK_STEP_POINTS;
    state.score += points;
    if (state.lastHintId === diff.id) state.lastHintId = null;
    const won = remainingCount(state) === 0;
    if (won) {
      state.status = 'won';
      state.score += Math.round(state.timeLeft) * 4; // time bonus
    }
    return { kind: 'found', diff, points, streak: state.streak, won };
  }
  state.streak = 0;
  state.mistakes += 1;
  state.score = Math.max(0, state.score - WRONG_PENALTY_POINTS);
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SECONDS);
  if (state.timeLeft <= 0) state.status = 'lost';
  return { kind: 'wrong', x, y, lost: state.status === 'lost' };
}

// Spend a hint: returns the unfound difference nearest the picture
// centre (a fair, deterministic choice), or null when none is left.
export function applyHint(scene, state) {
  if (state.status !== 'playing' || state.hintsLeft <= 0) return null;
  const unfound = scene.diffs.filter((d) => !isFound(state, d.id));
  if (unfound.length === 0) return null;
  unfound.sort(
    (a, b) =>
      Math.hypot(a.x - 280, a.y - 210) - Math.hypot(b.x - 280, b.y - 210),
  );
  const diff = unfound[0];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST_POINTS);
  state.lastHintId = diff.id;
  return diff;
}

// Advance the clock by dt seconds; returns true on the tick it runs out.
export function tickClock(state, dt) {
  if (state.status !== 'playing') return false;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.status = 'lost';
    return true;
  }
  return false;
}

// 1–3 stars: finishing at all earns one; clean, hint-light play earns more.
export function starRating(state) {
  if (state.status !== 'won') return 0;
  let stars = 1;
  if (state.mistakes <= 3 && state.hintsUsed <= 2) stars = 2;
  if (state.mistakes === 0 && state.hintsUsed === 0) stars = 3;
  return stars;
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
