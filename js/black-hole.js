/* ==========================================================================
   PROJECT P2 — SECTION 03: BLACK HOLE (PURE PROCEDURAL GARGANTUA GLSL)
   ZERO video cuts! ZERO hard jumps! ZERO auto big/small breathing!
   100% real-time procedural Interstellar-style Kerr black hole shader:
   - Razor-crisp Event Horizon shadow locked strictly to user SIZE slider
   - Gravitationally lensed upper & lower accretion arches (backside of disk!)
   - Tilted equatorial swirling FBM plasma disk passing in front of the shadow
   - Relativistic Doppler beaming (amber-gold approaching <-> sapphire receding)
   - Thin blinding photon ring + subtle horizontal anamorphic streak
   - Lensed deep-space starfield + curved spacetime gravity-well grid
   - Fully MAGNETIC top BLACK HOLE headline (spring pull + spaghettification)
   - SPIN a* slider drives Keplerian plasma flow speed cleanly with 0 loop seam!
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('blackHole');
  const glCanvas = document.getElementById('bhGlCanvas');
  const fxCanvas = document.getElementById('bhFxCanvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const titleWrap = document.getElementById('bhMagneticTitle');
  const pillText = document.getElementById('bhPillText');
  const sizeSlider = document.getElementById('bhSizeSlider');
  const sizeVal = document.getElementById('bhSizeVal');
  const spinSlider = document.getElementById('bhSpinSlider');
  const spinVal = document.getElementById('bhSpinVal');
  const timeRatioEl = document.getElementById('bhTimeRatio');
  const massEl = document.getElementById('bhShadowRad');
  const earthClockEl = document.getElementById('bhEarthClock');
  const ringEl = document.getElementById('bhPhotonVal');

  // Precision SVG Callout Rings
  const gEh = document.getElementById('bhGuideEh');
  const gPh = document.getElementById('bhGuidePhoton');
  const gIs = document.getElementById('bhGuideIsco');
  const lEh = document.getElementById('bhLineEh');
  const lPh = document.getElementById('bhLinePhoton');
  const lblEh = document.getElementById('bhLblEh');
  const lblPh = document.getElementById('bhLblPhoton');

  if (!section || !glCanvas || !fxCanvas || !titleWrap) return;

  /* ------------------------------------------------------------------------
     1. Build Individual Magnetic Spring-Physics Letters at TOP
     ------------------------------------------------------------------------ */
  const WORD_GROUPS = ['BLACK', 'HOLE'];
  const letterNodes = [];

  titleWrap.innerHTML = '';
  WORD_GROUPS.forEach((word, gIdx) => {
    const wordEl = document.createElement('span');
    wordEl.className = 'bh-word';
    Array.from(word).forEach((ch, cIdx) => {
      const sp = document.createElement('span');
      sp.className = 'bh-ch';
      const globalIdx = gIdx === 0 ? cIdx : 5 + cIdx;
      const frac = globalIdx / 8;
      sp.dataset.side = frac < 0.44 ? 'amber' : frac > 0.56 ? 'cyan' : 'core';
      sp.textContent = ch;
      wordEl.appendChild(sp);
      letterNodes.push({
        el: sp,
        baseX: 0,
        baseY: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        scaleY: 1,
        rot: 0,
        frac
      });
    });
    titleWrap.appendChild(wordEl);
  });

  function cacheLetterCenters() {
    const sRect = section.getBoundingClientRect();
    letterNodes.forEach((ln) => {
      const prev = ln.el.style.transform;
      ln.el.style.transform = 'none';
      const r = ln.el.getBoundingClientRect();
      ln.baseX = r.left - sRect.left + r.width * 0.5;
      ln.baseY = r.top - sRect.top + r.height * 0.5;
      ln.el.style.transform = prev;
    });
  }

  /* ------------------------------------------------------------------------
     2. Viewport Sizing & Pure Procedural Gargantua GLSL Fragment Shader
     ------------------------------------------------------------------------ */
  let vw = Math.max(1, section.clientWidth);
  let vh = Math.max(1, section.clientHeight);
  let bhCenter = { x: vw * 0.5, y: vh * 0.56 };

  const gl = glCanvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  let program = null;
  let u = {};

  const VERT_SRC = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  const FRAG_SRC = `
    precision highp float;
    uniform vec2 u_res;
    uniform vec2 u_mouse;    // top-down [0..1]
    uniform vec2 u_center;   // top-down [0..1]
    uniform float u_phase;   // continuous integrated spin angle (smooth!)
    uniform float u_time;
    uniform float u_size;    // STRICT constant scale from user SIZE slider
    uniform float u_warp;    // 0..1 hold-to-cross-horizon
    uniform float u_spin;    // 0..1 Kerr spin a*
    uniform float u_shockR;
    uniform float u_shockAmp;

    // Fast smooth 2D hash & FBM for velvety continuous plasma streaks
    float hash(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.5);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = m * p * 2.04 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    float starGrid(vec2 p) {
      vec2 gv = fract(p) - 0.5;
      vec2 id = floor(p);
      float n = hash(id);
      if (n < 0.942) return 0.0;
      vec2 off = (vec2(fract(n * 31.7), fract(n * 73.1)) - 0.5) * 0.68;
      float d = length(gv - off);
      float tw = 0.72 + 0.28 * sin(u_time * (0.9 + n * 2.0) + n * 28.0);
      return smoothstep(0.058, 0.006, d) * tw;
    }

    // Relativistic Doppler color ramp (warm amber-gold left <-> white core <-> icy cyan right)
    vec3 dopplerRamp(float x, float hot) {
      float s = smoothstep(-0.32, 0.32, x);
      vec3 leftCol  = mix(vec3(0.95, 0.34, 0.06), vec3(1.0, 0.74, 0.28), hot);
      vec3 rightCol = mix(vec3(0.24, 0.60, 1.0),  vec3(0.72, 0.95, 1.0), hot);
      vec3 base = mix(leftCol, rightCol, s);
      // Center white-hot energy blend
      float boost = mix(1.18, 0.88, s); // slight relativistic beaming brightness asymmetry
      return base * boost + vec3(0.95, 0.96, 1.0) * (hot * hot * 0.55);
    }

    void main() {
      vec2 st = gl_FragCoord.xy / u_res;
      vec2 td = vec2(st.x, 1.0 - st.y);
      float asp = u_res.x / max(u_res.y, 1.0);

      // Gentle cursor lensing (strictly subtle when idle, dramatic on Hold-to-Warp)
      vec2 dM = (td - u_mouse) * vec2(asp, 1.0);
      float rM = length(dM);
      float lensStr = 0.0032 + 0.022 * u_warp;
      vec2 warpM = -normalize(dM + 1e-5) * (lensStr / (rM * rM + 0.028)) * smoothstep(0.54, 0.0, rM) * (0.25 + rM * 1.1);

      // Shockwave ripple on click / release
      vec2 shockD = vec2(0.0);
      float shockGlow = 0.0;
      if (u_shockAmp > 0.002) {
        float band = abs(rM - u_shockR);
        float w = exp(-band * band * 520.0);
        shockD = normalize(dM + 1e-5) * w * 0.015 * u_shockAmp;
        shockGlow = w * u_shockAmp;
      }

      // Normalize coordinates relative to fixed black-hole center & user SIZE slider
      // (ZERO time oscillation on radius — size stays 100.00% rock solid!)
      vec2 p = ((td - u_center) * vec2(asp, 1.0) + warpM + shockD) / max(0.35, u_size);

      // Subtle cinematic tilt (-9 degrees, classic Gargantua horizon plane)
      float ta = -0.155;
      float tcs = cos(ta), tsn = sin(ta);
      vec2 q = vec2(p.x * tcs - p.y * tsn, p.x * tsn + p.y * tcs);

      float r = length(p);
      float ang = atan(q.y, q.x);

      // Fixed Event Horizon shadow radius (r_eh = 0.106)
      float rEh = 0.106;

      // Gravitational lensing of background stars around the shadow (skip inside shadow!)
      float starMask = smoothstep(rEh * 0.96, rEh * 1.45, r);
      vec3 col = vec3(0.008, 0.008, 0.020);
      if (starMask > 0.004) {
        float starDeflect = (rEh * rEh * 1.55) / max(r * r, 0.006);
        vec2 starP = p * (1.0 - min(0.85, starDeflect * 0.42)) + vec2(0.5);
        float bgStars = starGrid(starP * 14.5) * 0.8 + starGrid(starP * 27.0 + 3.1) * 0.48;
        col += vec3(0.86, 0.90, 1.0) * bgStars * starMask;
      }

      // ------------------------------------------------------------------
      // 1. LENSED BACKSIDE ACCRETION ARCHES (Skip fbm outside visible band!)
      // ------------------------------------------------------------------
      float archInner = rEh * 1.04;
      float archOuter = 0.255;
      float archR = length(vec2(q.x * 0.86, q.y * 1.08));
      float archBand = smoothstep(archInner * 0.92, archInner * 1.12, archR)
                     * smoothstep(archOuter, archInner * 1.38, archR);
      vec3 archCol = vec3(0.0);
      if (archBand > 0.004) {
        float archFlow = fbm(vec2(archR * 34.0, ang * 2.2 + u_phase * 0.75 + archR * 12.0));
        float archFine = fbm(vec2(archR * 68.0 - 1.2, ang * 4.0 + u_phase * 1.25));
        float archDens = archBand * (0.35 + 0.65 * archFlow) * (0.55 + 0.45 * archFine);
        float archHot = smoothstep(archOuter, archInner * 1.04, archR);
        archCol = dopplerRamp(q.x, archHot * 0.82) * archDens * (0.85 + 0.35 * u_spin + 0.42 * u_warp);
      }

      // ------------------------------------------------------------------
      // 2. RAZOR-CRISP EINSTEIN / PHOTON RING (Exact r = 0.112 fixed!)
      // ------------------------------------------------------------------
      float phDist = abs(r - (rEh * 1.07));
      float photonThin = exp(-phDist * phDist * 6800.0);
      float photonSoft = exp(-phDist * phDist * 420.0);
      vec3 photonCol = dopplerRamp(q.x, 1.0) * (photonThin * 1.35 + photonSoft * (0.38 + 0.22 * u_spin));

      // Outer secondary diffused halo (static radius!)
      float haloR = 0.162;
      float outerHalo = exp(-pow((r - haloR) * 18.0, 2.0));
      vec3 haloCol = dopplerRamp(q.x, 0.35) * outerHalo * (0.20 + 0.18 * u_spin + 0.25 * u_warp);

      // ------------------------------------------------------------------
      // 3. EQUATORIAL ACCRETION DISK (Skip fbm outside visible band!)
      // ------------------------------------------------------------------
      vec2 diskP = vec2(q.x, q.y * 5.2);
      float dR = length(diskP);
      float diskMask = smoothstep(rEh * 1.02, rEh * 1.35, dR)
                     * smoothstep(0.42, rEh * 1.75, dR);
      float isFront = smoothstep(-0.008, 0.014, q.y);
      vec3 diskCol = vec3(0.0);
      if (diskMask > 0.004) {
        float dAng = atan(diskP.y, diskP.x);
        float swirl = dAng - u_phase * (1.15 / (dR + 0.22)) + dR * 18.0;
        float dFlow = fbm(vec2(dR * 28.0, swirl * 0.95));
        float dStrands = fbm(vec2(dR * 64.0, swirl * 2.0));
        float dHot = smoothstep(0.38, rEh * 1.05, dR);
        float diskDens = diskMask * (0.28 + 0.72 * dFlow) * (0.45 + 0.65 * dStrands);
        diskCol = dopplerRamp(q.x, dHot) * diskDens * (1.18 + 0.35 * u_spin + 0.48 * u_warp);
      }

      // Subtle constant horizontal anamorphic Gargantua flare
      float streak = exp(-q.y * q.y * 1950.0) * exp(-abs(q.x) * 3.1);
      vec3 anamorphic = dopplerRamp(q.x, 0.65) * streak * (0.16 + 0.24 * u_warp);

      // Combine behind-shadow layers first
      col += archCol + haloCol;

      // Pitch-black razor-crisp Event Horizon shadow (fixed radius rEh!)
      float shadow = smoothstep(rEh * 1.05, rEh * 0.95, r);
      col *= (1.0 - shadow);

      // Composite front disk + photon ring + anamorphic gleam ON TOP of shadow
      col += diskCol * mix(0.38, 1.0, isFront) * (1.0 - shadow * (1.0 - isFront));
      col += photonCol;
      col += anamorphic;

      // Subtle cursor Einstein ring highlight + shockwave gleam
      float eRing = exp(-pow((rM - (0.068 + 0.042 * u_warp)) * 28.0, 2.0));
      col += dopplerRamp(dM.x, 0.5) * eRing * (0.05 + 0.22 * u_warp);
      col += vec3(0.65, 0.90, 1.0) * shockGlow * 0.22;

      // Filmic shoulder tone-mapping so bright plasma stays silky & rich
      col = col / (1.0 + col * 0.28);

      // Smooth top/bottom fade blending effortlessly into adjacent sections
      float topV = smoothstep(0.0, 0.16, td.y);
      float botV = smoothstep(1.0, 0.86, td.y);
      col *= (0.68 + 0.32 * topV) * (0.72 + 0.28 * botV);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('BH GLSL error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function initWebGL() {
    if (!gl) return;
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;
    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    u = {
      res: gl.getUniformLocation(program, 'u_res'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      center: gl.getUniformLocation(program, 'u_center'),
      phase: gl.getUniformLocation(program, 'u_phase'),
      time: gl.getUniformLocation(program, 'u_time'),
      size: gl.getUniformLocation(program, 'u_size'),
      warp: gl.getUniformLocation(program, 'u_warp'),
      spin: gl.getUniformLocation(program, 'u_spin'),
      shockR: gl.getUniformLocation(program, 'u_shockR'),
      shockAmp: gl.getUniformLocation(program, 'u_shockAmp')
    };
    section.classList.add('has-webgl');
  }

  /* ------------------------------------------------------------------------
     3. Curved Spacetime Gravity-Well Grid + Orbiting Relativistic Debris
     ------------------------------------------------------------------------ */
  let particles = [];
  function seedParticles() {
    particles = Array.from({ length: 115 }, () => ({
      ang: Math.random() * Math.PI * 2,
      rad: 0.14 + Math.random() * 0.68,
      speed: 0.002 + Math.random() * 0.0042,
      size: 0.7 + Math.random() * 1.55
    }));
  }

  function updateCalloutGuides(size) {
    const cx = bhCenter.x;
    const cy = bhCenter.y;
    const ehR = vh * 0.106 * size;
    const phR = vh * 0.162 * size;
    const iscoR = vh * 0.258 * size;

    if (gEh) { gEh.setAttribute('cx', cx); gEh.setAttribute('cy', cy); gEh.setAttribute('r', ehR.toFixed(1)); }
    if (gPh) { gPh.setAttribute('cx', cx); gPh.setAttribute('cy', cy); gPh.setAttribute('r', phR.toFixed(1)); }
    if (gIs) { gIs.setAttribute('cx', cx); gIs.setAttribute('cy', cy); gIs.setAttribute('r', iscoR.toFixed(1)); }

    const ex1 = cx - ehR * 0.72;
    const ey1 = cy + ehR * 0.68;
    const ex2 = cx - iscoR - 72;
    const ey2 = cy + ehR * 1.05;
    if (lEh) { lEh.setAttribute('x1', ex1); lEh.setAttribute('y1', ey1); lEh.setAttribute('x2', ex2); lEh.setAttribute('y2', ey2); }
    if (lblEh) { lblEh.setAttribute('x', ex2 - 6); lblEh.setAttribute('y', ey2 + 3); lblEh.setAttribute('text-anchor', 'end'); }

    const px1 = cx + phR * 0.78;
    const py1 = cy - phR * 0.62;
    const px2 = cx + iscoR + 72;
    const py2 = cy - phR * 0.78;
    if (lPh) { lPh.setAttribute('x1', px1); lPh.setAttribute('y1', py1); lPh.setAttribute('x2', px2); lPh.setAttribute('y2', py2); }
    if (lblPh) { lblPh.setAttribute('x', px2 + 8); lblPh.setAttribute('y', py2 + 3); lblPh.setAttribute('text-anchor', 'start'); }
  }

  function drawFX(size, warp, spin) {
    if (!fxCtx) return;
    const cw = fxCanvas.width;
    const ch = fxCanvas.height;
    const dpr = cw / Math.max(1, vw);
    fxCtx.clearRect(0, 0, cw, ch);

    const cx = bhCenter.x;
    const cy = bhCenter.y;

    // Curved Spacetime Gravity-Well Grid (deepens smoothly with user SIZE slider!)
    const wellDepth = (62 * size + warp * 58) * dpr;
    const wellSigma = (175 * size) * dpr;
    const gridLeft = vw * 0.06;
    const gridRight = vw * 0.94;
    const gridTop = cy + vh * 0.1 * size;
    const gridBot = vh * 0.94;
    const cols = 18;
    const rows = 9;

    const projectGrid = (nx, ny) => {
      const gx = (gridLeft + nx * (gridRight - gridLeft)) * dpr;
      const gy0 = (gridTop + ny * (gridBot - gridTop)) * dpr;
      const dx = gx - cx * dpr;
      const dy = (gy0 - (cy + vh * 0.16) * dpr) * 1.6;
      const dist2 = dx * dx + dy * dy;
      const dip = wellDepth * Math.exp(-dist2 / (2 * wellSigma * wellSigma));
      return { x: gx - (dx * dip) / (wellDepth * 7.5 + 1), y: gy0 + dip * (0.45 + ny * 0.65) };
    };

    fxCtx.lineWidth = 0.75 * dpr;
    for (let r = 0; r <= rows; r++) {
      const ny = r / rows;
      fxCtx.strokeStyle = `rgba(182, 204, 240, ${(0.045 + ny * 0.065).toFixed(3)})`;
      fxCtx.beginPath();
      for (let c = 0; c <= cols * 2; c++) {
        const pt = projectGrid(c / (cols * 2), ny);
        if (c === 0) fxCtx.moveTo(pt.x, pt.y);
        else fxCtx.lineTo(pt.x, pt.y);
      }
      fxCtx.stroke();
    }
    for (let c = 0; c <= cols; c++) {
      const nx = c / cols;
      const sideMix = nx < 0.5 ? '255, 178, 92' : '111, 214, 255';
      const midBoost = 1 - Math.abs(nx - 0.5) * 1.4;
      fxCtx.strokeStyle = `rgba(${sideMix}, ${(0.03 + Math.max(0, midBoost) * 0.095).toFixed(3)})`;
      fxCtx.beginPath();
      for (let r = 0; r <= rows * 2; r++) {
        const pt = projectGrid(nx, r / (rows * 2));
        if (r === 0) fxCtx.moveTo(pt.x, pt.y);
        else fxCtx.lineTo(pt.x, pt.y);
      }
      fxCtx.stroke();
    }

    // Orbiting Relativistic Accretion Sparks (tilted -9 deg matching disk!)
    const maxR = Math.hypot(vw, vh) * 0.44 * size;
    const ta = -0.155;
    const tcs = Math.cos(ta), tsn = Math.sin(ta);
    for (const p of particles) {
      const pull = 0.00018 + spin * 0.00032 + warp * 0.007;
      p.ang += p.speed * (0.6 + spin * 1.9 + warp * 3.8);
      p.rad -= pull;
      if (p.rad < 0.17) {
        p.rad = 0.62 + Math.random() * 0.22;
        p.ang = Math.random() * Math.PI * 2;
      }

      const lx = Math.cos(p.ang) * p.rad * maxR;
      const ly = Math.sin(p.ang) * p.rad * maxR * 0.2;
      const rx = cx + lx * tcs - ly * tsn;
      const ry = cy + lx * tsn + ly * tcs;
      const fade = Math.min(1, Math.sin(Math.min(1, (p.rad - 0.17) / 0.62) * Math.PI));
      const rgb = rx < cx ? '255, 178, 92' : '116, 208, 255';

      if (warp > 0.08) {
        const stretch = 14 + warp * 58 * p.rad;
        const tx = rx - Math.cos(p.ang + 0.55) * stretch;
        const ty = ry - Math.sin(p.ang + 0.55) * stretch * 0.3;
        fxCtx.strokeStyle = `rgba(${rgb}, ${(fade * (0.38 + warp * 0.55)).toFixed(3)})`;
        fxCtx.lineWidth = p.size * 0.85 * dpr;
        fxCtx.beginPath();
        fxCtx.moveTo(tx * dpr, ty * dpr);
        fxCtx.lineTo(rx * dpr, ry * dpr);
        fxCtx.stroke();
      } else {
        fxCtx.fillStyle = `rgba(${rgb}, ${(fade * 0.62).toFixed(3)})`;
        fxCtx.beginPath();
        fxCtx.arc(rx * dpr, ry * dpr, p.size * dpr, 0, Math.PI * 2);
        fxCtx.fill();
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. Controls: Adjustable SIZE bar, SPIN a* bar, Hold-to-Warp
     ------------------------------------------------------------------------ */
  let mxN = 0.5, myN = 0.56;
  let smxN = 0.5, smyN = 0.56;
  let isHover = false;
  let isHolding = false;
  let warp = 0;
  let targetSize = 1.0;
  let curSize = 1.0;
  let spin = 0.62;
  let spinPhase = 0;
  let shockR = 0;
  let shockAmp = 0;
  let isVisible = false;
  let rafId = 0;
  let lastGuideSize = -1;
  let lastRatioTxt = '', lastClockTxt = '', lastRingTxt = '', lastMassTxt = '';
  let earthHours = 0;
  let lastMs = performance.now();
  let lastHudTick = 0;

  function startLoop() {
    if (rafId) return;
    lastMs = performance.now();
    rafId = requestAnimationFrame(tick);
  }
  function stopLoop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function resize() {
    vw = Math.max(1, section.clientWidth);
    vh = Math.max(1, section.clientHeight);
    bhCenter = { x: vw * 0.5, y: vh * 0.56 };
    const glDpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const fxDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    glCanvas.width = Math.max(1, Math.round(vw * glDpr));
    glCanvas.height = Math.max(1, Math.round(vh * glDpr));
    fxCanvas.width = Math.max(1, Math.round(vw * fxDpr));
    fxCanvas.height = Math.max(1, Math.round(vh * fxDpr));
    if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    cacheLetterCenters();
    lastGuideSize = -1;
    updateCalloutGuides(curSize);
  }

  function fireShock() {
    shockR = 0.01;
    shockAmp = 1.0;
  }

  section.addEventListener('pointerenter', () => { isHover = true; });
  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    mxN = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    myN = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
    isHover = true;
  }, { passive: true });
  section.addEventListener('pointerleave', () => {
    isHover = false;
    endHold();
  });

  section.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input, label, .bh-spin-ctrl')) return;
    isHolding = true;
    section.classList.add('is-warping');
    if (pillText) pillText.textContent = 'CROSSING EVENT HORIZON';
    fireShock();
  });

  function endHold() {
    if (!isHolding) return;
    isHolding = false;
    section.classList.remove('is-warping');
    if (pillText) pillText.textContent = 'HOLD ANYWHERE TO CROSS HORIZON';
    fireShock();
  }
  window.addEventListener('pointerup', endHold);
  window.addEventListener('pointercancel', endHold);

  if (sizeSlider) {
    sizeSlider.addEventListener('input', () => {
      targetSize = Math.max(0.65, Math.min(1.45, Number(sizeSlider.value) / 100));
      if (sizeVal) sizeVal.textContent = `${targetSize.toFixed(2)}×`;
    });
  }

  if (spinSlider) {
    spinSlider.addEventListener('input', () => {
      spin = Math.max(0, Math.min(0.99, Number(spinSlider.value) / 100));
      if (spinVal) spinVal.textContent = spin.toFixed(2);
    });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries.some((en) => en.isIntersecting);
      if (isVisible) { cacheLetterCenters(); startLoop(); }
      else { stopLoop(); endHold(); }
    }, { rootMargin: '220px 0px' }).observe(section);
  } else {
    isVisible = true;
    startLoop();
  }

  /* ------------------------------------------------------------------------
     5. Main 60-120fps Loop (Zero loop jumps, zero idle SVG/DOM thrash!)
     ------------------------------------------------------------------------ */
  function tick(ms) {
    rafId = 0;
    if (!isVisible) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
    lastMs = ms;
    const damp = (rate) => 1 - Math.exp(-rate * dt);

    const t = ms * 0.001;
    const tx = isHover ? mxN : 0.5;
    const ty = isHover ? myN : 0.56;
    const kM = damp(6.4);
    smxN += (tx - smxN) * kM;
    smyN += (ty - smyN) * kM;

    // Continuous smooth plasma phase (scales velocity cleanly with SPIN & HOLD!)
    spinPhase += dt * (0.28 + spin * 1.65 + warp * 2.4);

    // Rock-solid scale strictly matching user's SIZE slider!
    curSize += (targetSize - curSize) * damp(9.2);
    if (Math.abs(curSize - lastGuideSize) > 0.0004) {
      lastGuideSize = curSize;
      updateCalloutGuides(curSize);
    }

    warp += ((isHolding ? 1 : 0) - warp) * damp(isHolding ? 5.0 : 4.0);
    if (shockAmp > 0.002) {
      shockR += (1.2 + warp * 0.9) * dt;
      shockAmp *= Math.exp(-3.4 * dt);
    }

    // Top magnetic headline letters (spring pull + spaghettification, dirty-checked!)
    const curX = mxN * vw;
    const curY = myN * vh;
    const stiff = 120;
    const dampL = 0.78;
    const kLetter = damp(9.0);

    letterNodes.forEach((ln) => {
      let targetX = 0;
      let targetY = 0;
      let targetSY = 1;
      let targetRot = 0;

      if (isHover && !prefersReduced) {
        const dx = curX - ln.baseX;
        const dy = curY - ln.baseY;
        const dist = Math.hypot(dx, dy);
        const capR = 270;
        if (dist < capR) {
          const near = 1 - dist / capR;
          const pull = near * near * 0.42;
          targetX += Math.max(-44, Math.min(44, dx * pull));
          targetY += Math.max(-34, Math.min(34, dy * pull));
          targetRot += (dx / capR) * 8 * near;
          targetSY += near * 0.16;
          ln.el.classList.toggle('is-mag', near > 0.25);
        } else {
          ln.el.classList.remove('is-mag');
        }
      } else {
        ln.el.classList.remove('is-mag');
      }

      if (warp > 0.01 && !prefersReduced) {
        const gx = bhCenter.x - ln.baseX;
        const gy = bhCenter.y - ln.baseY;
        const centerBias = 1 - Math.abs(ln.frac - 0.5) * 1.1;
        targetX += gx * warp * 0.22 * (0.4 + centerBias * 0.6);
        targetY += gy * warp * 0.18 * (0.35 + centerBias * 0.65);
        targetSY += warp * (0.42 + centerBias * 0.45);
        targetRot += (ln.frac - 0.5) * -14 * warp;
      }

      ln.vx = (ln.vx + (targetX - ln.x) * stiff * dt) * Math.pow(dampL, dt * 60);
      ln.vy = (ln.vy + (targetY - ln.y) * stiff * dt) * Math.pow(dampL, dt * 60);
      ln.x += ln.vx * dt;
      ln.y += ln.vy * dt;
      ln.scaleY += (targetSY - ln.scaleY) * kLetter;
      ln.rot += (targetRot - ln.rot) * kLetter;

      const sTf = `translate3d(${ln.x.toFixed(1)}px, ${ln.y.toFixed(1)}px, 0) rotate(${ln.rot.toFixed(2)}deg) scaleY(${ln.scaleY.toFixed(3)})`;
      if (sTf !== ln.lastTf) {
        ln.lastTf = sTf;
        ln.el.style.transform = sTf;
      }
    });

    if (gl && program) {
      gl.useProgram(program);
      gl.uniform2f(u.res, glCanvas.width, glCanvas.height);
      gl.uniform2f(u.mouse, smxN, smyN);
      gl.uniform2f(u.center, bhCenter.x / vw, bhCenter.y / vh);
      gl.uniform1f(u.phase, spinPhase);
      gl.uniform1f(u.time, t);
      gl.uniform1f(u.size, curSize);
      gl.uniform1f(u.warp, warp);
      gl.uniform1f(u.spin, spin);
      gl.uniform1f(u.shockR, shockR);
      gl.uniform1f(u.shockAmp, shockAmp);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    if (!prefersReduced) drawFX(curSize, warp, spin);

    const ratio = 1 + warp * 61319 + spin * 12;
    earthHours += dt * ratio * 0.002;
    if (ms - lastHudTick > 85) {
      lastHudTick = ms;
      if (timeRatioEl) {
        const sR = warp > 0.15
          ? `1 : ${Math.round(ratio).toLocaleString()}`
          : `1 : ${(1 + spin * 1.4).toFixed(2)}`;
        if (sR !== lastRatioTxt) { lastRatioTxt = sR; timeRatioEl.textContent = sR; }
      }
      if (earthClockEl) {
        const yrs = earthHours / 8760;
        const sC = yrs >= 0.01 ? `+${yrs.toFixed(2)} YR` : `+${(earthHours * 60).toFixed(1)} M`;
        if (sC !== lastClockTxt) { lastClockTxt = sC; earthClockEl.textContent = sC; }
      }
      if (ringEl) {
        const sPh = `${(1.5 - spin * 0.42).toFixed(2)} rₛ`;
        if (sPh !== lastRingTxt) { lastRingTxt = sPh; ringEl.textContent = sPh; }
      }
      if (massEl) {
        const sM = `${(4.3 * curSize * curSize + warp * 0.9).toFixed(1)}M M☉`;
        if (sM !== lastMassTxt) { lastMassTxt = sM; massEl.textContent = sM; }
      }
    }
  }

  resize();
  seedParticles();
  initWebGL();
  window.addEventListener('resize', () => { resize(); seedParticles(); });

  window.__p2BH = {
    setSize: (s) => { targetSize = Math.max(0.65, Math.min(1.45, s)); if (sizeSlider) sizeSlider.value = Math.round(targetSize * 100); if (sizeVal) sizeVal.textContent = `${targetSize.toFixed(2)}×`; },
    setHold: (v) => { isHolding = !!v; section.classList.toggle('is-warping', isHolding); if (isHolding) fireShock(); }
  };
})();
