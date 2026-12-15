// render.js — everything the player sees: the two framed pictures,
// found markers, the remaining counter, timer, score and buttons.
// The pictures themselves are pre-rendered once per scene by
// scenes.js; this file only blits them and draws the hunt on top.

import { SCENES, paintScene } from './scenes.js';
import { remaining, grade } from './engine.js';

export const W = 1280, H = 720;
export const PANEL = { y: 112, w: 580, h: 488, leftX: 40, rightX: 660 };
export const BUTTONS = [
  { id: 'hint',    label: 'Hint (H)',    x: 40,   y: 644, w: 150, h: 46 },
  { id: 'loupe',   label: 'Loupe (L)',   x: 204,  y: 644, w: 150, h: 46 },
  { id: 'pause',   label: 'Pause (P)',   x: 368,  y: 644, w: 150, h: 46 },
  { id: 'restart', label: 'Retry room',  x: 532,  y: 644, w: 150, h: 46 },
  { id: 'next',    label: 'Next room →', x: 1090, y: 644, w: 150, h: 46 },
];

const GOLD = '#f4c542', CREAM = '#f6efdc', INK = '#241a2e';

export function renderPanels(sceneDef) {
  const make = variant => {
    const c = document.createElement('canvas');
    c.width = PANEL.w; c.height = PANEL.h;
    paintScene(c.getContext('2d'), sceneDef, PANEL.w, PANEL.h, variant);
    return c;
  };
  return [make(false), make(true)];
}

function pill(ctx, x, y, w, label, value, accent = GOLD) {
  ctx.fillStyle = 'rgba(20,14,34,.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(244,197,66,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(246,239,220,.65)';
  ctx.font = '600 13px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 18, y + 23);
  ctx.fillStyle = accent;
  ctx.font = '700 22px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(value, x + w - 16, y + 23);
}

function marker(ctx, px, py, pulse) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 6;
  // dark under-ring first, so the gold reads on pale pictures too
  ctx.strokeStyle = 'rgba(30,20,16,.85)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(px, py, 30 + pulse * 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(px, py, 30 + pulse * 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(px, py, 35 + pulse * 4, 0, Math.PI * 2); ctx.stroke();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(30,20,16,.85)'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(px - 8, py + 1); ctx.lineTo(px - 2, py + 7); ctx.lineTo(px + 10, py - 8);
  ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(px - 8, py + 1); ctx.lineTo(px - 2, py + 7); ctx.lineTo(px + 10, py - 8);
  ctx.stroke();
  ctx.restore();
}

