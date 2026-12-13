/**
 * TIDECHAIN Application Router, deterministic ?seed= Mulberry32 PRNG,
 * ?shot= showcase presets for instant inspection, and getStateSnapshot().
 */

import { attemptHookset, createBiteState, populateAmbientFish, stepBiteEngine } from './biteReadsInFrame.js';
import {
  computeTrajectoryPreview,
  createCastState,
  HORIZON_Y,
  launchCast,
  startCastCharge,
  stepCastPhysics,
  triggerJigTwitch,
  VIEW_H,
  VIEW_W,
} from './castTrajectoryPhysics.js';
import { renderCutawayWater } from './cutawayWaterRenderer.js';
import { advanceFixedTimestep, createClockState, createSeededRng, spawnSplashBurst, spawnSurfaceRipple } from './fixedTimestep120hz.js';
import { computeGearProfile, LINES_CATALOG, LURES_CATALOG, RODS_CATALOG } from './gearAndCastProfiles.js';
import {
  buyOrEquipGear,
  createHarborState,
  HARBOR_CONTRACTS,
  recordContractProgress,
  startNewHarborDay,
  unlockOrSelectWater,
} from './harborMarketAndContracts.js';
import { createAudioFoley, createInputController } from './inputAndAudioFoley.js';
import { adjustDragWheel, computeRodGeometry, createTensionState, stepLineTension } from './lineTensionAndDrag.js';
import {
  consumeRiggedLiveBait,
  createLiveWellState,
  cycleRiggedLiveBait,
  getRiggedLiveBait,
  selectLiveWellSlot,
} from './liveWellPredationChain.js';
import { beginFishFight, createFightState, stepFishFight, TELL_STATES } from './readTheFishTells.js';
import { renderSkyAndMood } from './skyAndMoodRenderer.js';
import { createHudController } from './skyOnlyHudAndFolio.js';
import { getSpeciesById, SPECIES_CATALOG } from './speciesCatalog60.js';
import { COASTAL_WATERS, getTideById, getWaterById, TIDE_WINDOWS } from './watersAndTides8.js';
import { buildScaleInspection, resolveScaleDecision } from './weightLandsOnScale.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed') ?? '2026');
const shotParam = params.get('shot') ?? '';

const canvas = document.getElementById('sceneCanvas');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const rng = createSeededRng(seedParam);
const clock = createClockState();
const harbor = createHarborState();
const liveWell = createLiveWellState();
const cast = createCastState();
const bite = createBiteState();
const fight = createFightState();
const tensionState = createTensionState();
const foley = createAudioFoley();

const state = {
  mode: 'fishing', // 'fishing' | 'scale' | 'harbor'
  water: getWaterById('pine_cove'),
  tide: getTideById('dawn_rising'),
  harbor,
  liveWell,
  liveBait: null,
  gearProfile: computeGearProfile(harbor.equippedRodId, harbor.equippedLineId, harbor.equippedLureId, null),
  cast,
  castPreview: null,
  bite,
  fight,
  tensionState,
  clock,
  scaleInspection: null,
  toast: { text: '', timer: 0 },
  audioOn: true,
};

function showToast(text, duration = 2.6) {
  state.toast.text = text;
  state.toast.timer = duration;
}

function refreshGear() {
  state.liveBait = getRiggedLiveBait(state.liveWell);
  state.gearProfile = computeGearProfile(
    harbor.equippedRodId,
    harbor.equippedLineId,
    harbor.equippedLureId,
    state.liveBait
  );
}

function switchWater(waterId) {
  state.water = getWaterById(waterId);
  populateAmbientFish(bite, state.water, state.tide, rng);
  cast.phase = 'ready';
  bite.stage = 'ambient';
  bite.stalker = null;
  fight.active = false;
  showToast(`Anchored at ${state.water.name} (${state.water.maxDepthM}m)`);
}

