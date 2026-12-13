/**
 * 8 Coastal Waters, 6 Tide & Weather Windows, live Barometer (hPa),
 * Current speed (kt), and 3 depth strata boundaries.
 */

export const DEPTH_STRATA = [
  { id: 'surface', name: 'Surface', minM: 0, maxM: 6, yTopRatio: 0, yBotRatio: 0.285 },
  { id: 'thermocline', name: 'Thermocline', minM: 6, maxM: 18, yTopRatio: 0.285, yBotRatio: 0.625 },
  { id: 'abyss', name: 'Abyss', minM: 18, maxM: 45, yTopRatio: 0.625, yBotRatio: 1 },
];

const WATER_ROWS = [
  ['pine_cove', 1, 'Glass Pine Cove', 'Sheltered cedar inlet & eelgrass flats', 22, 0.92, 0.45, 0, 0.08, ['#247f86', '#175066', '#0b253a', '#79d8cf'], 0],
  ['saltmarsh_estuary', 2, 'Saltmarsh Estuary', 'Tidal reed channels & ambush eddies', 24, 0.78, 0.6, 0, 0.1, ['#2d7a72', '#1b4d52', '#0c2329', '#9cd8b8'], 0],
  ['lantern_breakwater', 3, 'Lantern Breakwater', 'Granite harbor mole & beacon shoals', 28, 0.85, 0.35, 0.2, 0.16, ['#25708a', '#164463', '#091f36', '#84c9e8'], 120],
  ['emerald_kelp_shelf', 4, 'Emerald Kelp Shelf', 'Sun-shafted kelp towers & pelagics', 34, 0.9, 0.95, 0, 0.14, ['#1d827e', '#12535e', '#072233', '#6fe0bf'], 260],
  ['sunken_ruin_channel', 5, 'Sunken Ruin Channel', 'Drowned limestone arches & current rips', 36, 0.82, 0.3, 0.95, 0.24, ['#256c84', '#16415c', '#0a1b30', '#7fc2dc'], 480],
  ['stormfront_shoal', 6, 'Stormfront Shoal', 'Whitecap outer shelf & migratory giants', 38, 0.72, 0.22, 0.1, 0.18, ['#245e78', '#153953', '#081629', '#86b8d4'], 760],
  ['bioluminescent_drop', 7, 'Bioluminescent Drop', 'Midnight plankton wall & glowing hunters', 42, 0.84, 0.28, 0.15, 0.92, ['#1b5079', '#112f5a', '#07112b', '#63e7ff'], 1120],
  ['obsidian_abyss', 8, 'Obsidian Abyss Trench', 'Volcanic chasm of ancient leviathans', 45, 0.76, 0.12, 0.45, 1.0, ['#183f66', '#0f2547', '#050b1c', '#8d9cff'], 1650],
];

export const COASTAL_WATERS = WATER_ROWS.map((w) => ({
  id: w[0],
  index: w[1],
  name: w[2],
  subtitle: w[3],
  maxDepthM: w[4],
  clarity: w[5],
  kelpDensity: w[6],
  ruinDensity: w[7],
  bioGlow: w[8],
  palette: { top: w[9][0], mid: w[9][1], deep: w[9][2], tint: w[9][3] },
  unlockCost: w[10],
}));

const TIDE_ROWS = [
  ['dawn_rising', 'Dawn Rising', '06:10', 1014, 'RISING', 1.4, 1.22, 1.1, 0.85, ['#3e486f', '#927b9b', '#e29e93', '#f7d5a8'], [0.78, 0.62, 34, '#ffe5ad', 'rgba(255,212,150,0.45)', false], 0.18, 'soft_dawn'],
  ['slack_noon', 'Slack Noon', '12:15', 1021, 'STEADY', 0.3, 1.0, 0.95, 0.55, ['#2f73b0', '#5ba2d6', '#9fd2ec', '#d8eff8'], [0.64, 0.32, 28, '#fff8db', 'rgba(255,248,210,0.38)', false], 0.04, 'fair_cumulus'],
  ['golden_falling', 'Golden Falling', '17:45', 1004, 'FALLING', -1.9, 1.28, 1.32, 1.25, ['#3b365a', '#995363', '#dc8759', '#f7cc85'], [0.74, 0.56, 36, '#ffd98f', 'rgba(255,180,90,0.52)', false], 0.08, 'anvil_storm'],
  ['pre_storm_squall', 'Pre-Storm Squall', '18:30', 997, 'DROPPING', -2.6, 1.38, 1.48, 1.65, ['#1f263b', '#414c69', '#7d6973', '#c88d68'], [0.82, 0.68, 26, '#ffbd7a', 'rgba(255,148,80,0.34)', false], 0.14, 'squall_shelf'],
  ['moonlit_spring', 'Moonlit Spring', '22:20', 1018, 'STEADY', 2.1, 1.18, 1.4, 1.05, ['#091024', '#132146', '#213a6c', '#3b5d8c'], [0.77, 0.42, 30, '#f3f7ff', 'rgba(182,216,255,0.42)', true], 0.06, 'night_wisps'],
  ['fog_ebb', 'Fog Ebb', '04:50', 1009, 'SLOW FALL', -1.1, 1.15, 1.24, 0.7, ['#263143', '#495a6d', '#7d92a1', '#b7c7ce'], [0.7, 0.58, 30, '#e5eef4', 'rgba(215,232,242,0.35)', false], 0.28, 'mist_bank'],
];

export const TIDE_WINDOWS = TIDE_ROWS.map((t) => ({
  id: t[0],
  name: t[1],
  clockTime: t[2],
  pressureHpa: t[3],
  pressureTrend: t[4],
  currentKt: t[5],
  biteBonus: t[6],
  apexBonus: t[7],
  waveHeight: t[8],
  sky: t[9],
  sun: { xRatio: t[10][0], yRatio: t[10][1], radius: t[10][2], color: t[10][3], glow: t[10][4], isMoon: t[10][5] },
  fogAlpha: t[11],
  cloudStyle: t[12],
}));

export function stratumForDepth(depthM) {
  if (depthM < 6) return DEPTH_STRATA[0];
  if (depthM < 18) return DEPTH_STRATA[1];
  return DEPTH_STRATA[2];
}

export function getWaterById(id) {
  return COASTAL_WATERS.find((w) => w.id === id) ?? COASTAL_WATERS[0];
}

export function getTideById(id) {
  return TIDE_WINDOWS.find((t) => t.id === id) ?? TIDE_WINDOWS[0];
}
