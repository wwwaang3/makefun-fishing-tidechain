/**
 * Cast power charging, dotted ballistic trajectory preview, airborne lure flight,
 * splash entry, sink/current drift, and rhythmic jigging ([W] / twitch).
 */

import { spawnBubbleTrail, spawnSplashBurst, spawnSurfaceRipple } from './fixedTimestep120hz.js';
import { stratumForDepth } from './watersAndTides8.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HORIZON_Y = 262;
export const WATER_H = VIEW_H - HORIZON_Y;

export function depthToCanvasY(depthM, maxDepthM = 34) {
  const d = Math.max(0, Math.min(maxDepthM, depthM));
  const yTherm = HORIZON_Y + WATER_H * 0.285;
  const yAbyss = HORIZON_Y + WATER_H * 0.625;
  if (d <= 6) return HORIZON_Y + (d / 6) * (yTherm - HORIZON_Y);
  if (d <= 18) return yTherm + ((d - 6) / 12) * (yAbyss - yTherm);
  const abyssSpan = Math.max(6, maxDepthM - 18);
  return yAbyss + ((d - 18) / abyssSpan) * (VIEW_H - 18 - yAbyss);
}

export function distanceToCanvasX(distM) {
  return Math.max(295, Math.min(1215, 310 + distM * 14.2));
}

export function createCastState() {
  return {
    phase: 'ready', // 'ready' | 'charging' | 'airborne' | 'in_water'
    charge: 0.52,
    chargeDir: 1,
    lureDistM: 2,
    lureDepthM: 0,
    lureX: 342,
    lureY: 178,
    vx: 0,
    vy: 0,
    targetDistM: 24,
    jigPulse: 0,
    inWaterTime: 0,
    trajectoryPoints: [],
  };
}

export function computeTrajectoryPreview(rodTip, power, gearProfile, water, tide) {
  const targetDistM = Math.max(8, Math.min(gearProfile.maxCastM, 8 + (gearProfile.maxCastM - 8) * power));
  const endX = distanceToCanvasX(targetDistM);
  const apexY = Math.max(78, HORIZON_Y - 68 - power * 104);
  const points = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = rodTip.x + (endX - rodTip.x) * t;
    const parabolic = 4 * t * (1 - t);
    const linearY = rodTip.y + (HORIZON_Y - rodTip.y) * t;
    const y = linearY - parabolic * (linearY - apexY) * 0.85;
    points.push({ x, y });
  }
  const expectedDepthM = Math.min(
    water.maxDepthM - 1.5,
    gearProfile.lure.stratum === 'abyss'
      ? Math.max(20, water.maxDepthM * 0.78)
      : gearProfile.lure.stratum === 'thermocline'
        ? 11.5
        : 2.6
  );
  return {
    targetDistM: Number(targetDistM.toFixed(1)),
    targetStratum: stratumForDepth(expectedDepthM).name,
    driftKt: tide.currentKt,
    points,
  };
}

export function startCastCharge(cast) {
  cast.phase = 'charging';
  cast.charge = 0.28;
  cast.chargeDir = 1;
}

export function launchCast(cast, rodTip, gearProfile, water, tide) {
  const preview = computeTrajectoryPreview(rodTip, cast.charge, gearProfile, water, tide);
  cast.phase = 'airborne';
  cast.targetDistM = preview.targetDistM;
  cast.trajectoryPoints = preview.points;
  cast.lureX = rodTip.x;
  cast.lureY = rodTip.y;
  cast.lureDistM = 2;
  cast.lureDepthM = 0;
  cast.flightT = 0;
  cast.flightDuration = 0.55 + cast.charge * 0.35;
  cast.startX = rodTip.x;
  cast.startY = rodTip.y;
  cast.endX = distanceToCanvasX(cast.targetDistM);
  cast.apexY = Math.max(78, HORIZON_Y - 68 - cast.charge * 104);
  cast.inWaterTime = 0;
  return preview;
}

export function triggerJigTwitch(cast, clock, rng) {
  if (cast.phase !== 'in_water') return false;
  cast.jigPulse = 1.0;
  cast.lureDepthM = Math.max(0.5, cast.lureDepthM - 1.35);
  cast.lureDistM = Math.max(4, cast.lureDistM - 0.8);
  spawnBubbleTrail(clock, rng, cast.lureX, cast.lureY, 4);
  return true;
}

export function stepCastPhysics(cast, dt, gearProfile, water, tide, rodTip, clock, rng, reelHeld) {
  if (cast.phase === 'ready') {
    cast.lureX = rodTip.x;
    cast.lureY = rodTip.y + 16;
    cast.trajectoryPoints = [];
    return null;
  }

  if (cast.phase === 'charging') {
    cast.charge += cast.chargeDir * dt * 0.92;
    if (cast.charge >= 1) {
      cast.charge = 1;
      cast.chargeDir = -1;
    } else if (cast.charge <= 0.16) {
      cast.charge = 0.16;
      cast.chargeDir = 1;
    }
    cast.lureX = rodTip.x;
    cast.lureY = rodTip.y + 12;
    cast.trajectoryPoints = computeTrajectoryPreview(rodTip, cast.charge, gearProfile, water, tide).points;
    return null;
  }

  if (cast.phase === 'airborne') {
    cast.flightT += dt / cast.flightDuration;
    const t = Math.min(1, cast.flightT);
    const linearY = cast.startY + (HORIZON_Y - cast.startY) * t;
    const parabolic = 4 * t * (1 - t);
    cast.lureX = cast.startX + (cast.endX - cast.startX) * t;
    cast.lureY = linearY - parabolic * (linearY - cast.apexY) * 0.85;
    cast.lureDistM = 2 + (cast.targetDistM - 2) * t;

    if (t >= 1) {
      cast.phase = 'in_water';
      cast.lureY = HORIZON_Y + 4;
      cast.lureDepthM = 0.4;
      cast.lureDistM = cast.targetDistM;
      cast.trajectoryPoints = [];
      spawnSplashBurst(clock, rng, cast.lureX, HORIZON_Y, 16, 0.9);
      spawnSurfaceRipple(clock, cast.lureX, HORIZON_Y + 2, 46, 0.95);
      return 'splash';
    }
    return null;
  }

  if (cast.phase === 'in_water') {
    cast.inWaterTime += dt;
    cast.jigPulse = Math.max(0, cast.jigPulse - dt * 2.2);
    const sinkRate = reelHeld ? -1.4 : gearProfile.sinkVelocityMs;
    const maxCap = Math.min(water.maxDepthM - 1.2, gearProfile.lure.stratum === 'surface' ? 5.8 : water.maxDepthM - 1.2);
    cast.lureDepthM = Math.max(0.3, Math.min(maxCap, cast.lureDepthM + sinkRate * dt));
    const currentDrift = tide.currentKt * 0.24 * dt;
    const retrieve = reelHeld ? -3.4 * dt : 0;
    cast.lureDistM = Math.max(2.5, Math.min(72, cast.lureDistM + currentDrift + retrieve));
    cast.lureX = distanceToCanvasX(cast.lureDistM);
    cast.lureY = depthToCanvasY(cast.lureDepthM, water.maxDepthM) - Math.sin(cast.jigPulse * Math.PI) * 14;
    if (cast.lureDistM <= 3.1 && reelHeld) {
      cast.phase = 'ready';
      cast.lureDepthM = 0;
      return 'retrieved';
    }
  }
  return null;
}
