[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/wwwaang3/makefun-fishing-tidechain/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/wwwaang3/makefun-fishing-tidechain/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# TIDECHAIN

**TIDECHAIN** is an original offline HTML5 painterly coastal fishing game built around **Live-Well Predation Chaining**: catch coastal forage or mid-tier fish, keep them alive in your 3-slot aerated live-well, and rig them as live bait to summon thermocline and abyssal apex predators at **1.5×–2.5× chain value**.

## Core Scale & Systems
- **60 Original Anatomically Painted Species** across **10 silhouettes** (`salmonid`, `billfish`, `flat_ray`, `eel_oar`, `deep_angler`, `tuna_pelagic`, `sturgeon`, `reef_snapper`, `koi_carp`, `coelacanth`) including **8 Apex Leviathans**.
- **8 Coastal Waters** × **6 Tide & Weather Windows** + live **Barometer (`hPa`) & Current (`kt`)** across 3 cutaway depth strata (`Surface 0–6m`, `Thermocline 6–18m`, `Abyss 18–45m`).
- **16 Rods**, **16 Lines**, **24 Lures/Rigs**, and **24 Harbor Contracts**.
- **Read-Not-Mash Fight System**: 4 telegraphed behavioral tells (`GLIDE / TIRED`, `DEEP SURGE`, `HEAD-SHAKE THRASH`, `BREACH JUMP`) with live line tension, drag control, and airborne breaches.
- **100% Sky-Only Gameplay HUD**: every control strip and readout remains cleanly above the horizon line during play, keeping the water and cutaway strata completely unobstructed.

## Controls
- **Hold / Release `Space` or Left Mouse**: Charge cast power & launch line; during **BITE**, press quickly to set the hook (`PERFECT` timing shocks predator stamina); during **GLIDE / TIRED**, hold to reel in.
- **`W`**: Jig / twitch lure depth & attract radius.
- **`A` / `D`**: Lean rod left or right to counter **DEEP SURGE**.
- **`S`**: Bow rod tip during an airborne **BREACH JUMP** to absorb peak jump tension.
- **`Q` / `E`**: Adjust reel drag (`6–36 lb`).
- **`B`**: Open / cycle **3-slot Aerated Live-Well** live-bait rigging (`1.5×–2.5×` apex chain).
- **`1–8` / `T` / `H` / `M`**: Switch Coastal Water (`1–8`), advance Tide (`T`), open **Harbor Market & Atlas (`H`)**, toggle synthesized coastal audio (`M`).

## Architecture (17 ES Modules)

| Module | Single Responsibility |
| --- | --- |
| `game/src/main.js` | Application state router (`fishing`, `scale`, `harbor`), `?seed=` Mulberry32 PRNG, and `getStateSnapshot()` |
| `game/src/fixedTimestep120hz.js` | Fixed 120Hz physics accumulator, wave phases, hit-stop, and splash droplets |
| `game/src/watersAndTides8.js` | 8 coastal waters, 6 tide/weather windows, barometer (`hPa`), current speed (`kt`), and 3 depth strata |
| `game/src/speciesCatalog60.js` | 60 original species with Latin binomials, food-web tiers, weight/length bands, and environmental affinities |
| `game/src/speciesAnatomyPainter.js` | Multi-layer Canvas 2D anatomical species renderer across 10 silhouettes with dorsal crests, fin rays, and esca glow |
| `game/src/gearAndCastProfiles.js` | 16 rods, 16 lines, and 24 lures/rigs altering range, sink velocity, depth reach, and drag tolerance |
| `game/src/castTrajectoryPhysics.js` | Cast power charge, dotted ballistic preview arc, splash entry, sink/drift, and rhythmic jigging |
| `game/src/biteReadsInFrame.js` | Predator inspection/ambush wake AI, concentric ripple rings, sky bite banner, and timed hookset |
| `game/src/readTheFishTells.js` | 4 telegraphed fight states (`GLIDE`, `SURGE`, `THRASH`, `BREACH`) with rod-lean/bow/stop-reel counters |
| `game/src/lineTensionAndDrag.js` | Vibrating catenary tension line, adjustable drag wheel (`6–36 lb`), rod deflection, and snap/slack diagnostics |
| `game/src/liveWellPredationChain.js` | 3-slot aerated live-well storage, predator compatibility matching, and `1.5×–2.5×` chain bonus calculation |
| `game/src/weightLandsOnScale.js` | Cream-vellum brass spring-scale plaquette (`lb`, `in`), badges, and Sell / Store / Release dispatch |
| `game/src/harborMarketAndContracts.js` | 24 harbor contracts, market bell pricing, day worth ledger, outfitter catalog, and 60-species atlas |
| `game/src/skyAndMoodRenderer.js` | Painterly sky gradients, celestial reflection path, headland pines, lighthouse beam, cedar skiff, and arched rod |
| `game/src/cutawayWaterRenderer.js` | 3-strata cutaway ocean renderer, thermocline boundaries, swaying flora, ambient/hunting fish, and breach spray |
| `game/src/skyOnlyHudAndFolio.js` | Sky-only gameplay bar & fight strip (`y <= 34%`), live-well bar, brass scale plaquette, and illuminated harbor folio |
| `game/src/inputAndAudioFoley.js` | Keyboard/pointer bindings and offline Web Audio synthesizer (cast whoosh, splash, drag click, bell chime) |

## Running Locally
```bash
node serve.ts
# Open http://127.0.0.1:8080 in Chrome
```

To build `dossier.json` deterministically:
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
