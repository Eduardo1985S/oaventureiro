// Real Sprite-Sheet Renderer for "Bruno, o Aventureiro"
// Draws Bruno's actual extracted transparent animation frames from assets/bruno_sprites.png
// (idle, walk, run, jump, double_jump, fall, land, attack, air_attack, glide/spin, hurt, victory)
// plus the real HUD portrait from assets/bruno_portrait.png!

import { ASSETS } from './assets.js';

const ANIM_FPS = {
  idle: 7.5,
  walk: 11,
  run: 15,
  jump: 10,
  double_jump: 12,
  fall: 10,
  land: 14,
  attack: 18,
  air_attack: 18,
  glide: 18,
  hurt: 9,
  victory: 9,
  menu: 8,
};

export function drawBruno(ctx, x, y, opts = {}) {
  const {
    facing = 1,
    anim = 'idle',
    time = 0,
    scale = 1,
    squashX = 1,
    squashY = 1,
    starPower = false,
    hurtFlash = false,
    punchProgress = 0,
  } = opts;

  const sheet = ASSETS.brunoSheet;
  const meta = ASSETS.brunoMeta;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground contact shadow
  if (anim === 'idle' || anim === 'walk' || anim === 'run' || anim === 'land' || anim === 'victory') {
    ctx.fillStyle = 'rgba(22, 10, 32, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 24 * scale, 6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Invincible Star Power rainbow aura
  if (starPower) {
    const hue = (time * 360) % 360;
    const aura = ctx.createRadialGradient(0, -38 * scale, 8, 0, -38 * scale, 62 * scale);
    aura.addColorStop(0, `hsla(${hue}, 100%, 72%, 0.65)`);
    aura.addColorStop(0.55, `hsla(${(hue + 65) % 360}, 100%, 60%, 0.32)`);
    aura.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -38 * scale, 62 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  if (hurtFlash && Math.floor(time * 24) % 2 === 0) {
    ctx.globalAlpha = 0.48;
  }

  // Map animation name to extracted sheet row
  let key = anim;
  let bobY = 0;
  if (anim === 'menu') {
    key = 'victory';
    bobY = Math.sin(time * 3.4) * 7;
  }

  if (sheet && meta && meta.animations && meta.animations[key]) {
    const info = meta.animations[key];
    const cell = meta.cellSize || 96;
    const total = Math.max(1, info.frames);
    let frameIdx = 0;

    if (key === 'attack' || key === 'air_attack') {
      frameIdx = Math.min(total - 1, Math.floor(punchProgress * total));
    } else if (key === 'jump' || key === 'fall' || key === 'land') {
      const fps = ANIM_FPS[key] || 10;
      frameIdx = Math.floor(time * fps) % total;
    } else {
      const fps = ANIM_FPS[key] || 10;
      frameIdx = Math.floor(time * fps) % total;
    }

    const drawSize = 96 * scale;
    ctx.save();
    ctx.translate(0, bobY);
    ctx.scale(facing * squashX, squashY);

    // Subtle Star Power rainbow glow filter
    if (starPower) {
      ctx.filter = `hue-rotate(${Math.round((time * 420) % 360)}deg) saturate(1.45) brightness(1.12)`;
    }

    ctx.drawImage(
      sheet,
      frameIdx * cell,
      info.row * cell,
      cell,
      cell,
      -drawSize / 2,
      -drawSize + 6 * scale,
      drawSize,
      drawSize
    );

    ctx.filter = 'none';
    ctx.restore();

    // Extra golden crescent boost on peak Rayman punch frame
    if ((key === 'attack' || key === 'air_attack') && punchProgress > 0.25 && punchProgress < 0.78) {
      ctx.save();
      ctx.scale(facing, 1);
      const alpha = Math.sin(((punchProgress - 0.25) / 0.53) * Math.PI);
      ctx.strokeStyle = `rgba(255, 224, 72, ${alpha * 0.85})`;
      ctx.lineWidth = 7 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(30 * scale, -34 * scale, 22 * scale, -0.75, 0.75);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // Lightweight fallback silhouette only while image is loading on frame 1
  ctx.fillStyle = '#f6ae7c';
  ctx.strokeStyle = '#25100c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -44 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawBrunoPortrait(ctx, x, y, radius = 20) {
  const img = ASSETS.brunoPortrait;
  ctx.save();
  if (img) {
    const d = radius * 2.15;
    ctx.drawImage(img, x - d / 2, y - d / 2, d, d);
    ctx.restore();
    return;
  }
  ctx.fillStyle = '#47a9ff';
  ctx.strokeStyle = '#2d144a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