export function draw(ctx, game, panels, view, now) {
  const s = game.scene;
  // room backdrop
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a3a'); g.addColorStop(.6, '#1b142e'); g.addColorStop(1, '#141021');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,233,168,.5)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W, y = (i * 97) % 110;
    ctx.globalAlpha = .25 + ((i * 37) % 10) / 18;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;

  // title block
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = GOLD; ctx.font = '700 34px Georgia, serif';
  ctx.fillText('TWIN ROOMS', 40, 40);
  ctx.fillStyle = 'rgba(246,239,220,.85)'; ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(s.def.name + '  ·  room ' + (game.sceneIndex + 1) + ' of ' + SCENES.length, 42, 76);

  // the counter the whole hunt hangs on
  const left = remaining(s);
  ctx.textAlign = 'center';
  ctx.fillStyle = left === 0 ? '#8fe3a8' : GOLD;
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(left === 0 ? 'ALL FOUND' : left + ' LEFT', W / 2, 42);
  // found / remaining dots
  const total = s.def.diffs.length;
  const dotW = 22, x0 = W / 2 - (total * dotW) / 2 + 11;
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(x0 + i * dotW, 78, 7, 0, Math.PI * 2);
    if (i < s.found.size) { ctx.fillStyle = GOLD; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(246,239,220,.55)'; ctx.lineWidth = 2; ctx.stroke(); }
  }

  const mm = Math.floor(s.timeLeft / 60), ss = String(Math.floor(s.timeLeft % 60)).padStart(2, '0');
  pill(ctx, 872, 18, 168, 'TIME', mm + ':' + ss, s.timeLeft < 30 && s.state === 'playing' ? '#ff8a7a' : GOLD);
  pill(ctx, 1056, 18, 184, 'SCORE', String(game.score));
  pill(ctx, 872, 68, 168, 'STREAK', '×' + game.streak, '#ffb3c8');
  pill(ctx, 1056, 68, 184, 'HINTS', String(game.hintsLeft), '#a8d8ff');

  // the two pictures in their frames
  [PANEL.leftX, PANEL.rightX].forEach((px, i) => {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#0f0b1c';
    ctx.beginPath(); ctx.roundRect(px - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 24); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(244,197,66,.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(px - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 24); ctx.stroke();
    ctx.drawImage(panels[i], px, PANEL.y);
    ctx.fillStyle = 'rgba(15,11,28,.78)';
    ctx.beginPath(); ctx.roundRect(px + 16, PANEL.y + 14, 118, 30, 15); ctx.fill();
    ctx.fillStyle = CREAM; ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(i === 0 ? 'ORIGINAL' : 'THE TWIN', px + 75, PANEL.y + 30);
  });

  // markers on every difference found, mirrored on both pictures
  const pulse = (Math.sin(now / 320) + 1) / 2;
  for (const d of s.def.diffs) {
    if (!s.found.has(d.id)) continue;
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      marker(ctx, px + d.x * PANEL.w, PANEL.y + d.y * PANEL.h, pulse);
    }
  }
  // time up: reveal what stayed hidden, dashed in red on both pictures
  if (s.state === 'timeup') {
    for (const d of s.def.diffs) {
      if (s.found.has(d.id)) continue;
      for (const px of [PANEL.leftX, PANEL.rightX]) {
        ctx.save();
        ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 3.5; ctx.setLineDash([7, 6]);
        ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(px + d.x * PANEL.w, PANEL.y + d.y * PANEL.h, 32, 0, Math.PI * 2);
        ctx.stroke(); ctx.restore();
      }
    }
  }
  // hint ring
  if (s.hintId && now < s.hintUntil) {
    const d = s.def.diffs.find(q => q.id === s.hintId);
    if (d) for (const px of [PANEL.leftX, PANEL.rightX]) {
      ctx.save();
      ctx.strokeStyle = '#a8d8ff'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -now / 40;
      ctx.beginPath();
      ctx.arc(px + d.x * PANEL.w, PANEL.y + d.y * PANEL.h, 46 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke(); ctx.restore();
    }
  }
  // wrong-mark cross
  if (s.wrongAt && now < s.wrongAt.until) {
    const { panel, x, y } = s.wrongAt;
    const px = (panel === 0 ? PANEL.leftX : PANEL.rightX) + x * PANEL.w;
    const py = PANEL.y + y * PANEL.h;
    ctx.save(); ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(px - 18, py - 18); ctx.lineTo(px + 18, py + 18);
    ctx.moveTo(px + 18, py - 18); ctx.lineTo(px - 18, py + 18);
    ctx.stroke(); ctx.restore();
  }
  // keyboard reticle
  if (view.reticle.visible) {
    const px = (view.reticle.panel === 0 ? PANEL.leftX : PANEL.rightX) + view.reticle.x * PANEL.w;
    const py = PANEL.y + view.reticle.y * PANEL.h;
    ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(px, py, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px - 34, py); ctx.lineTo(px - 14, py); ctx.moveTo(px + 14, py); ctx.lineTo(px + 34, py);
    ctx.moveTo(px, py - 34); ctx.lineTo(px, py - 14); ctx.moveTo(px, py + 14); ctx.lineTo(px, py + 34);
    ctx.stroke(); ctx.restore();
  }
  // loupe: a magnified circle of whichever picture is under the cursor
  if (view.loupe && view.cursor) {
    const { panel, x, y } = view.cursor;
    const px = (panel === 0 ? PANEL.leftX : PANEL.rightX) + x * PANEL.w;
    const py = PANEL.y + y * PANEL.h;
    const R = 96, zoom = 2.1, src = R / zoom;
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panels[panel],
      x * PANEL.w - src, y * PANEL.h - src, src * 2, src * 2,
      px - R, py - R, R * 2, R * 2);
    ctx.restore();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px + R * .72, py + R * .72); ctx.lineTo(px + R * 1.05, py + R * 1.05); ctx.stroke();
  }

  // message line and buttons
  ctx.textAlign = 'left'; ctx.fillStyle = CREAM;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(s.message, 40, 626);
  for (const b of BUTTONS) {
    const isNext = b.id === 'next';
    const enabled = true;
    const active = (b.id === 'loupe' && view.loupe) || (b.id === 'pause' && view.paused);
    ctx.fillStyle = active ? GOLD : isNext && s.state === 'cleared' ? '#2e7d4f' : 'rgba(36,26,58,.92)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(244,197,66,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = active ? INK : CREAM;
    ctx.font = '700 17px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(isNext && game.sceneIndex === SCENES.length - 1 ? 'Finish' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    if (!enabled) { ctx.fillStyle = 'rgba(20,14,34,.55)'; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.fill(); }
  }
  // room progress pips between the buttons
  SCENES.forEach((sc, i) => {
    const x = 800 + i * 52;
    ctx.beginPath(); ctx.arc(x, 667, 15, 0, Math.PI * 2);
    ctx.fillStyle = i === game.sceneIndex ? GOLD : game.completed.has(i) ? '#2e7d4f' : 'rgba(246,239,220,.18)';
    ctx.fill();
    ctx.fillStyle = i === game.sceneIndex ? INK : CREAM;
    ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x, 668);
  });

  if (view.paused) overlay(ctx, 'Paused', 'Press P or the Pause button to keep hunting.');
  if (view.showFinal) {
    overlay(ctx, grade(game),
      'Score ' + game.score + ' · found ' + game.totalFound + ' differences · best streak ×' +
      game.bestStreak + ' · ' + game.mistakes + ' wrong marks. Press R to play again.');
  }
}

function overlay(ctx, title, body) {
  ctx.fillStyle = 'rgba(16,11,28,.72)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = GOLD; ctx.font = '700 52px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, W / 2, H / 2 - 34);
  ctx.fillStyle = CREAM; ctx.font = '20px Georgia, serif';
  ctx.fillText(body, W / 2, H / 2 + 22);
}
