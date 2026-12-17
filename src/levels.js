// Long 6-Act Mario Wii Level Builder for all 42 Stages (7 Worlds × 6 Stages) of "Bruno no CodeVerso"
// Every stage spans ~175–210 tiles (~8,400–10,100 px) following the classic 6-act Nintendo curve:
//   Act 1: Safe Introduction
//   Act 2: Signature Gimmick Showcase
//   Act 3: Escalating Obstacles + 1st Data Crystal
//   Act 4: Mid-Stage Checkpoint + Secret High Bonus + 2nd Data Crystal
//   Act 5: Climax Challenge (Glitch Blocks / Power Star / Energy Potion) + 3rd Data Crystal
//   Act 6: Classic Mario Staircase to Flagpole (or Mini-Boss / World Boss Arena on X-T & X-C!)

import { WORLD_NODES } from './state.js';

export const TILE = 48;

function groundSeg(xTiles, widthTiles, topRow = 12, kind = 'ground') {
  const bottomRow = Math.max(16, topRow + 4);
  return {
    x: xTiles * TILE,
    y: topRow * TILE,
    w: widthTiles * TILE,
    h: (bottomRow - topRow) * TILE,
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

function wallPillar(xTiles, topRow, widthTiles, bottomRow = 12, kind = 'stone') {
  return {
    x: xTiles * TILE,
    y: topRow * TILE,
    w: widthTiles * TILE,
    h: (bottomRow - topRow) * TILE,
    kind,
  };
}

function coinArc(startXTile, yRow, count, arch = 0.7) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const dy = -Math.sin(t * Math.PI) * arch * TILE;
    out.push({ x: (startXTile + i * 1.1) * TILE + 24, y: yRow * TILE + dy, collected: false });
  }
  return out;
}

function makeGlitchBlock(xTiles, yRow, widthTiles = 2) {
  return {
    x: xTiles * TILE,
    y: yRow * TILE,
    w: widthTiles * TILE,
    h: 34,
    state: 'solid', // 'solid' | 'shaking' | 'gone'
    timer: 0,
  };
}

function addMarioStaircase(platforms, coins, startX, groundRow, baseKind) {
  // Classic Super Mario ascending steps + safe flat run-up to the Star Flagpole!
  for (let step = 0; step < 5; step++) {
    const w = 5 - step;
    platforms.push(
      wallPillar(startX + step, groundRow - 1 - step * 0.72, 1.05, groundRow, baseKind === 'ground' ? 'stone' : baseKind)
    );
    coins.push({
      x: (startX + step + 0.5) * TILE,
      y: (groundRow - 2.1 - step * 0.72) * TILE,
      collected: false,
    });
    if (w < 0) break;
  }
}

