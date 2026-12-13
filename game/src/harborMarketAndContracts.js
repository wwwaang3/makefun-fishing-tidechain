/**
 * 24 Harbor Contracts, Day Worth Ledger, Outfitter Purchases (16 Rods, 16 Lines, 24 Lures),
 * Coastal Water Charter Unlocks, and 60-Species Discovery Atlas state.
 */

import { LINES_CATALOG, LURES_CATALOG, RODS_CATALOG } from './gearAndCastProfiles.js';
import { SPECIES_CATALOG } from './speciesCatalog60.js';
import { COASTAL_WATERS } from './watersAndTides8.js';

export const HARBOR_CONTRACTS = [
  { id: 'c01', title: 'Cove Anchovy Skiff', desc: 'Land 2 Forage fish in Glass Pine Cove', target: 2, type: 'forage_count', water: 'pine_cove', reward: 95 },
  { id: 'c02', title: 'Dawn Brookie Run', desc: 'Catch a Sea-Run Brook Trout at Dawn', target: 1, type: 'species', speciesId: 'sea_run_brookie', reward: 120 },
  { id: 'c03', title: 'Live-Well Spark', desc: 'Land any predator using Live-Bait Chain', target: 1, type: 'chain_catch', reward: 135 },
  { id: 'c04', title: 'Estuary Tiger Ambush', desc: 'Catch Spotted Tiger Muskie via Live-Bait', target: 1, type: 'species_chain', speciesId: 'spotted_tiger_muskie', reward: 165 },
  { id: 'c05', title: 'Thermocline Probe', desc: 'Land 3 Thermocline fish (6-18m)', target: 3, type: 'stratum', stratum: 'thermocline', reward: 145 },
  { id: 'c06', title: 'Thirty-Pound Haul', desc: 'Land 30 lb total catch weight in one day', target: 30, type: 'day_weight', reward: 150 },
  { id: 'c07', title: 'Granite Breakwater', desc: 'Land 3 catches at Lantern Breakwater', target: 3, type: 'water_count', water: 'lantern_breakwater', reward: 160 },
  { id: 'c08', title: 'Kelp Shelf Sprinter', desc: 'Land Amberjack Yellowtail at Emerald Kelp Shelf', target: 1, type: 'species', speciesId: 'amber_yellowtail', reward: 175 },
  { id: 'c09', title: 'Marlin Breach Trophy', desc: 'Land 20+ lb Cobalt Sword-Marlin via Live-Bait', target: 1, type: 'species_chain', speciesId: 'cobalt_sword_marlin', reward: 220 },
  { id: 'c10', title: 'Saltmarsh Sturgeon', desc: 'Land Gilded Giant Sturgeon (22+ lb Apex)', target: 1, type: 'species', speciesId: 'gilded_giant_sturgeon', reward: 240 },
  { id: 'c11', title: 'Marsh Sovereign', desc: 'Land Sovereign Marsh Leviathan', target: 1, type: 'species', speciesId: 'sovereign_estuary_muskie', reward: 230 },
  { id: 'c12', title: 'Reef Goliath Bell', desc: 'Land Sovereign Reef Goliath at Breakwater/Ruins', target: 1, type: 'species', speciesId: 'sovereign_reef_goliath', reward: 255 },
  { id: 'c13', title: 'Ruin Arch Survey', desc: 'Discover 4 distinct species at Sunken Ruin Channel', target: 4, type: 'water_count', water: 'sunken_ruin_channel', reward: 195 },
  { id: 'c14', title: 'Moonlit Tide Watcher', desc: 'Land 2 catches during Moonlit Spring Tide', target: 2, type: 'tide_count', tide: 'moonlit_spring', reward: 170 },
  { id: 'c15', title: 'Pre-Storm Daredevil', desc: 'Land 2 catches during Pre-Storm Squall', target: 2, type: 'tide_count', tide: 'pre_storm_squall', reward: 185 },
  { id: 'c16', title: 'Ruin Monarch', desc: 'Land Ruin Coelacanth Monarch (Abyss Apex)', target: 1, type: 'species', speciesId: 'ruin_coelacanth_monarch', reward: 280 },
  { id: 'c17', title: 'Stormfront Pelagics', desc: 'Land 3 catches at Stormfront Shoal', target: 3, type: 'water_count', water: 'stormfront_shoal', reward: 210 },
  { id: 'c18', title: 'Sunflare Sovereign', desc: 'Land Sunflare Yellowfin Sovereign', target: 1, type: 'species', speciesId: 'sunflare_yellowfin_sovereign', reward: 300 },
  { id: 'c19', title: 'Bioluminescent Drop', desc: 'Land 20+ lb Abyss/Drop Catch via Live-Bait', target: 1, type: 'abyss_chain_20', reward: 180 },
  { id: 'c20', title: 'Amethyst Esca Hunt', desc: 'Land Amethyst Lantern Angler (Apex)', target: 1, type: 'species', speciesId: 'amethyst_lantern_angler', reward: 310 },
  { id: 'c21', title: 'Abyssal Expedition', desc: 'Land 3 Abyss stratum catches (18m+)', target: 3, type: 'stratum', stratum: 'abyss', reward: 240 },
  { id: 'c22', title: 'Silver Oarfish Legend', desc: 'Land Abyssal Silver Oarfish in Obsidian Trench', target: 1, type: 'species', speciesId: 'abyssal_silver_oarfish', reward: 360 },
  { id: 'c23', title: 'Coastal Naturalist', desc: 'Discover 20 distinct species in Atlas', target: 20, type: 'atlas_count', reward: 280 },
  { id: 'c24', title: 'Grand Chain Master', desc: 'Complete 4 Live-Bait Predation Chains', target: 4, type: 'chain_catch', reward: 320 },
];

