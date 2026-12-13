/**
 * 3-Strata Cutaway Underwater Renderer:
 * Undulating surface film, shimmering Thermocline (6m) & Abyss (18m) ribbons,
 * light shafts, kelp/ruin silhouettes, swimming/hunting fish, airborne Breach Jump
 * splash plumes, and tension-colored catenary fishing line.
 */

import { HORIZON_Y, VIEW_H, VIEW_W, WATER_H } from './castTrajectoryPhysics.js';
import { lineEntryPoint, tensionLineColor } from './lineTensionAndDrag.js';
import { TELL_STATES } from './readTheFishTells.js';
import { drawAnatomicalFish } from './speciesAnatomyPainter.js';

function drawSunMoonPath(ctx, tide, wavePhase) {
  const sx = VIEW_W * tide.sun.xRatio;
  ctx.save();
  ctx.fillStyle = tide.sun.isMoon ? 'rgba(224, 240, 255, 0.28)' : 'rgba(255, 224, 152, 0.34)';
  for (let i = 0; i < 12; i++) {
    const py = HORIZON_Y + 4 + i * 3.4;
    const width = 46 - i * 2.5 + Math.sin(wavePhase * 1.4 + i) * 6;
    const offset = Math.sin(wavePhase + i * 0.7) * 5;
    ctx.fillRect(sx - width * 0.5 + offset, py, Math.max(8, width), 1.8);
  }
  ctx.restore();
}

