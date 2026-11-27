// Gobble Run — tuning constants and the autumn palette.
// One file, one job: every number the game balances on lives here.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 620; // top of the ground line, in canvas pixels
export const GOAL_DISTANCE = 1000; // metres to the back door — escape!

// Physics (pixels, seconds)
export const PHYSICS = {
  gravity: 2600,
  jumpVelocity: -950,
  baseSpeed: 250, // turkey cruise speed, px/s
  minSpeed: 120, // slowest the turkey can trot
  maxSpeed: 430, // fastest sprint
  accel: 320, // px/s^2 when holding right
  decel: 420, // px/s^2 when holding left / braking
  stumbleTime: 0.6, // seconds the turkey is floored after a hit
  invulnerableTime: 1.6, // seconds of mercy after a hit
  hideRegain: 3.0, // metres of farmer gap regained per second hidden
  startGap: 26, // metres between turkey and Farmer Gus at the start
  maxGap: 42, // metres — further than this and Gus gives up a little
  catchupGain: 9, // metres Gus gains when the turkey stumbles
  cornGap: 0.5, // metres regained per corn eaten — a burst of energy
};

// Zones the run passes through, by distance in metres.
export const ZONES = [
  { name: 'The Farmyard', from: 0, to: 300, sky: ['#f7b267', '#f4845f'], ground: '#8a5a2b' },
  { name: 'The Cornfield', from: 300, to: 650, sky: ['#f9c784', '#e07a5f'], ground: '#7a4a22' },
  { name: 'The Kitchen', from: 650, to: 1000, sky: ['#e8b04b', '#b4552d'], ground: '#5d3a1a' },
];

export function zoneAt(distance) {
  for (const z of ZONES) if (distance >= z.from && distance < z.to) return z;
  return ZONES[ZONES.length - 1];
}

// Autumn palette — every colour the renderer uses.
export const COLORS = {
  turkeyBody: '#8b5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#a06a35',
  turkeyWattle: '#d62828',
  turkeyBeak: '#f4a259',
  turkeyFeather: '#5c3a1e',
  turkeyTail: ['#c96f2e', '#e07a3f', '#a8542a', '#e8a04c', '#8b4513'],
  farmerHat: '#4a3728',
  farmerShirt: '#b8452e',
  farmerOveralls: '#3b5b8c',
  farmerSkin: '#e8b88a',
  farmerBoot: '#2e2118',
  corn: '#f4d35e',
  featherGold: '#ffd60a',
  knifeBlade: '#d9dee3',
  knifeHandle: '#3a2e26',
  ovenBody: '#4b4b52',
  ovenGlow: '#ff7b1c',
  hay: '#e9c46a',
  fence: '#7a5230',
  hudPanel: 'rgba(46, 24, 8, 0.72)',
  hudText: '#fff3d6',
  danger: '#e63946',
  safe: '#70d6a0',
};
