// All 7 Worlds of "Bruno no CodeVerso" — sized to jump_tuner.py physics reach (TILE = 48px)
// Every world includes: 3 Colecionáveis (Star Coins), 1 Checkpoint, Estrela de Poder crate,
// Heart crate, themed terrain/hazards, and its named Boss from the Roteiro!

export const TILE = 48;

function groundSeg(xTiles, widthTiles, topRow = 12, kind = 'ground') {
  return {
    x: xTiles * TILE,
    y: topRow * TILE,
    w: widthTiles * TILE,
    h: (16 - topRow) * TILE,
    kind,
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

function coinArc(startXTile, yRow, count, arch = 0.75) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const dy = -Math.sin(t * Math.PI) * arch * TILE;
    out.push({ x: (startXTile + i * 1.15) * TILE + 24, y: yRow * TILE + dy, collected: false });
  }
  return out;
}

function makeBoss(name, color, arenaStartTile, arenaEndTile, groundRow, hp, speed = 135) {
  return {
    name,
    color,
    x: (arenaEndTile - 6) * TILE,
    y: groundRow * TILE,
    w: 88,
    h: 82,
    vx: -speed,
    vy: 0,
    hp,
    maxHp: hp,
    alive: true,
    hurtTimer: 0,
    jumpCooldown: 1.5,
    minX: (arenaStartTile + 1.5) * TILE,
    maxX: (arenaEndTile - 4.2) * TILE,
    groundY: groundRow * TILE,
  };
}

export function buildLevel(index) {
  switch (index) {
    case 0: return buildWorld1Prototype();
    case 1: return buildWorld2Sprites();
    case 2: return buildWorld3Factory();
    case 3: return buildWorld4Desert();
    case 4: return buildWorld5Bay();
    case 5: return buildWorld6Clouds();
    default: return buildWorld7Core();
  }
}

