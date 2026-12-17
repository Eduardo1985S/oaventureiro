// 4 hand-crafted levels sized to jump_tuner.py reach (TILE = 48px, jump ~3.8 tiles = 182px, gap reach ~5.3 tiles)
// Every gap on the critical path is <= 3.8 tiles unless aided by a rope bridge, bounce mushroom, or Rayman glide!

export const TILE = 48;

function groundSeg(xTiles, widthTiles, topRow = 12) {
  return {
    x: xTiles * TILE,
    y: topRow * TILE,
    w: widthTiles * TILE,
    h: (16 - topRow) * TILE,
    kind: 'ground',
  };
}

function plat(xTiles, yRow, widthTiles, kind = 'floating') {
  return {
    x: xTiles * TILE,
    y: yRow * TILE,
    w: widthTiles * TILE,
    h: kind === 'bridge' ? 20 : 38,
    kind,
  };
}

function coinArc(startXTile, yRow, count, arch = 0.8) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const dy = -Math.sin(t * Math.PI) * arch * TILE;
    out.push({ x: (startXTile + i * 1.15) * TILE + 24, y: yRow * TILE + dy, collected: false });
  }
  return out;
}

export function buildLevel(index) {
  if (index === 0) return buildLevel1();
  if (index === 1) return buildLevel2();
  if (index === 2) return buildLevel3();
  return buildLevel4Boss();
}

