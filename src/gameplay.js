// Fixed-timestep (60 Hz) Rayman + Super Mario Bros. U platformer engine
// Constants mathematically derived via platformer/scripts/jump_tuner.py:
//   TILE = 48, height = 3.8 tiles, apex_time = 0.36s, fall_mult = 1.8x

import { TILE, buildStage } from './levels.js';
import { drawBruno } from './brunoRenderer.js';
import { drawParallaxBackdrop, drawFlower } from './scenery.js';
import { drawStarShape, roundedRect } from './uiRenderer.js';
import { WORLD_NODES, STAGES_PER_WORLD } from './state.js';
import {
  getRockPattern,
  getCastlePattern,
  getCrateSprite,
  drawLushGrassCap,
  drawLushTree,
  drawLeafyBush,
} from './textures.js';
import { drawItemSprite } from './assets.js';

const TICK_DT = 1 / 60;
const RISE_GRAVITY = 2815;
const FALL_GRAVITY = 5067;
const JUMP_VELOCITY = -1013;
const MAX_FALL_SPEED = 1000;
const GLIDE_FALL_SPEED = 148;
const APEX_THRESHOLD = 210;
const APEX_HANG = 0.5;
const JUMP_CUT = 0.5;
const COYOTE_TICKS = 6; // 0.10s at 60 Hz
const BUFFER_TICKS = 7; // 0.12s at 60 Hz
const RUN_SPEED = 415;
const GROUND_ACCEL = 3800;
const GROUND_DECEL = 4200;
const AIR_ACCEL = 2500;
const CORNER_CORRECTION = 16;

function aabbOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class GameplayScene {
  constructor(worldIndex, stageIndex, state, sound, callbacks) {
    this.worldIndex = worldIndex;
    this.stageIndex = stageIndex;
    this.worldMeta = WORLD_NODES[worldIndex];
    this.levelMeta = this.worldMeta.stages[stageIndex];
    this.state = state;
    this.sound = sound;
    this.callbacks = callbacks;

    this.level = buildStage(worldIndex, stageIndex);
    this.reset(false);
  }

  reset(keepCheckpoint = false) {
    if (!keepCheckpoint) {
      this.level = buildStage(this.worldIndex, this.stageIndex);
      this.coins = 0;
      this.starCoinsCollected = [false, false, false];
      this.elapsed = 0;
    }

    const spawn =
      keepCheckpoint && this.level.checkpoint && this.level.checkpoint.active
        ? { x: this.level.checkpoint.x, y: this.level.checkpoint.y - 4 }
        : this.level.spawn;

    this.player = {
      x: spawn.x,
      y: spawn.y,
      w: 38,
      h: 64,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      gliding: false,
      wallDir: 0, // -1 touching left wall, +1 touching right wall
      wallJumpLock: 0,
      groundPounding: false,
      groundPoundWindup: 0,
      hp: 3,
      maxHp: 3,
      invulnTimer: 0,
      starTimer: 0,
      energyPower: false, // Bola de Energia active from Poção de Código!
      punchTimer: 0,
      punchCooldown: 0,
      punchHitSet: new Set(),
      landTimer: 0,
      squashX: 1,
      squashY: 1,
      animTime: 0,
      ridingPlatform: null,
    };

    this.tick = 0;
    this.lastGroundTick = -10000;
    this.lastPressTick = -10000;
    this.prevJumpDown = false;
    this.prevAttackDown = false;
    this.prevDownPressed = false;
    this.glideSfxTimer = 0;

    // Camera + game-feel juice (2D X & Y tracking + trauma shake + real-time hit-stop!)
    this.camX = Math.max(0, Math.min(Math.max(0, this.level.width - 1280), this.player.x - 420));
    this.camY = Math.max(0, Math.min(Math.max(0, this.level.height - 720), this.player.y - 440));
    this.trauma = 0;
    this.shakeT = 0;
    this.hitStopUntil = 0;

    this.particles = [];
    this.popups = [];
    this.pickups = [];
    this.projectiles = []; // Bola de Energia shots!
    this.goalReached = false;
    this.goalTimer = 0;
    this.flagY = 0;

    this.enemies = this.level.enemies.map((e, idx) => ({
      ...e,
      id: idx,
      w: 44,
      h: 40,
      alive: true,
      squashed: 0,
      animOffset: idx * 1.1,
    }));

    this.boss = this.level.boss ? { ...this.level.boss } : null;

    this.movingPlatforms = this.level.movingPlatforms.map((mp) => ({
      ...mp,
      t: 0,
      prevX: mp.x,
      prevY: mp.y,
      dx: 0,
      dy: 0,
    }));

    this.sound.startMusic(
      this.levelMeta.kind === 'castle' || this.levelMeta.kind === 'tower' || this.level.theme === 'w7_core'
        ? 'castle'
        : 'meadow'
    );
  }

  addTrauma(amount) {
    if (this.state.options.reduceShake) return;
    this.trauma = Math.min(1, this.trauma + amount);
  }

  triggerHitStop(durationSec) {
    const until = performance.now() + durationSec * 1000;
    this.hitStopUntil = Math.max(this.hitStopUntil, until);
  }

  spawnParticles(x, y, count, opts = {}) {
    const {
      color = '#fff4cc',
      speed = 190,
      gravity = 560,
      size = 6,
      life = 0.45,
      spreadY = -120,
    } = opts;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.75) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd + spreadY,
        gravity,
        size: size * (0.65 + Math.random() * 0.7),
        color: Array.isArray(color) ? color[i % color.length] : color,
        life: life * (0.7 + Math.random() * 0.5),
        maxLife: life,
      });
    }
  }

  spawnPopup(x, y, text, color = '#ffe44d') {
    this.popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  // Real-time update for camera trauma (always decays smoothly even during hit-stop!)
  updateRealTime(realDt) {
    if (this.trauma > 0) {
      this.trauma = Math.max(0, this.trauma - 1.75 * realDt);
      this.shakeT += realDt * 34;
    }
  }

  // Fixed 60 Hz physics tick
  fixedUpdate(input) {
    if (performance.now() < this.hitStopUntil) {
      return;
    }

    const dt = TICK_DT;
    this.tick++;
    this.player.animTime += dt;

    // Squash & stretch springs cleanly back to (1, 1)
    this.player.squashX += (1 - this.player.squashX) * 0.22;
    this.player.squashY += (1 - this.player.squashY) * 0.22;

    if (this.goalReached) {
      this.goalTimer += dt;
      this.flagY = Math.min(180, this.flagY + 260 * dt);
      this._updateParticles(dt);
      if (this.goalTimer >= 1.35) {
        this._finishVictory();
      }
      return;
    }

    this.elapsed += dt;

    // Update moving platforms first so Bruno rides them cleanly
    for (const mp of this.movingPlatforms) {
      mp.prevX = mp.x;
      mp.prevY = mp.y;
      mp.t += dt * mp.speed;
      const s = 0.5 - 0.5 * Math.cos(mp.t);
      mp.x = mp.ax + (mp.bx - mp.ax) * s;
      mp.y = mp.ay + (mp.by - mp.ay) * s;
      mp.dx = mp.x - mp.prevX;
      mp.dy = mp.y - mp.prevY;
    }

    const p = this.player;
    if (p.ridingPlatform) {
      p.x += p.ridingPlatform.dx;
      p.y += p.ridingPlatform.dy;
    }
    if (p.onConveyor) {
      p.x += p.onConveyor * dt;
    }

    // Timers
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.punchCooldown > 0) p.punchCooldown = Math.max(0, p.punchCooldown - dt);
    if (p.punchTimer > 0) p.punchTimer = Math.max(0, p.punchTimer - dt);
    if (p.landTimer > 0) p.landTimer = Math.max(0, p.landTimer - dt);
    if (p.wallJumpLock > 0) p.wallJumpLock = Math.max(0, p.wallJumpLock - dt);

    // Update crumbling Glitch Blocks
    for (const gb of this.level.glitchBlocks || []) {
      if (gb.state === 'shaking') {
        gb.timer -= dt;
        if (gb.timer <= 0) {
          gb.state = 'gone';
          gb.timer = 3.0;
          this.spawnParticles(gb.x + gb.w / 2, gb.y + gb.h / 2, 10, {
            color: ['#2ee2ff', '#ff4fa3', '#ffffff'],
            speed: 170,
            gravity: 400,
            size: 5,
            life: 0.4,
            spreadY: -60,
          });
        }
      } else if (gb.state === 'gone') {
        gb.timer -= dt;
        if (gb.timer <= 0) {
          gb.state = 'solid';
        }
      }
    }

    if (p.starTimer > 0) {
      p.starTimer = Math.max(0, p.starTimer - dt);
      if (this.tick % 3 === 0) {
        this.spawnParticles(p.x, p.y - 32, 1, {
          color: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ff85d5'],
          speed: 80,
          gravity: -40,
          size: 5,
          life: 0.35,
          spreadY: -10,
        });
      }
      if (p.starTimer === 0) {
        this.sound.startMusic(this.level.theme === 'w7_core' || this.level.theme === 'w3_factory' ? 'castle' : 'meadow');
      }
    }

    // Read edge-triggered inputs cleanly on fixed tick
    const jumpDown = Boolean(input.jump);
    const jumpPressed = jumpDown && !this.prevJumpDown;
    const jumpReleased = !jumpDown && this.prevJumpDown;
    this.prevJumpDown = jumpDown;

    const attackDown = Boolean(input.attack);
    const attackPressed = attackDown && !this.prevAttackDown;
    this.prevAttackDown = attackDown;

    const downDown = Boolean(input.down);
    const downPressed = downDown && !this.prevDownPressed;
    this.prevDownPressed = downDown;

    // Ground Pound trigger (S / ArrowDown while airborne!)
    if (downPressed && !p.onGround && !p.groundPounding) {
      p.groundPounding = true;
      p.groundPoundWindup = 0.09;
      p.vx = 0;
      p.vy = -120;
      p.gliding = false;
      p.squashX = 1.25;
      p.squashY = 0.78;
      this.sound.playPunch();
    }

    // Horizontal movement (locked briefly during Ground Pound or Wall Jump kick!)
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const speedMult = p.starTimer > 0 ? 1.2 : 1.0;
    const targetVx = moveDir * RUN_SPEED * speedMult;

    if (!p.groundPounding && p.wallJumpLock <= 0) {
      if (moveDir !== 0) {
        p.facing = moveDir;
        const accel = p.onGround ? GROUND_ACCEL : AIR_ACCEL;
        if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
        else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
      } else {
        const decel = p.onGround ? GROUND_DECEL : AIR_ACCEL * 0.45;
        if (p.vx > 0) p.vx = Math.max(0, p.vx - decel * dt);
        else if (p.vx < 0) p.vx = Math.min(0, p.vx + decel * dt);
      }
    }

    // Rayman Punch trigger (+ Bola de Energia shot when Energy Potion is active!)
    if (attackPressed && p.punchCooldown <= 0 && !p.groundPounding) {
      p.punchTimer = 0.28;
      p.punchCooldown = 0.34;
      p.punchHitSet = new Set();
      p.squashX = 1.22;
      p.squashY = 0.86;
      this.sound.playPunch();
      this.spawnParticles(p.x + p.facing * 26, p.y - 36, 4, {
        color: p.energyPower ? ['#2ee2ff', '#ffffff'] : ['#fff176', '#ffffff'],
        speed: 140,
        gravity: 40,
        size: 4.5,
        life: 0.22,
        spreadY: 0,
      });
      if (p.energyPower) {
        this.projectiles.push({
          x: p.x + p.facing * 32,
          y: p.y - 36,
          vx: p.facing * 640,
          life: 1.15,
          r: 14,
        });
      }
    }

    // Coyote time, Jump buffering & Wall Jump!
    if (p.onGround && p.vy >= 0) {
      this.lastGroundTick = this.tick;
    }
    if (jumpPressed) {
      this.lastPressTick = this.tick;
    }

    const canGroundJump =
      this.tick - this.lastPressTick <= BUFFER_TICKS &&
      this.tick - this.lastGroundTick <= COYOTE_TICKS;

    if (canGroundJump) {
      p.vy = JUMP_VELOCITY;
      p.onGround = false;
      p.groundPounding = false;
      p.ridingPlatform = null;
      this.lastPressTick = -10000;
      this.lastGroundTick = -10000;
      if (!jumpDown) {
        p.vy *= JUMP_CUT;
      }
      p.squashX = 0.78;
      p.squashY = 1.28;
      this.sound.playJump();
      this.spawnParticles(p.x, p.y, 5, {
        color: '#fff6db',
        speed: 120,
        gravity: 220,
        size: 5.5,
        life: 0.3,
        spreadY: -35,
      });
    } else if (jumpPressed && !p.onGround && p.wallDir !== 0) {
      // Wall Jump! (Mario Wii style kick off vertical walls)
      p.vx = -p.wallDir * 445;
      p.vy = -960;
      p.facing = -p.wallDir;
      p.wallJumpLock = 0.14;
      p.groundPounding = false;
      p.squashX = 0.76;
      p.squashY = 1.28;
      this.sound.playJump();
      this.spawnParticles(p.x + p.wallDir * 18, p.y - 32, 8, {
        color: ['#ffffff', '#ffe44d'],
        speed: 170,
        gravity: 280,
        size: 5,
        life: 0.3,
        spreadY: -60,
      });
    } else if (jumpReleased && p.vy < 0 && !p.groundPounding) {
      p.vy *= JUMP_CUT;
    }

    // Rayman Hover-Glide while holding Jump on descent!
    p.gliding = !p.onGround && !p.groundPounding && jumpDown && p.vy > 80;
    if (p.gliding) {
      this.glideSfxTimer += dt;
      if (this.glideSfxTimer > 0.16) {
        this.glideSfxTimer = 0;
        this.sound.playGlide();
      }
      if (this.tick % 4 === 0) {
        this.spawnParticles(p.x + (Math.random() - 0.5) * 32, p.y - 60, 1, {
          color: '#ffffff',
          speed: 45,
          gravity: 20,
          size: 4,
          life: 0.28,
          spreadY: 20,
        });
      }
    } else {
      this.glideSfxTimer = 0.16;
    }

    // Gravity with Ground Pound & Wall Slide friction
    let g = p.vy > 0 ? FALL_GRAVITY : RISE_GRAVITY;
    if (jumpDown && !p.groundPounding && Math.abs(p.vy) < APEX_THRESHOLD) {
      g *= APEX_HANG;
    }
    let maxFall = p.gliding ? GLIDE_FALL_SPEED : MAX_FALL_SPEED;

    if (p.groundPounding) {
      if (p.groundPoundWindup > 0) {
        p.groundPoundWindup -= dt;
        g = 0;
        p.vy = 0;
      } else {
        g = 4200;
        maxFall = 1150;
        p.vy = Math.max(p.vy, 920);
      }
    } else if (!p.onGround && p.wallDir !== 0 && p.vy > 40 && moveDir === p.wallDir) {
      // Wall Slide slow descent + dust!
      maxFall = 190;
      if (this.tick % 6 === 0) {
        this.spawnParticles(p.x + p.wallDir * 18, p.y - 28, 1, {
          color: '#f2e8cf',
          speed: 40,
          gravity: 90,
          size: 4,
          life: 0.24,
          spreadY: -20,
        });
      }
    }

    const solids = this._getSolids();

    // Move Horizontally + Resolve (detects wall contact for Wall Slide / Wall Jump!)
    p.wallDir = 0;
    p.x += p.vx * dt;
    p.x = Math.max(24, Math.min(this.level.width - 24, p.x));
    this._resolveHorizontal(solids);

    // Also probe 2px sideways for wall slide when already pressed flush against a wall
    if (!p.onGround && p.wallDir === 0 && moveDir !== 0) {
      const probe = { x: p.x - p.w / 2 + moveDir * 3, y: p.y - p.h + 8, w: p.w, h: p.h - 16 };
      for (const s of solids) {
        if (s.kind === 'bridge' || s.kind === 'floating' || s.kind === 'moving' || s.kind === 'glitch' || s.kind === 'stone_plat') continue;
        if (aabbOverlap(probe, s)) {
          p.wallDir = moveDir;
          break;
        }
      }
    }

    // Move Vertically (half-step Verlet) + Resolve
    const wasOnGround = p.onGround;
    const prevBottom = p.y;
    p.y += p.vy * dt + 0.5 * g * dt * dt;
    p.vy = Math.min(p.vy + g * dt, maxFall);
    p.onGround = false;
    p.ridingPlatform = null;
    p.onConveyor = 0;

    this._resolveVertical(solids, prevBottom, wasOnGround);

    // Footstep dust when running
    if (p.onGround && Math.abs(p.vx) > 220 && this.tick % 10 === 0) {
      this.spawnParticles(p.x - p.facing * 12, p.y - 2, 1, {
        color: '#f5ebd1',
        speed: 50,
        gravity: 120,
        size: 4.5,
        life: 0.25,
        spreadY: -20,
      });
    }

    // Fall into abyss check
    if (p.y > this.level.height + 140) {
      this._loseLife();
      return;
    }

    // Check active Rayman Punch hitbox against Crates, Enemies & Boss!
    if (p.punchTimer > 0.05 && p.punchTimer < 0.24) {
      this._checkPunchHits();
    }

    // Interactions
    this._updateProjectiles(dt);
    this._updateBounceMushrooms();
    this._updateCoinsAndStarCoins();
    this._updatePickups(dt);
    this._updateEnemies(dt);
    this._updateBoss(dt);
    this._updateSpikes();
    this._updateFireBars();
    this._updateCheckpointAndGoal();
    this._updateParticles(dt);

    // Smooth 2-axis Mario Wii camera follow (horizontal look-ahead + vertical climb tracking!)
    const lookAhead = this.level.isVertical ? 0 : p.facing * 110;
    const maxCamX = Math.max(0, this.level.width - 1280);
    const maxCamY = Math.max(0, this.level.height - 720);
    const targetCamX = Math.max(0, Math.min(maxCamX, p.x + lookAhead - 560));
    const targetCamY = Math.max(0, Math.min(maxCamY, p.y - 430));
    this.camX += (targetCamX - this.camX) * 0.1;
    this.camY += (targetCamY - this.camY) * 0.12;
  }

  _getSolids() {
    const list = [];
    for (const pl of this.level.platforms) {
      list.push(pl);
    }
    for (const mp of this.movingPlatforms) {
      list.push({ ...mp, kind: 'moving', ref: mp });
    }
    for (const gb of this.level.glitchBlocks || []) {
      if (gb.state !== 'gone') list.push({ ...gb, kind: 'glitch', ref: gb });
    }
    for (const c of this.level.crates) {
      if (!c.broken) list.push({ ...c, kind: 'crate', ref: c });
    }
    return list;
  }

  _playerBox() {
    const p = this.player;
    return { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h };
  }

  _resolveHorizontal(solids) {
    const p = this.player;
    const box = this._playerBox();
    for (const s of solids) {
      if (s.kind === 'bridge' || s.kind === 'floating' || s.kind === 'moving' || s.kind === 'glitch' || s.kind === 'stone_plat') continue;
      if (!aabbOverlap(box, s)) continue;
      if (p.vx > 0) {
        p.x = s.x - p.w / 2;
        p.vx = 0;
        if (!p.onGround) p.wallDir = 1;
      } else if (p.vx < 0) {
        p.x = s.x + s.w + p.w / 2;
        p.vx = 0;
        if (!p.onGround) p.wallDir = -1;
      }
      box.x = p.x - p.w / 2;
    }
  }

  _resolveVertical(solids, prevBottom, wasOnGround) {
    const p = this.player;
    const box = this._playerBox();
    for (const s of solids) {
      const isOneWay = s.kind === 'bridge' || s.kind === 'floating' || s.kind === 'moving' || s.kind === 'glitch' || s.kind === 'stone_plat';
      if (!aabbOverlap(box, s)) continue;

      if (p.vy >= 0) {
        if (isOneWay && prevBottom > s.y + 18) continue;
        p.y = s.y;
        const impactSpeed = p.vy;
        p.vy = 0;
        p.onGround = true;
        if (s.kind === 'moving') p.ridingPlatform = s.ref;
        if (s.kind === 'conveyor') p.onConveyor = s.speed || 130;
        if (s.kind === 'glitch' && s.ref.state === 'solid') {
          s.ref.state = 'shaking';
          s.ref.timer = 0.48;
        }
        if (p.groundPounding) {
          // Ground Pound shockwave impact!
          p.groundPounding = false;
          p.squashX = 1.38;
          p.squashY = 0.66;
          p.landTimer = 0.25;
          this.sound.playCrateBreak();
          this.addTrauma(0.38);
          this.spawnParticles(p.x, p.y, 14, {
            color: ['#ffe44d', '#ffffff', '#d8c29d'],
            speed: 240,
            gravity: 340,
            size: 6,
            life: 0.4,
            spreadY: -90,
          });
          if (s.kind === 'crate') this._breakCrate(s.ref, true);
          for (const c of this.level.crates) {
            if (!c.broken && Math.abs(c.x + c.w / 2 - p.x) < 62 && Math.abs(c.y - p.y) < 58) {
              this._breakCrate(c, true);
            }
          }
          for (const e of this.enemies) {
            if (e.alive && Math.abs(e.x - p.x) < 76 && Math.abs(e.y - p.y) < 50) {
              this._defeatEnemy(e, true);
            }
          }
        } else if (!wasOnGround && impactSpeed > 320) {
          p.squashX = 1.24;
          p.squashY = 0.78;
          p.landTimer = 0.2;
          this.sound.playLand();
          this.spawnParticles(p.x, p.y, 6, {
            color: '#fff6db',
            speed: 130,
            gravity: 260,
            size: 5,
            life: 0.28,
            spreadY: -30,
          });
        }
        box.y = p.y - p.h;
      } else if (!isOneWay && p.vy < 0) {
        // Ceiling hit! Try corner correction first (platformer skill best practice!)
        const leftOverlap = box.x + box.w - s.x;
        const rightOverlap = s.x + s.w - box.x;
        if (leftOverlap > 0 && leftOverlap <= CORNER_CORRECTION) {
          p.x -= leftOverlap + 0.5;
          box.x = p.x - p.w / 2;
          continue;
        }
        if (rightOverlap > 0 && rightOverlap <= CORNER_CORRECTION) {
          p.x += rightOverlap + 0.5;
          box.x = p.x - p.w / 2;
          continue;
        }
        p.y = s.y + s.h + p.h;
        p.vy = 0;
        if (s.kind === 'crate') {
          this._breakCrate(s.ref);
        }
        box.y = p.y - p.h;
      }
    }
  }

  _checkPunchHits() {
    const p = this.player;
    const punchBox = {
      x: p.facing > 0 ? p.x + 8 : p.x - 92,
      y: p.y - 58,
      w: 84,
      h: 46,
    };

    for (const c of this.level.crates) {
      if (!c.broken && aabbOverlap(punchBox, c)) {
        this._breakCrate(c, true);
      }
    }

    for (const e of this.enemies) {
      if (!e.alive || p.punchHitSet.has(`e_${e.id}`)) continue;
      const eBox = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
      if (aabbOverlap(punchBox, eBox)) {
        p.punchHitSet.add(`e_${e.id}`);
        this._defeatEnemy(e, true);
      }
    }

    if (this.boss && this.boss.alive && this.boss.hurtTimer <= 0 && !p.punchHitSet.has('boss')) {
      const b = this.boss;
      const bBox = { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h };
      if (aabbOverlap(punchBox, bBox)) {
        p.punchHitSet.add('boss');
        this._damageBoss(true);
      }
    }
  }

  _breakCrate(crate, fromPunch = false) {
    if (crate.broken) return;
    crate.broken = true;
    this.sound.playCrateBreak();
    this.addTrauma(0.28);
    this.triggerHitStop(0.045);

    const cx = crate.x + crate.w / 2;
    const cy = crate.y + crate.h / 2;
    this.spawnParticles(cx, cy, 12, {
      color: ['#d98b3a', '#a35a1d', '#ffd942'],
      speed: 260,
      gravity: 700,
      size: 7,
      life: 0.55,
      spreadY: -160,
    });

    if (fromPunch) {
      this.callbacks.onPunchVictory?.();
    }

    if (crate.content === 'star') {
      this.pickups.push({ type: 'star', x: cx, y: cy - 12, vy: -340, bounceBaseY: crate.y + crate.h - 14 });
      this.spawnPopup(cx, cy - 28, '★ ESTRELA!', '#ffe44d');
    } else if (crate.content === 'heart') {
      this.pickups.push({ type: 'heart', x: cx, y: cy - 12, vy: -300, bounceBaseY: crate.y + crate.h - 14 });
      this.spawnPopup(cx, cy - 28, '❤ VIDA!', '#ff6b81');
    } else if (crate.content === 'potion') {
      this.pickups.push({ type: 'potion', x: cx, y: cy - 12, vy: -320, bounceBaseY: crate.y + crate.h - 14 });
      this.spawnPopup(cx, cy - 28, '⚡ POÇÃO DE CÓDIGO!', '#4be6ff');
    } else {
      this.coins += 5;
      this.callbacks.onCoinsChanged?.(5);
      this.sound.playCoin();
      this.spawnPopup(cx, cy - 24, '+5 🪙', '#ffe44d');
    }
  }

  _defeatEnemy(e, fromPunch = false) {
    e.alive = false;
    e.squashed = 0.45;
    this.coins += 2;
    this.callbacks.onCoinsChanged?.(2);
    this.sound.playStomp();
    this.addTrauma(fromPunch ? 0.36 : 0.22);
    this.triggerHitStop(0.05);
    this.spawnParticles(e.x, e.y - 20, 12, {
      color: ['#ffdf4d', '#ffffff', '#b86b35'],
      speed: 240,
      gravity: 540,
      size: 6,
      life: 0.45,
      spreadY: -140,
    });
    this.spawnPopup(e.x, e.y - 45, fromPunch ? 'POW! +2' : 'BOING! +2', '#fff176');
    if (fromPunch) {
      this.callbacks.onPunchVictory?.();
    }
  }

  _damageBoss(fromPunch = false) {
    const b = this.boss;
    b.hp--;
    b.hurtTimer = 1.0;
    this.sound.playStomp();
    this.addTrauma(0.55);
    this.triggerHitStop(0.085);
    this.spawnParticles(b.x, b.y - 42, 18, {
      color: ['#ff6b6b', '#ffd93d', '#ffffff'],
      speed: 310,
      gravity: 520,
      size: 8,
      life: 0.6,
      spreadY: -180,
    });
    this.spawnPopup(b.x, b.y - 95, fromPunch ? 'SOCO CRÍTICO!' : 'ESMAGOU!', '#ffca3a');

    if (b.hp <= 0) {
      b.alive = false;
      this.coins += 25;
      this.callbacks.onCoinsChanged?.(25);
      this.sound.playVictory();
      this.addTrauma(0.85);
      this.spawnParticles(b.x, b.y - 40, 40, {
        color: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ffffff'],
        speed: 380,
        gravity: 420,
        size: 9,
        life: 0.9,
        spreadY: -220,
      });
      this.spawnPopup(b.x, b.y - 100, `💎 ${b.name.toUpperCase()} DERROTADO! +25`, '#ffe44d');
      this.callbacks.onBossDefeated?.(this.worldIndex, this.stageIndex);
    }
  }

  _hurtPlayer(knockDir = -1) {
    const p = this.player;
    if (p.invulnTimer > 0 || p.starTimer > 0) return;
    p.hp--;
    p.energyPower = false;
    p.groundPounding = false;
    p.invulnTimer = 1.6;
    p.vx = knockDir * 280;
    p.vy = -520;
    p.onGround = false;
    p.squashX = 1.3;
    p.squashY = 0.72;
    this.sound.playHurt();
    this.addTrauma(0.55);
    this.triggerHitStop(0.075);
    this.spawnParticles(p.x, p.y - 32, 12, {
      color: ['#ff4757', '#ffe24a', '#ffffff'],
      speed: 220,
      gravity: 400,
      size: 6,
      life: 0.45,
      spreadY: -100,
    });
    if (p.hp <= 0) {
      this._loseLife();
    }
  }

  _loseLife() {
    this.state.lives--;
    this.sound.playHurt();
    if (this.state.lives <= 0) {
      this.callbacks.onGameOver?.();
    } else {
      this.reset(true);
    }
  }

  _updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      if (this.tick % 2 === 0) {
        this.spawnParticles(pr.x, pr.y, 1, {
          color: ['#4be6ff', '#ffffff'],
          speed: 55,
          gravity: 0,
          size: 4,
          life: 0.18,
          spreadY: 0,
        });
      }

      let hit = false;
      const box = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
      for (const c of this.level.crates) {
        if (!c.broken && aabbOverlap(box, c)) {
          this._breakCrate(c, true);
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const eBox = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
          if (aabbOverlap(box, eBox)) {
            this._defeatEnemy(e, true);
            hit = true;
            break;
          }
        }
      }
      if (!hit && this.boss && this.boss.alive && this.boss.hurtTimer <= 0) {
        const b = this.boss;
        const bBox = { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h };
        if (aabbOverlap(box, bBox)) {
          this._damageBoss(true);
          hit = true;
        }
      }

      if (hit || pr.life <= 0) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  _updateBounceMushrooms() {
    const p = this.player;
    for (const b of this.level.bounces) {
      if (
        Math.abs(p.x - b.x) < 34 &&
        p.y >= b.y - 44 &&
        p.y <= b.y + 8 &&
        p.vy >= -40
      ) {
        p.vy = -1260;
        p.onGround = false;
        p.squashX = 0.72;
        p.squashY = 1.36;
        b.bounceAnim = 0.35;
        this.sound.playBounce();
        this.spawnParticles(b.x, b.y - 26, 8, {
          color: ['#ff6b81', '#ffffff', '#ffe44d'],
          speed: 190,
          gravity: 340,
          size: 5.5,
          life: 0.38,
          spreadY: -120,
        });
      }
      if (b.bounceAnim > 0) b.bounceAnim = Math.max(0, b.bounceAnim - TICK_DT);
    }
  }

  _updateCoinsAndStarCoins() {
    const p = this.player;
    const px = p.x;
    const py = p.y - 32;

    for (const c of this.level.coins) {
      if (c.collected) continue;
      if (Math.hypot(px - c.x, py - c.y) < 36) {
        c.collected = true;
        this.coins++;
        this.callbacks.onCoinsChanged?.(1);
        this.sound.playCoin();
        this.spawnParticles(c.x, c.y, 5, {
          color: ['#ffe44d', '#ffffff'],
          speed: 130,
          gravity: 160,
          size: 4,
          life: 0.3,
          spreadY: -60,
        });
      }
    }

    for (const sc of this.level.starCoins) {
      if (sc.collected) continue;
      if (Math.hypot(px - sc.x, py - sc.y) < 46) {
        sc.collected = true;
        this.starCoinsCollected[sc.index] = true;
        this.coins += 10;
        this.callbacks.onCoinsChanged?.(10);
        this.sound.playStarCoin();
        this.addTrauma(0.2);
        this.spawnParticles(sc.x, sc.y, 16, {
          color: ['#ffe44d', '#fff9c4', '#ff9f1a'],
          speed: 240,
          gravity: 220,
          size: 6.5,
          life: 0.55,
          spreadY: -110,
        });
        this.spawnPopup(sc.x, sc.y - 30, '💎 CRISTAL DE DADOS!', '#d45bff');
      }
    }
  }

  _updatePickups(dt) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const it = this.pickups[i];
      it.vy += 1200 * dt;
      it.y += it.vy * dt;
      if (it.y > it.bounceBaseY) {
        it.y = it.bounceBaseY;
        it.vy = -260;
      }
      if (Math.hypot(p.x - it.x, p.y - 32 - it.y) < 44) {
        this.pickups.splice(i, 1);
        if (it.type === 'star') {
          p.starTimer = 10;
          this.sound.playStarPickup();
          this.sound.startMusic('star');
          this.callbacks.onStarPowerCollected?.();
        } else if (it.type === 'potion') {
          p.energyPower = true;
          this.sound.playStarPickup();
          this.spawnPopup(p.x, p.y - 76, '⚡ BOLA DE ENERGIA!', '#4be6ff');
        } else if (it.type === 'heart') {
          p.hp = Math.min(p.maxHp, p.hp + 1);
          this.sound.playStarCoin();
          this.spawnPopup(p.x, p.y - 72, '+1 ❤', '#ff6b81');
        }
      }
    }
  }

  _updateEnemies(dt) {
    const p = this.player;
    const pBox = this._playerBox();

    for (const e of this.enemies) {
      if (!e.alive) {
        if (e.squashed > 0) e.squashed = Math.max(0, e.squashed - dt);
        continue;
      }
      e.x += e.vx * dt;
      if (e.x < e.minX) {
        e.x = e.minX;
        e.vx = Math.abs(e.vx);
      } else if (e.x > e.maxX) {
        e.x = e.maxX;
        e.vx = -Math.abs(e.vx);
      }
      if (e.type === 'flyer') {
        e.y = e.baseY + Math.sin(this.elapsed * 3.5 + e.animOffset) * 32;
      }

      const eBox = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
      if (!aabbOverlap(pBox, eBox)) continue;

      if (p.starTimer > 0) {
        this._defeatEnemy(e, false);
        continue;
      }

      // Stomp check (Bruno falling onto top half of enemy)
      const stomping = p.vy > 0 && p.y - p.vy * dt <= eBox.y + 22;
      if (stomping) {
        this._defeatEnemy(e, false);
        p.vy = -780;
        p.squashX = 0.8;
        p.squashY = 1.25;
      } else {
        this._hurtPlayer(p.x < e.x ? -1 : 1);
      }
    }
  }

  _updateBoss(dt) {
    const b = this.boss;
    if (!b || !b.alive) return;
    if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);

    const p = this.player;
    // Activate when Bruno approaches arena
    if (p.x > b.minX - 240) {
      b.x += b.vx * dt;
      if (b.x < b.minX) {
        b.x = b.minX;
        b.vx = Math.abs(b.vx);
      } else if (b.x > b.maxX) {
        b.x = b.maxX;
        b.vx = -Math.abs(b.vx);
      }

      b.jumpCooldown -= dt;
      if (b.jumpCooldown <= 0 && b.y >= b.groundY - 1) {
        b.vy = -780;
        b.jumpCooldown = 1.8 + Math.random() * 0.8;
        b.vx = (p.x >= b.x ? 1 : -1) * (155 + (b.maxHp - b.hp) * 26);
      }

      b.vy += 2100 * dt;
      b.y += b.vy * dt;
      if (b.y >= b.groundY) {
        if (b.vy > 300) this.addTrauma(0.25);
        b.y = b.groundY;
        b.vy = 0;
      }

      const pBox = this._playerBox();
      const bBox = { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h };
      if (aabbOverlap(pBox, bBox) && b.hurtTimer <= 0) {
        if (p.starTimer > 0) {
          this._damageBoss(false);
        } else if (p.vy > 0 && p.y - p.vy * dt <= bBox.y + 32) {
          this._damageBoss(false);
          p.vy = -880;
        } else {
          this._hurtPlayer(p.x < b.x ? -1 : 1);
        }
      }
    }
  }

  _updateSpikes() {
    const pBox = this._playerBox();
    for (const sp of this.level.spikes) {
      if (aabbOverlap(pBox, sp)) {
        this._hurtPlayer(-this.player.facing);
      }
    }
  }

  _updateFireBars() {
    const p = this.player;
    const px = p.x;
    const py = p.y - 32;
    for (const fb of this.level.fireBars || []) {
      const ang = this.elapsed * fb.speed + (fb.phase || 0);
      for (let i = 1; i <= fb.orbs; i++) {
        const ox = fb.x + Math.cos(ang) * i * 24;
        const oy = fb.y + Math.sin(ang) * i * 24;
        if (Math.hypot(px - ox, py - oy) < 22) {
          this._hurtPlayer(px < ox ? -1 : 1);
          return;
        }
      }
    }
  }

  _updateCheckpointAndGoal() {
    const p = this.player;
    const cp = this.level.checkpoint;
    if (cp && !cp.active && Math.abs(p.x - cp.x) < 42 && Math.abs(p.y - cp.y) < 90) {
      cp.active = true;
      this.sound.playStarCoin();
      this.spawnParticles(cp.x, cp.y - 60, 14, {
        color: ['#59e859', '#ffe44d', '#ffffff'],
        speed: 190,
        gravity: 260,
        size: 6,
        life: 0.5,
        spreadY: -100,
      });
      this.spawnPopup(cp.x, cp.y - 95, '🚩 CHECKPOINT!', '#8ff052');
    }

    const g = this.level.goal;
    const bossBlocking = g.lockedUntilBossDead && this.boss && this.boss.alive;
    if (!bossBlocking && Math.abs(p.x - g.x) < 44 && p.y <= g.y + 30) {
      this.goalReached = true;
      this.goalTimer = 0;
      this.flagY = 0;
      this.sound.stopMusic();
      this.sound.playVictory();
      this.spawnParticles(g.x, g.y - 160, 32, {
        color: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ffffff'],
        speed: 310,
        gravity: 340,
        size: 8,
        life: 0.9,
        spreadY: -180,
      });
    }
  }

  _finishVictory() {
    const crystals = this.starCoinsCollected.filter(Boolean).length;
    let stars = 1;
    if (crystals >= 1 || this.coins >= 25) stars = 2;
    if (crystals >= 3 || (crystals >= 2 && this.elapsed <= this.levelMeta.parTime)) stars = 3;

    const hasNextStageInWorld = this.stageIndex < STAGES_PER_WORLD - 1;
    const hasNextWorld = this.worldIndex < WORLD_NODES.length - 1;

    this.callbacks.onVictory?.({
      worldIndex: this.worldIndex,
      stageIndex: this.stageIndex,
      coins: this.coins,
      starCoins: crystals,
      crystalsArray: [...this.starCoinsCollected],
      stars,
      time: this.elapsed,
      lives: this.state.lives,
      hasNextLevel: hasNextStageInWorld || hasNextWorld,
      isWorldBoss: this.levelMeta.kind === 'castle',
      isFinalBoss: Boolean(this.levelMeta.isFinalBoss),
    });
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y -= 42 * dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  render(ctx, width, height, time) {
    ctx.save();

    // Apply decaying trauma camera shake (visual only — collision stays rock solid!)
    const shake = this.trauma * this.trauma;
    const ox = shake * 12 * Math.sin(this.shakeT * 1.7);
    const oy = shake * 8 * Math.sin(this.shakeT * 2.3);

    // 1. Lush Parallax Backdrop
    drawParallaxBackdrop(ctx, width, height, this.camX, time, this.level.theme);

    ctx.save();
    ctx.translate(-Math.round(this.camX) + ox, -Math.round(this.camY) + oy);

    // 2. Platforms, Rope Bridges & Cliffs
    this._renderPlatforms(ctx, time);

    // 3. Wooden Arrow Signs & Checkpoint
    this._renderSignsAndCheckpoint(ctx, time);

    // 4. Spikes & Bouncy Mushrooms
    this._renderHazardsAndBounces(ctx, time);

    // 5. Star Crates
    this._renderCrates(ctx);

    // 6. Coins, Star Coins & Spawned Pickups
    this._renderCollectibles(ctx, time);

    // 7. Victory Star Flagpole
    this._renderGoalFlag(ctx, time);

    // 8. Enemies, Boss & Energy Projectiles
    this._renderEnemies(ctx, time);
    this._renderBoss(ctx, time);

    for (const pr of this.projectiles) {
      ctx.save();
      const grad = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, pr.r + 6);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, '#4be6ff');
      grad.addColorStop(1, 'rgba(30, 120, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. Bruno, o Aventureiro (REAL extracted sprite animations!)
    const p = this.player;
    let anim = 'idle';
    let punchProgress = 0;
    if (this.goalReached) {
      anim = 'victory';
    } else if (p.punchTimer > 0) {
      anim = p.onGround ? 'attack' : 'air_attack';
      punchProgress = 1 - p.punchTimer / 0.28;
    } else if (p.invulnTimer > 1.25) {
      anim = 'hurt';
    } else if (p.gliding) {
      anim = 'glide';
    } else if (!p.onGround) {
      anim = p.vy < 0 ? 'jump' : 'fall';
    } else if (p.landTimer > 0 && Math.abs(p.vx) < 90) {
      anim = 'land';
    } else if (Math.abs(p.vx) > 280) {
      anim = 'run';
    } else if (Math.abs(p.vx) > 25) {
      anim = 'walk';
    }

    drawBruno(ctx, p.x, p.y, {
      facing: p.facing,
      anim,
      time: p.animTime,
      scale: 0.98,
      squashX: p.squashX,
      squashY: p.squashY,
      starPower: p.starTimer > 0,
      hurtFlash: p.invulnTimer > 0,
      punchProgress,
    });

    // 10. Particles & Floating Popups
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const pop of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.6);
      ctx.font = '900 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#2d144a';
      ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  _renderPlatforms(ctx, time) {
    const isCastle = this.level.theme === 'w7_core' || this.level.theme === 'castle';
    const rockPat = getRockPattern(ctx);
    const castlePat = getCastlePattern(ctx);

    for (const pl of this.level.platforms) {
      if (pl.x + pl.w < this.camX - 160 || pl.x > this.camX + 1440) continue;

      if (pl.kind === 'bridge') {
        // Rich cartoon wooden rope bridge with end-posts, braided ropes & wood-grained planks!
        const planks = Math.max(4, Math.floor(pl.w / 30));
        const pw = pl.w / planks;
        ctx.save();

        // Wooden anchor posts on both ends
        for (const postX of [pl.x - 4, pl.x + pl.w - 8]) {
          ctx.fillStyle = '#8d4c1c';
          ctx.strokeStyle = '#331506';
          ctx.lineWidth = 3;
          roundedRect(ctx, postX, pl.y - 26, 12, 42, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#d48d44';
          ctx.fillRect(postX + 2, pl.y - 24, 3, 36);
        }

        // Upper handrail rope + lower support rope
        ctx.strokeStyle = '#4e270c';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(pl.x + 2, pl.y - 16);
        ctx.quadraticCurveTo(pl.x + pl.w / 2, pl.y + 2, pl.x + pl.w - 2, pl.y - 16);
        ctx.stroke();
        ctx.strokeStyle = '#d4a359';
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Vertical rope lashings
        ctx.strokeStyle = '#a37133';
        ctx.lineWidth = 2;
        for (let i = 1; i < planks; i++) {
          const t = i / planks;
          const rx = pl.x + i * pw;
          const topY = pl.y - 16 + Math.sin(t * Math.PI) * 9;
          const botY = pl.y + Math.sin(t * Math.PI) * 8;
          ctx.beginPath();
          ctx.moveTo(rx, topY);
          ctx.lineTo(rx, botY + 6);
          ctx.stroke();
        }

        // Curved wood-grained planks with nail heads
        for (let i = 0; i < planks; i++) {
          const t = (i + 0.5) / planks;
          const sag = Math.sin(t * Math.PI) * 8;
          const px = pl.x + i * pw + 2;
          const py = pl.y + sag;
          const grad = ctx.createLinearGradient(0, py, 0, py + 17);
          grad.addColorStop(0, i % 2 === 0 ? '#df9142' : '#cf7e33');
          grad.addColorStop(1, '#7c3f14');
          ctx.fillStyle = grad;
          ctx.strokeStyle = '#331506';
          ctx.lineWidth = 2.8;
          roundedRect(ctx, px, py, pw - 4, 17, 4);
          ctx.fill();
          ctx.stroke();

          // Plank sheen + iron nails
          ctx.fillStyle = 'rgba(255, 228, 172, 0.35)';
          ctx.fillRect(px + 3, py + 2.5, pw - 10, 3);
          ctx.fillStyle = '#3d1c0a';
          ctx.beginPath();
          ctx.arc(px + 5, py + 9, 1.6, 0, Math.PI * 2);
          ctx.arc(px + pw - 9, py + 9, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      if (pl.kind === 'conveyor') {
        // Animated Mario Wii Conveyor Belt!
        ctx.save();
        roundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 10);
        ctx.fillStyle = '#3c334d';
        ctx.strokeStyle = '#1b1129';
        ctx.lineWidth = 3.5;
        ctx.fill();
        ctx.stroke();

        const dir = (pl.speed || 130) >= 0 ? 1 : -1;
        const step = 28;
        const shift = ((time * Math.abs(pl.speed || 130) * dir) % step + step) % step;
        ctx.strokeStyle = '#ffd942';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let cx = pl.x + shift; cx < pl.x + pl.w - 10; cx += step) {
          ctx.moveTo(cx, pl.y + 8);
          ctx.lineTo(cx + dir * 9, pl.y + pl.h / 2);
          ctx.lineTo(cx, pl.y + pl.h - 8);
        }
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (pl.kind === 'stone' || pl.kind === 'stone_plat' || isCastle) {
        // Textured beveled castle stone masonry
        ctx.save();
        roundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 8);
        ctx.fillStyle = castlePat || '#53456b';
        ctx.fill();

        // Top stone ledge bevel + subtle edge vignette
        const topRim = ctx.createLinearGradient(0, pl.y, 0, pl.y + 18);
        topRim.addColorStop(0, 'rgba(225, 215, 255, 0.28)');
        topRim.addColorStop(1, 'rgba(225, 215, 255, 0)');
        ctx.fillStyle = topRim;
        ctx.fill();

        ctx.strokeStyle = '#1d102e';
        ctx.lineWidth = 3.8;
        ctx.stroke();
        ctx.restore();
        continue;
      }

      // Lush Faceted Rock Cliff + Layered Grass Cap (Faithful to Image 2 Gameplay!)
      ctx.save();
      const isFloating = pl.kind === 'floating';

      // Background painterly trees & bushes planted on wider ground segments
      if (!isFloating && pl.w >= 480) {
        drawLushTree(ctx, pl.x + 86, pl.y + 4, 0.92, time);
        drawLeafyBush(ctx, pl.x + pl.w - 92, pl.y + 2, 0.95);
      } else if (!isFloating && pl.w >= 260) {
        drawLeafyBush(ctx, pl.x + 68, pl.y + 2, 0.85);
      }

      // Faceted polygonal rock slab body
      roundedRect(ctx, pl.x, pl.y + 10, pl.w, pl.h - 10, isFloating ? 16 : 10);
      ctx.fillStyle = rockPat || '#8b5a4e';
      ctx.fill();

      // Subtle vertical atmospheric shadow toward bottom of deep cliffs
      const shade = ctx.createLinearGradient(0, pl.y + 12, 0, pl.y + pl.h);
      shade.addColorStop(0, 'rgba(255, 230, 200, 0.08)');
      shade.addColorStop(0.35, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, 'rgba(28, 12, 26, 0.42)');
      ctx.fillStyle = shade;
      ctx.fill();

      ctx.strokeStyle = '#2d1514';
      ctx.lineWidth = 3.8;
      ctx.stroke();

      // Layered overhanging cartoon grass cap with blades & scalloped tufts!
      drawLushGrassCap(ctx, pl.x, pl.y, pl.w, isFloating);

      // Decorative swaying flowers on wider grass chunks
      if (pl.w >= 180) {
        drawFlower(ctx, pl.x + 42, pl.y - 1, time, '#ffffff');
        if (pl.w >= 420) drawFlower(ctx, pl.x + pl.w - 58, pl.y - 1, time, '#ffe066');
      }
      ctx.restore();
    }

    // Moving platforms (beveled golden relic sky slabs)
    for (const mp of this.movingPlatforms) {
      ctx.save();
      roundedRect(ctx, mp.x, mp.y, mp.w, mp.h, 12);
      const grad = ctx.createLinearGradient(0, mp.y, 0, mp.y + mp.h);
      grad.addColorStop(0, '#ffe666');
      grad.addColorStop(0.5, '#f2a418');
      grad.addColorStop(1, '#a85a08');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#381706';
      ctx.lineWidth = 3.5;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      roundedRect(ctx, mp.x + 8, mp.y + 4, mp.w - 16, 7, 3);
      ctx.fill();

      ctx.fillStyle = '#fff5b8';
      ctx.strokeStyle = '#4e2304';
      ctx.lineWidth = 2;
      for (const rx of [mp.x + 18, mp.x + mp.w - 18]) {
        ctx.beginPath();
        ctx.arc(rx, mp.y + mp.h / 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Crumbling Glitch Blocks (CodeVerso mechanic!)
    for (const gb of this.level.glitchBlocks || []) {
      if (gb.state === 'gone') continue;
      ctx.save();
      const jx = gb.state === 'shaking' ? Math.sin(time * 75) * 4 : 0;
      roundedRect(ctx, gb.x + jx, gb.y, gb.w, gb.h, 8);
      ctx.fillStyle = gb.state === 'shaking' ? '#ff4fa3' : '#322066';
      ctx.strokeStyle = '#4be6ff';
      ctx.lineWidth = 3;
      ctx.fill();
      ctx.stroke();
      // Digital glitch bars
      ctx.fillStyle = gb.state === 'shaking' ? '#fff06a' : 'rgba(75, 230, 255, 0.55)';
      ctx.fillRect(gb.x + jx + 8, gb.y + 8, gb.w * 0.45, 5);
      ctx.fillRect(gb.x + jx + gb.w * 0.4, gb.y + 20, gb.w * 0.48, 5);
      ctx.restore();
    }
  }

  _renderSignsAndCheckpoint(ctx, time) {
    for (const s of this.level.signs) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.fillStyle = '#8b4e24';
      ctx.strokeStyle = '#331708';
      ctx.lineWidth = 3;
      ctx.fillRect(-5, -48, 10, 48);
      ctx.strokeRect(-5, -48, 10, 48);
      roundedRect(ctx, -26, -74, 52, 32, 6);
      ctx.fillStyle = '#c47635';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe44d';
      ctx.font = '900 24px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('➜', 0, -58);
      ctx.restore();
    }

    const cp = this.level.checkpoint;
    if (cp) {
      ctx.save();
      ctx.translate(cp.x, cp.y);
      ctx.fillStyle = '#cfd8e8';
      ctx.strokeStyle = '#2d144a';
      ctx.lineWidth = 3;
      ctx.fillRect(-4, -92, 8, 92);
      ctx.strokeRect(-4, -92, 8, 92);

      ctx.fillStyle = cp.active ? '#4ce04c' : '#96a5ba';
      ctx.beginPath();
      ctx.moveTo(4, -90);
      ctx.lineTo(48, -74 + Math.sin(time * 6) * 3);
      ctx.lineTo(4, -58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderHazardsAndBounces(ctx) {
    for (const sp of this.level.spikes) {
      const count = Math.max(2, Math.floor(sp.w / 24));
      const sw = sp.w / count;
      ctx.save();
      ctx.fillStyle = '#dce4f2';
      ctx.strokeStyle = '#2d144a';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(sp.x + i * sw, sp.y + sp.h);
        ctx.lineTo(sp.x + (i + 0.5) * sw, sp.y);
        ctx.lineTo(sp.x + (i + 1) * sw, sp.y + sp.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Spinning Fire / Cyber Laser Bars (Mario Castle hallmark!)
    for (const fb of this.level.fireBars || []) {
      const ang = this.elapsed * fb.speed + (fb.phase || 0);
      ctx.save();
      ctx.fillStyle = '#4f3d6e';
      ctx.strokeStyle = '#1b0e2e';
      ctx.lineWidth = 3;
      roundedRect(ctx, fb.x - 14, fb.y - 14, 28, 28, 6);
      ctx.fill();
      ctx.stroke();

      for (let i = 1; i <= fb.orbs; i++) {
        const ox = fb.x + Math.cos(ang) * i * 24;
        const oy = fb.y + Math.sin(ang) * i * 24;
        const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, 13);
        g.addColorStop(0, '#fff7a8');
        g.addColorStop(0.5, '#ff7b1c');
        g.addColorStop(1, 'rgba(255, 45, 45, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ox, oy, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const b of this.level.bounces) {
      const squish = b.bounceAnim > 0 ? 1 + Math.sin((b.bounceAnim / 0.35) * Math.PI) * 0.35 : 1;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(2 - squish, squish);
      // Stem
      ctx.fillStyle = '#fff0d4';
      ctx.strokeStyle = '#381706';
      ctx.lineWidth = 3;
      roundedRect(ctx, -11, -24, 22, 24, 5);
      ctx.fill();
      ctx.stroke();
      // Red spotted bouncy cap
      ctx.fillStyle = '#ff3f5c';
      ctx.beginPath();
      ctx.ellipse(0, -28, 30, 16, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(30, -24);
      ctx.quadraticCurveTo(0, -18, -30, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-13, -33, 5.5, 0, Math.PI * 2);
      ctx.arc(3, -37, 6, 0, Math.PI * 2);
      ctx.arc(16, -32, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderCrates(ctx) {
    for (const c of this.level.crates) {
      if (c.broken) continue;
      const sprite = getCrateSprite(c.content);
      ctx.drawImage(sprite, c.x - 4, c.y - 4, c.w + 8, c.h + 8);
    }
  }

  _renderCollectibles(ctx, time) {
    // Golden Coins (real extracted coin sprite!)
    for (const c of this.level.coins) {
      if (c.collected) continue;
      const bob = Math.sin(time * 5 + c.x * 0.03) * 4;
      const spin = 0.76 + Math.abs(Math.cos(time * 4 + c.x * 0.02)) * 0.24;
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.scale(spin, 1);
      if (!drawItemSprite(ctx, 'coin', 0, 0, 34)) {
        ctx.fillStyle = '#ffd93d';
        ctx.strokeStyle = '#5c3100';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3 Cristais de Dados per stage (Mario Wii Star Coins equivalent!)
    for (const sc of this.level.starCoins) {
      if (sc.collected) continue;
      const bob = Math.sin(time * 4 + sc.index) * 6;
      ctx.save();
      ctx.translate(sc.x, sc.y + bob);
      const g = ctx.createRadialGradient(0, 0, 5, 0, 0, 38);
      g.addColorStop(0, 'rgba(218, 120, 255, 0.85)');
      g.addColorStop(1, 'rgba(160, 60, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();

      if (!drawItemSprite(ctx, 'gem', 0, 0, 48)) {
        drawStarShape(ctx, 0, 0, 22, 10, '#d45bff', '#2d144a', 3);
      }
      ctx.restore();
    }

    // Spawned Crate Pickups (Power Star, Energy Potion & Heart)
    for (const it of this.pickups) {
      ctx.save();
      ctx.translate(it.x, it.y);
      if (it.type === 'star') {
        ctx.rotate(Math.sin(time * 6) * 0.14);
        if (!drawItemSprite(ctx, 'star', 0, 0, 48)) {
          drawStarShape(ctx, 0, 0, 24, 11, '#ffe44d', '#4e2304', 3.2);
        }
      } else if (it.type === 'potion') {
        ctx.rotate(Math.sin(time * 5) * 0.1);
        if (!drawItemSprite(ctx, 'potion', 0, 0, 44)) {
          ctx.fillStyle = '#4be6ff';
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        if (!drawItemSprite(ctx, 'heart', 0, 0, 38)) {
          ctx.fillStyle = '#ff4d6d';
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  _renderGoalFlag(ctx, time) {
    const g = this.level.goal;
    const locked = g.lockedUntilBossDead && this.boss && this.boss.alive;

    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.globalAlpha = locked ? 0.35 : 1;

    // Pedestal
    ctx.fillStyle = '#756494';
    ctx.strokeStyle = '#2d144a';
    ctx.lineWidth = 3.5;
    roundedRect(ctx, -22, -18, 44, 18, 5);
    ctx.fill();
    ctx.stroke();

    // Golden Flagpole
    ctx.fillStyle = '#ffd942';
    roundedRect(ctx, -6, -245, 12, 230, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -250, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red Star Flag
    const fy = -235 + this.flagY;
    ctx.fillStyle = '#e83b3b';
    ctx.beginPath();
    ctx.moveTo(6, fy);
    ctx.lineTo(84, fy + 24 + Math.sin(time * 5) * 4);
    ctx.lineTo(6, fy + 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawStarShape(ctx, 34, fy + 25, 11, 5, '#ffe44d', '#381706', 2);

    ctx.restore();
  }

  _renderEnemies(ctx, time) {
    for (const e of this.enemies) {
      if (!e.alive && e.squashed <= 0) continue;
      ctx.save();
      ctx.translate(e.x, e.y);
      if (!e.alive) {
        ctx.scale(1.34, 0.34);
      }

      const waddle = Math.sin(time * 10 + e.animOffset) * 3.2;
      const dir = e.vx >= 0 ? 1 : -1;

      if (e.type === 'flyer') {
        const flap = Math.sin(time * 16 + e.animOffset) * 10;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#25100c';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(-28, -26 + flap * 0.5, 15, 7.5, -0.35, 0, Math.PI * 2);
        ctx.ellipse(28, -26 + flap * 0.5, 15, 7.5, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Stubby cartoon feet (matching Image 2 Goomba!)
      ctx.fillStyle = '#5c280e';
      ctx.strokeStyle = '#25100c';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(-11 + waddle, -5.5, 10, 6.5, -0.1, 0, Math.PI * 2);
      ctx.ellipse(11 - waddle, -5.5, 10, 6.5, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pale cream mushroom stem beneath cap
      ctx.fillStyle = '#ffe5c2';
      ctx.beginPath();
      ctx.ellipse(0, -13, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Chunky Rounded Triangular Mushroom Cap (Faithful to Image 2!)
      const capGrad = ctx.createRadialGradient(-7, -34, 4, 0, -24, 30);
      if (e.type === 'flyer') {
        capGrad.addColorStop(0, '#d870ff');
        capGrad.addColorStop(0.55, '#9b30d9');
        capGrad.addColorStop(1, '#56147d');
      } else {
        capGrad.addColorStop(0, '#d98947');
        capGrad.addColorStop(0.55, '#a85a24');
        capGrad.addColorStop(1, '#663010');
      }
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.moveTo(-25, -13);
      ctx.quadraticCurveTo(-28, -28, -12, -41);
      ctx.quadraticCurveTo(0, -47, 12, -41);
      ctx.quadraticCurveTo(28, -28, 25, -13);
      ctx.quadraticCurveTo(0, -7, -25, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy top cap shine
      ctx.fillStyle = 'rgba(255, 232, 195, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-7, -36, 7.5, 3.6, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Fierce Eyes
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#25100c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-7.5 + dir * 2, -23, 5.6, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(7.5 + dir * 2, -23, 5.6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b0d06';
      ctx.beginPath();
      ctx.arc(-6.5 + dir * 3.2, -22, 2.7, 0, Math.PI * 2);
      ctx.arc(8.5 + dir * 3.2, -22, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-7.3 + dir * 3.2, -23.5, 1, 0, Math.PI * 2);
      ctx.arc(7.7 + dir * 3.2, -23.5, 1, 0, Math.PI * 2);
      ctx.fill();

      // Thick Angled Furrowed Eyebrow
      ctx.strokeStyle = '#25100c';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-15.5, -31.5);
      ctx.lineTo(-1, -26.5);
      ctx.moveTo(15.5, -31.5);
      ctx.lineTo(1, -26.5);
      ctx.stroke();

      // Angry mouth with two crisp white bottom fangs (matching Image 2!)
      ctx.strokeStyle = '#25100c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-11, -13);
      ctx.quadraticCurveTo(0, -16, 11, -13);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-9, -13);
      ctx.lineTo(-6, -18.5);
      ctx.lineTo(-3, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(3, -13);
      ctx.lineTo(6, -18.5);
      ctx.lineTo(9, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle alert lines when Bruno is close (matching Image 2!)
      if (e.alive && Math.abs(this.player.x - e.x) < 220) {
        ctx.strokeStyle = '#ffe44d';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(18, -42);
        ctx.lineTo(24, -50);
        ctx.moveTo(23, -34);
        ctx.lineTo(31, -38);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  _renderBoss(ctx, time) {
    const b = this.boss;
    if (!b || !b.alive) return;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.hurtTimer > 0 && Math.floor(time * 24) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    // Giant feet
    ctx.fillStyle = '#4e1f0c';
    ctx.strokeStyle = '#2b1208';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(-24, -10, 18, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(24, -10, 18, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant Boss body tinted with world theme color!
    const g = ctx.createLinearGradient(0, -86, 0, -10);
    g.addColorStop(0, b.color || '#c73a3a');
    g.addColorStop(1, '#3b1026');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-46, -16);
    ctx.quadraticCurveTo(-50, -86, 0, -88);
    ctx.quadraticCurveTo(50, -86, 46, -16);
    ctx.quadraticCurveTo(0, -6, -46, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden Crown on top!
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath();
    ctx.moveTo(-24, -84);
    ctx.lineTo(-28, -110);
    ctx.lineTo(-10, -96);
    ctx.lineTo(0, -116);
    ctx.lineTo(10, -96);
    ctx.lineTo(28, -110);
    ctx.lineTo(24, -84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce boss eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-15, -48, 10, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -48, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b0d06';
    ctx.beginPath();
    ctx.arc(-13, -46, 5, 0, Math.PI * 2);
    ctx.arc(17, -46, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2b1208';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-30, -62);
    ctx.lineTo(-4, -52);
    ctx.moveTo(30, -62);
    ctx.lineTo(4, -52);
    ctx.stroke();

    ctx.restore();
  }
}