export function createHarborState() {
  return {
    day: 1,
    gold: 140,
    dayGold: 0,
    dayWeightLb: 0,
    dayCatches: 0,
    totalCatches: 0,
    dayRows: [],
    unlockedWaters: ['pine_cove', 'saltmarsh_estuary'],
    ownedRods: ['rod_01'],
    ownedLines: ['line_01'],
    ownedLures: ['lure_01', 'lure_02'],
    equippedRodId: 'rod_01',
    equippedLineId: 'line_01',
    equippedLureId: 'lure_01',
    activeContractIds: ['c01', 'c03', 'c06'],
    contractProgress: {},
    completedContracts: [],
    dayContractBonus: 0,
    speciesRecords: {},
    tab: 'outfitter', // 'outfitter' | 'atlas' | 'waters'
    outfitterCategory: 'rods', // 'rods' | 'lines' | 'lures'
  };
}

export function recordContractProgress(harbor, inspection, water, tide) {
  const newlyCompleted = [];
  const discoveredCount = Object.keys(harbor.speciesRecords).length;

  for (const cid of harbor.activeContractIds) {
    if (harbor.completedContracts.includes(cid)) continue;
    const c = HARBOR_CONTRACTS.find((x) => x.id === cid);
    if (!c) continue;
    let cur = harbor.contractProgress[cid] ?? 0;

    if (c.type === 'forage_count' && inspection.species.tier === 'forage' && (!c.water || c.water === water.id)) cur += 1;
    else if (c.type === 'species' && inspection.species.id === c.speciesId) cur = 1;
    else if (c.type === 'species_chain' && inspection.species.id === c.speciesId && inspection.chainMult > 1) cur = 1;
    else if (c.type === 'chain_catch' && inspection.chainMult > 1) cur += 1;
    else if (c.type === 'stratum' && inspection.species.stratum === c.stratum) cur += 1;
    else if (c.type === 'water_count' && water.id === c.water) cur += 1;
    else if (c.type === 'tide_count' && tide.id === c.tide) cur += 1;
    else if (c.type === 'day_weight') cur = harbor.dayWeightLb;
    else if (c.type === 'atlas_count') cur = discoveredCount;
    else if (c.type === 'abyss_chain_20' && inspection.weightLb >= 20 && inspection.chainMult > 1 && inspection.species.stratum === 'abyss') cur = 1;

    harbor.contractProgress[cid] = cur;
    if (cur >= c.target) {
      harbor.completedContracts.push(cid);
      harbor.gold += c.reward;
      harbor.dayGold += c.reward;
      harbor.dayContractBonus += c.reward;
      newlyCompleted.push(c);
    }
  }
  return newlyCompleted;
}

export function buyOrEquipGear(harbor, category, itemId) {
  const catalog = category === 'rods' ? RODS_CATALOG : category === 'lines' ? LINES_CATALOG : LURES_CATALOG;
  const ownedKey = category === 'rods' ? 'ownedRods' : category === 'lines' ? 'ownedLines' : 'ownedLures';
  const eqKey = category === 'rods' ? 'equippedRodId' : category === 'lines' ? 'equippedLineId' : 'equippedLureId';
  const item = catalog.find((x) => x.id === itemId);
  if (!item) return { ok: false, reason: 'Item not found' };

  if (harbor[ownedKey].includes(itemId)) {
    harbor[eqKey] = itemId;
    return { ok: true, action: 'equipped', item };
  }
  if (harbor.gold < item.price) {
    return { ok: false, reason: `Need ${item.price}g` };
  }
  harbor.gold -= item.price;
  harbor[ownedKey].push(itemId);
  harbor[eqKey] = itemId;
  return { ok: true, action: 'purchased', item };
}

export function unlockOrSelectWater(harbor, waterId) {
  const w = COASTAL_WATERS.find((x) => x.id === waterId);
  if (!w) return { ok: false };
  if (harbor.unlockedWaters.includes(waterId)) return { ok: true, unlocked: false, water: w };
  if (harbor.gold < w.unlockCost) return { ok: false, reason: `Charter costs ${w.unlockCost}g` };
  harbor.gold -= w.unlockCost;
  harbor.unlockedWaters.push(waterId);
  return { ok: true, unlocked: true, water: w };
}

export function startNewHarborDay(harbor) {
  harbor.day += 1;
  harbor.dayGold = 0;
  harbor.dayWeightLb = 0;
  harbor.dayCatches = 0;
  harbor.dayContractBonus = 0;
  harbor.dayRows = [];
  const nextPool = HARBOR_CONTRACTS.filter((c) => !harbor.completedContracts.includes(c.id));
  harbor.activeContractIds = nextPool.slice(0, 3).map((c) => c.id);
}

export function summarizeAtlas(harbor) {
  const discovered = Object.keys(harbor.speciesRecords).length;
  const apexDiscovered = SPECIES_CATALOG.filter((s) => s.tier === 'apex' && harbor.speciesRecords[s.id]).length;
  return { discovered, total: SPECIES_CATALOG.length, apexDiscovered, totalApex: 8 };
}
