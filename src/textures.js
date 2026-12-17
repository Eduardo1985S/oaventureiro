// Pre-rendered procedural & painted cartoon texture atlas
// Combines our hand-painted faceted cliff rock texture (assets/rock_tile.jpg) with crisp
// offscreen-cached sprites for star crates, castle bricks, layered grass caps, trees & bushes!

import { ASSETS } from './assets.js';

const cache = {
  rockPattern: null,
  rockFromImage: false,
  castlePattern: null,
  islandGrassPattern: null,
  waterPattern: null,
  crateCanvases: {},
};

function makeOffscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Deterministic pseudo-random for crisp repeatable textures
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1. Hand-Painted Chunky Faceted Cartoon Cliff Rock Pattern (uses assets/rock_tile.jpg!)
export function getRockPattern(ctx) {
  if (ASSETS.rockTile && !cache.rockFromImage) {
    // Downscale painted 1024x1024 rock tile to 256x256 seamless-blended pattern for crisp 48px game scale
    const S = 256;
    const c = makeOffscreen(S, S);
    const g = c.getContext('2d');
    g.drawImage(ASSETS.rockTile, 0, 0, S, S);
    cache.rockPattern = ctx.createPattern(c, 'repeat');
    cache.rockFromImage = true;
    return cache.rockPattern;
  }
  if (cache.rockPattern) return cache.rockPattern;
  const W = 192;
  const H = 192;
  const c = makeOffscreen(W, H);
  const g = c.getContext('2d');

  // Deep earthy mortar base
  g.fillStyle = '#472a2a';
  g.fillRect(0, 0, W, H);

  // Polygonal faceted rock boulders (tiling cleanly across 192x192)
  const stones = [
    { pts: [[4, 6], [64, 4], [74, 46], [50, 66], [8, 58]], base: '#9e6c5a', hi: '#c28d74', sh: '#6d4440' },
    { pts: [[72, 6], [138, 8], [148, 52], [116, 68], [76, 54]], base: '#8d5d52', hi: '#b47f6c', sh: '#5f3a3a' },
    { pts: [[144, 6], [190, 6], [190, 58], [150, 62]], base: '#996857', hi: '#bd8a73', sh: '#683f3d' },

    { pts: [[4, 64], [52, 70], [64, 120], [34, 134], [6, 122]], base: '#8a594f', hi: '#af7c6b', sh: '#5e3939' },
    { pts: [[58, 68], [122, 72], [134, 118], [96, 136], [62, 122]], base: '#a5725e', hi: '#ca967d', sh: '#704642' },
    { pts: [[128, 66], [188, 64], [188, 126], [140, 132], [130, 110]], base: '#83544e', hi: '#a77466', sh: '#59363a' },

    { pts: [[6, 130], [72, 134], [84, 184], [12, 188]], base: '#976656', hi: '#bc8870', sh: '#653d3c' },
    { pts: [[78, 136], [142, 132], [152, 186], [88, 188]], base: '#885850', hi: '#ad7a69', sh: '#5a3638' },
    { pts: [[148, 134], [190, 132], [190, 186], [156, 188]], base: '#9b6a59', hi: '#bf8c74', sh: '#69403e' },
  ];

  for (const s of stones) {
    g.beginPath();
    s.pts.forEach(([px, py], i) => (i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
    g.closePath();
    g.fillStyle = s.base;
    g.fill();

    // Top-left sunlit bevel facet
    g.save();
    g.clip();
    g.fillStyle = s.hi;
    g.beginPath();
    g.moveTo(s.pts[0][0], s.pts[0][1]);
    g.lineTo(s.pts[1][0], s.pts[1][1]);
    g.lineTo((s.pts[0][0] + s.pts[2][0]) * 0.5, (s.pts[0][1] + s.pts[2][1]) * 0.42);
    g.lineTo(s.pts[0][0], s.pts[0][1] + 20);
    g.closePath();
    g.fill();

    // Bottom-right violet-brown shadow facet
    g.fillStyle = s.sh;
    const last = s.pts[s.pts.length - 1];
    const mid = s.pts[Math.floor(s.pts.length / 2)];
    g.beginPath();
    g.moveTo(mid[0], mid[1]);
    g.lineTo(s.pts[1][0] + 6, s.pts[1][1] + 24);
    g.lineTo(mid[0] + 20, mid[1] + 28);
    g.lineTo(last[0] - 8, last[1] + 18);
    g.closePath();
    g.fill();
    g.restore();

    // Bold cartoon crevice outline
    g.strokeStyle = '#361c1d';
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    g.stroke();
  }

  // Subtle surface speckles & tiny cracks
  const rand = mulberry32(4201);
  for (let i = 0; i < 45; i++) {
    const x = rand() * W;
    const y = rand() * H;
    g.fillStyle = i % 2 === 0 ? 'rgba(255,228,200,0.14)' : 'rgba(35,14,18,0.18)';
    g.beginPath();
    g.arc(x, y, 1.4 + rand() * 2.2, 0, Math.PI * 2);
    g.fill();
  }

  cache.rockPattern = ctx.createPattern(c, 'repeat');
  return cache.rockPattern;
}

// 2. Castle & Ruins Mossy Stone Brick Pattern (Faithful to Image 3 stone tileset!)
export function getCastlePattern(ctx) {
  if (cache.castlePattern) return cache.castlePattern;
  const W = 144;
  const H = 96;
  const c = makeOffscreen(W, H);
  const g = c.getContext('2d');

  g.fillStyle = '#241836';
  g.fillRect(0, 0, W, H);

  const rows = [
    { y: 3, h: 42, cols: [[3, 66], [73, 68]] },
    { y: 50, h: 42, cols: [[3, 32], [39, 68], [111, 30]] },
  ];

  const rand = mulberry32(9912);
  for (const r of rows) {
    for (const [bx, bw] of r.cols) {
      const grad = g.createLinearGradient(bx, r.y, bx, r.y + r.h);
      grad.addColorStop(0, '#7e719c');
      grad.addColorStop(0.55, '#5d507a');
      grad.addColorStop(1, '#42365c');
      g.fillStyle = grad;
      g.strokeStyle = '#1d122e';
      g.lineWidth = 2.4;

      g.beginPath();
      g.roundRect(bx, r.y, bw, r.h, 5);
      g.fill();
      g.stroke();

      // Top stone highlight edge
      g.fillStyle = 'rgba(220, 215, 255, 0.22)';
      g.fillRect(bx + 4, r.y + 3, bw - 8, 5);

      // Subtle cracks
      if (rand() > 0.4) {
        g.strokeStyle = 'rgba(26, 15, 42, 0.45)';
        g.lineWidth = 1.6;
        const cx = bx + 10 + rand() * (bw - 20);
        g.beginPath();
        g.moveTo(cx, r.y + 2);
        g.lineTo(cx + (rand() - 0.5) * 10, r.y + 14);
        g.stroke();
      }
    }
  }

  // Subtle speckle grain
  for (let i = 0; i < 40; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,8,28,0.16)';
    g.fillRect(rand() * W, rand() * H, 2.5, 2.5);
  }

  cache.castlePattern = ctx.createPattern(c, 'repeat');
  return cache.castlePattern;
}

// 3. Lush Painterly Grass Texture for World Map Island
export function getIslandGrassPattern(ctx) {
  if (cache.islandGrassPattern) return cache.islandGrassPattern;
  const W = 128;
  const H = 128;
  const c = makeOffscreen(W, H);
  const g = c.getContext('2d');

  g.fillStyle = '#4ec745';
  g.fillRect(0, 0, W, H);

  const rand = mulberry32(7331);
  // Soft sunlit emerald dapples
  for (let i = 0; i < 22; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(138, 240, 82, 0.28)' : 'rgba(34, 138, 46, 0.22)';
    g.beginPath();
    g.ellipse(rand() * W, rand() * H, 14 + rand() * 18, 8 + rand() * 10, rand() * 0.6, 0, Math.PI * 2);
    g.fill();
  }
  // Tiny hand-drawn grass blade tufts
  g.strokeStyle = 'rgba(24, 98, 34, 0.35)';
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = rand() * W;
    const y = rand() * H;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 3, y - 6);
    g.moveTo(x, y);
    g.lineTo(x + 3, y - 5);
    g.stroke();
  }

  cache.islandGrassPattern = ctx.createPattern(c, 'repeat');
  return cache.islandGrassPattern;
}

