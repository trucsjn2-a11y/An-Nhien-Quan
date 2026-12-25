/* An Nhien Boutique v5.8.5 — Expressive Live2D-Style 2D Rig (WebGL + Canvas2D)
 * Features:
 * - Zero-tear continuous spine & 96-band Canvas2D renderer (works identically on file:// and https://)
 * - Eye gaze tracking (follows pointer + natural idle glances)
 * - Independent L/R blinking, double-blink, playful wink, cheek blush & soft smile lift
 * - Zone-aware tap/click reactions (head/face wink+tilt, upper body pose+smile, skirt breeze gust)
 * - Auto 2.5D try-on mirror-check showcase pose + delicate 4-point star sparkles on outfit changes
 * - Idle variety state machine (head tilt, wardrobe glance, deep breath, playful wink, hip shift)
 * - Natural intermittent wind gusts for skirt & hair tips
 */
(()=>{
'use strict';

const W = 768, H = 2048;
const GRID_X = 36, GRID_Y = 88;

const BONES = {
  feet:    { x: 398 / W, y: 1940 / H },
  waist:   { x: 398 / W, y:  735 / H },
  chest:   { x: 398 / W, y:  515 / H },
  neck:    { x: 398 / W, y:  345 / H },
  lEye:    { x: 360 / W, y:  204 / H, rx: 21 / W, ry: 8.5 / H },
  rEye:    { x: 432 / W, y:  195 / H, rx: 21 / W, ry: 8.5 / H },
  lCheek:  { x: 346 / W, y:  232 / H, rx: 24 / W, ry: 14 / H },
  rCheek:  { x: 444 / W, y:  224 / H, rx: 24 / W, ry: 14 / H },
  lMouth:  { x: 378 / W, y:  263 / H },
  rMouth:  { x: 431 / W, y:  256 / H }
};

function clamp(v, lo, hi){ return v < lo ? lo : (v > hi ? hi : v); }
function smoothstep(e0, e1, x){
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Ultra-smooth C2 continuous vertical weights (wide falloffs so long hair & wide sleeves NEVER kink or tear)
function computeWeights(u, v){
  // Keep legs & feet completely still and grounded (v >= 0.56); only upper body & hair gently animate
  const aboveFeet = smoothstep(0.56, 0.22, v);
  const chestW = smoothstep(0.46, 0.28, v) * smoothstep(0.08, 0.22, v);
  const upperW = smoothstep(0.38, 0.06, v);
  // Subtle breeze only on outer hair tips (never on legs/lower skirt)
  const hairTipY = smoothstep(0.18, 0.30, v) * smoothstep(0.46, 0.34, v) * smoothstep(0.10, 0.26, Math.abs(u - 0.518));
  return [aboveFeet, chestW, upperW, hairTipY * 0.35];
}

const VS_SRC = `
attribute vec2 a_uv;
attribute vec4 a_w; // x:aboveFeet, y:chestBreath, z:upperLean, w:wind

uniform vec2 u_aspect;
uniform float u_bodyRot;
uniform vec2 u_bodyShift;
uniform float u_breath;
uniform float u_upperLeanX;
uniform float u_upperLeanY;
uniform float u_turnScale;
uniform float u_hipShiftX;
uniform float u_windPhase;
uniform float u_windAmp;

varying vec2 v_uv;

vec2 rot2D(vec2 p, vec2 pivot, float ang){
  vec2 d = (p - pivot) * u_aspect;
  float c = cos(ang), s = sin(ang);
  vec2 r = vec2(d.x * c - d.y * s, d.x * s + d.y * c);
  return pivot + r / u_aspect;
}

void main(){
  vec2 p = a_uv;
  float cx = ${BONES.chest.x.toFixed(5)};

  // 1. Soft breathing expansion around chest
  if (a_w.y > 0.001) {
    float bAmt = u_breath * a_w.y;
    p.x = cx + (p.x - cx) * (1.0 + bAmt * 0.012);
    p.y -= bAmt * 0.0030;
  }

  // 2. Smooth 2.5D mirror-turn foreshortening & hip shift
  if (a_w.x > 0.001) {
    float hipW = smoothstep(0.54, 0.34, a_uv.y) * smoothstep(0.12, 0.28, a_uv.y);
    p.x = cx + (p.x - cx) * (1.0 + (u_turnScale - 1.0) * a_w.x);
    p.x += u_hipShiftX * hipW;
  }

  // 3. Smooth upper-body / head S-curve lean & tilt
  if (a_w.z > 0.001) {
    p.x += u_upperLeanX * a_w.z;
    p.y += u_upperLeanY * a_w.z;
  }

  // 4. Organic lower-garment & hair-tip breeze wave
  if (a_w.w > 0.001) {
    p.x += sin(u_windPhase + a_uv.y * 7.5 + a_uv.x * 1.8) * u_windAmp * a_w.w;
  }

  // 5. Unified grounded whole-body sway around feet pivot
  if (a_w.x > 0.001) {
    p = rot2D(p, vec2(${BONES.feet.x.toFixed(5)}, ${BONES.feet.y.toFixed(5)}), u_bodyRot * a_w.x);
    p += u_bodyShift * a_w.x;
  }

  v_uv = a_uv;
  vec2 clip = vec2(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
}
`;

const FS_SRC = `
precision mediump float;
uniform sampler2D u_tex;
uniform float u_blinkL;
uniform float u_blinkR;
uniform float u_winkSmile;
uniform vec2 u_gaze;
uniform float u_blush;
uniform float u_smile;
uniform vec3 u_lidColor;
varying vec2 v_uv;

vec2 applyEyeGazeUV(vec2 uv, vec2 center, vec2 rad, vec2 gaze){
  vec2 d = (uv - center) / rad;
  float r2 = dot(d, d);
  if (r2 >= 0.92) return uv;
  float w = (1.0 - smoothstep(0.18, 0.92, r2));
  return uv - gaze * rad * vec2(0.16, 0.14) * w;
}

vec2 applySmileUV(vec2 uv, float smile){
  if (smile <= 0.005) return uv;
  vec2 lm = vec2(${BONES.lMouth.x.toFixed(5)}, ${BONES.lMouth.y.toFixed(5)});
  vec2 rm = vec2(${BONES.rMouth.x.toFixed(5)}, ${BONES.rMouth.y.toFixed(5)});
  vec2 rad = vec2(${(18 / W).toFixed(5)}, ${(14 / H).toFixed(5)});
  float wl = exp(-dot((uv - lm) / rad, (uv - lm) / rad) * 1.4);
  float wr = exp(-dot((uv - rm) / rad, (uv - rm) / rad) * 1.4);
  float w = clamp(wl + wr, 0.0, 1.0);
  return vec2(uv.x, uv.y + smile * ${(2.4 / H).toFixed(5)} * w);
}

vec4 applyEyeBlink(vec4 col, vec2 uv, vec2 center, vec2 rad, float blink, float happyCurve){
  if (blink <= 0.01) return col;
  vec2 d = (uv - center) / rad;
  float arch = mix(-0.18, 0.34, happyCurve) * d.x * d.x;
  float yTop = -1.05 - 0.18 * d.x * d.x;
  float yLid = mix(yTop, mix(0.92, 0.25, happyCurve) + arch * 0.55, blink);
  float insideX = 1.0 - smoothstep(0.76, 1.08, abs(d.x));
  float inEye = insideX * smoothstep(yTop - 0.15, yTop + 0.15, d.y) * (1.0 - smoothstep(0.75, 1.15, d.y));
  if (inEye <= 0.001) return col;
  float covered = inEye * (1.0 - smoothstep(yLid - 0.18, yLid + 0.12, d.y));
  float lashDist = abs(d.y - yLid);
  float lash = insideX * (1.0 - smoothstep(0.0, 0.25, lashDist)) * smoothstep(0.15, 0.85, blink);
  vec3 skinShade = u_lidColor * (0.94 + 0.06 * (1.0 - clamp((d.y - yTop) * 0.5, 0.0, 1.0)));
  vec3 lashColor = vec3(0.24, 0.16, 0.14);
  vec3 rgb = mix(col.rgb, skinShade, covered * 0.96);
  rgb = mix(rgb, lashColor, lash * 0.74);
  return vec4(rgb, col.a);
}

vec3 applyBlush(vec3 rgb, vec2 uv, vec2 center, vec2 rad, float amount){
  if (amount <= 0.005) return rgb;
  vec2 d = (uv - center) / rad;
  float r2 = dot(d, d);
  if (r2 >= 1.2) return rgb;
  float w = (1.0 - smoothstep(0.0, 1.15, r2)) * amount * 0.28;
  vec3 blushCol = vec3(0.96, 0.52, 0.54);
  return mix(rgb, blushCol, w);
}

void main(){
  vec2 uv = v_uv;
  vec2 lEyeC = vec2(${BONES.lEye.x.toFixed(5)}, ${BONES.lEye.y.toFixed(5)});
  vec2 rEyeC = vec2(${BONES.rEye.x.toFixed(5)}, ${BONES.rEye.y.toFixed(5)});
  vec2 lEyeR = vec2(${BONES.lEye.rx.toFixed(5)}, ${BONES.lEye.ry.toFixed(5)});
  vec2 rEyeR = vec2(${BONES.rEye.rx.toFixed(5)}, ${BONES.rEye.ry.toFixed(5)});

  if (abs(u_gaze.x) + abs(u_gaze.y) > 0.005) {
    uv = applyEyeGazeUV(uv, lEyeC, lEyeR, u_gaze);
    uv = applyEyeGazeUV(uv, rEyeC, rEyeR, u_gaze);
  }
  uv = applySmileUV(uv, u_smile);

  vec4 col = texture2D(u_tex, uv);
  if (col.a < 0.004) discard;

  if (u_blush > 0.005) {
    col.rgb = applyBlush(col.rgb, v_uv, vec2(${BONES.lCheek.x.toFixed(5)}, ${BONES.lCheek.y.toFixed(5)}), vec2(${BONES.lCheek.rx.toFixed(5)}, ${BONES.lCheek.ry.toFixed(5)}), u_blush);
    col.rgb = applyBlush(col.rgb, v_uv, vec2(${BONES.rCheek.x.toFixed(5)}, ${BONES.rCheek.y.toFixed(5)}), vec2(${BONES.rCheek.rx.toFixed(5)}, ${BONES.rCheek.ry.toFixed(5)}), u_blush);
  }
  if (u_blinkL > 0.01) {
    col = applyEyeBlink(col, v_uv, lEyeC, lEyeR, u_blinkL, 0.0);
  }
  if (u_blinkR > 0.01) {
    col = applyEyeBlink(col, v_uv, rEyeC, rEyeR, u_blinkR, u_winkSmile);
  }
  gl_FragColor = col;
}
`;

function compile(gl, type, src){
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

const IDLE_ACTIONS = ['headTilt', 'glanceWardrobe', 'deepBreath', 'playfulWink', 'hipShift'];

const LiveRig = {
  enabled: true,
  pausedByMode: false,
  active: false,
  mode: null, // 'webgl' | '2d'
  gl: null,
  ctx2d: null,
  fxCanvas: null,
  fxCtx: null,
  prog: null,
  liveCanvas: null,
  srcCanvas: null,
  tex: null,
  hasTexture: false,
  hasInitialUpdate: false,
  lastAutoShowcaseAt: 0,
  indexCount: 0,
  uLoc: {},
  rafId: 0,
  startTime: 0,

  // Try-on showcase state
  showcaseStart: 0,
  showcaseUntil: 0,
  showcaseDir: 1,
  showcaseWink: false,

  // Blink & Wink state
  nextBlinkAt: 0,
  blinkStart: 0,
  blinkDur: 160,
  winkStart: 0,
  winkDur: 540,

  // Blush & Smile state
  blushTarget: 0,
  blushVal: 0,
  blushUntil: 0,
  smileTarget: 0,
  smileVal: 0,
  smileUntil: 0,

  // Zone-aware tap reaction state
  reactType: null, // 'head' | 'body' | 'skirt'
  reactStart: 0,
  reactDur: 900,
  reactDir: 1,

  // Idle variety state machine
  nextIdleAt: 0,
  idleType: null,
  idleStart: 0,
  idleDur: 2400,
  idleDir: 1,
  lastIdleType: null,

  // Intermittent wind gust state
  nextGustAt: 0,
  gustStart: 0,
  gustDur: 2200,
  gustStrength: 0,

  // Pointer & eye gaze
  ptrX: 0,
  ptrY: 0,
  ptrActiveAt: 0,
  smoothPtrX: 0,
  smoothPtrY: 0,
  smoothGazeX: 0,
  smoothGazeY: 0,

  // Sparkle particles (drawn on shared FX overlay)
  particles: [],
  lidColor: [0.90, 0.74, 0.65],

  createLiveCanvas(srcCanvas){
    const parent = srcCanvas.parentElement;
    if (!parent) return null;
    const old = document.getElementById('modelLive');
    if (old) old.remove();
    const oldFx = document.getElementById('modelLiveFx');
    if (oldFx) oldFx.remove();

    const lc = document.createElement('canvas');
    lc.id = 'modelLive';
    lc.width = W;
    lc.height = H;
    lc.className = 'model-live-canvas';
    lc.setAttribute('aria-hidden', 'true');
    lc.addEventListener('click', (e) => {
      this.handleTap(e);
      if (this.srcCanvas) this.srcCanvas.click();
    });
    parent.appendChild(lc);
    this.liveCanvas = lc;

    const fx = document.createElement('canvas');
    fx.id = 'modelLiveFx';
    fx.width = W;
    fx.height = H;
    fx.className = 'model-live-fx';
    fx.setAttribute('aria-hidden', 'true');
    parent.appendChild(fx);
    this.fxCanvas = fx;
    this.fxCtx = fx.getContext('2d');

    return lc;
  },

  handleTap(e){
    if (!this.active || !this.liveCanvas) return;
    const rect = this.liveCanvas.getBoundingClientRect();
    // Compute rendered contain rect (object-fit: contain; object-position: center bottom)
    const canvasAspect = W / H;
    const rectAspect = rect.width / Math.max(1, rect.height);
    let drawW = rect.width, drawH = rect.height, offX = 0, offY = 0;
    if (rectAspect > canvasAspect) {
      drawW = rect.height * canvasAspect;
      offX = (rect.width - drawW) * 0.5;
    } else {
      drawH = rect.width / canvasAspect;
      offY = rect.height - drawH;
    }
    const u = clamp((e.clientX - rect.left - offX) / Math.max(1, drawW), 0, 1);
    const v = clamp((e.clientY - rect.top - offY) / Math.max(1, drawH), 0, 1);
    const now = performance.now();

    if (v < 0.19) {
      // Head / face tap: cute head-tilt + wink + blush + sparkles
      this.reactType = 'head';
      this.reactStart = now;
      this.reactDur = 980;
      this.reactDir = u < 0.5 ? -1 : 1;
      this.triggerWink(now, 580);
      this.triggerExpression(now, 0.92, 0.95, 1650);
      this.spawnSparkles(398, 225, 95, 75, 7);
    } else if (v < 0.46) {
      // Upper body / shoulders tap: confident sway + warm smile + blush + shimmer
      this.reactType = 'body';
      this.reactStart = now;
      this.reactDur = 950;
      this.reactDir = u < 0.5 ? 1 : -1;
      this.triggerExpression(now, 0.65, 0.85, 1450);
      this.spawnSparkles(398, 560, 170, 150, 8);
    } else {
      // Skirt / lower body tap: breeze gust rippling skirt & hair + playful weight shift
      this.reactType = 'skirt';
      this.reactStart = now;
      this.reactDur = 1150;
      this.reactDir = u < 0.5 ? 1 : -1;
      this.triggerGust(now, 1.0, 1900);
      this.triggerExpression(now, 0.40, 0.65, 1100);
      this.spawnSparkles(398, Math.min(1550, Math.max(920, v * H)), 210, 220, 9);
    }
  },

  triggerWink(now, dur){
    this.winkStart = now;
    this.winkDur = dur || 540;
  },

  triggerExpression(now, blush, smile, dur){
    this.blushTarget = Math.max(this.blushTarget, blush || 0);
    this.blushUntil = Math.max(this.blushUntil, now + (dur || 1300));
    this.smileTarget = Math.max(this.smileTarget, smile || 0);
    this.smileUntil = Math.max(this.smileUntil, now + (dur || 1300));
  },

  triggerGust(now, strength, dur){
    this.gustStart = now;
    this.gustStrength = Math.max(this.gustStrength, strength || 0.75);
    this.gustDur = dur || 2200;
    this.nextGustAt = now + this.gustDur + 4500 + Math.random() * 5500;
  },

  spawnSparkles(cx, cy, spreadX, spreadY, count){
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 2 * spreadX,
        y: cy + (Math.random() - 0.5) * 2 * spreadY,
        vx: (Math.random() - 0.5) * 26,
        vy: -22 - Math.random() * 38,
        size: 7 + Math.random() * 11,
        born: now + Math.random() * 180,
        life: 620 + Math.random() * 480,
        rot: Math.random() * Math.PI,
        hue: Math.random() < 0.5 ? '#fff7dc' : '#f7d996'
      });
    }
    if (this.particles.length > 36) this.particles.splice(0, this.particles.length - 36);
  },

  bindPointer(){
    const stage = document.getElementById('wardrobe');
    if (stage && !stage.dataset.rigPtrBound) {
      stage.dataset.rigPtrBound = '1';
      stage.addEventListener('pointermove', e => {
        if (!this.active) return;
        const r = stage.getBoundingClientRect();
        this.ptrX = clamp(((e.clientX - r.left) / Math.max(1, r.width) - 0.45) * 2, -1, 1);
        this.ptrY = clamp(((e.clientY - r.top) / Math.max(1, r.height) - 0.35) * 2, -1, 1);
        this.ptrActiveAt = performance.now();
      }, { passive: true });
      stage.addEventListener('pointerleave', () => { this.ptrX = 0; this.ptrY = 0; }, { passive: true });
    }
  },

  initTimers(now){
    if (!this.startTime) this.startTime = now;
    this.nextBlinkAt = now + 2000 + Math.random() * 2000;
    this.nextIdleAt = now + 5200 + Math.random() * 3600;
    this.nextGustAt = now + 4200 + Math.random() * 4200;
  },

  init2D(srcCanvas){
    this.srcCanvas = srcCanvas;
    this.gl = null;
    this.prog = null;
    const lc = this.createLiveCanvas(srcCanvas);
    if (!lc) return false;
    const ctx = lc.getContext('2d');
    if (!ctx) return false;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    this.ctx2d = ctx;
    this.mode = '2d';
    this.hasTexture = true;
    this.bindPointer();
    this.initTimers(performance.now());
    this.syncVisibility();
    return true;
  },

  init(srcCanvas){
    if (!srcCanvas) return false;
    if (this.mode) return true;
    this.srcCanvas = srcCanvas;

    if (location.protocol === 'file:') {
      return this.init2D(srcCanvas);
    }

    const lc = this.createLiveCanvas(srcCanvas);
    if (!lc) return false;

    const gl = lc.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: false })
            || lc.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!gl) return this.init2D(srcCanvas);

    const vs = compile(gl, gl.VERTEX_SHADER, VS_SRC);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FS_SRC);
    if (!vs || !fs) return this.init2D(srcCanvas);

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return this.init2D(srcCanvas);

    this.gl = gl;
    this.prog = prog;
    gl.useProgram(prog);

    const verts = [];
    for (let iy = 0; iy <= GRID_Y; iy++) {
      const v = iy / GRID_Y;
      for (let ix = 0; ix <= GRID_X; ix++) {
        const u = ix / GRID_X;
        const w = computeWeights(u, v);
        verts.push(u, v, w[0], w[1], w[2], w[3]);
      }
    }
    const indices = [];
    const stride = GRID_X + 1;
    for (let iy = 0; iy < GRID_Y; iy++) {
      for (let ix = 0; ix < GRID_X; ix++) {
        const a = iy * stride + ix, b = a + 1, c = a + stride, d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
    this.indexCount = indices.length;

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const BPE = 4, FSTRIDE = 6 * BPE;
    const aUv = gl.getAttribLocation(prog, 'a_uv');
    const aW = gl.getAttribLocation(prog, 'a_w');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, FSTRIDE, 0);
    gl.enableVertexAttribArray(aW);
    gl.vertexAttribPointer(aW, 4, gl.FLOAT, false, FSTRIDE, 2 * BPE);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.tex = tex;

    const names = [
      'u_aspect','u_bodyRot','u_bodyShift','u_breath','u_upperLeanX','u_upperLeanY',
      'u_turnScale','u_hipShiftX','u_windPhase','u_windAmp',
      'u_blinkL','u_blinkR','u_winkSmile','u_gaze','u_blush','u_smile','u_lidColor','u_tex'
    ];
    names.forEach(n => { this.uLoc[n] = gl.getUniformLocation(prog, n); });
    gl.uniform2f(this.uLoc.u_aspect, 1.0, H / W);
    gl.uniform1i(this.uLoc.u_tex, 0);

    gl.viewport(0, 0, W, H);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    this.mode = 'webgl';
    this.bindPointer();
    this.initTimers(performance.now());
    this.syncVisibility();
    return true;
  },

  sampleLidColor(canvas){
    if (location.protocol === 'file:') return;
    try {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      const d = ctx.getImageData(360, 186, 4, 4).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      }
      if (n > 0) this.lidColor = [r / (n * 255), g / (n * 255), b / (n * 255)];
    } catch (_) {}
  },

  updateSource(canvas){
    if (!canvas || canvas.id !== 'model') return;
    this.srcCanvas = canvas;
    if (!this.mode && !this.init(canvas)) return;
    if (this.mode === 'webgl' && this.gl) {
      try {
        this.sampleLidColor(canvas);
        this.gl.bindTexture(this.gl.TEXTURE_2D, this.tex);
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, canvas);
        this.hasTexture = true;
      } catch (_) {
        this.init2D(canvas);
      }
    } else if (this.mode === '2d') {
      this.hasTexture = true;
    }
    this.syncVisibility();

    // Auto-trigger mirror-check try-on showcase whenever outfit updates (skip very first initial mount)
    const now = performance.now();
    if (this.hasInitialUpdate && this.active && (now - this.lastAutoShowcaseAt > 320)) {
      this.lastAutoShowcaseAt = now;
      this.triggerShowcase();
    }
    this.hasInitialUpdate = true;

    if (this.active) this.renderFrame(now);
  },

  triggerShowcase(){
    const now = performance.now();
    this.showcaseStart = now;
    this.showcaseUntil = now + 1050;
    this.showcaseDir = Math.random() < 0.5 ? 1 : -1;
    this.showcaseWink = Math.random() < 0.42;
    if (this.showcaseWink) this.triggerWink(now + 120, 520);
    this.triggerExpression(now, 0.72, 0.90, 1450);
    this.triggerGust(now, 0.82, 1650);
    this.spawnSparkles(398, 640, 210, 390, 10);
    if (this.active && !this.rafId) this.startLoop();
  },

  setEnabled(on){
    this.enabled = !!on;
    try { localStorage.setItem('an_live_rig', this.enabled ? '1' : '0'); } catch (_) {}
    this.syncVisibility();
  },

  setPausedByMode(paused){
    this.pausedByMode = !!paused;
    this.syncVisibility();
  },

  syncVisibility(){
    const sec = document.getElementById('wardrobe');
    const inWardrobe = !!(sec && !sec.hidden);
    const shouldRun = !!(this.mode && this.hasTexture && this.liveCanvas && inWardrobe && this.enabled && !this.pausedByMode);
    this.active = shouldRun;
    if (this.liveCanvas) this.liveCanvas.hidden = !shouldRun;
    if (this.fxCanvas) this.fxCanvas.hidden = !shouldRun;
    if (this.srcCanvas) this.srcCanvas.classList.toggle('is-rig-hidden', shouldRun);
    if (shouldRun) this.startLoop();
    else this.stopLoop();
  },

  startLoop(){
    if (this.rafId) return;
    let last2d = 0;
    const tick = (now) => {
      if (!this.active) { this.rafId = 0; return; }
      if (this.mode === '2d' && (now - last2d) < 33) {
        this.rafId = requestAnimationFrame(tick);
        return;
      }
      last2d = now;
      this.renderFrame(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  },

  stopLoop(){
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  },

  computePose(now){
    const t = (now - this.startTime) * 0.001;
    this.smoothPtrX += (this.ptrX - this.smoothPtrX) * 0.07;
    this.smoothPtrY += (this.ptrY - this.smoothPtrY) * 0.07;

    // 1. Try-on mirror-check showcase envelope (2.5D hip turn + bounce)
    let showEnv = 0, showTurnWave = 0, turnScale = 1.0, hipShiftX = 0;
    if (now < this.showcaseUntil) {
      const p = clamp((now - this.showcaseStart) / 1050, 0, 1);
      showEnv = Math.sin(p * Math.PI) * Math.exp(-p * 1.15);
      showTurnWave = Math.sin(p * Math.PI * 2.0) * (1 - p * 0.45) * this.showcaseDir;
      // Subtle 2.5D perspective foreshortening as she turns slightly left then right before the mirror
      turnScale = 1.0 - Math.abs(showTurnWave) * 0.044;
      hipShiftX += showTurnWave * 0.014;
    }

    // 2. Idle Variety State Machine (every 6.5–11.0s when no showcase/tap active)
    if (now >= this.nextIdleAt && now >= this.showcaseUntil && (!this.reactType || now > this.reactStart + this.reactDur)) {
      const pool = IDLE_ACTIONS.filter(a => a !== this.lastIdleType);
      const act = pool[Math.floor(Math.random() * pool.length)];
      this.idleType = act;
      this.lastIdleType = act;
      this.idleStart = now;
      this.idleDir = Math.random() < 0.5 ? 1 : -1;
      if (act === 'headTilt') {
        this.idleDur = 2600;
        this.triggerExpression(now, 0.35, 0.55, 2200);
      } else if (act === 'glanceWardrobe') {
        this.idleDur = 2400;
      } else if (act === 'deepBreath') {
        this.idleDur = 2800;
      } else if (act === 'playfulWink') {
        this.idleDur = 1400;
        this.triggerWink(now + 120, 560);
        this.triggerExpression(now, 0.62, 0.78, 1500);
      } else {
        this.idleDur = 2600;
      }
      this.nextIdleAt = now + this.idleDur + 4800 + Math.random() * 5200;
    }

    let idleLeanX = 0, idleLeanY = 0, idleRot = 0, idleBreath = 0, idleGazeX = 0, idleGazeY = 0;
    if (this.idleType) {
      const ip = (now - this.idleStart) / this.idleDur;
      if (ip >= 1) {
        this.idleType = null;
      } else if (ip > 0) {
        const env = Math.sin(ip * Math.PI);
        const holdEnv = smoothstep(0, 0.25, ip) * (1 - smoothstep(0.72, 1.0, ip));
        if (this.idleType === 'headTilt') {
          idleLeanX = this.idleDir * 0.015 * holdEnv;
          idleLeanY = 0.0022 * holdEnv;
          idleRot = this.idleDir * 0.006 * holdEnv;
          idleGazeX = this.idleDir * 0.45 * holdEnv;
        } else if (this.idleType === 'glanceWardrobe') {
          idleGazeX = this.idleDir * 0.92 * holdEnv;
          idleGazeY = 0.18 * holdEnv;
          idleLeanX = this.idleDir * 0.007 * holdEnv;
        } else if (this.idleType === 'deepBreath') {
          idleBreath = 1.15 * env;
          idleLeanY = -0.0034 * env;
        } else if (this.idleType === 'playfulWink') {
          idleLeanX = 0.009 * env;
          idleRot = 0.005 * env;
        } else if (this.idleType === 'hipShift') {
          hipShiftX += this.idleDir * 0.013 * holdEnv;
          idleRot = -this.idleDir * 0.009 * holdEnv;
          idleLeanX = -this.idleDir * 0.006 * holdEnv;
        }
      }
    }

    // 3. Zone-aware Tap Reaction envelope
    let reactLeanX = 0, reactLeanY = 0, reactRot = 0, reactShiftY = 0;
    if (this.reactType) {
      const rp = (now - this.reactStart) / this.reactDur;
      if (rp >= 1) {
        this.reactType = null;
      } else if (rp > 0) {
        const env = Math.sin(rp * Math.PI) * Math.exp(-rp * 0.8);
        const bounce = Math.sin(rp * Math.PI * 2) * (1 - rp);
        if (this.reactType === 'head') {
          reactLeanX = this.reactDir * 0.020 * env;
          reactLeanY = 0.0032 * env;
          reactRot = this.reactDir * 0.009 * env;
          reactShiftY = -0.0025 * env;
        } else if (this.reactType === 'body') {
          reactRot = bounce * 0.014 * this.reactDir;
          hipShiftX += bounce * 0.012 * this.reactDir;
          turnScale = Math.min(turnScale, 1.0 - Math.abs(bounce) * 0.032);
          reactShiftY = -0.0032 * env;
        } else if (this.reactType === 'skirt') {
          hipShiftX += bounce * 0.010 * this.reactDir;
          reactRot = bounce * 0.009 * this.reactDir;
        }
      }
    }

    // 4. Natural Intermittent Wind Gusts
    if (now >= this.nextGustAt) {
      this.triggerGust(now, 0.55 + Math.random() * 0.45, 2000 + Math.random() * 1100);
    }
    let gustEnv = 0;
    if (this.gustStrength > 0 && now >= this.gustStart) {
      const gp = (now - this.gustStart) / this.gustDur;
      if (gp >= 1) {
        this.gustStrength = 0;
      } else {
        // Asymmetric gust: quick soft swell, lingering gentle decay
        gustEnv = (gp < 0.28 ? smoothstep(0, 0.28, gp) : (1 - smoothstep(0.28, 1.0, gp))) * this.gustStrength;
      }
    }

    // 5. Combined body kinematics
    const breath = 0.5 + 0.5 * Math.sin(t * 1.72) + showEnv * 0.55 + idleBreath;
    const bodyRot = Math.sin(t * 1.02) * 0.010 + this.smoothPtrX * 0.006 + showTurnWave * 0.014 + idleRot + reactRot;
    const bodyShiftX = Math.sin(t * 1.02) * 0.0032 + showTurnWave * 0.005;
    const bodyShiftY = -Math.abs(Math.sin(t * 1.02)) * 0.0011 - showEnv * 0.0040 + reactShiftY;
    const upperLeanX = Math.sin(t * 0.88 + 0.45) * 0.0055 + this.smoothPtrX * 0.0075 + showTurnWave * 0.008 + idleLeanX + reactLeanX;
    const upperLeanY = Math.sin(t * 1.72 - 0.3) * 0.0012 + this.smoothPtrY * 0.0018 + idleLeanY + reactLeanY;
    const windPhase = t * (2.0 + gustEnv * 1.6);
    const windAmp = 0.0024 + gustEnv * 0.0115 + showEnv * 0.006;

    // 6. Eye gaze tracking (blends live pointer with idle glances)
    const ptrFresh = (now - this.ptrActiveAt) < 4200 ? 1.0 : 0.25;
    const targetGazeX = clamp(this.smoothPtrX * ptrFresh + idleGazeX, -1, 1);
    const targetGazeY = clamp(this.smoothPtrY * ptrFresh + idleGazeY, -1, 1);
    this.smoothGazeX += (targetGazeX - this.smoothGazeX) * 0.12;
    this.smoothGazeY += (targetGazeY - this.smoothGazeY) * 0.12;

    // 7. Independent L/R Blink + Wink
    let blinkBase = 0;
    if (now >= this.nextBlinkAt) {
      this.blinkStart = now;
      const doubleBlink = Math.random() < 0.20;
      this.nextBlinkAt = now + (doubleBlink ? 310 : (2800 + Math.random() * 2900));
    }
    if (this.blinkStart > 0) {
      const bt = (now - this.blinkStart) / this.blinkDur;
      if (bt >= 0 && bt <= 1) {
        blinkBase = bt < 0.42 ? smoothstep(0, 0.42, bt) : (1 - smoothstep(0.42, 1, bt));
      }
    }

    let wink = 0;
    if (this.winkStart > 0 && now >= this.winkStart) {
      const wt = (now - this.winkStart) / this.winkDur;
      if (wt >= 0 && wt <= 1) {
        wink = wt < 0.24 ? smoothstep(0, 0.24, wt) : (wt < 0.68 ? 1.0 : (1 - smoothstep(0.68, 1.0, wt)));
      }
    }
    const blinkL = wink > 0.05 ? Math.max(blinkBase * 0.2, wink * 0.08) : blinkBase;
    const blinkR = Math.max(blinkBase, wink);
    const winkSmile = wink;

    // 8. Smooth Blush & Smile envelopes
    if (now > this.blushUntil) this.blushTarget = 0;
    if (now > this.smileUntil) this.smileTarget = 0;
    this.blushVal += (this.blushTarget - this.blushVal) * 0.09;
    this.smileVal += (this.smileTarget - this.smileVal) * 0.10;

    return {
      breath, bodyRot, bodyShiftX, bodyShiftY,
      upperLeanX, upperLeanY, turnScale, hipShiftX,
      windPhase, windAmp,
      gazeX: this.smoothGazeX, gazeY: this.smoothGazeY,
      blinkL, blinkR, winkSmile,
      blush: this.blushVal, smile: this.smileVal
    };
  },

  renderFrame(now){
    const pose = this.computePose(now);
    if (this.mode === 'webgl') this.renderWebGL(pose);
    else if (this.mode === '2d') this.render2D(pose);
    this.renderSparkles(now);
  },

  renderSparkles(now){
    const ctx = this.fxCtx;
    if (!ctx) return;
    if (this.particles.length === 0) {
      if (this._fxHadParticles) {
        ctx.clearRect(0, 0, W, H);
        this._fxHadParticles = false;
      }
      return;
    }
    ctx.clearRect(0, 0, W, H);
    this._fxHadParticles = true;
    const alive = [];
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const age = now - p.born;
      if (age < 0) { alive.push(p); continue; }
      const t = age / p.life;
      if (t >= 1) continue;
      alive.push(p);

      const env = t < 0.28 ? smoothstep(0, 0.28, t) : (1 - smoothstep(0.28, 1.0, t));
      const dt = age * 0.001;
      const x = p.x + p.vx * dt;
      const y = p.y + p.vy * dt;
      const r = p.size * (0.65 + 0.55 * env);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot + dt * 0.9);
      ctx.globalAlpha = env * 0.92;
      ctx.fillStyle = p.hue;
      ctx.beginPath();
      // Crisp 4-point diamond star glint
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
      ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
      ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
      ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    this.particles = alive;
  },

  renderWebGL(p){
    const gl = this.gl;
    if (!gl || !this.prog) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.prog);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);

    gl.uniform1f(this.uLoc.u_bodyRot, p.bodyRot);
    gl.uniform2f(this.uLoc.u_bodyShift, p.bodyShiftX, p.bodyShiftY);
    gl.uniform1f(this.uLoc.u_breath, p.breath);
    gl.uniform1f(this.uLoc.u_upperLeanX, p.upperLeanX);
    gl.uniform1f(this.uLoc.u_upperLeanY, p.upperLeanY);
    gl.uniform1f(this.uLoc.u_turnScale, p.turnScale);
    gl.uniform1f(this.uLoc.u_hipShiftX, p.hipShiftX);
    gl.uniform1f(this.uLoc.u_windPhase, p.windPhase);
    gl.uniform1f(this.uLoc.u_windAmp, p.windAmp);
    gl.uniform1f(this.uLoc.u_blinkL, p.blinkL);
    gl.uniform1f(this.uLoc.u_blinkR, p.blinkR);
    gl.uniform1f(this.uLoc.u_winkSmile, p.winkSmile);
    gl.uniform2f(this.uLoc.u_gaze, p.gazeX, p.gazeY);
    gl.uniform1f(this.uLoc.u_blush, p.blush);
    gl.uniform1f(this.uLoc.u_smile, p.smile);
    gl.uniform3f(this.uLoc.u_lidColor, this.lidColor[0], this.lidColor[1], this.lidColor[2]);

    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
  },

  // Zero-Tear Canvas2D Continuous Spine Renderer (100% feature parity for file://)
  render2D(p){
    const ctx = this.ctx2d, src = this.srcCanvas;
    if (!ctx || !src) return;
    ctx.clearRect(0, 0, W, H);

    const feetX = 398, feetY = 1940;
    // Lower legs & feet (v >= 0.56) are completely still -> draw in 1 single call instead of 42 strips!
    const splitY = Math.round(H * 0.56);
    const UPPER_STRIPS = 28;
    const stripH = splitY / UPPER_STRIPS;

    ctx.save();
    ctx.drawImage(src, 0, splitY, W, H - splitY, 0, splitY, W, H - splitY);

    for (let i = 0; i < UPPER_STRIPS; i++) {
      const sy = i * stripH;
      const sh = Math.min(stripH + 1.5, splitY - sy);
      const cy = sy + stripH * 0.5;
      const v = cy / H;

      // Legs & feet (v >= 0.56) remain 100% still and grounded on the floor
      const aboveFeet = smoothstep(0.56, 0.22, v);
      const chestW = smoothstep(0.46, 0.28, v) * smoothstep(0.08, 0.22, v);
      const upperW = smoothstep(0.38, 0.06, v);
      const hipW = smoothstep(0.54, 0.34, v) * smoothstep(0.12, 0.28, v);
      const hairWindW = smoothstep(0.18, 0.30, v) * smoothstep(0.46, 0.34, v) * 0.22;

      const dx = (p.upperLeanX * upperW + p.hipShiftX * hipW + p.bodyShiftX * aboveFeet
               + Math.sin(p.windPhase + v * 7.5) * p.windAmp * hairWindW) * W
               - (cy - feetY) * p.bodyRot * aboveFeet * 0.35;
      const dy = (p.upperLeanY * upperW + p.bodyShiftY * aboveFeet - p.breath * chestW * 0.0030) * H;
      const sxScale = (1 + p.breath * chestW * 0.012) * (1 + (p.turnScale - 1) * aboveFeet);

      const dw = W * sxScale;
      const drawX = feetX + dx - feetX * sxScale;
      ctx.drawImage(src, 0, sy, W, sh, drawX, sy + dy, dw, sh);
    }

    // Compute exact face displacement matching the upper strip formula
    const faceV = 200 / H;
    const faceAbove = smoothstep(0.56, 0.22, faceV);
    const faceUpperW = smoothstep(0.38, 0.06, faceV);
    const faceDx = (p.upperLeanX * faceUpperW + p.bodyShiftX * faceAbove) * W - (200 - feetY) * p.bodyRot * faceAbove * 0.35;
    const faceDy = (p.upperLeanY * faceUpperW + p.bodyShiftY * faceAbove) * H;
    const faceTurnScale = 1 + (p.turnScale - 1) * faceAbove;
    const mapX = (cx) => feetX + faceDx + (cx - feetX) * faceTurnScale;

    // 1. Subtle Eye Gaze Tracking (shifts clipped eye interior smoothly toward cursor / glance)
    if (Math.abs(p.gazeX) + Math.abs(p.gazeY) > 0.04) {
      const drawGaze = (cx, cy, rx, ry, blinkAmt) => {
        if (blinkAmt > 0.75) return;
        const x = mapX(cx), y = cy + faceDy;
        const gx = p.gazeX * 3.0, gy = p.gazeY * 1.3;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(x, y, rx * 0.74, ry * 0.78, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(src, cx - rx, cy - ry, rx * 2, ry * 2, x - rx + gx, y - ry + gy, rx * 2, ry * 2);
        ctx.restore();
      };
      drawGaze(360, 204, 21, 8.5, p.blinkL);
      drawGaze(432, 195, 21, 8.5, p.blinkR);
    }

    // 2. Soft Cheek Blush glow
    if (p.blush > 0.01) {
      const drawCheek = (cx, cy, rx, ry) => {
        const x = mapX(cx), y = cy + faceDy;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(rx, ry);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, 'rgba(244, 126, 134, ' + (0.28 * p.blush).toFixed(3) + ')');
        g.addColorStop(0.6, 'rgba(244, 126, 134, ' + (0.12 * p.blush).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(244, 126, 134, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawCheek(346, 232, 24, 14);
      drawCheek(444, 224, 24, 14);
    }

    // 3. Soft Smile Corner Lift
    if (p.smile > 0.02) {
      const drawCornerLift = (cx, cy) => {
        const x = mapX(cx), y = cy + faceDy;
        const lift = p.smile * 1.8;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(x, y - 1, 13, 9, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalAlpha = 0.65 * p.smile;
        ctx.drawImage(src, cx - 13, cy - 10, 26, 20, x - 13, y - 10 - lift, 26, 20);
        ctx.restore();
      };
      drawCornerLift(378, 263);
      drawCornerLift(431, 256);
    }

    // 4. Independent L/R Eyelids (Blink + Playful Curved Wink)
    const drawLid = (cx, cy, rx, ry, blinkAmt, happyCurve) => {
      if (blinkAmt <= 0.02) return;
      const x = mapX(cx), y = cy + faceDy;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 1.04, ry * 1.12, 0, 0, Math.PI * 2);
      ctx.clip();
      const targetBottom = happyCurve > 0.2
        ? (y - ry * 0.95 + ry * 1.55 * blinkAmt)
        : (y - ry * 1.04 + ry * 2.12 * blinkAmt);
      ctx.fillStyle = '#e6bfa9';
      ctx.fillRect(x - rx * 1.2, y - ry * 1.4, rx * 2.4, Math.max(0, targetBottom - (y - ry * 1.4)));
      ctx.strokeStyle = 'rgba(58, 36, 30, ' + (0.78 * blinkAmt).toFixed(2) + ')';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const curveY = happyCurve > 0.2 ? (targetBottom - 4.2 * happyCurve) : (targetBottom + 2.1 * blinkAmt);
      ctx.moveTo(x - rx * 0.86, targetBottom);
      ctx.quadraticCurveTo(x, curveY, x + rx * 0.86, targetBottom);
      ctx.stroke();
      ctx.restore();
    };
    drawLid(360, 204, 21, 8.5, p.blinkL, 0);
    drawLid(432, 195, 21, 8.5, p.blinkR, p.winkSmile);

    ctx.restore();
  }
};

try {
  const saved = localStorage.getItem('an_live_rig');
  if (saved === '0') LiveRig.enabled = false;
} catch (_) {}

window.LiveRig = LiveRig;
})();
