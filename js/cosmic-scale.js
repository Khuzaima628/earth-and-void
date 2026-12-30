/* ==========================================================================
   PROJECT P2 — SECTION 06: COSMIC SCALE (1080p 3-CLIP SEAMLESS MEGA ZOOM)
   Stitches all 3 real Google Flow 1080p videos into one unbroken ~26s journey:
     - Clip 1: assets/scale-burj-earth.mp4    (0.0s -> 9.8s: Burj Khalifa ->
               Dubai -> Palm Jumeirah -> Arabia -> full Earth globe!)
     - Clip 2: assets/scale-earth-galaxy.mp4  (0.0s -> 7.4s: Earth -> Moon ->
               Solar System -> Oort Cloud -> Milky Way spiral!)
     - Clip 3: assets/scale-galaxy-void.mp4   (0.0s -> 9.8s: Milky Way ->
               Local Group -> Cosmic Web -> CMB Horizon Sphere -> The Void!)
   Automatic Exponential Zoom-Bridge Crossfades:
     - Seam 1->2 (Earth):      p = 0.325 -> 0.365 (1.00->0.96 / 1.04->1.00)
     - Seam 2->3 (Milky Way):  p = 0.585 -> 0.635 (1.00->0.72 / 1.32->1.00)
   1-pass sequential RAM JPEG cache (864x486 q=0.78) + live video fallback!
   ========================================================================== */

