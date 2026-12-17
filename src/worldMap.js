import { drawBruno, drawBrunoPortrait } from './brunoRenderer.js';
import { drawCloud, drawDistantCastle, drawRuinsArch, drawWaterfall, drawFlower } from './scenery.js';
import { WORLD_NODES, isNodeUnlocked, getTotalStars } from './state.js';
import { getRockPattern, getIslandGrassPattern } from './textures.js';

// Curved control points between consecutive map nodes (Wii U organic island roads)
const PATH_CONTROLS = [
  { cx: 320, cy: 365 }, // 1-1 -> 1-2
  { cx: 635, cy: 335 }, // 1-2 -> 1-3
  { cx: 930, cy: 375 }, // 1-3 -> 1-★
];

function quadPoint(a, c, b, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * a.x + 2 * mt * t * c.x + t * t * b.x,
    y: mt * mt * a.y + 2 * mt * t * c.y + t * t * b.y,
  };
}

function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawTree(ctx, x, y, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const sway = Math.sin(time * 2.2 + x * 0.04) * 2;

  // Shadow
  ctx.fillStyle = 'rgba(22, 68, 28, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  ctx.fillStyle = '#8b4e24';
  ctx.strokeStyle = '#331708';
  ctx.lineWidth = 2.4;
  roundedRect(ctx, -6, -18, 12, 24, 4);
  ctx.fill();
  ctx.stroke();

  // Fluffy layered Mario-style canopy
  ctx.fillStyle = '#2ca43b';
  ctx.beginPath();
  ctx.arc(-12 + sway * 0.5, -26, 16, 0, Math.PI * 2);
  ctx.arc(12 + sway * 0.5, -26, 16, 0, Math.PI * 2);
  ctx.arc(sway, -38, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright top highlights
  ctx.fillStyle = '#6fe04b';
  ctx.beginPath();
  ctx.arc(-6 + sway * 0.6, -34, 10, 0, Math.PI * 2);
  ctx.arc(7 + sway * 0.6, -39, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMiniStar(ctx, x, y, r, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffd93d' : '#53456b';
  ctx.strokeStyle = '#2c1447';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export class WorldMapController {
  constructor(state, sound) {
    this.state = state;
    this.sound = sound;
    this.selected = state.currentNode || 0;
    this.brunoX = WORLD_NODES[this.selected].x;
    this.brunoY = WORLD_NODES[this.selected].y;
    this.facing = 1;

    // Walking state along curve
    this.travelQueue = [];
    this.travelFrom = null;
    this.travelTo = null;
    this.travelT = 0;
    this.stepTimer = 0;
    this.dust = [];
    this.buttons = [];
    this.hoveredBtn = null;
    this.hoveredNode = -1;
    this.unlockCelebrateTimer = 0;
  }

  syncToCurrentNode() {
    this.selected = Math.min(WORLD_NODES.length - 1, Math.max(0, this.state.currentNode || 0));
    this.brunoX = WORLD_NODES[this.selected].x;
    this.brunoY = WORLD_NODES[this.selected].y;
    this.travelQueue = [];
    this.travelFrom = null;
    this.travelTo = null;
  }

  celebrateUnlock() {
    this.unlockCelebrateTimer = 2.0;
    this.sound.playUnlock();
  }

  moveSelection(delta) {
    const target = Math.max(0, Math.min(WORLD_NODES.length - 1, this.selected + delta));
    if (target === this.selected) return;
    if (!isNodeUnlocked(this.state, target)) {
      this.sound.playBack();
      return;
    }
    this.queueWalkTo(target);
  }

  queueWalkTo(targetIndex) {
    if (!isNodeUnlocked(this.state, targetIndex)) {
      this.sound.playBack();
      return;
    }
    if (targetIndex === this.selected && !this.travelTo) return;
    const start = this.travelTo !== null ? this.travelTo : this.selected;
    this.travelQueue = [];
    const step = targetIndex > start ? 1 : -1;
    for (let i = start; i !== targetIndex; i += step) {
      this.travelQueue.push([i, i + step]);
    }
    if (!this.travelTo && this.travelQueue.length > 0) {
      this._startNextLeg();
    }
  }

  _startNextLeg() {
    if (this.travelQueue.length === 0) return;
    const [fromIdx, toIdx] = this.travelQueue.shift();
    this.travelFrom = fromIdx;
    this.travelTo = toIdx;
    this.travelT = 0;
    this.facing = WORLD_NODES[toIdx].x >= WORLD_NODES[fromIdx].x ? 1 : -1;
  }

  isWalking() {
    return this.travelTo !== null;
  }

  update(dt) {
    if (this.unlockCelebrateTimer > 0) {
      this.unlockCelebrateTimer = Math.max(0, this.unlockCelebrateTimer - dt);
    }

    if (this.travelTo !== null) {
      this.travelT += dt * 1.95;
      this.stepTimer += dt;
      if (this.stepTimer > 0.14) {
        this.stepTimer = 0;
        this.sound.playMapStep();
        this.dust.push({
          x: this.brunoX,
          y: this.brunoY,
          r: 6 + Math.random() * 4,
          life: 0.35,
          maxLife: 0.35,
        });
      }

      const fromNode = WORLD_NODES[this.travelFrom];
      const toNode = WORLD_NODES[this.travelTo];
      const segIdx = Math.min(this.travelFrom, this.travelTo);
      const ctrl = PATH_CONTROLS[segIdx];
      const t = Math.min(1, this.travelT);
      const pt =
        this.travelTo > this.travelFrom
          ? quadPoint(fromNode, ctrl, toNode, t)
          : quadPoint(toNode, ctrl, fromNode, 1 - t);
      this.brunoX = pt.x;
      this.brunoY = pt.y;

      if (this.travelT >= 1) {
        this.selected = this.travelTo;
        this.state.currentNode = this.selected;
        this.brunoX = toNode.x;
        this.brunoY = toNode.y;
        this.travelFrom = null;
        this.travelTo = null;
        this._startNextLeg();
      }
    }

    for (let i = this.dust.length - 1; i >= 0; i--) {
      this.dust[i].life -= dt;
      this.dust[i].y -= dt * 12;
      if (this.dust[i].life <= 0) this.dust.splice(i, 1);
    }
  }

  handlePointerMove(x, y) {
    this.hoveredBtn = null;
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.hoveredBtn = b.id;
      }
    }
    this.hoveredNode = -1;
    for (let i = 0; i < WORLD_NODES.length; i++) {
      const n = WORLD_NODES[i];
      if (Math.hypot(x - n.x, y - n.y) <= 38) {
        this.hoveredNode = i;
      }
    }
  }

  handleClick(x, y) {
    // Check UI buttons first
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        return { action: b.id };
      }
    }
    // Check stage nodes
    for (let i = 0; i < WORLD_NODES.length; i++) {
      const n = WORLD_NODES[i];
      if (Math.hypot(x - n.x, y - n.y) <= 40) {
        if (!isNodeUnlocked(this.state, i)) {
          this.sound.playBack();
          return null;
        }
        if (i === this.selected && !this.isWalking()) {
          return { action: 'play_level', levelIndex: i };
        }
        this.queueWalkTo(i);
        return null;
      }
    }
    return null;
  }

  render(ctx, width, height, time) {
    // 1. Vibrant Ocean / Sky backdrop (New Super Mario Bros. U island feel!)
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#1fa4ff');
    bg.addColorStop(0.32, '#4ccdff');
    bg.addColorStop(0.58, '#239de6');
    bg.addColorStop(1, '#1269bf');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Animated ocean ripples
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const rx = ((i * 110 + Math.sin(time * 1.4 + i) * 18) % width);
      const ry = 170 + (i % 5) * 115;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 18, ry - 4, rx + 36, ry);
      ctx.stroke();
    }

    // Soft clouds drifting over the map edges
    drawCloud(ctx, ((time * 14 + 40) % (width + 180)) - 90, 95, 0.85, 0.85);
    drawCloud(ctx, ((time * 11 + 520) % (width + 180)) - 90, 120, 0.72, 0.8);
    drawCloud(ctx, ((time * 16 + 980) % (width + 180)) - 90, 88, 0.92, 0.88);

    // 2. Main Lush Island Continent (layered cliff + emerald plateau)
    // Foam border in water
    ctx.save();
    ctx.fillStyle = 'rgba(215, 248, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(635, 398, 565, 222, -0.04, 0, Math.PI * 2);
    ctx.fill();

    // Rocky brown faceted cliff under-rim
    ctx.fillStyle = getRockPattern(ctx) || '#8b5732';
    ctx.strokeStyle = '#361a0e';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(635, 404, 546, 208, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lush painterly textured emerald grassland top
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(635, 384, 540, 198, -0.04, 0, Math.PI * 2);
    ctx.fillStyle = getIslandGrassPattern(ctx) || '#4ac448';
    ctx.fill();
    const landShade = ctx.createLinearGradient(120, 180, 1100, 560);
    landShade.addColorStop(0, 'rgba(210, 255, 130, 0.25)');
    landShade.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    landShade.addColorStop(1, 'rgba(20, 82, 42, 0.28)');
    ctx.fillStyle = landShade;
    ctx.fill();
    ctx.strokeStyle = '#205926';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Rolling hills shading & highland plateau around Castle (1-★)
    ctx.fillStyle = '#3aa444';
    ctx.beginPath();
    ctx.ellipse(1045, 275, 165, 92, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2d6e32';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Turquoise river cutting through the center with northern spring & waterfall!
    ctx.save();
    // Mossy highland spring rock cap at northern head of the river
    ctx.fillStyle = '#5e768e';
    ctx.strokeStyle = '#2d144a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(588, 205, 42, 22, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(630, 215);
    ctx.lineTo(546, 215);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6fe04b';
    ctx.beginPath();
    ctx.ellipse(588, 192, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#33c4ff';
    ctx.lineWidth = 44;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(590, 212);
    ctx.quadraticCurveTo(645, 340, 595, 565);
    ctx.stroke();
    ctx.strokeStyle = '#9cf0ff';
    ctx.lineWidth = 14;
    ctx.setLineDash([20, 18]);
    ctx.lineDashOffset = -time * 36;
    ctx.beginPath();
    ctx.moveTo(590, 212);
    ctx.quadraticCurveTo(645, 340, 595, 565);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Waterfall cascading off south edge of island
    drawWaterfall(ctx, 574, 535, 44, 66, time);

    // Decorative Landmarks matching the art sheets
    drawRuinsArch(ctx, 270, 310, 0.78);
    drawDistantCastle(ctx, 1085, 200, 0.95);

    // Trees & flowers scattered across World 1
    const trees = [
      [135, 360, 0.85],
      [210, 295, 0.72],
      [355, 260, 0.8],
      [385, 495, 0.9],
      [485, 250, 0.76],
      [715, 265, 0.82],
      [855, 285, 0.78],
      [840, 505, 0.88],
      [975, 445, 0.8],
      [1140, 340, 0.84],
    ];
    for (const [tx, ty, ts] of trees) {
      drawTree(ctx, tx, ty, ts, time);
    }
    drawFlower(ctx, 255, 520, time, '#ffffff');
    drawFlower(ctx, 430, 445, time, '#ffe066');
    drawFlower(ctx, 710, 470, time, '#ff99cc');
    drawFlower(ctx, 915, 330, time, '#ffffff');

    // 3. Curved Roads connecting the 4 nodes (Mario Wii U style!)
    for (let i = 0; i < WORLD_NODES.length - 1; i++) {
      const a = WORLD_NODES[i];
      const b = WORLD_NODES[i + 1];
      const ctrl = PATH_CONTROLS[i];
      const unlocked = isNodeUnlocked(this.state, i + 1);

      // Road border
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(ctrl.cx, ctrl.cy, b.x, b.y);
      ctx.strokeStyle = unlocked ? '#4e2712' : 'rgba(48, 34, 62, 0.55)';
      ctx.lineWidth = 20;
      ctx.stroke();

      // Road surface
      ctx.strokeStyle = unlocked ? '#f7dfa4' : '#96a59e';
      ctx.lineWidth = 13;
      if (!unlocked) ctx.setLineDash([12, 12]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Golden sparkle trail on newly unlocked road
      if (unlocked) {
        ctx.strokeStyle = 'rgba(255, 219, 77, 0.75)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 16]);
        ctx.lineDashOffset = -time * 28;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // Wooden footbridge over the river between 1-2 and 1-3
    ctx.save();
    ctx.translate(618, 355);
    ctx.rotate(0.24);
    ctx.fillStyle = '#b46529';
    ctx.strokeStyle = '#3a1b08';
    ctx.lineWidth = 2.5;
    for (let p = -26; p <= 26; p += 10) {
      roundedRect(ctx, p - 4, -14, 8, 28, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 4. Stage Nodes (Medallions + Flags + Star Ratings)
    for (let i = 0; i < WORLD_NODES.length; i++) {
      const node = WORLD_NODES[i];
      const stats = this.state.levelStats[i];
      const unlocked = isNodeUnlocked(this.state, i);
      const isSelected = i === this.selected;
      const isHover = i === this.hoveredNode;

      ctx.save();
      ctx.translate(node.x, node.y);

      // Pulsing selection halo
      if (isSelected) {
        const pulse = 1 + Math.sin(time * 5.5) * 0.1;
        ctx.strokeStyle = '#ffe54d';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.ellipse(0, 2, 37 * pulse, 23 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Node shadow
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 7, 30, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      // Node base medallion (Wii U Blue = cleared, Red/Orange = active, Grey = locked)
      const grad = ctx.createRadialGradient(-6, -4, 3, 0, 0, 30);
      if (!unlocked) {
        grad.addColorStop(0, '#9fa8ba');
        grad.addColorStop(1, '#5e6678');
      } else if (stats.cleared) {
        grad.addColorStop(0, '#6cd2ff');
        grad.addColorStop(1, '#1a7de6');
      } else if (node.isBoss) {
        grad.addColorStop(0, '#ff7766');
        grad.addColorStop(1, '#b81d2c');
      } else {
        grad.addColorStop(0, '#ffe154');
        grad.addColorStop(1, '#e87f14');
      }

      ctx.fillStyle = grad;
      ctx.strokeStyle = isHover && unlocked ? '#ffffff' : '#2d144a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Node code label or lock icon
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#2c1447';
      ctx.lineWidth = 3.5;
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = unlocked ? node.code : '🔒';
      ctx.strokeText(label, 0, 1);
      ctx.fillText(label, 0, 1);

      // Tiny victory flag on cleared nodes
      if (stats.cleared) {
        ctx.strokeStyle = '#ffd942';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(22, -6);
        ctx.lineTo(22, -34);
        ctx.stroke();
        ctx.fillStyle = '#ff4757';
        ctx.beginPath();
        ctx.moveTo(22, -34);
        ctx.lineTo(42, -27);
        ctx.lineTo(22, -20);
        ctx.closePath();
        ctx.fill();
      }

      // 3-star indicator under node
      if (unlocked) {
        for (let s = 0; s < 3; s++) {
          drawMiniStar(ctx, (s - 1) * 18, 28, 7.5, s < (stats.stars || 0));
        }
      }

      ctx.restore();
    }

    // Dust trail behind walking Bruno
    for (const d of this.dust) {
      ctx.save();
      ctx.globalAlpha = d.life / d.maxLife;
      ctx.fillStyle = '#fff5d9';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Walking / Waving Bruno Avatar on the Map!
    drawBruno(ctx, this.brunoX, this.brunoY - 2, {
      facing: this.facing,
      anim: this.isWalking() ? 'run' : this.unlockCelebrateTimer > 0 ? 'victory' : 'idle',
      time,
      scale: 0.72,
    });

    ctx.restore();

    // 6. Top Wii U-Style World Header Banner
    this.buttons = [];
    this._renderHudAndStageCard(ctx, width, height, time);
  }

  _renderHudAndStageCard(ctx, width, height, time) {
    const node = WORLD_NODES[this.selected];
    const stats = this.state.levelStats[this.selected];
    const totalStars = getTotalStars(this.state);

    // Top-left World Title Pill
    ctx.save();
    roundedRect(ctx, 24, 18, 435, 58, 29);
    const pillGrad = ctx.createLinearGradient(0, 18, 0, 76);
    pillGrad.addColorStop(0, '#7242c7');
    pillGrad.addColorStop(1, '#3d1d78');
    ctx.fillStyle = pillGrad;
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd942';
    ctx.font = '900 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MUNDO 1 • MAPA DA AVENTURA', 46, 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.fillText('Planície das Relíquias', 46, 62);
    ctx.restore();

    // Top-right Stats Pill (Lives, Stars, Coins)
    ctx.save();
    roundedRect(ctx, width - 385, 18, 360, 56, 28);
    ctx.fillStyle = 'rgba(38, 18, 72, 0.88)';
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    drawBrunoPortrait(ctx, width - 352, 46, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`×${this.state.lives}`, width - 328, 47);

    drawMiniStar(ctx, width - 245, 46, 13, true);
    ctx.fillText(`${totalStars}/12`, width - 224, 47);

    // Gold coin icon
    ctx.fillStyle = '#ffd93d';
    ctx.strokeStyle = '#6c3e00';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(width - 125, 46, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`×${String(this.state.totalCoins).padStart(3, '0')}`, width - 106, 47);
    ctx.restore();

    // Bottom Wii U-Style Selected Stage Info Panel
    const cardW = 1040;
    const cardH = 112;
    const cardX = (width - cardW) / 2;
    const cardY = height - cardH - 18;

    ctx.save();
    roundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    const cardGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
    cardGrad.addColorStop(0, 'rgba(58, 28, 112, 0.94)');
    cardGrad.addColorStop(1, 'rgba(30, 14, 62, 0.96)');
    ctx.fillStyle = cardGrad;
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    // Stage badge
    roundedRect(ctx, cardX + 20, cardY + 20, 86, 72, 16);
    ctx.fillStyle = node.isBoss ? '#e53935' : '#ffb800';
    ctx.strokeStyle = '#2d144a';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = node.isBoss ? '#ffffff' : '#3a1804';
    ctx.font = '900 28px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.code, cardX + 63, cardY + 56);

    // Stage title & best stats
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px "Trebuchet MS", sans-serif';
    ctx.fillText(node.name, cardX + 124, cardY + 38);
    ctx.fillStyle = '#d3c4ff';
    ctx.font = '700 15px "Trebuchet MS", sans-serif';
    ctx.fillText(node.subtitle, cardX + 124, cardY + 64);

    // Best record line
    const bestTimeStr = stats.bestTime != null ? `${stats.bestTime.toFixed(1)}s` : '--';
    ctx.fillStyle = '#ffe27a';
    ctx.font = '700 14px "Trebuchet MS", sans-serif';
    ctx.fillText(
      `Recorde: ${stats.bestCoins || 0} moedas  •  Melhor tempo: ${bestTimeStr}  •  ← → Mover no mapa`,
      cardX + 124,
      cardY + 90
    );

    // 3 big stars display
    for (let s = 0; s < 3; s++) {
      drawMiniStar(ctx, cardX + 575 + s * 34, cardY + 56, 14, s < (stats.stars || 0));
    }

    // Action Buttons inside Card
    const playBtn = { id: 'play_level', x: cardX + 680, y: cardY + 22, w: 205, h: 68 };
    const testBtn = { id: 'toggle_unlock_all', x: cardX + 900, y: cardY + 14, w: 122, h: 38 };
    const menuBtn = { id: 'back_menu', x: cardX + 900, y: cardY + 60, w: 122, h: 38 };
    this.buttons.push(playBtn, testBtn, menuBtn);

    // Play Button (Yellow glossy)
    const playHover = this.hoveredBtn === 'play_level';
    const pulse = 1 + Math.sin(time * 5) * 0.015;
    ctx.save();
    ctx.translate(playBtn.x + playBtn.w / 2, playBtn.y + playBtn.h / 2);
    ctx.scale(playHover ? 1.04 : pulse, playHover ? 1.04 : pulse);
    roundedRect(ctx, -playBtn.w / 2, -playBtn.h / 2, playBtn.w, playBtn.h, 34);
    const pGrad = ctx.createLinearGradient(0, -playBtn.h / 2, 0, playBtn.h / 2);
    pGrad.addColorStop(0, '#fff06a');
    pGrad.addColorStop(0.55, '#ffbe1a');
    pGrad.addColorStop(1, '#e87e04');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = '#331404';
    ctx.lineWidth = 4;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#331404';
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▶  JOGAR', 0, 1);
    ctx.restore();

    // Test Mode Unlock All button
    const testHover = this.hoveredBtn === 'toggle_unlock_all';
    roundedRect(ctx, testBtn.x, testBtn.y, testBtn.w, testBtn.h, 19);
    ctx.fillStyle = this.state.testUnlockAll ? '#2eb85c' : testHover ? '#6f42c1' : '#532d99';
    ctx.strokeStyle = '#240f47';
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.state.testUnlockAll ? '🔓 TODAS: ON' : '🔓 MODO TESTE', testBtn.x + testBtn.w / 2, testBtn.y + testBtn.h / 2);

    // Back to Menu button
    const menuHover = this.hoveredBtn === 'back_menu';
    roundedRect(ctx, menuBtn.x, menuBtn.y, menuBtn.w, menuBtn.h, 19);
    ctx.fillStyle = menuHover ? '#8252d9' : '#5b33a8';
    ctx.strokeStyle = '#240f47';
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 14px "Trebuchet MS", sans-serif';
    ctx.fillText('🏠 MENU', menuBtn.x + menuBtn.w / 2, menuBtn.y + menuBtn.h / 2);

    ctx.restore();
  }
}
