// Gobble Run — the turkey: physics, hiding, and its hand-drawn look.
// The turkey runs in place on screen while the world scrolls past it.

import { GROUND_Y, PHYSICS, COLORS } from './config.js';

export function createTurkey() {
  return {
    x: 300, // fixed screen position; the world moves instead
    y: GROUND_Y,
    vy: 0,
    speed: PHYSICS.baseSpeed,
    onGround: true,
    ducking: false,
    hiding: false,
    hiddenIn: null, // the haystack it is hiding in, if any
    stumble: 0, // seconds left floored
    invulnerable: 0, // seconds left flashing
    runCycle: 0, // leg animation phase
    panic: 0, // 0 calm … 1 terrified, drives the face
    gobbleTimer: 0,
  };
}

export function turkeyHitbox(turkey) {
  const h = turkey.ducking ? 40 : 62;
  const w = 52;
  return { x: turkey.x - w / 2, y: turkey.y - h, w, h };
}

export function updateTurkey(turkey, input, dt, audio, playFlapSound, playGobbleSound) {
  if (turkey.stumble > 0) {
    turkey.stumble -= dt;
    turkey.speed = 0;
  } else if (!turkey.hiding) {
    if (input.held.has('right')) turkey.speed += PHYSICS.accel * dt;
    else if (input.held.has('left')) turkey.speed -= PHYSICS.decel * dt;
    else turkey.speed += (PHYSICS.baseSpeed - turkey.speed) * 1.2 * dt;
    turkey.speed = Math.max(PHYSICS.minSpeed, Math.min(PHYSICS.maxSpeed, turkey.speed));
  } else {
    turkey.speed = 0;
  }

  turkey.ducking = input.held.has('down') && turkey.onGround && !turkey.hiding;

  if (input.pressed.has('up') && turkey.onGround && turkey.stumble <= 0 && !turkey.hiding) {
    turkey.vy = PHYSICS.jumpVelocity;
    turkey.onGround = false;
    turkey.ducking = false;
    playFlapSound(audio);
  }

  if (!turkey.onGround) {
    turkey.vy += PHYSICS.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }

  turkey.runCycle += dt * (turkey.speed / 40);
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;

  turkey.gobbleTimer -= dt;
  if (turkey.gobbleTimer <= 0) {
    turkey.gobbleTimer = 2.5 + Math.random() * 2.5;
    if (turkey.panic > 0.45) playGobbleSound(audio);
  }
  return turkey.speed;
}

// Draw the turkey: tail fan, body, head, wattle, beak and running legs.
export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  if (turkey.hiding) return; // tucked inside the haystack — only straw shows
  if (turkey.invulnerable > 0 && Math.floor(time * 14) % 2 === 0) return; // mercy blink

  const squash = turkey.ducking ? 0.72 : 1;
  const legSwing = turkey.onGround ? Math.sin(turkey.runCycle) * 14 : 8;
  const airTuck = turkey.onGround ? 0 : 10;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);

  // Tail fan — five feathers fanned behind.
  ctx.save();
  ctx.translate(-26, -46);
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = COLORS.turkeyTail[i];
    ctx.beginPath();
    ctx.ellipse(0, -20, 7, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 150, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, -34, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs — two skinny orange legs, alternating while running.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -18);
  ctx.lineTo(-6 + legSwing, -airTuck);
  ctx.moveTo(6, -18);
  ctx.lineTo(6 - legSwing, -airTuck);
  ctx.stroke();

  // Body — a plump brown ellipse.
  ctx.fillStyle = COLORS.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -34, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = COLORS.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-4, -32, 18, 13, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -38);
  ctx.quadraticCurveTo(-2, -30, 12, -38);
  ctx.stroke();

  // Neck and head.
  ctx.fillStyle = COLORS.turkeyHead;
  ctx.beginPath();
  ctx.ellipse(24, -56, 9, 15, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(28, -70, 11, 0, Math.PI * 2);
  ctx.fill();

  // Beak.
  ctx.fillStyle = COLORS.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(36, -72);
  ctx.lineTo(48, -68);
  ctx.lineTo(36, -64);
  ctx.closePath();
  ctx.fill();

  // Wattle — the red dangly bit.
  ctx.fillStyle = COLORS.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(33, -60, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye — wide and panicked when Gus is close.
  const eyeR = 2 + turkey.panic * 1.6;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(30, -73, eyeR + 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(31, -73, eyeR, 0, Math.PI * 2);
  ctx.fill();

  // Sweat drops when terrified.
  if (turkey.panic > 0.6) {
    ctx.fillStyle = '#9fd8ff';
    const dropY = -84 - ((time * 60 + 40) % 24);
    ctx.beginPath();
    ctx.ellipse(16, dropY, 3, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
