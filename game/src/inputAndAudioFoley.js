/**
 * Keyboard & pointer input controller + offline Web Audio API foley synthesizer
 * (cast whoosh, water splash, reel ratchet, bite strike bell, drag click).
 */

export function createAudioFoley() {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.08, sweepTo = null) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled() {
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    playCastWhoosh() {
      playTone(420, 0.24, 'triangle', 0.06, 140);
    },
    playSplash() {
      playTone(170, 0.22, 'sawtooth', 0.05, 65);
    },
    playBiteChime() {
      playTone(680, 0.14, 'sine', 0.09, 960);
    },
    playHookSet() {
      playTone(320, 0.18, 'triangle', 0.1, 640);
    },
    playDragClick() {
      playTone(1120, 0.03, 'square', 0.03);
    },
    playHarborBell() {
      playTone(880, 0.36, 'sine', 0.09, 875);
    },
  };
}

export function createInputController(canvas, handlers) {
  const keys = new Set();
  let pointerDown = false;

  const isModalEvent = (e) => e.target && e.target.closest('button, #scaleModal:not(.hidden), #harborModal:not(.hidden)');

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (!keys.has(k)) {
      keys.add(k);
      handlers.onKeyPress(k);
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    keys.delete(k);
    handlers.onKeyRelease(k);
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (isModalEvent(e)) return;
    pointerDown = true;
    handlers.onPrimaryDown();
  });

  window.addEventListener('pointerup', () => {
    if (pointerDown) {
      pointerDown = false;
      handlers.onPrimaryUp();
    }
  });

  return {
    readFightInputs() {
      const lean = (keys.has('a') || keys.has('arrowleft') ? -1 : 0) + (keys.has('d') || keys.has('arrowright') ? 1 : 0);
      const bow = keys.has('s') || keys.has('arrowdown');
      const reel = keys.has(' ') || pointerDown;
      return { lean, bow, reel };
    },
  };
}
