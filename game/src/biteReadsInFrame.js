/**
 * Predatory inspection & ambush AI, concentric surface ripples,
 * sky-placed BITE banner, and timed hookset bonus.
 */

import { depthToCanvasY, HORIZON_Y } from './castTrajectoryPhysics.js';
import { spawnBubbleTrail, spawnSplashBurst, spawnSurfaceRipple, triggerHitStop } from './fixedTimestep120hz.js';
import { computeLiveBaitChain } from './liveWellPredationChain.js';
import { SPECIES_CATALOG } from './speciesCatalog60.js';
import { stratumForDepth } from './watersAndTides8.js';

export function createBiteState() {
  return {
    stage: 'idle', // 'idle' | 'ambient' | 'stalking' | 'biting'
    ambientFish: [],
    stalker: null,
    biteTimer: 0,
    biteWindowSec: 2.35,
    biteMaxWindowSec: 2.35,
    cooldownTimer: 0.7,
    isLiveBaitAmbush: false,
    chainInfo: { active: false, multiplier: 1.0, label: null },
    lastHookQuality: null,
  };
}

export function populateAmbientFish(bite, water, tide, rng) {
  const local = SPECIES_CATALOG.filter((s) => s.waters.includes(water.id));
  const pool = local.length > 0 ? local : SPECIES_CATALOG;
  const fishList = [];
  const lanes = 7;
  for (let i = 0; i < lanes; i++) {
    const sp = pool[(i + Math.floor(rng() * pool.length)) % pool.length];
    const depthBand = sp.stratum === 'abyss'
      ? 20 + ((i % 3) * 0.28 + rng() * 0.2) * Math.max(5, water.maxDepthM - 22)
      : sp.stratum === 'thermocline'
        ? 7.5 + (i % 3) * 3.1 + rng() * 1.4
        : 1.5 + (i % 2) * 1.9 + rng() * 0.9;
    const laneX = 320 + i * 126 + (rng() - 0.5) * 44;
    const dir = i % 2 === 0 ? -1 : 1;
    fishList.push({
      species: sp,
      x: laneX,
      y: depthToCanvasY(depthBand, water.maxDepthM),
      depthM: depthBand,
      dir,
      speed: (18 + rng() * 20) * (sp.tier === 'apex' ? 0.85 : 1),
      phase: rng() * Math.PI * 2,
      scale: sp.tier === 'apex' ? 0.88 : sp.tier === 'mid' ? 0.68 : 0.52,
    });
  }
  bite.ambientFish = fishList;
}

export function chooseTargetSpecies(water, tide, lureDepthM, gearProfile, liveBait, rng) {
  const stratum = stratumForDepth(lureDepthM).id;
  const candidates = SPECIES_CATALOG.filter((sp) => sp.waters.includes(water.id));
  const weighted = [];

  for (const sp of candidates) {
    let w = sp.tier === 'forage' ? 4.4 : sp.tier === 'mid' ? 2.8 : 0.65;
    if (sp.stratum === stratum) w *= 2.8;
    else if (sp.stratum === 'thermocline' && stratum !== 'thermocline') w *= 0.85;
    else w *= 0.35;

    if (sp.tides.includes(tide.id)) w *= 1.85;
    if (sp.tier === 'apex') w *= tide.apexBonus * (gearProfile.glowRadius > 30 ? 1.3 : 1.0);

    if (liveBait) {
      const chain = computeLiveBaitChain(liveBait, sp);
      if (sp.tier === 'forage') w *= 0.14;
      else if (sp.tier === 'mid') w *= chain.affinityMatch ? 2.4 : 1.2;
      else if (sp.tier === 'apex') w *= chain.affinityMatch ? 6.2 : 3.2;
    } else if (gearProfile.lure.stratum === 'surface' && sp.tier === 'apex') {
      w *= 0.45;
    }

    weighted.push({ sp, w });
  }

  const total = weighted.reduce((sum, item) => sum + item.w, 0);
  let pick = rng() * total;
  for (const item of weighted) {
    pick -= item.w;
    if (pick <= 0) return item.sp;
  }
  return candidates[0] ?? SPECIES_CATALOG[0];
}

export function stepAmbientFish(bite, dt, water, clock) {
  for (const f of bite.ambientFish) {
    f.x += f.dir * f.speed * dt;
    f.phase += dt * 4.2;
    if (f.x < 280) {
      f.x = 280;
      f.dir = 1;
    } else if (f.x > 1225) {
      f.x = 1225;
      f.dir = -1;
    }
    f.y = depthToCanvasY(f.depthM, water.maxDepthM) + Math.sin(clock.simTime * 1.4 + f.phase) * 5;
  }
}

