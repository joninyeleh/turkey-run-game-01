// Gobble Run — game loop, screens and scoring.
// A turkey runs 1000 metres from the farmyard, through the cornfield and
// the kitchen, to the back door — chased the whole way by Farmer Gus.

import { VIEW, GROUND_Y, GOAL_DISTANCE, PHYSICS, zoneAt } from './config.js';
import { createInput, bindInput, clearPressed } from './input.js';
import {
  createAudio, ensureAudio, setMuted, startMusic, stopMusic,
  playGobble, playFlap, playCornPickup, playFeatherPickup, playStumble,
  playSpottedAlarm, playCaughtSting, playEscapeFanfare,
} from './audio.js';
import { createTurkey, updateTurkey, turkeyHitbox, drawTurkey } from './turkey.js';
import { createFarmer, updateFarmer, farmerIsClose, drawFarmer } from './farmer.js';
import {
  createWorld, updateWorld, haystackNear, checkHit, checkPickups,
  removeObstacle, worldToScreen,
} from './world.js';
import { renderWorld } from './render.js';
import { drawHud, drawTitle, drawEnd, drawPaused } from './hud.js';
import { readShotParams, applyShot } from './shots.js';

const SEED = 20261127;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const game = {
  screen: 'title', // title | playing | over
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(SEED),
  run: null,
  time: 0,
  frame: 0,
  freezeAfter: 0,
  banner: '',
  bannerUntil: 0,
  best: 0,
  paused: false,
  muted: false,
  lastZone: '',
  lastAlarm: 0,
};

try {
  game.best = Number(window.localStorage.getItem('gobble-run-best') || 0) || 0;
} catch {
  game.best = 0;
}

const input = createInput();
bindInput(input, canvas);
const audio = createAudio();

game.showBanner = function showBanner(text) {
  game.banner = text;
  game.bannerUntil = performance.now() + 2000;
};

function createRun() {
  return {
    score: 0,
    corn: 0,
    lives: 3,
    time: 0,
    status: null, // 'caught' | 'escaped'
    message: '',
    zone: '',
  };
}

game.startRun = function startRun(seed) {
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.world = createWorld(seed || SEED);
  game.run = createRun();
  game.screen = 'playing';
  game.paused = false;
  game.banner = '';
  game.lastZone = '';
  game.lastAlarm = 0;
  ensureAudio(audio);
  startMusic(audio);
  game.showBanner('THE FARMYARD — RUN!');
};

game.endRun = function endRun(status, message) {
  const run = game.run;
  run.status = status;
  run.message = message || '';
  game.screen = 'over';
  stopMusic(audio);
  if (status === 'escaped') {
    run.score += 1000 + Math.max(0, Math.round((90 - run.time) * 10));
    playEscapeFanfare(audio);
  } else {
    playCaughtSting(audio);
  }
  if (run.score > game.best) {
    game.best = run.score;
    try {
      window.localStorage.setItem('gobble-run-best', String(game.best));
    } catch {
      // storage unavailable — best score just lives for this session
    }
  }
};

function stumble(game, ob) {
  const turkey = game.turkey;
  if (turkey.invulnerable > 0) return;
  game.run.lives -= 1;
  turkey.stumble = PHYSICS.stumbleTime;
  turkey.invulnerable = PHYSICS.invulnerableTime;
  game.farmer.gap = Math.max(0, game.farmer.gap - PHYSICS.catchupGain);
  playStumble(audio);
  game.showBanner(game.run.lives > 0 ? 'OUCH! GUS IS GAINING!' : 'LAST FEATHER!');
  removeObstacle(game.world, ob);
  if (game.run.lives <= 0) {
    game.endRun('caught', 'Gus caught you by the tail feathers.');
  }
}

