// Gobble Run — the world: fences, hay bales, ovens, knives and corn.
// The run is one long scroll from the farmyard, through the cornfield, into
// the kitchen, ending at the back door. Spawns are seeded so a run is fair
// and a screenshot is reproducible.

import { GROUND_Y, GOAL_DISTANCE, zoneAt } from './config.js';
import { mulberry32, range, pick, chance } from './random.js';

// Obstacle kinds. Each has a hitbox (w/h), a draw style and a jump hint.
const OBSTACLE_TYPES = {
  fence: { w: 26, h: 52, duckable: false },
  bale: { w: 64, h: 58, duckable: false },
  cornclump: { w: 70, h: 66, duckable: false },
  pot: { w: 52, h: 46, duckable: false },
  oven: { w: 96, h: 118, duckable: false },
  hotfloor: { w: 130, h: 14, duckable: false }, // glowing floor — hop it
  knifeFall: { w: 34, h: 90, duckable: true }, // drops from the sky, telegraphed
  knifeSlide: { w: 74, h: 18, duckable: false }, // slides along the floor
};

function obstaclePoolFor(zoneName) {
  if (zoneName === 'The Farmyard') return ['fence', 'bale', 'knifeFall'];
  if (zoneName === 'The Cornfield') return ['cornclump', 'bale', 'fence', 'knifeFall'];
  return ['oven', 'pot', 'hotfloor', 'knifeSlide', 'knifeFall']; // The Kitchen
}

export function createWorld(seed) {
  return {
    seed,
    rng: mulberry32(seed),
    scroll: 0, // pixels travelled
    distance: 0, // metres travelled
    obstacles: [], // {kind, x, y, w, h, state, t, vy}
    pickups: [], // {kind: 'corn'|'feather', x, y, taken}
    haystacks: [], // {x, w} — press Down near one to hide
    nextSpawnAt: 900, // scroll px of the next obstacle
    nextPickupAt: 700,
    nextHayAt: 1600,
    spawnedGoal: false,
  };
}

function spawnObstacle(world) {
  const zone = zoneAt(world.distance);
  const kind = pick(world.rng, obstaclePoolFor(zone.name));
  const def = OBSTACLE_TYPES[kind];
  const x = world.scroll + 1280 + range(world.rng, 40, 180);
  const ob = { kind, x, w: def.w, h: def.h, state: 'idle', t: 0, vy: 0, y: GROUND_Y - def.h };
  if (kind === 'knifeFall') {
    ob.y = -120; // starts above the screen
    ob.state = 'warn'; // shadow first, then it drops
    ob.t = 0;
    ob.vy = 0;
  }
  if (kind === 'knifeSlide') {
    ob.vx = -260; // slides left, toward the turkey
  }
  world.obstacles.push(ob);
  // Harder as the run goes on: spawns get closer together.
  const difficulty = Math.min(1, world.distance / GOAL_DISTANCE);
  const gap = range(world.rng, 560 - difficulty * 180, 860 - difficulty * 260);
  world.nextSpawnAt = world.scroll + 1280 + gap;
}

function spawnPickup(world) {
  const kind = chance(world.rng, 0.12) ? 'feather' : 'corn';
  const x = world.scroll + 1280 + range(world.rng, 0, 200);
  const y = chance(world.rng, 0.35) ? GROUND_Y - 150 : GROUND_Y - 46;
  world.pickups.push({ kind, x, y, taken: false, bob: range(world.rng, 0, 6) });
  world.nextPickupAt = world.scroll + 1280 + range(world.rng, 500, 1100);
}

function spawnHaystack(world) {
  const x = world.scroll + 1280 + range(world.rng, 0, 240);
  world.haystacks.push({ x, w: 110 });
  world.nextHayAt = world.scroll + 1280 + range(world.rng, 2600, 4200);
}

// Advance the world by dt seconds at the turkey's speed.
export function updateWorld(world, speed, dt, turkey) {
  const dx = speed * dt;
  world.scroll += dx;
  world.distance = world.scroll / 12;

  if (world.scroll + 1280 > world.nextSpawnAt) spawnObstacle(world);
  if (world.scroll + 1280 > world.nextPickupAt) spawnPickup(world);
  if (world.scroll + 1280 > world.nextHayAt) spawnHaystack(world);

  const horizon = world.scroll - 300;
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > horizon);
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > horizon);
  world.haystacks = world.haystacks.filter((h) => h.x + h.w > horizon);

  for (const ob of world.obstacles) {
    ob.t += dt;
    if (ob.kind === 'knifeFall') {
      if (ob.state === 'warn' && ob.t > 0.7) {
        ob.state = 'falling';
        ob.vy = 60;
      } else if (ob.state === 'falling') {
        ob.vy += 4200 * dt;
        ob.y += ob.vy * dt;
        if (ob.y >= GROUND_Y - ob.h) {
          ob.y = GROUND_Y - ob.h;
          ob.state = 'stuck';
          ob.t = 0; // stuck knives linger, then fade out
        }
      }
    }
    if (ob.kind === 'knifeSlide') ob.x += ob.vx * dt;
  }
  world.obstacles = world.obstacles.filter((o) => !(o.state === 'stuck' && o.t > 6));

  // The back door appears at the goal.
  if (world.distance >= GOAL_DISTANCE && !world.spawnedGoal) {
    world.spawnedGoal = true;
  }
}

// The haystack the turkey is standing in front of, if any.
export function haystackNear(world, turkeyScreenX) {
  for (const h of world.haystacks) {
    const sx = worldToScreen(world, h.x);
    if (turkeyScreenX > sx - 30 && turkeyScreenX < sx + h.w + 30) return h;
  }
  return null;
}

// Screen-space x of a world-space x. The camera follows the turkey, so an
// object spawned just off the right edge (world.scroll + 1280) appears at
// screen x 1280 and slides left as the world scrolls.
export function worldToScreen(world, wx) {
  return wx - world.scroll;
}

// AABB collision between the turkey and an obstacle. Returns the obstacle
// hit, or null. Falling knives only hurt once they are falling or stuck;
// their shadow is just a warning.
export function checkHit(world, hitbox) {
  for (const ob of world.obstacles) {
    if (ob.kind === 'knifeFall' && ob.state === 'warn') continue;
    const sx = worldToScreen(world, ob.x);
    if (hitbox.x < sx + ob.w && hitbox.x + hitbox.w > sx && hitbox.y < ob.y + ob.h && hitbox.y + hitbox.h > ob.y) {
      return ob;
    }
  }
  return null;
}

export function checkPickups(world, hitbox) {
  const got = [];
  for (const p of world.pickups) {
    if (p.taken) continue;
    const sx = worldToScreen(world, p.x);
    if (hitbox.x < sx + 34 && hitbox.x + hitbox.w > sx - 8 && hitbox.y < p.y + 34 && hitbox.y + hitbox.h > p.y - 8) {
      p.taken = true;
      got.push(p);
    }
  }
  return got;
}

export function removeObstacle(world, ob) {
  world.obstacles = world.obstacles.filter((o) => o !== ob);
}

export { OBSTACLE_TYPES, GROUND_Y };
