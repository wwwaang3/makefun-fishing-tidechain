/**
 * Read-Not-Mash Fight Tells:
 * 1. GLIDE / TIRED: calm wake -> reel smoothly [Space/Click]
 * 2. DEEP SURGE: crimson rush -> ease reel & lean rod [A/D]
 * 3. HEAD-SHAKE THRASH: violent thrashing -> stop reeling & hold rod steady
 * 4. BREACH JUMP: airborne leap above splash plume -> bow rod [S] to absorb peak tension
 */

import { depthToCanvasY, distanceToCanvasX, HORIZON_Y } from './castTrajectoryPhysics.js';
import { spawnBubbleTrail, spawnSplashBurst, spawnSurfaceRipple, triggerHitStop } from './fixedTimestep120hz.js';

export const TELL_STATES = {
  GLIDE: 'GLIDE',
  SURGE: 'SURGE',
  THRASH: 'THRASH',
  BREACH: 'BREACH',
};

export function createFightState() {
  return {
    active: false,
    species: null,
    weightLb: 0,
    lengthIn: 0,
    chainInfo: { active: false, multiplier: 1.0, label: null },
    isLiveBaitAmbush: false,
    tell: TELL_STATES.GLIDE,
    tellTimer: 0,
    distM: 20,
    depthM: 6,
    x: 700,
    y: 420,
    fishAngle: 0,
    fishDir: -1,
    stamina: 100,
    maxStamina: 100,
    hookIntegrity: 100,
    surgeLeanDir: 1, // -1 = lean left [A], +1 = lean right [D]
    breachArcT: 0,
    breachDuration: 1.85,
    breachApexHeightPx: 122,
    breachStartX: 760,
    swimPhase: 0,
    warningFlash: 0,
    statusLabel: 'GLIDE · REEL [SPACE]',
    counterGood: true,
  };
}

export function beginFishFight(fight, hooked) {
  fight.active = true;
  fight.species = hooked.species;
  fight.weightLb = hooked.weightLb;
  fight.lengthIn = hooked.lengthIn;
  fight.chainInfo = hooked.chainInfo;
  fight.isLiveBaitAmbush = hooked.isLiveBaitAmbush;
  fight.distM = Math.max(9, hooked.distM);
  fight.depthM = Math.max(1.5, hooked.depthM);
  fight.x = hooked.x;
  fight.y = hooked.y;
  fight.maxStamina = Math.round(hooked.species.stamina * hooked.staminaShock);
  fight.stamina = fight.maxStamina;
  fight.hookIntegrity = 100;
  fight.tell = TELL_STATES.GLIDE;
  fight.tellTimer = 1.6;
  fight.fishDir = -1;
  fight.fishAngle = 0;
  fight.breachArcT = 0;
  fight.warningFlash = 0;
  fight.statusLabel = 'GLIDE · REEL [SPACE / CLICK]';
  fight.counterGood = true;
}

function chooseNextTell(fight, rng) {
  const aggro = fight.species.aggro;
  const tiredFactor = 1 - fight.stamina / Math.max(1, fight.maxStamina);
  const roll = rng();
  const breachChance = Math.min(0.46, fight.species.breachFreq * 0.7 + (fight.tell === TELL_STATES.GLIDE ? 0.08 : 0));

  if (fight.stamina < 12 && roll < 0.72) {
    fight.tell = TELL_STATES.GLIDE;
    fight.tellTimer = 2.6;
    return;
  }
  if (roll < breachChance && fight.distM > 9) {
    fight.tell = TELL_STATES.BREACH;
    fight.breachDuration = 1.75 + (fight.species.tier === 'apex' ? 0.35 : 0);
    fight.tellTimer = fight.breachDuration;
    fight.breachArcT = 0;
    fight.breachStartX = distanceToCanvasX(fight.distM);
    fight.breachApexHeightPx = fight.species.tier === 'apex' ? 128 : 96;
    return;
  }
  if (roll < breachChance + 0.32 * aggro * (1 - tiredFactor * 0.4)) {
    fight.tell = TELL_STATES.SURGE;
    fight.tellTimer = 1.65 + rng() * 0.9;
    fight.surgeLeanDir = rng() > 0.5 ? 1 : -1;
    return;
  }
  if (roll < breachChance + 0.56 * aggro) {
    fight.tell = TELL_STATES.THRASH;
    fight.tellTimer = 1.3 + rng() * 0.7;
    return;
  }
  fight.tell = TELL_STATES.GLIDE;
  fight.tellTimer = 1.8 + rng() * 1.1;
}