function drawSeabedFloraAndRuins(ctx, water, clock) {
  ctx.save();
  // Rocky seabed floor contour
  ctx.fillStyle = '#071422';
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  ctx.lineTo(0, VIEW_H - 36);
  ctx.quadraticCurveTo(220, VIEW_H - 54, 440, VIEW_H - 30);
  ctx.quadraticCurveTo(720, VIEW_H - 60, 980, VIEW_H - 32);
  ctx.quadraticCurveTo(1160, VIEW_H - 52, VIEW_W, VIEW_H - 28);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();

  // Kelp towers scaled by water.kelpDensity
  const kelpCount = Math.round(14 * water.kelpDensity);
  for (let i = 0; i < kelpCount; i++) {
    const kx = 120 + ((i * 97) % (VIEW_W - 180));
    const kh = 110 + ((i * 53) % 190);
    const sway = Math.sin(clock.simTime * 1.2 + i) * 16;
    ctx.strokeStyle = 'rgba(42, 138, 108, 0.42)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(kx, VIEW_H - 24);
    ctx.bezierCurveTo(kx + sway * 0.5, VIEW_H - kh * 0.4, kx - sway, VIEW_H - kh * 0.75, kx + sway * 0.8, VIEW_H - kh);
    ctx.stroke();

    ctx.fillStyle = 'rgba(54, 162, 122, 0.34)';
    for (let lf = 1; lf <= 4; lf++) {
      const ly = VIEW_H - (kh * lf) / 5;
      ctx.beginPath();
      ctx.ellipse(kx + sway * (lf * 0.16) + 8, ly, 11, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sunken ruins if present
  if (water.ruinDensity > 0.15) {
    ctx.fillStyle = 'rgba(28, 46, 66, 0.55)';
    ctx.fillRect(580, VIEW_H - 130, 22, 102);
    ctx.fillRect(670, VIEW_H - 115, 22, 88);
    ctx.fillRect(568, VIEW_H - 140, 136, 16);
  }

  // Bioluminescent plankton specks
  if (water.bioGlow > 0.25) {
    ctx.fillStyle = water.palette.tint;
    for (let i = 0; i < 24; i++) {
      const bx = ((i * 157 + clock.simTime * 11) % (VIEW_W - 40)) + 20;
      const by = HORIZON_Y + 90 + ((i * 71) % (WATER_H - 110));
      ctx.globalAlpha = 0.28 + 0.42 * Math.abs(Math.sin(clock.simTime * 1.8 + i));
      ctx.beginPath();
      ctx.arc(bx, by, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawStrataBoundaries(ctx, water) {
  const yTherm = HORIZON_Y + WATER_H * 0.285;
  const yAbyss = HORIZON_Y + WATER_H * 0.625;

  ctx.save();
  ctx.setLineDash([7, 9]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(164, 232, 240, 0.24)';
  ctx.beginPath();
  ctx.moveTo(0, yTherm);
  ctx.lineTo(VIEW_W, yTherm);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(130, 178, 245, 0.24)';
  ctx.beginPath();
  ctx.moveTo(0, yAbyss);
  ctx.lineTo(VIEW_W, yAbyss);
  ctx.stroke();
  ctx.setLineDash([]);

  // Minimal far-right edge strata tick labels
  ctx.font = '600 10px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(218, 244, 250, 0.56)';
  ctx.fillText('0m SURFACE', VIEW_W - 14, HORIZON_Y + 16);
  ctx.fillText('6m THERMOCLINE', VIEW_W - 14, yTherm - 6);
  ctx.fillText('18m ABYSSAL DROP', VIEW_W - 14, yAbyss - 6);
  ctx.fillText(`${water.maxDepthM}m SEABED`, VIEW_W - 14, VIEW_H - 12);
  ctx.restore();
}

function drawSurfaceWaveFilm(ctx, water, tide, clock) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  const amp = 2.6 * tide.waveHeight;
  for (let x = 0; x <= VIEW_W; x += 24) {
    const wy = HORIZON_Y + Math.sin(x * 0.015 + clock.wavePhase) * amp + Math.cos(x * 0.032 - clock.wavePhase * 0.7) * amp * 0.5;
    ctx.lineTo(x, wy);
  }
  ctx.strokeStyle = water.palette.tint;
  ctx.lineWidth = 2.6;
  ctx.globalAlpha = 0.75;
  ctx.stroke();
  ctx.restore();
}

function drawLureOrLiveBait(ctx, cast, gearProfile, liveBait, clock) {
  if (cast.phase === 'ready') return;
  const x = cast.lureX;
  const y = cast.lureY;

  ctx.save();
  if (cast.phase === 'in_water') {
    const glowR = gearProfile.glowRadius;
    const aura = ctx.createRadialGradient(x, y, 2, x, y, glowR);
    aura.addColorStop(0, liveBait ? 'rgba(255, 224, 130, 0.45)' : 'rgba(130, 240, 255, 0.35)');
    aura.addColorStop(1, 'rgba(130, 240, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  if (liveBait) {
    drawAnatomicalFish(ctx, {
      id: liveBait.speciesId,
      name: liveBait.name,
      morph: liveBait.morph,
      tier: 'forage',
      colors: liveBait.colors,
      pattern: liveBait.pattern,
    }, { x, y, scale: 0.45, dir: -1, swimPhase: clock.simTime * 8 });
  } else {
    ctx.fillStyle = gearProfile.lure.color;
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(x - 4, y + 4, 3, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBreachSplashPlume(ctx, x, yHorizon, intensity = 1) {
  ctx.save();
  const baseW = 92 * intensity;
  const plumeH = 78 * intensity;

  const foamGrad = ctx.createRadialGradient(x, yHorizon, 6, x, yHorizon - 10, baseW);
  foamGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  foamGrad.addColorStop(0.45, 'rgba(214, 246, 255, 0.65)');
  foamGrad.addColorStop(1, 'rgba(214, 246, 255, 0)');
  ctx.fillStyle = foamGrad;
  ctx.beginPath();
  ctx.ellipse(x, yHorizon + 2, baseW, 18 * intensity, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapered frothy splash curtains (narrowing gracefully to misty tips)
  const plumes = [
    [-0.48, -0.52, -0.72, -0.56, 16],
    [-0.18, -0.44, -0.22, -0.96, 22],
    [0.08, -0.46, 0.14, -1.02, 24],
    [0.34, -0.5, 0.56, -0.68, 18],
  ];
  for (const [sx, cpY, ex, tipY, rootW] of plumes) {
    const rx = x + sx * baseW * 0.52;
    const tx = x + ex * baseW * 0.72;
    const ty = yHorizon + tipY * plumeH;
    const g = ctx.createLinearGradient(rx, yHorizon, tx, ty);
    g.addColorStop(0, 'rgba(250, 253, 255, 0.88)');
    g.addColorStop(0.7, 'rgba(230, 248, 255, 0.48)');
    g.addColorStop(1, 'rgba(230, 248, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(rx - rootW * 0.5, yHorizon + 2);
    ctx.quadraticCurveTo((rx + tx) * 0.5 - rootW * 0.25, yHorizon + cpY * plumeH, tx, ty);
    ctx.quadraticCurveTo((rx + tx) * 0.5 + rootW * 0.25, yHorizon + cpY * plumeH, rx + rootW * 0.5, yHorizon + 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFishingLine(ctx, rodGeo, targetX, targetY, color, isTaut) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = isTaut ? 2.2 : 1.5;
  ctx.shadowColor = color;
  ctx.shadowBlur = isTaut ? 6 : 0;

  const entry = lineEntryPoint(rodGeo.tip, targetX, targetY);
  ctx.beginPath();
  ctx.moveTo(rodGeo.tip.x, rodGeo.tip.y);
  if (entry) {
    const sag = isTaut ? 6 : 22;
    ctx.quadraticCurveTo((rodGeo.tip.x + entry.x) * 0.5, (rodGeo.tip.y + entry.y) * 0.5 + sag, entry.x, entry.y);
    ctx.lineTo(targetX, targetY);
  } else {
    // Airborne Breach: crisp taut line straight to leaping fish jaw!
    const midX = (rodGeo.tip.x + targetX) * 0.5;
    const midY = (rodGeo.tip.y + targetY) * 0.5 + 14;
    ctx.quadraticCurveTo(midX, midY, targetX, targetY);
  }
  ctx.stroke();

  if (entry) {
    ctx.fillStyle = 'rgba(255, 248, 224, 0.8)';
    ctx.beginPath();
    ctx.ellipse(entry.x, entry.y, 12, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderCutawayWater(ctx, state, rodGeo) {
  const { water, tide, clock, cast, bite, fight, tensionState, gearProfile, liveBait } = state;

  // 1. Cutaway ocean depth gradient (clipped strictly below horizon)
  const waterGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, VIEW_H);
  waterGrad.addColorStop(0, water.palette.top);
  waterGrad.addColorStop(0.45, water.palette.mid);
  waterGrad.addColorStop(1, water.palette.deep);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, HORIZON_Y, VIEW_W, WATER_H);

  // 2. Volumetric light shafts
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const rx = 280 + i * 210 + Math.sin(clock.simTime * 0.4 + i) * 18;
    const shaft = ctx.createLinearGradient(rx, HORIZON_Y, rx + 90, HORIZON_Y + 320);
    shaft.addColorStop(0, tide.sun.isMoon ? 'rgba(180, 215, 255, 0.08)' : 'rgba(255, 244, 200, 0.13)');
    shaft.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(rx - 22, HORIZON_Y);
    ctx.lineTo(rx + 42, HORIZON_Y);
    ctx.lineTo(rx + 145, HORIZON_Y + 340);
    ctx.lineTo(rx + 36, HORIZON_Y + 340);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  drawSunMoonPath(ctx, tide, clock.wavePhase);
  drawSeabedFloraAndRuins(ctx, water, clock);
  drawStrataBoundaries(ctx, water);

  // 3. Underwater bubbles
  ctx.save();
  for (const b of clock.bubbles) {
    const alpha = Math.max(0, 1 - b.life / b.maxLife);
    ctx.strokeStyle = `rgba(220, 248, 255, ${alpha * 0.7})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Dotted cast trajectory preview in sky
  if (cast.trajectoryPoints.length > 1) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 242, 200, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    cast.trajectoryPoints.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 5. Ambient fish
  for (const af of bite.ambientFish) {
    drawAnatomicalFish(ctx, af.species, {
      x: af.x,
      y: af.y,
      scale: af.scale,
      dir: af.dir,
      swimPhase: af.phase,
      alpha: 0.88,
    });
  }

  // 6. Stalking / Biting predator + wake streak
  if (bite.stalker && !fight.active) {
    const s = bite.stalker;
    if (bite.isLiveBaitAmbush) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 232, 165, 0.52)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x - s.dir * 38, s.y + 8);
      ctx.lineTo(s.x - s.dir * 115, s.y + 42);
      ctx.stroke();
      ctx.restore();
    }
    drawAnatomicalFish(ctx, s.species, {
      x: s.x,
      y: s.y,
      scale: s.scale,
      dir: s.dir,
      angle: s.angle,
      swimPhase: clock.simTime * 11,
    });
  }

  // 7. Lure / Live-bait & passive cast line
  if (!fight.active) {
    drawLureOrLiveBait(ctx, cast, gearProfile, liveBait, clock);
    if (cast.phase === 'airborne' || cast.phase === 'in_water') {
      drawFishingLine(ctx, rodGeo, cast.lureX, cast.lureY, gearProfile.line.color, false);
    }
  }

  // 8. Surface wave film & concentric ripple rings
  drawSurfaceWaveFilm(ctx, water, tide, clock);
  ctx.save();
  for (const r of clock.ripples) {
    const alpha = Math.max(0, 1 - r.life / r.maxLife);
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = alpha * 0.82;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 9. Active hooked fish (underwater OR airborne Breach Jump!)
  if (fight.active && fight.species) {
    if (fight.tell === TELL_STATES.BREACH) {
      drawBreachSplashPlume(ctx, fight.x, HORIZON_Y, fight.species.tier === 'apex' ? 1.25 : 0.95);
    } else if (fight.tell === TELL_STATES.SURGE) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 108, 92, 0.62)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(fight.x - fight.fishDir * 44, fight.y);
      ctx.lineTo(fight.x - fight.fishDir * 130, fight.y - 12);
      ctx.stroke();
      ctx.restore();
    }

    const fishScale = fight.species.tier === 'apex' ? 1.45 : fight.species.tier === 'mid' ? 1.05 : 0.78;
    drawAnatomicalFish(ctx, fight.species, {
      x: fight.x,
      y: fight.y,
      scale: fishScale,
      dir: fight.fishDir,
      angle: fight.fishAngle,
      swimPhase: fight.swimPhase,
    });

    const jawDist = fight.species.tier === 'apex' ? (fight.species.morph === 'billfish' ? 86 : 74) : 48;
    const jawOffsetX = Math.cos(fight.fishAngle) * jawDist * fight.fishDir;
    const jawOffsetY = Math.sin(fight.fishAngle) * jawDist;
    drawFishingLine(
      ctx,
      rodGeo,
      fight.x + jawOffsetX,
      fight.y + jawOffsetY,
      tensionLineColor(tensionState.tension),
      true
    );
  }

  // 10. Airborne water droplets
  ctx.save();
  for (const d of clock.droplets) {
    const alpha = Math.max(0, 1 - d.life / d.maxLife);
    ctx.fillStyle = d.tint;
    ctx.globalAlpha = alpha * 0.9;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
