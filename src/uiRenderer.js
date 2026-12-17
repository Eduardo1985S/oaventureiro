import { drawBruno, drawBrunoPortrait } from './brunoRenderer.js';
import { drawParallaxBackdrop, drawFlower } from './scenery.js';
import { ACHIEVEMENTS, STORY_SYNOPSIS } from './state.js';
import { getRockPattern, drawLushGrassCap, drawLeafyBush } from './textures.js';
import { drawItemSprite } from './assets.js';

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawStarShape(ctx, x, y, outerR, innerR, fill, stroke = '#381706', lw = 3) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 18;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-18, 2, -20, -14, -8, -14);
  ctx.bezierCurveTo(-2, -14, 0, -8, 0, -6);
  ctx.bezierCurveTo(0, -8, 2, -14, 8, -14);
  ctx.bezierCurveTo(20, -14, 18, 2, 0, 14);
  ctx.closePath();
  if (filled) {
    const g = ctx.createLinearGradient(0, -14, 0, 14);
    g.addColorStop(0, '#ff6478');
    g.addColorStop(1, '#cf1930');
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = 'rgba(42, 20, 58, 0.55)';
  }
  ctx.strokeStyle = '#2d1230';
  ctx.lineWidth = 2.8;
  ctx.fill();
  ctx.stroke();
  if (filled) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(-7, -7, 3.8, 2.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGlossyButton(ctx, rect, label, style = 'purple', focused = false, hovered = false) {
  const { x, y, w, h } = rect;
  ctx.save();

  const scale = hovered ? 1.035 : focused ? 1.02 : 1.0;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(scale, scale);

  // Focus ring (WCAG + gamepad/keyboard clarity)
  if (focused) {
    roundedRect(ctx, -w / 2 - 5, -h / 2 - 5, w + 10, h + 10, h / 2 + 5);
    ctx.strokeStyle = '#fff176';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Drop shadow
  roundedRect(ctx, -w / 2, -h / 2 + 5, w, h, h / 2);
  ctx.fillStyle = 'rgba(22, 10, 44, 0.55)';
  ctx.fill();

  // Main glossy pill
  roundedRect(ctx, -w / 2, -h / 2, w, h, h / 2);
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  if (style === 'gold') {
    grad.addColorStop(0, '#fff26e');
    grad.addColorStop(0.52, '#ffc31f');
    grad.addColorStop(1, '#e88205');
  } else if (style === 'green') {
    grad.addColorStop(0, '#8ff052');
    grad.addColorStop(0.52, '#43c430');
    grad.addColorStop(1, '#1e8a24');
  } else {
    grad.addColorStop(0, '#8d65e8');
    grad.addColorStop(0.55, '#5d34b8');
    grad.addColorStop(1, '#3d1c85');
  }
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#2a1245';
  ctx.lineWidth = 3.8;
  ctx.fill();
  ctx.stroke();

  // Top gloss reflection
  roundedRect(ctx, -w / 2 + 12, -h / 2 + 5, w - 24, h * 0.36, h * 0.25);
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.fill();

  // Label
  ctx.font = style === 'gold' ? '900 28px "Trebuchet MS", sans-serif' : '900 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (style === 'gold') {
    ctx.fillStyle = '#381704';
    ctx.fillText(label, 0, 2);
  } else {
    ctx.strokeStyle = '#240f3d';
    ctx.lineWidth = 4;
    ctx.strokeText(label, 0, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, 0, 1);
  }

  ctx.restore();
}

export function drawLogo(ctx, cx, cy, time) {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(time * 2.6) * 4);

  // Gleam accent rays around logo (matching Image 2!)
  ctx.strokeStyle = '#ffe44d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const rays = [
    [-215, -36, -242, -52],
    [-222, -4, -252, -4],
    [215, -36, 242, -52],
    [222, -4, 252, -4],
  ];
  for (const [x1, y1, x2, y2] of rays) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Main "BRUNO" bold cartoon lettering
  ctx.font = '900 104px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Extruded purple-brown 3D drop shadow
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2d1245';
  ctx.lineWidth = 18;
  ctx.strokeText('BRUNO', 0, 8);

  ctx.strokeStyle = '#3d1908';
  ctx.lineWidth = 14;
  ctx.strokeText('BRUNO', 0, 0);

  const textGrad = ctx.createLinearGradient(0, -48, 0, 44);
  textGrad.addColorStop(0, '#fff785');
  textGrad.addColorStop(0.5, '#ffbe1f');
  textGrad.addColorStop(1, '#f26a0c');
  ctx.fillStyle = textGrad;
  ctx.fillText('BRUNO', 0, 0);

  // Ribbon banner underneath: "NO CODEVERSO" (matching Roteiro!)
  roundedRect(ctx, -210, 46, 420, 48, 24);
  const ribGrad = ctx.createLinearGradient(0, 46, 0, 94);
  ribGrad.addColorStop(0, '#4be6ff');
  ribGrad.addColorStop(1, '#1a8cff');
  ctx.fillStyle = ribGrad;
  ctx.strokeStyle = '#260e47';
  ctx.lineWidth = 5;
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#1b0a36';
  ctx.lineWidth = 4.5;
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.strokeText('★  NO CODEVERSO  ★', 0, 71);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('★  NO CODEVERSO  ★', 0, 71);

  ctx.restore();
}

