/* ==========================================================================
   PROJECT P2 — SECTION 06: ORBITAL RESONANCE (AWWWARDS FINALE)
   Audio-Reactive Chromatic Ferrofluid Orb + Playable Orbital Synthesizer!
   - Streams assets/quantum-orb.mp4 live inside a native GLSL dispersion shader
     with smooth cursor magnetic repulsion & FFT audio-reactive RGB prism split!
   - Real Web Audio API polyphonic "Music of the Spheres" synthesizer (0 KB!)
     * 5 harmonic keys (D2 / A2 / F#3 / A3 / E4 — click OR keys Q W E R T!)
     * Real AnalyserNode FFT drives:
         - 64-bar radial circular spectrum halo around the orb
         - Live horizontal frequency spectrogram wave along the bottom
         - Live GLSL RGB chromatic aberration & soft acoustic breathing
   - "ALIGN RESONANCE" grand finale chord bursts 140 prism particles outward
     and sweeps all 5 planetary harmonics into a lush cosmic crescendo!
   - Seamless animated ambient fallback when muted / before first audio click.
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('resonance');
  const video = document.getElementById('resVideo');
  const glCanvas = document.getElementById('resGlCanvas');
  const fxCanvas = document.getElementById('resFxCanvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const specCanvas = document.getElementById('resSpecCanvas');
  const specCtx = specCanvas ? specCanvas.getContext('2d') : null;
  const titleEl = document.getElementById('resTitle');
  const alignBtn = document.getElementById('resAlignBtn');
  const freqEl = document.getElementById('resFreqVal');
  const chordEl = document.getElementById('resChordVal');
  const dbEl = document.getElementById('resDbVal');
  const keyBtns = Array.from(document.querySelectorAll('.res-key'));

  if (!section || !video || !glCanvas || !fxCanvas) return;

  // Split title letters for blazing iridescent hover glow
  if (titleEl) {
    titleEl.querySelectorAll('[data-split="res"]').forEach((el) => {
      const txt = el.textContent || '';
      el.textContent = '';
      Array.from(txt).forEach((c) => {
        const sp = document.createElement('span');
        sp.className = 'ch';
        sp.textContent = c === ' ' ? '\u00A0' : c;
        el.appendChild(sp);
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. Web Audio API Polyphonic Orbital Synthesizer + Live FFT Analyser
     ------------------------------------------------------------------------ */
  const NOTES = [
    { key: 'Q', name: 'VOID', freq: 73.42, pan: -0.75, col: '#b092ff' },
    { key: 'W', name: 'ORBIT', freq: 110.00, pan: -0.35, col: '#86d8f0' },
    { key: 'E', name: 'EARTH', freq: 185.00, pan: 0.0, col: '#7ef5dc' },
    { key: 'R', name: 'SATURN', freq: 220.00, pan: 0.35, col: '#f2dfa8' },
    { key: 'T', name: 'PULSAR', freq: 329.63, pan: 0.75, col: '#ff9ec9' }
  ];

  let audioCtx = null;
  let analyser = null;
  let masterGain = null;
  let fftData = null;
  let audioReady = false;
  let energy = 0; // smoothed 0..1 acoustic energy driving shader + visuals!
  let pulseKick = 0;
  let lastNoteLabel = 'AMBIENT · D2';
  let lastNoteFreq = 73.42;

  function ensureAudio() {
    if (audioReady) {
      audioCtx?.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.82;
    fftData = new Uint8Array(analyser.frequencyBinCount);

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.36;
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
    audioReady = true;
    return true;
  }

  function triggerNote(idx, dur = 2.6, gainLevel = 0.24) {
    const n = NOTES[idx];
    if (!n) return;
    lastNoteLabel = `${n.name} · ${n.key}`;
    lastNoteFreq = n.freq;
    if (freqEl) freqEl.textContent = `${n.freq.toFixed(1)} HZ`;
    if (chordEl) chordEl.textContent = lastNoteLabel;

    pulseKick = Math.min(1.4, pulseKick + 0.65);
    spawnBurst(18, n.col);

    // Visual flash on pressed key button
    const btn = keyBtns[idx];
    if (btn) {
      btn.classList.add('is-hit');
      setTimeout(() => btn.classList.remove('is-hit'), 420);
    }

    if (!ensureAudio()) return;
    try {
      const now = audioCtx.currentTime;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(n.freq * 6, now);
      lp.frequency.exponentialRampToValueAtTime(Math.max(180, n.freq * 1.4), now + dur);
      lp.Q.value = 3.2;

      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainLevel, now + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
      if (panner) {
        panner.pan.value = n.pan;
        lp.connect(env).connect(panner).connect(masterGain);
      } else {
        lp.connect(env).connect(masterGain);
      }

      // Rich detuned harmonic pair (saw + sine sub)
      const o1 = audioCtx.createOscillator();
      o1.type = 'triangle';
      o1.frequency.setValueAtTime(n.freq, now);
      const o2 = audioCtx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(n.freq * 2.003, now); // crystalline shimmer overtone
      const g2 = audioCtx.createGain();
      g2.gain.value = 0.42;

      o1.connect(lp);
      o2.connect(g2).connect(lp);
      o1.start(now);
      o2.start(now);
      o1.stop(now + dur + 0.08);
      o2.stop(now + dur + 0.08);
    } catch (_) {}
  }

  function alignResonance() {
    if (chordEl) chordEl.textContent = 'FULL ALIGNMENT';
    spawnBurst(110, null);
    pulseKick = 1.6;
    section.classList.add('is-aligned');
    setTimeout(() => section.classList.remove('is-aligned'), 1400);
    // Cascade all 5 planetary harmonics upward like an Interstellar pipe organ!
    NOTES.forEach((_, i) => {
      setTimeout(() => triggerNote(i, 3.8, 0.16), i * 115);
    });
  }

  keyBtns.forEach((btn, idx) => btn.addEventListener('click', () => triggerNote(idx)));
  alignBtn?.addEventListener('click', alignResonance);

  // Keyboard bindings (Q W E R T + Space for Align when visible)
  window.addEventListener('keydown', (e) => {
    if (!isVisible) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    const idx = NOTES.findIndex((n) => n.key === k);
    if (idx >= 0) triggerNote(idx);
  });

  /* ------------------------------------------------------------------------
     2. GLSL Chromatic Ferrofluid Orb Shader (Streams quantum-orb.mp4 live!)
     ------------------------------------------------------------------------ */
  let vw = Math.max(1, section.clientWidth);
  let vh = Math.max(1, section.clientHeight);
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let orbCenter = { x: vw * 0.5, y: vh * 0.5 };

  const gl = glCanvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  let program = null;
  let u = {};
  let videoTex = null;
  let texInit = false;

  const VERT_SRC = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;

  const FRAG_SRC = `
    precision highp float;
    uniform sampler2D u_vid;
    uniform float u_hasVid;
    uniform vec2 u_res;
    uniform vec2 u_mouse;
    uniform vec2 u_center;
    uniform float u_time;
    uniform float u_energy;  // 0..1+ audio/pulse reactivity!

    vec3 sampleOrb(vec2 td) {
      if (u_hasVid < 0.5) return vec3(0.0);
      float asp = u_res.x / max(u_res.y, 1.0);
      // Square 720x720 orb centered cleanly inside 16:9 viewport
      vec2 rel = (td - u_center) * vec2(asp, 1.0);
      float zoom = 1.0 / (0.68 + u_energy * 0.06);
      vec2 vUv = rel * zoom + 0.5;
      float inside = step(0.002, vUv.x) * step(vUv.x, 0.998) * step(0.002, vUv.y) * step(vUv.y, 0.998);
      float radMask = smoothstep(0.49, 0.34, length(vUv - 0.5));
      return texture2D(u_vid, clamp(vUv, 0.002, 0.998)).rgb * inside * radMask;
    }

    void main() {
      vec2 st = gl_FragCoord.xy / u_res;
      vec2 td = vec2(st.x, 1.0 - st.y);
      float asp = u_res.x / max(u_res.y, 1.0);

      // Gentle magnetic liquid-glass repulsion around cursor
      vec2 dM = (td - u_mouse) * vec2(asp, 1.0);
      float rM = length(dM);
      float rep = exp(-rM * rM * 18.0) * (0.012 + 0.016 * u_energy);
      vec2 disp = -normalize(dM + 1e-5) * rep / vec2(asp, 1.0);

      // Subtle fluid harmonic ripple triggered by audio energy
      vec2 dC = (td - u_center) * vec2(asp, 1.0);
      float rC = length(dC);
      float wave = sin(rC * 38.0 - u_time * 4.2) * 0.0028 * u_energy * smoothstep(0.45, 0.08, rC);
      vec2 wTd = td + disp + normalize(dC + 1e-5) * wave / vec2(asp, 1.0);

      // Real spectral RGB prism dispersion boosted on every note & cursor ripple!
      // Skip 3x video texture fetches outside the circular orb region (massive GPU win!)
      vec3 orb = vec3(0.0);
      if (rC < 0.48) {
        float prism = 0.0022 + length(disp) * 0.35 + u_energy * 0.0095;
        vec2 dir = normalize(dC + 1e-5) * prism / vec2(asp, 1.0);
        orb.r = sampleOrb(wTd + dir).r;
        orb.g = sampleOrb(wTd).g;
        orb.b = sampleOrb(wTd - dir).b;
      }

      // Subtle deep-space obsidian backdrop glow reacting to chord energy
      float halo = exp(-rC * rC * 6.5);
      vec3 glow = mix(vec3(0.16, 0.12, 0.34), vec3(0.24, 0.42, 0.56), 0.5 + 0.5 * sin(u_time * 0.5 + dC.x * 3.0))
                * halo * (0.22 + 0.55 * u_energy);

      // Fine subtle prism ring sheen
      float ring = exp(-pow((rC - (0.31 + u_energy * 0.02)) * 42.0, 2.0));
      vec3 ringCol = mix(vec3(0.68, 0.56, 1.0), vec3(0.52, 0.88, 1.0), smoothstep(-0.3, 0.3, dC.x));
      vec3 col = vec3(0.008, 0.008, 0.02) + glow + orb * (1.06 + u_energy * 0.25) + ringCol * ring * (0.06 + u_energy * 0.22);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('Res GLSL error:', gl.getShaderInfoLog(sh));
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
      vid: gl.getUniformLocation(program, 'u_vid'),
      hasVid: gl.getUniformLocation(program, 'u_hasVid'),
      res: gl.getUniformLocation(program, 'u_res'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      center: gl.getUniformLocation(program, 'u_center'),
      time: gl.getUniformLocation(program, 'u_time'),
      energy: gl.getUniformLocation(program, 'u_energy')
    };

    videoTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, videoTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    texInit = true;
    section.classList.add('has-webgl');
  }

  /* ------------------------------------------------------------------------
     3. 64-Bar Radial Prism Spectrum Halo + Burst Particles + Spectrogram
     ------------------------------------------------------------------------ */
  const BARS = 64;
  const specHistory = new Array(BARS).fill(0);
  const particles = [];

  function spawnBurst(n, tint) {
    const palette = ['#b092ff', '#86d8f0', '#7ef5dc', '#f2dfa8', '#ff9ec9'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 4.8;
      particles.push({
        x: orbCenter.x,
        y: orbCenter.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 1.0 + Math.random() * 2.4,
        life: 1.0,
        decay: 0.012 + Math.random() * 0.016,
        col: tint || palette[i % palette.length]
      });
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220);
  }

  function resize() {
    vw = Math.max(1, section.clientWidth);
    vh = Math.max(1, section.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const glDpr = Math.min(window.devicePixelRatio || 1, 1.25);
    orbCenter = { x: vw * 0.5, y: vh * 0.5 };
    glCanvas.width = Math.max(1, Math.round(vw * glDpr));
    glCanvas.height = Math.max(1, Math.round(vh * glDpr));
    fxCanvas.width = Math.max(1, Math.round(vw * dpr));
    fxCanvas.height = Math.max(1, Math.round(vh * dpr));
    if (specCanvas) {
      const sr = specCanvas.getBoundingClientRect();
      specCanvas.width = Math.max(1, Math.round(sr.width * dpr));
      specCanvas.height = Math.max(1, Math.round(sr.height * dpr));
    }
    if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  }

  function drawRadialSpectrum(t, values) {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    const cx = orbCenter.x * dpr;
    const cy = orbCenter.y * dpr;
    const baseR = Math.min(vw, vh) * 0.305 * dpr;

    fxCtx.save();
    fxCtx.translate(cx, cy);
    for (let i = 0; i < BARS; i++) {
      const a = (i / BARS) * Math.PI * 2 + t * 0.08;
      const v = values[i];
      const len = (6 + v * 58) * dpr;
      const hue = (210 + (i / BARS) * 150) % 360;
      fxCtx.strokeStyle = `hsla(${hue.toFixed(0)}, 82%, 76%, ${(0.28 + v * 0.65).toFixed(3)})`;
      fxCtx.lineWidth = 1.6 * dpr;
      fxCtx.beginPath();
      fxCtx.moveTo(Math.cos(a) * baseR, Math.sin(a) * baseR);
      fxCtx.lineTo(Math.cos(a) * (baseR + len), Math.sin(a) * (baseR + len));
      fxCtx.stroke();
    }
    fxCtx.restore();

    // Prismatic particle bursts from chord / Align clicks
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy *= 0.985;
      fxCtx.globalAlpha = p.life * p.life;
      fxCtx.fillStyle = p.col;
      fxCtx.beginPath();
      fxCtx.arc(p.x * dpr, p.y * dpr, p.size * dpr, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;
  }

  function drawSpectrogram(values) {
    if (!specCtx || !specCanvas) return;
    const sw = specCanvas.width;
    const sh = specCanvas.height;
    specCtx.clearRect(0, 0, sw, sh);

    const grad = specCtx.createLinearGradient(0, 0, sw, 0);
    grad.addColorStop(0, '#b092ff');
    grad.addColorStop(0.3, '#86d8f0');
    grad.addColorStop(0.65, '#f2dfa8');
    grad.addColorStop(1, '#ff9ec9');

    specCtx.strokeStyle = grad;
    specCtx.lineWidth = 1.5 * dpr;
    specCtx.beginPath();
    for (let i = 0; i < BARS; i++) {
      const x = (i / (BARS - 1)) * sw;
      const y = sh * 0.88 - values[i] * sh * 0.72;
      if (i === 0) specCtx.moveTo(x, y);
      else specCtx.lineTo(x, y);
    }
    specCtx.stroke();
  }

  /* ------------------------------------------------------------------------
     4. Loop & Pointer Handling
     ------------------------------------------------------------------------ */
  let mxN = 0.5, myN = 0.5, smxN = 0.5, smyN = 0.5;
  let isVisible = false;
  let rafId = 0;
  let lastMs = performance.now();
  let lastHud = 0;
  let lastDbTxt = '';
  let lastVidTime = -1;
  let hasNewVidFrame = false;

  // Use requestVideoFrameCallback when available so texImage2D ONLY uploads new 30fps frames!
  function watchVideoFrames() {
    if (!('requestVideoFrameCallback' in video)) return;
    const onFrame = () => {
      hasNewVidFrame = true;
      if (isVisible && !video.paused) video.requestVideoFrameCallback(onFrame);
    };
    video.requestVideoFrameCallback(onFrame);
  }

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

  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    mxN = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    myN = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries.some((en) => en.isIntersecting);
      if (isVisible) {
        video.muted = true;
        video.play().then(() => { watchVideoFrames(); }).catch(() => {});
        startLoop();
      } else {
        video.pause();
        stopLoop();
      }
    }, { rootMargin: '260px 0px' }).observe(section);
  } else {
    isVisible = true;
    video.play().then(() => { watchVideoFrames(); }).catch(() => {});
    startLoop();
  }

  function tick(ms) {
    rafId = 0;
    if (!isVisible) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
    lastMs = ms;
    const damp = (rate) => 1 - Math.exp(-rate * dt);

    const t = ms * 0.001;
    const kM = damp(6.4);
    smxN += (mxN - smxN) * kM;
    smyN += (myN - smyN) * kM;
    pulseKick *= Math.exp(-3.7 * dt);

    // Sample real FFT bins if audio played, OR gentle organic harmonic waves when idle
    let avg = 0;
    const bins = new Array(BARS);
    if (audioReady && analyser && fftData) {
      analyser.getByteFrequencyData(fftData);
      for (let i = 0; i < BARS; i++) {
        const real = (fftData[i % fftData.length] || 0) / 255;
        const idle = 0.08 + 0.07 * Math.sin(t * 1.9 + i * 0.35) + pulseKick * 0.25 * Math.sin(i * 0.25);
        bins[i] = Math.max(0, Math.min(1, Math.max(real, idle * 0.55)));
        avg += bins[i];
      }
      avg /= BARS;
    } else {
      for (let i = 0; i < BARS; i++) {
        const wave = 0.14 + 0.12 * Math.sin(t * 1.8 + i * 0.32) * Math.cos(t * 0.9 - i * 0.14) + pulseKick * 0.45 * Math.sin(t * 5 + i * 0.28);
        bins[i] = Math.max(0.03, Math.min(1, wave));
        avg += bins[i];
      }
      avg /= BARS;
    }

    energy += (Math.min(1.4, avg * 1.65 + pulseKick * 0.65) - energy) * damp(10.5);

    // Smooth spectrogram bins
    const kS = damp(19.0);
    for (let i = 0; i < BARS; i++) specHistory[i] += (bins[i] - specHistory[i]) * kS;

    if (gl && program && texInit) {
      const vt = video.currentTime;
      const shouldUpload = video.readyState >= 2 && (hasNewVidFrame || lastVidTime < 0 || Math.abs(vt - lastVidTime) > 0.002);
      if (shouldUpload) {
        hasNewVidFrame = false;
        lastVidTime = vt;
        gl.bindTexture(gl.TEXTURE_2D, videoTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      }
      gl.useProgram(program);
      gl.uniform1f(u.hasVid, video.readyState >= 2 ? 1.0 : 0.0);
      gl.uniform2f(u.res, glCanvas.width, glCanvas.height);
      gl.uniform2f(u.mouse, smxN, smyN);
      gl.uniform2f(u.center, 0.5, 0.5);
      gl.uniform1f(u.time, t);
      gl.uniform1f(u.energy, energy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    if (!prefersReduced) {
      drawRadialSpectrum(t, specHistory);
      drawSpectrogram(specHistory);
    }

    if (ms - lastHud > 110) {
      lastHud = ms;
      if (dbEl) {
        const dbTxt = `${Math.round(-48 + energy * 46)} dB`;
        if (dbTxt !== lastDbTxt) { lastDbTxt = dbTxt; dbEl.textContent = dbTxt; }
      }
    }
  }

  resize();
  initWebGL();
  window.addEventListener('resize', resize);

  window.__p2Res = { alignResonance, triggerNote };
})();