(() => {
  const section = document.getElementById('cosmicScale');
  const pinEl = document.getElementById('csPin');
  const canvas = document.getElementById('csCanvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const vid1 = document.getElementById('csVid1');
  const vid2 = document.getElementById('csVid2');
  const vid3 = document.getElementById('csVid3');
  const loadBadge = document.getElementById('csLoadBadge');
  const expEl = document.getElementById('csExpVal');
  const spanEl = document.getElementById('csSpanHuman');
  const lightEl = document.getElementById('csLightTime');
  const stageIdxEl = document.getElementById('csStageIdx');
  const stageTagEl = document.getElementById('csStageTag');
  const stageNameEl = document.getElementById('csStageName');
  const stageStatEl = document.getElementById('csStageStat');
  const stageDescEl = document.getElementById('csStageDesc');
  const rulerNeedle = document.getElementById('csRulerNeedle');
  const rulerTrack = rulerNeedle ? rulerNeedle.parentElement : null;
  const slider = document.getElementById('csSlider');
  const fillEl = document.getElementById('csFill');
  const thumbEl = document.getElementById('csThumb');
  const playBtn = document.getElementById('csPlayBtn');
  const playLabel = document.getElementById('csPlayLabel');
  const stopBtns = Array.from(document.querySelectorAll('.cs-stop'));

  if (!section || !pinEl || !canvas || !ctx || !vid1 || !vid2 || !vid3) return;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  // Virtual Timeline Ranges & Seamless Zoom-Bridge Seams
  const C1_START = 0.000, C1_END = 0.365, C1_DUR = 9.80;
  const C2_START = 0.325, C2_END = 0.635, C2_DUR = 7.40;
  const C3_START = 0.585, C3_END = 1.000, C3_DUR = 9.80;

  // 12 calibrated editorial milestones across the full Burj -> Void ascent
  const MILESTONES = [
    {
      p: 0.00, logM: 2.92, idx: '01 / 12', tag: 'DUBAI · SPIRE', rgb: '255, 207, 107',
      name: 'Burj Khalifa',
      stat: 'HEIGHT 828 M · 163 FLOORS',
      desc: 'Humanity’s tallest illuminated spire piercing the Arabian night — the single point where our entire ascent out to the edge of space begins.'
    },
    {
      p: 0.12, logM: 4.45, idx: '02 / 12', tag: 'DOWNTOWN & COAST', rgb: '255, 194, 98',
      name: 'Dubai & Palm Jumeirah',
      stat: 'SPAN ~32 KM · PERSIAN GULF',
      desc: 'Towering skyscrapers, golden highway grids, and artificial archipelagos rush past beneath wispy low night clouds.'
    },
    {
      p: 0.23, logM: 6.42, idx: '03 / 12', tag: 'STRATOSPHERE', rgb: '158, 224, 255',
      name: 'Arabian Peninsula',
      stat: 'SPAN ~2,600 KM · ALT 400+ KM',
      desc: 'The whole illuminated continent curves away beneath Earth’s razor-thin cyan atmospheric shell as black vacuum takes over the sky.'
    },
    {
      p: 0.33, logM: 7.10, idx: '04 / 12', tag: 'SOL-III HOMEWORLD', rgb: '110, 214, 255',
      name: 'Planet Earth',
      stat: 'DIAM 12,742 KM · 1.00 AU',
      desc: 'Every city, ocean, storm, and memory shrinks into one fragile sapphire sphere hanging silently in dark space.'
    },
    {
      p: 0.39, logM: 8.90, idx: '05 / 12', tag: 'EARTH–MOON SYSTEM', rgb: '214, 224, 244',
      name: 'Lunar Orbit',
      stat: 'SPAN 768,800 KM · 1.28 s LIGHT',
      desc: 'The pale silver Moon slides out from shadow — far enough across the void to fit every other planet side by side between us.'
    },
    {
      p: 0.46, logM: 12.90, idx: '06 / 12', tag: 'HELIOSPHERE', rgb: '255, 207, 107',
      name: 'The Solar System',
      stat: 'SPAN 60 AU · 8 PLANETS',
      desc: 'Eight sunlit worlds orbiting our G2V nuclear furnace — from scorched Mercury past Saturn’s crystalline rings to icy Neptune.'
    },
    {
      p: 0.54, logM: 16.00, idx: '07 / 12', tag: 'COMETARY FRONTIER', rgb: '158, 228, 255',
      name: 'The Oort Cloud',
      stat: 'RADIUS ~100,000 AU · ~1.6 LY',
      desc: 'A ghostly spherical archive of trillions of frozen comets hovering at the outer rim of the Sun’s gravity.'
    },
    {
      p: 0.62, logM: 21.00, idx: '08 / 12', tag: 'ISLAND UNIVERSE', rgb: '192, 166, 255',
      name: 'The Milky Way',
      stat: 'SPAN 105,700 LY · 200B+ STARS',
      desc: 'Our entire Solar System collapses to one invisible spark along the Orion Spur inside a sweeping spiral of dust and starlight.'
    },
    {
      p: 0.72, logM: 22.80, idx: '09 / 12', tag: 'LOCAL GROUP', rgb: '176, 188, 255',
      name: 'Galactic Neighborhood',
      stat: 'SPAN 10 MILLION LY · 80+ GALAXIES',
      desc: 'The Milky Way drifts beside Andromeda across a dark ocean where individual stars vanish and entire galaxies become grains of dust.'
    },
    {
      p: 0.85, logM: 25.00, idx: '10 / 12', tag: 'LANIAKEA SUPERCLUSTER', rgb: '255, 212, 148',
      name: 'The Cosmic Web',
      stat: 'SPAN 500 MILLION LY · FILAMENTS',
      desc: 'Gravity weaves billions of galaxies into blazing golden-lavender rivers flowing around vast obsidian voids.'
    },
    {
      p: 0.93, logM: 26.95, idx: '11 / 12', tag: 'OBSERVABLE HORIZON', rgb: '242, 223, 168',
      name: 'Cosmic Microwave Horizon',
      stat: 'SPAN 93 BILLION LY · 2T GALAXIES',
      desc: 'Every beam of light that has had time to reach us since the Big Bang gathers inside one glowing shell — the edge of everything visible.'
    },
    {
      p: 1.00, logM: 28.00, idx: '12 / 12', tag: 'BEYOND LIGHT', rgb: '204, 216, 238',
      name: 'The Infinite Void',
      stat: 'UNKNOWN EXTENT · SILENCE',
      desc: 'Step once past the horizon and ninety-three billion light-years collapses to a single fading spark dissolving into absolute dark.'
    }
  ];

  function logMAt(p) {
    if (p <= MILESTONES[0].p) return MILESTONES[0].logM;
    for (let i = 0; i < MILESTONES.length - 1; i++) {
      if (p <= MILESTONES[i + 1].p) {
        const k = (p - MILESTONES[i].p) / (MILESTONES[i + 1].p - MILESTONES[i].p);
        return lerp(MILESTONES[i].logM, MILESTONES[i + 1].logM, k);
      }
    }
    return MILESTONES[MILESTONES.length - 1].logM;
  }

  function formatDistance(p, logM) {
    if (p > 0.97) return 'BEYOND HORIZON';
    const meters = Math.pow(10, logM);
    if (logM < 3.0) return `${Math.round(meters)} METERS`;
    if (logM < 6.0) return `${(meters / 1000).toFixed(logM < 4.5 ? 1 : 0)} KM`;
    if (logM < 9.0) return `${Math.round(meters / 1000).toLocaleString()} KM`;
    if (logM < 11.17) return `${(meters / 1e9).toFixed(2)} MILLION KM`;
    if (logM < 15.6) return `${(meters / 1.496e11).toFixed(logM < 13 ? 2 : 0)} AU`;
    const ly = meters / 9.461e15;
    if (ly < 1e3) return `${ly.toFixed(ly < 10 ? 2 : 0)} LIGHT-YEARS`;
    if (ly < 1e6) return `${Math.round(ly).toLocaleString()} LIGHT-YEARS`;
    if (ly < 1e9) return `${(ly / 1e6).toFixed(1)} MILLION LY`;
    return `${(ly / 1e9).toFixed(1)} BILLION LY`;
  }

  function formatLightTime(p, logM) {
    if (p > 0.97) return 'LIGHT · ∞';
    const sec = Math.pow(10, logM) / 299792458;
    if (sec < 1e-3) return `LIGHT · ${(sec * 1e6).toFixed(1)} μs`;
    if (sec < 1) return `LIGHT · ${(sec * 1e3).toFixed(0)} ms`;
    if (sec < 90) return `LIGHT · ${sec.toFixed(2)} s`;
    if (sec < 5400) return `LIGHT · ${(sec / 60).toFixed(1)} MIN`;
    if (sec < 172800) return `LIGHT · ${(sec / 3600).toFixed(1)} HR`;
    const yr = sec / 31557600;
    if (yr < 1) return `LIGHT · ${(sec / 86400).toFixed(0)} DAYS`;
    if (yr < 1e6) return `LIGHT · ${yr < 100 ? yr.toFixed(1) : Math.round(yr).toLocaleString()} YR`;
    if (yr < 1e9) return `LIGHT · ${(yr / 1e6).toFixed(1)}M YR`;
    return `LIGHT · ${(yr / 1e9).toFixed(1)}B YR`;
  }

  /* ------------------------------------------------------------------------
     Lightweight Sequential 1-Pass RAM JPEG Cache (all 3 clips!)
     ------------------------------------------------------------------------ */
  const CACHE_W = 864;
  const CACHE_H = 486;

  function makeClipLoader(video, maxDur, stepSec, estFrames) {
    const state = { video, frames: [], done: false, started: false, blocked: false, lastCap: -1, pending: [], lastSeek: -1, estFrames };
    const off = document.createElement('canvas');
    off.width = CACHE_W;
    off.height = CACHE_H;
    const offCtx = off.getContext('2d', { alpha: false });

    function capture(t) {
      if (state.lastCap >= 0 && t - state.lastCap < stepSec) return;
      if (t > maxDur + 0.15) return;
      state.lastCap = t;
      try {
        offCtx.drawImage(video, 0, 0, CACHE_W, CACHE_H);
        const p = new Promise((resolve) => {
          off.toBlob((blob) => {
            if (!blob) return resolve();
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
              URL.revokeObjectURL(url);
              let lo = 0, hi = state.frames.length;
              while (lo < hi) {
                const mid = (lo + hi) >> 1;
                if (state.frames[mid].t < t) lo = mid + 1;
                else hi = mid;
              }
              state.frames.splice(lo, 0, { t, img });
              resolve();
            };
            img.onerror = () => { URL.revokeObjectURL(url); resolve(); };
            img.src = url;
          }, 'image/jpeg', 0.78);
        });
        state.pending.push(p);
      } catch (_) {}
    }

    state.start = () => {
      if (state.started) return Promise.resolve();
      state.started = true;
      video.muted = true;
      video.playsInline = true;
      return new Promise((resolveAll) => {
        const finish = () => {
          if (state.done) return;
          state.done = true;
          video.pause();
          Promise.all(state.pending).then(() => {
            state.frames.sort((a, b) => a.t - b.t);
            state.pending = [];
            lastDrawP = -1;
            drawFrame(smoothP, true);
            resolveAll();
          });
        };

        const begin = () => {
          video.currentTime = 0;
          video.playbackRate = 2.0;
          const onVfc = (_, meta) => {
            if (state.done) return;
            const mt = meta?.mediaTime ?? video.currentTime;
            capture(mt);
            updateBadge();
            if (video.ended || mt >= maxDur + 0.05) { finish(); return; }
            if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(onVfc);
          };
          if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(onVfc);
          else {
            const poll = setInterval(() => {
              if (state.done || video.ended || video.currentTime >= maxDur + 0.05) { clearInterval(poll); finish(); return; }
              capture(video.currentTime);
              updateBadge();
            }, 95);
          }
          video.addEventListener('ended', finish, { once: true });
          video.play().catch(() => {
            state.blocked = true;
            updateBadge();
            resolveAll();
          });
        };

        if (video.readyState >= 2) begin();
        else {
          video.addEventListener('loadeddata', begin, { once: true });
          video.load();
        }
      });
    };

    state.getSource = (targetT) => {
      if (state.frames.length > 0) {
        let lo = 0, hi = state.frames.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (state.frames[mid].t < targetT) lo = mid + 1;
          else hi = mid;
        }
        if (lo > 0 && Math.abs(state.frames[lo - 1].t - targetT) < Math.abs(state.frames[lo].t - targetT)) lo--;
        return state.frames[lo].img;
      }
      if (state.video.readyState >= 2) {
        if (state.blocked && Math.abs(targetT - state.lastSeek) > 0.06) {
          state.lastSeek = targetT;
          state.video.currentTime = targetT;
        }
        return state.video;
      }
      return null;
    };

    return state;
  }

  const clip1 = makeClipLoader(vid1, C1_DUR, 0.17, 58);
  const clip2 = makeClipLoader(vid2, C2_DUR, 0.15, 50);
  const clip3 = makeClipLoader(vid3, C3_DUR, 0.17, 58);
  const ALL_CLIPS = [clip1, clip2, clip3];

  let decodeStarted = false;
  function updateBadge() {
    if (!loadBadge) return;
    const span = loadBadge.querySelector('span:last-child');
    if (ALL_CLIPS.every((c) => c.done || c.blocked)) {
      loadBadge.classList.add('is-hidden');
      return;
    }
    const got = ALL_CLIPS.reduce((s, c) => s + Math.min(c.estFrames, c.frames.length), 0);
    const tot = ALL_CLIPS.reduce((s, c) => s + c.estFrames, 0);
    const pct = Math.min(99, Math.round((got / Math.max(1, tot)) * 100));
    if (span) span.textContent = `INDEXING 1080P · ${String(pct).padStart(2, '0')}%`;
  }

  function kickDecode() {
    if (decodeStarted) return;
    decodeStarted = true;
    // Sequential decode so CPU/network stays silky smooth on desktop & laptops!
    clip1.start().then(() => clip2.start()).then(() => clip3.start()).then(() => updateBadge());
  }

  /* ------------------------------------------------------------------------
     Cover Renderer + Double Exponential Zoom-Bridge Crossfades
     ------------------------------------------------------------------------ */
  function drawCover(src, alpha, zoomMul) {
    if (!src || alpha <= 0.002) return;
    const sw = src.videoWidth || src.naturalWidth || src.width;
    const sh = src.videoHeight || src.naturalHeight || src.height;
    if (!sw || !sh) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const sc = Math.max(cw / sw, ch / sh) * zoomMul;
    const dw = sw * sc;
    const dh = sh * sc;
    ctx.globalAlpha = alpha;
    ctx.drawImage(src, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);
    ctx.globalAlpha = 1;
  }

  let lastDrawP = -1;
  function drawFrame(p, force = false) {
    const allDone = ALL_CLIPS.every((c) => c.done);
    if (!force && Math.abs(p - lastDrawP) < 0.00035 && allDone) return;
    lastDrawP = p;

    ctx.fillStyle = '#020206';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const t1 = clamp01((p - C1_START) / (C1_END - C1_START)) * C1_DUR;
    const t2 = clamp01((p - C2_START) / (C2_END - C2_START)) * C2_DUR;
    const t3 = clamp01((p - C3_START) / (C3_END - C3_START)) * C3_DUR;

    if (p < C2_START) {
      drawCover(clip1.getSource(t1), 1, 1);
    } else if (p <= C1_END) {
      // Seam 1 -> 2: Burj Earth -> Solar-System Earth (almost 1:1 locked!)
      const k = smoothstep(C2_START, C1_END, p);
      drawCover(clip1.getSource(t1), 1 - k, lerp(1.0, 0.96, k));
      drawCover(clip2.getSource(t2), k, lerp(1.04, 1.0, k));
    } else if (p < C3_START) {
      drawCover(clip2.getSource(t2), 1, 1);
    } else if (p <= C2_END) {
      // Seam 2 -> 3: Milky Way scale bridge (1.00->0.72 / 1.32->1.00!)
      const k = smoothstep(C3_START, C2_END, p);
      drawCover(clip2.getSource(t2), 1 - k, lerp(1.0, 0.72, k));
      drawCover(clip3.getSource(t3), k, lerp(1.32, 1.0, k));
    } else {
      drawCover(clip3.getSource(t3), 1, 1);
    }
  }

  /* ------------------------------------------------------------------------
     Sizing, Cached Metrics, Controls & Render Loop
     ------------------------------------------------------------------------ */
  let sliderW = 400, rulerH = 400;
  let secTop = 0, secTrack = 1;

  let targetP = 0;
  let smoothP = 0;
  let isPlaying = false;
  let isDragging = false;
  let manualOverride = false;
  let isVisible = false;
  let rafId = 0;
  let lastMs = performance.now();

  let activeIdx = -1;
  let lastHudP = -1;
  let lastExpTxt = '', lastSpanTxt = '', lastLightTxt = '';

  function cacheMetrics() {
    secTop = section.getBoundingClientRect().top + window.scrollY;
    secTrack = Math.max(1, section.offsetHeight - window.innerHeight);
    if (slider) sliderW = Math.max(1, slider.getBoundingClientRect().width);
    if (rulerTrack) rulerH = Math.max(1, rulerTrack.getBoundingClientRect().height);
  }

  function resize() {
    const w = Math.max(1, pinEl.clientWidth);
    const h = Math.max(1, pinEl.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    cacheMetrics();
    lastHudP = -1;
    lastDrawP = -1;
    syncHUD(smoothP, true);
    drawFrame(smoothP, true);
  }

  function syncHUD(p, force = false) {
    if (!force && Math.abs(p - lastHudP) < 0.0003) return;
    lastHudP = p;

    if (fillEl) fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
    if (thumbEl) thumbEl.style.transform = `translate3d(${(p * sliderW).toFixed(1)}px, -50%, 0)`;
    if (rulerNeedle) rulerNeedle.style.transform = `translate3d(0, ${((1 - p) * rulerH).toFixed(1)}px, 0)`;

    const logM = logMAt(p);
    const expTxt = p > 0.97 ? '∞' : logM.toFixed(1);
    if (expEl && expTxt !== lastExpTxt) {
      lastExpTxt = expTxt;
      expEl.innerHTML = p > 0.97 ? `∞<span>VOID</span>` : `10<sup>${expTxt}</sup><span>m</span>`;
    }
    const sp = formatDistance(p, logM);
    if (spanEl && sp !== lastSpanTxt) { lastSpanTxt = sp; spanEl.textContent = sp; }
    const lt = formatLightTime(p, logM);
    if (lightEl && lt !== lastLightTxt) { lastLightTxt = lt; lightEl.textContent = lt; }

    let best = 0, bestD = Infinity;
    for (let i = 0; i < MILESTONES.length; i++) {
      const d = Math.abs(p - MILESTONES[i].p);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best !== activeIdx) {
      activeIdx = best;
      const s = MILESTONES[best];
      section.style.setProperty('--cs-rgb', s.rgb);
      if (stageIdxEl) stageIdxEl.textContent = s.idx;
      if (stageTagEl) stageTagEl.textContent = s.tag;
      if (stageNameEl) stageNameEl.textContent = s.name;
      if (stageStatEl) stageStatEl.textContent = s.stat;
      if (stageDescEl) stageDescEl.textContent = s.desc;
    }

    // Highlight closest quick-stop button along bottom bar
    let bestStop = 0, bestSD = Infinity;
    stopBtns.forEach((b, idx) => {
      const d = Math.abs(p - Number(b.dataset.p || 0));
      if (d < bestSD) { bestSD = d; bestStop = idx; }
    });
    stopBtns.forEach((b, idx) => b.classList.toggle('is-active', idx === bestStop));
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

  function syncFromScroll() {
    if (manualOverride || isPlaying || isDragging) return;
    targetP = clamp01((window.scrollY - secTop) / secTrack);
  }
  window.addEventListener('scroll', () => { manualOverride = false; syncFromScroll(); }, { passive: true });
  window.addEventListener('load', () => { cacheMetrics(); syncFromScroll(); }, { once: true });

  function setFromClientX(clientX) {
    if (!slider) return;
    const r = slider.getBoundingClientRect();
    targetP = clamp01((clientX - r.left) / Math.max(1, r.width));
    manualOverride = true;
    isPlaying = false;
    syncPlayBtn();
  }
  if (slider) {
    slider.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.cs-stop')) return;
      isDragging = true;
      setFromClientX(e.clientX);
      slider.setPointerCapture?.(e.pointerId);
    });
    slider.addEventListener('pointermove', (e) => { if (isDragging) setFromClientX(e.clientX); });
    window.addEventListener('pointerup', () => { isDragging = false; });
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { manualOverride = true; targetP = clamp01(targetP + 0.03); }
      if (e.key === 'ArrowLeft') { manualOverride = true; targetP = clamp01(targetP - 0.03); }
    });
  }

  stopBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = Number(btn.dataset.p || 0);
      isPlaying = false;
      syncPlayBtn();
      manualOverride = true;
      targetP = clamp01(p);
    });
  });

  function syncPlayBtn() {
    if (playBtn) playBtn.setAttribute('aria-pressed', String(isPlaying));
    if (playLabel) playLabel.textContent = isPlaying ? 'PAUSE' : 'AUTO-ZOOM';
  }
  playBtn?.addEventListener('click', () => {
    isPlaying = !isPlaying;
    manualOverride = isPlaying;
    syncPlayBtn();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries.some((en) => en.isIntersecting);
      if (isVisible) {
        cacheMetrics();
        syncFromScroll();
        kickDecode();
        startLoop();
      } else {
        stopLoop();
      }
    }, { rootMargin: '900px 0px' }).observe(section);
  } else {
    isVisible = true;
    kickDecode();
    startLoop();
  }

  function tick(ms) {
    rafId = 0;
    if (!isVisible) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
    lastMs = ms;

    if (isPlaying) {
      targetP += dt * 0.044; // silky ~22.7s full Burj Khalifa -> Void cinema ride!
      if (targetP > 1) targetP = 0;
    }

    const diff = targetP - smoothP;
    if (Math.abs(diff) > 0.0003) {
      smoothP += diff * (1 - Math.exp(-(isDragging ? 24 : 8.5) * dt));
    } else {
      smoothP = targetP;
    }

    syncHUD(smoothP);
    drawFrame(smoothP);
  }

  resize();
  window.addEventListener('resize', resize);

  window.__p2Scale = {
    jumpTo: (p) => { manualOverride = true; isPlaying = false; syncPlayBtn(); targetP = smoothP = clamp01(p); syncHUD(smoothP, true); drawFrame(smoothP, true); },
    get status() { return { c1: clip1.frames.length, c2: clip2.frames.length, c3: clip3.frames.length, done: ALL_CLIPS.map((c) => c.done), blocked: ALL_CLIPS.map((c) => c.blocked) }; }
  };
})();