// --- MAIN MENU SCREEN (Faithful to Image 2!) ---
export function renderMainMenu(ctx, width, height, time, uiState) {
  drawParallaxBackdrop(ctx, width, height, time * 26, time, 'meadow');

  // Foreground textured mossy cliff on the left for Bruno (matching Image 2!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, 505);
  ctx.lineTo(428, 515);
  ctx.lineTo(474, 598);
  ctx.lineTo(454, height);
  ctx.closePath();
  ctx.fillStyle = getRockPattern(ctx) || '#7c533c';
  ctx.fill();
  const cliffShade = ctx.createLinearGradient(0, 505, 0, height);
  cliffShade.addColorStop(0, 'rgba(255,235,210,0.08)');
  cliffShade.addColorStop(1, 'rgba(30,12,24,0.45)');
  ctx.fillStyle = cliffShade;
  ctx.fill();
  ctx.strokeStyle = '#2d1514';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Lush layered overhanging grass lip & bushes
  drawLeafyBush(ctx, 48, 504, 1.0);
  drawLeafyBush(ctx, 402, 512, 0.85);
  drawLushGrassCap(ctx, -10, 496, 446, false);

  drawFlower(ctx, 94, 496, time, '#ffffff');
  drawFlower(ctx, 365, 500, time, '#ffe066');
  ctx.restore();

  // Version tag pill (bottom-left)
  ctx.save();
  roundedRect(ctx, 18, height - 42, 92, 28, 14);
  ctx.fillStyle = 'rgba(26, 12, 52, 0.78)';
  ctx.strokeStyle = 'rgba(255, 217, 66, 0.55)';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe994';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('v0.5.0', 64, height - 28);
  ctx.restore();

  // Razor-sharp 512x512 HD Key Art Hero Bruno leaping cheerfully on left!
  drawBruno(ctx, 236, 495, {
    facing: 1,
    anim: 'menu',
    time,
    scale: 2.35,
  });

  // Logo on upper-right
  drawLogo(ctx, 835, 165, time);

  // Menu buttons
  const btnW = 340;
  const bx = 665;
  const buttons = [
    { id: 'start', label: '▶   Iniciar Aventura', style: 'gold', x: bx, y: 295, w: btnW, h: 74 },
    { id: 'options', label: '⚙   Opções', style: 'purple', x: bx + 18, y: 388, w: btnW - 36, h: 58 },
    { id: 'achievements', label: '🏆   Conquistas', style: 'purple', x: bx + 18, y: 460, w: btnW - 36, h: 58 },
    { id: 'credits', label: '📖   Roteiro e Controles', style: 'purple', x: bx + 18, y: 532, w: btnW - 36, h: 58 },
  ];

  buttons.forEach((b, idx) => {
    drawGlossyButton(ctx, b, b.label, b.style, uiState.focusIndex === idx, uiState.hoveredId === b.id);
  });

  // Bottom control hint pill
  ctx.save();
  roundedRect(ctx, 360, height - 54, 892, 36, 18);
  ctx.fillStyle = 'rgba(30, 14, 58, 0.82)';
  ctx.strokeStyle = 'rgba(255, 217, 66, 0.45)';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe994';
  ctx.font = '700 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    'Setas / WASD: Mover   •   Espaço / W / ↑: Pular & Planar (Rayman)   •   Z / J / Clique: Soco   •   Enter: Confirmar',
    360 + 892 / 2,
    height - 36
  );
  ctx.restore();

  return buttons;
}

