// Faithful Rayman-style (limbless: big floating gloves & chunky boots) cartoon renderer
// Carefully matched to "Bruno, o Aventureiro" character & sprite sheets:
// - Compact chibi-heroic proportions (large round shiny bald head + compact red/gold vest)
// - Scalloped full chestnut beard with sculpted mustache & expressive mouth/eyes
// - Oversized white cartoon gloves with classic stitch marks & chunky cuffed brown boots
// - Faithful sprite-sheet action FX (punch crescent, hurt stars, victory rays)

const INK = '#25100c';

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

function drawMiniStarFX(ctx, x, y, r, color = '#ffe44d') {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBoot(ctx, x, y, angle, scale = 1, isBack = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Main chunky rounded adventurer boot
  const grad = ctx.createLinearGradient(-4, -12, 8, 13);
  grad.addColorStop(0, isBack ? '#ab5c24' : '#d47c34');
  grad.addColorStop(0.55, isBack ? '#7c3e16' : '#9c501b');
  grad.addColorStop(1, '#54250a');

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(6, -10);
  ctx.quadraticCurveTo(10, -8, 11, -2);
  ctx.quadraticCurveTo(21, -2, 21, 6.5);
  ctx.quadraticCurveTo(21, 12.5, 12, 12.5);
  ctx.lineTo(-11, 12.5);
  ctx.quadraticCurveTo(-15.5, 11, -14.5, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stitched leather vamp seam
  ctx.strokeStyle = 'rgba(42, 16, 6, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(5, -3);
  ctx.quadraticCurveTo(9, 3, 6, 8);
  ctx.stroke();

  // Thick folded tan leather cuff on top of boot (matching Image 1 "Botas robustas")
  const cuffGrad = ctx.createLinearGradient(0, -15, 0, -6);
  cuffGrad.addColorStop(0, isBack ? '#c47b3a' : '#eb9f4e');
  cuffGrad.addColorStop(1, isBack ? '#8c4c1c' : '#b86826');
  ctx.fillStyle = cuffGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  roundedRect(ctx, -13.5, -14.5, 21, 7.5, 3.8);
  ctx.fill();
  ctx.stroke();

  // Dark treaded boot sole
  ctx.fillStyle = '#3b1808';
  roundedRect(ctx, -14.5, 8.5, 35, 5.2, 2.5);
  ctx.fill();
  ctx.stroke();

  // Glossy specular shine on rounded toe
  ctx.fillStyle = 'rgba(255, 232, 188, 0.58)';
  ctx.beginPath();
  ctx.ellipse(11, 1.8, 5.5, 2.8, 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGlove(ctx, x, y, angle, scale = 1, pose = 'fist', isBack = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const grad = ctx.createRadialGradient(-3, -5, 2, 0, 1, 17);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.68, isBack ? '#e2e6f5' : '#f4f6ff');
  grad.addColorStop(1, isBack ? '#b6c0db' : '#cad2eb');

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';

  if (pose === 'open') {
    // Expressive splayed cartoon glove (fall / wave / menu)
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const fingers = [
      [-9, -7, -0.48],
      [-3.5, -12, -0.16],
      [3.5, -12, 0.16],
      [9, -7, 0.48],
      [-11, 3, -1.05],
    ];
    for (const [fx, fy, fa] of fingers) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(fa);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.6, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Glove palm/back stitch lines
    ctx.strokeStyle = '#9aa6c9';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-3, 5);
    ctx.moveTo(0, -1);
    ctx.lineTo(0, 5);
    ctx.moveTo(4, 0);
    ctx.lineTo(3, 5);
    ctx.stroke();
  } else {
    // Chunky expressive Rayman cartoon fist (matching Image 1 "Luvas grandes")
    ctx.beginPath();
    ctx.ellipse(1, 0, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Knuckle curves
    ctx.beginPath();
    ctx.arc(5, -5.5, 4.6, -0.35, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8.5, 0.5, 4.4, -0.5, Math.PI * 0.78);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6.5, 6, 4.2, -0.45, Math.PI * 0.72);
    ctx.stroke();

    // Chunky folded thumb
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-4, 6, 6.4, 4.8, -0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Classic 3-line glove back stitching
    ctx.strokeStyle = '#9ba7cc';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.lineTo(-1, -4);
    ctx.moveTo(-7, -1);
    ctx.lineTo(-1.5, -0.5);
    ctx.moveTo(-6, 3);
    ctx.lineTo(-1.5, 2.5);
    ctx.stroke();

    // Puffy wrist cuff
    ctx.fillStyle = '#dde3f7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-11.5, 0, 4, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBruno(ctx, x, y, opts = {}) {
  const {
    facing = 1,
    anim = 'idle',
    time = 0,
    scale = 1,
    squashX = 1,
    squashY = 1,
    expression = null,
    starPower = false,
    hurtFlash = false,
    punchProgress = 0,
  } = opts;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground contact shadow when grounded/menu
  if (anim === 'idle' || anim === 'walk' || anim === 'run' || anim === 'victory') {
    ctx.fillStyle = 'rgba(26, 12, 32, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 24 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Invincible rainbow aura when Star Power is active
  if (starPower) {
    const hue = (time * 360) % 360;
    const aura = ctx.createRadialGradient(0, -36 * scale, 6, 0, -36 * scale, 62 * scale);
    aura.addColorStop(0, `hsla(${hue}, 100%, 72%, 0.62)`);
    aura.addColorStop(0.55, `hsla(${(hue + 70) % 360}, 100%, 60%, 0.3)`);
    aura.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -36 * scale, 62 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(facing * scale * squashX, scale * squashY);

  // Faithful sprite-sheet kinematics (compact body + lively floating limbs!)
  let bodyBob = 0;
  let bodyTilt = 0;
  let headBob = 0;
  let backBoot = { x: -11, y: -11, a: 0 };
  let frontBoot = { x: 11, y: -11, a: 0 };
  let backHand = { x: -27, y: -32, a: -0.22, pose: 'fist', s: 0.94 };
  let frontHand = { x: 27, y: -32, a: 0.22, pose: 'fist', s: 1.02 };
  let expr = expression || 'feliz';

  if (anim === 'idle') {
    const s = Math.sin(time * 4.5);
    bodyBob = s * 2.6;
    headBob = Math.sin(time * 4.5 - 0.35) * 2.2;
    backHand = { x: -27, y: -31 + Math.cos(time * 4.5) * 3.5, a: -0.25 + s * 0.1, pose: 'fist', s: 0.94 };
    frontHand = { x: 27, y: -32 - Math.cos(time * 4.5) * 3.5, a: 0.25 - s * 0.1, pose: 'fist', s: 1.02 };
    backBoot = { x: -11, y: -11, a: -0.04 };
    frontBoot = { x: 11, y: -11, a: 0.04 };
    expr = expression || 'feliz';
  } else if (anim === 'walk' || anim === 'run') {
    const speed = anim === 'run' ? 14.5 : 9.8;
    const amp = anim === 'run' ? 19 : 13.5;
    const p = time * speed;
    bodyBob = Math.abs(Math.sin(p)) * (anim === 'run' ? -7 : -4.2);
    bodyTilt = anim === 'run' ? 0.18 : 0.09;
    headBob = Math.sin(p * 2) * 2.2;

    backBoot = {
      x: -Math.sin(p) * amp - 2,
      y: -11 - Math.max(0, -Math.cos(p)) * (anim === 'run' ? 14 : 9),
      a: -Math.sin(p) * 0.48,
    };
    frontBoot = {
      x: Math.sin(p) * amp + 2,
      y: -11 - Math.max(0, Math.cos(p)) * (anim === 'run' ? 14 : 9),
      a: Math.sin(p) * 0.48,
    };
    backHand = {
      x: Math.sin(p) * (amp * 0.95) - 18,
      y: -33 + Math.cos(p) * 5.5,
      a: Math.sin(p) * 0.55,
      pose: 'fist',
      s: 0.94,
    };
    frontHand = {
      x: -Math.sin(p) * (amp * 0.95) + 21,
      y: -33 - Math.cos(p) * 5.5,
      a: -Math.sin(p) * 0.55,
      pose: 'fist',
      s: 1.04,
    };
    expr = expression || (anim === 'run' ? 'determinado' : 'feliz');
  } else if (anim === 'jump') {
    // Classic Hero Leap from Image 1 & Image 2!
    bodyBob = -5;
    bodyTilt = 0.08;
    backBoot = { x: -18, y: -7, a: 0.56 };
    frontBoot = { x: 16, y: -19, a: -0.46 };
    backHand = { x: -29, y: -33, a: -0.5, pose: 'open', s: 0.96 };
    frontHand = { x: 26, y: -62, a: -0.32, pose: 'fist', s: 1.1 };
    expr = expression || 'feliz';
  } else if (anim === 'fall') {
    // Faithful "Quedar" F1–F4 pose: open waving hands + surprised look!
    bodyBob = -2;
    bodyTilt = -0.05;
    const flap = Math.sin(time * 18) * 6;
    backBoot = { x: -14, y: -7 + flap * 0.25, a: 0.34 };
    frontBoot = { x: 14, y: -7 - flap * 0.25, a: -0.28 };
    backHand = { x: -32, y: -50 + flap, a: -0.75, pose: 'open', s: 0.98 };
    frontHand = { x: 32, y: -50 - flap, a: 0.75, pose: 'open', s: 1.02 };
    expr = expression || 'surpreso';
  } else if (anim === 'glide') {
    // Classic Rayman spinning helicopter-glide!
    bodyBob = Math.sin(time * 22) * 2.5;
    bodyTilt = 0.06;
    const spin = time * 26;
    backBoot = { x: -11, y: -6 + Math.sin(time * 12) * 3, a: 0.25 };
    frontBoot = { x: 11, y: -6 - Math.sin(time * 12) * 3, a: -0.18 };
    backHand = { x: Math.cos(spin) * 30, y: -66 + Math.sin(spin) * 5, a: spin, pose: 'open', s: 0.98 };
    frontHand = { x: -Math.cos(spin) * 30, y: -66 - Math.sin(spin) * 5, a: -spin, pose: 'open', s: 1.02 };
    expr = expression || 'rindo';
  } else if (anim === 'attack') {
    // Faithful "Ataque" F1–F5: big wind-up & glowing flying Rayman fist!
    const p = Math.max(0, Math.min(1, punchProgress));
    const thrust =
      p < 0.22
        ? -16 * (p / 0.22)
        : p < 0.55
          ? 64 * Math.sin(((p - 0.22) / 0.33) * (Math.PI / 2))
          : 64 * (1 - (p - 0.55) / 0.45);
    bodyTilt = p < 0.22 ? -0.16 : 0.24 * (1 - p * 0.5);
    bodyBob = -2;
    backBoot = { x: -16, y: -11, a: 0.24 };
    frontBoot = { x: 15, y: -11, a: -0.18 };
    backHand = { x: -28, y: -32, a: -0.45, pose: 'fist', s: 0.94 };
    frontHand = {
      x: 24 + thrust,
      y: -36 + Math.sin(p * Math.PI) * -4,
      a: 0.06,
      pose: 'fist',
      s: 1.08 + Math.sin(p * Math.PI) * 0.42,
    };
    expr = expression || 'bravo';
  } else if (anim === 'hurt') {
    // Faithful "Dano" F2–F3 pose with knockback & stars!
    bodyTilt = -0.32;
    bodyBob = -7;
    backBoot = { x: -17, y: -14, a: 0.65 };
    frontBoot = { x: 17, y: -19, a: -0.62 };
    backHand = { x: -30, y: -52, a: -0.8, pose: 'open', s: 0.98 };
    frontHand = { x: 30, y: -52, a: 0.8, pose: 'open', s: 1.02 };
    expr = 'surpreso';
  } else if (anim === 'victory') {
    // Faithful "Vitória" F3–F4 triumphant hop + raised fist!
    const hop = Math.abs(Math.sin(time * 7.2)) * 12;
    bodyBob = -hop;
    bodyTilt = Math.sin(time * 7.2) * 0.07;
    backBoot = { x: -13, y: -11 - hop * 0.35, a: -0.22 };
    frontBoot = { x: 14, y: -11 - hop * 0.55, a: 0.26 };
    backHand = { x: -28, y: -48 - hop * 0.5, a: -0.5, pose: 'open', s: 0.98 };
    frontHand = { x: 25, y: -66 - hop * 0.55, a: 0.25, pose: 'fist', s: 1.12 };
    expr = 'rindo';
  } else if (anim === 'menu') {
    // Iconic key art leap from Image 1 & Image 2!
    const floatY = Math.sin(time * 3.0) * 8;
    bodyBob = floatY;
    bodyTilt = 0.07;
    backBoot = { x: -22, y: -3 + floatY * 0.6, a: 0.54 };
    frontBoot = { x: 19, y: -20 + floatY * 0.82, a: -0.46 };
    backHand = { x: -34, y: -32 + floatY * 0.72, a: -0.45, pose: 'open', s: 1.04 };
    frontHand = { x: 30, y: -63 + floatY * 0.9, a: -0.22, pose: 'fist', s: 1.14 };
    expr = 'feliz';
  }

  if (hurtFlash && Math.floor(time * 24) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  // 1. Back floating glove & boot
  drawGlove(ctx, backHand.x, backHand.y, backHand.a, backHand.s, backHand.pose, true);
  drawBoot(ctx, backBoot.x, backBoot.y, backBoot.a, 0.96, true);

  // 2. Compact Red & Gold Adventurer Vest + Iconic Belt
  ctx.save();
  ctx.translate(0, -29 + bodyBob);
  ctx.rotate(bodyTilt);

  const vestGrad = ctx.createLinearGradient(0, -13, 0, 12);
  if (starPower) {
    const h = (time * 320) % 360;
    vestGrad.addColorStop(0, `hsl(${h}, 95%, 64%)`);
    vestGrad.addColorStop(1, `hsl(${(h + 45) % 360}, 90%, 46%)`);
  } else {
    vestGrad.addColorStop(0, '#e63939');
    vestGrad.addColorStop(0.65, '#c42228');
    vestGrad.addColorStop(1, '#8c1218');
  }

  ctx.fillStyle = vestGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -11);
  ctx.lineTo(14, -11);
  ctx.quadraticCurveTo(17.5, -2, 16, 10);
  ctx.lineTo(-16, 10);
  ctx.quadraticCurveTo(-17.5, -2, -14, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Prominent Gold Vest Trim & Collar (matching Image 1!)
  ctx.strokeStyle = '#ffdc47';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12.5, -9.5);
  ctx.lineTo(-4, 2);
  ctx.lineTo(-14.5, 6);
  ctx.moveTo(12.5, -9.5);
  ctx.lineTo(4, 2);
  ctx.lineTo(14.5, 6);
  ctx.stroke();

  // Belt
  ctx.fillStyle = '#5c2b10';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  roundedRect(ctx, -17, 3.5, 34, 8, 3.5);
  ctx.fill();
  ctx.stroke();

  // Chunky Iconic Gold Buckle
  const buckGrad = ctx.createLinearGradient(0, 2, 0, 13);
  buckGrad.addColorStop(0, '#fff275');
  buckGrad.addColorStop(0.55, '#ffd026');
  buckGrad.addColorStop(1, '#d98804');
  ctx.fillStyle = buckGrad;
  roundedRect(ctx, -6, 2, 12, 10.5, 2.8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4e220a';
  roundedRect(ctx, -2.8, 4.8, 5.6, 5, 1.2);
  ctx.fill();

  // 3. Large Expressive Round Head ("Careca brilhante + Barba cheia e expressiva")
  ctx.save();
  ctx.translate(0, -23 + headBob);

  // Back ear
  ctx.fillStyle = '#f2a977';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(-20.5, 2, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#b56e45';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-20.5, 2, 3, -0.8, 1.4);
  ctx.stroke();

  // Bald cranium (bigger & rounder to match Image 1!)
  const headGrad = ctx.createRadialGradient(-6, -14, 3, 0, -2, 26);
  headGrad.addColorStop(0, '#ffe2c2');
  headGrad.addColorStop(0.55, '#f6ae7c');
  headGrad.addColorStop(1, '#d47f50');
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -3, 22, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Signature Shiny Bald Highlight ("Careca brilhante")
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.ellipse(-7, -15, 7.2, 3.6, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(2.5, -17.5, 2.8, 1.7, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Full Scalloped Chestnut Beard (matching Image 1's iconic curly beard silhouette!)
  const beardGrad = ctx.createLinearGradient(0, 0, 0, 25);
  beardGrad.addColorStop(0, '#784020');
  beardGrad.addColorStop(0.65, '#542812');
  beardGrad.addColorStop(1, '#361608');
  ctx.fillStyle = beardGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-21, 0);
  // Left cheek fluff -> 3 chunky bottom beard scallops -> right cheek fluff
  ctx.quadraticCurveTo(-24, 10, -16, 17);
  ctx.quadraticCurveTo(-12, 23, -5, 22.5);
  ctx.quadraticCurveTo(1, 27, 8, 23);
  ctx.quadraticCurveTo(15, 22, 19, 15.5);
  ctx.quadraticCurveTo(24.5, 8.5, 21, -2);
  ctx.quadraticCurveTo(14, 3, 5, 2);
  ctx.quadraticCurveTo(-7, 3, -21, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm chestnut beard texture streaks
  ctx.strokeStyle = '#995731';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 12);
  ctx.quadraticCurveTo(-10, 17, -6, 15);
  ctx.moveTo(9, 14);
  ctx.quadraticCurveTo(13, 18, 16, 13);
  ctx.stroke();

  // Mouth inside beard
  if (expr === 'feliz' || expr === 'rindo') {
    ctx.fillStyle = '#4a0f12';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(3.5, 9.5, expr === 'rindo' ? 8.2 : 6.8, 0.04 * Math.PI, 0.96 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright pink tongue
    ctx.fillStyle = '#ff6b7d';
    ctx.beginPath();
    ctx.ellipse(4, 14.5, 4.8, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expr === 'surpreso') {
    ctx.fillStyle = '#4a0f12';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(4.5, 11.5, 5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'bravo') {
    // Gritted white teeth (exact match to Image 1 "Bravo"!)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    roundedRect(ctx, -3.5, 8.5, 14, 6.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#96879c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(1, 9);
    ctx.lineTo(1, 14.5);
    ctx.moveTo(6, 9);
    ctx.lineTo(6, 14.5);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#ffcfb3';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-1, 11);
    ctx.quadraticCurveTo(4.5, 13, 10, 10);
    ctx.stroke();
  }

  // Sculpted Mustache Puffs over mouth
  ctx.fillStyle = '#633217';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-3.5, 5.5, 9.2, 5.2, -0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(11, 5.5, 9.4, 5.2, 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes (6 expressions!)
  if (expr === 'rindo') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-3.5, -5, 4.8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10.5, -5, 4.8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(-3, -5, 4.8, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(10.5, -5, 4.8, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const pxOff = expr === 'surpreso' ? 0 : 1.2;
    ctx.fillStyle = '#1b0d07';
    ctx.beginPath();
    ctx.ellipse(-3 + pxOff, -4.5, 2.6, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5 + pxOff, -4.5, 2.6, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glossy catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-2 + pxOff, -6.4, 1.3, 0, Math.PI * 2);
    ctx.arc(11.5 + pxOff, -6.4, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Thick Expressive Eyebrows
  ctx.strokeStyle = '#3d1c0c';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  if (expr === 'bravo' || expr === 'determinado') {
    ctx.beginPath();
    ctx.moveTo(-9, -12.5);
    ctx.lineTo(2, -9.2);
    ctx.moveTo(16.5, -12.5);
    ctx.lineTo(6, -9.2);
    ctx.stroke();
  } else if (expr === 'surpreso') {
    ctx.beginPath();
    ctx.arc(-3, -12, 5.2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10.5, -12, 5.2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-8.5, -11.5);
    ctx.quadraticCurveTo(-3, -14, 1.8, -11);
    ctx.moveTo(6, -11);
    ctx.quadraticCurveTo(10.8, -14, 16, -11.5);
    ctx.stroke();
  }

  // Big Iconic Bulbous Rosy Nose
  const noseGrad = ctx.createRadialGradient(4.5, -1, 1.2, 6.5, 1.5, 10);
  noseGrad.addColorStop(0, '#ffbcb0');
  noseGrad.addColorStop(0.55, '#f26a5e');
  noseGrad.addColorStop(1, '#bd3c39');
  ctx.fillStyle = noseGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(6.5, 1, 8.6, 7.1, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.beginPath();
  ctx.ellipse(4.2, -1.6, 2.8, 1.6, -0.32, 0, Math.PI * 2);
  ctx.fill();

  // Hurt impact stars circling head (faithful to Image 1 "Dano F2–F3"!)
  if (anim === 'hurt') {
    for (let s = 0; s < 3; s++) {
      const a = time * 8 + (s * Math.PI * 2) / 3;
      drawMiniStarFX(ctx, Math.cos(a) * 24, -24 + Math.sin(a) * 6, 6.2);
    }
  }

  ctx.restore(); // end head
  ctx.restore(); // end torso

  // 4. Front floating boot & glove
  drawBoot(ctx, frontBoot.x, frontBoot.y, frontBoot.a, 1.0, false);

  // Faithful golden punch crescent wave (Image 1 "Ataque F3"!)
  if (anim === 'attack' && punchProgress > 0.16 && punchProgress < 0.74) {
    ctx.save();
    const alpha = Math.sin(((punchProgress - 0.16) / 0.58) * Math.PI);
    ctx.strokeStyle = `rgba(255, 224, 66, ${alpha * 0.95})`;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(frontHand.x - 16, frontHand.y, 28, -0.82, 0.82);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(frontHand.x - 13, frontHand.y, 23, -0.65, 0.65);
    ctx.stroke();
    ctx.restore();
  }

  // Victory gleam rays around raised fist (Image 1 "Vitória F3–F4"!)
  if (anim === 'victory') {
    ctx.save();
    ctx.strokeStyle = '#ffe44d';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    const rays = [
      [frontHand.x - 4, frontHand.y - 18, frontHand.x - 10, frontHand.y - 28],
      [frontHand.x + 8, frontHand.y - 18, frontHand.x + 14, frontHand.y - 28],
      [frontHand.x + 18, frontHand.y - 8, frontHand.x + 28, frontHand.y - 13],
    ];
    for (const [x1, y1, x2, y2] of rays) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Helicopter glide sparkle ring
  if (anim === 'glide') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -66, 36, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawGlove(ctx, frontHand.x, frontHand.y, frontHand.a, frontHand.s, frontHand.pose, false);

  ctx.restore();
}

// Faithful mini portrait head for HUD lives badge & map HUD
export function drawBrunoPortrait(ctx, x, y, radius = 20) {
  ctx.save();
  ctx.translate(x, y);
  const s = radius / 22;
  ctx.scale(s, s);

  const bg = ctx.createRadialGradient(-5, -6, 2, 0, 0, 22);
  bg.addColorStop(0, '#78d2ff');
  bg.addColorStop(1, '#2678d9');
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#2d144a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 19.5, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#f6ae7c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -1, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-5, -10.5, 5, 2.4, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5a2b14';
  ctx.beginPath();
  ctx.arc(0, 6.5, 15.5, 0, Math.PI);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4a0f12';
  ctx.beginPath();
  ctx.arc(2.5, 8.5, 5.2, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(-3.2, -3.2, 3.6, 4.6, 0, 0, Math.PI * 2);
  ctx.ellipse(6.8, -3.2, 3.6, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1b0d07';
  ctx.beginPath();
  ctx.arc(-2.2, -3.2, 1.9, 0, Math.PI * 2);
  ctx.arc(7.8, -3.2, 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f26a5e';
  ctx.beginPath();
  ctx.ellipse(3.8, 1.5, 6.5, 5.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}
