/**
 * Vibrating catenary tension line, adjustable reel Drag Wheel ([Q/E], 6-36 lb),
 * rod-bend spline calculation, and snap/slack line diagnostics.
 */

import { HORIZON_Y } from './castTrajectoryPhysics.js';
import { TELL_STATES } from './readTheFishTells.js';

export function createTensionState() {
  return {
    tension: 34, // 0..100 %
    dragLb: 18,
    minDragLb: 6,
    maxDragLb: 36,
    rodBend: 0.25,
    slackTimer: 0,
    overTensionTimer: 0,
    lastFailure: null,
  };
}

export function adjustDragWheel(tensionState, deltaLb, gearProfile) {
  const maxCap = Math.min(36, Math.max(14, Math.round(gearProfile.snapMarginLb)));
  tensionState.maxDragLb = maxCap;
  tensionState.dragLb = Math.max(tensionState.minDragLb, Math.min(maxCap, tensionState.dragLb + deltaLb));
  return tensionState.dragLb;
}

export function computeRodGeometry(inputs, castPhase, fight, tensionState, clock) {
  const baseX = 248;
  const baseY = 224;
  const waveBob = Math.sin(clock.wavePhase) * 2.2;
  const leanOffset = inputs.lean * 22;
  const bowOffset = inputs.bow ? 32 : 0;

  let bend = 0.08;
  if (castPhase === 'charging') bend = 0.22;
  else if (fight.active) {
    const tNorm = tensionState.tension / 100;
    bend = 0.35 + tNorm * 0.58;
  }
  tensionState.rodBend += (bend - tensionState.rodBend) * 0.18;

  const tipX = baseX + 106 + leanOffset + bowOffset * 0.45 - tensionState.rodBend * 18;
  const tipY = baseY - 68 + bowOffset * 1.15 + tensionState.rodBend * 32 + waveBob;
  const midX = baseX + 56 + leanOffset * 0.5;
  const midY = baseY - 46 + bowOffset * 0.45 + tensionState.rodBend * 10 + waveBob * 0.6;

  return {
    butt: { x: baseX, y: baseY + waveBob },
    mid: { x: midX, y: midY },
    tip: { x: tipX, y: tipY },
  };
}

export function stepLineTension(tensionState, dt, fight, fightDelta, gearProfile) {
  if (!fight.active) {
    tensionState.tension = Math.max(12, tensionState.tension - 40 * dt);
    tensionState.slackTimer = 0;
    tensionState.overTensionTimer = 0;
    return { snapped: false, slackLost: false };
  }

  const dragRatio = tensionState.dragLb / Math.max(10, gearProfile.snapMarginLb);
  const weightLoad = (fight.weightLb / Math.max(12, gearProfile.snapMarginLb)) * 12;
  let nextTension = tensionState.tension + (fightDelta || 0);

  if (fight.tell === TELL_STATES.SURGE) {
    nextTension += (dragRatio * 20 + weightLoad * 0.35) * dt;
  } else if (fight.tell === TELL_STATES.GLIDE) {
    nextTension = nextTension * (1 - 0.15 * dt) + 28 * dragRatio * 0.15 * dt;
  }

  tensionState.tension = Math.max(4, Math.min(108, nextTension));

  if (tensionState.tension >= 100) {
    tensionState.overTensionTimer += dt;
    if (tensionState.overTensionTimer >= 0.65) {
      tensionState.lastFailure = `Line snapped at ${tensionState.dragLb} lb drag!`;
      return { snapped: true, slackLost: false, reason: tensionState.lastFailure };
    }
  } else {
    tensionState.overTensionTimer = Math.max(0, tensionState.overTensionTimer - dt * 1.6);
  }

  if (tensionState.tension <= 7) {
    tensionState.slackTimer += dt;
    if (tensionState.slackTimer >= 2.2) {
      tensionState.lastFailure = 'Slack line let the hook slip free!';
      return { snapped: false, slackLost: true, reason: tensionState.lastFailure };
    }
  } else {
    tensionState.slackTimer = Math.max(0, tensionState.slackTimer - dt * 2.0);
  }

  return { snapped: false, slackLost: false };
}

export function tensionLineColor(tensionPct) {
  if (tensionPct >= 82) return '#ff5c5c';
  if (tensionPct >= 62) return '#ffba52';
  return '#dcecf5';
}

export function lineEntryPoint(rodTip, targetX, targetY) {
  if (targetY <= HORIZON_Y + 2) return null; // airborne breach connects straight rodTip -> fish mouth!
  const ratio = (HORIZON_Y + 2 - rodTip.y) / Math.max(1, targetY - rodTip.y);
  return {
    x: rodTip.x + (targetX - rodTip.x) * Math.max(0.05, Math.min(0.95, ratio)),
    y: HORIZON_Y + 2,
  };
}