// MUNDO 1: BOSQUE DO PROTÓTIPO — Chefe: Mascote Beta
function buildWorld1Prototype() {
  return {
    theme: 'w1_prototype',
    width: 82 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 37 * TILE, y: 11 * TILE, active: false },
    goal: { x: 78 * TILE, y: 12 * TILE, lockedUntilBossDead: true },
    platforms: [
      groundSeg(0, 14, 12),
      plat(14, 12.15, 5, 'bridge'),
      groundSeg(19, 13, 12),
      groundSeg(35, 11, 11),
      groundSeg(48, 9, 12),
      plat(57, 12.15, 4, 'bridge'),
      groundSeg(61, 21, 12), // Boss arena

      plat(8, 9.2, 3, 'floating'),
      plat(15, 8.6, 3.2, 'floating'),
      plat(25, 9.2, 3.5, 'floating'),
      plat(30.5, 7.2, 3, 'floating'),
      plat(40, 8.2, 3.5, 'floating'),
      plat(51, 9.0, 3, 'floating'),
      plat(64.5, 9.0, 3, 'floating'),
      plat(72.5, 9.0, 3, 'floating'),
    ],
    movingPlatforms: [],
    crates: [
      { x: 5.5 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 11.2 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 26 * TILE, y: 8.2 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
      { x: 41.2 * TILE, y: 7.2 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 65.5 * TILE, y: 8.0 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    ],
    coins: [
      ...coinArc(4, 10.3, 3, 0.5),
      ...coinArc(8.3, 8.0, 3, 0.4),
      ...coinArc(14.8, 7.4, 3, 0.7),
      ...coinArc(21, 10.8, 4, 0.4),
      ...coinArc(36.5, 9.7, 4, 0.5),
      ...coinArc(50.5, 7.8, 3, 0.4),
      ...coinArc(57.5, 10.6, 3, 0.7),
    ],
    starCoins: [
      { x: 16.5 * TILE, y: 6.8 * TILE, index: 0, collected: false },
      { x: 32 * TILE, y: 5.8 * TILE, index: 1, collected: false },
      { x: 66 * TILE, y: 6.4 * TILE, index: 2, collected: false },
    ],
    enemies: [
      { type: 'goomba', x: 22 * TILE, y: 12 * TILE, minX: 19.5 * TILE, maxX: 30.5 * TILE, vx: -85 },
      { type: 'goomba', x: 39 * TILE, y: 11 * TILE, minX: 35.5 * TILE, maxX: 45 * TILE, vx: -95 },
      { type: 'goomba', x: 52 * TILE, y: 12 * TILE, minX: 48.5 * TILE, maxX: 56 * TILE, vx: -95 },
    ],
    bounces: [{ x: 33.4 * TILE, y: 12 * TILE }],
    spikes: [],
    signs: [
      { x: 3.2 * TILE, y: 12 * TILE, text: '→' },
      { x: 20.1 * TILE, y: 12 * TILE, text: '→' },
      { x: 62.2 * TILE, y: 12 * TILE, text: '→' },
    ],
    boss: makeBoss('Mascote Beta', '#f2b824', 61, 80, 12, 3, 125),
  };
}

// MUNDO 2: VALE DOS SPRITES — Chefe: Pintor Pixel
function buildWorld2Sprites() {
  return {
    theme: 'w2_sprites',
    width: 86 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 48 * TILE, y: 11.5 * TILE, active: false },
    goal: { x: 82 * TILE, y: 12 * TILE, lockedUntilBossDead: true },
    platforms: [
      groundSeg(0, 10, 12),
      plat(12, 10.5, 4, 'floating'),
      plat(18, 9.0, 4, 'floating'),
      groundSeg(24, 11, 11.5),
      plat(27, 7.6, 3.5, 'floating'),
      plat(37, 10.2, 3.5, 'floating'),
      groundSeg(46, 12, 11.5),
      plat(50, 7.8, 3.5, 'floating'),
      groundSeg(63, 23, 12), // Boss arena
      plat(67, 8.8, 3.2, 'floating'),
      plat(76, 8.8, 3.2, 'floating'),
    ],
    movingPlatforms: [
      { x: 42 * TILE, y: 9.8 * TILE, w: 3 * TILE, h: 32, ax: 41 * TILE, bx: 44.5 * TILE, ay: 9.8 * TILE, by: 9.8 * TILE, speed: 1.3 },
      { x: 59 * TILE, y: 10.0 * TILE, w: 3 * TILE, h: 32, ax: 58.8 * TILE, bx: 61.2 * TILE, ay: 10.4 * TILE, by: 8.6 * TILE, speed: 1.4 },
    ],
    crates: [
      { x: 13.5 * TILE, y: 9.5 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 28 * TILE, y: 6.6 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
      { x: 51 * TILE, y: 6.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 68 * TILE, y: 7.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    ],
    coins: [
      ...coinArc(4, 10.5, 4, 0.5),
      ...coinArc(12.4, 9.2, 3, 0.5),
      ...coinArc(18.5, 7.8, 3, 0.5),
      ...coinArc(30, 10.2, 4, 0.5),
      ...coinArc(53, 10.2, 4, 0.4),
    ],
    starCoins: [
      { x: 20 * TILE, y: 6.6 * TILE, index: 0, collected: false },
      { x: 43 * TILE, y: 7.4 * TILE, index: 1, collected: false },
      { x: 77.5 * TILE, y: 6.8 * TILE, index: 2, collected: false },
    ],
    enemies: [
      { type: 'goomba', x: 29 * TILE, y: 11.5 * TILE, minX: 25 * TILE, maxX: 34 * TILE, vx: -105 },
      { type: 'flyer', x: 43 * TILE, y: 7.6 * TILE, minX: 39 * TILE, maxX: 46 * TILE, vx: -95, baseY: 7.6 * TILE },
      { type: 'goomba', x: 54 * TILE, y: 11.5 * TILE, minX: 47 * TILE, maxX: 57 * TILE, vx: -110 },
    ],
    bounces: [
      { x: 8.8 * TILE, y: 12 * TILE },
      { x: 25.5 * TILE, y: 11.5 * TILE },
    ],
    spikes: [],
    signs: [{ x: 6.2 * TILE, y: 12 * TILE, text: '→' }],
    boss: makeBoss('Pintor Pixel', '#ff4fa3', 63, 84, 12, 3, 140),
  };
}

// MUNDO 3: FÁBRICA DO CÓDIGO — Chefe: Compilador 3000
function buildWorld3Factory() {
  return {
    theme: 'w3_factory',
    width: 82 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 42 * TILE, y: 12 * TILE, active: false },
    goal: { x: 78 * TILE, y: 12 * TILE, lockedUntilBossDead: true },
    platforms: [
      groundSeg(0, 14, 12, 'stone'),
      plat(16, 10.4, 3.5, 'stone'),
      plat(21.5, 9.2, 3.5, 'stone'),
      groundSeg(27, 11, 12, 'stone'),
      groundSeg(41, 11, 12, 'stone'),
      plat(53.5, 10.2, 3.5, 'stone'),
      groundSeg(59, 23, 12, 'stone'),
      plat(63, 8.8, 3.2, 'stone'),
      plat(72, 8.8, 3.2, 'stone'),
    ],
    movingPlatforms: [
      { x: 38.2 * TILE, y: 10.6 * TILE, w: 2.6 * TILE, h: 32, ax: 37.8 * TILE, bx: 40.0 * TILE, ay: 10.6 * TILE, by: 9.2 * TILE, speed: 1.5 },
      { x: 45 * TILE, y: 9.0 * TILE, w: 3 * TILE, h: 32, ax: 43 * TILE, bx: 49 * TILE, ay: 9.0 * TILE, by: 9.0 * TILE, speed: 1.6 },
    ],
    crates: [
      { x: 6 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 29 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
      { x: 44 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 64 * TILE, y: 7.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    ],
    coins: [
      ...coinArc(4, 10.5, 3, 0.5),
      ...coinArc(16.3, 9.1, 3, 0.4),
      ...coinArc(21.8, 7.9, 3, 0.4),
      ...coinArc(45, 7.6, 4, 0.5),
    ],
    starCoins: [
      { x: 23.2 * TILE, y: 7.2 * TILE, index: 0, collected: false },
      { x: 47 * TILE, y: 6.4 * TILE, index: 1, collected: false },
      { x: 73.5 * TILE, y: 6.8 * TILE, index: 2, collected: false },
    ],
    enemies: [
      { type: 'goomba', x: 31 * TILE, y: 12 * TILE, minX: 27.5 * TILE, maxX: 37 * TILE, vx: -115 },
      { type: 'flyer', x: 54 * TILE, y: 7.8 * TILE, minX: 50 * TILE, maxX: 58 * TILE, vx: -115, baseY: 7.8 * TILE },
    ],
    bounces: [{ x: 51 * TILE, y: 12 * TILE }],
    spikes: [
      { x: 9.5 * TILE, y: 12 * TILE - 22, w: 2 * TILE, h: 22 },
      { x: 33 * TILE, y: 12 * TILE - 22, w: 2 * TILE, h: 22 },
    ],
    signs: [{ x: 4.2 * TILE, y: 12 * TILE, text: '→' }],
    boss: makeBoss('Compilador 3000', '#ff8c24', 59, 80, 12, 4, 148),
  };
}

// MUNDO 4: DESERTO DOS BUGS — Chefe: Rei Bugado
function buildWorld4Desert() {
  return {
    theme: 'w4_desert',
    width: 84 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 45 * TILE, y: 11 * TILE, active: false },
    goal: { x: 80 * TILE, y: 12 * TILE, lockedUntilBossDead: true },
    platforms: [
      groundSeg(0, 12, 12),
      plat(14.5, 10.5, 3.5, 'stone'),
      plat(20.5, 9.2, 3.5, 'stone'),
      groundSeg(26, 12, 11.5),
      plat(40, 10.5, 3.2, 'stone'),
      groundSeg(44, 12, 11),
      groundSeg(61, 23, 12),
      plat(65, 8.8, 3.2, 'stone'),
      plat(74, 8.8, 3.2, 'stone'),
    ],
    movingPlatforms: [
      { x: 57 * TILE, y: 10.6 * TILE, w: 3 * TILE, h: 32, ax: 56.5 * TILE, bx: 59.5 * TILE, ay: 10.8 * TILE, by: 9.2 * TILE, speed: 1.5 },
    ],
    crates: [
      { x: 7 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 21.5 * TILE, y: 8.2 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
      { x: 47 * TILE, y: 10 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 66 * TILE, y: 7.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    ],
    coins: [
      ...coinArc(4, 10.5, 3, 0.5),
      ...coinArc(15, 9.2, 3, 0.5),
      ...coinArc(28, 10.2, 4, 0.4),
      ...coinArc(48, 9.6, 4, 0.5),
    ],
    starCoins: [
      { x: 16.2 * TILE, y: 7.4 * TILE, index: 0, collected: false },
      { x: 32 * TILE, y: 7.4 * TILE, index: 1, collected: false },
      { x: 75.5 * TILE, y: 6.8 * TILE, index: 2, collected: false },
    ],
    enemies: [
      { type: 'goomba', x: 30 * TILE, y: 11.5 * TILE, minX: 26.5 * TILE, maxX: 37 * TILE, vx: -120 },
      { type: 'flyer', x: 42 * TILE, y: 7.8 * TILE, minX: 38 * TILE, maxX: 46 * TILE, vx: -115, baseY: 7.8 * TILE },
      { type: 'goomba', x: 51 * TILE, y: 11 * TILE, minX: 45 * TILE, maxX: 55 * TILE, vx: -120 },
    ],
    bounces: [{ x: 11 * TILE, y: 12 * TILE }, { x: 36.5 * TILE, y: 11.5 * TILE }],
    spikes: [{ x: 29 * TILE, y: 11.5 * TILE - 22, w: 2 * TILE, h: 22 }],
    signs: [{ x: 3.8 * TILE, y: 12 * TILE, text: '→' }],
    boss: makeBoss('Rei Bugado', '#e8c41c', 61, 82, 12, 4, 152),
  };
}

// MUNDO 5: BAÍA DOS DADOS — Chefe: Kraken Buffer
function buildWorld5Bay() {
  return {
    theme: 'w5_bay',
    width: 86 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.3 * TILE },
    checkpoint: { x: 43 * TILE, y: 11 * TILE, active: false },
    goal: { x: 82 * TILE, y: 11.5 * TILE, lockedUntilBossDead: true },
    platforms: [
      groundSeg(0, 10, 11.5),
      plat(10, 11.65, 6, 'bridge'),
      groundSeg(16, 8, 11.5),
      plat(26, 10.2, 4, 'floating'),
      plat(30, 10.35, 6, 'bridge'),
      groundSeg(36, 10, 11),
      plat(48, 9.8, 4, 'floating'),
      plat(55, 11.2, 5, 'bridge'),
      groundSeg(60, 26, 11.5),
      plat(65, 8.4, 3.2, 'floating'),
      plat(75, 8.4, 3.2, 'floating'),
    ],
    movingPlatforms: [
      { x: 52.5 * TILE, y: 10.2 * TILE, w: 2.6 * TILE, h: 32, ax: 52.2 * TILE, bx: 52.2 * TILE, ay: 11.2 * TILE, by: 7.8 * TILE, speed: 1.5 },
    ],
    crates: [
      { x: 18 * TILE, y: 10.5 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 27.5 * TILE, y: 9.2 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
      { x: 41 * TILE, y: 10 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 66 * TILE, y: 7.4 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    ],
    coins: [
      ...coinArc(11, 10.1, 4, 0.6),
      ...coinArc(31, 8.8, 4, 0.6),
      ...coinArc(48.5, 8.5, 3, 0.4),
      ...coinArc(55.5, 9.8, 4, 0.6),
    ],
    starCoins: [
      { x: 13 * TILE, y: 7.8 * TILE, index: 0, collected: false },
      { x: 33 * TILE, y: 6.8 * TILE, index: 1, collected: false },
      { x: 76.5 * TILE, y: 6.4 * TILE, index: 2, collected: false },
    ],
    enemies: [
      { type: 'goomba', x: 20 * TILE, y: 11.5 * TILE, minX: 16.5 * TILE, maxX: 23.5 * TILE, vx: -115 },
      { type: 'flyer', x: 32 * TILE, y: 8.2 * TILE, minX: 27 * TILE, maxX: 36 * TILE, vx: -120, baseY: 8.2 * TILE },
      { type: 'flyer', x: 50 * TILE, y: 7.5 * TILE, minX: 46 * TILE, maxX: 55 * TILE, vx: 120, baseY: 7.5 * TILE },
    ],
    bounces: [{ x: 23 * TILE, y: 11.5 * TILE }, { x: 44.5 * TILE, y: 11 * TILE }],
    spikes: [],
    signs: [{ x: 8 * TILE, y: 11.5 * TILE, text: '→' }],
    boss: makeBoss('Kraken Buffer', '#00b4d8', 61, 84, 11.5, 4, 155),
  };
}

// MUNDO 6: NUVENS DA REDE — Chefe: Falcão Firewall
function buildWorld6Clouds() {
  return {
    theme: 'w6_clouds',
    width: 88 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 10.3 * TILE },
    checkpoint: { x: 42 * TILE, y: 10.0 * TILE, active: false },
    goal: { x: 84 * TILE, y: 11.0 * TILE, lockedUntilBossDead: true },
    platforms: [
      groundSeg(0, 9, 10.5),
      plat(9, 10.65, 6, 'bridge'),
      groundSeg(15, 7, 10.5),
      plat(26, 11.0, 5, 'floating'),
      plat(31, 11.15, 6, 'bridge'),
      groundSeg(37, 9, 10.0),
      plat(51, 10.2, 4.5, 'floating'),
      plat(58.5, 9.2, 4, 'floating'),
      groundSeg(65, 23, 11.0),
      plat(69, 8.0, 3.2, 'floating'),
      plat(78, 8.0, 3.2, 'floating'),
    ],
    movingPlatforms: [
      { x: 47 * TILE, y: 9.8 * TILE, w: 3 * TILE, h: 32, ax: 46.5 * TILE, bx: 49.5 * TILE, ay: 9.8 * TILE, by: 9.8 * TILE, speed: 1.6 },
    ],
    crates: [
      { x: 17 * TILE, y: 9.5 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 39.5 * TILE, y: 9.0 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
      { x: 52.5 * TILE, y: 9.2 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 70 * TILE, y: 7.0 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    ],
    coins: [
      ...coinArc(10, 9.2, 4, 0.7),
      ...coinArc(22.5, 9.0, 4, 0.9),
      ...coinArc(32, 9.6, 4, 0.7),
      ...coinArc(59, 7.8, 3, 0.5),
    ],
    starCoins: [
      { x: 24 * TILE, y: 7.2 * TILE, index: 0, collected: false },
      { x: 48 * TILE, y: 7.2 * TILE, index: 1, collected: false },
      { x: 79.5 * TILE, y: 6.0 * TILE, index: 2, collected: false },
    ],
    enemies: [
      { type: 'flyer', x: 28 * TILE, y: 8.4 * TILE, minX: 24.5 * TILE, maxX: 32 * TILE, vx: -120, baseY: 8.4 * TILE },
      { type: 'goomba', x: 41 * TILE, y: 10.0 * TILE, minX: 37.5 * TILE, maxX: 45 * TILE, vx: -120 },
      { type: 'flyer', x: 60 * TILE, y: 7.2 * TILE, minX: 56 * TILE, maxX: 64 * TILE, vx: 125, baseY: 7.2 * TILE },
    ],
    bounces: [{ x: 20.5 * TILE, y: 10.5 * TILE }, { x: 44.5 * TILE, y: 10.0 * TILE }],
    spikes: [],
    signs: [{ x: 7.2 * TILE, y: 10.5 * TILE, text: '→' }],
    boss: makeBoss('Falcão Firewall', '#3a86ff', 65, 86, 11.0, 5, 165),
  };
}

// MUNDO 7: NÚCLEO DO SISTEMA — Chefe Final: Corrompida
function buildWorld7Core() {
  return {
    theme: 'w7_core',
    width: 78 * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint: { x: 48.5 * TILE, y: 12 * TILE, active: false },
    goal: { x: 74 * TILE, y: 12 * TILE, lockedUntilBossDead: true },
    platforms: [
      groundSeg(0, 14, 12, 'stone'),
      plat(16, 10.8, 3.5, 'stone'),
      plat(21.5, 9.6, 3.5, 'stone'),
      groundSeg(27, 13, 12, 'stone'),
      plat(42, 10.5, 3.5, 'stone'),
      groundSeg(47.5, 30, 12, 'stone'), // Grand Final Boss Citadel Arena
      plat(52, 8.8, 3.4, 'stone'),
      plat(64, 8.8, 3.4, 'stone'),
    ],
    movingPlatforms: [
      { x: 32 * TILE, y: 9.2 * TILE, w: 3 * TILE, h: 32, ax: 30 * TILE, bx: 37 * TILE, ay: 9.2 * TILE, by: 9.2 * TILE, speed: 1.6 },
    ],
    crates: [
      { x: 6 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
      { x: 29 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 43 * TILE, y: 9.5 * TILE, w: TILE, h: TILE, content: 'star', broken: false },
      { x: 53.2 * TILE, y: 7.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: 65.2 * TILE, y: 7.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
    ],
    coins: [
      ...coinArc(4, 10.6, 3, 0.5),
      ...coinArc(16.3, 9.5, 3, 0.4),
      ...coinArc(21.8, 8.3, 3, 0.4),
      ...coinArc(31, 7.8, 4, 0.5),
      ...coinArc(52.4, 7.4, 3, 0.4),
      ...coinArc(64.4, 7.4, 3, 0.4),
    ],
    starCoins: [
      { x: 23.2 * TILE, y: 7.4 * TILE, index: 0, collected: false },
      { x: 34.2 * TILE, y: 6.4 * TILE, index: 1, collected: false },
      { x: 59 * TILE, y: 6.8 * TILE, index: 2, collected: false },
    ],
    enemies: [
      { type: 'goomba', x: 30 * TILE, y: 12 * TILE, minX: 27.5 * TILE, maxX: 32.2 * TILE, vx: -115 },
      { type: 'flyer', x: 40 * TILE, y: 8.2 * TILE, minX: 37 * TILE, maxX: 46 * TILE, vx: -125, baseY: 8.2 * TILE },
    ],
    bounces: [{ x: 49.4 * TILE, y: 12 * TILE }],
    spikes: [
      { x: 10 * TILE, y: 12 * TILE - 22, w: 2 * TILE, h: 22 },
      { x: 33 * TILE, y: 12 * TILE - 22, w: 2.5 * TILE, h: 22 },
    ],
    signs: [{ x: 4.2 * TILE, y: 12 * TILE, text: '→' }],
    boss: makeBoss('Corrompida', '#b5179e', 48, 75, 12, 6, 175),
  };
}