export function stepBiteEngine(bite, dt, cast, water, tide, gearProfile, liveBait, clock, rng) {
  stepAmbientFish(bite, dt, water, clock);

  if (cast.phase !== 'in_water') {
    bite.stage = 'ambient';
    bite.stalker = null;
    bite.biteTimer = 0;
    return null;
  }

  if (bite.stage === 'idle' || bite.stage === 'ambient') {
    bite.cooldownTimer -= dt * tide.biteBonus * gearProfile.lure.attractMult * (1 + cast.jigPulse * 0.85);
    if (bite.cooldownTimer <= 0) {
      const targetSp = chooseTargetSpecies(water, tide, cast.lureDepthM, gearProfile, liveBait, rng);
      const chain = computeLiveBaitChain(liveBait, targetSp);
      const startX = cast.lureX + (rng() > 0.45 ? 210 : -210);
      const startY = Math.min(700, cast.lureY + 62 + rng() * 68);
      bite.stage = 'stalking';
      bite.isLiveBaitAmbush = Boolean(liveBait && chain.active);
      bite.chainInfo = chain;
      bite.stalker = {
        species: targetSp,
        x: Math.max(290, Math.min(1220, startX)),
        y: startY,
        dir: startX > cast.lureX ? -1 : 1,
        angle: 0,
        scale: targetSp.tier === 'apex' ? 1.28 : targetSp.tier === 'mid' ? 0.94 : 0.62,
        stalkTime: 0,
        strikeDelay: liveBait ? 1.05 + rng() * 0.55 : 1.45 + rng() * 0.85,
        bubbleTimer: 0,
      };
      bite.cooldownTimer = 1.4 + rng() * 1.2;
    }
    return null;
  }

  if (bite.stage === 'stalking' && bite.stalker) {
    const s = bite.stalker;
    s.stalkTime += dt;
    const dx = cast.lureX - s.x;
    const dy = cast.lureY - s.y;
    const dist = Math.hypot(dx, dy) || 1;
    const rushSpeed = bite.isLiveBaitAmbush ? 165 : 112;
    if (dist > 18) {
      s.x += (dx / dist) * rushSpeed * dt;
      s.y += (dy / dist) * rushSpeed * dt;
      s.dir = dx >= 0 ? 1 : -1;
      s.angle = Math.atan2(dy, Math.abs(dx)) * (s.dir > 0 ? 1 : -1) * 0.55;
    }
    s.bubbleTimer += dt;
    if (s.bubbleTimer >= 0.08 && bite.isLiveBaitAmbush) {
      s.bubbleTimer = 0;
      spawnBubbleTrail(clock, rng, s.x - s.dir * 26, s.y + 4, 2);
    }
    if (dist <= 32 || s.stalkTime >= s.strikeDelay) {
      bite.stage = 'biting';
      const windowSec = Math.max(1.5, 2.25 * gearProfile.hookWindowBonus - s.species.aggro * 0.35);
      bite.biteTimer = windowSec;
      bite.biteMaxWindowSec = windowSec;
      const surfaceEffectY = Math.min(cast.lureY, HORIZON_Y + 14);
      spawnSurfaceRipple(clock, cast.lureX, surfaceEffectY, 64, 1.4, '#ffe9a8');
      spawnSplashBurst(clock, rng, cast.lureX, HORIZON_Y + 2, 16, 0.85, '#f2f9ff');
      return 'bite_started';
    }
    return null;
  }

  if (bite.stage === 'biting') {
    bite.biteTimer -= dt;
    if (bite.stalker) {
      bite.stalker.x = cast.lureX - bite.stalker.dir * 12;
      bite.stalker.y = cast.lureY + 4;
    }
    if (Math.floor((bite.biteTimer + dt) * 3.5) !== Math.floor(bite.biteTimer * 3.5)) {
      spawnSurfaceRipple(clock, cast.lureX, HORIZON_Y + 2, 54, 1.1, '#ffd984');
    }
    if (bite.biteTimer <= 0) {
      bite.stage = 'ambient';
      bite.stalker = null;
      return 'bite_missed';
    }
  }
  return null;
}

export function attemptHookset(bite, cast, clock, rng) {
  if (bite.stage !== 'biting' || !bite.stalker) return null;
  const elapsedRatio = 1 - bite.biteTimer / Math.max(0.1, bite.biteMaxWindowSec);
  const quality = elapsedRatio < 0.45 ? 'PERFECT' : elapsedRatio < 0.8 ? 'GOOD' : 'LATE';
  const staminaShock = quality === 'PERFECT' ? 0.84 : quality === 'GOOD' ? 0.94 : 1.0;

  const species = bite.stalker.species;
  const weightLb = Number((species.minLb + (species.maxLb - species.minLb) * (0.28 + rng() * 0.68)).toFixed(1));
  const weightNorm = (weightLb - species.minLb) / Math.max(0.1, species.maxLb - species.minLb);
  const lengthIn = Number((species.baseLengthIn * (0.84 + weightNorm * 0.34)).toFixed(1));

  triggerHitStop(clock, 0.055, 6);
  spawnSplashBurst(clock, rng, cast.lureX, HORIZON_Y + 2, 22, 1.25);
  spawnSurfaceRipple(clock, cast.lureX, HORIZON_Y + 2, 74, 1.6, '#ffcf7d');

  const hooked = {
    species,
    weightLb,
    lengthIn,
    quality,
    staminaShock,
    distM: cast.lureDistM,
    depthM: cast.lureDepthM,
    x: cast.lureX,
    y: cast.lureY,
    chainInfo: bite.chainInfo,
    isLiveBaitAmbush: bite.isLiveBaitAmbush,
  };

  bite.stage = 'ambient';
  bite.stalker = null;
  bite.lastHookQuality = quality;
  return hooked;
}
