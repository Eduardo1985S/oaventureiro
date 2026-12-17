// Shared lush Rayman / Super Mario Bros. U seamless parallax backdrop renderer
// Uses our 100% horizontally seamless painted panorama (assets/bg_meadow_seamless.jpg)
// with rich atmospheric grading tailored to all 7 Worlds of "Bruno no CodeVerso"!

import { ASSETS } from './assets.js';

export function drawCloud(ctx, x, y, scale = 1, alpha = 0.94) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(26, -6, 30, 0, Math.PI * 2);
  ctx.arc(54, 0, 24, 0, Math.PI * 2);
  ctx.arc(26, 10, 24, 0, Math.PI * 2);
  ctx.fill();

  // Soft sky-blue belly shadow
  ctx.fillStyle = '#d7eeff';
  ctx.beginPath();
  ctx.ellipse(27, 15, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDistantCastle(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const ink = '#33204a';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;

  // Hill beneath castle
  ctx.fillStyle = '#4fb848';
  ctx.beginPath();
  ctx.ellipse(0, 42, 74, 34, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Side towers
  const towers = [
    { tx: -34, ty: -4, w: 22, h: 42 },
    { tx: 12, ty: -4, w: 22, h: 42 },
    { tx: -15, ty: -24, w: 30, h: 62 },
  ];

  for (const t of towers) {
    ctx.fillStyle = '#cfd8f0';
    ctx.fillRect(t.tx, t.ty, t.w, t.h);
    ctx.strokeRect(t.tx, t.ty, t.w, t.h);

    // Conical red/magenta roof
    ctx.fillStyle = '#e0485e';
    ctx.beginPath();
    ctx.moveTo(t.tx - 4, t.ty);
    ctx.lineTo(t.tx + t.w / 2, t.ty - 24);
    ctx.lineTo(t.tx + t.w + 4, t.ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Little flag
    ctx.fillStyle = '#ffd942';
    ctx.beginPath();
    ctx.moveTo(t.tx + t.w / 2, t.ty - 24);
    ctx.lineTo(t.tx + t.w / 2, t.ty - 36);
    ctx.lineTo(t.tx + t.w / 2 + 12, t.ty - 32);
    ctx.lineTo(t.tx + t.w / 2, t.ty - 28);
    ctx.fill();
    ctx.stroke();
  }

  // Gate
  ctx.fillStyle = '#4c3466';
  ctx.beginPath();
  ctx.arc(0, 38, 10, Math.PI, 0);
  ctx.lineTo(10, 38);
  ctx.lineTo(-10, 38);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawRuinsArch(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const stoneGrad = ctx.createLinearGradient(-34, -80, 34, 14);
  stoneGrad.addColorStop(0, '#adb9d4');
  stoneGrad.addColorStop(0.55, '#8694b5');
  stoneGrad.addColorStop(1, '#5c6685');
  ctx.fillStyle = stoneGrad;
  ctx.strokeStyle = '#333a54';
  ctx.lineWidth = 2.6;

  // Pillars
  ctx.fillRect(-36, -48, 18, 64);
  ctx.strokeRect(-36, -48, 18, 64);
  ctx.fillRect(18, -48, 18, 64);
  ctx.strokeRect(18, -48, 18, 64);

  // Masonry joints on pillars
  ctx.strokeStyle = 'rgba(42, 48, 72, 0.55)';
  ctx.lineWidth = 1.8;
  for (const py of [-32, -14, 2]) {
    ctx.beginPath();
    ctx.moveTo(-36, py);
    ctx.lineTo(-18, py);
    ctx.moveTo(18, py);
    ctx.lineTo(36, py);
    ctx.stroke();
  }

  // Archway stone ring
  ctx.fillStyle = stoneGrad;
  ctx.strokeStyle = '#333a54';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -46, 36, Math.PI, 0);
  ctx.arc(0, -46, 18, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Keystone wedge cuts
  ctx.strokeStyle = 'rgba(42, 48, 72, 0.5)';
  ctx.lineWidth = 1.8;
  for (const a of [Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 18, -46 + Math.sin(a) * 18);
    ctx.lineTo(Math.cos(a) * 36, -46 + Math.sin(a) * 36);
    ctx.stroke();
  }

  // Lush moss & hanging vines (matching Image 2 & Image 3!)
  ctx.fillStyle = '#5bd249';
  ctx.strokeStyle = '#1f5e24';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-20, -76, 15, 7, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(16, -74, 13, 6, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hanging green vines
  ctx.strokeStyle = '#37a637';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -70);
  ctx.quadraticCurveTo(-15, -55, -10, -40);
  ctx.moveTo(14, -68);
  ctx.quadraticCurveTo(18, -56, 14, -44);
  ctx.stroke();

  ctx.restore();
}

export function drawWaterfall(ctx, x, y, w, h, time) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#a6f3ff');
  grad.addColorStop(0.5, '#4bc9ff');
  grad.addColorStop(1, '#2698e6');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Flowing white foam streaks
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  for (let i = 0; i < 6; i++) {
    const sx = x + ((i + 0.5) / 6) * w - 4;
    const offset = ((time * 130 + i * 53) % (h + 40)) - 40;
    ctx.fillRect(sx, y + offset, 5, 34);
  }

  // Mist clouds at bottom
  ctx.fillStyle = 'rgba(230, 252, 255, 0.78)';
  for (let i = 0; i < 4; i++) {
    const mx = x + (i / 3) * w;
    const r = 14 + Math.sin(time * 5 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.arc(mx, y + h - 4, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFlower(ctx, x, y, time, color = '#ffffff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 3 + x * 0.05) * 0.09);
  ctx.strokeStyle = '#246624';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -14);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.strokeStyle = '#2a1638';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 5.5, -16 + Math.sin(a) * 5.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(0, -16, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawParallaxBackdrop(ctx, width, height, camX, time, theme = 'w1_prototype') {
  const painted = ASSETS.bgMeadowSeamless;
  if (painted) {
    // True 100% mathematically seamless horizontal scroll (ZERO mirroring, ZERO seam!)
    const tileW = width;
    const rawScroll = (camX * 0.22) % tileW;
    const offset = -((rawScroll + tileW) % tileW);

    ctx.save();
    for (let dx = offset; dx < width; dx += tileW) {
      ctx.drawImage(painted, Math.floor(dx), 0, tileW + 1, height);
    }

    // Distinct CodeVerso atmospheric tinting & ambient VFX for all 7 Worlds!
    if (theme === 'w2_sprites') {
      // Vale dos Sprites: vibrant pink-magenta blossom sunlight
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, 'rgba(255, 110, 210, 0.22)');
      g.addColorStop(1, 'rgba(120, 60, 220, 0.12)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    } else if (theme === 'w3_factory') {
      // Fábrica do Código: warm steampunk amber/copper dusk + glowing code bars
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, 'rgba(85, 34, 18, 0.42)');
      g.addColorStop(1, 'rgba(245, 130, 32, 0.28)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    } else if (theme === 'w4_desert') {
      // Deserto dos Bugs: golden sunset sands + subtle cyan glitch shimmer
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, 'rgba(255, 185, 55, 0.34)');
      g.addColorStop(1, 'rgba(235, 115, 20, 0.3)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    } else if (theme === 'w5_bay') {
      // Baía dos Dados: deep radiant turquoise lagoon + rising data bubbles
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, 'rgba(0, 145, 235, 0.32)');
      g.addColorStop(1, 'rgba(0, 215, 225, 0.24)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(210, 252, 255, 0.5)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const bx = ((i * 105 - camX * 0.3) % width + width) % width;
        const by = height - ((time * (36 + (i % 4) * 10) + i * 73) % height);
        ctx.beginPath();
        ctx.arc(bx, by, 4 + (i % 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (theme === 'w6_clouds') {
      // Nuvens da Rede: high radiant sky-blue & golden sunlit clouds
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, 'rgba(140, 220, 255, 0.22)');
      g.addColorStop(1, 'rgba(255, 245, 205, 0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    } else if (theme === 'w7_core' || theme === 'castle') {
      // Núcleo do Sistema: dramatic neon-violet digital citadel + cyber grid lines!
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, 'rgba(26, 8, 56, 0.72)');
      g.addColorStop(1, 'rgba(115, 24, 155, 0.52)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(195, 110, 255, 0.16)';
      ctx.lineWidth = 1.5;
      const gridStep = 64;
      const gxOff = -((camX * 0.35) % gridStep);
      for (let gx = gxOff; gx < width; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }
    }

    // Sparkling water lagoon rim along bottom of chasm
    if (theme !== 'w7_core' && theme !== 'castle') {
      const waterY = height - 66;
      const wGrad = ctx.createLinearGradient(0, waterY, 0, height);
      wGrad.addColorStop(0, 'rgba(58, 206, 255, 0.45)');
      wGrad.addColorStop(1, 'rgba(20, 118, 214, 0.82)');
      ctx.fillStyle = wGrad;
      ctx.fillRect(0, waterY, width, 70);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      for (let i = 0; i < 12; i++) {
        const rx =
          (((i * 125 - camX * 0.48 + Math.sin(time * 2.2 + i) * 16) % (width + 80)) + (width + 80)) %
            (width + 80) -
          40;
        ctx.fillRect(rx, waterY + 14 + (i % 3) * 14, 44, 3.5);
      }
    }
    ctx.restore();
    return;
  }

  // Fallback procedural sky if image still loading
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  if (theme === 'castle') {
    sky.addColorStop(0, '#20133a');
    sky.addColorStop(0.55, '#4a2368');
    sky.addColorStop(1, '#85325c');
  } else if (theme === 'skybridge') {
    sky.addColorStop(0, '#2784ff');
    sky.addColorStop(0.55, '#6ecbff');
    sky.addColorStop(1, '#fff0c4');
  } else if (theme === 'waterfall') {
    sky.addColorStop(0, '#1e90ff');
    sky.addColorStop(0.6, '#62d7ff');
    sky.addColorStop(1, '#c8f8ff');
  } else {
    sky.addColorStop(0, '#2494ff');
    sky.addColorStop(0.55, '#6cd2ff');
    sky.addColorStop(1, '#d2f6ff');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Sun or glowing moon
  ctx.save();
  if (theme === 'castle') {
    const moon = ctx.createRadialGradient(1040, 115, 10, 1040, 115, 95);
    moon.addColorStop(0, '#fff7cc');
    moon.addColorStop(0.35, 'rgba(255, 224, 150, 0.7)');
    moon.addColorStop(1, 'rgba(255, 180, 120, 0)');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(1040, 115, 95, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const sun = ctx.createRadialGradient(1080, 105, 18, 1080, 105, 155);
    sun.addColorStop(0, 'rgba(255, 252, 210, 0.95)');
    sun.addColorStop(0.4, 'rgba(255, 232, 130, 0.42)');
    sun.addColorStop(1, 'rgba(255, 232, 130, 0)');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(1080, 105, 155, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Drifting clouds (parallax 0.08)
  const cloudAlpha = theme === 'castle' ? 0.25 : 0.92;
  for (let i = 0; i < 6; i++) {
    const base = i * 280;
    const cx = ((base - camX * 0.08 + time * (10 + (i % 3) * 4)) % (width + 260) + (width + 260)) % (width + 260) - 130;
    const cy = 75 + (i % 3) * 52;
    drawCloud(ctx, cx, cy, 0.8 + (i % 3) * 0.22, cloudAlpha);
  }

  // Far mountains (parallax 0.16)
  ctx.save();
  ctx.fillStyle = theme === 'castle' ? '#362152' : '#7ac9e8';
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let i = -1; i <= 7; i++) {
    const mx = i * 260 - ((camX * 0.16) % 260);
    const mh = 230 + Math.sin(i * 1.9) * 58;
    ctx.lineTo(mx + 130, height - mh - 140);
    ctx.lineTo(mx + 260, height - 150);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Distant Castle silhouette on right horizon
  if (theme !== 'castle') {
    const castleX = 1040 - camX * 0.12;
    drawDistantCastle(ctx, ((castleX % 1600) + 1600) % 1600, height - 305, 0.85);
  }
  ctx.restore();

  // Midground emerald cliffs + waterfalls + ruins (parallax 0.32)
  ctx.save();
  const span = 520;
  const startIdx = Math.floor((camX * 0.32) / span) - 1;
  for (let i = startIdx; i <= startIdx + 4; i++) {
    const bx = i * span - camX * 0.32;

    if (theme === 'castle') {
      // Dark castle stone arches
      ctx.fillStyle = '#2d1c44';
      ctx.fillRect(bx + 40, height - 300, 120, 300);
      ctx.fillStyle = '#ff9838';
      ctx.beginPath();
      ctx.arc(bx + 100, height - 220, 12 + Math.sin(time * 8 + i) * 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    // Lush rolling hill
    ctx.fillStyle = '#47b849';
    ctx.beginPath();
    ctx.ellipse(bx + 180, height - 80, 240, 150, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6fe04b';
    ctx.beginPath();
    ctx.ellipse(bx + 180, height - 88, 228, 126, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Stone arch ruin on alternating hills
    if (i % 2 === 0) {
      drawRuinsArch(ctx, bx + 130, height - 195, 0.9);
    } else {
      // Cliff with sparkling waterfall!
      ctx.fillStyle = '#6d7a94';
      ctx.fillRect(bx + 290, height - 250, 110, 250);
      ctx.fillStyle = '#55c746';
      ctx.beginPath();
      ctx.ellipse(bx + 345, height - 250, 62, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      drawWaterfall(ctx, bx + 318, height - 244, 54, 244, time);
    }
  }
  ctx.restore();

  // Sparkling distant water basin
  if (theme !== 'castle') {
    const waterY = height - 86;
    const wGrad = ctx.createLinearGradient(0, waterY, 0, height);
    wGrad.addColorStop(0, '#3ac6ff');
    wGrad.addColorStop(1, '#1a75d1');
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, waterY, width, 90);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 115 - camX * 0.45 + Math.sin(time * 2 + i) * 16) % (width + 80) + (width + 80)) % (width + 80) - 40;
      ctx.fillRect(rx, waterY + 12 + (i % 3) * 18, 42, 4);
    }
  }
}
