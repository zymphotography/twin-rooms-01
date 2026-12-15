// main.js — input and the frame loop. Mouse marks either picture,
// arrow keys move a reticle (Tab swaps picture, Enter marks), H asks
// for a hint, L raises the loupe, P pauses, M mutes, R restarts.
// ?shot=cover|hint|train|observatory stages a screenshot scene.

import { SCENES } from './scenes.js';
import { newGame, startScene, mark, useHint, tick } from './engine.js';
import { draw, renderPanels, PANEL, BUTTONS, W, H } from './render.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let game = newGame();
let panels = null;
const view = {
  paused: false,
  loupe: false,
  cursor: null,
  reticle: { visible: false, panel: 0, x: .5, y: .5 },
  showFinal: false,
};

let snapshot = null; // score state on entering a room, for honest retries

function enterScene(index) {
  snapshot = {
    score: game.score, totalFound: game.totalFound,
    mistakes: game.mistakes, hintsLeft: game.hintsLeft,
    bestStreak: game.bestStreak,
  };
  startScene(game, index);
  panels = renderPanels(game.scene.def);
  view.paused = false;
  view.showFinal = false;
}

// Retry restores the room-entry snapshot, so re-finding the same
// differences can never farm score or inflate the found count.
function retryRoom() {
  if (snapshot) Object.assign(game, snapshot);
  const index = game.sceneIndex;
  startScene(game, index);
  panels = renderPanels(game.scene.def);
  view.paused = false;
  view.showFinal = false;
}

function restartAll() {
  game = newGame();
  enterScene(0);
}

function nextRoom() {
  if (game.sceneIndex < SCENES.length - 1) enterScene(game.sceneIndex + 1);
  else { game.finished = true; view.showFinal = true; }
}

function doMark(panel, x, y) {
  const now = performance.now();
  const result = mark(game, x, y, now);
  if (result === 'found') {
    sfx.foundSound(game.streak);
    if (game.scene.state === 'cleared') sfx.clearedSound();
  } else if (result === 'wrong') {
    game.scene.wrongAt = { panel, x, y, until: now + 700 };
    sfx.wrongSound();
  }
}

function doHint() {
  if (useHint(game, performance.now())) sfx.hintSound();
}

let pausedAt = 0;
function togglePause() {
  view.paused = !view.paused;
  if (view.paused) pausedAt = performance.now();
  else if (game.scene.hintId) game.scene.hintUntil += performance.now() - pausedAt;
}

function pressButton(id) {
  if (id === 'pause') { togglePause(); return; }
  if (view.paused) return;
  if (id === 'hint') doHint();
  else if (id === 'loupe') view.loupe = !view.loupe;
  else if (id === 'restart') retryRoom();
  else if (id === 'next') nextRoom();
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

function panelAt(px, py) {
  if (py < PANEL.y || py > PANEL.y + PANEL.h) return null;
  for (const [panel, x0] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    if (px >= x0 && px <= x0 + PANEL.w) {
      return { panel, x: (px - x0) / PANEL.w, y: (py - PANEL.y) / PANEL.h };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', event => {
  const p = toCanvas(event);
  view.cursor = panelAt(p.x, p.y);
});
canvas.addEventListener('pointerleave', () => { view.cursor = null; });

canvas.addEventListener('pointerdown', event => {
  canvas.focus();
  const p = toCanvas(event);
  const button = BUTTONS.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (button) { pressButton(button.id); return; }
  if (view.paused) return;
  const hit = panelAt(p.x, p.y);
  if (hit) doMark(hit.panel, hit.x, hit.y);
});

window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (view.paused && key !== 'p' && key !== 'm') return;
  const step = event.shiftKey ? .012 : .045;
  const r = view.reticle;
  if (key.startsWith('arrow')) {
    r.visible = true;
    if (key === 'arrowleft') r.x = Math.max(0, r.x - step);
    if (key === 'arrowright') r.x = Math.min(1, r.x + step);
    if (key === 'arrowup') r.y = Math.max(0, r.y - step);
    if (key === 'arrowdown') r.y = Math.min(1, r.y + step);
    event.preventDefault();
  } else if (key === 'tab') {
    r.visible = true; r.panel = 1 - r.panel; event.preventDefault();
  } else if ((key === 'enter' || key === ' ') && !view.paused) {
    if (r.visible) doMark(r.panel, r.x, r.y); // first press only raises the reticle
    r.visible = true; event.preventDefault();
  } else if (key === 'h') doHint();
  else if (key === 'l') view.loupe = !view.loupe;
  else if (key === 'p') togglePause();
  else if (key === 'm') sfx.setMuted(!sfx.isMuted());
  else if (key === 'n') nextRoom();
  else if (key === 'r') restartAll();
});

// Staged scenes for the entry screenshots: real game state, reached
// through the same mark/hint calls a player makes.
function stageShot(name) {
  const find = (...ids) => {
    for (const id of ids) {
      const d = game.scene.def.diffs.find(q => q.id === id);
      if (d) doMark(0, d.x, d.y);
    }
  };
  if (name === 'cover') {
    enterScene(0); find('clock', 'cat', 'mug');
    game.scene.timeLeft = 132;
    game.scene.message = 'Found: the shelf cat lost its red scarf  (+150)';
  } else if (name === 'hint') {
    enterScene(1); find('butterfly', 'can', 'frog');
    game.scene.timeLeft = 154;
    doHint();
  } else if (name === 'train') {
    enterScene(2); find('signal', 'hat', 'steam', 'sticker');
    game.scene.timeLeft = 171;
    view.reticle = { visible: true, panel: 1, x: .15, y: .30 };
  } else if (name === 'observatory') {
    enterScene(3); find('planet', 'owl', 'orrery', 'candle');
    game.scene.timeLeft = 198;
    view.loupe = true;
    view.cursor = { panel: 1, x: .63, y: .18 };
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else enterScene(0);
canvas.focus();

let last = performance.now();
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000);
  last = now;
  if (!view.paused && !shot) {
    if (tick(game, dt)) sfx.timeupSound();
  }
  draw(ctx, game, panels, view, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
