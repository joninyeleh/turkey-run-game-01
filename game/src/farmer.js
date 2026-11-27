// Gobble Run — Farmer Gus: the chaser.
// Gus gains ground when the turkey slows or stumbles, and searches the
// haystacks when the turkey hides. If the gap hits zero, dinner is served.

import { GROUND_Y, PHYSICS, COLORS } from './config.js';

export function createFarmer() {
  return {
    gap: PHYSICS.startGap, // metres behind the turkey
    speed: PHYSICS.baseSpeed * 0.92 + 30, // px/s — Gus nearly matches the turkey
    searching: false, // paused at a haystack, hunting
    searchTimer: 0,
    runCycle: 0,
    shoutTimer: 0,
  };
}

// screenX converts the gap in metres into a screen position, just off the
// left edge when the gap is wide, looming large when it is small.
export function farmerScreenX(farmer) {
  const pxPerMetre = 12;
  return 300 - 90 - farmer.gap * pxPerMetre;
}

export function updateFarmer(farmer, turkeySpeed, turkeyHiding, dt) {
  if (farmer.searching) {
    farmer.searchTimer -= dt;
    // While Gus pokes the haystack, the turkey catches its breath.
    farmer.gap = Math.min(PHYSICS.maxGap, farmer.gap + PHYSICS.hideRegain * dt);
    if (farmer.searchTimer <= 0) {
      farmer.searching = false;
      farmer.gap = Math.max(4, farmer.gap - 3); // gives up and lunges
    }
    farmer.runCycle += dt * 2; // impatient foot-tap
    return;
  }
  if (turkeyHiding) {
    // Gus stops at the haystack and pokes it with his pitchfork.
    farmer.searching = true;
    farmer.searchTimer = 2.2;
    return;
  }
  // Gus paces the turkey: sprinting outruns him, cruising lets him creep
  // closer, dawdling lets him close fast. Hiding and corn buy breathing room.
  farmer.speed = turkeySpeed * 0.92 + 30;
  const gapChange = ((turkeySpeed - farmer.speed) / 12) * dt;
  farmer.gap = Math.max(0, Math.min(PHYSICS.maxGap, farmer.gap + gapChange));
  farmer.runCycle += dt * (farmer.speed / 36);
  farmer.shoutTimer -= dt;
}

export function farmerIsClose(farmer) {
  return farmer.gap < 8;
}

export function drawFarmer(ctx, farmer, time) {
  const x = farmerScreenX(farmer);
  if (x < -160) return; // too far back to see
  const y = GROUND_Y;
  const swing = Math.sin(farmer.runCycle) * 16;
  const bob = Math.abs(Math.sin(farmer.runCycle)) * 4;

  ctx.save();
  ctx.translate(x, y - bob);

  // Legs — overalls and boots, mid-stride.
  ctx.strokeStyle = COLORS.farmerOveralls;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();
  ctx.fillStyle = COLORS.farmerBoot;
  ctx.beginPath();
  ctx.ellipse(-8 + swing, -4, 9, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - swing, -4, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso — red shirt under blue overalls.
  ctx.fillStyle = COLORS.farmerShirt;
  ctx.fillRect(-20, -96, 40, 48);
  ctx.fillStyle = COLORS.farmerOveralls;
  ctx.fillRect(-16, -78, 32, 30);
  ctx.fillRect(-16, -96, 6, 20);
  ctx.fillRect(10, -96, 6, 20);

  // Arms — one pumping, one gripping the pitchfork.
  ctx.strokeStyle = COLORS.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-18, -88);
  ctx.lineTo(-30, -66 - swing * 0.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -88);
  ctx.lineTo(34, -70);
  ctx.stroke();

  // Pitchfork held high.
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, -70);
  ctx.lineTo(52, -150);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(52 + dx, -150);
    ctx.lineTo(52 + dx * 1.4, -166);
    ctx.stroke();
  }

  // Head and straw hat.
  ctx.fillStyle = COLORS.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -108, 15, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-10, -102, 20, 4);
  // Eyes, narrowed and determined.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(3, -112, 3, 3);
  ctx.fillRect(10, -112, 3, 3);
  // Straw hat.
  ctx.fillStyle = COLORS.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -120, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -136, 26, 16);

  // Shout bubble when he is about to catch the turkey.
  if (farmer.gap < 6 && Math.floor(time * 1.4) % 2 === 0) {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#3a2e26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(18, -168, 92, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2e26';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('COME HERE!', 64, -153);
  }
  ctx.restore();
}
