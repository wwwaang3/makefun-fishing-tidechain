/**
 * Multi-layer Canvas 2D anatomical species painter across 10 silhouettes:
 * salmonid, billfish, flat_ray, eel_oar, deep_angler, tuna_pelagic,
 * sturgeon, reef_snapper, koi_carp, coelacanth.
 */

function paintBodyContour(ctx, morph, L, H, bend) {
  ctx.beginPath();
  if (morph === 'billfish') {
    ctx.moveTo(L * 0.72, -H * 0.04); // elongated bill tip
    ctx.quadraticCurveTo(L * 0.42, -H * 0.14, L * 0.14, -H * 0.38);
    ctx.quadraticCurveTo(-L * 0.14, -H * 0.46, -L * 0.48, -H * 0.14 + bend * 0.5);
    ctx.lineTo(-L * 0.56, -H * 0.08 + bend);
    ctx.lineTo(-L * 0.56, H * 0.08 + bend);
    ctx.lineTo(-L * 0.46, H * 0.14 + bend * 0.5);
    ctx.quadraticCurveTo(-L * 0.08, H * 0.42, L * 0.22, H * 0.24);
    ctx.quadraticCurveTo(L * 0.38, H * 0.12, L * 0.72, -H * 0.02);
  } else if (morph === 'flat_ray') {
    ctx.moveTo(L * 0.48, 0);
    ctx.quadraticCurveTo(L * 0.16, -H * 0.72, -L * 0.18, -H * 0.68);
    ctx.quadraticCurveTo(-L * 0.36, -H * 0.2, -L * 0.62, -H * 0.05 + bend);
    ctx.lineTo(-L * 0.62, H * 0.05 + bend);
    ctx.quadraticCurveTo(-L * 0.36, H * 0.2, -L * 0.18, H * 0.68);
    ctx.quadraticCurveTo(L * 0.16, H * 0.72, L * 0.48, 0);
  } else if (morph === 'eel_oar') {
    ctx.moveTo(L * 0.54, -H * 0.16);
    ctx.bezierCurveTo(L * 0.24, -H * 0.38, -L * 0.14, -H * 0.34 - bend * 0.4, -L * 0.64, -H * 0.08 + bend);
    ctx.lineTo(-L * 0.68, H * 0.04 + bend);
    ctx.bezierCurveTo(-L * 0.14, H * 0.28 - bend * 0.4, L * 0.24, H * 0.34, L * 0.54, H * 0.16);
    ctx.quadraticCurveTo(L * 0.6, 0, L * 0.54, -H * 0.16);
  } else if (morph === 'deep_angler') {
    ctx.moveTo(L * 0.44, -H * 0.08);
    ctx.quadraticCurveTo(L * 0.24, -H * 0.72, -L * 0.14, -H * 0.54);
    ctx.quadraticCurveTo(-L * 0.36, -H * 0.3, -L * 0.52, -H * 0.12 + bend * 0.7);
    ctx.lineTo(-L * 0.52, H * 0.14 + bend * 0.7);
    ctx.quadraticCurveTo(-L * 0.22, H * 0.54, L * 0.22, H * 0.62);
    ctx.quadraticCurveTo(L * 0.48, H * 0.44, L * 0.5, H * 0.16);
    ctx.lineTo(L * 0.25, H * 0.06); // wide abyssal gape
    ctx.lineTo(L * 0.44, -H * 0.08);
  } else if (morph === 'tuna_pelagic') {
    ctx.moveTo(L * 0.52, 0);
    ctx.quadraticCurveTo(L * 0.24, -H * 0.52, -L * 0.14, -H * 0.46);
    ctx.quadraticCurveTo(-L * 0.38, -H * 0.22, -L * 0.52, -H * 0.07 + bend * 0.6);
    ctx.lineTo(-L * 0.52, H * 0.07 + bend * 0.6);
    ctx.quadraticCurveTo(-L * 0.38, H * 0.22, -L * 0.14, H * 0.46);
    ctx.quadraticCurveTo(L * 0.24, H * 0.52, L * 0.52, 0);
  } else if (morph === 'sturgeon') {
    ctx.moveTo(L * 0.58, H * 0.04);
    ctx.quadraticCurveTo(L * 0.34, -H * 0.36, -L * 0.08, -H * 0.4);
    ctx.lineTo(-L * 0.54, -H * 0.12 + bend * 0.8);
    ctx.lineTo(-L * 0.54, H * 0.12 + bend * 0.8);
    ctx.quadraticCurveTo(-L * 0.08, H * 0.34, L * 0.34, H * 0.24);
  } else if (morph === 'reef_snapper') {
    ctx.moveTo(L * 0.48, 0);
    ctx.quadraticCurveTo(L * 0.2, -H * 0.62, -L * 0.14, -H * 0.52);
    ctx.lineTo(-L * 0.46, -H * 0.16 + bend * 0.6);
    ctx.lineTo(-L * 0.46, H * 0.16 + bend * 0.6);
    ctx.quadraticCurveTo(-L * 0.14, H * 0.52, L * 0.2, H * 0.56);
  } else if (morph === 'coelacanth') {
    ctx.moveTo(L * 0.5, -H * 0.04);
    ctx.quadraticCurveTo(L * 0.2, -H * 0.54, -L * 0.2, -H * 0.44);
    ctx.lineTo(-L * 0.52, -H * 0.18 + bend * 0.6);
    ctx.lineTo(-L * 0.52, H * 0.18 + bend * 0.6);
    ctx.quadraticCurveTo(-L * 0.2, H * 0.46, L * 0.2, H * 0.48);
  } else {
    ctx.moveTo(L * 0.52, 0);
    ctx.quadraticCurveTo(L * 0.22, -H * 0.48, -L * 0.12, -H * 0.4);
    ctx.quadraticCurveTo(-L * 0.36, -H * 0.22, -L * 0.5, -H * 0.1 + bend * 0.7);
    ctx.lineTo(-L * 0.5, H * 0.1 + bend * 0.7);
    ctx.quadraticCurveTo(-L * 0.36, H * 0.22, -L * 0.12, H * 0.4);
    ctx.quadraticCurveTo(L * 0.22, H * 0.48, L * 0.52, 0);
  }
  ctx.closePath();
}

