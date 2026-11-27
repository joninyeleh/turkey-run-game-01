// Gobble Run — deterministic screenshot states, driven by ?shot= in the URL.
// ?shot=start    title screen
// ?shot=play     mid-run in the farmyard, Gus closing in, HUD up
// ?shot=kitchen  deep in the kitchen zone, oven and sliding knife in frame
// ?shot=end      the ESCAPED end screen
// &freeze=N pauses the simulation after N frames so the shot is stable.

export function readShotParams() {
  const q = new URLSearchParams(window.location.search);
  return {
    shot: q.get('shot') || null,
    freeze: Number(q.get('freeze') || 0),
    seed: Number(q.get('seed') || 20261127),
  };
}

// Place the run at a screenshot moment. Returns nothing; the game object is
// mutated in place so the normal loop renders it.
export function applyShot(game, params) {
  const shot = params.shot;
  if (!shot) return;
  if (shot === 'start') {
    game.screen = 'title';
    return;
  }
  if (shot === 'end') {
    game.startRun(params.seed);
    game.world.distance = 1000;
    game.world.scroll = 1000 * 12 - 1000; // back door in frame, right of the panel
    game.run.score = 2840;
    game.run.corn = 14;
    game.run.time = 52.4;
    game.endRun('escaped');
    return;
  }
  game.startRun(params.seed);
  if (shot === 'play') {
    // Farmyard, 120 m in: a fence ahead, corn to grab, Gus 6 m back.
    game.world.scroll = 120 * 12;
    game.world.distance = 120;
    game.world.nextSpawnAt = game.world.scroll + 700;
    game.world.obstacles.push({
      kind: 'fence', x: game.world.scroll + 760, y: 620 - 52, w: 26, h: 52,
      state: 'idle', t: 0, vy: 0,
    });
    game.world.obstacles.push({
      kind: 'knifeFall', x: game.world.scroll + 980, y: -120, w: 34, h: 90,
      state: 'warn', t: 0.2, vy: 0,
    });
    game.world.pickups.push({ kind: 'corn', x: game.world.scroll + 560, y: 620 - 46, taken: false, bob: 0 });
    game.world.pickups.push({ kind: 'corn', x: game.world.scroll + 620, y: 620 - 46, taken: false, bob: 2 });
    game.world.haystacks.push({ x: game.world.scroll + 1080, w: 110 });
    game.farmer.gap = 6;
    game.run.score = 480;
    game.run.corn = 3;
    game.run.lives = 3;
    game.showBanner('THE FARMYARD — RUN!');
  } else if (shot === 'kitchen') {
    // Kitchen, 780 m in: the oven glowing, a knife sliding, Gus 5 m back.
    game.world.scroll = 780 * 12;
    game.world.distance = 780;
    game.world.nextSpawnAt = game.world.scroll + 1400;
    game.world.obstacles.push({
      kind: 'oven', x: game.world.scroll + 980, y: 620 - 118, w: 96, h: 118,
      state: 'idle', t: 0, vy: 0,
    });
    game.world.obstacles.push({
      kind: 'knifeSlide', x: game.world.scroll + 1220, y: 620 - 18, w: 74, h: 18,
      state: 'idle', t: 0, vy: 0, vx: -260,
    });
    game.world.obstacles.push({
      kind: 'hotfloor', x: game.world.scroll + 700, y: 620 - 14, w: 130, h: 14,
      state: 'idle', t: 0, vy: 0,
    });
    game.world.pickups.push({ kind: 'feather', x: game.world.scroll + 460, y: 620 - 150, taken: false, bob: 1 });
    game.farmer.gap = 18;
    game.run.score = 1930;
    game.run.corn = 11;
    game.run.lives = 2;
    game.showBanner('THE KITCHEN — MIND THE OVEN!');
  }
}
