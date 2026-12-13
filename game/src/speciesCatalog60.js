/**
 * 60 Original Anatomically Painted Coastal Species across 10 silhouettes,
 * 3 food-web tiers (forage -> mid -> apex), and Live-Bait Predation Chain tags.
 */

const W = [
  'pine_cove',
  'saltmarsh_estuary',
  'lantern_breakwater',
  'emerald_kelp_shelf',
  'sunken_ruin_channel',
  'stormfront_shoal',
  'bioluminescent_drop',
  'obsidian_abyss',
];

const T = [
  'dawn_rising',
  'slack_noon',
  'golden_falling',
  'pre_storm_squall',
  'moonlit_spring',
  'fog_ebb',
];

// [id, name, latin, morph, tier, waterIdx[], tideIdx[], stratum, minLb, maxLb, lenIn, val, stam, aggro, breach, colors, pat, prey, attr]
const ROWS = [
  // --- 22 FORAGE SPECIES ---
  ['silverside_anchovy', 'Silverside Anchovy', 'Engraulis argentus', 'salmonid', 'forage', [0, 1, 2, 3], [0, 1, 2], 'surface', 0.3, 0.9, 7.2, 24, 18, 0.22, 0.05, ['#4c8ca8', '#cfe8f2', '#91c2d4'], 'stripe', 'plankton', ['pelagic', 'marlin', 'muskie']],
  ['harbor_pilchard', 'Harbor Pilchard', 'Sardinops portus', 'salmonid', 'forage', [0, 2, 3], [0, 2, 5], 'surface', 0.4, 1.3, 9.0, 28, 22, 0.25, 0.06, ['#3a6e8f', '#dcebf3', '#7eaec9'], 'dots', 'plankton', ['pelagic', 'tuna', 'marlin']],
  ['glass_smelt', 'Glass Smelt', 'Osmerus vitreus', 'salmonid', 'forage', [0, 1], [0, 5], 'surface', 0.2, 0.7, 6.4, 22, 16, 0.2, 0.04, ['#659f9c', '#e6f5f2', '#a8d5cf'], 'iridescent', 'plankton', ['muskie', 'sturgeon', 'salmonid']],
  ['copper_menhaden', 'Copper Menhaden', 'Brevoortia cuprea', 'reef_snapper', 'forage', [1, 2], [1, 2, 3], 'surface', 0.6, 1.8, 10.2, 34, 26, 0.28, 0.05, ['#8c6544', '#ebd2b1', '#c79769'], 'spots', 'plankton', ['muskie', 'snapper', 'ray']],
  ['emerald_shiner', 'Emerald Shiner', 'Notropis smaragdus', 'salmonid', 'forage', [0, 3], [0, 1], 'surface', 0.2, 0.6, 5.8, 20, 15, 0.18, 0.05, ['#2e8b74', '#d8f3e9', '#67c3a8'], 'stripe', 'plankton', ['salmonid', 'pelagic']],
  ['kelp_perch', 'Kelp Perch', 'Brachyistius frondis', 'reef_snapper', 'forage', [3, 0], [0, 1, 2], 'thermocline', 0.8, 2.2, 10.6, 38, 30, 0.34, 0.02, ['#457a49', '#d2dfaa', '#91b36b'], 'bars', 'crustacean', ['snapper', 'marlin', 'tuna']],
  ['amber_scad', 'Amber Scad', 'Decapterus succinus', 'tuna_pelagic', 'forage', [2, 3, 5], [2, 3], 'surface', 0.9, 2.6, 12.4, 42, 34, 0.38, 0.08, ['#8e7438', '#f0dfb4', '#cfa963'], 'stripe', 'small_fish', ['tuna', 'marlin', 'pelagic']],
  ['marsh_killifish', 'Marsh Killifish', 'Fundulus palus', 'koi_carp', 'forage', [1], [0, 1, 5], 'surface', 0.3, 1.1, 6.8, 26, 20, 0.24, 0.03, ['#5f6f3b', '#e2d7a4', '#9aa65f'], 'bars', 'crustacean', ['muskie', 'sturgeon']],
  ['tidepool_blenny', 'Tidepool Blenny', 'Blennius saxum', 'eel_oar', 'forage', [0, 2, 4], [1, 4], 'thermocline', 0.4, 1.4, 8.8, 32, 25, 0.3, 0.0, ['#6d5d4e', '#d6c2a7', '#9c8369'], 'mottled', 'crustacean', ['snapper', 'coelacanth', 'angler']],
  ['ribbon_needlefish', 'Ribbon Needlefish', 'Strongylura vitta', 'billfish', 'forage', [0, 3, 5], [0, 1, 2], 'surface', 0.7, 2.0, 18.5, 44, 32, 0.42, 0.26, ['#2b7f98', '#e5f5f9', '#6ab8cc'], 'stripe', 'small_fish', ['marlin', 'tuna']],
  ['silver_mullet', 'Silver Mullet', 'Mugil argenteus', 'koi_carp', 'forage', [1, 2], [0, 2, 5], 'surface', 1.1, 3.2, 13.8, 46, 36, 0.36, 0.14, ['#587487', '#e5edf2', '#95b2c4'], 'stripe', 'plankton', ['muskie', 'sturgeon', 'ray']],
  ['slate_rockling', 'Slate Rockling', 'Gaidropsarus lapis', 'eel_oar', 'forage', [2, 4], [4, 5], 'thermocline', 0.8, 2.4, 12.2, 40, 32, 0.35, 0.0, ['#4c5769', '#bcc5d1', '#7d8a9e'], 'mottled', 'crustacean', ['angler', 'coelacanth', 'ray']],
  ['rose_soldiersnap', 'Rose Soldierfish', 'Myripristis rosa', 'reef_snapper', 'forage', [4, 3], [2, 4], 'thermocline', 0.9, 2.5, 10.8, 48, 34, 0.38, 0.0, ['#b64148', '#f5b8ad', '#e3776d'], 'bars', 'crustacean', ['snapper', 'coelacanth', 'angler']],
  ['azure_flyingfish', 'Azure Flyingfish', 'Exocoetus caeruleus', 'salmonid', 'forage', [5, 3], [1, 2, 3], 'surface', 0.8, 2.1, 12.6, 48, 35, 0.4, 0.38, ['#245ea8', '#e2f1ff', '#62a4e8'], 'wing', 'plankton', ['tuna', 'marlin']],
  ['glow_lanternfish', 'Glow Lanternfish', 'Myctophum lucens', 'deep_angler', 'forage', [6, 7], [4, 5], 'thermocline', 0.5, 1.5, 7.6, 54, 28, 0.34, 0.0, ['#23376e', '#92d2ff', '#45e5ff'], 'glow_dots', 'plankton', ['angler', 'oarfish', 'coelacanth']],
  ['dusky_sanddab', 'Dusky Sanddab', 'Citharichthys umbra', 'flat_ray', 'forage', [0, 1, 4], [1, 5], 'thermocline', 0.7, 2.2, 10.4, 38, 30, 0.32, 0.0, ['#7a6852', '#cfc0a8', '#a39076'], 'spots', 'crustacean', ['ray', 'sturgeon', 'coelacanth']],
  ['crimson_cardinal', 'Crimson Cardinal', 'Apogon ruber', 'reef_snapper', 'forage', [4, 6], [4, 0], 'thermocline', 0.4, 1.2, 6.9, 44, 26, 0.3, 0.0, ['#9c2939', '#f29ea6', '#d65864'], 'stripe', 'crustacean', ['snapper', 'angler']],
  ['opal_mackerel', 'Opal Mackerel', 'Scomber opalus', 'tuna_pelagic', 'forage', [3, 5, 2], [0, 2, 3], 'surface', 1.2, 3.6, 15.2, 52, 42, 0.46, 0.1, ['#26697a', '#dff2f0', '#58b4ab'], 'tiger', 'small_fish', ['tuna', 'marlin', 'muskie']],
  ['gilded_croaker', 'Gilded Croaker', 'Micropogon auratus', 'koi_carp', 'forage', [1, 2], [2, 4], 'thermocline', 1.0, 2.9, 13.0, 46, 36, 0.38, 0.04, ['#8c7239', '#f2dfaa', '#c9a65a'], 'bars', 'crustacean', ['sturgeon', 'muskie', 'ray']],
  ['ghost_dragonet', 'Ghost Dragonet', 'Callionymus spectrum', 'deep_angler', 'forage', [6, 4], [4, 5], 'abyss', 0.6, 1.8, 9.4, 58, 32, 0.36, 0.0, ['#344a75', '#b9e8ff', '#74c8f2'], 'glow_dots', 'crustacean', ['angler', 'coelacanth', 'oarfish']],
  ['spined_saury', 'Spined Saury', 'Cololabis aculeus', 'billfish', 'forage', [5, 6], [2, 3, 4], 'surface', 0.9, 2.4, 14.5, 50, 36, 0.42, 0.16, ['#22588c', '#dcecf7', '#5e9ed4'], 'stripe', 'plankton', ['tuna', 'marlin', 'oarfish']],
  ['velvet_hatchetfish', 'Velvet Hatchetfish', 'Argyropelecus velum', 'deep_angler', 'forage', [7, 6], [4, 3], 'abyss', 0.5, 1.6, 6.8, 62, 30, 0.35, 0.0, ['#273452', '#c8def7', '#6bf0ff'], 'glow_dots', 'plankton', ['angler', 'coelacanth', 'oarfish']],

  // --- 30 MID-TIER SPECIES ---
  ['sea_run_brookie', 'Sea-Run Brook Trout', 'Salvelinus maris', 'salmonid', 'mid', [0, 1], [0, 5, 2], 'surface', 2.8, 7.6, 21.5, 96, 56, 0.54, 0.22, ['#2d645c', '#f0c69a', '#d46b4b'], 'spots', 'small_fish', ['sturgeon', 'muskie']],
  ['coastal_chinook', 'Coastal Chinook', 'Oncorhynchus regis', 'salmonid', 'mid', [0, 3, 2], [0, 2, 3], 'thermocline', 6.5, 16.8, 31.0, 138, 74, 0.64, 0.26, ['#2c6078', '#dce8ee', '#679eb2'], 'dots', 'small_fish', ['marlin', 'tuna', 'sturgeon']],
  ['silver_steelhead', 'Silver Steelhead', 'Oncorhynchus chalybs', 'salmonid', 'mid', [0, 5], [0, 3], 'surface', 4.5, 12.2, 26.8, 124, 68, 0.68, 0.34, ['#3a6f8f', '#ebf2f7', '#d8859a'], 'iridescent', 'small_fish', ['marlin', 'tuna']],
  ['spotted_tiger_muskie', 'Spotted Tiger Muskie', 'Esox tigrinus', 'salmonid', 'mid', [1, 0], [0, 2, 5], 'surface', 7.4, 19.6, 36.2, 162, 78, 0.74, 0.28, ['#4e6e42', '#e7dec0', '#96ae64'], 'tiger', 'small_fish', ['sturgeon', 'marlin']],
  ['bronze_drum', 'Bronze Channel Drum', 'Sciaenops aeneus', 'koi_carp', 'mid', [1, 2], [2, 4], 'thermocline', 5.2, 14.4, 27.4, 118, 66, 0.56, 0.08, ['#9e5b34', '#f2d3ab', '#d68f56'], 'spots', 'crustacean', ['ray', 'sturgeon']],
  ['jade_snook', 'Jade Estuary Snook', 'Centropomus viridis', 'salmonid', 'mid', [1, 2], [0, 4, 2], 'surface', 4.8, 13.5, 28.0, 126, 65, 0.66, 0.25, ['#436e5c', '#e6eee4', '#263830'], 'stripe', 'small_fish', ['muskie', 'ray']],
  ['vermilion_snapper', 'Vermilion Rock Snapper', 'Lutjanus cinnabaris', 'reef_snapper', 'mid', [2, 3, 4], [0, 1, 2], 'thermocline', 3.6, 10.4, 22.0, 112, 62, 0.58, 0.06, ['#b83b3e', '#f7baa4', '#e8685c'], 'bars', 'crustacean', ['snapper', 'coelacanth']],
  ['cobalt_kelp_bass', 'Cobalt Kelp Bass', 'Paralabrax caeruleus', 'reef_snapper', 'mid', [3, 0], [0, 1, 2], 'thermocline', 3.4, 9.8, 21.4, 108, 60, 0.56, 0.1, ['#2f6b74', '#cfe3d8', '#6da89e'], 'mottled', 'small_fish', ['marlin', 'snapper']],
  ['amber_yellowtail', 'Amberjack Yellowtail', 'Seriola aurea', 'tuna_pelagic', 'mid', [3, 5, 2], [2, 3], 'thermocline', 7.2, 18.8, 33.4, 156, 80, 0.72, 0.18, ['#2d6478', '#edf0dc', '#d8b74e'], 'stripe', 'small_fish', ['marlin', 'tuna']],
  ['leopard_lingcod', 'Leopard Lingcod', 'Ophiodon pardalis', 'coelacanth', 'mid', [3, 4], [5, 4], 'abyss', 6.8, 17.4, 31.8, 148, 76, 0.68, 0.05, ['#4c6966', '#cbe0d4', '#86a69c'], 'spots', 'small_fish', ['coelacanth', 'angler']],
  ['saffron_ling', 'Saffron Reef Ling', 'Molva crocea', 'eel_oar', 'mid', [4, 2], [5, 2], 'abyss', 5.4, 14.2, 34.0, 134, 70, 0.62, 0.02, ['#9e7130', '#f0dbb0', '#cc9c4e'], 'mottled', 'crustacean', ['coelacanth', 'oarfish']],
  ['imperial_koi_wrasse', 'Imperial Harbor Wrasse', 'Labrus imperialis', 'koi_carp', 'mid', [2, 4], [1, 2], 'thermocline', 3.8, 10.6, 20.8, 128, 58, 0.54, 0.06, ['#c44b2c', '#f7ecd6', '#e69445'], 'koi', 'crustacean', ['snapper', 'ray']],
  ['banded_sheepshead', 'Banded Arch Sheepshead', 'Archosargus arcus', 'reef_snapper', 'mid', [4, 2], [1, 0], 'thermocline', 3.2, 9.2, 19.6, 114, 60, 0.56, 0.04, ['#58646e', '#e8ecf0', '#242c33'], 'bars', 'crustacean', ['snapper', 'ray']],
  ['speckled_torpedo_ray', 'Speckled Torpedo Ray', 'Torpedo maculata', 'flat_ray', 'mid', [1, 4], [4, 5], 'abyss', 6.2, 16.5, 29.0, 144, 74, 0.6, 0.04, ['#4b5869', '#d2dce6', '#7e90a6'], 'spots', 'crustacean', ['ray', 'coelacanth']],
  ['thornback_skate', 'Thornback Reef Skate', 'Raja spina', 'flat_ray', 'mid', [0, 2, 3], [5, 4], 'abyss', 5.0, 13.8, 26.2, 122, 68, 0.56, 0.03, ['#665c4c', '#ded4c1', '#9c8b70'], 'mottled', 'crustacean', ['ray', 'sturgeon']],
  ['emerald_moray', 'Emerald Ruin Moray', 'Gymnothorax prasinis', 'eel_oar', 'mid', [4, 3], [4, 3], 'abyss', 5.6, 15.2, 38.4, 146, 76, 0.72, 0.04, ['#2d6b52', '#b8debe', '#589c78'], 'mottled', 'small_fish', ['oarfish', 'coelacanth']],
  ['copper_barracuda', 'Copper Shoal Barracuda', 'Sphyraena cuprea', 'billfish', 'mid', [5, 3, 4], [2, 3], 'surface', 6.4, 17.2, 37.6, 154, 78, 0.76, 0.3, ['#486f85', '#e4eff5', '#9ab8c7'], 'bars', 'small_fish', ['marlin', 'tuna']],
  ['indigo_bonito', 'Indigo Storm Bonito', 'Sarda indigo', 'tuna_pelagic', 'mid', [5, 2], [3, 2], 'surface', 4.6, 12.6, 25.0, 132, 72, 0.7, 0.16, ['#224585', '#dce9f7', '#4e79c4'], 'stripe', 'small_fish', ['tuna', 'marlin']],
  ['albacore_runner', 'Albacore Cloud Runner', 'Thunnus nubes', 'tuna_pelagic', 'mid', [5, 3], [0, 3, 2], 'thermocline', 8.2, 20.4, 34.6, 172, 84, 0.74, 0.14, ['#1f4678', '#e5eef5', '#5a8ac4'], 'iridescent', 'small_fish', ['marlin', 'tuna']],
  ['pelagic_wahoo', 'Pelagic Zebra Wahoo', 'Acanthocybium zebra', 'billfish', 'mid', [5, 6], [2, 3], 'surface', 8.8, 21.6, 39.5, 184, 86, 0.78, 0.28, ['#1e4b82', '#d9eef7', '#53a2d4'], 'bars', 'small_fish', ['marlin', 'tuna']],
  ['sapphire_dolphinfish', 'Sapphire Dorado', 'Coryphaena sapphirus', 'tuna_pelagic', 'mid', [3, 5], [1, 2], 'surface', 7.0, 18.2, 34.2, 168, 82, 0.76, 0.36, ['#257a9c', '#f5db67', '#5ad4b6'], 'dots', 'small_fish', ['marlin', 'tuna']],
  ['silver_carp_king', 'Tidal Pearl Carp', 'Cyprinus margarita', 'koi_carp', 'mid', [1, 0], [0, 1], 'thermocline', 4.4, 12.8, 23.8, 120, 62, 0.52, 0.08, ['#c48844', '#f7ebd2', '#e8b66b'], 'koi', 'crustacean', ['sturgeon', 'muskie']],
  ['dusk_pompano', 'Dusk Permit Pompano', 'Trachinotus vesper', 'reef_snapper', 'mid', [2, 5], [2, 4], 'surface', 4.2, 11.8, 22.6, 130, 68, 0.64, 0.12, ['#4a748c', '#eaf2f7', '#d8c27a'], 'iridescent', 'crustacean', ['marlin', 'ray']],
  ['violet_grenadier', 'Violet Trench Grenadier', 'Coryphaenoides viola', 'deep_angler', 'mid', [6, 7], [4, 5], 'abyss', 5.8, 15.8, 30.5, 176, 76, 0.64, 0.0, ['#3b2f6e', '#b9b4f2', '#7d73cc'], 'glow_dots', 'small_fish', ['angler', 'coelacanth', 'oarfish']],
  ['astral_moonfish', 'Astral Opah Moonfish', 'Lampris astralis', 'reef_snapper', 'mid', [6, 5], [4, 0], 'thermocline', 8.5, 20.8, 31.2, 188, 84, 0.68, 0.06, ['#3a5e8f', '#f2a494', '#74e6ff'], 'spots', 'small_fish', ['angler', 'oarfish', 'marlin']],
  ['abyssal_gulper', 'Abyssal Gulper Eel', 'Eurypharynx vorax', 'eel_oar', 'mid', [7, 6], [4, 3], 'abyss', 6.0, 16.4, 42.0, 192, 80, 0.72, 0.0, ['#211e3d', '#8682bf', '#59f2ff'], 'glow_dots', 'small_fish', ['coelacanth', 'oarfish', 'angler']],
  ['obsidian_viperfish', 'Obsidian Viperfish', 'Chauliodus niger', 'deep_angler', 'mid', [7, 6], [4, 5], 'abyss', 4.8, 13.6, 26.5, 180, 74, 0.75, 0.0, ['#1b2342', '#9ac4f5', '#67ffea'], 'glow_dots', 'small_fish', ['angler', 'coelacanth']],
  ['gilded_sturgeon_juv', 'Estuary Diamond Sturgeon', 'Acipenser gemma', 'sturgeon', 'mid', [1, 0], [5, 0, 4], 'abyss', 7.8, 19.5, 36.0, 166, 82, 0.62, 0.14, ['#5b6b58', '#e5ddc4', '#9aa88c'], 'scutes', 'crustacean', ['sturgeon', 'ray']],
  ['bronze_angel_ray', 'Bronze Eagle Ray', 'Myliobatis cupreus', 'flat_ray', 'mid', [5, 4], [2, 1], 'thermocline', 7.4, 18.9, 32.8, 164, 78, 0.65, 0.22, ['#5c4c40', '#ebdfc8', '#9c8369'], 'spots', 'crustacean', ['ray', 'marlin']],
  ['cobalt_crevalle', 'Cobalt Crevalle Jack', 'Caranx caeruleus', 'tuna_pelagic', 'mid', [2, 4, 5], [0, 3], 'surface', 6.2, 16.6, 29.4, 150, 78, 0.74, 0.18, ['#2e5d8c', '#e6eff5', '#dfc15b'], 'iridescent', 'small_fish', ['marlin', 'tuna']],

  // --- 8 APEX LEVIATHANS ---
  ['gilded_giant_sturgeon', 'Gilded Giant Sturgeon', 'Acipenser aureum', 'sturgeon', 'apex', [0, 1], [0, 5, 4], 'abyss', 22.0, 42.0, 52.0, 320, 118, 0.84, 0.36, ['#4e5d48', '#f2e4bd', '#cfa552'], 'scutes', 'forage_mid', ['trophy']],
  ['sovereign_estuary_muskie', 'Sovereign Marsh Leviathan', 'Esox regalis', 'salmonid', 'apex', [1], [0, 2, 5], 'thermocline', 20.5, 38.0, 48.5, 310, 114, 0.86, 0.44, ['#3a5e3c', '#efe2bd', '#c78a44'], 'tiger', 'forage_mid', ['trophy']],
  ['sovereign_reef_goliath', 'Sovereign Reef Goliath', 'Epinephelus arx', 'reef_snapper', 'apex', [2, 4], [2, 4, 3], 'abyss', 24.0, 46.0, 49.0, 340, 124, 0.82, 0.14, ['#6c4532', '#ebd4ae', '#b87d48'], 'mottled', 'forage_mid', ['trophy']],
  ['cobalt_sword_marlin', 'Cobalt Sword-Marlin', 'Makaira caerulea', 'billfish', 'apex', [3, 5], [2, 3, 0], 'thermocline', 24.5, 48.0, 58.0, 360, 128, 0.92, 0.68, ['#164985', '#e8f5ff', '#45b2ee'], 'stripe', 'forage_mid', ['trophy']],
  ['ruin_coelacanth_monarch', 'Ruin Coelacanth Monarch', 'Latimeria antiqua', 'coelacanth', 'apex', [4, 7], [4, 5], 'abyss', 23.0, 44.0, 47.0, 380, 122, 0.84, 0.12, ['#224e73', '#b8dcf0', '#70b2d4'], 'spots', 'forage_mid', ['trophy']],
  ['sunflare_yellowfin_sovereign', 'Sunflare Yellowfin Sovereign', 'Thunnus solis', 'tuna_pelagic', 'apex', [5, 3], [3, 2, 0], 'thermocline', 26.0, 52.0, 54.0, 390, 134, 0.9, 0.42, ['#1b3f75', '#edf2f7', '#f2bf3c'], 'iridescent', 'forage_mid', ['trophy']],
  ['amethyst_lantern_angler', 'Amethyst Lantern Angler', 'Melanocetus amethystus', 'deep_angler', 'apex', [6, 7], [4, 3, 5], 'abyss', 21.0, 39.5, 38.4, 289, 126, 0.88, 0.2, ['#311b63', '#ceb4ff', '#5c49b8'], 'glow_dots', 'forage_mid', ['trophy']],
  ['abyssal_silver_oarfish', 'Abyssal Silver Oarfish', 'Regalecus argenteus', 'eel_oar', 'apex', [7, 6], [4, 5, 3], 'abyss', 27.0, 54.0, 74.0, 440, 140, 0.9, 0.34, ['#456b96', '#eff7ff', '#e84a5f'], 'crest', 'forage_mid', ['trophy']],
];

export const SPECIES_CATALOG = ROWS.map((r) => ({
  id: r[0],
  name: r[1],
  latin: r[2],
  morph: r[3],
  tier: r[4],
  waters: r[5].map((idx) => W[idx]),
  tides: r[6].map((idx) => T[idx]),
  stratum: r[7],
  minLb: r[8],
  maxLb: r[9],
  baseLengthIn: r[10],
  baseValue: r[11],
  stamina: r[12],
  aggro: r[13],
  breachFreq: r[14],
  colors: { dorsal: r[15][0], belly: r[15][1], accent: r[15][2] },
  pattern: r[16],
  preyTag: r[17],
  predatorAttracts: r[18],
}));

export function getSpeciesById(id) {
  return SPECIES_CATALOG.find((s) => s.id === id) ?? SPECIES_CATALOG[0];
}