// --- MODAL OVERLAY HELPER ---
function drawModalShell(ctx, width, height, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 8, 36, 0.68)';
  ctx.fillRect(0, 0, width, height);

  const x = (width - w) / 2;
  const y = (height - h) / 2;

  roundedRect(ctx, x, y, w, h, 28);
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, '#fffaf0');
  bg.addColorStop(1, '#f3e7cf');
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#3b1d6e';
  ctx.lineWidth = 6;
  ctx.fill();
  ctx.stroke();

  // Header ribbon
  roundedRect(ctx, x + w / 2 - 210, y - 30, 420, 58, 29);
  const hdr = ctx.createLinearGradient(0, y - 30, 0, y + 28);
  hdr.addColorStop(0, '#8d5ae8');
  hdr.addColorStop(1, '#4f249e');
  ctx.fillStyle = hdr;
  ctx.strokeStyle = '#260e4f';
  ctx.lineWidth = 4;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff5b8';
  ctx.font = '900 28px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + w / 2, y);

  ctx.restore();
  return { x, y, w, h };
}

// --- OPTIONS MODAL ---
export function renderOptionsModal(ctx, width, height, state, uiState) {
  const box = drawModalShell(ctx, width, height, 680, 470, '⚙ Opções');
  const buttons = [];

  const rows = [
    { id: 'music', label: `🎵  Volume da Música:  ${Math.round(state.options.musicVolume * 100)}%` },
    { id: 'sfx', label: `🔊  Volume dos Efeitos:  ${Math.round(state.options.sfxVolume * 100)}%` },
    { id: 'shake', label: `📷  Reduzir Tremor de Tela:  ${state.options.reduceShake ? 'ATIVADO' : 'DESATIVADO'}` },
    { id: 'touch', label: `📱  Controles Touch na Tela:  ${state.options.showTouchControls ? 'ATIVADO' : 'DESATIVADO'}` },
    { id: 'unlock_all', label: `🔓  Modo Teste (Todas as Fases):  ${state.testUnlockAll ? 'ATIVADO' : 'DESATIVADO'}` },
    { id: 'reset_save', label: '🗑  Resetar Progresso Salvo' },
  ];

  rows.forEach((r, idx) => {
    const rect = { id: r.id, x: box.x + 55, y: box.y + 52 + idx * 54, w: box.w - 110, h: 44 };
    buttons.push(rect);
    const focused = uiState.focusIndex === idx;
    const hovered = uiState.hoveredId === r.id;

    ctx.save();
    roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
    ctx.fillStyle = focused || hovered ? '#e6d6ff' : '#efe3cc';
    ctx.strokeStyle = focused ? '#5d34b8' : '#b79e7c';
    ctx.lineWidth = focused ? 3.5 : 2;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = r.id === 'reset_save' ? '#a62020' : '#351b59';
    ctx.font = '800 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.label, rect.x + 20, rect.y + rect.h / 2);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6c49a8';
    ctx.font = '800 14px "Trebuchet MS", sans-serif';
    ctx.fillText(r.id === 'reset_save' ? '[Enter / Clique]' : '[Clique / ← →]', rect.x + rect.w - 18, rect.y + rect.h / 2);
    ctx.restore();
  });

  const closeBtn = { id: 'close', x: box.x + box.w / 2 - 110, y: box.y + box.h - 74, w: 220, h: 52 };
  buttons.push(closeBtn);
  drawGlossyButton(
    ctx,
    closeBtn,
    '✓  Voltar',
    'green',
    uiState.focusIndex === rows.length,
    uiState.hoveredId === 'close'
  );

  return buttons;
}

