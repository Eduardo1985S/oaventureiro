// Two-Tier New Super Mario Bros. Wii Map Controller ("Bruno no CodeVerso" — v0.5.0)
// - Tier 1 ('overworld'): 7-World CodeVerso Archipelago (visible HD Bruno walking between islands)
// - Tier 2 ('world'): Per-World Navigable Sub-Map with 6 distinct stages (X-1, X-2, X-T Tower, X-4, X-5, X-C Boss Castle)

import { drawBruno, drawBrunoPortrait } from './brunoRenderer.js';
import {
  WORLD_NODES,
  STAGES_PER_WORLD,
  isWorldUnlocked,
  isStageUnlocked,
  getStageStats,
  getWorldProgress,
  getTotalCrystals,
  getCollectedFragments,
} from './state.js';
import { ASSETS, drawItemSprite } from './assets.js';
import { drawParallaxBackdrop } from './scenery.js';

// Curved Bezier controls on the 7-World Overworld Archipelago
const OVERWORLD_CONTROLS = [
  { cx: 340, cy: 280 }, // M1 -> M2
  { cx: 642, cy: 268 }, // M2 -> M3
  { cx: 942, cy: 280 }, // M3 -> M4
  { cx: 675, cy: 405 }, // M4 -> M5
  { cx: 500, cy: 560 }, // M5 -> M6
  { cx: 805, cy: 558 }, // M6 -> M7
];

// Curved Bezier controls on each World's 6-Stage Sub-Map (X-1 -> X-2 -> X-T -> X-4 -> X-5 -> X-C)
const SUBMAP_CONTROLS = [
  { cx: 255, cy: 335 }, // 1 -> 2
  { cx: 455, cy: 335 }, // 2 -> T
  { cx: 648, cy: 335 }, // T -> 4
  { cx: 842, cy: 335 }, // 4 -> 5
  { cx: 1030, cy: 385 }, // 5 -> C
];

const GIMMICK_LABEL = {
  intro: 'Exploração clássica, caixas de estrela e introdução do mundo',
  vertical: 'Escalada vertical com Wall Jump, passagens altas e plataformas',
  tower: 'Fortaleza intermediária com plataforma móvel e Mini-Chefe!',
  bridges: 'Pontes suspensas, cogumelos-mola e saltos longos com Planador',
  gauntlet: 'Blocos bugados que caem, inimigos aéreos e rota secreta',
  boss: 'Castelo Final do Mundo — derrote o Chefe pelo Fragmento do Portal!',
};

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

function drawCrystal(ctx, x, y, r, color, collected) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.72, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.72, 0);
  ctx.closePath();
  ctx.fillStyle = collected ? color : 'rgba(65, 50, 95, 0.55)';
  ctx.strokeStyle = collected ? '#ffffff' : '#260e42';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMiniCastleIcon(ctx, x, y, isCastle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = isCastle ? '#634f82' : '#7b6c94';
  ctx.strokeStyle = '#240e3d';
  ctx.lineWidth = 2.6;
  if (isCastle) {
    // Castle towers + red roof
    ctx.fillRect(-20, -34, 40, 26);
    ctx.strokeRect(-20, -34, 40, 26);
    ctx.fillRect(-10, -48, 20, 40);
    ctx.strokeRect(-10, -48, 20, 40);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-14, -48);
    ctx.lineTo(0, -64);
    ctx.lineTo(14, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Mid-world Fortress Tower
    ctx.fillRect(-13, -44, 26, 36);
    ctx.strokeRect(-13, -44, 26, 36);
    ctx.fillStyle = color;
    ctx.fillRect(-16, -48, 32, 8);
    ctx.strokeRect(-16, -48, 32, 8);
  }
  ctx.restore();
}

