// Automated checks for Paws & Pastries rules and scene data.
// Run: node tests/logic.test.mjs
import assert from 'node:assert/strict';
import { SCENES, PICTURE_W, PICTURE_H } from '../game/src/scenes.js';
import {
  createGame, applyClick, applyHint, tickClock, remainingCount,
  starRating, formatClock,
} from '../game/src/logic.js';

let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks += 1; };

// Scene data sanity: four scenes, seven fair differences each, in bounds.
ok(SCENES.length === 4, 'four scenes');
for (const scene of SCENES) {
  ok(scene.diffs.length === 7, `${scene.title} has 7 differences`);
  ok(typeof scene.paint === 'function', `${scene.title} has a painter`);
  const ids = new Set(scene.diffs.map((d) => d.id));
  ok(ids.size === 7, `${scene.title} diff ids unique`);
  for (const d of scene.diffs) {
    ok(d.x > 0 && d.x < PICTURE_W && d.y > 0 && d.y < PICTURE_H, `${d.id} in bounds`);
    ok(d.r >= 24 && d.r <= 56, `${d.id} click radius fair`);
    ok(d.label.length > 3, `${d.id} labelled`);
  }
  // No two differences overlap so closely that a click is ambiguous.
  for (let i = 0; i < scene.diffs.length; i++) {
    for (let j = i + 1; j < scene.diffs.length; j++) {
      const a = scene.diffs[i];
      const b = scene.diffs[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      ok(dist > Math.min(a.r, b.r), `${a.id}/${b.id} not overlapping`);
    }
  }
}

// A full winning run on every scene by clicking each difference centre.
for (const scene of SCENES) {
  const state = createGame(scene);
  ok(remainingCount(state) === 7, 'starts with 7 remaining');
  scene.diffs.forEach((diff, i) => {
    const event = applyClick(scene, state, diff.x, diff.y);
    ok(event.kind === 'found', `click finds ${diff.id}`);
    ok(remainingCount(state) === 6 - i, 'counter decrements');
  });
  ok(state.status === 'won', `${scene.title} won`);
  ok(state.score > 7 * 120, 'streak + time bonus scored');
  ok(starRating(state) === 3, 'flawless run earns 3 stars');
  ok(applyClick(scene, state, 10, 10).kind === 'ignored', 'no clicks after win');
}

// Wrong clicks cost time and points and break the streak.
{
  const scene = SCENES[0];
  const state = createGame(scene);
  applyClick(scene, state, scene.diffs[0].x, scene.diffs[0].y);
  const before = state.timeLeft;
  const event = applyClick(scene, state, 280, 405);
  ok(event.kind === 'wrong', 'empty floor is a wrong click');
  ok(state.timeLeft === before - 5, 'wrong click costs 5 seconds');
  ok(state.streak === 0 && state.mistakes === 1, 'streak reset, mistake counted');
}

// Hints: three per scene, each points at an unfound difference.
{
  const scene = SCENES[1];
  const state = createGame(scene);
  for (let i = 0; i < 3; i++) {
    const diff = applyHint(scene, state);
    ok(diff && !state.foundIds.includes(diff.id), 'hint targets unfound diff');
    applyClick(scene, state, diff.x, diff.y);
  }
  ok(applyHint(scene, state) === null, 'fourth hint refused');
  ok(state.hintsUsed === 3, 'hints counted');
}

// Clock: runs out, loses, and pauses do not tick.
{
  const state = createGame(SCENES[2]);
  ok(tickClock(state, 10) === false, 'clock ticks');
  state.status = 'paused';
  const left = state.timeLeft;
  tickClock(state, 10);
  ok(state.timeLeft === left, 'paused clock holds');
  state.status = 'playing';
  ok(tickClock(state, 9999) === true, 'clock expiry reported');
  ok(state.status === 'lost', 'expiry loses');
  ok(starRating(state) === 0, 'a loss earns no stars');
}

ok(formatClock(150) === '2:30', 'clock format 2:30');
ok(formatClock(61) === '1:01', 'clock format 1:01');
ok(formatClock(0) === '0:00', 'clock format 0:00');

console.log(`all ${checks} checks passed`);