function updatePlaying(game, dt) {
  const turkey = game.turkey;
  const world = game.world;

  // Hiding: hold Down in front of a haystack and Gus searches it.
  const hay = haystackNear(world, turkey.x);
  if (input.held.has('down') && hay && turkey.onGround && turkey.stumble <= 0) {
    if (!turkey.hiding) {
      turkey.hiding = true;
      turkey.hiddenIn = hay;
      game.showBanner('HIDING IN THE HAY…');
    }
  } else if (turkey.hiding && (!input.held.has('down') || !hay)) {
    turkey.hiding = false;
    turkey.hiddenIn = null;
  }

  const speed = updateTurkey(turkey, input, dt, audio, playFlap, playGobble);
  updateWorld(world, speed, dt, turkey);
  updateFarmer(game.farmer, speed, turkey.hiding, dt);

  // Panic face: the closer Gus, the wider the eyes.
  turkey.panic = Math.max(0, Math.min(1, 1 - game.farmer.gap / 14));

  // Spotted alarm, at most once every 4 seconds.
  if (farmerIsClose(game.farmer) && game.time - game.lastAlarm > 4) {
    game.lastAlarm = game.time;
    playSpottedAlarm(audio);
  }

  // Zone changes get a banner.
  const zone = zoneAt(world.distance);
  if (zone.name !== game.lastZone) {
    game.lastZone = zone.name;
    if (zone.name !== 'The Farmyard') {
      game.showBanner(zone.name === 'The Cornfield' ? 'THE CORNFIELD — STAY LOW!' : 'THE KITCHEN — MIND THE OVEN!');
    }
  }

  // Pickups.
  for (const p of checkPickups(world, turkeyHitbox(turkey))) {
    if (p.kind === 'corn') {
      game.run.corn += 1;
      game.run.score += 50;
      game.farmer.gap = Math.min(PHYSICS.maxGap, game.farmer.gap + PHYSICS.cornGap);
      playCornPickup(audio);
    } else {
      game.run.lives = Math.min(3, game.run.lives + 1);
      game.run.score += 200;
      playFeatherPickup(audio);
      game.showBanner('GOLDEN FEATHER! +1 LIFE');
    }
  }

  // Obstacle hits.
  const hit = checkHit(world, turkeyHitbox(turkey));
  if (hit) stumble(game, hit);

  // Score ticks up with distance.
  game.run.score += Math.round(speed * dt * 0.8);
  game.run.time += dt;

  // Gus catches the turkey.
  if (game.farmer.gap <= 0 && game.screen === 'playing') {
    game.endRun('caught', 'Gus caught you by the tail feathers.');
    return;
  }
  // The back door: freedom.
  if (world.distance >= GOAL_DISTANCE && game.screen === 'playing') {
    game.endRun('escaped');
  }
}

function render(game) {
  const time = game.time;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (game.screen === 'title') {
    drawTitle(ctx, game);
    return;
  }
  renderWorld(ctx, game, time);
  // The turkey hides behind hay; draw the haystack over it when hidden.
  drawFarmer(ctx, game.farmer, time);
  drawTurkey(ctx, game.turkey, time);
  if (game.screen === 'playing') {
    drawHud(ctx, game);
    if (game.paused) drawPaused(ctx);
  } else if (game.screen === 'over') {
    drawEnd(ctx, game);
  }
}

let lastNow = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  game.time += dt;
  game.frame += 1;

  const frozen = game.freezeAfter > 0 && game.frame > game.freezeAfter;

  if (!frozen) {
    if (input.pressed.has('mute')) {
      game.muted = !game.muted;
      setMuted(audio, game.muted);
    }
    if (game.screen === 'title') {
      if (input.pressed.has('confirm')) game.startRun();
    } else if (game.screen === 'playing') {
      if (input.pressed.has('pause')) game.paused = !game.paused;
      if (!game.paused) updatePlaying(game, dt);
      if (input.pressed.has('restart')) game.startRun();
    } else if (game.screen === 'over') {
      if (input.pressed.has('confirm') || input.pressed.has('restart')) game.startRun();
    }
  }

  render(game);
  clearPressed(input);
  requestAnimationFrame(frame);
}

// Deterministic screenshot states (?shot=...&freeze=N).
const shotParams = readShotParams();
game.freezeAfter = shotParams.freeze;
game.shotMode = !!shotParams.shot; // steady prompts in screenshots
applyShot(game, shotParams);

// Debug handle for headless play-testing: state, and a way to force events.
window.__gobble = {
  game,
  start: () => game.startRun(),
  state: () => ({
    screen: game.screen,
    distance: Math.floor(game.world.distance),
    score: game.run ? game.run.score : 0,
    lives: game.run ? game.run.lives : 0,
    gap: Math.round(game.farmer.gap * 10) / 10,
    status: game.run ? game.run.status : null,
    obstacles: game.world.obstacles.length,
    pickups: game.world.pickups.length,
  }),
};

requestAnimationFrame(frame);