function cycleWater() {
  const unlocked = COASTAL_WATERS.filter((w) => harbor.unlockedWaters.includes(w.id));
  const curIdx = unlocked.findIndex((w) => w.id === state.water.id);
  const next = unlocked[(curIdx + 1) % unlocked.length] ?? unlocked[0];
  switchWater(next.id);
}

function cycleTide() {
  const curIdx = TIDE_WINDOWS.findIndex((t) => t.id === state.tide.id);
  state.tide = TIDE_WINDOWS[(curIdx + 1) % TIDE_WINDOWS.length];
  showToast(`${state.tide.name} (${state.tide.clockTime} · ${state.tide.pressureHpa} hPa)`);
}

function handlePrimaryDown() {
  if (state.mode !== 'fishing') return;
  if (fight.active) return;

  if (bite.stage === 'biting') {
    const hooked = attemptHookset(bite, cast, clock, rng);
    if (hooked) {
      foley.playHookSet();
      if (state.liveBait) {
        consumeRiggedLiveBait(liveWell);
        refreshGear();
      }
      beginFishFight(fight, hooked);
      tensionState.tension = 44;
      showToast(`${hooked.quality} HOOKSET! ${hooked.species.name}`, 1.8);
    }
    return;
  }

  if (cast.phase === 'ready') {
    startCastCharge(cast);
  }
}

function handlePrimaryUp() {
  if (state.mode !== 'fishing' || fight.active) return;
  if (cast.phase === 'charging') {
    const rodGeo = computeRodGeometry({ lean: 0, bow: false, reel: false }, cast.phase, fight, tensionState, clock);
    state.castPreview = launchCast(cast, rodGeo.tip, state.gearProfile, state.water, state.tide);
    foley.playCastWhoosh();
  }
}

function resolveScaleAction(action) {
  if (state.mode !== 'scale' || !state.scaleInspection) return;
  const ins = state.scaleInspection;
  const res = resolveScaleDecision(action, ins, liveWell, harbor, harbor.speciesRecords);
  const completed = recordContractProgress(harbor, ins, state.water, state.tide);
  refreshGear();
  state.scaleInspection = null;
  state.mode = 'fishing';
  cast.phase = 'ready';

  if (res.storedInWell) {
    showToast(`${ins.species.name} placed in Live-Well (${res.liveWellSlotsUsed}/3)`, 2.8);
  } else {
    foley.playHarborBell();
    const bonusStr = completed.length ? ` · Contract Done +${completed[0].reward}g!` : '';
    showToast(`${ins.species.name}: +${res.goldEarned}g${bonusStr}`, 2.8);
  }
}

const input = createInputController(canvas, {
  onPrimaryDown: handlePrimaryDown,
  onPrimaryUp: handlePrimaryUp,
  onKeyPress(k) {
    if (k === ' ') handlePrimaryDown();
    else if (k === 'w') {
      if (triggerJigTwitch(cast, clock, rng)) showToast('Jigged lure!', 0.9);
    } else if (k === 'q') {
      adjustDragWheel(tensionState, -2, state.gearProfile);
      foley.playDragClick();
    } else if (k === 'e') {
      adjustDragWheel(tensionState, 2, state.gearProfile);
      foley.playDragClick();
    } else if (k === 'b') {
      if (state.mode === 'scale') {
        resolveScaleAction('livewell');
      } else if (state.mode === 'fishing') {
        const rigged = cycleRiggedLiveBait(liveWell);
        refreshGear();
        showToast(rigged ? `Rigged Live Bait: ${rigged.name}` : 'Switched to Artificial Lure');
      }
    } else if (k === 't' && state.mode === 'fishing') {
      cycleTide();
    } else if (k === 'h') {
      state.mode = state.mode === 'harbor' ? 'fishing' : 'harbor';
    } else if (k === 'm') {
      state.audioOn = foley.toggle();
    } else if ((k === 'escape' || k === 'enter') && state.mode === 'harbor') {
      state.mode = 'fishing';
    } else if (/^[1-8]$/.test(k) && state.mode === 'fishing') {
      const target = COASTAL_WATERS[Number(k) - 1];
      if (target && harbor.unlockedWaters.includes(target.id)) switchWater(target.id);
      else if (target) showToast(`${target.name} unlocks in Harbor (${target.unlockCost}g)`);
    }
  },
  onKeyRelease(k) {
    if (k === ' ') handlePrimaryUp();
  },
});

