/**
 * Painterly Sky & Mood Renderer:
 * Sky gradient across 6 tides, sun/moon corona, anvil/mist cloud decks,
 * pine headlands, glowing cedar lighthouse, cedar skiff, angler, and arched rod.
 */

import { HORIZON_Y, VIEW_W } from './castTrajectoryPhysics.js';

function drawCloudDeck(ctx, tide, simTime) {
  const drift = (simTime * 3.5) % (VIEW_W + 300);
  ctx.save();
  if (tide.cloudStyle === 'anvil_storm' || tide.cloudStyle === 'squall_shelf') {
    const grad = ctx.createLinearGradient(0, 62, 0, HORIZON_Y - 12);
    grad.addColorStop(0, 'rgba(65, 58, 92, 0.55)');
    grad.addColorStop(0.65, 'rgba(138, 88, 92, 0.35)');
    grad.addColorStop(1, 'rgba(248, 198, 128, 0.26)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(420, HORIZON_Y - 38);
    ctx.quadraticCurveTo(560, 125, 760, 118);
    ctx.quadraticCurveTo(960, 110, 1140, 152);
    ctx.quadraticCurveTo(1230, 185, 1280, HORIZON_Y - 22);
    ctx.lineTo(1280, HORIZON_Y);
    ctx.lineTo(420, HORIZON_Y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 224, 156, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(520, 160);
    ctx.quadraticCurveTo(750, 114, 1080, 148);
    ctx.stroke();
  } else {
    ctx.fillStyle = tide.sun.isMoon ? 'rgba(130, 162, 212, 0.16)' : 'rgba(255, 240, 224, 0.28)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 + drift) % (VIEW_W + 240)) - 120;
      const cy = 96 + (i % 2) * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 115, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 42, cy - 8, 72, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawHeadlandAndLighthouse(ctx, water, tide, simTime) {
  ctx.save();
  ctx.fillStyle = tide.sun.isMoon ? '#0d192e' : '#25394a';
  ctx.beginPath();
  ctx.moveTo(860, HORIZON_Y);
  ctx.quadraticCurveTo(955, HORIZON_Y - 36, 1040, HORIZON_Y - 28);
  ctx.quadraticCurveTo(1165, HORIZON_Y - 46, 1280, HORIZON_Y - 22);
  ctx.lineTo(1280, HORIZON_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = tide.sun.isMoon ? '#091221' : '#182736';
  ctx.beginPath();
  ctx.moveTo(960, HORIZON_Y);
  ctx.lineTo(1035, HORIZON_Y - 18);
  ctx.lineTo(1145, HORIZON_Y - 34);
  ctx.lineTo(1280, HORIZON_Y - 42);
  ctx.lineTo(1280, HORIZON_Y);
  ctx.closePath();
  ctx.fill();

  for (let px = 1045; px <= 1255; px += 22) {
    const h = 18 + ((px * 7) % 16);
    ctx.beginPath();
    ctx.moveTo(px, HORIZON_Y - 28);
    ctx.lineTo(px + 7, HORIZON_Y - 28 - h);
    ctx.lineTo(px + 14, HORIZON_Y - 28);
    ctx.closePath();
    ctx.fill();
  }

  const lx = 1152;
  const ly = HORIZON_Y - 34;
  ctx.fillStyle = '#e8dfd1';
  ctx.beginPath();
  ctx.moveTo(lx - 9, ly);
  ctx.lineTo(lx - 5, ly - 54);
  ctx.lineTo(lx + 5, ly - 54);
  ctx.lineTo(lx + 9, ly);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#9c3636';
  ctx.fillRect(lx - 6.5, ly - 32, 13, 10);
  ctx.fillStyle = '#1d2734';
  ctx.fillRect(lx - 7, ly - 63, 14, 9);
  ctx.beginPath();
  ctx.moveTo(lx - 9, ly - 63);
  ctx.lineTo(lx, ly - 73);
  ctx.lineTo(lx + 9, ly - 63);
  ctx.closePath();
  ctx.fill();

  const beamAlpha = tide.sun.isMoon ? 0.24 : 0.14;
  const sweep = Math.sin(simTime * 0.85) * 0.18;
  ctx.save();
  ctx.translate(lx, ly - 58);
  ctx.rotate(sweep);
  const beamGrad = ctx.createLinearGradient(0, 0, -290, 40);
  beamGrad.addColorStop(0, `rgba(255, 224, 136, ${beamAlpha})`);
  beamGrad.addColorStop(1, 'rgba(255, 224, 136, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-290, -24);
  ctx.lineTo(-290, 48);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#ffe596';
  ctx.beginPath();
  ctx.arc(lx, ly - 58, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = tide.sun.isMoon ? '#0a1424' : '#1b2c3d';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.lineTo(0, HORIZON_Y - 38);
  ctx.quadraticCurveTo(68, HORIZON_Y - 26, 136, HORIZON_Y);
  ctx.closePath();
  ctx.fill();

  if (water.id === 'sunken_ruin_channel') {
    ctx.fillStyle = 'rgba(30, 42, 58, 0.72)';
    ctx.fillRect(920, HORIZON_Y - 26, 12, 26);
    ctx.fillRect(952, HORIZON_Y - 22, 12, 22);
  }
  ctx.restore();
}

function drawSkiffAndAngler(ctx, rodGeo, tide, clock) {
  const bob = Math.sin(clock.wavePhase) * 2.2;
  const tilt = Math.cos(clock.wavePhase * 0.8) * 0.022;

  ctx.save();
  ctx.translate(212, HORIZON_Y + 4 + bob);
  ctx.rotate(tilt);

  const hullGrad = ctx.createLinearGradient(0, -18, 0, 16);
  hullGrad.addColorStop(0, '#784b2a');
  hullGrad.addColorStop(1, '#3d2415');
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(-78, -14);
  ctx.lineTo(86, -18);
  ctx.quadraticCurveTo(72, 10, 48, 12);
  ctx.lineTo(-56, 12);
  ctx.quadraticCurveTo(-72, 6, -78, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c48d56';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#294859';
  ctx.fillRect(-38, -24, 34, 12);
  ctx.fillStyle = '#ffd984';
  ctx.beginPath();
  ctx.arc(-58, -20, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = tide.sun.isMoon ? '#1e2c44' : '#c9873d';
  ctx.beginPath();
  ctx.roundRect(14, -46, 22, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#223042';
  ctx.beginPath();
  ctx.arc(27, -53, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d49a4c';
  ctx.beginPath();
  ctx.ellipse(27, -58, 12, 3.6, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#f2c779';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rodGeo.butt.x, rodGeo.butt.y);
  ctx.quadraticCurveTo(rodGeo.mid.x, rodGeo.mid.y, rodGeo.tip.x, rodGeo.tip.y);
  ctx.stroke();

  ctx.strokeStyle = '#6e4120';
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.moveTo(rodGeo.butt.x - 10, rodGeo.butt.y + 6);
  ctx.lineTo(rodGeo.butt.x + 12, rodGeo.butt.y - 8);
  ctx.stroke();
  ctx.restore();
}

export function renderSkyAndMood(ctx, water, tide, rodGeo, clock) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  skyGrad.addColorStop(0, tide.sky[0]);
  skyGrad.addColorStop(0.4, tide.sky[1]);
  skyGrad.addColorStop(0.76, tide.sky[2]);
  skyGrad.addColorStop(1, tide.sky[3]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIEW_W, HORIZON_Y + 4);

  if (tide.sun.isMoon || tide.id === 'fog_ebb') {
    ctx.fillStyle = 'rgba(235, 245, 255, 0.72)';
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197) % (VIEW_W - 60)) + 30;
      const sy = 44 + ((i * 89) % 140);
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1.3, i % 3 === 0 ? 2 : 1.3);
    }
  }

  const sx = VIEW_W * tide.sun.xRatio;
  const sy = HORIZON_Y * tide.sun.yRatio;
  const halo = ctx.createRadialGradient(sx, sy, tide.sun.radius * 0.4, sx, sy, tide.sun.radius * 4.5);
  halo.addColorStop(0, tide.sun.glow);
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sx, sy, tide.sun.radius * 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = tide.sun.color;
  ctx.beginPath();
  ctx.arc(sx, sy, tide.sun.radius, 0, Math.PI * 2);
  ctx.fill();

  drawCloudDeck(ctx, tide, clock.simTime);
  drawHeadlandAndLighthouse(ctx, water, tide, clock.simTime);

  if (tide.fogAlpha > 0.08) {
    const fog = ctx.createLinearGradient(0, HORIZON_Y - 90, 0, HORIZON_Y);
    fog.addColorStop(0, 'rgba(218, 228, 236, 0)');
    fog.addColorStop(1, `rgba(218, 228, 236, ${tide.fogAlpha})`);
    ctx.fillStyle = fog;
    ctx.fillRect(0, HORIZON_Y - 90, VIEW_W, 92);
  }

  drawSkiffAndAngler(ctx, rodGeo, tide, clock);
}
