// Gobble Run — drawing the world: sky, parallax scenery, ground, obstacles,
// pickups, haystacks and the back door. All art is drawn in code.

import { VIEW, GROUND_Y, GOAL_DISTANCE, COLORS, zoneAt } from './config.js';
import { worldToScreen } from './world.js';

// Rolling hills, drawn as overlapping sine bumps, in the zone's palette.
function drawHills(ctx, scroll, color, amp, baseY, factor) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  const offset = scroll * factor;
  for (let x = 0; x <= VIEW.width; x += 16) {
    const wx = x + offset;
    const y = baseY - Math.abs(Math.sin(wx * 0.004)) * amp - Math.sin(wx * 0.0013) * amp * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, screenX, groundY) {
  if (screenX < -160 || screenX > VIEW.width + 160) return;
  ctx.save();
  ctx.translate(screenX, groundY);
  // Walls.
  ctx.fillStyle = '#a63d2f';
  ctx.fillRect(-70, -130, 140, 130);
  // Roof.
  ctx.fillStyle = '#7e2d22';
  ctx.beginPath();
  ctx.moveTo(-82, -128);
  ctx.lineTo(0, -180);
  ctx.lineTo(82, -128);
  ctx.closePath();
  ctx.fill();
  // Door.
  ctx.fillStyle = '#5e241b';
  ctx.fillRect(-26, -72, 52, 72);
  ctx.strokeStyle = '#e8c07a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -72);
  ctx.lineTo(26, 0);
  ctx.moveTo(26, -72);
  ctx.lineTo(-26, 0);
  ctx.stroke();
  // Hayloft window.
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(-14, -116, 28, 24);
  ctx.restore();
}

function drawCornStalks(ctx, scroll, groundY) {
  ctx.strokeStyle = '#4d7c2e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const wx = i * 97 + 40;
    const sx = ((wx - scroll * 0.55) % 1400 + 1400) % 1400 - 60;
    const h = 90 + ((i * 37) % 50);
    ctx.beginPath();
    ctx.moveTo(sx, groundY);
    ctx.lineTo(sx + 8, groundY - h);
    ctx.stroke();
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(sx + 14, groundY - h * 0.6, 7, 16, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKitchenWall(ctx, scroll) {
  // Checkerboard tiles for the kitchen zone.
  const tile = 64;
  const off = -((scroll * 0.3) % (tile * 2));
  for (let row = 0; row < 4; row++) {
    for (let col = -1; col < 22; col++) {
      const even = (row + col) % 2 === 0;
      ctx.fillStyle = even ? '#e9d8b8' : '#d9c49a';
      ctx.fillRect(off + col * tile, 96 + row * tile, tile, tile);
    }
  }
  // Hanging pots and a window with autumn light.
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(80, 60, 220, 10);
  for (const px of [120, 190, 260]) {
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.arc(px, 108, 26, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(px - 26, 100, 52, 10);
  }
  ctx.fillStyle = '#f7b267';
  ctx.fillRect(980, 60, 200, 180);
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(992, 72, 176, 156);
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 6;
  ctx.strokeRect(980, 60, 200, 180);
  ctx.beginPath();
  ctx.moveTo(1080, 72);
  ctx.lineTo(1080, 228);
  ctx.moveTo(992, 150);
  ctx.lineTo(1168, 150);
  ctx.stroke();
}

function drawGround(ctx, zone) {
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  if (zone.name === 'The Kitchen') {
    // Wooden floorboards.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW.width; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 10);
      ctx.lineTo(x, VIEW.height);
      ctx.stroke();
    }
  } else {
    // Grass tufts.
    ctx.strokeStyle = '#5d8a3c';
    ctx.lineWidth = 3;
    for (let x = 20; x < VIEW.width; x += 70) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 14);
      ctx.lineTo(x - 4, GROUND_Y + 4);
      ctx.moveTo(x + 8, GROUND_Y + 14);
      ctx.lineTo(x + 12, GROUND_Y + 4);
      ctx.stroke();
    }
  }
}