const hud = createHudController({
  onToggleAudio() {
    state.audioOn = foley.toggle();
  },
  onCycleWater: cycleWater,
  onCycleTide: cycleTide,
  onOpenHarbor() {
    state.mode = state.mode === 'harbor' ? 'fishing' : 'harbor';
  },
  onSelectLiveWellSlot(index) {
    const rigged = selectLiveWellSlot(liveWell, index);
    refreshGear();
    showToast(rigged ? `Rigged Live Bait: ${rigged.name}` : 'Artificial Lure Ready');
  },
  onScaleDecision: resolveScaleAction,
  onSetHarborTab(tab) {
    harbor.tab = tab;
  },
  onSetOutfitterCategory(cat) {
    harbor.outfitterCategory = cat;
  },
  onBuyOrEquipGear(cat, id) {
    const res = buyOrEquipGear(harbor, cat, id);
    if (res.ok) {
      refreshGear();
      foley.playHarborBell();
      showToast(`${res.action === 'purchased' ? 'Bought & Equipped' : 'Equipped'} ${res.item.name}`);
    } else {
      showToast(res.reason || 'Insufficient gold');
    }
  },
  onSelectOrCharterWater(waterId) {
    const res = unlockOrSelectWater(harbor, waterId);
    if (res.ok) {
      switchWater(waterId);
      if (res.unlocked) foley.playHarborBell();
      state.mode = 'fishing';
    } else {
      showToast(res.reason || 'Cannot charter yet');
    }
  },
  onSailNextTide() {
    if (harbor.dayCatches > 0) startNewHarborDay(harbor);
    cycleTide();
    state.mode = 'fishing';
  },
});

function seedShowcaseRoster() {
  const discoveredIds = [
    'silverside_anchovy',
    'harbor_pilchard',
    'kelp_perch',
    'copper_menhaden',
    'sea_run_brookie',
    'coastal_chinook',
    'spotted_tiger_muskie',
    'amber_yellowtail',
    'gilded_giant_sturgeon',
    'cobalt_sword_marlin',
    'amethyst_lantern_angler',
  ];
  for (const id of discoveredIds) {
    const sp = getSpeciesById(id);
    harbor.speciesRecords[id] = { count: 1, bestLb: Number((sp.maxLb * 0.72).toFixed(1)) };
  }
}

function makeWellEntry(speciesId) {
  const sp = getSpeciesById(speciesId);
  return {
    speciesId,
    name: sp.name,
    morph: sp.morph,
    tier: sp.tier,
    weightLb: Number(((sp.minLb + sp.maxLb) * 0.55).toFixed(1)),
    lengthIn: sp.baseLengthIn,
    colors: sp.colors,
    pattern: sp.pattern,
    predatorAttracts: sp.predatorAttracts,
    baseValue: sp.baseValue,
    chainMultiplierPotential: sp.tier === 'mid' ? 2.2 : 1.8,
  };
}