// 4. Pre-rendered Rich Wood-Grained Star Crate Sprite (Faithful to Image 2!)
export function getCrateSprite(content = 'coins') {
  if (cache.crateCanvases[content]) return cache.crateCanvases[content];
  const S = 56;
  const c = makeOffscreen(S, S);
  const g = c.getContext('2d');
  const pad = 4;
  const size = S - pad * 2;

  // Main wooden panel
  const baseGrad = g.createLinearGradient(pad, pad, pad, pad + size);
  baseGrad.addColorStop(0, '#e59a45');
  baseGrad.addColorStop(0.5, '#c47228');
  baseGrad.addColorStop(1, '#8d4614');
  g.fillStyle = baseGrad;
  g.strokeStyle = '#331506';
  g.lineWidth = 3.2;
  g.beginPath();
  g.roundRect(pad, pad, size, size, 6);
  g.fill();
  g.stroke();

  // Horizontal inner plank grooves + wood grain lines
  g.save();
  g.beginPath();
  g.roundRect(pad + 6, pad + 6, size - 12, size - 12, 3);
  g.clip();

  const innerGrad = g.createLinearGradient(pad, pad + 6, pad, pad + size - 6);
  innerGrad.addColorStop(0, '#cf7d31');
  innerGrad.addColorStop(1, '#9b4f18');
  g.fillStyle = innerGrad;
  g.fillRect(pad + 6, pad + 6, size - 12, size - 12);

  g.strokeStyle = 'rgba(62, 24, 6, 0.45)';
  g.lineWidth = 1.8;
  for (let py = pad + 16; py < pad + size - 10; py += 11) {
    g.beginPath();
    g.moveTo(pad + 6, py);
    g.lineTo(pad + size - 6, py);
    g.stroke();
  }
  // Subtle curved wood grain streaks
  g.strokeStyle = 'rgba(255, 212, 145, 0.22)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(pad + 8, pad + 12);
  g.quadraticCurveTo(S / 2, pad + 10, pad + size - 8, pad + 13);
  g.moveTo(pad + 8, pad + 35);
  g.quadraticCurveTo(S / 2, pad + 38, pad + size - 8, pad + 34);
  g.stroke();
  g.restore();

  // Recessed inner border frame
  g.strokeStyle = '#4f2209';
  g.lineWidth = 2.4;
  g.strokeRect(pad + 6.5, pad + 6.5, size - 13, size - 13);

  // Top wood rim highlight
  g.fillStyle = 'rgba(255, 232, 178, 0.45)';
  g.fillRect(pad + 3, pad + 2, size - 6, 3.5);

  // Corner brass/iron nails
  const nails = [
    [pad + 4, pad + 4],
    [pad + size - 4, pad + 4],
    [pad + 4, pad + size - 4],
    [pad + size - 4, pad + size - 4],
  ];
  for (const [nx, ny] of nails) {
    g.fillStyle = '#5c2d12';
    g.beginPath();
    g.arc(nx, ny, 2.2, 0, Math.PI * 2);
    g.fill();
  }

  // Embossed Star Medallion (warm gold for coins, radiant glow for star, ruby-gold for heart)
  g.save();
  g.translate(S / 2, S / 2);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 14 : 6.4;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();

  const starGrad = g.createLinearGradient(0, -14, 0, 14);
  if (content === 'star') {
    starGrad.addColorStop(0, '#fffba8');
    starGrad.addColorStop(0.5, '#ffe033');
    starGrad.addColorStop(1, '#f08c00');
  } else if (content === 'heart') {
    starGrad.addColorStop(0, '#ff9eb5');
    starGrad.addColorStop(1, '#e63956');
  } else {
    starGrad.addColorStop(0, '#fff176');
    starGrad.addColorStop(1, '#e89812');
  }
  g.fillStyle = starGrad;
  g.strokeStyle = '#471d05';
  g.lineWidth = 2.4;
  g.fill();
  g.stroke();

  // Star shine dot
  g.fillStyle = 'rgba(255,255,255,0.65)';
  g.beginPath();
  g.arc(-2.5, -4, 2.4, 0, Math.PI * 2);
  g.fill();
  g.restore();

  cache.crateCanvases[content] = c;
  return c;
}

