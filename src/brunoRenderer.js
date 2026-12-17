// High-craft Rayman-style (limbless: floating hands & boots) renderer for "Bruno, o Aventureiro"
// Faithfully matches the uploaded concept art: shiny bald head, expressive brown beard,
// red & gold vest, iconic belt with gold buckle, big floating white cartoon gloves & chunky brown boots.

const INK = '#2b1208';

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

function drawBoot(ctx, x, y, angle, scale = 1, isBack = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Boot body
  const grad = ctx.createLinearGradient(0, -10, 0, 12);
  grad.addColorStop(0, isBack ? '#9d5321' : '#c26c2d');
  grad.addColorStop(0.65, isBack ? '#6f3612' : '#8d4618');
  grad.addColorStop(1, '#54260a');

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;

  ctx.beginPath();
  ctx.moveTo(-11, -9);
  ctx.lineTo(5, -9);
  ctx.quadraticCurveTo(9, -8, 10, -2);
  ctx.quadraticCurveTo(18, -1, 18, 6);
  ctx.quadraticCurveTo(18, 11, 11, 11);
  ctx.lineTo(-10, 11);
  ctx.quadraticCurveTo(-14, 10, -13, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Boot cuff
  ctx.fillStyle = isBack ? '#a8632d' : '#d5843c';
  roundedRect(ctx, -12, -12, 18, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Sole
  ctx.fillStyle = '#3c1b09';
  roundedRect(ctx, -13, 7, 30, 5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Specular shine on toe
  ctx.fillStyle = 'rgba(255, 224, 178, 0.45)';
  ctx.beginPath();
  ctx.ellipse(9, 2, 5, 2.6, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGlove(ctx, x, y, angle, scale = 1, pose = 'fist', isBack = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const grad = ctx.createRadialGradient(-3, -4, 2, 0, 0, 15);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.7, isBack ? '#dce0ef' : '#edf0fb');
  grad.addColorStop(1, isBack ? '#b5bdd6' : '#c8d0e8');

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  if (pose === 'open') {
    // Open waving cartoon glove
    ctx.beginPath();
    ctx.arc(0, 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Fingers
    const fingers = [
      [-8, -7, -0.45],
      [-3, -11, -0.15],
      [3, -11, 0.15],
      [8, -7, 0.45],
    ];
    for (const [fx, fy, fa] of fingers) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(fa);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Punchy / expressive Rayman fist
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Knuckle ridges
    ctx.beginPath();
    ctx.arc(4, -5, 4.2, -0.4, Math.PI * 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7, 1, 4, -0.6, Math.PI * 0.8);
    ctx.stroke();

    // Thumb tucked in
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-4, 5, 5.5, 4.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wrist cuff rim
    ctx.fillStyle = '#d9e0f5';
    ctx.beginPath();
    ctx.ellipse(-10, 0, 3.5, 7, 0, 0, Math.PI * 2);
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
    punchProgress = 0, // 0..1
  } = opts;

  ctx.save();
  ctx.translate(x, y);

  // Invincible rainbow aura when Star Power is active
  if (starPower) {
    const hue = (time * 360) % 360;
    const aura = ctx.createRadialGradient(0, -34 * scale, 6, 0, -34 * scale, 56 * scale);
    aura.addColorStop(0, `hsla(${hue}, 100%, 70%, 0.55)`);
    aura.addColorStop(0.6, `hsla(${(hue + 60) % 360}, 100%, 60%, 0.28)`);
    aura.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -34 * scale, 56 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(facing * scale * squashX, scale * squashY);

  // Determine animation kinematics (Rayman limbless offsets!)
  let bodyBob = 0;
  let bodyTilt = 0;
  let headBob = 0;
  let backBoot = { x: -10, y: -10, a: 0 };
  let frontBoot = { x: 11, y: -10, a: 0 };
  let backHand = { x: -24, y: -33, a: -0.2, pose: 'fist', s: 0.92 };
  let frontHand = { x: 24, y: -32, a: 0.2, pose: 'fist', s: 1.0 };
  let expr = expression || 'feliz';

  if (anim === 'idle') {
    const s = Math.sin(time * 4.5);
    bodyBob = s * 2.5;
    headBob = Math.sin(time * 4.5 - 0.4) * 2.2;
    backHand = { x: -25, y: -32 + Math.cos(time * 4.5) * 3.5, a: -0.25 + s * 0.1, pose: 'fist', s: 0.92 };
    frontHand = { x: 25, y: -33 - Math.cos(time * 4.5) * 3.5, a: 0.25 - s * 0.1, pose: 'fist', s: 1.0 };
    backBoot = { x: -10, y: -11, a: -0.05 };
    frontBoot = { x: 11, y: -11, a: 0.05 };
    expr = expression || 'feliz';
  } else if (anim === 'walk' || anim === 'run') {
    const speed = anim === 'run' ? 14 : 9.5;
    const amp = anim === 'run' ? 18 : 13;
    const p = time * speed;
    bodyBob = Math.abs(Math.sin(p)) * (anim === 'run' ? -6.5 : -4);
    bodyTilt = anim === 'run' ? 0.16 : 0.08;
    headBob = Math.sin(p * 2) * 2;

    backBoot = {
      x: -Math.sin(p) * amp - 2,
      y: -11 - Math.max(0, -Math.cos(p)) * (anim === 'run' ? 13 : 9),
      a: -Math.sin(p) * 0.45,
    };
    frontBoot = {
      x: Math.sin(p) * amp + 2,
      y: -11 - Math.max(0, Math.cos(p)) * (anim === 'run' ? 13 : 9),
      a: Math.sin(p) * 0.45,
    };
    backHand = {
      x: Math.sin(p) * (amp * 0.9) - 18,
      y: -34 + Math.cos(p) * 5,
      a: Math.sin(p) * 0.5,
      pose: 'fist',
      s: 0.92,
    };
    frontHand = {
      x: -Math.sin(p) * (amp * 0.9) + 20,
      y: -34 - Math.cos(p) * 5,
      a: -Math.sin(p) * 0.5,
      pose: 'fist',
      s: 1.02,
    };
    expr = expression || (anim === 'run' ? 'determinado' : 'feliz');
  } else if (anim === 'jump') {
    bodyBob = -5;
    bodyTilt = 0.08;
    backBoot = { x: -16, y: -8, a: 0.55 };
    frontBoot = { x: 14, y: -18, a: -0.42 };
    backHand = { x: -24, y: -32, a: -0.5, pose: 'fist', s: 0.92 };
    frontHand = { x: 24, y: -58, a: -0.35, pose: 'fist', s: 1.08 };
    expr = expression || 'feliz';
  } else if (anim === 'fall') {
    bodyBob = -2;
    bodyTilt = -0.05;
    const flap = Math.sin(time * 18) * 6;
    backBoot = { x: -13, y: -7 + flap * 0.3, a: 0.3 };
    frontBoot = { x: 13, y: -7 - flap * 0.3, a: -0.25 };
    backHand = { x: -29, y: -48 + flap, a: -0.7, pose: 'open', s: 0.95 };
    frontHand = { x: 29, y: -48 - flap, a: 0.7, pose: 'open', s: 1.0 };
    expr = expression || 'surpreso';
  } else if (anim === 'glide') {
    // Classic Rayman helicopter/hover glide!
    bodyBob = Math.sin(time * 22) * 2.5;
    bodyTilt = 0.06;
    const spin = time * 26;
    backBoot = { x: -10, y: -6 + Math.sin(time * 12) * 3, a: 0.25 };
    frontBoot = { x: 10, y: -6 - Math.sin(time * 12) * 3, a: -0.15 };
    backHand = { x: Math.cos(spin) * 28, y: -62 + Math.sin(spin) * 5, a: spin, pose: 'open', s: 0.95 };
    frontHand = { x: -Math.cos(spin) * 28, y: -62 - Math.sin(spin) * 5, a: -spin, pose: 'open', s: 1.0 };
    expr = expression || 'rindo';
  } else if (anim === 'attack') {
    // Rayman Telescopic Floating Fist Punch!
    const p = Math.max(0, Math.min(1, punchProgress));
    const thrust = p < 0.22 ? -14 * (p / 0.22) : p < 0.55 ? 58 * Math.sin(((p - 0.22) / 0.33) * (Math.PI / 2)) : 58 * (1 - (p - 0.55) / 0.45);
    bodyTilt = p < 0.22 ? -0.14 : 0.22 * (1 - p * 0.5);
    bodyBob = -2;
    backBoot = { x: -15, y: -11, a: 0.2 };
    frontBoot = { x: 14, y: -11, a: -0.15 };
    backHand = { x: -26, y: -32, a: -0.4, pose: 'fist', s: 0.92 };
    frontHand = {
      x: 22 + thrust,
      y: -36 + Math.sin(p * Math.PI) * -4,
      a: 0.05,
      pose: 'fist',
      s: 1.05 + Math.sin(p * Math.PI) * 0.35,
    };
    expr = expression || 'bravo';
  } else if (anim === 'hurt') {
    bodyTilt = -0.3;
    bodyBob = -6;
    backBoot = { x: -16, y: -14, a: 0.6 };
    frontBoot = { x: 16, y: -18, a: -0.6 };
    backHand = { x: -28, y: -50, a: -0.8, pose: 'open', s: 0.95 };
    frontHand = { x: 28, y: -50, a: 0.8, pose: 'open', s: 1.0 };
    expr = 'surpreso';
  } else if (anim === 'victory') {
    const hop = Math.abs(Math.sin(time * 7.5)) * 11;
    bodyBob = -hop;
    bodyTilt = Math.sin(time * 7.5) * 0.08;
    backBoot = { x: -12, y: -11 - hop * 0.3, a: -0.2 };
    frontBoot = { x: 13, y: -11 - hop * 0.5, a: 0.25 };
    backHand = { x: -26, y: -52 - hop * 0.5, a: -0.5, pose: 'open', s: 0.95 };
    frontHand = { x: 24, y: -62 - hop * 0.5, a: 0.35, pose: 'fist', s: 1.1 };
    expr = 'rindo';
  } else if (anim === 'menu') {
    // Iconic heroic mid-air leap from the concept art!
    const floatY = Math.sin(time * 3.2) * 8;
    bodyBob = floatY;
    bodyTilt = 0.06;
    backBoot = { x: -19, y: -4 + floatY * 0.6, a: 0.52 };
    frontBoot = { x: 17, y: -19 + floatY * 0.8, a: -0.45 };
    backHand = { x: -31, y: -32 + floatY * 0.7, a: -0.45, pose: 'open', s: 1.0 };
    frontHand = { x: 29, y: -58 + floatY * 0.9, a: -0.25, pose: 'fist', s: 1.1 };
    expr = 'rindo';
  }

  // Blinking when hurt
  if (hurtFlash && Math.floor(time * 24) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  // 1. Back floating glove & boot (drawn behind torso)
  drawGlove(ctx, backHand.x, backHand.y, backHand.a, backHand.s, backHand.pose, true);
  drawBoot(ctx, backBoot.x, backBoot.y, backBoot.a, 0.96, true);

  // 2. Torso (Red & Gold Adventurer Vest + Iconic Belt)
  ctx.save();
  ctx.translate(0, -32 + bodyBob);
  ctx.rotate(bodyTilt);

  // Subtle shadow under vest
  const vestGrad = ctx.createLinearGradient(0, -14, 0, 14);
  if (starPower) {
    const h = (time * 320) % 360;
    vestGrad.addColorStop(0, `hsl(${h}, 95%, 62%)`);
    vestGrad.addColorStop(1, `hsl(${(h + 45) % 360}, 90%, 46%)`);
  } else {
    vestGrad.addColorStop(0, '#dc3333');
    vestGrad.addColorStop(1, '#981a1e');
  }

  ctx.fillStyle = vestGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  roundedRect(ctx, -16, -12, 32, 24, 10);
  ctx.fill();
  ctx.stroke();

  // Gold vest trim (V-lapels)
  ctx.strokeStyle = '#ffd54a';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.lineTo(-4, 2);
  ctx.lineTo(-14, 7);
  ctx.moveTo(13, -10);
  ctx.lineTo(4, 2);
  ctx.lineTo(14, 7);
  ctx.stroke();

  // Belt
  ctx.fillStyle = '#5a2b10';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  roundedRect(ctx, -16.5, 4, 33, 7.5, 3);
  ctx.fill();
  ctx.stroke();

  // Iconic Gold Buckle
  ctx.fillStyle = '#ffd942';
  roundedRect(ctx, -5.5, 3, 11, 9.5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5a2b10';
  roundedRect(ctx, -2.5, 5.5, 5, 4.5, 1);
  ctx.fill();

  // 3. Head (Shiny Bald Head + Big Expressive Beard + Rosy Nose!)
  ctx.save();
  ctx.translate(0, -20 + headBob);

  // Back ear
  ctx.fillStyle = '#f2ab79';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-18, 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bald cranium
  const headGrad = ctx.createRadialGradient(-5, -12, 3, 0, -2, 24);
  headGrad.addColorStop(0, '#ffd8b5');
  headGrad.addColorStop(0.55, '#f6b180');
  headGrad.addColorStop(1, '#dd8d5d');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, -2, 19.5, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic Shiny Bald Highlight ("Careca brilhante"!)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-6, -13, 6.2, 3.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.ellipse(2, -15, 2.4, 1.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Full Expressive Brown Beard ("Barba cheia e expressiva")
  const beardGrad = ctx.createLinearGradient(0, 0, 0, 22);
  beardGrad.addColorStop(0, '#6a381d');
  beardGrad.addColorStop(1, '#3d1c0c');
  ctx.fillStyle = beardGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;

  ctx.beginPath();
  ctx.moveTo(-18.5, 1);
  ctx.quadraticCurveTo(-21, 14, -10, 19);
  ctx.quadraticCurveTo(-3, 23, 3, 22.5);
  ctx.quadraticCurveTo(13, 21.5, 18.5, 13.5);
  ctx.quadraticCurveTo(22, 6, 18.5, -1);
  ctx.quadraticCurveTo(12, 3, 4, 2);
  ctx.quadraticCurveTo(-6, 3, -18.5, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Beard tuft lines
  ctx.strokeStyle = '#8b4d2b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, 14);
  ctx.quadraticCurveTo(-7, 18, -4, 16);
  ctx.moveTo(7, 15);
  ctx.quadraticCurveTo(10, 18, 13, 14);
  ctx.stroke();

  // Mouth inside beard
  if (expr === 'feliz' || expr === 'rindo') {
    ctx.fillStyle = '#4e1212';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(3, 9, expr === 'rindo' ? 7.2 : 5.8, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tongue
    ctx.fillStyle = '#ff6b7a';
    ctx.beginPath();
    ctx.ellipse(3.5, 13.2, 4.2, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expr === 'surpreso') {
    ctx.fillStyle = '#4e1212';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(4, 11, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'bravo') {
    // Gritted determined teeth
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundedRect(ctx, -3, 8, 12, 5.5, 2.5);
    ctx.fill();
    ctx.stroke();
  } else {
    // Determinado / neutro smirk
    ctx.strokeStyle = '#ffcfb3';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-1, 10);
    ctx.quadraticCurveTo(4, 12, 9, 9.5);
    ctx.stroke();
  }

  // Mustache puffs over mouth
  ctx.fillStyle = '#5a2d15';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(-3, 5.5, 8, 4.6, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(10, 5.5, 8.2, 4.6, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  if (expr === 'rindo') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-3, -4.5, 4.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9.5, -4.5, 4.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    // White sclera
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(-2.5, -4.5, 4.2, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(9.5, -4.5, 4.2, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupils
    const pxOff = expr === 'surpreso' ? 0 : 1.1;
    ctx.fillStyle = '#1c0f08';
    ctx.beginPath();
    ctx.ellipse(-2.5 + pxOff, -4, 2.2, 3.1, 0, 0, Math.PI * 2);
    ctx.ellipse(9.5 + pxOff, -4, 2.2, 3.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-1.7 + pxOff, -5.6, 1.1, 0, Math.PI * 2);
    ctx.arc(10.3 + pxOff, -5.6, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive thick eyebrows
  ctx.strokeStyle = '#3c1b0b';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  if (expr === 'bravo' || expr === 'determinado') {
    ctx.beginPath();
    ctx.moveTo(-8, -11.5);
    ctx.lineTo(1.5, -8.5);
    ctx.moveTo(14.5, -11.5);
    ctx.lineTo(5.5, -8.5);
    ctx.stroke();
  } else if (expr === 'surpreso') {
    ctx.beginPath();
    ctx.arc(-3, -11, 4.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9.5, -11, 4.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-7.5, -10.5);
    ctx.quadraticCurveTo(-2.5, -12.5, 1.5, -10);
    ctx.moveTo(5.5, -10);
    ctx.quadraticCurveTo(9.5, -12.5, 14.5, -10.5);
    ctx.stroke();
  }

  // Iconic Big Rosy Bulbous Nose
  const noseGrad = ctx.createRadialGradient(4.5, -1, 1, 6, 1.5, 9);
  noseGrad.addColorStop(0, '#ffae9e');
  noseGrad.addColorStop(0.55, '#f26f63');
  noseGrad.addColorStop(1, '#c84540');
  ctx.fillStyle = noseGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(6, 1, 7.6, 6.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Nose gleam
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.ellipse(4, -1.3, 2.5, 1.4, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end head
  ctx.restore(); // end torso

  // 4. Front floating boot & glove
  drawBoot(ctx, frontBoot.x, frontBoot.y, frontBoot.a, 1.0, false);

  // Golden punch smear arc during Rayman punch!
  if (anim === 'attack' && punchProgress > 0.18 && punchProgress < 0.72) {
    ctx.save();
    const alpha = Math.sin(((punchProgress - 0.18) / 0.54) * Math.PI);
    ctx.strokeStyle = `rgba(255, 224, 72, ${alpha * 0.9})`;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(frontHand.x - 14, frontHand.y, 24, -0.75, 0.75);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(frontHand.x - 12, frontHand.y, 20, -0.6, 0.6);
    ctx.stroke();
    ctx.restore();
  }

  // Helicopter glide sparkle ring
  if (anim === 'glide') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -62, 34, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawGlove(ctx, frontHand.x, frontHand.y, frontHand.a, frontHand.s, frontHand.pose, false);

  ctx.restore();
}

// Mini portrait head for HUD lives icon & map badge
export function drawBrunoPortrait(ctx, x, y, radius = 20) {
  ctx.save();
  ctx.translate(x, y);
  const s = radius / 22;
  ctx.scale(s, s);

  // Circular badge frame
  ctx.fillStyle = '#47a9ff';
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

  // Mini head
  ctx.fillStyle = '#f6b180';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -1, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bald shine
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(-5, -10, 4.5, 2.2, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Beard
  ctx.fillStyle = '#5a2d15';
  ctx.beginPath();
  ctx.arc(0, 6, 15, 0, Math.PI);
  ctx.fill();
  ctx.stroke();

  // Smile
  ctx.fillStyle = '#4e1212';
  ctx.beginPath();
  ctx.arc(2, 8, 5, 0, Math.PI);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(-3, -3, 3.3, 4.2, 0, 0, Math.PI * 2);
  ctx.ellipse(6.5, -3, 3.3, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c0f08';
  ctx.beginPath();
  ctx.arc(-2, -3, 1.8, 0, Math.PI * 2);
  ctx.arc(7.5, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Rosy nose
  ctx.fillStyle = '#f26f63';
  ctx.beginPath();
  ctx.ellipse(3.5, 1.5, 6, 4.8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}