// --- ACHIEVEMENTS MODAL ---
export function renderAchievementsModal(ctx, width, height, state, uiState) {
  const box = drawModalShell(ctx, width, height, 780, 500, '🏆 Conquistas');
  const unlockedCount = Object.keys(state.achievements || {}).length;

  ctx.save();
  ctx.fillStyle = '#532d99';
  ctx.font = '800 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Desbloqueadas: ${unlockedCount} / ${ACHIEVEMENTS.length}`, box.x + box.w / 2, box.y + 46);
  ctx.restore();

  const cols = 2;
  ACHIEVEMENTS.forEach((a, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cw = 342;
    const ch = 104;
    const cx = box.x + 36 + col * (cw + 22);
    const cy = box.y + 66 + row * (ch + 16);
    const unlocked = Boolean(state.achievements[a.id]);

    ctx.save();
    roundedRect(ctx, cx, cy, cw, ch, 16);
    ctx.fillStyle = unlocked ? '#fff4cc' : '#e5dccb';
    ctx.strokeStyle = unlocked ? '#e69b00' : '#aba08e';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    // Badge circle
    ctx.fillStyle = unlocked ? '#ffd54a' : '#b7ad9c';
    ctx.strokeStyle = '#381952';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx + 42, cy + ch / 2, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const iconMap = { flag: '🚩', coin: '🪙', fist: '👊', star: '⭐', crown: '👑', trophy: '🏆' };
    ctx.fillText(unlocked ? iconMap[a.icon] || '★' : '🔒', cx + 42, cy + ch / 2 + 1);

    ctx.textAlign = 'left';
    ctx.fillStyle = unlocked ? '#351b59' : '#6c6375';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(a.title, cx + 80, cy + 34);

    ctx.fillStyle = unlocked ? '#5a4326' : '#7c7382';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    // Simple two-line wrap
    const words = a.desc.split(' ');
    let line = '';
    let ly = cy + 58;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 246) {
        ctx.fillText(line, cx + 80, ly);
        line = w;
        ly += 18;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, cx + 80, ly);
    ctx.restore();
  });

  const closeBtn = { id: 'close', x: box.x + box.w / 2 - 110, y: box.y + box.h - 68, w: 220, h: 52 };
  drawGlossyButton(ctx, closeBtn, '✓  Voltar', 'green', uiState.focusIndex === 0, uiState.hoveredId === 'close');
  return [closeBtn];
}

// --- ROTEIRO / STORY & CONTROLS MODAL ---
export function renderCreditsModal(ctx, width, height, uiState) {
  const box = drawModalShell(ctx, width, height, 760, 485, '📖 Roteiro e Controles');
  ctx.save();

  // Sinopse box
  roundedRect(ctx, box.x + 36, box.y + 44, box.w - 72, 102, 14);
  ctx.fillStyle = '#f2e6ff';
  ctx.strokeStyle = '#7d4fd4';
  ctx.lineWidth = 2.5;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#381952';
  ctx.font = '700 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  const words = STORY_SYNOPSIS.split(' ');
  let line = '';
  let sy = box.y + 68;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > box.w - 106) {
      ctx.fillText(line, box.x + 54, sy);
      line = w;
      sy += 21;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, box.x + 54, sy);

  const lines = [
    ['🎮  Mover & Pular:', 'Setas / WASD  •  Espaço / W / ↑ (altura variável)'],
    ['🌀  Planador & Wall Jump:', 'Segure Pulo no ar p/ planar  •  Pule na parede p/ escalar'],
    ['⬇  Ground Pound:', 'S ou ↓ no ar para esmagar caixas e inimigos'],
    ['👊  Soco & Bola de Energia:', 'Z, X, J, Shift ou Clique (Poção ativa tiro de energia!)'],
    ['🗺  Mapa Mario Wii (7×6):', '42 fases (incluindo Torres Verticais e Castelos de Chefe!)'],
    ['⏸  Pausar / Voltar:', 'P ou Esc'],
  ];
  lines.forEach(([k, v], i) => {
    const y = box.y + 180 + i * 36;
    ctx.fillStyle = '#4e2499';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.fillText(k, box.x + 48, y);
    ctx.fillStyle = '#3d2c1e';
    ctx.font = '700 16px "Trebuchet MS", sans-serif';
    ctx.fillText(v, box.x + 305, y);
  });
  ctx.restore();

  const closeBtn = { id: 'close', x: box.x + box.w / 2 - 110, y: box.y + box.h - 70, w: 220, h: 52 };
  drawGlossyButton(ctx, closeBtn, '✓  Voltar', 'green', uiState.focusIndex === 0, uiState.hoveredId === 'close');
  return [closeBtn];
}

