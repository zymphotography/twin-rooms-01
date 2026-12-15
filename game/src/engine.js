// engine.js — the hunt itself: state, marking, timer, scoring.
// No drawing lives here; render.js reads this state, main.js feeds it
// clicks and keys. A mark is judged against the scene's difference
// list in panel fractions, so either picture can be clicked.

import { SCENES } from './scenes.js';

export const HINTS_PER_GAME = 5;

export function newGame() {
  return {
    sceneIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_GAME,
    totalFound: 0,
    finished: false,
    scene: null,
  };
}

export function startScene(game, index) {
  const def = SCENES[index];
  game.sceneIndex = index;
  game.streak = 0;
  game.scene = {
    def,
    found: new Set(),
    timeLeft: def.time,
    state: 'playing',        // playing | cleared | timeup
    message: def.blurb,
    hintId: null,
    hintUntil: 0,
    wrongAt: null,           // {panel, x, y, until} for the red cross
    lastFoundAt: 0,
    clearedBonus: 0,
  };
  return game.scene;
}

export function remaining(scene) {
  return scene.def.diffs.length - scene.found.size;
}

// Judge one mark at panel fractions (x, y). Returns what happened so
// the caller can play the right sound: 'found' | 'again' | 'wrong' | 'idle'.
export function mark(game, x, y, now) {
  const s = game.scene;
  if (!s || s.state !== 'playing') return 'idle';
  let nearest = null, nearestDist = Infinity;
  for (const d of s.def.diffs) {
    const dist = Math.hypot(d.x - x, (d.y - y) * 1.16);
    if (dist < nearestDist) { nearestDist = dist; nearest = d; }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (s.found.has(nearest.id)) {
      s.message = 'Already circled — ' + nearest.label + '.';
      return 'again';
    }
    s.found.add(nearest.id);
    game.totalFound++;
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = 100 + (game.streak - 1) * 25;
    game.score += gained;
    s.lastFoundAt = now;
    if (s.hintId === nearest.id) s.hintId = null;
    if (remaining(s) === 0) {
      s.state = 'cleared';
      s.clearedBonus = Math.round(s.timeLeft) * 2;
      game.score += s.clearedBonus;
      s.message = game.sceneIndex === SCENES.length - 1
        ? 'Every room solved. The twins can rest.'
        : 'Room cleared — +' + s.clearedBonus + ' for the time to spare.';
      if (game.sceneIndex === SCENES.length - 1) game.finished = true;
    } else {
      s.message = 'Found: ' + nearest.label + '  (+' + gained + ')';
    }
    return 'found';
  }
  game.mistakes++;
  game.streak = 0;
  game.score = Math.max(0, game.score - 30);
  s.timeLeft = Math.max(0, s.timeLeft - 5);
  s.message = 'Nothing differs there. −5 seconds.';
  return 'wrong';
}

// Spend a hint: ring one unfound difference on both pictures for a
// few seconds. Costs points, never time.
export function useHint(game, now) {
  const s = game.scene;
  if (!s || s.state !== 'playing') return false;
  if (game.hintsLeft <= 0) { s.message = 'No hints left — trust your eyes.'; return false; }
  const unfound = s.def.diffs.filter(d => !s.found.has(d.id));
  if (!unfound.length) return false;
  // Hint the difference the player has had longest to miss: the first
  // unfound in list order keeps hints honest and predictable.
  s.hintId = unfound[0].id;
  s.hintUntil = now + 2800;
  game.hintsLeft--;
  game.score = Math.max(0, game.score - 150);
  s.message = 'A hint rings one difference. −150 points.';
  return true;
}

// Advance the clock; returns true on the frame time runs out.
export function tick(game, dt) {
  const s = game.scene;
  if (!s || s.state !== 'playing') return false;
  s.timeLeft -= dt;
  if (s.timeLeft <= 0) {
    s.timeLeft = 0;
    s.state = 'timeup';
    s.message = 'Time. ' + remaining(s) + ' difference' + (remaining(s) === 1 ? '' : 's') +
      ' stayed hidden — retry the room or move on.';
    return true;
  }
  return false;
}

export function grade(game) {
  const total = SCENES.reduce((n, s) => n + s.diffs.length, 0);
  const share = game.totalFound / total;
  if (share === 1 && game.mistakes <= 3) return 'Master of Twins';
  if (share === 1) return 'Sharp-Eyed Keeper';
  if (share >= .75) return 'Careful Observer';
  if (share >= .5) return 'Room Wanderer';
  return 'Still Squinting';
}