function drawObstacle(ctx, ob, world, time) {
  const sx = worldToScreen(world, ob.x);
  if (sx < -200 || sx > VIEW.width + 200) return;
  const gy = GROUND_Y;
  switch (ob.kind) {
    case 'fence': {
      ctx.fillStyle = COLORS.fence;
      ctx.fillRect(sx, gy - 52, 6, 52);
      ctx.fillRect(sx + 20, gy - 52, 6, 52);
      ctx.fillRect(sx - 4, gy - 48, 34, 7);
      ctx.fillRect(sx - 4, gy - 28, 34, 7);
      break;
    }
    case 'bale': {
      ctx.fillStyle = COLORS.hay;
      ctx.beginPath();
      ctx.arc(sx + 32, gy - 26, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b89a3e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx + 32, gy - 26, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx + 8, gy - 40);
      ctx.lineTo(sx + 56, gy - 12);
      ctx.moveTo(sx + 56, gy - 40);
      ctx.lineTo(sx + 8, gy - 12);
      ctx.stroke();
      break;
    }
    case 'cornclump': {
      for (let i = 0; i < 4; i++) {
        const cx = sx + 8 + i * 17;
        const lean = Math.sin(time * 2 + i) * 3;
        ctx.strokeStyle = '#4d7c2e';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx, gy);
        ctx.lineTo(cx + lean, gy - 66);
        ctx.stroke();
        ctx.fillStyle = '#f4d35e';
        ctx.beginPath();
        ctx.ellipse(cx + lean + 6, gy - 44, 6, 14, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'pot': {
      ctx.fillStyle = '#3f3f46';
      ctx.beginPath();
      ctx.ellipse(sx + 26, gy - 20, 28, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff7b1c';
      ctx.beginPath();
      ctx.ellipse(sx + 26, gy - 34, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bubbling stew.
      ctx.fillStyle = '#ffb703';
      for (let i = 0; i < 3; i++) {
        const bx = sx + 12 + i * 14 + Math.sin(time * 5 + i * 2) * 3;
        ctx.beginPath();
        ctx.arc(bx, gy - 38 - (i % 2) * 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'oven': {
      ctx.fillStyle = COLORS.ovenBody;
      ctx.fillRect(sx, gy - 118, 96, 118);
      ctx.fillStyle = '#2e2e33';
      ctx.fillRect(sx + 6, gy - 112, 84, 106);
      // Glowing door with fire inside.
      const flicker = 0.7 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23) * 0.1;
      ctx.fillStyle = `rgba(255, 123, 28, ${flicker})`;
      ctx.fillRect(sx + 16, gy - 92, 64, 56);
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath();
      ctx.moveTo(sx + 30, gy - 40);
      ctx.quadraticCurveTo(sx + 40, gy - 78, sx + 48, gy - 52);
      ctx.quadraticCurveTo(sx + 56, gy - 78, sx + 66, gy - 40);
      ctx.closePath();
      ctx.fill();
      // Hot glow spilling onto the floor.
      const glow = ctx.createRadialGradient(sx + 48, gy, 10, sx + 48, gy, 90);
      glow.addColorStop(0, 'rgba(255, 123, 28, 0.35)');
      glow.addColorStop(1, 'rgba(255, 123, 28, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(sx - 50, gy - 40, 200, 40);
      // Knobs.
      ctx.fillStyle = '#d9dee3';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(sx + 24 + i * 24, gy - 102, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'hotfloor': {
      const flicker = 0.6 + Math.sin(time * 7 + sx) * 0.2;
      ctx.fillStyle = `rgba(255, 90, 20, ${flicker})`;
      ctx.beginPath();
      ctx.ellipse(sx + ob.w / 2, gy + 2, ob.w / 2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd60a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', sx + ob.w / 2, gy - 8);
      break;
    }
    case 'knifeFall': {
      if (ob.state === 'warn') {
        // Telegraph: a growing shadow and a flashing X where it will land.
        const pulse = 0.4 + Math.sin(time * 14) * 0.25;
        ctx.fillStyle = `rgba(230, 57, 70, ${pulse})`;
        ctx.beginPath();
        ctx.ellipse(sx + 17, gy + 2, 24, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(230, 57, 70, ${pulse + 0.3})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx + 4, gy - 26);
        ctx.lineTo(sx + 30, gy - 2);
        ctx.moveTo(sx + 30, gy - 26);
        ctx.lineTo(sx + 4, gy - 2);
        ctx.stroke();
      } else {
        drawKnife(ctx, sx + 17, ob.y + 45, ob.state === 'stuck' ? 0.5 : 0);
      }
      break;
    }
    case 'knifeSlide': {
      drawKnife(ctx, sx + 37, gy - 12, -Math.PI / 2 + Math.sin(time * 3) * 0.08);
      break;
    }
    default:
      break;
  }
}

function drawKnife(ctx, cx, cy, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  // Blade.
  ctx.fillStyle = COLORS.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-6, -44);
  ctx.lineTo(6, -44);
  ctx.lineTo(6, 18);
  ctx.lineTo(0, 34);
  ctx.lineTo(-6, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(-3, -40, 2, 52);
  // Handle.
  ctx.fillStyle = COLORS.knifeHandle;
  ctx.fillRect(-7, 30, 14, 22);
  ctx.restore();
}

function drawPickup(ctx, p, world, time) {
  const sx = worldToScreen(world, p.x);
  if (sx < -60 || sx > VIEW.width + 60) return;
  const bobY = Math.sin(time * 3 + p.bob) * 5;
  const y = p.y + bobY;
  if (p.kind === 'corn') {
    ctx.fillStyle = COLORS.corn;
    ctx.beginPath();
    ctx.ellipse(sx, y, 12, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(sx - 8, y + i * 9);
      ctx.lineTo(sx + 8, y + i * 9 - 3);
      ctx.stroke();
    }
    ctx.fillStyle = '#4d7c2e';
    ctx.beginPath();
    ctx.ellipse(sx - 8, y - 18, 4, 10, -0.5, 0, Math.PI * 2);
    ctx.ellipse(sx + 8, y - 18, 4, 10, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden feather — rare, restores a life.
    const glow = 0.5 + Math.sin(time * 6) * 0.3;
    ctx.fillStyle = `rgba(255, 214, 10, ${glow * 0.35})`;
    ctx.beginPath();
    ctx.arc(sx, y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.featherGold;
    ctx.beginPath();
    ctx.ellipse(sx, y, 8, 22, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 6, y + 18);
    ctx.lineTo(sx + 8, y - 16);
    ctx.stroke();
  }
}

function drawHaystack(ctx, h, world) {
  const sx = worldToScreen(world, h.x);
  if (sx < -160 || sx > VIEW.width + 160) return;
  ctx.fillStyle = COLORS.hay;
  ctx.beginPath();
  ctx.moveTo(sx, GROUND_Y);
  ctx.quadraticCurveTo(sx + h.w / 2, GROUND_Y - 110, sx + h.w, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b89a3e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(sx + h.w * t, GROUND_Y - 6);
    ctx.quadraticCurveTo(sx + h.w * (t + 0.05), GROUND_Y - 70 * (1 - Math.abs(t - 0.5)), sx + h.w * t + 8, GROUND_Y - 96 * (1 - Math.abs(t - 0.5) * 0.6));
    ctx.stroke();
  }
}

// The back door at the end of the run: freedom, with light spilling out.
function drawBackDoor(ctx, world, time) {
  const doorWorldX = GOAL_DISTANCE * 12;
  const sx = worldToScreen(world, doorWorldX);
  if (sx < -200 || sx > VIEW.width + 200) return;
  const glowPulse = 0.5 + Math.sin(time * 3) * 0.15;
  ctx.fillStyle = `rgba(255, 240, 180, ${glowPulse})`;
  ctx.fillRect(sx - 40, GROUND_Y - 240, 180, 240);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(sx, GROUND_Y - 220, 100, 220);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(sx + 12, GROUND_Y - 208, 76, 196);
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.arc(sx + 78, GROUND_Y - 100, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2e26';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM →', sx + 50, GROUND_Y - 240);
}

export function renderWorld(ctx, game, time) {
  const { world } = game;
  const zone = zoneAt(world.distance);

  // Sky gradient for the current zone.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, zone.sky[0]);
  sky.addColorStop(1, zone.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

  // Sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 70, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 - world.scroll * 0.12) % 1500 + 1500) % 1500 - 100;
    const cy = 70 + (i % 3) * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 8, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (zone.name === 'The Kitchen') {
    drawKitchenWall(ctx, world.scroll);
  } else {
    drawHills(ctx, world.scroll, '#d98a4a', 60, 560, 0.2);
    drawHills(ctx, world.scroll, '#b06a35', 80, 600, 0.35);
    if (zone.name === 'The Farmyard') drawBarn(ctx, 900 - (world.scroll * 0.4) % 2600, GROUND_Y);
    if (zone.name === 'The Cornfield') drawCornStalks(ctx, world.scroll, GROUND_Y);
  }

  drawGround(ctx, zone);

  for (const h of world.haystacks) drawHaystack(ctx, h, world);
  for (const p of world.pickups) drawPickup(ctx, p, world, time);
  for (const ob of world.obstacles) drawObstacle(ctx, ob, world, time);
  drawBackDoor(ctx, world, time);
}