export function applyShotPreset(shotName) {
  if (!shotName) return false;
  clock.simTime = 14.2;
  clock.wavePhase = 1.4;
  clock.droplets = [];
  clock.ripples = [];
  clock.bubbles = [];

  if (shotName === 'cover-breach') {
    state.mode = 'fishing';
    Object.assign(harbor, {
      day: 1,
      gold: 485,
      totalCatches: 4,
      unlockedWaters: ['pine_cove', 'saltmarsh_estuary', 'lantern_breakwater', 'emerald_kelp_shelf'],
      ownedRods: ['rod_01', 'rod_04'],
      ownedLines: ['line_01', 'line_04'],
      ownedLures: ['lure_01', 'lure_07'],
      equippedRodId: 'rod_04',
      equippedLineId: 'line_04',
      equippedLureId: 'lure_07',
    });
    state.water = getWaterById('emerald_kelp_shelf');
    state.tide = getTideById('golden_falling');
    liveWell.slots = [makeWellEntry('silverside_anchovy'), makeWellEntry('harbor_pilchard')];
    liveWell.riggedSlotIndex = 0;
    refreshGear();
    populateAmbientFish(bite, state.water, state.tide, rng);
    bite.stage = 'ambient';
    bite.stalker = null;

    Object.assign(fight, {
      active: true,
      species: getSpeciesById('cobalt_sword_marlin'),
      weightLb: 28.4,
      lengthIn: 51.2,
      chainInfo: { active: true, multiplier: 1.8, label: 'LIVE-BAIT CHAIN ×1.8' },
      tell: TELL_STATES.BREACH,
      tellTimer: 1.0,
      breachDuration: 1.85,
      breachArcT: 0.48,
      distM: 14.2,
      depthM: 0.2,
      x: 780,
      y: 142,
      fishDir: -1,
      fishAngle: -0.44,
      stamina: 42,
      maxStamina: 112,
      hookIntegrity: 94,
      statusLabel: 'BREACH JUMP! BOW ROD [S]',
    });
    Object.assign(tensionState, { tension: 72, dragLb: 18, rodBend: 0.76 });
    spawnSplashBurst(clock, rng, 774, HORIZON_Y + 2, 28, 1.45, '#f6fbff');
    spawnSurfaceRipple(clock, 774, HORIZON_Y + 2, 88, 1.6, '#ffe7a6');
    return true;
  }

  if (shotName === 'dawn-bite') {
    state.mode = 'fishing';
    Object.assign(harbor, { day: 2, gold: 740, totalCatches: 6, equippedRodId: 'rod_04', equippedLineId: 'line_04', equippedLureId: 'lure_04' });
    state.water = getWaterById('saltmarsh_estuary');
    state.tide = getTideById('dawn_rising');
    liveWell.slots = [makeWellEntry('copper_menhaden')];
    liveWell.riggedSlotIndex = 0;
    refreshGear();
    populateAmbientFish(bite, state.water, state.tide, rng);
    bite.ambientFish.forEach((f) => {
      if (Math.abs(f.x - 700) < 120 && f.y < 380) f.y += 110;
    });
    fight.active = false;
    Object.assign(cast, { phase: 'in_water', lureDistM: 29, lureDepthM: 1.4, lureX: 734, lureY: 288 });
    Object.assign(bite, {
      stage: 'biting',
      biteTimer: 1.65,
      biteMaxWindowSec: 2.25,
      isLiveBaitAmbush: true,
      chainInfo: { active: true, multiplier: 1.8, label: 'LIVE-BAIT CHAIN ×1.8' },
      stalker: { species: getSpeciesById('spotted_tiger_muskie'), x: 642, y: 318, dir: 1, angle: -0.36, scale: 1.24 },
    });
    spawnSurfaceRipple(clock, 734, HORIZON_Y + 2, 78, 1.5, '#ffe49e');
    spawnSurfaceRipple(clock, 734, HORIZON_Y + 2, 46, 1.2, '#ffffff');
    spawnSplashBurst(clock, rng, 734, HORIZON_Y + 2, 20, 1.05, '#f2f9ff');
    return true;
  }

  if (shotName === 'scale-livewell') {
    state.mode = 'scale';
    Object.assign(harbor, {
      day: 2,
      gold: 740,
      totalCatches: 8,
      unlockedWaters: COASTAL_WATERS.slice(0, 7).map((w) => w.id),
      equippedRodId: 'rod_06',
      equippedLineId: 'line_06',
      equippedLureId: 'lure_13',
    });
    state.water = getWaterById('bioluminescent_drop');
    state.tide = getTideById('moonlit_spring');
    liveWell.slots = [makeWellEntry('glow_lanternfish')];
    liveWell.riggedSlotIndex = 0;
    refreshGear();
    populateAmbientFish(bite, state.water, state.tide, rng);
    state.scaleInspection = {
      catchNumber: 8,
      species: getSpeciesById('amethyst_lantern_angler'),
      weightLb: 24.8,
      lengthIn: 38.4,
      waterName: state.water.name,
      waterIndex: state.water.index,
      tideName: state.tide.name,
      rawGold: 289,
      chainMult: 1.8,
      sellGold: 520,
      releaseGold: 110,
      isNewRecord: true,
      dialMaxLb: 40,
      badges: [
        { label: 'APEX LEVIATHAN', kind: 'apex' },
        { label: 'NEW RECORD', kind: 'record' },
        { label: '1.8× LIVE-BAIT CHAIN', kind: 'chain' },
      ],
    };
    return true;
  }

  if (shotName === 'harbor-atlas') {
    state.mode = 'harbor';
    Object.assign(harbor, {
      day: 2,
      gold: 1260,
      dayGold: 940,
      dayWeightLb: 68.4,
      dayCatches: 8,
      totalCatches: 8,
      dayContractBonus: 180,
      unlockedWaters: COASTAL_WATERS.slice(0, 7).map((w) => w.id),
      ownedRods: ['rod_01', 'rod_04', 'rod_06'],
      ownedLines: ['line_01', 'line_04', 'line_06'],
      ownedLures: ['lure_01', 'lure_07', 'lure_13'],
      equippedRodId: 'rod_06',
      equippedLineId: 'line_06',
      equippedLureId: 'lure_13',
      tab: 'outfitter',
      outfitterCategory: 'rods',
      activeContractIds: ['c19', 'c09'],
      completedContracts: ['c19'],
      contractProgress: { c19: 1, c09: 0 },
      dayRows: [
        { speciesId: 'amethyst_lantern_angler', name: 'Amethyst Lantern Angler', weightLb: 24.8, waterName: 'Bioluminescent Drop', chainMult: 1.8, goldEarned: 520, disposition: 'sold' },
        { speciesId: 'spotted_tiger_muskie', name: 'Spotted Tiger Muskie', weightLb: 16.4, waterName: 'Saltmarsh Estuary', chainMult: 1.8, goldEarned: 240, disposition: 'sold' },
        { speciesId: 'cobalt_sword_marlin', name: 'Cobalt Sword-Marlin', weightLb: 25.1, waterName: 'Emerald Kelp Shelf', chainMult: 1.8, goldEarned: 180, disposition: 'sold' },
        { speciesId: 'glow_lanternfish', name: 'Glow Lanternfish', weightLb: 1.1, waterName: 'Bioluminescent Drop', chainMult: 1.0, goldEarned: 0, disposition: 'livewell' },
      ],
    });
    seedShowcaseRoster();
    state.water = getWaterById('lantern_breakwater');
    state.tide = getTideById('moonlit_spring');
    refreshGear();
    return true;
  }
  return false;
}

