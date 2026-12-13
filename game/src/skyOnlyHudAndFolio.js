/**
 * Sky-Only Gameplay HUD (strictly y <= 170px, zero overlap over water!),
 * Brass Spring-Scale Plaquette, and Dual-Page Illuminated Harbor Folio.
 */

import { LINES_CATALOG, LURES_CATALOG, RODS_CATALOG } from './gearAndCastProfiles.js';
import { HARBOR_CONTRACTS, summarizeAtlas } from './harborMarketAndContracts.js';
import { getRiggedLiveBait, LIVE_WELL_CAPACITY } from './liveWellPredationChain.js';
import { TELL_STATES } from './readTheFishTells.js';
import { paintSpeciesPortrait } from './speciesAnatomyPainter.js';
import { SPECIES_CATALOG } from './speciesCatalog60.js';
import { COASTAL_WATERS } from './watersAndTides8.js';

function drawBrassDialCanvas(canvas, weightLb, maxLb) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w * 0.5;
  const cy = h * 0.52;
  const r = Math.min(w, h) * 0.42;

  ctx.clearRect(0, 0, w, h);
  const bezel = ctx.createLinearGradient(0, 0, w, h);
  bezel.addColorStop(0, '#d8b063');
  bezel.addColorStop(0.5, '#8c6222');
  bezel.addColorStop(1, '#e8c882');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbf4e2';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6f4c1a';
  ctx.lineWidth = 2;
  ctx.stroke();

  const startA = (-215 * Math.PI) / 180;
  const spanA = (250 * Math.PI) / 180;
  const totalTicks = 20;
  ctx.font = '700 10.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= totalTicks; i++) {
    const a = startA + spanA * (i / totalTicks);
    const isLabeled = i % 5 === 0;
    const isMajor = i % 2 === 0;
    const inner = r * (isLabeled ? 0.72 : isMajor ? 0.8 : 0.85);
    ctx.strokeStyle = '#4a3316';
    ctx.lineWidth = isLabeled ? 2.1 : isMajor ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * r * 0.91, cy + Math.sin(a) * r * 0.91);
    ctx.stroke();
    if (isLabeled) {
      ctx.fillStyle = '#3d2911';
      ctx.fillText(String(Math.round((maxLb * i) / totalTicks)), cx + Math.cos(a) * r * 0.57, cy + Math.sin(a) * r * 0.57);
    }
  }

  const needleA = startA + spanA * Math.max(0, Math.min(1, weightLb / maxLb));
  ctx.strokeStyle = '#b42c28';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(needleA) * 10, cy - Math.sin(needleA) * 10);
  ctx.lineTo(cx + Math.cos(needleA) * r * 0.78, cy + Math.sin(needleA) * r * 0.78);
  ctx.stroke();

  ctx.fillStyle = '#6f4c1a';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#36230d';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText(`${weightLb.toFixed(1)} lb`, cx, cy + r * 0.42);
}

