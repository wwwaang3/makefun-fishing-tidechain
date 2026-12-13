/**
 * 16 Rods, 16 Lines, and 24 Lures / Live-Rig Profiles.
 * Gear alters cast distance (m), sink rate (m/s), depth reach, glow radius, and snap test (lb).
 */

const ROD_ROWS = [
  ['rod_01', 1, 'Harbor Ash Rod', 28, 0.72, 1.0, 14, 0],
  ['rod_02', 2, 'Estuary Cane Pole', 32, 0.78, 1.04, 16, 85],
  ['rod_03', 3, 'Tidepool Willow Flex', 35, 0.84, 1.08, 18, 145],
  ['rod_04', 4, 'Split-Cane Surf Rod', 39, 0.88, 1.12, 21, 220],
  ['rod_05', 5, 'Cedar Jetty Whip', 42, 0.9, 1.16, 23, 310],
  ['rod_06', 6, 'Kelpbed Composite', 46, 0.86, 1.2, 26, 420],
  ['rod_07', 7, 'Saltwind Graphite 8ft', 50, 0.82, 1.24, 28, 540],
  ['rod_08', 8, 'Breakwater Jig Master', 53, 0.78, 1.28, 30, 680],
  ['rod_09', 9, 'Ruin Arch Carbon', 57, 0.76, 1.32, 33, 840],
  ['rod_10', 10, 'Pelagic Surf Caster', 61, 0.74, 1.36, 36, 1020],
  ['rod_11', 11, 'Squall Titanium Spine', 64, 0.7, 1.4, 39, 1240],
  ['rod_12', 12, 'Thermocline Hunter', 68, 0.68, 1.44, 42, 1480],
  ['rod_13', 13, 'Marlin Stand-Up Spar', 72, 0.66, 1.48, 46, 1760],
  ['rod_14', 14, 'Lantern Abyssal Jig', 76, 0.64, 1.52, 50, 2100],
  ['rod_15', 15, 'Trench Boron Sovereign', 80, 0.62, 1.56, 54, 2520],
  ['rod_16', 16, 'Leviathan Goldwind IX', 85, 0.6, 1.62, 60, 3100],
];

const LINE_ROWS = [
  ['line_01', 1, 'Tarred Hemp 10lb', 12, 0.94, 0.85, '#d8c89e', 0],
  ['line_02', 2, 'Mono Pine 14lb', 15, 0.98, 0.92, '#d8ebf2', 65],
  ['line_03', 3, 'Clear Fluoro 16lb', 18, 1.05, 1.04, '#cfeef5', 115],
  ['line_04', 4, 'Braided Sea-Silk 20lb', 22, 1.08, 1.06, '#8ad4b9', 180],
  ['line_05', 5, 'Kelp-Camo Braid 24lb', 26, 1.1, 1.12, '#64c29a', 260],
  ['line_06', 6, 'Sinker Leadcore 28lb', 30, 1.24, 1.05, '#8db4cf', 350],
  ['line_07', 7, 'High-Vis Amber 32lb', 34, 1.12, 1.08, '#f2c166', 450],
  ['line_08', 8, 'Deep Fluoro Pro 36lb', 38, 1.2, 1.18, '#bfefff', 560],
  ['line_09', 9, '8-Strand Dyneema 40lb', 42, 1.18, 1.16, '#8ce6da', 700],
  ['line_10', 10, 'Pelagic Wire-Leader 45lb', 46, 1.28, 1.14, '#b4c6d9', 860],
  ['line_11', 11, 'Storm Kevlar Core 50lb', 52, 1.26, 1.18, '#e6b873', 1050],
  ['line_12', 12, 'Thermocline Silk 56lb', 58, 1.32, 1.24, '#7ee6ff', 1280],
  ['line_13', 13, 'Marlin Dacron 62lb', 64, 1.34, 1.22, '#f5d287', 1540],
  ['line_14', 14, 'Bio-Lumen Braid 68lb', 70, 1.38, 1.28, '#6bf2ff', 1850],
  ['line_15', 15, 'Titanium Trace 76lb', 78, 1.44, 1.26, '#c4d4f2', 2220],
  ['line_16', 16, 'Abyssal Aramid 86lb', 88, 1.5, 1.34, '#ffd978', 2700],
];

