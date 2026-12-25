/* An Nhiên Boutique v7.11.0 — Cozy WebAudio BGM & Rich SFX Engine */
(() => {
'use strict';

const SKEY = 'an-nhien-sound-v1';
let ctx = null;
let masterGain = null;
let sfxGain = null;
let bgmGain = null;
let noiseBuf = null;

let enabled = true;
let bgmOn = true;
let bgmTimer = null;
let bgmStep = 0;
let currentScene = 'shop';
let lastStepAt = 0;

try {
  const saved = JSON.parse(localStorage.getItem(SKEY) || 'null');
  if (saved && typeof saved === 'object') {
    if (typeof saved.enabled === 'boolean') enabled = saved.enabled;
    // Upgrade older default bgmOn=false once if user never explicitly chose in v7.11+
    if (saved.v2 && typeof saved.bgmOn === 'boolean') {
      bgmOn = saved.bgmOn;
    } else if (saved.bgmOn === true) {
      bgmOn = true;
    }
  }
} catch (e) {}

function persist() {
  try {
    localStorage.setItem(SKEY, JSON.stringify({ enabled, bgmOn, v2: true }));
  } catch (e) {}
}

function ensureCtx() {
  if (!enabled) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3900;
    lp.Q.value = 0.6;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.92;

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.90;

    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.55;

    sfxGain.connect(lp);
    bgmGain.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function getNoiseBuffer(c) {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  const len = Math.floor(c.sampleRate * 0.4);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.06) * 0.6;
  }
  noiseBuf = buf;
  return noiseBuf;
}

function tone(freq, dur, type = 'sine', vol = 0.08, delay = 0, slideTo = null, bus = 'sfx') {
  const c = ensureCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);

  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + Math.min(0.02, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(g);
  g.connect(bus === 'bgm' ? bgmGain : sfxGain);
  osc.start(now);
  osc.stop(now + dur + 0.03);
}

function noiseBurst(dur, filterFreq, vol = 0.04, delay = 0, bus = 'sfx') {
  const c = ensureCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = getNoiseBuffer(c);

  const flt = c.createBiquadFilter();
  flt.type = 'bandpass';
  flt.frequency.setValueAtTime(filterFreq, now);
  flt.Q.value = 1.2;

  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + Math.min(0.02, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  src.connect(flt);
  flt.connect(g);
  g.connect(bus === 'bgm' ? bgmGain : sfxGain);
  src.start(now);
  src.stop(now + dur + 0.03);
}

function play(kind) {
  if (!enabled) return;
  switch (kind) {
    case 'tap':
      tone(540, 0.05, 'triangle', 0.048, 0, 440);
      break;
    case 'step': {
      const nowMs = performance.now();
      if (nowMs - lastStepAt < 220) return;
      lastStepAt = nowMs;
      noiseBurst(0.045, 700, 0.022, 0);
      tone(190, 0.04, 'sine', 0.018, 0, 140);
      break;
    }
    case 'try':
    case 'cloth':
      noiseBurst(0.11, 1800, 0.035, 0);
      tone(420, 0.09, 'sine', 0.045, 0.02, 580);
      tone(660, 0.11, 'triangle', 0.035, 0.07);
      break;
    case 'cash':
    case 'coin':
      tone(987.77, 0.11, 'triangle', 0.075, 0);
      tone(1318.51, 0.22, 'sine', 0.085, 0.07);
      break;
    case 'tip':
      tone(880, 0.09, 'triangle', 0.065, 0);
      tone(1174.66, 0.11, 'triangle', 0.075, 0.07);
      tone(1567.98, 0.26, 'sine', 0.09, 0.14);
      break;
    case 'buy':
      tone(440, 0.08, 'triangle', 0.055, 0);
      tone(587.33, 0.14, 'sine', 0.07, 0.06);
      tone(880, 0.16, 'sine', 0.05, 0.12);
      break;
    case 'open':
    case 'door':
      tone(523.25, 0.14, 'sine', 0.055, 0);
      tone(659.25, 0.15, 'sine', 0.055, 0.08);
      tone(783.99, 0.24, 'triangle', 0.065, 0.16);
      tone(1046.50, 0.28, 'sine', 0.045, 0.24);
      break;
    case 'close':
      tone(659.25, 0.12, 'sine', 0.05, 0);
      tone(523.25, 0.18, 'sine', 0.05, 0.09);
      break;
    case 'level':
    case 'levelUp':
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) =>
        tone(f, 0.22, 'triangle', 0.075, i * 0.08)
      );
      break;
    case 'heart':
    case 'like':
      tone(587.33, 0.11, 'sine', 0.06, 0);
      tone(880.00, 0.20, 'sine', 0.07, 0.08);
      break;
    case 'msg':
      tone(783.99, 0.10, 'sine', 0.065, 0);
      tone(1046.50, 0.18, 'triangle', 0.07, 0.09);
      break;
    case 'greet':
      tone(523.25, 0.08, 'sine', 0.05, 0);
      tone(698.46, 0.14, 'triangle', 0.055, 0.07);
      break;
    case 'camera':
      noiseBurst(0.055, 2400, 0.055, 0);
      tone(920, 0.05, 'triangle', 0.045, 0.03, 620);
      tone(1318.5, 0.14, 'sine', 0.05, 0.09);
      break;
    case 'pour':
      noiseBurst(0.14, 1400, 0.03, 0);
      tone(480, 0.12, 'sine', 0.04, 0.04, 620);
      break;
    case 'miss':
    case 'error':
      tone(230, 0.12, 'triangle', 0.05, 0, 175);
      break;
    default:
      tone(520, 0.05, 'triangle', 0.04, 0, 460);
      break;
  }
}

