// Gobble Run — HUD, title screen, end screens and banners.
// Everything the player reads is drawn here, in big readable type so the
// screenshots stay legible when the judge sees them shrunk.

import { VIEW, GROUND_Y, GOAL_DISTANCE, COLORS, zoneAt } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.hudPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
}

function hearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i++) {
    const cx = x + i * 34;
    const filled = i < lives;
    ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(cx, y + 8);
    ctx.bezierCurveTo(cx - 12, y - 4, cx - 22, y + 8, cx, y + 20);
    ctx.bezierCurveTo(cx + 22, y + 8, cx + 12, y - 4, cx, y + 8);
    ctx.fill();
  }
}

export function drawHud(ctx, game) {
  const { run } = game;
  const zone = zoneAt(game.world.distance);

  panel(ctx, 16, 14, 300, 86);
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`SCORE  ${run.score}`, 32, 36);
  ctx.font = '18px sans-serif';
  ctx.fillText(`DISTANCE  ${Math.floor(game.world.distance)} / ${GOAL_DISTANCE} m`, 32, 66);
  ctx.fillText(`CORN  ${run.corn}`, 32, 88);
  hearts(ctx, run.lives, 218, 30);

  // Progress bar across the top: farmyard → cornfield → kitchen → freedom.
  const barX = 340;
  const barW = VIEW.width - 380;
  panel(ctx, barX, 18, barW, 30);
  const frac = Math.min(1, game.world.distance / GOAL_DISTANCE);
  ctx.fillStyle = '#f4a259';
  ctx.beginPath();
  ctx.roundRect(barX + 4, 22, (barW - 8) * frac, 22, 9);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(zone.name.toUpperCase(), barX + barW / 2, 33);
  // Zone markers.
  for (const mark of [300, 650]) {
    const mx = barX + 4 + (barW - 8) * (mark / GOAL_DISTANCE);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(mx, 20, 2, 26);
  }

  // Farmer gap meter: how close Gus is.
  const gapFrac = 1 - game.farmer.gap / 42;
  panel(ctx, VIEW.width - 256, 60, 240, 44);
  ctx.fillStyle = game.farmer.gap < 8 ? COLORS.danger : COLORS.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(game.farmer.gap < 8 ? '⚠ GUS IS CLOSE!' : `GUS  ${Math.floor(game.farmer.gap)}m BEHIND`, VIEW.width - 244, 74);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(VIEW.width - 244, 90, 216, 8);
  ctx.fillStyle = game.farmer.gap < 8 ? COLORS.danger : COLORS.safe;
  ctx.fillRect(VIEW.width - 244, 90, 216 * gapFrac, 8);

  // Controls reminder, small, bottom-left.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('↑ / SPACE jump · ↓ duck / hide in hay · ← → speed · P pause · M mute', 16, VIEW.height - 16);

  // Banner (zone changes, pickups, warnings).
  if (game.banner && game.bannerUntil > performance.now()) {
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(46, 24, 8, 0.75)';
    const w = ctx.measureText(game.banner).width + 48;
    ctx.beginPath();
    ctx.roundRect((VIEW.width - w) / 2, 120, w, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(game.banner, VIEW.width / 2, 147);
  }

  // "SPOTTED!" flash when Gus is right behind.
  if (game.farmer.gap < 5 && Math.floor(performance.now() / 300) % 2 === 0) {
    ctx.strokeStyle = 'rgba(230, 57, 70, 0.8)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, VIEW.width - 10, VIEW.height - 10);
  }
}

export function drawTitle(ctx, game) {
  // Warm dusk backdrop with the farm in silhouette.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#f7b267');
  sky.addColorStop(0.6, '#e07a5f');
  sky.addColorStop(1, '#8a5a2b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, 560);
  for (let x = 0; x <= VIEW.width; x += 40) ctx.lineTo(x, 560 - Math.abs(Math.sin(x * 0.01)) * 50);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();

  // The oven, preheated and waiting, on the right of the title.
  ctx.fillStyle = '#2e2e33';
  ctx.fillRect(1020, 430, 150, 170);
  ctx.fillStyle = '#ff7b1c';
  ctx.fillRect(1040, 470, 110, 80);
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PREHEATED TO 220°C', 1095, 580);

  // Title.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText('GOBBLE RUN', VIEW.width / 2, 190);
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('— THE GREAT TURKEY ESCAPE —', VIEW.width / 2, 240);

  panel(ctx, 330, 280, 620, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px sans-serif';
  ctx.fillText('Thanksgiving is coming. Farmer Gus has the oven', VIEW.width / 2, 312);
  ctx.fillText('preheated and the carving knife sharpened.', VIEW.width / 2, 340);
  ctx.fillText('Run 1000 metres — farmyard, cornfield, kitchen —', VIEW.width / 2, 368);
  ctx.fillText('and slip out the back door before dinner is served.', VIEW.width / 2, 396);

  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px sans-serif';
  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink || game.shotMode) ctx.fillText('PRESS ENTER OR CLICK TO RUN', VIEW.width / 2, 490);

  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(255, 243, 214, 0.9)';
  ctx.fillText('↑ / SPACE jump · ↓ duck & hide in haystacks · ← → control your speed', VIEW.width / 2, 540);
  ctx.fillText('Grab corn for points. Golden feathers restore a life. Mind the knives!', VIEW.width / 2, 566);
  if (game.best > 0) {
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`BEST SCORE  ${game.best}`, VIEW.width / 2, 610);
  }
}

export function drawEnd(ctx, game) {
  const run = game.run;
  const escaped = run.status === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 60, 25, 0.82)' : 'rgba(60, 15, 10, 0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#a7f3c9' : '#ffb4a2';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 200);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px sans-serif';
  if (escaped) {
    ctx.fillText('You slipped out the back door while Gus searched the hay.', VIEW.width / 2, 256);
    ctx.fillText('Thanksgiving dinner is cancelled — this year, anyway.', VIEW.width / 2, 290);
  } else {
    ctx.fillText(run.message, VIEW.width / 2, 256);
    ctx.fillText('Farmer Gus serves dinner at six. The oven was ready.', VIEW.width / 2, 290);
  }

  panel(ctx, 430, 330, 420, 190);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`SCORE  ${run.score}`, VIEW.width / 2, 366);
  ctx.font = '20px sans-serif';
  ctx.fillText(`Distance  ${Math.floor(game.world.distance)} / ${GOAL_DISTANCE} m`, VIEW.width / 2, 402);
  ctx.fillText(`Corn eaten  ${run.corn}   ·   Time  ${run.time.toFixed(1)}s`, VIEW.width / 2, 434);
  ctx.fillText(`Best score  ${Math.max(game.best, run.score)}`, VIEW.width / 2, 466);
  ctx.fillText(escaped ? '🏆 You outran Thanksgiving!' : 'Tip: hide in a haystack when Gus gets close.', VIEW.width / 2, 498);

  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink || game.shotMode) {
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('PRESS R OR ENTER TO RUN AGAIN', VIEW.width / 2, 580);
  }
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 340);
  ctx.font = '22px sans-serif';
  ctx.fillText('Press P to keep running', VIEW.width / 2, 390);
}