const LURE_ROWS = [
  ['lure_01', 'Cedar Topwater Popper', 'surface', 0.45, 12, 1.0, '#e07a52', 0],
  ['lure_02', 'Tin Herring Spoon', 'surface', 1.15, 16, 1.05, '#d8e5ed', 50],
  ['lure_03', 'Marsh Crab Bucktail', 'thermocline', 1.85, 14, 1.08, '#c98842', 75],
  ['lure_04', 'Silver Pilchard Swimbait', 'surface', 0.9, 18, 1.12, '#8cc7db', 105],
  ['lure_05', 'Kelp Frog Twitcher', 'surface', 0.4, 15, 1.14, '#6ca856', 135],
  ['lure_06', 'Amber Feather Jig', 'thermocline', 2.2, 20, 1.16, '#ebb654', 170],
  ['lure_07', 'Crimson Squid Skirt', 'thermocline', 2.4, 24, 1.2, '#d64b5a', 210],
  ['lure_08', 'Needlefish Pencil Bait', 'surface', 0.65, 18, 1.22, '#45a3c4', 250],
  ['lure_09', 'Copper Spinner Blade', 'thermocline', 1.95, 22, 1.24, '#cf7c44', 295],
  ['lure_10', 'Ruin Bell Deep Crank', 'thermocline', 2.65, 24, 1.26, '#6eb8b0', 345],
  ['lure_11', 'Mackerel Diver Plug', 'thermocline', 2.1, 22, 1.28, '#3b829e', 400],
  ['lure_12', 'Moonstone Flutter Spoon', 'abyss', 3.3, 34, 1.3, '#b8dcff', 460],
  ['lure_13', 'Lantern Phosphor Jig', 'abyss', 3.6, 46, 1.34, '#61f0ff', 530],
  ['lure_14', 'Gold-Leaf Sabiki Rig', 'surface', 1.2, 24, 1.32, '#f5cf6e', 590],
  ['lure_15', 'Goliath Bottom Dropper', 'abyss', 4.1, 28, 1.36, '#c48f4d', 660],
  ['lure_16', 'Cobalt Marlin Chugger', 'surface', 0.85, 28, 1.4, '#2b7fd4', 740],
  ['lure_17', 'Emerald Kelp Tube', 'thermocline', 2.5, 26, 1.38, '#44b88e', 820],
  ['lure_18', 'Stormfront Iron Pirks', 'abyss', 4.5, 30, 1.42, '#cad8e6', 910],
  ['lure_19', 'Violet Esca Teaser', 'abyss', 3.85, 56, 1.46, '#b584ff', 1020],
  ['lure_20', 'Saffron Tuna Bullet', 'thermocline', 2.95, 32, 1.48, '#f0b843', 1140],
  ['lure_21', 'Pearl Sand-Eel Swimmer', 'thermocline', 2.35, 28, 1.44, '#eef4fa', 1260],
  ['lure_22', 'Biolume Squid Rig', 'abyss', 4.2, 62, 1.54, '#4cf7e5', 1420],
  ['lure_23', 'Obsidian Abyssal Strobe', 'abyss', 4.8, 68, 1.58, '#789eff', 1620],
  ['lure_24', 'Sovereign Crown Rig', 'abyss', 4.4, 64, 1.65, '#ffd86b', 1900],
];

export const RODS_CATALOG = ROD_ROWS.map((r) => ({ id: r[0], tier: r[1], name: r[2], maxCastM: r[3], flex: r[4], hookBonus: r[5], dragCapLb: r[6], price: r[7] }));
export const LINES_CATALOG = LINE_ROWS.map((l) => ({ id: l[0], tier: l[1], name: l[2], testLb: l[3], sinkMult: l[4], stealth: l[5], color: l[6], price: l[7] }));
export const LURES_CATALOG = LURE_ROWS.map((u) => ({ id: u[0], name: u[1], stratum: u[2], sinkSpeed: u[3], glowRadius: u[4], attractMult: u[5], color: u[6], price: u[7] }));

export function computeGearProfile(rodId, lineId, lureId, liveBaitSummary = null) {
  const rod = RODS_CATALOG.find((r) => r.id === rodId) ?? RODS_CATALOG[0];
  const line = LINES_CATALOG.find((l) => l.id === lineId) ?? LINES_CATALOG[0];
  const lure = LURES_CATALOG.find((u) => u.id === lureId) ?? LURES_CATALOG[0];

  return {
    rod,
    line,
    lure,
    maxCastM: Math.max(20, Math.round(rod.maxCastM + (liveBaitSummary ? -2 : 0))),
    sinkVelocityMs: Number((lure.sinkSpeed * line.sinkMult * (liveBaitSummary ? 1.15 : 1)).toFixed(2)),
    snapMarginLb: Number(Math.min(rod.dragCapLb * 1.15, line.testLb).toFixed(1)),
    glowRadius: lure.glowRadius + (liveBaitSummary ? 18 : 0),
    stealth: line.stealth,
    hookWindowBonus: rod.hookBonus,
  };
}
