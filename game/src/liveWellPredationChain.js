/**
 * TIDECHAIN Core Hook: 3-slot Aerated Live-Well holding live caught fish,
 * rigging any stored fish as Live Bait to summon deeper Apex Predators at 1.5x-2.5x value.
 */

export const LIVE_WELL_CAPACITY = 3;

export function createLiveWellState(initialItems = []) {
  return {
    slots: initialItems.slice(0, LIVE_WELL_CAPACITY),
    riggedSlotIndex: initialItems.length > 0 ? 0 : -1,
  };
}

export function getRiggedLiveBait(liveWell) {
  if (!liveWell || liveWell.riggedSlotIndex < 0) return null;
  return liveWell.slots[liveWell.riggedSlotIndex] ?? null;
}

export function computeLiveBaitChain(baitEntry, targetSpecies) {
  if (!baitEntry || !targetSpecies) {
    return { active: false, multiplier: 1.0, label: null };
  }
  const tierRank = { forage: 1, mid: 2, apex: 3 };
  const baitRank = tierRank[baitEntry.tier] ?? 1;
  const targetRank = tierRank[targetSpecies.tier] ?? 1;

  let multiplier = 1.0;
  if (targetRank === 3 && baitRank === 2) multiplier = 2.2;
  else if (targetRank === 3 && baitRank === 1) multiplier = 1.8;
  else if (targetRank === 2 && baitRank === 1) multiplier = 1.5;
  else if (targetRank >= baitRank) multiplier = 1.5;

  const affinityMatch = (baitEntry.predatorAttracts ?? []).some((tag) => {
    if (tag === targetSpecies.morph) return true;
    if (tag === 'marlin' && targetSpecies.morph === 'billfish') return true;
    if (tag === 'tuna' && targetSpecies.morph === 'tuna_pelagic') return true;
    if (tag === 'muskie' && targetSpecies.id.includes('muskie')) return true;
    if (tag === 'angler' && targetSpecies.morph === 'deep_angler') return true;
    if (tag === 'oarfish' && targetSpecies.morph === 'eel_oar') return true;
    if (tag === 'ray' && targetSpecies.morph === 'flat_ray') return true;
    if (tag === 'snapper' && targetSpecies.morph === 'reef_snapper') return true;
    return false;
  });

  if (affinityMatch) {
    multiplier = Math.min(2.5, Number((multiplier + 0.3).toFixed(2)));
  }

  return {
    active: multiplier > 1.0,
    multiplier,
    label: `LIVE-BAIT CHAIN ×${multiplier.toFixed(1)}`,
    affinityMatch,
  };
}

export function storeCatchInLiveWell(liveWell, catchRecord) {
  if (liveWell.slots.length >= LIVE_WELL_CAPACITY) {
    return { stored: false, reason: 'Live-Well full (3/3 slots)' };
  }
  const entry = {
    speciesId: catchRecord.species.id,
    name: catchRecord.species.name,
    morph: catchRecord.species.morph,
    tier: catchRecord.species.tier,
    weightLb: catchRecord.weightLb,
    lengthIn: catchRecord.lengthIn,
    colors: catchRecord.species.colors,
    pattern: catchRecord.species.pattern,
    predatorAttracts: catchRecord.species.predatorAttracts,
    baseValue: catchRecord.species.baseValue,
    chainMultiplierPotential: catchRecord.species.tier === 'mid' ? 2.2 : catchRecord.species.tier === 'forage' ? 1.8 : 1.5,
  };
  liveWell.slots.push(entry);
  if (liveWell.riggedSlotIndex < 0) {
    liveWell.riggedSlotIndex = liveWell.slots.length - 1;
  }
  return { stored: true, slotIndex: liveWell.slots.length - 1 };
}

export function cycleRiggedLiveBait(liveWell) {
  if (liveWell.slots.length === 0) {
    liveWell.riggedSlotIndex = -1;
    return null;
  }
  if (liveWell.riggedSlotIndex + 1 >= liveWell.slots.length) {
    liveWell.riggedSlotIndex = -1; // unrig back to artificial lure
    return null;
  }
  liveWell.riggedSlotIndex += 1;
  return liveWell.slots[liveWell.riggedSlotIndex];
}

export function selectLiveWellSlot(liveWell, index) {
  if (index < 0 || index >= liveWell.slots.length) {
    liveWell.riggedSlotIndex = -1;
    return null;
  }
  liveWell.riggedSlotIndex = liveWell.riggedSlotIndex === index ? -1 : index;
  return getRiggedLiveBait(liveWell);
}

export function consumeRiggedLiveBait(liveWell) {
  if (liveWell.riggedSlotIndex < 0 || liveWell.riggedSlotIndex >= liveWell.slots.length) return null;
  const [used] = liveWell.slots.splice(liveWell.riggedSlotIndex, 1);
  if (liveWell.slots.length === 0) liveWell.riggedSlotIndex = -1;
  else liveWell.riggedSlotIndex = Math.min(liveWell.riggedSlotIndex, liveWell.slots.length - 1);
  return used;
}
