// High-Definition (256x256 / 512x512) Rayman-style Sprite Renderer for "Bruno no CodeVerso"
// Combines razor-sharp HD chroma-keyed sprites with lively animated squash, stride bounce,
// tilt, hover sway, and punch energy arcs so Bruno looks ultra-crisp at EVERY resolution!

import { ASSETS } from './assets.js';

// 4x2 HD sheet layout (256x256 cells):
// Row 0: [0]=idle, [1]=walk, [2]=run, [3]=jump
// Row 1: [4]=glide/fall, [5]=punch, [6]=hurt, [7]=victory
const POSE_CELL = {
  idle: [0, 0],
  walk: [1, 0],
  run: [2, 0],
  jump: [3, 0],
  double_jump: [3, 0],
  fall: [0, 1],
  glide: [0, 1],
  land: [0, 0],
  attack: [1, 1],
  air_attack: [1, 1],
  hurt: [2, 1],
  victory: [3, 1],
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

  ctx.save();
  ctx.translate(x, y);

  // Soft ground contact shadow
  if (anim === 'idle' || anim === 'walk' || anim === 'run' || anim === 'land' || anim === 'victory') {
    ctx.fillStyle = 'rgba(20, 10, 32, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 26 * scale, 6.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Invincible Star Power rainbow aura
  if (starPower) {
    const hue = (time * 360) % 360;
    const aura = ctx.createRadialGradient(0, -40 * scale, 8, 0, -40 * scale, 64 * scale);
    aura.addColorStop(0, `hsla(${hue}, 100%, 72%, 0.65)`);
    aura.addColorStop(0.55, `hsla(${(hue + 65) % 360}, 100%, 60%, 0.32)`);
    aura.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -40 * scale, 64 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  if (hurtFlash && Math.floor(time * 24) % 2 === 0) {
    ctx.globalAlpha = 0.48;
  }

  // Dedicated 512x512 HD Key Art for Main Menu!
  if (anim === 'menu' && ASSETS.brunoMenuHd) {
    const floatY = Math.sin(time * 3.1) * 9;
    const tilt = Math.sin(time * 2.2) * 0.04;
    const drawW = 138 * scale;
    ctx.save();
    ctx.translate(0, floatY);
    ctx.rotate(tilt);
    ctx.scale(facing * squashX, squashY);
    ctx.drawImage(ASSETS.brunoMenuHd, -drawW / 2, -drawW + 14 * scale, drawW, drawW);
    ctx.restore();
    ctx.restore();
    return;
  }

  const sheet = ASSETS.brunoHdSheet;
  if (sheet) {
    // Select crisp HD pose + secondary animated motion so walking/running/gliding feel alive!
    let poseKey = anim;
    let bobY = 0;
    let tilt = 0;
    let dynScaleX = 1;
    let dynScaleY = 1;
    let extraX = 0;

    if (anim === 'idle') {
      const s = Math.sin(time * 4.2);
      bobY = s * 1.8 * scale;
      dynScaleY = 1 + s * 0.025;
      dynScaleX = 1 - s * 0.018;
    } else if (anim === 'walk') {
      // Smoothly alternates walk & run-stride poses with rhythmic step hop
      const step = Math.sin(time * 11);
      poseKey = step > 0 ? 'walk' : 'idle';
      bobY = -Math.abs(step) * 5 * scale;
      tilt = step * 0.06;
    } else if (anim === 'run') {
      const step = Math.sin(time * 15);
      poseKey = step > -0.15 ? 'run' : 'walk';
      bobY = -Math.abs(step) * 7.5 * scale;
      tilt = 0.06 + step * 0.06;
    } else if (anim === 'jump' || anim === 'double_jump') {
      tilt = 0.05;
      dynScaleX = 0.96;
      dynScaleY = 1.05;
    } else if (anim === 'fall') {
      tilt = Math.sin(time * 12) * 0.06;
    } else if (anim === 'glide') {
      bobY = Math.sin(time * 16) * 3 * scale;
      tilt = Math.sin(time * 10) * 0.08;
    } else if (anim === 'land') {
      dynScaleX = 1.15;
      dynScaleY = 0.86;
    } else if (anim === 'attack' || anim === 'air_attack') {
      const p = Math.max(0, Math.min(1, punchProgress));
      extraX = Math.sin(p * Math.PI) * 16 * scale;
      tilt = p < 0.2 ? -0.08 : 0.08 * (1 - p);
      dynScaleX = 1 + Math.sin(p * Math.PI) * 0.12;
    } else if (anim === 'hurt') {
      tilt = -0.14;
    } else if (anim === 'victory') {
      const hop = Math.abs(Math.sin(time * 6.8)) * 10 * scale;
      bobY = -hop;
      tilt = Math.sin(time * 6.8) * 0.05;
    }

    const [col, row] = POSE_CELL[poseKey] || POSE_CELL.idle;
    const cell = 256;
    const drawSize = (poseKey === 'attack' ? 104 : 90) * scale;

    ctx.save();
    ctx.translate(extraX * facing, bobY);
    ctx.scale(facing * squashX * dynScaleX, squashY * dynScaleY);
    ctx.rotate(tilt);

    if (starPower) {
      ctx.filter = `hue-rotate(${Math.round((time * 420) % 360)}deg) saturate(1.45) brightness(1.12)`;
    }

    ctx.drawImage(
      sheet,
      col * cell,
      row * cell,
      cell,
      cell,
      -drawSize / 2,
      -drawSize + 6 * scale,
      drawSize,
      drawSize
    );
    ctx.filter = 'none';

    // Helicopter wind swirl ring during Rayman glide!
    if (anim === 'glide') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.ellipse(0, -drawSize * 0.86, 32 * scale, 6 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
    return;
  }

  // Fallback while loading frame 1
  ctx.fillStyle = '#f6ae7c';
  ctx.beginPath();
  ctx.arc(0, -40 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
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