function stepSimulation(dt) {
  if (state.toast.timer > 0) state.toast.timer = Math.max(0, state.toast.timer - dt);
  if (shotParam) {
    // Showcase presets hold their dramatic moment with subtle wave/ambient motion
    return;
  }
  if (state.mode !== 'fishing') return;

  const fightInputs = input.readFightInputs();
  const rodGeo = computeRodGeometry(fightInputs, cast.phase, fight, tensionState, clock);

  if (cast.phase === 'charging') {
    state.castPreview = computeTrajectoryPreview(rodGeo.tip, cast.charge, state.gearProfile, state.water, state.tide);
  }

  const castEvt = stepCastPhysics(cast, dt, state.gearProfile, state.water, state.tide, rodGeo.tip, clock, rng, fightInputs.reel && !fight.active);
  if (castEvt === 'splash') foley.playSplash();

  const biteEvt = stepBiteEngine(bite, dt, cast, state.water, state.tide, state.gearProfile, state.liveBait, clock, rng);
  if (biteEvt === 'bite_started') foley.playBiteChime();
  if (biteEvt === 'bite_missed') showToast('Fish spit the hook — cast again!');

  if (fight.active) {
    const fightRes = stepFishFight(fight, dt, fightInputs, state.water, clock, rng);
    const tensionRes = stepLineTension(tensionState, dt, fight, fightRes.tensionDelta, state.gearProfile);

    if (tensionRes.snapped || tensionRes.slackLost || fightRes.outcome === 'escaped') {
      fight.active = false;
      cast.phase = 'ready';
      showToast(tensionRes.reason || fightRes.reason || 'Fish escaped!', 3.0);
    } else if (fightRes.outcome === 'landed') {
      cast.phase = 'ready';
      state.scaleInspection = buildScaleInspection(fightRes.catchRecord, state.water, state.tide, harbor, harbor.speciesRecords);
      state.mode = 'scale';
      foley.playHarborBell();
    }
  }
}