function paintTailAndFins(ctx, morph, L, H, bend, colors, isSilhouette) {
  ctx.save();
  ctx.fillStyle = isSilhouette ? '#182436' : colors.accent;
  ctx.strokeStyle = isSilhouette ? '#273850' : colors.dorsal;
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  if (morph === 'billfish' || morph === 'tuna_pelagic') {
    ctx.moveTo(-L * 0.52, bend * 0.6);
    ctx.lineTo(-L * 0.78, -H * 0.58 + bend * 1.1);
    ctx.quadraticCurveTo(-L * 0.62, bend * 0.9, -L * 0.58, bend * 0.7);
    ctx.lineTo(-L * 0.78, H * 0.58 + bend * 1.1);
  } else if (morph === 'sturgeon') {
    ctx.moveTo(-L * 0.5, bend * 0.8);
    ctx.lineTo(-L * 0.8, -H * 0.64 + bend * 1.2);
    ctx.lineTo(-L * 0.6, bend * 0.9);
    ctx.lineTo(-L * 0.7, H * 0.28 + bend);
  } else if (morph === 'coelacanth') {
    ctx.moveTo(-L * 0.48, -H * 0.16 + bend * 0.6);
    ctx.quadraticCurveTo(-L * 0.72, -H * 0.4 + bend, -L * 0.78, bend);
    ctx.quadraticCurveTo(-L * 0.72, H * 0.4 + bend, -L * 0.48, H * 0.16 + bend * 0.6);
  } else if (morph === 'eel_oar') {
    ctx.moveTo(-L * 0.58, -H * 0.1 + bend);
    ctx.lineTo(-L * 0.84, -H * 0.24 + bend * 1.2);
    ctx.lineTo(-L * 0.84, H * 0.24 + bend * 1.2);
  } else {
    ctx.moveTo(-L * 0.46, bend * 0.7);
    ctx.lineTo(-L * 0.72, -H * 0.42 + bend);
    ctx.quadraticCurveTo(-L * 0.58, bend * 0.8, -L * 0.72, H * 0.42 + bend);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  if (morph === 'billfish') {
    ctx.moveTo(L * 0.16, -H * 0.36);
    ctx.quadraticCurveTo(L * 0.04, -H * 1.05, -L * 0.26, -H * 0.52);
    ctx.lineTo(-L * 0.32, -H * 0.25);
    ctx.closePath();
  } else if (morph === 'eel_oar') {
    ctx.moveTo(L * 0.36, -H * 0.22);
    ctx.quadraticCurveTo(L * 0.18, -H * 0.82, -L * 0.38, -H * 0.22 + bend * 0.6);
    ctx.closePath();
  } else if (morph !== 'flat_ray') {
    ctx.moveTo(L * 0.12, -H * 0.42);
    ctx.lineTo(-L * 0.04, -H * 0.78);
    ctx.lineTo(-L * 0.22, -H * 0.38);
    ctx.closePath();
  }
  ctx.fill();

  if (!isSilhouette && morph !== 'flat_ray') {
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 0.8;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.5, bend * 0.65);
      ctx.lineTo(-L * 0.73, i * H * 0.14 + bend);
      ctx.stroke();
    }
  }

  ctx.fillStyle = isSilhouette ? '#182436' : colors.belly;
  ctx.globalAlpha = isSilhouette ? 1 : 0.86;
  ctx.beginPath();
  ctx.moveTo(L * 0.12, H * 0.14);
  ctx.quadraticCurveTo(-L * 0.04, H * 0.58, -L * 0.18, H * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintSpeciesPattern(ctx, species, L, H) {
  ctx.save();
  ctx.globalAlpha = 0.44;
  const pat = species.pattern;
  if (pat === 'tiger' || pat === 'bars') {
    ctx.strokeStyle = species.colors.dorsal;
    ctx.lineWidth = pat === 'tiger' ? 2.8 : 3.4;
    for (let i = -3; i <= 2; i++) {
      const bx = i * L * 0.11;
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.36);
      ctx.quadraticCurveTo(bx - L * 0.03, 0, bx + L * 0.01, H * 0.24);
      ctx.stroke();
    }
  } else if (pat === 'spots' || pat === 'dots' || pat === 'koi') {
    ctx.fillStyle = pat === 'koi' ? species.colors.dorsal : species.colors.accent;
    for (let i = 0; i < 8; i++) {
      const sx = L * (0.22 - i * 0.08);
      const sy = ((i % 2 === 0 ? -1 : 1) * H * 0.14) - H * 0.08;
      ctx.beginPath();
      ctx.arc(sx, sy, pat === 'koi' ? H * 0.13 : H * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pat === 'stripe' || pat === 'iridescent') {
    ctx.strokeStyle = species.colors.accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(L * 0.32, -H * 0.04);
    ctx.quadraticCurveTo(0, -H * 0.12, -L * 0.42, 0);
    ctx.stroke();
  } else if (pat === 'scutes') {
    ctx.fillStyle = species.colors.accent;
    for (let i = 0; i < 6; i++) {
      const sx = L * (0.24 - i * 0.11);
      ctx.beginPath();
      ctx.moveTo(sx, -H * 0.36);
      ctx.lineTo(sx - L * 0.04, -H * 0.24);
      ctx.lineTo(sx + L * 0.04, -H * 0.24);
      ctx.closePath();
      ctx.fill();
    }
  } else if (pat === 'glow_dots') {
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = species.colors.accent;
    for (let i = 0; i < 6; i++) {
      const gx = L * (0.22 - i * 0.1);
      const gy = H * 0.12 + (i % 2) * H * 0.1;
      ctx.beginPath();
      ctx.arc(gx, gy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawAnatomicalFish(ctx, species, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    dir = 1,
    angle = 0,
    swimPhase = 0,
    alpha = 1,
    isSilhouette = false,
  } = opts;

  const baseL = species.tier === 'apex' ? 148 : species.tier === 'mid' ? 92 : 52;
  const L = baseL * scale;
  const H = (species.morph === 'flat_ray' ? L * 0.48 : species.morph === 'eel_oar' ? L * 0.24 : L * 0.38);
  const bend = Math.sin(swimPhase) * H * 0.18;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  paintTailAndFins(ctx, species.morph, L, H, bend, species.colors, isSilhouette);

  paintBodyContour(ctx, species.morph, L, H, bend);
  if (isSilhouette) {
    ctx.fillStyle = '#182436';
    ctx.fill();
    ctx.strokeStyle = '#2d415c';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    const grad = ctx.createLinearGradient(0, -H * 0.48, 0, H * 0.48);
    grad.addColorStop(0, species.colors.dorsal);
    grad.addColorStop(0.55, species.colors.accent);
    grad.addColorStop(1, species.colors.belly);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    paintSpeciesPattern(ctx, species, L, H);
    ctx.restore();

    ctx.strokeStyle = 'rgba(10, 20, 34, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  if (species.morph === 'deep_angler' && !isSilhouette) {
    ctx.save();
    ctx.strokeStyle = '#57e6ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(L * 0.14, -H * 0.58);
    ctx.quadraticCurveTo(L * 0.44, -H * 1.05, L * 0.64, -H * 0.26);
    ctx.stroke();

    const escaX = L * 0.64;
    const escaY = -H * 0.26;
    const glow = ctx.createRadialGradient(escaX, escaY, 2, escaX, escaY, L * 0.24);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.32, '#5cf2ff');
    glow.addColorStop(1, 'rgba(90, 240, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(escaX, escaY, L * 0.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#2d1c4d';
    ctx.lineWidth = 0.7;
    for (let t = 0; t < 5; t++) {
      const tx = L * (0.28 + t * 0.042);
      ctx.beginPath();
      ctx.moveTo(tx, H * 0.2);
      ctx.lineTo(tx - 1.8, H * 0.02);
      ctx.lineTo(tx + 2.2, H * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (!isSilhouette) {
    ctx.strokeStyle = 'rgba(18, 30, 44, 0.52)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(L * 0.19, 0, H * 0.24, -0.8, 0.9);
    ctx.stroke();

    const eyeX = species.morph === 'billfish' ? L * 0.3 : L * 0.34;
    const eyeY = -H * 0.1;
    const eyeR = Math.max(2.3, H * 0.11);
    ctx.fillStyle = '#ffe59c';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c1624';
    ctx.beginPath();
    ctx.arc(eyeX + eyeR * 0.15, eyeY, eyeR * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX - eyeR * 0.18, eyeY - eyeR * 0.2, eyeR * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintSpeciesPortrait(canvas, species, isSilhouette = false) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const baseL = species.tier === 'apex' ? 148 : species.tier === 'mid' ? 92 : 52;
  const targetSpan = w * 0.66;
  const scale = Math.min(1.6, Math.max(0.28, targetSpan / (baseL * 1.4)));
  drawAnatomicalFish(ctx, species, {
    x: w * 0.48,
    y: h * 0.54,
    scale,
    dir: 1,
    angle: -0.06,
    swimPhase: 0.4,
    isSilhouette,
  });
}