export function createHudController(callbacks) {
  const $ = (id) => document.getElementById(id);
  const els = {
    topBarLeft: $('topBarLeft'),
    topBarRight: $('topBarRight'),
    liveWellDock: $('liveWellDock'),
    fightStrip: $('fightStrip'),
    biteBanner: $('biteBanner'),
    castHint: $('castHint'),
    toastBanner: $('toastBanner'),
    scaleModal: $('scaleModal'),
    harborModal: $('harborModal'),
    audioBtn: $('btnAudio'),
  };

  let lastMode = '';
  let lastScaleKey = '';
  let lastHarborKey = '';

  function renderSkyHud(state) {
    const { harbor, water, tide, liveWell, gearProfile, cast, bite, fight, tensionState, castPreview, toast } = state;
    const rigged = getRiggedLiveBait(liveWell);
    const arrow = tide.pressureTrend === 'RISING' ? '↑' : tide.pressureTrend === 'STEADY' ? '→' : '↓';
    const baitTxt = rigged
      ? `Live ${rigged.name.split(' ').pop()} ×${rigged.chainMultiplierPotential.toFixed(1)}`
      : gearProfile.lure.name.split(' ').slice(-2).join(' ');

    els.topBarLeft.innerHTML = `<span class="crest">TIDECHAIN</span><span class="sep">·</span><span>DAY ${harbor.day} · ${tide.clockTime} ${tide.name.toUpperCase()}</span><span class="sep">·</span><span>${tide.pressureHpa} hPa ${arrow}</span><span class="sep">·</span><span class="water-pill">${water.index}/8 ${water.name.toUpperCase()}</span>`;
    els.topBarRight.innerHTML = `<span class="stat-pill">${harbor.totalCatches} CATCHES</span><span class="stat-pill gold">${harbor.gold}g</span><span class="stat-pill teal">LIVE-WELL: ${liveWell.slots.length}/${LIVE_WELL_CAPACITY}</span><span class="gear-pill">${gearProfile.rod.name.split(' ')[0]} · ${baitTxt}</span><button class="sky-btn" data-action="cycle-water">Spot</button><button class="sky-btn" data-action="cycle-tide">Tide</button><button class="sky-btn accent" data-action="open-harbor">Harbor [H]</button>`;
    if (els.audioBtn) els.audioBtn.textContent = state.audioOn ? 'Audio: On' : 'Audio: Off';

    const slotsHtml = Array.from({ length: LIVE_WELL_CAPACITY }, (_, idx) => {
      const slot = liveWell.slots[idx];
      if (!slot) return `<button class="lw-slot empty" data-action="lw-slot" data-index="${idx}">[${idx + 1}: Empty]</button>`;
      const cls = liveWell.riggedSlotIndex === idx ? 'rigged' : '';
      return `<button class="lw-slot ${cls}" data-action="lw-slot" data-index="${idx}">[${idx + 1}: ${slot.name.split(' ').pop()} ×${slot.chainMultiplierPotential.toFixed(1)}]</button>`;
    }).join('');
    els.liveWellDock.innerHTML = `<span class="lw-label">LIVE-WELL [B]</span>${slotsHtml}`;
    els.liveWellDock.classList.toggle('hidden', state.mode !== 'fishing');

    if (state.mode === 'fishing' && fight.active && fight.species) {
      els.fightStrip.classList.remove('hidden');
      const tellCls = fight.tell === TELL_STATES.BREACH ? 'tell-breach' : fight.tell === TELL_STATES.SURGE ? 'tell-surge' : fight.tell === TELL_STATES.THRASH ? 'tell-thrash' : 'tell-glide';
      const stam = Math.round((fight.stamina / Math.max(1, fight.maxStamina)) * 100);
      const tens = Math.round(Math.min(100, tensionState.tension));
      const tierB = fight.species.tier === 'apex' ? '<span class="apex-badge">APEX</span>' : '';
      const chainB = fight.chainInfo?.active ? `<span class="chain-badge">${fight.chainInfo.multiplier.toFixed(1)}× CHAIN</span>` : '';
      els.fightStrip.innerHTML = `<div class="fight-top"><span class="fish-title">${fight.species.name.toUpperCase()}</span><span class="fish-meta">${fight.weightLb.toFixed(1)} lb ${tierB} ${chainB}</span><span class="fish-dist">${fight.distM.toFixed(1)}m</span></div><div class="tell-banner ${tellCls}">${fight.statusLabel}</div><div class="meters-row"><div class="meter-box"><span>TENSION ${tens}%</span><div class="bar-track"><div class="bar-fill tension ${tens >= 80 ? 'danger' : ''}" style="width:${tens}%"></div></div></div><div class="meter-box small"><span>STAMINA</span><div class="bar-track"><div class="bar-fill stamina" style="width:${stam}%"></div></div></div><div class="drag-pill">DRAG ${tensionState.dragLb}lb [Q/E] · HOOK ${Math.round(fight.hookIntegrity)}%</div></div>`;
    } else {
      els.fightStrip.classList.add('hidden');
    }

    if (state.mode === 'fishing' && bite.stage === 'biting' && !fight.active) {
      els.biteBanner.classList.remove('hidden');
      const pct = Math.max(0, Math.round((bite.biteTimer / Math.max(0.1, bite.biteMaxWindowSec)) * 100));
      const tag = bite.isLiveBaitAmbush ? ` · LIVE-BAIT AMBUSH! (${bite.chainInfo.multiplier.toFixed(1)}×)` : '';
      els.biteBanner.innerHTML = `<div class="bite-text">BITE! [SPACE / CLICK] SET HOOK!${tag}</div><div class="bite-bar-track"><div class="bite-bar-fill" style="width:${pct}%"></div></div>`;
    } else {
      els.biteBanner.classList.add('hidden');
    }

    if (state.mode === 'fishing' && !fight.active && bite.stage !== 'biting') {
      els.castHint.classList.remove('hidden');
      els.castHint.innerHTML = cast.phase === 'ready'
        ? 'HOLD <b>[SPACE / CLICK]</b> TO CAST · <b>[B]</b> CYCLE LIVE-BAIT · <b>[1-8]</b> SPOT · <b>[T]</b> TIDE'
        : cast.phase === 'charging' && castPreview
          ? `CAST POWER <b>${Math.round(cast.charge * 100)}%</b> · DIST <b>${castPreview.targetDistM}m</b> → <b>${castPreview.targetStratum.toUpperCase()}</b> · DRIFT ${castPreview.driftKt} kt`
          : `LINE IN WATER · <b>${cast.lureDistM.toFixed(1)}m</b> OUT · DEPTH <b>${cast.lureDepthM.toFixed(1)}m</b> · <b>[W]</b> JIG TWITCH · HOLD <b>[SPACE]</b> RETRIEVE`;
    } else {
      els.castHint.classList.add('hidden');
    }

    els.toastBanner.classList.toggle('hidden', !(toast && toast.timer > 0));
    if (toast && toast.timer > 0) els.toastBanner.textContent = toast.text;
  }

  function renderScaleModal(state) {
    if (state.mode !== 'scale' || !state.scaleInspection) {
      els.scaleModal.classList.add('hidden');
      lastScaleKey = '';
      return;
    }
    els.scaleModal.classList.remove('hidden');
    const ins = state.scaleInspection;
    const key = `${ins.catchNumber}-${ins.species.id}-${ins.weightLb}-${state.liveWell.slots.length}`;
    if (key === lastScaleKey) return;
    lastScaleKey = key;

    const badgesHtml = ins.badges.map((b) => `<span class="vellum-badge ${b.kind}">${b.label}</span>`).join('');
    const nextWell = Math.min(LIVE_WELL_CAPACITY, state.liveWell.slots.length + 1);
    const full = state.liveWell.slots.length >= LIVE_WELL_CAPACITY;

    els.scaleModal.innerHTML = `<div class="plaquette-card"><div class="plaquette-head"><div><div class="plaquette-kicker">BRASS SPRING-SCALE PLAQUETTE · CATCH #${ins.catchNumber}</div><h2>${ins.species.name}</h2><div class="latin">${ins.species.latin} · ${ins.waterName} (${ins.tideName})</div></div><div class="badge-row">${badgesHtml}</div></div><div class="plaquette-body"><div class="specimen-stage"><canvas id="scalePortraitCanvas" width="320" height="150"></canvas><div class="specimen-stats"><span>LENGTH: <b>${ins.lengthIn.toFixed(1)} in</b></span><span>BASE WORTH: <b>${ins.rawGold}g</b></span><span>CHAIN BONUS: <b>×${ins.chainMult.toFixed(2)}</b></span></div></div><div class="dial-stage"><canvas id="brassDialCanvas" width="190" height="190"></canvas><div class="worth-readout">HARBOR BELL WORTH: <b>+${ins.sellGold}g</b></div></div></div><div class="plaquette-actions"><button class="vellum-btn primary" data-scale-action="sell">SELL AT HARBOR (+${ins.sellGold}g)</button><button class="vellum-btn teal" data-scale-action="livewell" ${full ? 'disabled' : ''}>${full ? 'LIVE-WELL FULL (3/3)' : `PUT IN LIVE-WELL (${nextWell}/${LIVE_WELL_CAPACITY}) [B]`}</button><button class="vellum-btn ghost" data-scale-action="release">RELEASE (+${ins.releaseGold}g)</button></div></div>`;
    paintSpeciesPortrait($('scalePortraitCanvas'), ins.species, false);
    drawBrassDialCanvas($('brassDialCanvas'), ins.weightLb, ins.dialMaxLb);
  }

  function renderHarborModal(state) {
    if (state.mode !== 'harbor') {
      els.harborModal.classList.add('hidden');
      lastHarborKey = '';
      return;
    }
    els.harborModal.classList.remove('hidden');
    const h = state.harbor;
    const atlas = summarizeAtlas(h);
    const key = [h.day, h.gold, h.dayGold, h.dayCatches, h.tab, h.outfitterCategory, h.equippedRodId, h.equippedLineId, h.equippedLureId, h.unlockedWaters.length, h.completedContracts.length].join('|');
    if (key === lastHarborKey) return;
    lastHarborKey = key;

    const rowsHtml = h.dayRows.length
      ? h.dayRows.slice(0, 5).map((r) => `<div class="ledger-row"><canvas class="mini-fish-canvas" data-species-id="${r.speciesId}" width="64" height="32"></canvas><div class="ledger-main"><div class="ledger-name">${r.name}</div><div class="ledger-sub">${r.weightLb.toFixed(1)} lb · ${r.waterName}</div></div><div class="ledger-tags">${r.chainMult > 1 ? `<span class="mini-chain">${r.chainMult.toFixed(1)}× Chain</span>` : ''}<span class="ledger-gold">${r.disposition === 'livewell' ? 'LIVE-WELL' : `+${r.goldEarned}g`}</span></div></div>`).join('')
      : '<div class="empty-note">Cast into coastal waters to log today’s haul and build live-bait chains.</div>';

    const contractsHtml = h.activeContractIds.slice(0, 2).map((cid) => {
      const c = HARBOR_CONTRACTS.find((x) => x.id === cid);
      if (!c) return '';
      const done = h.completedContracts.includes(cid);
      const prog = Math.min(c.target, h.contractProgress[cid] ?? 0);
      return `<div class="contract-pill ${done ? 'done' : ''}"><div><b>${c.title}</b> · ${c.desc}</div><span class="contract-reward">${done ? `COMPLETED +${c.reward}g` : `${prog}/${c.target} (+${c.reward}g)`}</span></div>`;
    }).join('');

    let rightHtml = '';
    if (h.tab === 'outfitter') {
      const cat = h.outfitterCategory;
      const list = cat === 'rods' ? RODS_CATALOG : cat === 'lines' ? LINES_CATALOG : LURES_CATALOG;
      const owned = cat === 'rods' ? h.ownedRods : cat === 'lines' ? h.ownedLines : h.ownedLures;
      const eqId = cat === 'rods' ? h.equippedRodId : cat === 'lines' ? h.equippedLineId : h.equippedLureId;
      const start = Math.max(0, Math.min(list.length - 5, Math.max(0, list.findIndex((i) => i.id === eqId))));

      rightHtml = `<div class="cat-tabs"><button class="cat-tab ${cat === 'rods' ? 'active' : ''}" data-gear-cat="rods">Rods (${RODS_CATALOG.length})</button><button class="cat-tab ${cat === 'lines' ? 'active' : ''}" data-gear-cat="lines">Lines (${LINES_CATALOG.length})</button><button class="cat-tab ${cat === 'lures' ? 'active' : ''}" data-gear-cat="lures">Lures & Rigs (${LURES_CATALOG.length})</button></div><div class="gear-list">${list.slice(start, start + 5).map((item) => {
        const isEq = eqId === item.id;
        const stat = cat === 'rods'
          ? `Range ${item.maxCastM}m · Drag Cap ${item.dragCapLb}lb · Hook ×${item.hookBonus.toFixed(2)}`
          : cat === 'lines'
            ? `Test ${item.testLb}lb · Sink ×${item.sinkMult.toFixed(2)} · Stealth ${Math.round(item.stealth * 100)}%`
            : `Stratum: ${item.stratum.toUpperCase()} · Sink ${item.sinkSpeed}m/s · Glow ${item.glowRadius}px`;
        const pips = cat === 'lures' ? Math.min(6, Math.ceil(item.attractMult * 3.5)) : Math.min(6, Math.ceil(item.tier / 2.6));
        const pipsHtml = Array.from({ length: 6 }, (_, i) => `<span class="pip ${i < pips ? 'on' : ''}"></span>`).join('');
        const lbl = isEq ? 'EQUIPPED' : owned.includes(item.id) ? 'EQUIP' : `BUY + EQUIP (${item.price}g)`;
        return `<div class="gear-card ${isEq ? 'equipped' : ''}"><div class="gear-info"><div class="gear-name">${item.name} <span class="stat-pips">${pipsHtml}</span></div><div class="gear-stats">${stat}</div></div><button class="gear-btn ${isEq ? 'eq' : ''}" data-buy-cat="${cat}" data-item-id="${item.id}" ${isEq ? 'disabled' : ''}>${lbl}</button></div>`;
      }).join('')}</div>`;
    } else if (h.tab === 'atlas') {
      rightHtml = `<div class="atlas-summary">60-Species Anatomical Atlas · <b>${atlas.discovered} / ${atlas.total}</b> Discovered · <b>${atlas.apexDiscovered} / 8</b> Apex Leviathans</div><div class="atlas-grid">${SPECIES_CATALOG.slice(0, 18).map((sp) => {
        const rec = h.speciesRecords[sp.id];
        return `<div class="atlas-cell ${rec ? 'found' : 'unseen'}"><canvas class="atlas-thumb" data-species-id="${sp.id}" data-silhouette="${rec ? '0' : '1'}" width="76" height="36"></canvas><div class="atlas-name">${rec ? sp.name : 'Unknown Species'}</div><div class="atlas-best">${rec ? `${rec.bestLb.toFixed(1)} lb` : sp.stratum}</div></div>`;
      }).join('')}</div>`;
    } else {
      rightHtml = `<div class="gear-list">${COASTAL_WATERS.map((w) => {
        const unlocked = h.unlockedWaters.includes(w.id);
        const active = state.water.id === w.id;
        return `<div class="gear-card ${active ? 'equipped' : ''}"><div class="gear-info"><div class="gear-name">${w.index}/8 ${w.name} (${w.maxDepthM}m)</div><div class="gear-stats">${w.subtitle}</div></div><button class="gear-btn ${active ? 'eq' : ''}" data-water-id="${w.id}">${active ? 'ANCHORED' : unlocked ? 'SAIL HERE' : `CHARTER (${w.unlockCost}g)`}</button></div>`;
      }).join('')}</div>`;
    }

    els.harborModal.innerHTML = `<div class="folio-book"><div class="folio-page left"><div class="folio-header"><div><div class="folio-kicker">HARBOR BELL LEDGER & CONTRACTS</div><h2>DAY ${h.day} WORTH: <span class="gold-num">+${h.dayGold}g</span></h2></div><div class="folio-metrics"><span><b>${h.dayWeightLb.toFixed(1)} lb</b> Landed</span><span><b>${h.dayCatches}</b> Catches</span><span>Purse: <b>${h.gold}g</b></span></div></div><div class="section-label">DAILY CATCH LOG</div><div class="ledger-list">${rowsHtml}</div><div class="section-label">HARBOR CONTRACTS (${HARBOR_CONTRACTS.length} TOTAL)</div><div class="contract-list">${contractsHtml}</div><div class="atlas-bar"><span>Species Atlas: <b>${atlas.discovered} / ${atlas.total}</b> Discovered · <b>${atlas.apexDiscovered} / 8</b> Apex</span><button class="link-btn" data-harbor-tab="atlas">View Atlas</button></div></div><div class="folio-spine"></div><div class="folio-page right"><div class="folio-header"><div><div class="folio-kicker">HARBOR OUTFITTER & COASTAL CHARTERS</div><h2>16 Rods · 16 Lines · 24 Lures</h2></div><div class="page-tabs"><button class="ptab ${h.tab === 'outfitter' ? 'active' : ''}" data-harbor-tab="outfitter">Outfitter</button><button class="ptab ${h.tab === 'waters' ? 'active' : ''}" data-harbor-tab="waters">8 Waters</button><button class="ptab ${h.tab === 'atlas' ? 'active' : ''}" data-harbor-tab="atlas">Atlas</button></div></div>${rightHtml}<div class="folio-footer"><button class="vellum-btn primary" data-harbor-action="next-tide">Sail to Next Tide [Enter / Esc]</button></div></div></div>`;

    els.harborModal.querySelectorAll('canvas[data-species-id]').forEach((cv) => {
      const sp = SPECIES_CATALOG.find((s) => s.id === cv.dataset.speciesId);
      if (sp) paintSpeciesPortrait(cv, sp, cv.dataset.silhouette === '1');
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.id === 'btnAudio') return callbacks.onToggleAudio();
    const a = btn.dataset.action;
    if (a === 'cycle-water') callbacks.onCycleWater();
    else if (a === 'cycle-tide') callbacks.onCycleTide();
    else if (a === 'open-harbor') callbacks.onOpenHarbor();
    else if (a === 'lw-slot') callbacks.onSelectLiveWellSlot(Number(btn.dataset.index));
    if (btn.dataset.scaleAction) callbacks.onScaleDecision(btn.dataset.scaleAction);
    if (btn.dataset.harborTab) callbacks.onSetHarborTab(btn.dataset.harborTab);
    if (btn.dataset.gearCat) callbacks.onSetOutfitterCategory(btn.dataset.gearCat);
    if (btn.dataset.buyCat) callbacks.onBuyOrEquipGear(btn.dataset.buyCat, btn.dataset.itemId);
    if (btn.dataset.waterId) callbacks.onSelectOrCharterWater(btn.dataset.waterId);
    if (btn.dataset.harborAction === 'next-tide') callbacks.onSailNextTide();
  });

  return {
    sync(state) {
      if (lastMode !== state.mode) {
        lastMode = state.mode;
        lastScaleKey = '';
        lastHarborKey = '';
      }
      renderSkyHud(state);
      renderScaleModal(state);
      renderHarborModal(state);
    },
  };
}