export function stepFishFight(fight, dt, inputs, water, clock, rng) {
  if (!fight.active || !fight.species) return { outcome: 'none' };

  fight.swimPhase += dt * (fight.tell === TELL_STATES.THRASH ? 16 : fight.tell === TELL_STATES.SURGE ? 11 : 6.2);
  fight.tellTimer -= dt;
  fight.warningFlash = Math.max(0, fight.warningFlash - dt * 2);

  if (fight.tellTimer <= 0) {
    const prevTell = fight.tell;
    chooseNextTell(fight, rng);
    if (fight.tell === TELL_STATES.BREACH && prevTell !== TELL_STATES.BREACH) {
      triggerHitStop(clock, 0.045, 5);
      spawnSplashBurst(clock, rng, distanceToCanvasX(fight.distM), HORIZON_Y + 2, 28, 1.45, '#f6fbff');
      spawnSurfaceRipple(clock, distanceToCanvasX(fight.distM), HORIZON_Y + 2, 86, 1.7, '#ffe7a6');
    }
  }

  let tensionDelta = 0;
  let lineOutDelta = 0;

  if (fight.tell === TELL_STATES.GLIDE) {
    fight.counterGood = true;
    fight.statusLabel = 'GLIDE · REEL SMOOTHLY [SPACE / CLICK]';
    if (inputs.reel) {
      const pullSpeed = 4.6 + Math.max(0, 1 - fight.stamina / fight.maxStamina) * 3.8;
      lineOutDelta -= pullSpeed * dt;
      fight.stamina = Math.max(0, fight.stamina - 13 * dt);
      tensionDelta += 14 * dt;
      fight.depthM = Math.max(1.2, fight.depthM - 1.8 * dt);
    } else {
      fight.stamina = Math.max(0, fight.stamina - 2 * dt);
      tensionDelta -= 24 * dt;
    }
    fight.fishDir = -1;
    fight.fishAngle = -0.14;
    fight.x = distanceToCanvasX(fight.distM);
    fight.y = depthToCanvasY(fight.depthM, water.maxDepthM) + Math.sin(fight.swimPhase) * 4;
  } else if (fight.tell === TELL_STATES.SURGE) {
    const leanMatched = (fight.surgeLeanDir < 0 && inputs.lean < 0) || (fight.surgeLeanDir > 0 && inputs.lean > 0);
    fight.counterGood = !inputs.reel && leanMatched;
    const keyHint = fight.surgeLeanDir < 0 ? 'LEAN LEFT [A]' : 'LEAN RIGHT [D]';
    fight.statusLabel = `DEEP SURGE! EASE REEL & ${keyHint}`;

    lineOutDelta += (inputs.reel ? 1.8 : 4.2 - (leanMatched ? 1.8 : 0)) * dt;
    fight.depthM = Math.min(water.maxDepthM - 1.2, fight.depthM + 2.8 * dt);
    fight.stamina = Math.max(0, fight.stamina - (leanMatched ? 10 : 4) * dt);
    tensionDelta += (inputs.reel ? 46 : leanMatched ? 8 : 26) * dt;
    if (inputs.reel) fight.warningFlash = 0.65;
    fight.fishDir = 1;
    fight.fishAngle = 0.24;
    fight.x = distanceToCanvasX(fight.distM);
    fight.y = depthToCanvasY(fight.depthM, water.maxDepthM);
    if (rng() < 0.35) spawnBubbleTrail(clock, rng, fight.x, fight.y, 1);
  } else if (fight.tell === TELL_STATES.THRASH) {
    fight.counterGood = !inputs.reel;
    fight.statusLabel = 'HEAD-SHAKE THRASH! STOP REELING!';
    if (inputs.reel) {
      fight.hookIntegrity = Math.max(0, fight.hookIntegrity - 34 * dt);
      tensionDelta += 32 * dt;
      fight.warningFlash = 0.85;
    } else {
      tensionDelta -= 14 * dt;
      fight.stamina = Math.max(0, fight.stamina - 7 * dt);
    }
    fight.fishDir = Math.sin(fight.swimPhase * 1.4) >= 0 ? 1 : -1;
    fight.fishAngle = Math.sin(fight.swimPhase * 1.8) * 0.36;
    fight.x = distanceToCanvasX(fight.distM) + Math.sin(fight.swimPhase * 2) * 8;
    fight.y = depthToCanvasY(fight.depthM, water.maxDepthM) + Math.cos(fight.swimPhase * 2.2) * 6;
  } else if (fight.tell === TELL_STATES.BREACH) {
    fight.breachArcT = Math.min(1, 1 - fight.tellTimer / Math.max(0.1, fight.breachDuration));
    fight.counterGood = inputs.bow && !inputs.reel;
    fight.statusLabel = 'BREACH JUMP! BOW ROD [S]';
    const arc = Math.sin(fight.breachArcT * Math.PI);
    fight.x = fight.breachStartX + (fight.breachArcT - 0.5) * 58;
    fight.y = HORIZON_Y + 6 - arc * fight.breachApexHeightPx;
    fight.fishDir = 1;
    fight.fishAngle = (0.5 - fight.breachArcT) * -0.95;
    fight.depthM = Math.max(0.2, 2.2 * (1 - arc));

    if (inputs.bow && !inputs.reel) {
      tensionDelta -= 16 * dt;
      fight.stamina = Math.max(0, fight.stamina - 16 * dt);
    } else {
      tensionDelta += (inputs.reel ? 44 : 26) * dt;
      fight.hookIntegrity = Math.max(0, fight.hookIntegrity - (inputs.reel ? 24 : 9) * dt);
      fight.warningFlash = 0.6;
    }
    if (fight.breachArcT > 0.88 && rng() < 0.45) {
      spawnSplashBurst(clock, rng, fight.x, HORIZON_Y + 2, 6, 0.9);
    }
  }

  fight.distM = Math.max(2.6, Math.min(72, fight.distM + lineOutDelta));

  if (fight.hookIntegrity <= 0) {
    fight.active = false;
    return { outcome: 'escaped', reason: 'Hook thrown during violent thrash!' };
  }
  if (fight.distM <= 3.6) {
    fight.active = false;
    return {
      outcome: 'landed',
      catchRecord: {
        species: fight.species,
        weightLb: fight.weightLb,
        lengthIn: fight.lengthIn,
        chainInfo: fight.chainInfo,
        isLiveBaitAmbush: fight.isLiveBaitAmbush,
      },
    };
  }
  return { outcome: 'ongoing', tensionDelta };
}