// Scene-aware cozy BGM progressions (soft harp / rhodes chords + gentle bass)
const SCENE_THEMES = {
  shop: {
    tempoMs: 760,
    melody: [523.25, 659.25, 783.99, 659.25, 440.00, 523.25, 659.25, 523.25, 349.23, 440.00, 523.25, 659.25, 392.00, 493.88, 587.33, 493.88],
    bass:   [261.63, 220.00, 174.61, 196.00]
  },
  home: {
    tempoMs: 920,
    melody: [349.23, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00, 466.16, 523.25, 587.33, 440.00, 523.25, 392.00, 349.23, 392.00],
    bass:   [174.61, 146.83, 233.08, 196.00]
  },
  cafe: {
    tempoMs: 820,
    melody: [587.33, 659.25, 698.46, 523.25, 493.88, 587.33, 659.25, 440.00, 523.25, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25, 440.00],
    bass:   [146.83, 196.00, 130.81, 220.00]
  },
  restaurant: {
    tempoMs: 880,
    melody: [440.00, 523.25, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25, 493.88, 587.33, 659.25, 587.33, 523.25, 493.88, 440.00, 392.00],
    bass:   [220.00, 174.61, 196.00, 164.81]
  },
  park: {
    tempoMs: 900,
    melody: [523.25, 587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 587.33, 523.25, 440.00, 523.25, 587.33],
    bass:   [261.63, 196.00, 220.00, 174.61],
    breeze: true
  },
  resort: {
    tempoMs: 960,
    melody: [392.00, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 440.00, 523.25, 659.25, 523.25, 392.00, 493.88, 587.33, 493.88],
    bass:   [196.00, 164.81, 220.00, 146.83],
    breeze: true
  },
  nightmarket: {
    tempoMs: 740,
    melody: [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 440.00, 523.25, 587.33, 659.25, 523.25],
    bass:   [261.63, 220.00, 196.00, 164.81]
  },
  salon: {
    tempoMs: 780,
    melody: [587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 587.33],
    bass:   [220.00, 174.61, 261.63, 196.00]
  },
  mall: {
    tempoMs: 740,
    melody: [523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88],
    bass:   [261.63, 174.61, 196.00, 220.00]
  }
};

function tickBgm() {
  if (!enabled || !bgmOn) return;
  const theme = SCENE_THEMES[currentScene] || SCENE_THEMES.shop;
  const f = theme.melody[bgmStep % theme.melody.length];
  tone(f, 0.72, 'sine', 0.028, 0, null, 'bgm');
  if (bgmStep % 2 === 0) {
    tone(f * 0.5, 0.85, 'triangle', 0.015, 0.02, null, 'bgm');
  }
  if (bgmStep % 4 === 0) {
    const bf = theme.bass[Math.floor(bgmStep / 4) % theme.bass.length];
    tone(bf, 1.35, 'sine', 0.024, 0, null, 'bgm');
    if (theme.breeze) {
      noiseBurst(0.38, 650, 0.009, 0.05, 'bgm');
    }
  }
  bgmStep++;
}

function syncBgm() {
  clearInterval(bgmTimer);
  bgmTimer = null;
  if (enabled && bgmOn) {
    const theme = SCENE_THEMES[currentScene] || SCENE_THEMES.shop;
    bgmTimer = setInterval(tickBgm, theme.tempoMs);
  }
}

function setScene(sceneId) {
  const next = SCENE_THEMES[sceneId] ? sceneId : 'shop';
  if (next === currentScene) return;
  currentScene = next;
  bgmStep = 0;
  if (enabled && bgmOn) syncBgm();
}

function setEnabled(v) {
  enabled = !!v;
  persist();
  syncBgm();
  if (enabled) play('tap');
  return enabled;
}

function setBgm(v) {
  bgmOn = !!v;
  if (bgmOn) enabled = true;
  persist();
  syncBgm();
  if (bgmOn) tickBgm();
  return bgmOn;
}

const api = {
  play,
  setScene,
  get scene() { return currentScene; },
  get enabled() { return enabled; },
  get bgmOn() { return bgmOn; },
  toggle() { return setEnabled(!enabled); },
  toggleBgm() { return setBgm(!bgmOn); },
  unlock() { ensureCtx(); syncBgm(); }
};

window.Sound = api;
window.SoundFX = api;

// Auto-unlock WebAudio & start cozy BGM on first user gesture + soft tap on city/nav buttons
document.addEventListener('pointerdown', (e) => {
  if (enabled) {
    ensureCtx();
    if (bgmOn && !bgmTimer) syncBgm();
    const tgt = e.target && e.target.closest ? e.target.closest('.c25-act-btn, .c25-pill, .c25-nav-btn, .nav button') : null;
    if (tgt) play('tap');
  }
}, { passive: true });
})();
