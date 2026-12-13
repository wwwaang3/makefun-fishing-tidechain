/**
 * Fixed 120Hz physics timestep loop, deterministic PRNG, wave phase clock,
 * impact hit-stop freeze frames, and splash droplet particle integration.
 */

export const FIXED_DT = 1 / 120;

export function createSeededRng(seedInput = 2026) {
  let state = (Number(seedInput) >>> 0) || 2026;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createClockState() {
  return {
    accumulator: 0,
    simTime: 0,
    wavePhase: 0,
    hitStopTimer: 0,
    shakeMagnitude: 0,
    droplets: [],
    ripples: [],
    bubbles: [],
  };
}

export function triggerHitStop(clock, durationSec = 0.06, shake = 5) {
  clock.hitStopTimer = Math.max(clock.hitStopTimer, durationSec);
  clock.shakeMagnitude = Math.max(clock.shakeMagnitude, shake);
}

export function spawnSplashBurst(clock, rng, x, y, count = 18, speedScale = 1, tint = '#f4f9ff') {
  for (let i = 0; i < count; i++) {
    const spread = (rng() - 0.5) * Math.PI * 0.88;
    const speed = (110 + rng() * 230) * speedScale;
    clock.droplets.push({
      x: x + (rng() - 0.5) * 26,
      y: y + (rng() - 0.5) * 6,
      vx: Math.sin(spread) * speed,
      vy: -Math.abs(Math.cos(spread) * speed) - 35 * speedScale,
      radius: (1.8 + rng() * 3.4) * Math.min(1.4, speedScale * 0.85),
      life: 0,
      maxLife: 0.45 + rng() * 0.55,
      tint,
    });
  }
}

export function spawnSurfaceRipple(clock, x, y, maxRadius = 52, strength = 1, color = '#fff7df') {
  clock.ripples.push({
    x,
    y,
    radius: 6,
    maxRadius,
    strength,
    life: 0,
    maxLife: 0.85 + strength * 0.45,
    color,
  });
}

export function spawnBubbleTrail(clock, rng, x, y, count = 5) {
  for (let i = 0; i < count; i++) {
    clock.bubbles.push({
      x: x + (rng() - 0.5) * 14,
      y: y + (rng() - 0.5) * 10,
      vy: -(24 + rng() * 36),
      vx: (rng() - 0.5) * 14,
      radius: 1.5 + rng() * 2.8,
      life: 0,
      maxLife: 0.7 + rng() * 0.7,
    });
  }
}

export function stepParticles120hz(clock, dt, horizonY) {
  for (let i = clock.droplets.length - 1; i >= 0; i--) {
    const p = clock.droplets[i];
    p.life += dt;
    p.vy += 590 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life >= p.maxLife || p.y > horizonY + 18) {
      clock.droplets.splice(i, 1);
    }
  }
  for (let i = clock.ripples.length - 1; i >= 0; i--) {
    const r = clock.ripples[i];
    r.life += dt;
    const prog = r.life / r.maxLife;
    r.radius = 6 + (r.maxRadius - 6) * (1 - Math.pow(1 - prog, 2.2));
    if (r.life >= r.maxLife) {
      clock.ripples.splice(i, 1);
    }
  }
  for (let i = clock.bubbles.length - 1; i >= 0; i--) {
    const b = clock.bubbles[i];
    b.life += dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.life >= b.maxLife || b.y <= horizonY + 3) {
      clock.bubbles.splice(i, 1);
    }
  }
}

export function advanceFixedTimestep(clock, rawDeltaSec, horizonY, onStep) {
  const clamped = Math.min(0.08, Math.max(0, rawDeltaSec));
  clock.accumulator += clamped;
  while (clock.accumulator >= FIXED_DT) {
    clock.accumulator -= FIXED_DT;
    clock.simTime += FIXED_DT;
    clock.wavePhase += FIXED_DT * 2.1;
    clock.shakeMagnitude = Math.max(0, clock.shakeMagnitude - FIXED_DT * 24);
    stepParticles120hz(clock, FIXED_DT, horizonY);
    if (clock.hitStopTimer > 0) {
      clock.hitStopTimer = Math.max(0, clock.hitStopTimer - FIXED_DT);
      continue;
    }
    onStep(FIXED_DT);
  }
}