// =========================================================================
// LEVEL 1-1: PLANÍCIE DAS RUÍNAS (Faithful to Image 2!)
// =========================================================================
function buildLevel1() {
  const platforms = [
    groundSeg(0, 14, 12),
    plat(14, 12.15, 5, 'bridge'), // Iconic rope bridge over waterfall!
    groundSeg(19, 13, 12),
    groundSeg(35, 11, 11),
    groundSeg(48, 12, 12),
    plat(60, 12.15, 4, 'bridge'),
    groundSeg(64, 16, 12),

    // Floating grassy platforms
    plat(8, 9.2, 3, 'floating'),
    plat(15, 8.6, 3.2, 'floating'),
    plat(25, 9.2, 3.5, 'floating'),
    plat(30.5, 7.2, 3, 'floating'),
    plat(40, 8.2, 3.5, 'floating'),
    plat(52, 9.0, 3, 'floating'),
    plat(56.5, 7.0, 3, 'floating'),
    plat(67, 9.0, 3, 'floating'),
  ];

  const crates = [
    { x: 5.5 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
    { x: 11.2 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
    { x: 26 * TILE, y: 8.2 * TILE, w: TILE, h: TILE, content: 'star', broken: false }, // Estrela de Poder!
    { x: 41.2 * TILE, y: 7.2 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    { x: 53 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
  ];

  const coins = [
    ...coinArc(4, 10.3, 3, 0.5),
    ...coinArc(8.3, 8.0, 3, 0.4),
    ...coinArc(14.8, 7.4, 3, 0.7),
    ...coinArc(21, 10.8, 4, 0.4),
    ...coinArc(36.5, 9.7, 4, 0.5),
    ...coinArc(49.5, 10.8, 3, 0.4),
    ...coinArc(60.5, 10.6, 3, 0.7),
    ...coinArc(67.3, 7.8, 3, 0.4),
  ];

  const starCoins = [
    { x: 16.5 * TILE, y: 6.8 * TILE, index: 0, collected: false },
    { x: 32 * TILE, y: 5.8 * TILE, index: 1, collected: false },
    { x: 58 * TILE, y: 5.6 * TILE, index: 2, collected: false },
  ];

  const enemies = [
    { type: 'goomba', x: 22 * TILE, y: 12 * TILE, minX: 19.5 * TILE, maxX: 30.5 * TILE, vx: -85 },
    { type: 'goomba', x: 39 * TILE, y: 11 * TILE, minX: 35.5 * TILE, maxX: 45 * TILE, vx: -95 },
    { type: 'goomba', x: 51 * TILE, y: 12 * TILE, minX: 48.5 * TILE, maxX: 59 * TILE, vx: -95 },
    { type: 'goomba', x: 69 * TILE, y: 12 * TILE, minX: 65 * TILE, maxX: 73 * TILE, vx: -100 },
  ];

  const signs = [
    { x: 3.2 * TILE, y: 12 * TILE, text: '→' },
    { x: 20.1 * TILE, y: 12 * TILE, text: '→' },
    { x: 66 * TILE, y: 12 * TILE, text: '→' },
  ];

  const bounces = [
    { x: 33.4 * TILE, y: 12 * TILE },
  ];

  return {
    theme: 'meadow',
    width: 80 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 37 * TILE, y: 11 * TILE, active: false },
    goal: { x: 75.5 * TILE, y: 12 * TILE },
    platforms,
    movingPlatforms: [],
    crates,
    coins,
    starCoins,
    enemies,
    bounces,
    spikes: [],
    signs,
    boss: null,
  };
}

// =========================================================================
// LEVEL 1-2: CACHOEIRA DOURADA
// =========================================================================
function buildLevel2() {
  const platforms = [
    groundSeg(0, 10, 12),
    plat(12, 10.5, 4, 'floating'),
    plat(18, 9.0, 4, 'floating'),
    groundSeg(24, 11, 11.5),
    plat(37, 10.5, 3.5, 'floating'),
    plat(48, 9.5, 4, 'floating'),
    groundSeg(54, 12, 11.5),
    plat(68, 10.0, 4, 'floating'),
    groundSeg(74, 14, 12),

    // Upper secret platforms
    plat(27, 7.6, 3.5, 'floating'),
    plat(57.5, 7.8, 3.5, 'floating'),
  ];

  const movingPlatforms = [
    { x: 42 * TILE, y: 10.2 * TILE, w: 3 * TILE, h: 32, ax: 41.5 * TILE, bx: 45.8 * TILE, ay: 10.2 * TILE, by: 10.2 * TILE, speed: 1.2 },
    { x: 66 * TILE, y: 8.5 * TILE, w: 2.8 * TILE, h: 32, ax: 65.5 * TILE, bx: 65.5 * TILE, ay: 10.5 * TILE, by: 6.5 * TILE, speed: 1.4 },
  ];

  const bounces = [
    { x: 8.8 * TILE, y: 12 * TILE },
    { x: 25.5 * TILE, y: 11.5 * TILE },
    { x: 55.5 * TILE, y: 11.5 * TILE },
  ];

  const crates = [
    { x: 13.5 * TILE, y: 9.5 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
    { x: 28 * TILE, y: 6.6 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
    { x: 58.5 * TILE, y: 6.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    { x: 76 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
  ];

  const coins = [
    ...coinArc(4, 10.5, 4, 0.5),
    ...coinArc(12.4, 9.2, 3, 0.5),
    ...coinArc(18.5, 7.8, 3, 0.5),
    ...coinArc(30, 10.2, 4, 0.5),
    ...coinArc(42.5, 8.8, 3, 0.6),
    ...coinArc(48.5, 8.2, 3, 0.4),
    ...coinArc(60, 10.2, 4, 0.4),
    ...coinArc(68.5, 8.6, 3, 0.5),
  ];

  const starCoins = [
    { x: 20 * TILE, y: 6.6 * TILE, index: 0, collected: false },
    { x: 44 * TILE, y: 7.4 * TILE, index: 1, collected: false },
    { x: 66.8 * TILE, y: 5.2 * TILE, index: 2, collected: false },
  ];

  const enemies = [
    { type: 'goomba', x: 29 * TILE, y: 11.5 * TILE, minX: 25 * TILE, maxX: 34 * TILE, vx: -105 },
    { type: 'goomba', x: 33 * TILE, y: 11.5 * TILE, minX: 26 * TILE, maxX: 34.5 * TILE, vx: 90 },
    { type: 'flyer', x: 49.5 * TILE, y: 7.4 * TILE, minX: 46 * TILE, maxX: 53 * TILE, vx: -95, baseY: 7.4 * TILE },
    { type: 'goomba', x: 60 * TILE, y: 11.5 * TILE, minX: 55 * TILE, maxX: 65 * TILE, vx: -110 },
    { type: 'goomba', x: 79 * TILE, y: 12 * TILE, minX: 75 * TILE, maxX: 82 * TILE, vx: -105 },
  ];

  return {
    theme: 'waterfall',
    width: 88 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 56.5 * TILE, y: 11.5 * TILE, active: false },
    goal: { x: 84 * TILE, y: 12 * TILE },
    platforms,
    movingPlatforms,
    crates,
    coins,
    starCoins,
    enemies,
    bounces,
    spikes: [],
    signs: [
      { x: 6.5 * TILE, y: 12 * TILE, text: '→' },
      { x: 75 * TILE, y: 12 * TILE, text: '→' },
    ],
    boss: null,
  };
}

// =========================================================================
// LEVEL 1-3: PONTE DOS VENTOS (Glide & Rope Bridge Showcase!)
// =========================================================================
function buildLevel3() {
  const platforms = [
    groundSeg(0, 9, 10.5),
    plat(9, 10.65, 6, 'bridge'),
    groundSeg(15, 7, 10.5),
    plat(26, 11.0, 5, 'floating'), // Glide gap! (4 tiles wide, higher launch!)
    plat(31, 11.15, 6, 'bridge'),
    groundSeg(37, 8, 10.0),
    plat(49.5, 10.5, 4.5, 'floating'),
    plat(57.5, 9.2, 4, 'floating'),
    plat(65.5, 10.2, 5, 'floating'),
    plat(70.5, 10.35, 6, 'bridge'),
    groundSeg(76.5, 14, 11.0),

    // High aerial bonus islands
    plat(20, 7.2, 3, 'floating'),
    plat(53, 6.8, 3, 'floating'),
  ];

  const movingPlatforms = [
    { x: 45.8 * TILE, y: 10.0 * TILE, w: 3 * TILE, h: 32, ax: 45.3 * TILE, bx: 48.2 * TILE, ay: 10.0 * TILE, by: 10.0 * TILE, speed: 1.5 },
    { x: 62 * TILE, y: 9.5 * TILE, w: 2.8 * TILE, h: 32, ax: 62 * TILE, bx: 64.5 * TILE, ay: 9.5 * TILE, by: 8.2 * TILE, speed: 1.35 },
  ];

  const bounces = [
    { x: 20.5 * TILE, y: 10.5 * TILE },
    { x: 43.2 * TILE, y: 10.0 * TILE },
    { x: 59 * TILE, y: 9.2 * TILE },
  ];

  const crates = [
    { x: 17 * TILE, y: 9.5 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
    { x: 39.5 * TILE, y: 9.0 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
    { x: 54 * TILE, y: 5.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    { x: 67.5 * TILE, y: 9.2 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
  ];

  const coins = [
    ...coinArc(10, 9.2, 4, 0.7),
    ...coinArc(22.5, 9.0, 4, 0.9),
    ...coinArc(32, 9.6, 4, 0.7),
    ...coinArc(50.2, 9.2, 3, 0.5),
    ...coinArc(66, 8.8, 3, 0.5),
    ...coinArc(71.5, 8.8, 4, 0.7),
  ];

  const starCoins = [
    { x: 21.5 * TILE, y: 5.6 * TILE, index: 0, collected: false },
    { x: 46.8 * TILE, y: 7.4 * TILE, index: 1, collected: false },
    { x: 73.5 * TILE, y: 7.4 * TILE, index: 2, collected: false },
  ];

  const enemies = [
    { type: 'goomba', x: 18 * TILE, y: 10.5 * TILE, minX: 15.5 * TILE, maxX: 21.5 * TILE, vx: -100 },
    { type: 'flyer', x: 28 * TILE, y: 8.4 * TILE, minX: 24.5 * TILE, maxX: 32 * TILE, vx: -110, baseY: 8.4 * TILE },
    { type: 'goomba', x: 41 * TILE, y: 10.0 * TILE, minX: 37.5 * TILE, maxX: 44.5 * TILE, vx: -110 },
    { type: 'flyer', x: 59 * TILE, y: 7.2 * TILE, minX: 55.5 * TILE, maxX: 63 * TILE, vx: 115, baseY: 7.2 * TILE },
    { type: 'goomba', x: 80 * TILE, y: 11.0 * TILE, minX: 77 * TILE, maxX: 84 * TILE, vx: -115 },
  ];

  return {
    theme: 'skybridge',
    width: 90 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 10.3 * TILE },
    checkpoint: { x: 38.5 * TILE, y: 10.0 * TILE, active: false },
    goal: { x: 86 * TILE, y: 11.0 * TILE },
    platforms,
    movingPlatforms,
    crates,
    coins,
    starCoins,
    enemies,
    bounces,
    spikes: [],
    signs: [
      { x: 7.2 * TILE, y: 10.5 * TILE, text: '→' },
      { x: 78 * TILE, y: 11.0 * TILE, text: '→' },
    ],
    boss: null,
  };
}

// =========================================================================
// LEVEL 1-★: CASTELO DA RELÍQUIA (Boss Arena: Rei Cogumelo!)
// =========================================================================
function buildLevel4Boss() {
  const platforms = [
    groundSeg(0, 14, 12),
    plat(16, 10.8, 3.5, 'stone'),
    plat(21.5, 9.6, 3.5, 'stone'),
    groundSeg(27, 13, 12),
    plat(42, 10.5, 3.5, 'stone'),
    groundSeg(47.5, 25, 12), // Grand Boss Arena!

    // Arena flanking stone ledges
    plat(51, 9.0, 3.2, 'stone'),
    plat(61, 9.0, 3.2, 'stone'),
  ];

  const movingPlatforms = [
    { x: 32 * TILE, y: 9.2 * TILE, w: 3 * TILE, h: 32, ax: 30 * TILE, bx: 37 * TILE, ay: 9.2 * TILE, by: 9.2 * TILE, speed: 1.5 },
  ];

  const spikes = [
    { x: 10 * TILE, y: 12 * TILE - 22, w: 2 * TILE, h: 22 },
    { x: 33 * TILE, y: 12 * TILE - 22, w: 2.5 * TILE, h: 22 },
  ];

  const crates = [
    { x: 6 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
    { x: 29 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    { x: 43 * TILE, y: 9.5 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
    { x: 52.2 * TILE, y: 8.0 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
  ];

  const coins = [
    ...coinArc(4, 10.6, 3, 0.5),
    ...coinArc(16.3, 9.5, 3, 0.4),
    ...coinArc(21.8, 8.3, 3, 0.4),
    ...coinArc(31, 7.8, 4, 0.5),
    ...coinArc(51.4, 7.6, 3, 0.4),
    ...coinArc(61.4, 7.6, 3, 0.4),
  ];

  const starCoins = [
    { x: 23.2 * TILE, y: 7.4 * TILE, index: 0, collected: false },
    { x: 34.2 * TILE, y: 6.4 * TILE, index: 1, collected: false },
    { x: 57.5 * TILE, y: 7.2 * TILE, index: 2, collected: false },
  ];

  const enemies = [
    { type: 'goomba', x: 30 * TILE, y: 12 * TILE, minX: 27.5 * TILE, maxX: 32.2 * TILE, vx: -100 },
    { type: 'flyer', x: 40 * TILE, y: 8.2 * TILE, minX: 37 * TILE, maxX: 46 * TILE, vx: -115, baseY: 8.2 * TILE },
  ];

  const boss = {
    name: 'Rei Cogumelo',
    x: 61 * TILE,
    y: 12 * TILE,
    w: 92,
    h: 84,
    vx: -135,
    vy: 0,
    hp: 5,
    maxHp: 5,
    alive: true,
    hurtTimer: 0,
    jumpCooldown: 1.6,
    minX: 48.8 * TILE,
    maxX: 68.5 * TILE,
    groundY: 12 * TILE,
  };

  return {
    theme: 'castle',
    width: 73 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 48.5 * TILE, y: 12 * TILE, active: false },
    goal: { x: 69.5 * TILE, y: 12 * TILE, lockedUntilBossDead: true },
    platforms,
    movingPlatforms,
    crates,
    coins,
    starCoins,
    enemies,
    bounces: [{ x: 49.4 * TILE, y: 12 * TILE }],
    spikes,
    signs: [{ x: 4.2 * TILE, y: 12 * TILE, text: '→' }],
    boss,
  };
}