function renderFrame() {
  const fightInputs = input.readFightInputs();
  const rodGeo = computeRodGeometry(fightInputs, cast.phase, fight, tensionState, clock);

  ctx.save();
  if (clock.shakeMagnitude > 0.2 && !shotParam) {
    ctx.translate((rng() - 0.5) * clock.shakeMagnitude, (rng() - 0.5) * clock.shakeMagnitude);
  }
  renderSkyAndMood(ctx, state.water, state.tide, rodGeo, clock);
  renderCutawayWater(ctx, state, rodGeo);
  ctx.restore();

  hud.sync(state);
}

let lastFrameMs = performance.now();
function frameLoop(nowMs) {
  const rawDt = (nowMs - lastFrameMs) / 1000;
  lastFrameMs = nowMs;
  advanceFixedTimestep(clock, rawDt, HORIZON_Y, stepSimulation);
  renderFrame();
  requestAnimationFrame(frameLoop);
}

populateAmbientFish(bite, state.water, state.tide, rng);
refreshGear();
if (shotParam) applyShotPreset(shotParam);
renderFrame();
requestAnimationFrame(frameLoop);

window.__TIDECHAIN__ = {
  applyShotPreset,
  getStateSnapshot() {
    return {
      mode: state.mode,
      water: state.water.id,
      tide: state.tide.id,
      day: harbor.day,
      gold: harbor.gold,
      totalCatches: harbor.totalCatches,
      speciesCount: SPECIES_CATALOG.length,
      watersCount: COASTAL_WATERS.length,
      tidesCount: TIDE_WINDOWS.length,
      rodsCount: RODS_CATALOG.length,
      linesCount: LINES_CATALOG.length,
      luresCount: LURES_CATALOG.length,
      contractsCount: HARBOR_CONTRACTS.length,
      liveWellSlots: liveWell.slots.length,
      fightTell: fight.active ? fight.tell : null,
      biteStage: bite.stage,
      scaleSpecies: state.scaleInspection?.species.id ?? null,
    };
  },
  // Expose deterministic test helpers for automated playtest verification
  testTriggerBite(speciesId = 'spotted_tiger_muskie') {
    cast.phase = 'in_water';
    cast.lureDistM = 24;
    cast.lureDepthM = 4;
    bite.stage = 'biting';
    bite.biteTimer = 2.0;
    bite.biteMaxWindowSec = 2.0;
    bite.isLiveBaitAmbush = Boolean(state.liveBait);
    bite.stalker = { species: getSpeciesById(speciesId), x: 640, y: 310, dir: 1, angle: 0, scale: 1 };
    return true;
  },
};