export class WorldMapController {
  constructor(state, sound) {
    this.state = state;
    this.sound = sound;
    this.mode = 'overworld'; // 'overworld' | 'world'
    this.worldIndex = Math.min(WORLD_NODES.length - 1, Math.max(0, state.currentWorld || 0));
    this.selected = this.worldIndex;

    const pt = this._nodePos(this.selected);
    this.brunoX = pt.x;
    this.brunoY = pt.y;
    this.facing = 1;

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

  _nodesCount() {
    return this.mode === 'overworld' ? WORLD_NODES.length : STAGES_PER_WORLD;
  }

  _nodePos(idx) {
    if (this.mode === 'overworld') {
      const n = WORLD_NODES[idx] || WORLD_NODES[0];
      return { x: n.x, y: n.y };
    }
    const st = WORLD_NODES[this.worldIndex].stages[idx] || WORLD_NODES[this.worldIndex].stages[0];
    return { x: st.mapX, y: st.mapY };
  }

  _controlFor(segIdx) {
    return this.mode === 'overworld' ? OVERWORLD_CONTROLS[segIdx] : SUBMAP_CONTROLS[segIdx];
  }

  _isUnlocked(idx) {
    return this.mode === 'overworld'
      ? isWorldUnlocked(this.state, idx)
      : isStageUnlocked(this.state, this.worldIndex, idx);
  }

  openOverworld(walkFromWorld = null) {
    this.mode = 'overworld';
    const target = Math.min(WORLD_NODES.length - 1, Math.max(0, this.state.currentWorld || 0));
    this._placeOrWalk(target, walkFromWorld);
  }

  openWorldSubMap(worldIdx, walkFromStage = null) {
    this.mode = 'world';
    this.worldIndex = Math.min(WORLD_NODES.length - 1, Math.max(0, worldIdx));
    this.state.currentWorld = this.worldIndex;
    const target = Math.min(
      STAGES_PER_WORLD - 1,
      Math.max(0, this.state.currentStageByWorld[this.worldIndex] || 0)
    );
    this._placeOrWalk(target, walkFromStage);
  }

  _placeOrWalk(target, walkFrom) {
    this.travelQueue = [];
    this.travelFrom = null;
    this.travelTo = null;
    if (walkFrom !== null && walkFrom !== target && walkFrom >= 0 && walkFrom < this._nodesCount()) {
      this.selected = walkFrom;
      const p = this._nodePos(walkFrom);
      this.brunoX = p.x;
      this.brunoY = p.y;
      this.queueWalkTo(target);
      return;
    }
    this.selected = target;
    const p = this._nodePos(target);
    this.brunoX = p.x;
    this.brunoY = p.y;
  }

  celebrateUnlock() {
    this.unlockCelebrateTimer = 2.0;
    this.sound.playUnlock();
  }

  moveSelection(delta) {
    const anchor = this.travelTo !== null ? this.travelTo : this.selected;
    const target = Math.max(0, Math.min(this._nodesCount() - 1, anchor + delta));
    if (target === anchor) return;
    if (!this._isUnlocked(target)) {
      this.sound.playBack();
      return;
    }
    this.queueWalkTo(target);
  }

  queueWalkTo(targetIndex) {
    if (!this._isUnlocked(targetIndex)) {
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
    const a = this._nodePos(fromIdx);
    const b = this._nodePos(toIdx);
    this.facing = b.x >= a.x ? 1 : -1;
  }

  isWalking() {
    return this.travelTo !== null;
  }

  update(dt) {
    if (this.unlockCelebrateTimer > 0) {
      this.unlockCelebrateTimer = Math.max(0, this.unlockCelebrateTimer - dt);
    }

    if (this.travelTo !== null) {
      const fromPos = this._nodePos(this.travelFrom);
      const toPos = this._nodePos(this.travelTo);
      const segIdx = Math.min(this.travelFrom, this.travelTo);
      const ctrl = this._controlFor(segIdx);

      const approxLen = Math.max(160, Math.hypot(toPos.x - fromPos.x, toPos.y - fromPos.y) * 1.12);
      const speedT = 290 / approxLen;
      this.travelT = Math.min(1, this.travelT + dt * speedT);

      const prevX = this.brunoX;
      const pt =
        this.travelTo > this.travelFrom
          ? quadPoint(fromPos, ctrl, toPos, this.travelT)
          : quadPoint(toPos, ctrl, fromPos, 1 - this.travelT);
      this.brunoX = pt.x;
      this.brunoY = pt.y;
      if (Math.abs(this.brunoX - prevX) > 0.3) {
        this.facing = this.brunoX >= prevX ? 1 : -1;
      }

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
        if (this.mode === 'overworld') {
          this.worldIndex = this.selected;
          this.state.currentWorld = this.selected;
        } else {
          this.state.currentStageByWorld[this.worldIndex] = this.selected;
        }
        this.brunoX = toPos.x;
        this.brunoY = toPos.y;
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
    const count = this._nodesCount();
    for (let i = 0; i < count; i++) {
      const p = this._nodePos(i);
      if (Math.hypot(x - p.x, y - p.y) <= 44) {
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
    const count = this._nodesCount();
    for (let i = 0; i < count; i++) {
      const p = this._nodePos(i);
      if (Math.hypot(x - p.x, y - p.y) <= 46) {
        if (!this._isUnlocked(i)) {
          this.sound.playBack();
          return null;
        }
        if (i === this.selected && !this.isWalking()) {
          if (this.mode === 'overworld') {
            return { action: 'enter_world', worldIndex: i };
          }
          return { action: 'play_stage', worldIndex: this.worldIndex, stageIndex: i };
        }
        this.queueWalkTo(i);
        return null;
      }
    }
    return null;
  }

  render(ctx, width, height, time) {
    this.buttons = [];
    if (this.mode === 'overworld') {
      this._renderOverworld(ctx, width, height, time);
    } else {
      this._renderWorldSubMap(ctx, width, height, time);
    }
  }

  // =========================================================================
  // TIER 1: 7-WORLD CODEVERSO OVERWORLD ARCHIPELAGO
  // =========================================================================
  _renderOverworld(ctx, width, height, time) {
    ctx.save();
    if (ASSETS.worldMapCodeverso) {
      ctx.drawImage(ASSETS.worldMapCodeverso, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#1d9bf0';
      ctx.fillRect(0, 0, width, height);
    }

    // Dotted paths between the 7 Worlds
    for (let i = 0; i < WORLD_NODES.length - 1; i++) {
      const a = WORLD_NODES[i];
      const b = WORLD_NODES[i + 1];
      const ctrl = OVERWORLD_CONTROLS[i];
      const unlocked = isWorldUnlocked(this.state, i + 1);
      const steps = i === 3 ? 26 : 12;
      this._drawDottedCurve(ctx, a, ctrl, b, steps, unlocked, time);
    }

    // 7 World Medallions
    for (let i = 0; i < WORLD_NODES.length; i++) {
      const node = WORLD_NODES[i];
      const prog = getWorldProgress(this.state, i);
      const unlocked = isWorldUnlocked(this.state, i);
      const isSelected = i === (this.travelTo !== null ? this.travelTo : this.selected);
      const isHover = i === this.hoveredNode;

      this._drawNodeMedallion(ctx, node.x, node.y, {
        label: unlocked ? String(i + 1) : '🔒',
        color: node.fragmentColor,
        unlocked,
        cleared: prog.cleared === prog.total,
        isSelected,
        isHover,
        time,
      });

      // Stage progress pill under unlocked world (e.g. "2/6")
      if (unlocked) {
        ctx.save();
        roundedRect(ctx, node.x - 24, node.y + 17, 48, 18, 9);
        ctx.fillStyle = 'rgba(28, 12, 54, 0.85)';
        ctx.strokeStyle = prog.cleared === prog.total ? '#ffd942' : 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.6;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = prog.cleared === prog.total ? '#ffd942' : '#ffffff';
        ctx.font = '800 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${prog.cleared}/6`, node.x, node.y + 26.5);
        ctx.restore();
      }
    }

    this._renderDustAndBruno(ctx, time, 0.78);
    ctx.restore();

    this._renderTopBar(ctx, width, 'MAPA-MÚNDI • 7 MUNDOS (42 FASES)', 'Bruno no CodeVerso');

    // Bottom Overworld Selected World Card
    const activeIdx = this.travelTo !== null ? this.travelTo : this.selected;
    const node = WORLD_NODES[activeIdx];
    const prog = getWorldProgress(this.state, activeIdx);

    this._renderBottomCard(ctx, width, height, time, {
      badge: node.code,
      badgeColor: node.fragmentColor,
      title: `Mundo ${activeIdx + 1} — ${node.name}`,
      subtitle: `${node.subtitle}   •   Chefe: ${node.bossName}`,
      meta: this.isWalking()
        ? 'Bruno está caminhando até o mundo selecionado...'
        : `Fases concluídas: ${prog.cleared}/${prog.total}   •   Cristais: ${prog.crystals}/${prog.maxCrystals}   •   ← → ou Clique para caminhar`,
      primaryId: 'enter_world',
      primaryLabel: this.isWalking() ? '🏃 INDO...' : '▶  ENTRAR',
      backId: 'back_menu',
      backLabel: '🏠 MENU',
    });
  }

  // =========================================================================
  // TIER 2: PER-WORLD 6-STAGE SUB-MAP (NEW SUPER MARIO BROS. WII STYLE!)
  // =========================================================================
  _renderWorldSubMap(ctx, width, height, time) {
    const world = WORLD_NODES[this.worldIndex];
    ctx.save();

    // Lush themed scenic backdrop + warm semi-translucent plateau board
    drawParallaxBackdrop(ctx, width, height, time * 18, time, world.theme);

    // Stylized Mario Wii World Board Ribbon across center
    ctx.save();
    roundedRect(ctx, 76, 130, width - 152, 415, 42);
    const boardGrad = ctx.createLinearGradient(0, 130, 0, 545);
    boardGrad.addColorStop(0, 'rgba(26, 14, 52, 0.42)');
    boardGrad.addColorStop(1, 'rgba(18, 10, 42, 0.62)');
    ctx.fillStyle = boardGrad;
    ctx.strokeStyle = world.fragmentColor;
    ctx.lineWidth = 4;
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Dotted Mario Wii paths connecting the 6 stages (X-1 -> X-2 -> X-T -> X-4 -> X-5 -> X-C)
    for (let i = 0; i < STAGES_PER_WORLD - 1; i++) {
      const a = { x: world.stages[i].mapX, y: world.stages[i].mapY };
      const b = { x: world.stages[i + 1].mapX, y: world.stages[i + 1].mapY };
      const ctrl = SUBMAP_CONTROLS[i];
      const unlocked = isStageUnlocked(this.state, this.worldIndex, i + 1);
      this._drawDottedCurve(ctx, a, ctrl, b, 11, unlocked, time);
    }

    // 6 Stage Nodes
    for (let i = 0; i < STAGES_PER_WORLD; i++) {
      const st = world.stages[i];
      const stats = getStageStats(this.state, this.worldIndex, i);
      const unlocked = isStageUnlocked(this.state, this.worldIndex, i);
      const isSelected = i === (this.travelTo !== null ? this.travelTo : this.selected);
      const isHover = i === this.hoveredNode;

      // Miniature Tower or Boss Castle landmark above T & C nodes!
      if (st.kind === 'tower' || st.kind === 'castle') {
        drawMiniCastleIcon(ctx, st.mapX, st.mapY - 10, st.kind === 'castle', world.fragmentColor);
      }

      this._drawNodeMedallion(ctx, st.mapX, st.mapY, {
        label: unlocked ? st.code : '🔒',
        color: st.kind === 'castle' ? '#ff4757' : st.kind === 'tower' ? '#ff9f2e' : world.fragmentColor,
        unlocked,
        cleared: stats.cleared,
        isSelected,
        isHover,
        time,
      });

      // Stage name pill & 3 Data Crystals underneath!
      if (unlocked) {
        for (let c = 0; c < 3; c++) {
          drawCrystal(ctx, st.mapX + (c - 1) * 18, st.mapY + 28, 7.5, '#d45bff', Boolean(stats.crystals && stats.crystals[c]));
        }
        ctx.save();
        ctx.font = '800 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#1b0b33';
        ctx.lineWidth = 3.5;
        ctx.strokeText(st.name, st.mapX, st.mapY + 48);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(st.name, st.mapX, st.mapY + 48);
        ctx.restore();
      }
    }

    this._renderDustAndBruno(ctx, time, 0.85);
    ctx.restore();

    this._renderTopBar(ctx, width, `MUNDO ${this.worldIndex + 1} • 6 FASES`, world.name);

    const activeIdx = this.travelTo !== null ? this.travelTo : this.selected;
    const st = world.stages[activeIdx];
    const stats = getStageStats(this.state, this.worldIndex, activeIdx);
    const crystalsGot = (stats.crystals || []).filter(Boolean).length;
    const bestTimeStr = stats.bestTime != null ? `${stats.bestTime.toFixed(1)}s` : '--';

    this._renderBottomCard(ctx, width, height, time, {
      badge: st.code,
      badgeColor: st.kind === 'castle' ? '#ff5266' : st.kind === 'tower' ? '#ff9f2e' : world.fragmentColor,
      title: `${st.code} — ${st.name}`,
      subtitle: st.bossName ? `${GIMMICK_LABEL[st.gimmick]} (${st.bossName})` : GIMMICK_LABEL[st.gimmick],
      meta: this.isWalking()
        ? 'Bruno está caminhando até a fase selecionada...'
        : `Cristais de Dados: ${crystalsGot}/3   •   Recorde: ${stats.bestCoins || 0} moedas   •   Melhor tempo: ${bestTimeStr}`,
      primaryId: 'play_stage',
      primaryLabel: this.isWalking() ? '🏃 INDO...' : '▶  JOGAR FASE',
      backId: 'back_overworld',
      backLabel: '🗺 MUNDOS',
    });
  }

  _drawDottedCurve(ctx, a, ctrl, b, steps, unlocked, time) {
    for (let s = 1; s < steps; s++) {
      const pt = quadPoint(a, ctrl, b, s / steps);
      ctx.save();
      ctx.fillStyle = unlocked ? '#fff6cc' : 'rgba(205, 225, 240, 0.42)';
      ctx.strokeStyle = unlocked ? '#3a1a0a' : 'rgba(26, 48, 82, 0.55)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, unlocked ? 7.5 : 5.5, unlocked ? 5 : 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (unlocked) {
        const glow = 0.5 + 0.5 * Math.sin(time * 5 - s * 0.45);
        ctx.fillStyle = `rgba(255, 220, 64, ${glow * 0.6})`;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, 4.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawNodeMedallion(ctx, x, y, { label, color, unlocked, cleared, isSelected, isHover, time }) {
    ctx.save();
    ctx.translate(x, y);

    if (isSelected) {
      const pulse = 1 + Math.sin(time * 6) * 0.1;
      ctx.strokeStyle = '#ffe54d';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, 2, 35 * pulse, 21 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 7, 28, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createRadialGradient(-5, -4, 3, 0, 0, 28);
    if (!unlocked) {
      grad.addColorStop(0, '#9fa8ba');
      grad.addColorStop(1, '#555d70');
    } else if (cleared) {
      grad.addColorStop(0, '#78ddff');
      grad.addColorStop(1, '#1a7de6');
    } else {
      grad.addColorStop(0, '#fff078');
      grad.addColorStop(1, color);
    }

    ctx.fillStyle = grad;
    ctx.strokeStyle = isHover && unlocked ? '#ffffff' : '#2a1245';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#260e42';
    ctx.lineWidth = 3.5;
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(label, 0, 1);
    ctx.fillText(label, 0, 1);

    if (cleared) {
      ctx.strokeStyle = '#ffd942';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(21, -4);
      ctx.lineTo(21, -30);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(21, -30);
      ctx.lineTo(39, -23);
      ctx.lineTo(21, -16);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  _renderDustAndBruno(ctx, time, scale) {
    for (const d of this.dust) {
      ctx.save();
      ctx.globalAlpha = d.life / d.maxLife;
      ctx.fillStyle = '#fff9df';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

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
      scale,
    });
  }

  _renderTopBar(ctx, width, kicker, title) {
    const fragments = getCollectedFragments(this.state);
    const totalCrystals = getTotalCrystals(this.state);

    // Top-left Title Pill
    ctx.save();
    roundedRect(ctx, 20, 14, 386, 56, 28);
    const pillGrad = ctx.createLinearGradient(0, 14, 0, 70);
    pillGrad.addColorStop(0, '#6e3bc4');
    pillGrad.addColorStop(1, '#391973');
    ctx.fillStyle = pillGrad;
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78ebff';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(kicker, 40, 33);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px "Trebuchet MS", sans-serif';
    ctx.fillText(title, 40, 56);
    ctx.restore();

    // Top-center 7 Portal Fragments Tracker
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
      drawCrystal(ctx, width / 2 - 114 + i * 38, 50, 11, WORLD_NODES[i].fragmentColor, Boolean(this.state.fragments[i]));
    }
    ctx.restore();

    // Top-right Stats Pill (Lives, Cristais de Dados, Coins)
    ctx.save();
    roundedRect(ctx, width - 376, 14, 356, 56, 28);
    ctx.fillStyle = 'rgba(32, 14, 66, 0.88)';
    ctx.strokeStyle = '#ffd942';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    drawBrunoPortrait(ctx, width - 344, 42, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`×${this.state.lives}`, width - 320, 43);

    if (!drawItemSprite(ctx, 'gem', width - 246, 42, 24)) {
      drawCrystal(ctx, width - 246, 42, 11, '#d45bff', true);
    }
    ctx.fillText(`${totalCrystals}`, width - 228, 43);

    if (!drawItemSprite(ctx, 'coin', width - 122, 42, 26)) {
      ctx.fillStyle = '#ffd93d';
      ctx.beginPath();
      ctx.arc(width - 122, 42, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`×${String(this.state.totalCoins).padStart(3, '0')}`, width - 104, 43);
    ctx.restore();
  }

  _renderBottomCard(ctx, width, height, time, cfg) {
    const cardW = 1120;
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

    // Badge
    roundedRect(ctx, cardX + 18, cardY + 18, 86, 72, 16);
    ctx.fillStyle = cfg.badgeColor;
    ctx.strokeStyle = '#240e3d';
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#240e3d';
    ctx.lineWidth = 4;
    ctx.font = '900 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(cfg.badge, cardX + 61, cardY + 55);
    ctx.fillText(cfg.badge, cardX + 61, cardY + 55);

    // Text
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.fillText(cfg.title, cardX + 120, cardY + 33);
    ctx.fillStyle = '#d3c4ff';
    ctx.font = '700 14px "Trebuchet MS", sans-serif';
    ctx.fillText(cfg.subtitle, cardX + 120, cardY + 59);
    ctx.fillStyle = '#ffe27a';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillText(cfg.meta, cardX + 120, cardY + 85);

    // Buttons
    const primaryBtn = { id: cfg.primaryId, x: cardX + 748, y: cardY + 20, w: 210, h: 68 };
    const testBtn = { id: 'toggle_unlock_all', x: cardX + 972, y: cardY + 12, w: 130, h: 38 };
    const backBtn = { id: cfg.backId, x: cardX + 972, y: cardY + 58, w: 130, h: 38 };
    this.buttons.push(primaryBtn, testBtn, backBtn);

    const pHover = this.hoveredBtn === cfg.primaryId;
    const pulse = 1 + Math.sin(time * 5) * 0.015;
    ctx.save();
    ctx.translate(primaryBtn.x + primaryBtn.w / 2, primaryBtn.y + primaryBtn.h / 2);
    ctx.scale(pHover ? 1.04 : pulse, pHover ? 1.04 : pulse);
    roundedRect(ctx, -primaryBtn.w / 2, -primaryBtn.h / 2, primaryBtn.w, primaryBtn.h, 34);
    const pGrad = ctx.createLinearGradient(0, -primaryBtn.h / 2, 0, primaryBtn.h / 2);
    pGrad.addColorStop(0, '#fff06a');
    pGrad.addColorStop(0.55, '#ffbe1a');
    pGrad.addColorStop(1, '#e87e04');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = '#331404';
    ctx.lineWidth = 4;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#331404';
    ctx.font = '900 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.primaryLabel, 0, 1);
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
    ctx.fillText(this.state.testUnlockAll ? '🔓 42 FASES: ON' : '🔓 MODO TESTE', testBtn.x + testBtn.w / 2, testBtn.y + testBtn.h / 2);

    const backHover = this.hoveredBtn === cfg.backId;
    roundedRect(ctx, backBtn.x, backBtn.y, backBtn.w, backBtn.h, 19);
    ctx.fillStyle = backHover ? '#8252d9' : '#5b33a8';
    ctx.strokeStyle = '#240f47';
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px "Trebuchet MS", sans-serif';
    ctx.fillText(cfg.backLabel, backBtn.x + backBtn.w / 2, backBtn.y + backBtn.h / 2);

    ctx.restore();
  }
}