// --- IN-GAME HUD (Faithful to Image 2!) ---
export function renderGameplayHUD(ctx, width, game, state, time) {
  ctx.save();

  // Top-left unified HUD pill: Bruno portrait x3, 3 Hearts, Coin counter x047
  roundedRect(ctx, 20, 16, 408, 60, 30);
  ctx.fillStyle = 'rgba(32, 16, 62, 0.78)';
  ctx.strokeStyle = '#ffd942';
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();

  drawBrunoPortrait(ctx, 52, 46, 20);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#240f3d';
  ctx.lineWidth = 3.5;
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const livesTxt = `× ${state.lives}`;
  ctx.strokeText(livesTxt, 78, 47);
  ctx.fillText(livesTxt, 78, 47);

  // 3 Glossy Hearts (real extracted heart sprite when filled!)
  for (let i = 0; i < game.player.maxHp; i++) {
    const beat = i === game.player.hp - 1 && game.player.hp === 1 ? 1 + Math.sin(time * 10) * 0.12 : 1;
    if (i < game.player.hp && drawItemSprite(ctx, 'heart', 160 + i * 42, 46, 36 * beat)) {
      continue;
    }
    drawHeart(ctx, 160 + i * 42, 46, 17 * beat, i < game.player.hp);
  }

  // Golden Coin counter (real extracted coin sprite!)
  if (!drawItemSprite(ctx, 'coin', 312, 46, 32)) {
    ctx.fillStyle = '#ffd93d';
    ctx.strokeStyle = '#6c3e00';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(312, 46, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const coinTxt = `× ${String(game.coins).padStart(3, '0')}`;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#240f3d';
  ctx.lineWidth = 3.5;
  ctx.strokeText(coinTxt, 334, 47);
  ctx.fillText(coinTxt, 334, 47);

  // Top-center 3 Cristais de Dados + sleek Stage Progress Mini-Bar!
  roundedRect(ctx, width / 2 - 120, 14, 240, 62, 26);
  ctx.fillStyle = 'rgba(32, 16, 62, 0.8)';
  ctx.strokeStyle = '#ffd942';
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const collected = game.starCoinsCollected[i];
    const gx = width / 2 - 58 + i * 58;
    if (collected && drawItemSprite(ctx, 'gem', gx, 38, 34)) {
      continue;
    }
    ctx.save();
    ctx.translate(gx, 38);
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fillStyle = collected ? '#d45bff' : 'rgba(130, 115, 165, 0.35)';
    ctx.strokeStyle = '#2d144a';
    ctx.lineWidth = 2.4;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Stage progress mini-bar (0% -> 100%, works for horizontal & vertical tower stages!)
  const progRatio = game.level.isVertical
    ? Math.max(0, Math.min(1, 1 - (game.player.y - game.level.goal.y) / Math.max(1, game.level.spawn.y - game.level.goal.y)))
    : Math.max(0, Math.min(1, (game.player.x - game.level.spawn.x) / Math.max(1, game.level.goal.x - game.level.spawn.x)));
  const pBarW = 186;
  const pBarX = width / 2 - pBarW / 2;
  const pBarY = 62;
  roundedRect(ctx, pBarX, pBarY, pBarW, 7, 3.5);
  ctx.fillStyle = 'rgba(18, 8, 36, 0.75)';
  ctx.fill();
  roundedRect(ctx, pBarX, pBarY, Math.max(8, pBarW * progRatio), 7, 3.5);
  ctx.fillStyle = '#4be6ff';
  ctx.fill();
  // Checkpoint marker dot on progress bar
  if (game.level.checkpoint) {
    const cpRatio = game.level.isVertical
      ? Math.max(0, Math.min(1, 1 - (game.level.checkpoint.y - game.level.goal.y) / Math.max(1, game.level.spawn.y - game.level.goal.y)))
      : Math.max(0, Math.min(1, (game.level.checkpoint.x - game.level.spawn.x) / Math.max(1, game.level.goal.x - game.level.spawn.x)));
    ctx.fillStyle = game.level.checkpoint.active ? '#6fe04b' : '#ffe44d';
    ctx.beginPath();
    ctx.arc(pBarX + pBarW * cpRatio, pBarY + 3.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Energy Potion active indicator badge (top-left under main pill)
  if (game.player.energyPower) {
    roundedRect(ctx, 20, 82, 200, 28, 14);
    ctx.fillStyle = 'rgba(18, 56, 118, 0.86)';
    ctx.strokeStyle = '#4be6ff';
    ctx.lineWidth = 2.4;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ BOLA DE ENERGIA ATIVA', 120, 97);
  }

  // Top-right Stage name, Timer & Pause button
  roundedRect(ctx, width - 300, 16, 214, 56, 28);
  ctx.fillStyle = 'rgba(32, 16, 62, 0.78)';
  ctx.strokeStyle = '#ffd942';
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe26a';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`${game.levelMeta.code} • ${game.levelMeta.name}`, width - 193, 34);
  const mins = Math.floor(game.elapsed / 60);
  const secs = Math.floor(game.elapsed % 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px "Trebuchet MS", sans-serif';
  ctx.fillText(`⏱ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`, width - 193, 56);

  // Pause button
  const pauseBtn = { id: 'pause', x: width - 74, y: 18, w: 54, h: 52 };
  roundedRect(ctx, pauseBtn.x, pauseBtn.y, pauseBtn.w, pauseBtn.h, 16);
  ctx.fillStyle = '#6236bf';
  ctx.strokeStyle = '#ffd942';
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.fillText('⏸', pauseBtn.x + pauseBtn.w / 2, pauseBtn.y + pauseBtn.h / 2 + 1);

  // Star power active timer bar
  if (game.player.starTimer > 0) {
    const bw = 260;
    const bx = width / 2 - bw / 2;
    const by = 82;
    const ratio = Math.max(0, game.player.starTimer / 10);
    roundedRect(ctx, bx, by, bw, 20, 10);
    ctx.fillStyle = 'rgba(28, 12, 52, 0.8)';
    ctx.fill();
    roundedRect(ctx, bx + 3, by + 3, (bw - 6) * ratio, 14, 7);
    const hue = (time * 320) % 360;
    ctx.fillStyle = `hsl(${hue}, 100%, 60%)`;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.fillText('★ ESTRELA DE PODER ★', width / 2, by + 11);
  }

  // Boss HP Bar appears cleanly as Bruno enters the Boss Arena (respects vertical towers too!)
  const inBossRange =
    game.boss &&
    game.boss.alive &&
    (game.level.isVertical
      ? game.player.y < game.boss.y + 420
      : game.player.x > game.boss.minX - 520);
  if (inBossRange) {
    const bw = 440;
    const bx = width / 2 - bw / 2;
    const by = heightSafeBossY();
    roundedRect(ctx, bx, by, bw, 30, 15);
    ctx.fillStyle = 'rgba(28, 12, 52, 0.88)';
    ctx.strokeStyle = game.boss.color || '#ff6b6b';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    const ratio = Math.max(0, game.boss.hp / game.boss.maxHp);
    roundedRect(ctx, bx + 5, by + 5, (bw - 10) * ratio, 20, 10);
    ctx.fillStyle = game.boss.color || '#ff4757';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14px "Trebuchet MS", sans-serif';
    ctx.fillText(`👑 ${game.boss.name.toUpperCase()} (${game.boss.hp}/${game.boss.maxHp})`, width / 2, by + 16);
  }

  ctx.restore();
  return [pauseBtn];
}

function heightSafeBossY() {
  return 86;
}

// --- POWER-UP POPUP ("Novo Poder! Estrela de Poder" — Faithful to Image 2!) ---
export function renderPowerUpModal(ctx, width, height, time, uiState) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 8, 40, 0.72)';
  ctx.fillRect(0, 0, width, height);

  // Radiant golden sunburst behind star
  const sx = width / 2 - 155;
  const sy = height / 2 - 45;
  const sun = ctx.createRadialGradient(sx, sy, 10, sx, sy, 195);
  sun.addColorStop(0, 'rgba(255, 245, 140, 0.95)');
  sun.addColorStop(0.5, 'rgba(255, 204, 48, 0.35)');
  sun.addColorStop(1, 'rgba(255, 204, 48, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sx, sy, 195, 0, Math.PI * 2);
  ctx.fill();

  // Giant glowing Star (real extracted Star sprite!)
  ctx.save();
  ctx.translate(sx, sy + Math.sin(time * 5) * 8);
  ctx.rotate(Math.sin(time * 3) * 0.08);
  if (!drawItemSprite(ctx, 'star', 0, 0, 128)) {
    drawStarShape(ctx, 0, 0, 64, 30, '#ffe042', '#5c2e00', 5);
  }
  ctx.restore();

  // Happy Bruno reaching for the star!
  drawBruno(ctx, sx - 95, height / 2 + 160, {
    facing: 1,
    anim: 'victory',
    time,
    scale: 1.55,
  });

  // Cream popup card on the right
  const cx = width / 2 - 15;
  const cy = height / 2 - 130;
  const cw = 390;
  const ch = 265;
  roundedRect(ctx, cx, cy, cw, ch, 26);
  ctx.fillStyle = '#fff9eb';
  ctx.strokeStyle = '#3b1d6e';
  ctx.lineWidth = 5;
  ctx.fill();
  ctx.stroke();

  // Purple header pill: "Novo Poder!"
  roundedRect(ctx, cx + 45, cy - 26, cw - 90, 52, 26);
  ctx.fillStyle = '#6d39c9';
  ctx.strokeStyle = '#2a1245';
  ctx.lineWidth = 4;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Novo Poder!', cx + cw / 2, cy);

  // Content
  ctx.fillStyle = '#381952';
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.fillText('★ Estrela de Poder', cx + cw / 2, cy + 72);

  ctx.fillStyle = '#573f29';
  ctx.font = '700 19px "Trebuchet MS", sans-serif';
  ctx.fillText('Deixa Bruno invencível', cx + cw / 2, cy + 122);
  ctx.fillText('por um curto período!', cx + cw / 2, cy + 150);

  const okBtn = { id: 'ok', x: cx + cw / 2 - 105, y: cy + ch - 76, w: 210, h: 56 };
  drawGlossyButton(ctx, okBtn, '✓  OK', 'green', true, uiState.hoveredId === 'ok');

  ctx.restore();
  return [okBtn];
}

// --- PAUSE MODAL ---
export function renderPauseModal(ctx, width, height, uiState) {
  const box = drawModalShell(ctx, width, height, 440, 355, '⏸ Pausado');
  const buttons = [
    { id: 'resume', label: '▶  Continuar', style: 'gold', x: box.x + 65, y: box.y + 62, w: 310, h: 56 },
    { id: 'restart', label: '↺  Reiniciar Fase', style: 'purple', x: box.x + 65, y: box.y + 132, w: 310, h: 54 },
    { id: 'map', label: '🗺  Mapa de Mundos', style: 'purple', x: box.x + 65, y: box.y + 200, w: 310, h: 54 },
    { id: 'menu', label: '🏠  Menu Principal', style: 'purple', x: box.x + 65, y: box.y + 268, w: 310, h: 54 },
  ];
  buttons.forEach((b, i) => {
    drawGlossyButton(ctx, b, b.label, b.style, uiState.focusIndex === i, uiState.hoveredId === b.id);
  });
  return buttons;
}

// --- GAME OVER MODAL ---
export function renderGameOverModal(ctx, width, height, uiState) {
  const box = drawModalShell(ctx, width, height, 480, 320, '💥 Fim de Tentativa!');
  ctx.save();
  ctx.fillStyle = '#4e2444';
  ctx.font = '800 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Bruno perdeu todas as vidas nesta tentativa!', box.x + box.w / 2, box.y + 78);
  ctx.fillStyle = '#6f5236';
  ctx.font = '700 16px "Trebuchet MS", sans-serif';
  ctx.fillText('Mas verdadeiros aventureiros nunca desistem.', box.x + box.w / 2, box.y + 108);
  ctx.restore();

  const buttons = [
    { id: 'restart', label: '↺  Tentar Novamente', style: 'gold', x: box.x + 85, y: box.y + 150, w: 310, h: 58 },
    { id: 'map', label: '🗺  Voltar ao Mapa', style: 'purple', x: box.x + 85, y: box.y + 224, w: 310, h: 54 },
  ];
  buttons.forEach((b, i) => {
    drawGlossyButton(ctx, b, b.label, b.style, uiState.focusIndex === i, uiState.hoveredId === b.id);
  });
  return buttons;
}

// --- VICTORY SCREEN ("Fase Concluída!" — Faithful to Image 2!) ---
export function renderVictoryModal(ctx, width, height, result, time, uiState) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 42, 0.72)';
  ctx.fillRect(0, 0, width, height);

  // Left celebrating Bruno next to star flagpole
  ctx.save();
  // Flagpole
  ctx.fillStyle = '#ffd942';
  ctx.strokeStyle = '#381706';
  ctx.lineWidth = 3.5;
  roundedRect(ctx, 215, 220, 14, 320, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(222, 215, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Red star flag
  ctx.fillStyle = '#e83b3b';
  ctx.beginPath();
  ctx.moveTo(229, 232);
  ctx.lineTo(318, 258);
  ctx.lineTo(229, 286);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawStarShape(ctx, 260, 259, 13, 6, '#ffe24a', '#381706', 2);

  // Mossy cliff pedestal
  ctx.fillStyle = '#6fe04b';
  ctx.strokeStyle = '#2d144a';
  ctx.lineWidth = 4;
  roundedRect(ctx, 160, 520, 290, 42, 20);
  ctx.fill();
  ctx.stroke();

  drawBruno(ctx, 330, 522, {
    facing: 1,
    anim: 'victory',
    time,
    scale: 1.85,
  });
  ctx.restore();

  // Right Victory Stats Card (matching Image 2!)
  const cx = 540;
  const cy = 195;
  const cw = 580;
  const ch = 375;

  // 3 big celebratory stars above card
  for (let s = 0; s < 3; s++) {
    const earned = s < result.stars;
    const bounce = earned ? Math.sin(time * 5 + s * 0.7) * 6 : 0;
    const r = s === 1 ? 46 : 38;
    drawStarShape(
      ctx,
      cx + cw / 2 + (s - 1) * 95,
      cy - 42 + (s === 1 ? -14 : 0) + bounce,
      r,
      r * 0.46,
      earned ? '#ffd93d' : '#53456b',
      '#2d144a',
      4.5
    );
  }

  roundedRect(ctx, cx, cy, cw, ch, 28);
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#3b1d6e';
  ctx.lineWidth = 6;
  ctx.fill();
  ctx.stroke();

  // Purple header ribbon: "Fase Concluída!"
  roundedRect(ctx, cx + cw / 2 - 195, cy - 26, 390, 56, 28);
  ctx.fillStyle = '#6f3bcb';
  ctx.strokeStyle = '#260e4f';
  ctx.lineWidth = 4;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(result.isFinalBoss ? 'Vitória Final!' : 'Fase Concluída!', cx + cw / 2, cy + 2);

  // Stats rows
  const mins = Math.floor(result.time / 60);
  const secs = Math.floor(result.time % 60);
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const rows = [
    ['🪙  Moedas:', String(result.coins).padStart(3, '0')],
    ['💎  Cristais de Dados:', `${result.starCoins} / 3`],
    ['⏱  Tempo:', timeStr],
    ['❤  Vidas restantes:', String(result.lives)],
  ];
  rows.forEach(([k, v], idx) => {
    const ry = cy + 78 + idx * 44;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4e2b6b';
    ctx.font = '800 22px "Trebuchet MS", sans-serif';
    ctx.fillText(k, cx + 68, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2a1245';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.fillText(v, cx + cw - 68, ry);
  });

  // Buttons: Próxima Fase (Green) + Mapa + Menu (Purple)
  const buttons = [];
  if (result.hasNextLevel) {
    buttons.push({ id: 'next', label: '▶  Próxima Fase', style: 'green', x: cx + 30, y: cy + ch - 82, w: 245, h: 58 });
    buttons.push({ id: 'map', label: '🗺  Mapa', style: 'purple', x: cx + 290, y: cy + ch - 82, w: 130, h: 58 });
    buttons.push({ id: 'menu', label: '🏠  Menu', style: 'purple', x: cx + 432, y: cy + ch - 82, w: 120, h: 58 });
  } else {
    buttons.push({ id: 'map', label: '🗺  Mapa de Mundos', style: 'green', x: cx + 52, y: cy + ch - 82, w: 260, h: 58 });
    buttons.push({ id: 'menu', label: '🏠  Menu', style: 'purple', x: cx + 332, y: cy + ch - 82, w: 196, h: 58 });
  }

  buttons.forEach((b, idx) => {
    drawGlossyButton(ctx, b, b.label, b.style, uiState.focusIndex === idx, uiState.hoveredId === b.id);
  });

  ctx.restore();
  return buttons;
}