// 5. Lush Layered Cartoon Grass Cap with Scalloped Overhangs & Blades (Image 2 & 3!)
export function drawLushGrassCap(ctx, x, y, w, isFloating = false) {
  ctx.save();

  // Soft shadow strip cast on the rock directly under the grass overhang
  ctx.fillStyle = 'rgba(32, 14, 22, 0.34)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 15, w - 4, 12, 6);
  ctx.fill();

  // Main emerald grass ribbon with scalloped leafy bottom edge
  const gGrad = ctx.createLinearGradient(0, y - 4, 0, y + 26);
  gGrad.addColorStop(0, '#a6ff4d');
  gGrad.addColorStop(0.35, '#59d63c');
  gGrad.addColorStop(0.85, '#2b9c33');
  gGrad.addColorStop(1, '#1b7029');

  ctx.fillStyle = gGrad;
  ctx.strokeStyle = '#1b3d17';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';

  const left = x - 5;
  const right = x + w + 5;
  const top = y - 3;
  const step = 26;
  const lobes = Math.max(3, Math.round((right - left) / step));
  const lobeW = (right - left) / lobes;

  ctx.beginPath();
  ctx.moveTo(left + 10, top);
  ctx.lineTo(right - 10, top);
  ctx.quadraticCurveTo(right + 2, top, right, top + 12);

  // Scalloped hanging grass tufts along bottom edge
  for (let i = lobes - 1; i >= 0; i--) {
    const lx = left + i * lobeW;
    const rx = lx + lobeW;
    const dip = i % 2 === 0 ? 25 : 21;
    ctx.quadraticCurveTo((lx + rx) * 0.5, top + dip + (isFloating ? 2 : 0), lx, top + 14);
  }
  ctx.quadraticCurveTo(left - 2, top, left + 10, top);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright lime sunlit top highlight band
  ctx.fillStyle = 'rgba(218, 255, 130, 0.65)';
  ctx.beginPath();
  ctx.roundRect(left + 9, top + 2.5, right - left - 18, 5.5, 3);
  ctx.fill();

  // Little pointy grass blades sprouting along top edge
  ctx.fillStyle = '#75e846';
  ctx.strokeStyle = '#1b3d17';
  ctx.lineWidth = 2;
  for (let gx = x + 16; gx < x + w - 16; gx += 46) {
    ctx.beginPath();
    ctx.moveTo(gx - 5, top + 1);
    ctx.lineTo(gx - 1, top - 8);
    ctx.lineTo(gx + 3, top + 1);
    ctx.lineTo(gx + 7, top - 6);
    ctx.lineTo(gx + 10, top + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// 6. Lush Foreground/Midground Painterly Cartoon Tree (Like left side of Image 2!)
export function drawLushTree(ctx, x, y, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const sway = Math.sin(time * 1.9 + x * 0.02) * 3;

  // Textured bark trunk with flared roots
  const trunkGrad = ctx.createLinearGradient(-22, 0, 22, 0);
  trunkGrad.addColorStop(0, '#c2793d');
  trunkGrad.addColorStop(0.5, '#8c4b1f');
  trunkGrad.addColorStop(1, '#572a0f');

  ctx.fillStyle = trunkGrad;
  ctx.strokeStyle = '#2d1307';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-28, 4);
  ctx.quadraticCurveTo(-18, -32, -16, -98);
  ctx.lineTo(16, -98);
  ctx.quadraticCurveTo(18, -32, 28, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bark grain grooves
  ctx.strokeStyle = 'rgba(42, 16, 6, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.quadraticCurveTo(-9, -46, -5, -80);
  ctx.moveTo(7, -20);
  ctx.quadraticCurveTo(10, -52, 6, -86);
  ctx.stroke();

  // Deep shadow canopy base
  ctx.fillStyle = '#1f7a32';
  ctx.strokeStyle = '#163d1b';
  ctx.lineWidth = 3.2;
  const puffs = [
    [-42 + sway * 0.5, -104, 34],
    [40 + sway * 0.5, -104, 34],
    [-22 + sway * 0.8, -134, 38],
    [24 + sway * 0.8, -132, 36],
    [sway, -152, 40],
  ];
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();

  // Mid emerald leaf clusters
  ctx.fillStyle = '#48c744';
  for (const [px, py, pr] of puffs) {
    ctx.beginPath();
    ctx.arc(px - 2, py - 5, pr * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit bright lime canopy highlights
  ctx.fillStyle = '#97f54c';
  ctx.beginPath();
  ctx.arc(-26 + sway * 0.8, -142, 17, 0, Math.PI * 2);
  ctx.arc(6 + sway, -162, 20, 0, Math.PI * 2);
  ctx.arc(34 + sway * 0.6, -120, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// 7. Textured Leafy Bush
export function drawLeafyBush(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#258732';
  ctx.strokeStyle = '#153b18';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(-18, -10, 15, 0, Math.PI * 2);
  ctx.arc(18, -10, 15, 0, Math.PI * 2);
  ctx.arc(0, -18, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6fe04b';
  ctx.beginPath();
  ctx.arc(-12, -16, 9, 0, Math.PI * 2);
  ctx.arc(4, -24, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