export function buildStage(worldIndex, stageIndex) {
  const world = WORLD_NODES[worldIndex] || WORLD_NODES[0];
  const stage = world.stages[stageIndex] || world.stages[0];

  // TRUE VERTICAL CLIMBING TOWER for every World's X-T Fortress (Mario Wii 1-Torre!)
  if (stage.kind === 'tower') {
    return buildVerticalTower(world, stage, worldIndex);
  }

  const isStoneWorld =
    world.theme === 'w3_factory' || world.theme === 'w7_core' || stage.kind === 'castle';
  const baseKind = isStoneWorld ? 'stone' : 'ground';
  const platKind = isStoneWorld ? 'stone' : 'floating';
  const diff = worldIndex * 0.14 + stageIndex * 0.08;
  const eSpd = Math.round(92 + diff * 55);

  const platforms = [];
  const movingPlatforms = [];
  const glitchBlocks = [];
  const fireBars = [];
  const crates = [];
  const coins = [];
  const starCoins = [];
  const enemies = [];
  const bounces = [];
  const spikes = [];
  const signs = [];

  let cursor = 0;
  // Offset ground to row 16 inside a taller 22-row (1056px) level so high skyways scroll vertically!
  const G = 16;

  // =========================================================================
  // ACT 1 — SAFE INTRODUCTION (0 .. ~26 tiles)
  // =========================================================================
  platforms.push(groundSeg(0, 15, 12, baseKind));
  signs.push({ x: 3.0 * TILE, y: 12 * TILE, text: '→' });
  coins.push(...coinArc(4.2, 10.4, 4, 0.55));
  crates.push(
    { x: 6.2 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
    { x: 11.4 * TILE, y: 11 * TILE, w: TILE, h: TILE, content: stageIndex === 0 ? 'coins' : 'potion', broken: false }
  );
  platforms.push(plat(8.5, 9.0, 3.2, platKind));
  coins.push(...coinArc(8.8, 7.8, 3, 0.35));

  // Transition bridge or opening hop
  platforms.push(plat(15, 12.15, 5, 'bridge'));
  coins.push(...coinArc(15.6, 10.6, 4, 0.7));
  platforms.push(groundSeg(20, 13, 12, baseKind));
  signs.push({ x: 21.0 * TILE, y: 12 * TILE, text: '→' });
  enemies.push({ type: 'goomba', x: 25 * TILE, y: 12 * TILE, minX: 21.5 * TILE, maxX: 31.5 * TILE, vx: -eSpd });
  crates.push({ x: 28 * TILE, y: 8.6 * TILE, w: TILE, h: TILE, content: 'coins', broken: false });
  platforms.push(plat(26.5, 9.6, 4, platKind));
  cursor = 33;

  // =========================================================================
  // ACT 2 — STAGE SIGNATURE GIMMICK (~33 .. ~70 tiles)
  // =========================================================================
  if (stage.gimmick === 'vertical') {
    // Wall-jump canyon & terraced climbs!
    platforms.push(groundSeg(cursor + 2, 12, 11.2, baseKind));
    bounces.push({ x: (cursor + 4.5) * TILE, y: 11.2 * TILE });
    platforms.push(plat(cursor + 6, 7.5, 4, platKind));
    coins.push(...coinArc(cursor + 6.4, 6.2, 4, 0.4));
    // Tall Wall-Jump Chimney Walls!
    platforms.push(wallPillar(cursor + 15, 6.2, 2.2, 12, 'stone'));
    platforms.push(wallPillar(cursor + 21.2, 5.2, 2.4, 12, 'stone'));
    platforms.push(groundSeg(cursor + 14, 14, 12, baseKind));
    coins.push(...coinArc(cursor + 17.5, 9.2, 3, 0.8));
    platforms.push(plat(cursor + 25, 8.2, 4.5, platKind));
    platforms.push(groundSeg(cursor + 29, 11, 11, baseKind));
    enemies.push(
      { type: 'goomba', x: (cursor + 8) * TILE, y: 11.2 * TILE, minX: (cursor + 3) * TILE, maxX: (cursor + 13) * TILE, vx: -eSpd },
      { type: 'flyer', x: (cursor + 27) * TILE, y: 6.4 * TILE, minX: (cursor + 23.5) * TILE, maxX: (cursor + 31) * TILE, vx: -eSpd, baseY: 6.4 * TILE }
    );
    cursor += 40;
  } else if (stage.gimmick === 'bridges') {
    // Sweeping aerial rope bridges + Rayman glide canyons!
    platforms.push(plat(cursor, 12.15, 6, 'bridge'));
    coins.push(...coinArc(cursor + 0.8, 10.4, 5, 0.85));
    platforms.push(groundSeg(cursor + 6, 7, 11.2, baseKind));
    bounces.push({ x: (cursor + 11.5) * TILE, y: 11.2 * TILE });
    platforms.push(plat(cursor + 15.5, 9.2, 4.5, platKind));
    platforms.push(plat(cursor + 20, 9.35, 6, 'bridge'));
    coins.push(...coinArc(cursor + 20.8, 7.8, 5, 0.7));
    platforms.push(groundSeg(cursor + 26, 12, 11, baseKind));
    enemies.push(
      { type: 'flyer', x: (cursor + 17) * TILE, y: 7.2 * TILE, minX: (cursor + 13) * TILE, maxX: (cursor + 21) * TILE, vx: -eSpd, baseY: 7.2 * TILE },
      { type: 'goomba', x: (cursor + 31) * TILE, y: 11 * TILE, minX: (cursor + 27) * TILE, maxX: (cursor + 37) * TILE, vx: -eSpd }
    );
    cursor += 38;
  } else if (stage.gimmick === 'tower' || stage.gimmick === 'boss') {
    // Stone fortress gauntlet with spikes, glitch blocks & moving lifts!
    platforms.push(groundSeg(cursor + 2, 12, 12, 'stone'));
    spikes.push({ x: (cursor + 6) * TILE, y: 12 * TILE - 22, w: 2 * TILE, h: 22 });
    glitchBlocks.push(makeGlitchBlock(cursor + 15.5, 10.8, 2.6), makeGlitchBlock(cursor + 20.0, 9.6, 2.6));
    coins.push(...coinArc(cursor + 15.6, 9.2, 5, 0.7));
    movingPlatforms.push({
      x: (cursor + 25) * TILE,
      y: 9.8 * TILE,
      w: 3 * TILE,
      h: 32,
      ax: (cursor + 24.2) * TILE,
      bx: (cursor + 28.5) * TILE,
      ay: 9.8 * TILE,
      by: 9.8 * TILE,
      speed: 1.45,
    });
    platforms.push(groundSeg(cursor + 32, 10, 11.5, 'stone'));
    enemies.push(
      { type: 'goomba', x: (cursor + 11) * TILE, y: 12 * TILE, minX: (cursor + 8.5) * TILE, maxX: (cursor + 13.5) * TILE, vx: -eSpd },
      { type: 'flyer', x: (cursor + 26) * TILE, y: 7.4 * TILE, minX: (cursor + 22) * TILE, maxX: (cursor + 31) * TILE, vx: -eSpd, baseY: 7.4 * TILE }
    );
    cursor += 42;
  } else if (stage.gimmick === 'gauntlet') {
    // Crumbling glitch blocks + branching high/low routes!
    platforms.push(groundSeg(cursor + 2, 9, 12, baseKind));
    glitchBlocks.push(
      makeGlitchBlock(cursor + 12.8, 11.2, 2.5),
      makeGlitchBlock(cursor + 17.0, 10.4, 2.5),
      makeGlitchBlock(cursor + 21.2, 9.6, 2.5)
    );
    coins.push(...coinArc(cursor + 13, 9.0, 6, 0.8));
    platforms.push(plat(cursor + 15, 7.0, 4.5, platKind)); // High secret branch!
    platforms.push(groundSeg(cursor + 25.5, 12, 11.5, baseKind));
    spikes.push({ x: (cursor + 30) * TILE, y: 11.5 * TILE - 22, w: 2 * TILE, h: 22 });
    enemies.push(
      { type: 'goomba', x: (cursor + 6) * TILE, y: 12 * TILE, minX: (cursor + 2.5) * TILE, maxX: (cursor + 10) * TILE, vx: -eSpd },
      { type: 'flyer', x: (cursor + 20) * TILE, y: 6.8 * TILE, minX: (cursor + 15) * TILE, maxX: (cursor + 25) * TILE, vx: eSpd, baseY: 6.8 * TILE }
    );
    cursor += 38;
  } else {
    // Classic Intro / Meadow Escalation (X-1)
    platforms.push(groundSeg(cursor + 2, 13, 11.2, baseKind));
    platforms.push(plat(cursor + 5, 8.4, 3.5, platKind));
    platforms.push(plat(cursor + 10.5, 6.8, 3.5, platKind));
    coins.push(...coinArc(cursor + 5.2, 7.2, 4, 0.4));
    bounces.push({ x: (cursor + 13.8) * TILE, y: 11.2 * TILE });
    platforms.push(plat(cursor + 17, 9.4, 4, platKind));
    platforms.push(plat(cursor + 21, 9.55, 5, 'bridge'));
    platforms.push(groundSeg(cursor + 26, 12, 12, baseKind));
    enemies.push(
      { type: 'goomba', x: (cursor + 8) * TILE, y: 11.2 * TILE, minX: (cursor + 3) * TILE, maxX: (cursor + 12.5) * TILE, vx: -eSpd },
      { type: 'goomba', x: (cursor + 31) * TILE, y: 12 * TILE, minX: (cursor + 26.5) * TILE, maxX: (cursor + 37) * TILE, vx: -eSpd }
    );
    cursor += 38;
  }

  // =========================================================================
  // ACT 3 — OBSTACLE DEVELOPMENT + 1ST CRISTAL DE DADOS (~70 .. ~100 tiles)
  // =========================================================================
  const act3Start = cursor;
  platforms.push(plat(cursor + 2, 10.2, 4, platKind));
  platforms.push(plat(cursor + 8, 8.2, 4, platKind));
  // 1st Data Crystal high on the aerial bonus platform!
  starCoins.push({ x: (cursor + 10) * TILE, y: 6.5 * TILE, index: 0, collected: false });
  crates.push({ x: (cursor + 3.5) * TILE, y: 9.2 * TILE, w: TILE, h: TILE, content: 'potion', broken: false }); // Energy Shot Power-up!

  movingPlatforms.push({
    x: (cursor + 14.5) * TILE,
    y: 9.6 * TILE,
    w: 3.2 * TILE,
    h: 32,
    ax: (cursor + 13.5) * TILE,
    bx: (cursor + 18.5) * TILE,
    ay: 9.6 * TILE,
    by: 8.6 * TILE,
    speed: 1.35 + diff * 0.25,
  });

  platforms.push(groundSeg(cursor + 22, 14, 11.5, baseKind));
  coins.push(...coinArc(cursor + 23.5, 10.0, 5, 0.5));
  enemies.push(
    { type: 'goomba', x: (cursor + 27) * TILE, y: 11.5 * TILE, minX: (cursor + 22.5) * TILE, maxX: (cursor + 34.5) * TILE, vx: -eSpd },
    { type: 'flyer', x: (cursor + 16) * TILE, y: 6.6 * TILE, minX: (cursor + 12) * TILE, maxX: (cursor + 21) * TILE, vx: -eSpd, baseY: 6.6 * TILE }
  );
  cursor = act3Start + 36;

  // =========================================================================
  // ACT 4 — MID-STAGE CHECKPOINT + SECRET HIGH SKYWAY + 2ND CRISTAL (~106 .. ~136)
  // =========================================================================
  const checkpoint = { x: (cursor + 3) * TILE, y: 11.5 * TILE, active: false };
  platforms.push(groundSeg(cursor, 12, 11.5, baseKind));
  crates.push({ x: (cursor + 6.5) * TILE, y: 10.5 * TILE, w: TILE, h: TILE, content: 'heart', broken: false });
  bounces.push({ x: (cursor + 10) * TILE, y: 11.5 * TILE });

  // High Secret Skyway Reward Zone reachable from bounce mushroom!
  platforms.push(plat(cursor + 13, 7.2, 4.5, platKind));
  platforms.push(plat(cursor + 19.5, 6.4, 4.5, platKind));
  coins.push(...coinArc(cursor + 13.5, 5.8, 5, 0.45));
  starCoins.push({ x: (cursor + 21.8) * TILE, y: 4.9 * TILE, index: 1, collected: false });

  // Safe lower main route underneath the secret skyway
  platforms.push(plat(cursor + 12, 11.65, 6, 'bridge'));
  platforms.push(groundSeg(cursor + 18, 12, 11.5, baseKind));
  enemies.push(
    { type: 'goomba', x: (cursor + 22) * TILE, y: 11.5 * TILE, minX: (cursor + 18.5) * TILE, maxX: (cursor + 29) * TILE, vx: -eSpd - 10 },
    { type: 'goomba', x: (cursor + 27) * TILE, y: 11.5 * TILE, minX: (cursor + 19) * TILE, maxX: (cursor + 29.5) * TILE, vx: eSpd }
  );
  crates.push({ x: (cursor + 24) * TILE, y: 10.5 * TILE, w: TILE, h: TILE, content: 'star', broken: false }); // Estrela de Poder!
  cursor += 30;

  // =========================================================================
  // ACT 5 — CLIMAX GAUNTLET + 3RD CRISTAL DE DADOS (~136 .. ~170)
  // =========================================================================
  platforms.push(plat(cursor + 2, 10.5, 3.5, platKind));
  glitchBlocks.push(
    makeGlitchBlock(cursor + 7.2, 9.8, 2.6),
    makeGlitchBlock(cursor + 11.6, 9.0, 2.6)
  );
  coins.push(...coinArc(cursor + 7.4, 8.0, 5, 0.6));

  platforms.push(groundSeg(cursor + 15.5, 11, 11.2, baseKind));
  if (worldIndex >= 1 || stageIndex >= 2) {
    spikes.push({ x: (cursor + 19.5) * TILE, y: 11.2 * TILE - 22, w: 2 * TILE, h: 22 });
  }
  platforms.push(plat(cursor + 18.5, 7.6, 4, platKind));
  // 3rd Data Crystal!
  starCoins.push({ x: (cursor + 20.5) * TILE, y: 6.0 * TILE, index: 2, collected: false });

  movingPlatforms.push({
    x: (cursor + 28.5) * TILE,
    y: 10.2 * TILE,
    w: 3.2 * TILE,
    h: 32,
    ax: (cursor + 27.6) * TILE,
    bx: (cursor + 32.0) * TILE,
    ay: 10.4 * TILE,
    by: 9.2 * TILE,
    speed: 1.5 + diff * 0.25,
  });

  enemies.push(
    { type: 'flyer', x: (cursor + 10) * TILE, y: 6.8 * TILE, minX: (cursor + 5) * TILE, maxX: (cursor + 15) * TILE, vx: -eSpd - 10, baseY: 6.8 * TILE },
    { type: 'goomba', x: (cursor + 24) * TILE, y: 11.2 * TILE, minX: (cursor + 22) * TILE, maxX: (cursor + 26) * TILE, vx: -eSpd - 15 }
  );
  cursor += 35;

  // =========================================================================
  // ACT 6 — MARIO STAIRCASE TO FLAGPOLE OR BOSS ARENA (~170 .. ~204)
  // =========================================================================
  let boss = null;
  let goal = null;

  if (stage.kind === 'tower' || stage.kind === 'castle') {
    const arenaStart = cursor;
    const arenaW = 28;
    platforms.push(groundSeg(arenaStart, arenaW, 12, 'stone'));
    platforms.push(plat(arenaStart + 4.5, 8.8, 3.5, 'stone'));
    platforms.push(plat(arenaStart + 15.5, 8.8, 3.5, 'stone'));
    crates.push(
      { x: (arenaStart + 5.5) * TILE, y: 7.8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false },
      { x: (arenaStart + 16.5) * TILE, y: 7.8 * TILE, w: TILE, h: TILE, content: 'potion', broken: false }
    );
    signs.push({ x: (arenaStart + 1.5) * TILE, y: 12 * TILE, text: '→' });

    const bossHp = stage.kind === 'castle' ? Math.min(7, 4 + Math.floor(worldIndex / 2)) : 3;
    const bossSpd = 132 + worldIndex * 10 + (stage.kind === 'castle' ? 14 : 0);
    boss = {
      name: stage.bossName || world.bossName,
      color: world.fragmentColor,
      x: (arenaStart + 18) * TILE,
      y: 12 * TILE,
      w: stage.kind === 'castle' ? 92 : 76,
      h: stage.kind === 'castle' ? 84 : 70,
      vx: -bossSpd,
      vy: 0,
      hp: bossHp,
      maxHp: bossHp,
      alive: true,
      hurtTimer: 0,
      jumpCooldown: 1.4,
      minX: (arenaStart + 2) * TILE,
      maxX: (arenaStart + arenaW - 6) * TILE,
      groundY: 12 * TILE,
    };

    goal = { x: (arenaStart + arenaW - 3.2) * TILE, y: 12 * TILE, lockedUntilBossDead: true };
    cursor = arenaStart + arenaW;
  } else {
    const endStart = cursor;
    const endW = 22;
    platforms.push(groundSeg(endStart, endW, 12, baseKind));
    signs.push({ x: (endStart + 1.8) * TILE, y: 12 * TILE, text: '→' });
    addMarioStaircase(platforms, coins, endStart + 4.5, 12, baseKind);
    goal = { x: (endStart + 16.5) * TILE, y: 12 * TILE, lockedUntilBossDead: false };
    cursor = endStart + endW;
  }

  // Add spinning Fire/Laser Bars in Castles and Factory/Core worlds!
  if (stage.kind === 'castle' || world.theme === 'w3_factory' || world.theme === 'w7_core') {
    fireBars.push(
      { x: 52 * TILE, y: 10.2 * TILE, orbs: 4, speed: 1.7, phase: 0 },
      { x: 146 * TILE, y: 9.8 * TILE, orbs: 4, speed: -1.9, phase: 1.2 }
    );
    // Conveyor belt in Act 3
    platforms.push({ x: 82 * TILE, y: 11.4 * TILE, w: 6 * TILE, h: 32, kind: 'conveyor', speed: 135 });
  }

  return {
    theme: world.theme,
    isVertical: false,
    width: cursor * TILE,
    height: 15 * TILE,
    spawn: { x: 2.2 * TILE, y: 11.8 * TILE },
    checkpoint,
    goal,
    platforms,
    movingPlatforms,
    glitchBlocks,
    fireBars,
    crates,
    coins,
    starCoins,
    enemies,
    bounces,
    spikes,
    signs,
    boss,
  };
}

// =========================================================================
// TRUE VERTICAL CLIMBING TOWER (Mario Wii 1-Torre style — 2,640 px tall!)
// =========================================================================
function buildVerticalTower(world, stage, worldIndex) {
  const W_TILES = 30;
  const H_TILES = 55; // 2,640 px tall!
  const eSpd = 95 + worldIndex * 12;

  const platforms = [
    // Left & Right outer fortress walls (great for Wall Jumps!)
    wallPillar(0, 0, 2, H_TILES, 'stone'),
    wallPillar(W_TILES - 2, 0, 2, H_TILES, 'stone'),
    // Ground floor at bottom of tower
    groundSeg(0, W_TILES, H_TILES - 2, 'stone'),
  ];
  const movingPlatforms = [];
  const glitchBlocks = [];
  const fireBars = [];
  const crates = [
    { x: 6 * TILE, y: (H_TILES - 3) * TILE, w: TILE, h: TILE, content: 'potion', broken: false },
    { x: 22 * TILE, y: (H_TILES - 3) * TILE, w: TILE, h: TILE, content: 'coins', broken: false },
  ];
  const coins = [];
  const starCoins = [];
  const enemies = [];
  const bounces = [{ x: 15 * TILE, y: (H_TILES - 2) * TILE }];
  const spikes = [];
  const signs = [{ x: 4 * TILE, y: (H_TILES - 2) * TILE, text: '↑' }];

  // Build alternating climbing tiers from bottom (row 50) up to Summit Arena (row 12)!
  let row = H_TILES - 5.5;
  let tier = 0;
  while (row > 14.5) {
    const leftSide = tier % 2 === 0;
    const xPos = leftSide ? 3.5 : 17.5;
    platforms.push(plat(xPos, row, 9, 'stone_plat'));
    coins.push(...coinArc(xPos + 1.5, row - 1.2, 4, 0.45));

    // Mid-tier helper stone / glitch block or conveyor
    if (tier % 3 === 1) {
      glitchBlocks.push(makeGlitchBlock(12.2, row - 1.6, 4.5));
    } else if (tier % 3 === 2) {
      movingPlatforms.push({
        x: 11 * TILE,
        y: (row - 1.4) * TILE,
        w: 4.5 * TILE,
        h: 32,
        ax: 9.5 * TILE,
        bx: 16.5 * TILE,
        ay: (row - 1.4) * TILE,
        by: (row - 1.4) * TILE,
        speed: 1.5,
      });
    } else {
      platforms.push(plat(12.5, row - 1.5, 4.5, 'stone_plat'));
    }

    // Bounce mushroom every 4 tiers for exhilarating vertical launch!
    if (tier % 4 === 2) {
      bounces.push({ x: (xPos + 4.5) * TILE, y: row * TILE });
    }

    // Patrolling & flying tower guards
    if (tier % 2 === 1) {
      enemies.push({
        type: 'goomba',
        x: (xPos + 4.5) * TILE,
        y: row * TILE,
        minX: (xPos + 0.8) * TILE,
        maxX: (xPos + 8.2) * TILE,
        vx: leftSide ? eSpd : -eSpd,
      });
    }
    if (tier % 4 === 3) {
      fireBars.push({ x: 15 * TILE, y: (row - 1.5) * TILE, orbs: 3, speed: tier % 2 === 0 ? 1.8 : -1.8, phase: tier });
    }

    // Place 3 Data Crystals at 25%, 55%, 82% of the tower climb!
    if (tier === 2) starCoins.push({ x: 25 * TILE, y: (row - 1.6) * TILE, index: 0, collected: false });
    if (tier === 6) starCoins.push({ x: 4.5 * TILE, y: (row - 1.6) * TILE, index: 1, collected: false });
    if (tier === 10) starCoins.push({ x: 25 * TILE, y: (row - 1.6) * TILE, index: 2, collected: false });

    row -= 3.1;
    tier++;
  }

  // Mid-tower Checkpoint around row 32
  platforms.push(plat(11, 31.5, 8, 'stone'));
  const checkpoint = { x: 15 * TILE, y: 31.5 * TILE, active: false };
  crates.push({ x: 12.5 * TILE, y: 30.5 * TILE, w: TILE, h: TILE, content: 'heart', broken: false });

  // Summit Mini-Boss Arena at row 12!
  platforms.push(plat(2, 12, W_TILES - 4, 'stone'));
  platforms.push(plat(6, 9, 4, 'stone'), plat(20, 9, 4, 'stone'));
  crates.push({ x: 7.2 * TILE, y: 8 * TILE, w: TILE, h: TILE, content: 'heart', broken: false });

  const boss = {
    name: stage.bossName || world.miniBossName,
    color: world.fragmentColor,
    x: 20 * TILE,
    y: 12 * TILE,
    w: 78,
    h: 72,
    vx: -(125 + worldIndex * 10),
    vy: 0,
    hp: 3 + Math.floor(worldIndex / 3),
    maxHp: 3 + Math.floor(worldIndex / 3),
    alive: true,
    hurtTimer: 0,
    jumpCooldown: 1.4,
    minX: 4 * TILE,
    maxX: (W_TILES - 5) * TILE,
    groundY: 12 * TILE,
  };

  return {
    theme: world.theme,
    isVertical: true,
    width: W_TILES * TILE,
    height: H_TILES * TILE,
    spawn: { x: 4.5 * TILE, y: (H_TILES - 2.2) * TILE },
    checkpoint,
    goal: { x: (W_TILES - 4.5) * TILE, y: 12 * TILE, lockedUntilBossDead: true },
    platforms,
    movingPlatforms,
    glitchBlocks,
    fireBars,
    crates,
    coins,
    starCoins,
    enemies,
    bounces,
    spikes,
    signs,
    boss,
  };
}
