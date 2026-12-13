/**
 * Cream-vellum Brass Spring-Scale Plaquette:
 * Evaluates weight (lb), length (in), species rarity/record badges,
 * Live-Bait Chain bonus (1.5x-2.5x), and dispatches Sell / Live-Well / Release.
 */

import { LIVE_WELL_CAPACITY, storeCatchInLiveWell } from './liveWellPredationChain.js';

export function buildScaleInspection(catchRecord, water, tide, ledger, speciesRecords) {
  const sp = catchRecord.species;
  const prevBest = speciesRecords[sp.id]?.bestLb ?? 0;
  const isNewRecord = catchRecord.weightLb > prevBest;
  const chainMult = catchRecord.chainInfo?.active ? catchRecord.chainInfo.multiplier : 1.0;

  const weightFactor = catchRecord.weightLb / Math.max(0.4, (sp.minLb + sp.maxLb) * 0.5);
  const rawGold = Math.round(sp.baseValue * (0.8 + weightFactor * 0.38));
  const sellGold = Math.round(rawGold * chainMult);
  const releaseGold = Math.max(14, Math.round(sellGold * 0.22));

  const badges = [];
  if (sp.tier === 'apex') badges.push({ label: 'APEX LEVIATHAN', kind: 'apex' });
  else if (sp.tier === 'mid') badges.push({ label: 'SPORT CATCH', kind: 'mid' });
  else badges.push({ label: 'FORAGE BAIT', kind: 'forage' });

  if (isNewRecord) badges.push({ label: 'NEW RECORD', kind: 'record' });
  if (chainMult > 1.0) badges.push({ label: `${chainMult.toFixed(1)}× LIVE-BAIT CHAIN`, kind: 'chain' });

  return {
    catchNumber: ledger.totalCatches + 1,
    species: sp,
    weightLb: catchRecord.weightLb,
    lengthIn: catchRecord.lengthIn,
    waterName: water.name,
    waterIndex: water.index,
    tideName: tide.name,
    rawGold,
    chainMult,
    sellGold,
    releaseGold,
    isNewRecord,
    badges,
    dialMaxLb: Math.max(30, Math.ceil(Math.max(catchRecord.weightLb * 1.28, sp.maxLb * 1.1) / 10) * 10),
  };
}

export function resolveScaleDecision(action, inspection, liveWell, ledger, speciesRecords) {
  const sp = inspection.species;
  const prev = speciesRecords[sp.id] ?? { count: 0, bestLb: 0 };
  speciesRecords[sp.id] = {
    count: prev.count + 1,
    bestLb: Math.max(prev.bestLb, inspection.weightLb),
  };
  ledger.totalCatches += 1;
  ledger.dayCatches += 1;
  ledger.dayWeightLb = Number((ledger.dayWeightLb + inspection.weightLb).toFixed(1));

  let goldEarned = 0;
  let storedInWell = false;
  let disposition = 'sold';

  if (action === 'sell') {
    goldEarned = inspection.sellGold;
    disposition = 'sold';
  } else if (action === 'livewell') {
    const res = storeCatchInLiveWell(liveWell, {
      species: sp,
      weightLb: inspection.weightLb,
      lengthIn: inspection.lengthIn,
    });
    if (res.stored) {
      storedInWell = true;
      disposition = 'livewell';
    } else {
      goldEarned = inspection.sellGold;
      disposition = 'sold';
    }
  } else {
    goldEarned = inspection.releaseGold;
    disposition = 'released';
  }

  ledger.gold += goldEarned;
  ledger.dayGold += goldEarned;

  const entry = {
    speciesId: sp.id,
    name: sp.name,
    morph: sp.morph,
    tier: sp.tier,
    colors: sp.colors,
    pattern: sp.pattern,
    weightLb: inspection.weightLb,
    lengthIn: inspection.lengthIn,
    chainMult: inspection.chainMult,
    goldEarned,
    disposition,
    waterName: inspection.waterName,
  };
  ledger.dayRows.unshift(entry);
  if (ledger.dayRows.length > 14) ledger.dayRows.pop();

  return {
    goldEarned,
    storedInWell,
    disposition,
    liveWellSlotsUsed: liveWell.slots.length,
    liveWellCapacity: LIVE_WELL_CAPACITY,
  };
}
