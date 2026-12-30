/* ==========================================================================
   PROJECT P2 — EVENT HORIZON (HERO v3 — VOLUMETRIC COSMOS & CONSTELLATION)
   Saves the strong Magnetic Einstein-Ring Time-Dilation warp for the future
   Black Hole chapter! Here the Hero delivers its own distinct top-class craft:
   1. Custom GLSL Shader:
      - Organic rotating nebula turbulence inside the shattered chest vortex
      - Slow living accretion drift on the overhead halo
      - Dynamic cursor-controlled cool silver-violet/cyan volumetric moonlight
        illuminating marble pores, serpent scales, and floating pages
      - Expanding iridescent harmonic ripple waves on click
      - Subtle smooth 3D camera parallax depth drift
   2. Live FX Canvas:
      - Multi-depth star dust forming delicate constellation lines near cursor
      - Luminous rising spirit-motes ascending straight up the hand light beam
      - Gentle spiraling violet accretion embers pulled into the chest cavity
   3. Seamless Luminous Eye (exact cavity UV 0.5288, 0.7199 · zero brown rim!)
      dynamically scaled to coverRect with cursor tracking, dilation & blink
   4. Clean angled SVG leader connector from 01 · CORE dot to the eye rim
   5. 4 Interactive Celestial Hotspots + Glass Telemetry Cards + Ambient Audio
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG_SRC = 'assets/hero-cosmos-master.jpg';
  const IMG_W = 1344;
  const IMG_H = 756;

  // Pixel-verified artwork UVs
  const UV_CHEST = { u: 0.5288, v: 0.7199 };
  const UV_HAND = { u: 0.3519, v: 0.5728 };
  const UV_BOOK = { u: 0.6728, v: 0.3430 };
  const UV_TOP = { u: 0.5223, v: 0.0497 };

  const HOTSPOTS = [
    {
      id: 'singularity',
      idx: '01 / 04',
      u: UV_CHEST.u,
      v: UV_CHEST.v,
      offset: { x: 86, y: 24 }, // cleanly clear of iris, connected by SVG leader line!
      title: 'Singularity Core',
      stat: 'M ≈ 4.3 × 10⁶ M☉ · rₛ 12M KM',
      body: 'Inside the fractured marble chest spins a quiet violet nebula around an unblinking luminous eye. Its vertical slit follows every vector you trace across the observatory.',
      coord: 'UV 0.529 · 0.720'
    },
    {
      id: 'silhouette',
      idx: '02 / 04',
      u: UV_HAND.u,
      v: UV_HAND.v,
      offset: { x: 0, y: 0 },
      title: 'Horizon Witness',
      stat: 'ALT 408 KM · v 7.66 KM/S',
      body: 'Suspended inside a rising beam of cold starlight — the fragile human scale standing between Earth\'s atmosphere and the endless geometry above.',
      coord: 'UV 0.352 · 0.573'
    },
    {
      id: 'codex',
      idx: '03 / 04',
      u: UV_BOOK.u,
      v: UV_BOOK.v,
      offset: { x: 16, y: -10 },
      title: 'Orbital Codex',
      stat: 'EPOCH J2000 · SOL-III',
      body: 'Unbound astronomical plates drifting in zero gravity — centuries of diagrams trying to chart curved spacetime whose true edge stays hidden.',
      coord: 'UV 0.673 · 0.343'
    },
    {
      id: 'accretion',
      idx: '04 / 04',
      u: UV_TOP.u,
      v: UV_TOP.v,
      offset: { x: 96, y: 28 },
      title: 'Accretion Halo',
      stat: 'T ≈ 10⁷ K · DOPPLER SHIFT',
      body: 'Superheated dust spiraling above the crown before vanishing into silence — silver-blue where light races forward, fading to violet obsidian beyond.',
      coord: 'UV 0.522 · 0.050'
    }
  ];

  // DOM References
  const hero = document.getElementById('hero');
  const glCanvas = document.getElementById('glCanvas');
  const fxCanvas = document.getElementById('fxCanvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const eyeAnchor = document.getElementById('eyeAnchor');
  const eyeSocket = document.getElementById('eyeSocket');
  const eyeIris = document.getElementById('eyeIris');
  const eyeAura = document.getElementById('eyeAura');
  const coreLeader = document.getElementById('coreLeader');
  const heroType = document.getElementById('heroType');
  const magCta = document.getElementById('magCta');
  const readRa = document.getElementById('readRa');
  const readFlux = document.getElementById('readFlux');
  const nodesBtn = document.getElementById('nodesBtn');
  const soundBtn = document.getElementById('soundBtn');
  const soundLabel = document.getElementById('soundLabel');
  const fsBtn = document.getElementById('fsBtn');
  const cursor = document.getElementById('cursor');
  const cursorTag = document.getElementById('cursorTag');
  const loreCard = document.getElementById('loreCard');
  const loreIdx = document.getElementById('loreIdx');
  const loreTitle = document.getElementById('loreTitle');
  const loreStat = document.getElementById('loreStat');
  const loreBody = document.getElementById('loreBody');
  const loreCoord = document.getElementById('loreCoord');
  const loreClose = document.getElementById('loreClose');

  if (!hero || !glCanvas || !fxCanvas) return;

  // Viewport & Exact Cover Mapping
  let vw = Math.max(1, hero.clientWidth);
  let vh = Math.max(1, hero.clientHeight);
  let cover = { dx: 0, dy: 0, dw: vw, dh: vh, scale: 1 };
  let chestPx = { x: vw * UV_CHEST.u, y: vh * UV_CHEST.v };
  let handPx = { x: vw * UV_HAND.u, y: vh * UV_HAND.v };
  let topPx = { x: vw * UV_TOP.u, y: vh * UV_TOP.v };

  function uvToPx(u, v) {
    return { x: cover.dx + u * cover.dw, y: cover.dy + v * cover.dh };
  }

  function resize() {
    vw = Math.max(1, hero.clientWidth);
    vh = Math.max(1, hero.clientHeight);
    const scale = Math.max(vw / IMG_W, vh / IMG_H);
    const dw = IMG_W * scale;
    const dh = IMG_H * scale;
    cover = { dx: (vw - dw) * 0.5, dy: (vh - dh) * 0.5, dw, dh, scale };

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    glCanvas.width = Math.max(1, Math.round(vw * dpr));
    glCanvas.height = Math.max(1, Math.round(vh * dpr));
    fxCanvas.width = Math.max(1, Math.round(vw * dpr));
    fxCanvas.height = Math.max(1, Math.round(vh * dpr));
    if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);

    chestPx = uvToPx(UV_CHEST.u, UV_CHEST.v);
    handPx = uvToPx(UV_HAND.u, UV_HAND.v);
    topPx = uvToPx(UV_TOP.u, UV_TOP.v);

    // Scale eye proportionally to the ACTUAL circular hole (32x35px at 1344x756)!
    if (eyeAnchor) {
      eyeAnchor.style.left = `${chestPx.x.toFixed(1)}px`;
      eyeAnchor.style.top = `${chestPx.y.toFixed(1)}px`;
    }
    if (eyeSocket) {
      const sw = Math.round(31 * scale);
      const sh = Math.round(34 * scale);
      eyeSocket.style.width = `${sw}px`;
      eyeSocket.style.height = `${sh}px`;
    }
    if (eyeIris) {
      const iw = Math.round(18.5 * scale);
      const ih = Math.round(21.5 * scale);
      eyeIris.style.width = `${iw}px`;
      eyeIris.style.height = `${ih}px`;
    }

    // Position hotspots + crisp leader line from eye rim to 01 · CORE dot
    HOTSPOTS.forEach((h) => {
      const btn = hero.querySelector(`.hs[data-id="${h.id}"]`);
      if (!btn) return;
      const p = uvToPx(h.u, h.v);
      const hx = p.x + h.offset.x;
      const hy = p.y + h.offset.y;
      btn.style.left = `${hx.toFixed(1)}px`;
      btn.style.top = `${hy.toFixed(1)}px`;

      if (h.id === 'singularity' && coreLeader) {
        const rimR = 20 * scale;
        const ang = Math.atan2(hy - p.y, hx - p.x);
        const sx = p.x + Math.cos(ang) * rimR;
        const sy = p.y + Math.sin(ang) * rimR;
        const elbowX = hx - 42;
        const elbowY = hy;
        coreLeader.setAttribute('points', `${sx.toFixed(1)},${sy.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${(hx - 24).toFixed(1)},${hy.toFixed(1)}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     1. GLSL Volumetric Moonlight, Living Nebula Swirl & Click Ripple Shader
     ------------------------------------------------------------------------ */
  const gl = glCanvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  let program = null;
  let u = {};
  let textureReady = false;

  const VERT_SRC = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  const FRAG_SRC = `
    precision highp float;
    uniform sampler2D u_tex;
    uniform vec2 u_res;
    uniform vec2 u_imgSize;
    uniform vec2 u_mouse;    // smooth cursor top-down [0..1]
    uniform vec2 u_chest;    // chest cavity top-down [0..1]
    uniform vec2 u_hand;     // hand flare top-down [0..1]
    uniform vec2 u_top;      // top vortex top-down [0..1]
    uniform float u_time;
    uniform vec2 u_ripplePos;
    uniform float u_rippleR;
    uniform float u_rippleAmp;

    vec2 toCoverUv(vec2 topDownSt) {
      float cAsp = u_res.x / max(u_res.y, 1.0);
      float iAsp = u_imgSize.x / max(u_imgSize.y, 1.0);
      vec2 sc = cAsp > iAsp ? vec2(1.0, iAsp / cAsp) : vec2(cAsp / iAsp, 1.0);
      return (topDownSt - 0.5) * sc + 0.5;
    }

    void main() {
      vec2 st = gl_FragCoord.xy / u_res;
      vec2 td = vec2(st.x, 1.0 - st.y);
      float asp = u_res.x / max(u_res.y, 1.0);

      // Subtle smooth 3D camera parallax breathing
      vec2 par = (u_mouse - 0.5) * 0.012;
      vec2 baseTd = td + par;

      // 1. Living swirling nebula rotation strictly inside the chest vortex!
      vec2 dC = (baseTd - u_chest) * vec2(asp, 1.0);
      float rC = length(dC);
      float swirlMask = smoothstep(0.22, 0.04, rC) * smoothstep(0.016, 0.048, rC);
      float swirlAng = swirlMask * (0.065 * sin(u_time * 0.85 - rC * 24.0) + 0.03 * cos(u_time * 0.5));
      float cs = cos(swirlAng), sn = sin(swirlAng);
      vec2 chestShift = (vec2(dC.x * cs - dC.y * sn, dC.x * sn + dC.y * cs) - dC) / vec2(asp, 1.0);

      // 2. Subtle organic drift inside the overhead accretion halo
      vec2 dT = (baseTd - u_top) * vec2(asp, 1.0);
      float rT = length(vec2(dT.x * 0.65, dT.y * 1.45));
      float topMask = smoothstep(0.20, 0.03, rT) * smoothstep(0.015, 0.05, rT);
      vec2 topShift = vec2(sin(u_time * 0.65 + baseTd.y * 22.0) * 0.0028, 0.0) * topMask;

      // 3. Soft expanding harmonic ripple wave on click
      vec2 ripShift = vec2(0.0);
      float ripGlow = 0.0;
      if (u_rippleAmp > 0.002) {
        vec2 dR = (baseTd - u_ripplePos) * vec2(asp, 1.0);
        float rR = length(dR);
        float band = abs(rR - u_rippleR);
        float wave = exp(-band * band * 760.0);
        ripShift = normalize(dR + 1e-5) * wave * 0.009 * u_rippleAmp / vec2(asp, 1.0);
        ripGlow = wave * u_rippleAmp;
      }

      vec2 finalUv = toCoverUv(clamp(baseTd + chestShift + topShift + ripShift, 0.001, 0.999));

      // Ultra-subtle micro RGB edge gleam only on ripple wave
      float ca = ripGlow * 0.0038;
      float r = texture2D(u_tex, clamp(finalUv + vec2(ca, 0.0), 0.001, 0.999)).r;
      float g = texture2D(u_tex, finalUv).g;
      float b = texture2D(u_tex, clamp(finalUv - vec2(ca, 0.0), 0.001, 0.999)).b;
      vec3 col = vec3(r, g, b);

      // 4. Cursor-controlled Volumetric Moonlight (reveals cool silver-violet/cyan relief!)
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec2 dM = (td - u_mouse) * vec2(asp, 1.0);
      float rM = length(dM);
      float light = exp(-rM * rM * 6.8);
      vec3 moonTint = mix(vec3(0.56, 0.48, 1.0), vec3(0.52, 0.86, 0.96), smoothstep(0.0, 0.35, rM));
      col += col * moonTint * light * (0.28 + luma * 0.48);

      // 5. Breathing hand-beam vertical luminescence around floating silhouette
      vec2 dH = (baseTd - u_hand) * vec2(asp, 1.0);
      float beam = exp(-dH.x * dH.x * 460.0) * smoothstep(0.04, -0.02, dH.y) * smoothstep(-0.34, -0.04, dH.y);
      float breath = 0.5 + 0.5 * sin(u_time * 1.45);
      col += vec3(0.68, 0.60, 1.0) * beam * (0.045 + breath * 0.065);

      // 6. Soft violet shimmer breath along chest accretion rim (ZERO brown!)
      float rimGlow = exp(-pow((rC - 0.042) * 32.0, 2.0)) * (0.5 + 0.5 * sin(u_time * 1.8));
      col += vec3(0.62, 0.50, 1.0) * rimGlow * 0.08;

      // 7. Harmonic click ripple iridescence
      col += mix(vec3(0.55, 0.45, 1.0), vec3(0.54, 0.88, 0.98), 0.5) * ripGlow * 0.16;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('GLSL error:', gl.getShaderInfoLog(sh));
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
      tex: gl.getUniformLocation(program, 'u_tex'),
      res: gl.getUniformLocation(program, 'u_res'),
      imgSize: gl.getUniformLocation(program, 'u_imgSize'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      chest: gl.getUniformLocation(program, 'u_chest'),
      hand: gl.getUniformLocation(program, 'u_hand'),
      top: gl.getUniformLocation(program, 'u_top'),
      time: gl.getUniformLocation(program, 'u_time'),
      ripplePos: gl.getUniformLocation(program, 'u_ripplePos'),
      rippleR: gl.getUniformLocation(program, 'u_rippleR'),
      rippleAmp: gl.getUniformLocation(program, 'u_rippleAmp')
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      textureReady = true;
      hero.classList.add('has-webgl');
      finishBoot();
    };
    img.onerror = () => finishBoot();
    img.src = IMG_SRC;
  }

  /* ------------------------------------------------------------------------
     2. Constellation Starfield + Rising Hand Spirit Motes + Vortex Embers
        + Interactive Stardust Comet Trail beneath Cursor
     ------------------------------------------------------------------------ */
  let dust = [];
  let beamMotes = [];
  let spiralMotes = [];
  const trailStars = [];
  let lastSpawnX = null;
  let lastSpawnY = null;

  function spawnCursorStars(x, y, vx = 0, vy = 0, burst = false) {
    if (prefersReduced) return;
    const count = burst ? 12 : 1;
    for (let i = 0; i < count; i++) {
      const k = Math.random();
      const rgb = k < 0.48 ? '244, 240, 255' : k < 0.78 ? '194, 178, 255' : k < 0.94 ? '134, 216, 240' : '255, 228, 146';
      const ang = burst ? (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45 : Math.random() * Math.PI * 2;
      const spd = burst ? (0.9 + Math.random() * 1.8) : (0.12 + Math.random() * 0.34);
      trailStars.push({
        x: x + (burst ? 0 : (Math.random() - 0.5) * 10),
        y: y + (burst ? 6 : 12 + Math.random() * 8), // gently trails BELOW the cursor tip
        vx: (burst ? Math.cos(ang) * spd : vx * 0.08 + Math.cos(ang) * spd),
        vy: (burst ? Math.sin(ang) * spd : vy * 0.08 + 0.35 + Math.random() * 0.48),
        size: burst ? (2.2 + Math.random() * 2.4) : (1.1 + Math.random() * 2.2),
        life: 1.0,
        decay: burst ? (0.014 + Math.random() * 0.01) : (0.012 + Math.random() * 0.014),
        diamond: burst ? (Math.random() < 0.65) : (Math.random() < 0.36),
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        phase: Math.random() * Math.PI * 2,
        rgb
      });
    }
    if (trailStars.length > 130) trailStars.splice(0, trailStars.length - 130);
  }

  function seedParticles() {
    dust = Array.from({ length: 78 }, () => ({
      x: Math.random() * vw,
      y: Math.random() * vh,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.18,
      r: 0.7 + Math.random() * 1.45,
      a: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      cyan: Math.random() < 0.35
    }));

    beamMotes = Array.from({ length: 28 }, () => ({
      ox: (Math.random() - 0.5) * 44,
      oy: Math.random() * 240,
      vy: 0.35 + Math.random() * 0.72,
      r: 0.8 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2
    }));

    spiralMotes = Array.from({ length: 34 }, () => ({
      ang: Math.random() * Math.PI * 2,
      dist: 24 + Math.random() * 115,
      speed: 0.008 + Math.random() * 0.016,
      r: 0.7 + Math.random() * 1.35,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function drawFX(ms, mxPx, myPx) {
    if (!fxCtx) return;
    const cw = fxCanvas.width;
    const ch = fxCanvas.height;
    const dpr = cw / Math.max(1, vw);
    const t = ms * 0.001;
    fxCtx.clearRect(0, 0, cw, ch);

    // A. Ambient zero-G star dust + delicate constellation lines near cursor!
    const activePts = [];
    for (const p of dust) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = vw + 10;
      if (p.x > vw + 10) p.x = -10;
      if (p.y < -10) p.y = vh + 10;
      if (p.y > vh + 10) p.y = -10;

      const dCur = Math.hypot(p.x - mxPx, p.y - myPx);
      const near = Math.max(0, 1 - dCur / 215);
      const tw = 0.62 + 0.38 * Math.sin(t * 1.9 + p.phase);
      const alpha = Math.min(0.95, p.a * tw + near * 0.45);
      fxCtx.fillStyle = p.cyan
        ? `rgba(134, 216, 240, ${alpha.toFixed(3)})`
        : `rgba(218, 210, 255, ${alpha.toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(p.x * dpr, p.y * dpr, (p.r + near * 0.9) * dpr, 0, Math.PI * 2);
      fxCtx.fill();

      if (near > 0.08) activePts.push({ x: p.x, y: p.y, near });
    }

    // Fine glowing star-chart threads connecting lit motes around cursor
    fxCtx.lineWidth = 0.75 * dpr;
    for (let i = 0; i < activePts.length; i++) {
      const a = activePts[i];
      for (let j = i + 1; j < activePts.length; j++) {
        const b = activePts[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 118) {
          const lineA = (1 - d / 118) * Math.min(a.near, b.near) * 0.42;
          fxCtx.strokeStyle = `rgba(214, 204, 255, ${lineA.toFixed(3)})`;
          fxCtx.beginPath();
          fxCtx.moveTo(a.x * dpr, a.y * dpr);
          fxCtx.lineTo(b.x * dpr, b.y * dpr);
          fxCtx.stroke();
        }
      }
    }

    // B. Rising spirit-light motes ascending up the outstretched hand beam
    for (const m of beamMotes) {
      m.oy += m.vy;
      if (m.oy > 250) { m.oy = 0; m.ox = (Math.random() - 0.5) * 38; }
      const x = handPx.x + m.ox + Math.sin(t * 2.1 + m.phase) * 7;
      const y = handPx.y - m.oy + 22;
      const fade = Math.sin((m.oy / 250) * Math.PI);
      fxCtx.fillStyle = `rgba(232, 224, 255, ${(fade * 0.72).toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(x * dpr, y * dpr, m.r * dpr, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // C. Delicate orbiting violet-silver embers spiraling gently around chest cavity
    for (const s of spiralMotes) {
      s.ang -= s.speed;
      s.dist -= 0.14;
      if (s.dist < 18) s.dist = 95 + Math.random() * 55;
      const x = chestPx.x + Math.cos(s.ang) * s.dist;
      const y = chestPx.y + Math.sin(s.ang) * s.dist * 0.88;
      const fade = Math.sin(((s.dist - 18) / 132) * Math.PI);
      const col = (s.phase > 3.1) ? '194, 174, 255' : '134, 216, 240';
      fxCtx.fillStyle = `rgba(${col}, ${(Math.max(0, fade) * 0.62).toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(x * dpr, y * dpr, s.r * dpr, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // D. Delicate 4-point star & stardust trail falling gently beneath the cursor
    for (let i = trailStars.length - 1; i >= 0; i--) {
      const st = trailStars[i];
      st.life -= st.decay;
      if (st.life <= 0) {
        trailStars.splice(i, 1);
        continue;
      }
      st.x += st.vx;
      st.y += st.vy;
      st.vx *= 0.98;
      st.vy *= 0.985;
      st.rot += st.rotSpeed;

      const tw = 0.62 + 0.38 * Math.sin(t * 9.5 + st.phase);
      const alpha = Math.max(0, st.life * st.life * tw);
      const sx = st.x * dpr;
      const sy = st.y * dpr;
      const rad = st.size * (0.45 + 0.55 * st.life) * dpr;

      if (st.diamond) {
        fxCtx.save();
        fxCtx.translate(sx, sy);
        fxCtx.rotate(st.rot);
        const outer = rad * 2.25;
        const inner = rad * 0.42;
        fxCtx.fillStyle = `rgba(${st.rgb}, ${alpha.toFixed(3)})`;
        fxCtx.beginPath();
        fxCtx.moveTo(0, -outer);
        fxCtx.lineTo(inner, -inner);
        fxCtx.lineTo(outer, 0);
        fxCtx.lineTo(inner, inner);
        fxCtx.lineTo(0, outer);
        fxCtx.lineTo(-inner, inner);
        fxCtx.lineTo(-outer, 0);
        fxCtx.lineTo(-inner, -inner);
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.restore();
      } else {
        fxCtx.fillStyle = `rgba(${st.rgb}, ${alpha.toFixed(3)})`;
        fxCtx.beginPath();
        fxCtx.arc(sx, sy, rad, 0, Math.PI * 2);
        fxCtx.fill();
      }
    }
  }

  /* ------------------------------------------------------------------------
     3. Optional Procedural Ethereal Harmonic Drone (0 KB Web Audio)
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let masterGain = null;
  let droneFilter = null;
  let soundOn = false;

  function initAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);

    droneFilter = audioCtx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 210;
    droneFilter.Q.value = 2.0;
    droneFilter.connect(masterGain);

    // Lush atmospheric open fifth + shimmer octave (D2 / A2 / D3)
    [73.42, 110.0, 146.83].forEach((f, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = i === 0 ? 'triangle' : 'sine';
      o.frequency.value = f;
      g.gain.value = i === 0 ? 0.16 : 0.11;
      o.connect(g).connect(droneFilter);
      o.start();
    });
  }

  function playHarmonicPing(pitch = 587.33) {
    if (!soundOn || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      [pitch, pitch * 1.5].forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.98, now + 1.1);
        g.gain.setValueAtTime(i === 0 ? 0.045 : 0.022, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
        o.connect(g).connect(audioCtx.destination);
        o.start(now);
        o.stop(now + 1.2);
      });
    } catch (_) {}
  }

  function toggleSound() {
    initAudio();
    if (!audioCtx) return;
    soundOn = !soundOn;
    soundBtn?.setAttribute('aria-pressed', String(soundOn));
    if (soundLabel) soundLabel.textContent = soundOn ? 'LIVE' : 'AUDIO';
    if (soundOn) {
      audioCtx.resume().catch(() => {});
      masterGain.gain.setTargetAtTime(0.28, audioCtx.currentTime, 0.4);
    } else {
      masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.25);
    }
  }

  /* ------------------------------------------------------------------------
     4. Hotspots, Glass Telemetry Card & Magnetic CTA
     ------------------------------------------------------------------------ */
  let selectedId = null;
  let nodesVisible = true;
  let focusTarget = null;

  function openHotspot(id) {
    const h = HOTSPOTS.find((item) => item.id === id);
    if (!h || !loreCard) return;
    selectedId = id;
    hero.querySelectorAll('.hs').forEach((el) => el.classList.toggle('is-selected', el.dataset.id === id));
    loreIdx.textContent = h.idx;
    loreTitle.textContent = h.title;
    loreStat.textContent = h.stat;
    loreBody.textContent = h.body;
    loreCoord.textContent = h.coord;
    loreCard.classList.add('is-open');
    loreCard.setAttribute('aria-hidden', 'false');

    const p = uvToPx(h.u, h.v);
    focusTarget = { x: p.x / vw, y: p.y / vh };
    fireRipple(focusTarget.x, focusTarget.y);
    playHarmonicPing(659.25);
  }

  function closeHotspot() {
    selectedId = null;
    focusTarget = null;
    hero.querySelectorAll('.hs').forEach((el) => el.classList.remove('is-selected'));
    loreCard?.classList.remove('is-open');
    loreCard?.setAttribute('aria-hidden', 'true');
  }

  hero.querySelectorAll('.hs').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      if (selectedId === id) closeHotspot();
      else openHotspot(id);
    });
    btn.addEventListener('pointerenter', () => {
      if (cursorTag) cursorTag.textContent = 'INSPECT';
    });
    btn.addEventListener('pointerleave', () => {
      if (cursorTag) cursorTag.textContent = 'LIGHT';
    });
  });

  loreClose?.addEventListener('click', closeHotspot);

  nodesBtn?.addEventListener('click', () => {
    nodesVisible = !nodesVisible;
    nodesBtn.setAttribute('aria-pressed', String(nodesVisible));
    hero.classList.toggle('hide-nodes', !nodesVisible);
    if (!nodesVisible) closeHotspot();
  });

  soundBtn?.addEventListener('click', toggleSound);
  fsBtn?.addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => fsBtn?.setAttribute('aria-pressed', String(!!document.fullscreenElement)));

  let ctaTX = 0, ctaTY = 0, ctaX = 0, ctaY = 0;
  if (magCta) {
    magCta.addEventListener('pointermove', (e) => {
      const r = magCta.getBoundingClientRect();
      ctaTX = ((e.clientX - (r.left + r.width / 2)) / r.width) * 28;
      ctaTY = ((e.clientY - (r.top + r.height / 2)) / r.height) * 28;
      if (cursorTag) cursorTag.textContent = 'ENTER';
    });
    magCta.addEventListener('pointerleave', () => {
      ctaTX = 0;
      ctaTY = 0;
      if (cursorTag) cursorTag.textContent = 'LIGHT';
    });
  }

  /* ------------------------------------------------------------------------
     5. Pointer & Harmonic Click Ripple
     ------------------------------------------------------------------------ */
  let mxN = 0.52, myN = 0.52;
  let smxN = 0.52, smyN = 0.52;
  let curX = -200, curY = -200, curTX = -200, curTY = -200;
  let ripPos = { x: 0.53, y: 0.72 };
  let ripR = 0;
  let ripAmp = 0;
  let heroVisible = true;
  let rafId = 0;
  let lastMs = performance.now();
  let lastHudTick = 0;
  let lastRa = '', lastFlux = '';
  let lastIrisStr = '', lastAuraStr = '', lastAuraOp = '', lastTypeStr = '', lastCtaStr = '', lastCurStr = '';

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

  function fireRipple(nx, ny) {
    ripPos = { x: nx, y: ny };
    ripR = 0.01;
    ripAmp = 1.0;
  }

  window.addEventListener('pointermove', (e) => {
    curTX = e.clientX;
    curTY = e.clientY;
    if (heroVisible) cursor?.classList.add('is-visible');
  }, { passive: true });
  window.addEventListener('pointerleave', () => cursor?.classList.remove('is-visible'));

  hero.addEventListener('pointerenter', () => {
    cursor?.classList.add('is-active');
    lastSpawnX = null;
    lastSpawnY = null;
  });
  hero.addEventListener('pointerleave', () => {
    cursor?.classList.remove('is-active');
    lastSpawnX = null;
    lastSpawnY = null;
  });

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const lx = e.clientX - r.left;
    const ly = e.clientY - r.top;
    mxN = Math.max(0, Math.min(1, lx / Math.max(1, r.width)));
    myN = Math.max(0, Math.min(1, ly / Math.max(1, r.height)));
    cursor?.classList.add('is-active');

    // Emit twinkling stardust trail spaced smoothly along cursor stroke
    if (lastSpawnX === null || lastSpawnY === null) {
      spawnCursorStars(lx, ly);
      lastSpawnX = lx;
      lastSpawnY = ly;
    } else {
      const dx = lx - lastSpawnX;
      const dy = ly - lastSpawnY;
      const dist = Math.hypot(dx, dy);
      if (dist >= 11) {
        const steps = Math.min(5, Math.floor(dist / 16));
        for (let i = 1; i <= steps; i++) {
          const k = i / steps;
          spawnCursorStars(lastSpawnX + dx * k, lastSpawnY + dy * k, dx, dy);
        }
        lastSpawnX = lx;
        lastSpawnY = ly;
      }
    }
  }, { passive: true });

  hero.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, .lore-card')) return;
    if (selectedId) closeHotspot();
    const r = hero.getBoundingClientRect();
    const lx = e.clientX - r.left;
    const ly = e.clientY - r.top;
    const nx = lx / Math.max(1, r.width);
    const ny = ly / Math.max(1, r.height);
    fireRipple(nx, ny);
    spawnCursorStars(lx, ly, 0, 0, true);
    playHarmonicPing(493.88);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeHotspot();
    else if (e.key === 'm' || e.key === 'M') toggleSound();
    else if (e.key === 'n' || e.key === 'N') nodesBtn?.click();
    else if (e.key === 'f' || e.key === 'F') fsBtn?.click();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      heroVisible = entries.some((en) => en.isIntersecting);
      if (heroVisible) startLoop();
      else {
        stopLoop();
        cursor?.classList.remove('is-visible', 'is-active');
      }
    }, { rootMargin: '120px 0px' }).observe(hero);
  }

  // Organic blink timer for the luminous chest eye
  function scheduleBlink() {
    setTimeout(() => {
      if (eyeAnchor && heroVisible) {
        eyeAnchor.classList.add('is-blink');
        setTimeout(() => eyeAnchor.classList.remove('is-blink'), 130);
      }
      scheduleBlink();
    }, 3400 + Math.random() * 4800);
  }
  scheduleBlink();

  /* ------------------------------------------------------------------------
     6. Main 60-120fps Loop (Frame-rate-independent & zero idle DOM thrash!)
     ------------------------------------------------------------------------ */
  function tick(ms) {
    rafId = 0;
    if (!heroVisible) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
    lastMs = ms;
    const damp = (rate) => 1 - Math.exp(-rate * dt);

    const t = ms * 0.001;
    const tx = focusTarget ? focusTarget.x : mxN;
    const ty = focusTarget ? focusTarget.y : myN;
    const kCam = damp(5.6);
    smxN += (tx - smxN) * kCam;
    smyN += (ty - smyN) * kCam;

    if (ripAmp > 0.002) {
      ripR += 0.9 * dt;
      ripAmp *= Math.exp(-2.8 * dt);
    }

    // 1. Render GLSL Volumetric Moonlight & Swirling Vortex Shader
    if (gl && program && textureReady) {
      gl.useProgram(program);
      gl.uniform2f(u.res, glCanvas.width, glCanvas.height);
      gl.uniform2f(u.imgSize, IMG_W, IMG_H);
      gl.uniform2f(u.mouse, smxN, smyN);
      gl.uniform2f(u.chest, chestPx.x / vw, chestPx.y / vh);
      gl.uniform2f(u.hand, handPx.x / vw, handPx.y / vh);
      gl.uniform2f(u.top, topPx.x / vw, topPx.y / vh);
      gl.uniform1f(u.time, t);
      gl.uniform2f(u.ripplePos, ripPos.x, ripPos.y);
      gl.uniform1f(u.rippleR, ripR);
      gl.uniform1f(u.rippleAmp, ripAmp);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // 2. Render Constellation Web, Hand Spirit Motes & Chest Spirals
    const mxPx = smxN * vw;
    const myPx = smyN * vh;
    if (!prefersReduced) drawFX(ms, mxPx, myPx);

    // 3. Seamless Luminous Chest Eye tracking cursor inside the exact dark void
    const dxE = mxPx - chestPx.x;
    const dyE = myPx - chestPx.y;
    const distE = Math.hypot(dxE, dyE);
    const prox = Math.max(0, Math.min(1, 1 - distE / 400));

    if (eyeIris) {
      const maxShift = Math.min(5.2 * cover.scale, distE * 0.02);
      const ang = Math.atan2(dyE, dxE);
      const s = `translate3d(${(Math.cos(ang) * maxShift).toFixed(2)}px, ${(Math.sin(ang) * maxShift).toFixed(2)}px, 0)`;
      if (s !== lastIrisStr) { lastIrisStr = s; eyeIris.style.transform = s; }
    }
    if (eyeAnchor) eyeAnchor.classList.toggle('is-alert', prox > 0.55 || ripAmp > 0.25);
    if (eyeAura) {
      const sA = `translate(-50%, -50%) scale(${(0.92 + prox * 0.34 + ripAmp * 0.36).toFixed(2)})`;
      const oA = Math.min(1, 0.72 + prox * 0.28 + ripAmp * 0.25).toFixed(2);
      if (sA !== lastAuraStr) { lastAuraStr = sA; eyeAura.style.transform = sA; }
      if (oA !== lastAuraOp) { lastAuraOp = oA; eyeAura.style.opacity = oA; }
    }

    // 4. Subtle parallax shift on headline + spring on circular CTA
    if (heroType && !prefersReduced) {
      const sT = `translate3d(${((0.5 - smxN) * 12).toFixed(1)}px, ${((0.5 - smyN) * 8).toFixed(1)}px, 0)`;
      if (sT !== lastTypeStr) { lastTypeStr = sT; heroType.style.transform = sT; }
    }
    if (magCta) {
      const kCta = damp(9.0);
      ctaX += (ctaTX - ctaX) * kCta;
      ctaY += (ctaTY - ctaY) * kCta;
      const sC = `translate3d(${ctaX.toFixed(1)}px, ${ctaY.toFixed(1)}px, 0)`;
      if (sC !== lastCtaStr) { lastCtaStr = sC; magCta.style.transform = sC; }
    }
    if (cursor) {
      const kCur = damp(15.0);
      curX += (curTX - curX) * kCur;
      curY += (curTY - curY) * kCur;
      const sCur = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (sCur !== lastCurStr) { lastCurStr = sCur; cursor.style.transform = sCur; }
    }

    // 5. Audio filter swells gently near chest / hand
    if (soundOn && audioCtx && droneFilter) {
      droneFilter.frequency.setTargetAtTime(160 + prox * 280 + ripAmp * 200, audioCtx.currentTime, 0.16);
    }

    // 6. Micro telemetry readout (dirty-checked)
    if (ms - lastHudTick > 95) {
      lastHudTick = ms;
      if (readRa) {
        const ra = `RA 17:${String(Math.round(18 + smxN * 41)).padStart(2, '0')}`;
        if (ra !== lastRa) { lastRa = ra; readRa.textContent = ra; }
      }
      if (readFlux) {
        const fl = `FLUX ${(1 + prox * 2.4 + ripAmp * 1.8).toFixed(2)}`;
        if (fl !== lastFlux) { lastFlux = fl; readFlux.textContent = fl; }
      }
    }
  }

  /* ------------------------------------------------------------------------
     7. Boot Preloader
     ------------------------------------------------------------------------ */
  const boot = document.getElementById('boot');
  const bootPct = document.getElementById('bootPct');
  let bootDone = false;
  let pct = 0;

  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    const step = () => {
      pct = Math.min(100, pct + 16);
      if (bootPct) bootPct.textContent = String(pct).padStart(2, '0');
      if (pct < 100) setTimeout(step, 30);
      else {
        setTimeout(() => {
          document.body.classList.remove('is-loading');
          boot?.classList.add('is-done');
        }, 120);
      }
    };
    step();
  }

  resize();
  seedParticles();
  initWebGL();

  // Split EVENT / HORIZON into single glowing letters with subtle traveling pulse
  const heroLetters = [];
  document.querySelectorAll('[data-split="hero"]').forEach((el) => {
    const txt = el.textContent || '';
    el.textContent = '';
    Array.from(txt).forEach((ch) => {
      const sp = document.createElement('span');
      sp.className = 'ch';
      sp.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(sp);
      heroLetters.push(sp);
    });
  });

  if (heroLetters.length && !prefersReduced) {
    let litIdx = 0;
    setInterval(() => {
      if (!heroVisible) return;
      heroLetters.forEach((c) => c.classList.remove('is-lit'));
      heroLetters[litIdx % heroLetters.length].classList.add('is-lit');
      const idxNow = litIdx % heroLetters.length;
      setTimeout(() => heroLetters[idxNow]?.classList.remove('is-lit'), 420);
      litIdx++;
    }, 1150);
  }

  window.addEventListener('resize', () => { resize(); seedParticles(); });
  setTimeout(finishBoot, 2200);
  startLoop();

  window.__p2Horizon = { openHotspot, closeHotspot, fireRipple };
})();
