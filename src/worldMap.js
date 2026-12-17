// 7-World Overworld Map ("Mapa-Múndi — Bruno no CodeVerso") inspired by New Super Mario Bros. U
// Features visible continuous walking of HD Bruno along curved dotted sea-roads between ALL 7 Worlds,
// glowing 7 Portal Fragments tracker, unlock walk animation, and instant Test Mode toggle!

import { drawBruno, drawBrunoPortrait } from './brunoRenderer.js';
import { WORLD_NODES, isNodeUnlocked, getTotalStars, getCollectedFragments } from './state.js';
import { ASSETS, drawItemSprite } from './assets.js';

// Curved Bezier control points connecting Worlds 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 smoothly!
const PATH_CONTROLS = [
  { cx: 340, cy: 280 }, // M1 -> M2
  { cx: 642, cy: 268 }, // M2 -> M3
  { cx: 942, cy: 280 }, // M3 -> M4
  { cx: 675, cy: 405 }, // M4 -> M5 (sweeping luminous sea-path across center!)
  { cx: 500, cy: 560 }, // M5 -> M6
  { cx: 805, cy: 558 }, // M6 -> M7
];

function quadPoint(a, c, b, t) {
  const mt = 1 - t;
  const cx = c.cx !== undefined ? c.cx : c.x;
  const cy = c.cy !== undefined ? c.cy : c.y;
  return {
    x: mt * mt * a.x + 2 * mt * t * cx + t * t * b.x,
    y: mt * mt * a.y + 2 * mt * t * cy + t * t * b.y,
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

function drawMiniStar(ctx, x, y, r, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffd93d' : '#4a3d66';
  ctx.strokeStyle = '#240e3d';
  ctx.lineWidth = 1.8;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPortalCrystal(ctx, x, y, r, color, collected) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.72, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.72, 0);
  ctx.closePath();
  ctx.fillStyle = collected ? color : 'rgba(65, 50, 95, 0.55)';
  ctx.strokeStyle = collected ? '#ffffff' : '#2c1447';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export class WorldMapController {
  constructor(state, sound) {
    this.state = state;
    this.sound = sound;
    this.selected = Math.min(WORLD_NODES.length - 1, Math.max(0, state.currentNode || 0));
    this.brunoX = WORLD_NODES[this.selected].x;
    this.brunoY = WORLD_NODES[this.selected].y;
    this.facing = 1;

    // Visible walking state along curved Mario Wii U paths (NEVER hides Bruno!)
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

  // Sync position; optionally animate walking visibly from clearedNode -> nextNode!
  syncToCurrentNode(walkFromNode = null) {
    const target = Math.min(WORLD_NODES.length - 1, Math.max(0, this.state.currentNode || 0));
    if (walkFromNode !== null && walkFromNode !== target && walkFromNode >= 0 && walkFromNode < WORLD_NODES.length) {
      this.selected = walkFromNode;
      this.brunoX = WORLD_NODES[walkFromNode].x;
      this.brunoY = WORLD_NODES[walkFromNode].y;
      this.travelQueue = [];
      this.travelFrom = null;
      this.travelTo = null;
      this.queueWalkTo(target);
      return;
    }
    this.selected = target;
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
    const anchor = this.travelTo !== null ? this.travelTo : this.selected;
    const target = Math.max(0, Math.min(WORLD_NODES.length - 1, anchor + delta));
    if (target === anchor) return;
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
    const start = this.travelTo !== null ? this.travelTo : this.selected;
    if (targetIndex === start && this.travelTo === null) return;

    this.travelQueue = [];
    const step = targetIndex > start ? 1 : -1;
    for (let i = start; i !== targetIndex; i += step) {
      this.travelQueue.push([i, i + step]);
    }
    // FIXED: explicitly check === null (so node 0 never triggers falsy bug!)
    if (this.travelTo === null && this.travelQueue.length > 0) {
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
      const fromNode = WORLD_NODES[this.travelFrom];
      const toNode = WORLD_NODES[this.travelTo];
      const segIdx = Math.min(this.travelFrom, this.travelTo);
      const ctrl = PATH_CONTROLS[segIdx];

      // Constant visual walking speed in pixels/sec (~290 px/s) so long sea-bridges feel natural!
      const approxLen = Math.max(180, Math.hypot(toNode.x - fromNode.x, toNode.y - fromNode.y) * 1.15);
      const speedT = 290 / approxLen;
      this.travelT = Math.min(1, this.travelT + dt * speedT);

      const prevX = this.brunoX;
      const pt =
        this.travelTo > this.travelFrom
          ? quadPoint(fromNode, ctrl, toNode, this.travelT)
          : quadPoint(toNode, ctrl, fromNode, 1 - this.travelT);
      this.brunoX = pt.x;
      this.brunoY = pt.y;
      if (Math.abs(this.brunoX - prevX) > 0.3) {
        this.facing = this.brunoX >= prevX ? 1 : -1;
      }

      // Rhythmic footsteps & visible dust clouds behind walking Bruno!
      this.stepTimer += dt;
      if (this.stepTimer > 0.13) {
        this.stepTimer = 0;
        this.sound.playMapStep();
        this.dust.push({
          x: this.brunoX,
          y: this.brunoY - 2,
          r: 6 + Math.random() * 4,
          life: 0.45,
          maxLife: 0.45,
        });
      }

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
      this.dust[i].y -= dt * 14;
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
      if (Math.hypot(x - n.x, y - n.y) <= 44) {
        this.hoveredNode = i;
      }
    }
  }

  handleClick(x, y) {
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        return { action: b.id };
      }
    }
    for (let i = 0; i < WORLD_NODES.length; i++) {
      const n = WORLD_NODES[i];
      if (Math.hypot(x - n.x, y - n.y) <= 46) {
        if (!isNodeUnlocked(this.state, i)) {
          this.sound.playBack();
          return null;
        }
        if (i === this.selected && !this.isWalking()) {
          return { action: 'play_level', levelIndex: i };
        }
        // Visibly walk Bruno along the map to the clicked world!
        this.queueWalkTo(i);
        return null;
      }
    }
    return null;
  }

  render(ctx, width, height, time) {
    ctx.save();

    // 1. AAA Painted 7-World CodeVerso Archipelago Map!
    if (ASSETS.worldMapCodeverso) {
      ctx.drawImage(ASSETS.worldMapCodeverso, 0, 0, width, height);
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#1fa4ff');
      bg.addColorStop(1, '#1269bf');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Curved Dotted Mario Wii U Overworld Roads connecting all 7 Worlds!
    for (let i = 0; i < WORLD_NODES.length - 1; i++) {
      const a = WORLD_NODES[i];
      const b = WORLD_NODES[i + 1];
      const ctrl = PATH_CONTROLS[i];
      const unlocked = isNodeUnlocked(this.state, i + 1);

      // Draw crisp stepping-stone dots along the Bezier curve (matching Roteiro's Mapa-Múndi!)
      const steps = i === 3 ? 26 : 12;
      for (let s = 1; s < steps; s++) {
        const pt = quadPoint(a, ctrl, b, s / steps);
        ctx.save();
        ctx.fillStyle = unlocked ? '#fff5cc' : 'rgba(205, 225, 240, 0.45)';
        ctx.strokeStyle = unlocked ? '#3d1c0c' : 'rgba(26, 48, 82, 0.55)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, unlocked ? 7.5 : 5.5, unlocked ? 5 : 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Subtle golden pulse wave along unlocked paths
        if (unlocked) {
          const glow = 0.5 + 0.5 * Math.sin(time * 5 - s * 0.45);
          ctx.fillStyle = `rgba(255, 220, 64, ${glow * 0.55})`;
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, 4.2, 2.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 3. Stage Medallions for all 7 Worlds
    for (let i = 0; i < WORLD_NODES.length; i++) {
      const node = WORLD_NODES[i];
      const stats = this.state.levelStats[i];
      const unlocked = isNodeUnlocked(this.state, i);
      const isSelected = i === (this.travelTo !== null ? this.travelTo : this.selected);
      const isHover = i === this.hoveredNode;

      ctx.save();
      ctx.translate(node.x, node.y);

      // Pulsing golden target halo
      if (isSelected) {
        const pulse = 1 + Math.sin(time * 6) * 0.1;
        ctx.strokeStyle = '#ffe54d';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.ellipse(0, 2, 34 * pulse, 21 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 7, 27, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Medallion color (themed by world when unlocked!)
      const grad = ctx.createRadialGradient(-5, -4, 3, 0, 0, 28);
      if (!unlocked) {
        grad.addColorStop(0, '#9fa8ba');
        grad.addColorStop(1, '#555d70');
      } else if (stats.cleared) {
        grad.addColorStop(0, '#78ddff');
        grad.addColorStop(1, '#1a7de6');
      } else {
        grad.addColorStop(0, '#fff078');
        grad.addColorStop(1, node.fragmentColor);
      }

      ctx.fillStyle = grad;
      ctx.strokeStyle = isHover && unlocked ? '#ffffff' : '#2a1245';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 25, 14.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // World number (1..7) or lock
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#260e42';
      ctx.lineWidth = 3.5;
      ctx.font = '900 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = unlocked ? String(i + 1) : '🔒';
      ctx.strokeText(label, 0, 1);
      ctx.fillText(label, 0, 1);

      // Tiny victory flag when cleared
      if (stats.cleared) {
        ctx.strokeStyle = '#ffd942';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(20, -4);
        ctx.lineTo(20, -30);
        ctx.stroke();
        ctx.fillStyle = node.fragmentColor;
        ctx.beginPath();
        ctx.moveTo(20, -30);
        ctx.lineTo(38, -23);
        ctx.lineTo(20, -16);
        ctx.closePath();
        ctx.fill();
      }

      // 3-star indicator under unlocked world
      if (unlocked) {
        for (let s = 0; s < 3; s++) {
          drawMiniStar(ctx, (s - 1) * 16, 25, 6.8, s < (stats.stars || 0));
        }
      }

      ctx.restore();
    }

    // 4. Visible Dust Trail behind Walking Bruno!
    for (const d of this.dust) {
      ctx.save();
      ctx.globalAlpha = d.life / d.maxLife;
      ctx.fillStyle = '#fff9df';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. ALWAYS-VISIBLE HD BRUNO WALKING / WAVING ON THE MAP!
    // Subtle glow halo underneath Bruno while walking so he stands out clearly over sea & islands
    if (this.isWalking()) {
      ctx.save();
      const g = ctx.createRadialGradient(this.brunoX, this.brunoY - 12, 4, this.brunoX, this.brunoY - 12, 42);
      g.addColorStop(0, 'rgba(255, 240, 120, 0.55)');
      g.addColorStop(1, 'rgba(255, 240, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(this.brunoX, this.brunoY - 12, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawBruno(ctx, this.brunoX, this.brunoY - 3, {
      facing: this.facing,
      anim: this.isWalking() ? 'run' : this.unlockCelebrateTimer > 0 ? 'victory' : 'idle',
      time,
      scale: 0.78,
    });

    ctx.restore();

    // 6. Top CodeVerso Header + 7 Portal Fragments + Bottom Stage Info Card
    this.buttons = [];
    this._renderHudAndStageCard(ctx, width, height, time);
  }

  _renderHudAndStageCard(ctx, width, height, time) {
    const activeIdx = this.travelTo !== null ? this.travelTo : this.selected;
    const node = WORLD_NODES[activeIdx];
    const stats = this.state.levelStats[activeIdx];
    const totalStars = getTotalStars(this.state);
    const fragments = getCollectedFragments(this.state);

    // Top-left Title Pill
    ctx.save();
    roundedRect(ctx, 20, 14, 382, 56, 28);
    const pillGrad = ctx.createLinearGradient(0, 14, 0, 70);
    pillGrad.addColorStop(0, '#6e3bc4');
    pillGrad.addColorStop(1, '#391973');
    ctx.fillStyle = pillGrad;
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78ebff';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MAPA-MÚNDI • 7 MUNDOS', 40, 33);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 21px "Trebuchet MS", sans-serif';
    ctx.fillText('Bruno no CodeVerso', 40, 56);
    ctx.restore();

    // Top-center 7 Portal Fragments Tracker!
    ctx.save();
    roundedRect(ctx, width / 2 - 195, 14, 390, 56, 28);
    ctx.fillStyle = 'rgba(32, 14, 66, 0.88)';
    ctx.strokeStyle = '#78ebff';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe994';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`FRAGMENTOS DO PORTAL: ${fragments} / 7`, width / 2, 29);
    for (let i = 0; i < 7; i++) {
      const col = WORLD_NODES[i].fragmentColor;
      const has = this.state.levelStats[i].fragmentCollected || this.state.levelStats[i].cleared;
      drawPortalCrystal(ctx, width / 2 - 114 + i * 38, 50, 11, col, has);
    }
    ctx.restore();

    // Top-right Stats Pill (Lives, Stars, Coins)
    ctx.save();
    roundedRect(ctx, width - 366, 14, 346, 56, 28);
    ctx.fillStyle = 'rgba(32, 14, 66, 0.88)';
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    drawBrunoPortrait(ctx, width - 334, 42, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`×${this.state.lives}`, width - 310, 43);

    drawMiniStar(ctx, width - 232, 42, 12, true);
    ctx.fillText(`${totalStars}/21`, width - 212, 43);

    if (!drawItemSprite(ctx, 'coin', width - 118, 42, 26)) {
      ctx.fillStyle = '#ffd93d';
      ctx.beginPath();
      ctx.arc(width - 118, 42, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`×${String(this.state.totalCoins).padStart(3, '0')}`, width - 100, 43);
    ctx.restore();

    // Bottom Wii U-Style Selected World Card
    const cardW = 1090;
    const cardH = 108;
    const cardX = (width - cardW) / 2;
    const cardY = height - cardH - 14;

    ctx.save();
    roundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    const cardGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
    cardGrad.addColorStop(0, 'rgba(56, 26, 110, 0.94)');
    cardGrad.addColorStop(1, 'rgba(26, 12, 58, 0.96)');
    ctx.fillStyle = cardGrad;
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3.5;
    ctx.fill();
    ctx.stroke();

    // World Badge
    roundedRect(ctx, cardX + 18, cardY + 18, 84, 72, 16);
    ctx.fillStyle = node.fragmentColor;
    ctx.strokeStyle = '#240e3d';
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#240e3d';
    ctx.font = '900 28px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.code, cardX + 60, cardY + 55);

    // World Name, Subtitle & Boss Info
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 25px "Trebuchet MS", sans-serif';
    ctx.fillText(`Mundo ${activeIdx + 1} — ${node.name}`, cardX + 118, cardY + 34);
    ctx.fillStyle = '#d3c4ff';
    ctx.font = '700 14px "Trebuchet MS", sans-serif';
    ctx.fillText(`${node.subtitle}   •   Chefe: ${node.bossName}`, cardX + 118, cardY + 60);

    const bestTimeStr = stats.bestTime != null ? `${stats.bestTime.toFixed(1)}s` : '--';
    ctx.fillStyle = '#ffe27a';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    const walkingHint = this.isWalking()
      ? 'Bruno está caminhando até o destino...'
      : `Recorde: ${stats.bestCoins || 0} moedas  •  Tempo: ${bestTimeStr}  •  ← → ou Clique em outra ilha para caminhar`;
    ctx.fillText(walkingHint, cardX + 118, cardY + 86);

    // 3 stars
    for (let s = 0; s < 3; s++) {
      drawMiniStar(ctx, cardX + 632 + s * 32, cardY + 54, 13, s < (stats.stars || 0));
    }

    // Action Buttons
    const playBtn = { id: 'play_level', x: cardX + 730, y: cardY + 20, w: 198, h: 68 };
    const testBtn = { id: 'toggle_unlock_all', x: cardX + 942, y: cardY + 12, w: 130, h: 38 };
    const menuBtn = { id: 'back_menu', x: cardX + 942, y: cardY + 58, w: 130, h: 38 };
    this.buttons.push(playBtn, testBtn, menuBtn);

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
    ctx.fillText(this.isWalking() ? '🏃 INDO...' : '▶  JOGAR', 0, 1);
    ctx.restore();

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
    ctx.fillText(this.state.testUnlockAll ? '🔓 7 MUNDOS: ON' : '🔓 MODO TESTE', testBtn.x + testBtn.w / 2, testBtn.y + testBtn.h / 2);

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
