/* ==========================================================================
   PROJECT P2 — SECTION 02: SOLAR TERMINATOR (ORBITAL INSTRUMENT)
   100% brand-new interactive orbital dial & timeline concept (zero P1 reuse):
   - Fast 1-pass linear decode of assets/earth-terminator.mp4 into lightweight
     JPEG RAM cache (silky 60-120fps forward/backward canvas scrubbing!)
     + automatic graceful live video fallback if autoplay decode is blocked.
   - 3 ways to pilot the sunrise across Earth:
     1. Scroll through the pinned orbital stage
     2. Drag the bottom horizontal Orbital Timeline bar (or use Arrow keys)
     3. Click city meridian stops (Europe -> Cairo -> Arabia -> India -> SE Asia)
        OR toggle AUTO-ORBIT continuous spin!
   - Live dynamic color temperature (--sun-accent shifts amber -> violet -> cyan)
   - Live rotating SVG Azimuth Ring + inclined ISS orbital beacon + Day/Night bar
   ========================================================================== */

(() => {
  const section = document.getElementById('terminator');
  const pinEl = document.getElementById('termPin');
  const canvas = document.getElementById('termCanvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const video = document.getElementById('termVideo');
  const loadBadge = document.getElementById('termLoadBadge');
  const dialRing = document.getElementById('termDialRing');
  const sunMarker = document.getElementById('termSunMarker');
  const issDot = document.getElementById('termIssDot');
  const timeline = document.getElementById('termTimeline');
  const tlFill = document.getElementById('termTlFill');
  const tlThumb = document.getElementById('termTlThumb');
  const playBtn = document.getElementById('termPlayBtn');
  const playLabel = document.getElementById('termPlayLabel');

  const utcEl = document.getElementById('termUtc');
  const phaseEl = document.getElementById('termPhase');
  const angleEl = document.getElementById('termAngle');
  const meridianEl = document.getElementById('termMeridian');
  const cityNameEl = document.getElementById('termCityName');
  const cityCoordEl = document.getElementById('termCityCoord');
  const cityDescEl = document.getElementById('termCityDesc');
  const cityTempEl = document.getElementById('termCityTemp');
  const nightBar = document.getElementById('termNightBar');
  const dayBar = document.getElementById('termDayBar');
  const nightPctEl = document.getElementById('termNightPct');
  const dayPctEl = document.getElementById('termDayPct');
  const cityBtns = Array.from(document.querySelectorAll('.term-stop'));

  // Split SOLAR / TERMINATOR into individual letters for live sunrise wave + hover glow!
  const termSolidChars = [];
  const termHollowChars = [];
  document.querySelectorAll('[data-split="term"]').forEach((el) => {
    const txt = el.textContent || '';
    el.textContent = '';
    const targetArr = el.classList.contains('tt-solid') ? termSolidChars : termHollowChars;
    Array.from(txt).forEach((ch) => {
      const sp = document.createElement('span');
      sp.className = 'ch';
      sp.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(sp);
      targetArr.push(sp);
    });
  });
  const allTermChars = [...termSolidChars, ...termHollowChars];

  // Crisp single-letter orbital decode scramble when active region changes
  const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let scrambleRaf = 0;
  function decodeText(el, finalText) {
    if (!el) return;
    cancelAnimationFrame(scrambleRaf);
    const start = performance.now();
    const dur = 420;
    const step = (now) => {
      const k = Math.min(1, (now - start) / dur);
      const locked = Math.floor(k * finalText.length);
      let out = '';
      for (let i = 0; i < finalText.length; i++) {
        const c = finalText[i];
        if (i < locked || c === ' ' || c === '&') out += c;
        else out += SCRAMBLE_GLYPHS[(Math.floor(now * 0.04) + i * 7) % SCRAMBLE_GLYPHS.length];
      }
      el.textContent = out;
      if (k < 1) scrambleRaf = requestAnimationFrame(step);
      else el.textContent = finalText;
    };
    scrambleRaf = requestAnimationFrame(step);
  }

  // Subtle ambient single-letter spark pulsing softly across SOLAR / TERMINATOR
  let sparkTick = 0;
  setInterval(() => {
    if (!sectionVisible || !allTermChars.length) return;
    const ch = allTermChars[sparkTick % allTermChars.length];
    sparkTick++;
    ch.classList.add('is-spark');
    setTimeout(() => ch.classList.remove('is-spark'), 340);
  }, 980);

  if (!section || !pinEl || !canvas || !ctx || !video) return;

  // Exact coastline timestamps mapped from frame inspection of earth-terminator.mp4 (16s)
  const STOPS = [
    {
      id: 'europe',
      label: 'EUROPE',
      p: 0.06,
      utc: '00:48 UTC',
      meridian: '012° E',
      angle: '−38°',
      phase: 'NIGHTSIDE',
      city: 'Europe & Mediterranean',
      coord: '48.8° N · 012.4° E',
      temp: '−2° C',
      desc: 'Millions of amber city filaments weave across the dark continent beneath thin moonlit cloud strata — hours before the first blue edge of dawn.'
    },
    {
      id: 'cairo',
      label: 'CAIRO',
      p: 0.27,
      utc: '03:22 UTC',
      meridian: '031° E',
      angle: '−08°',
      phase: 'CIVIL TWILIGHT',
      city: 'Nile Delta & Red Sea',
      coord: '30.0° N · 031.2° E',
      temp: '+14° C',
      desc: 'The luminous ribbon of the Nile cuts through obsidian desert as the solar terminator touches the eastern rim — scattering violet into cold cyan.'
    },
    {
      id: 'arabia',
      label: 'ARABIA',
      p: 0.46,
      utc: '05:44 UTC',
      meridian: '055° E',
      angle: '+16°',
      phase: 'DAWN CROSSING',
      city: 'Arabian Peninsula',
      coord: '25.2° N · 055.3° E',
      temp: '+24° C',
      desc: 'Half night, half morning: golden coastal networks meet the razor line of orbital sunrise sweeping westward at 1,670 km/h across the equator.'
    },
    {
      id: 'india',
      label: 'INDIA',
      p: 0.68,
      utc: '07:56 UTC',
      meridian: '078° E',
      angle: '+44°',
      phase: 'DAYLIGHT',
      city: 'Subcontinent & Himalayas',
      coord: '22.6° N · 078.9° E',
      temp: '+29° C',
      desc: 'High cloud decks ignite pure alabaster above the Indian subcontinent while night lamps recede completely behind the atmospheric curvature.'
    },
    {
      id: 'seasia',
      label: 'SE ASIA',
      p: 0.91,
      utc: '10:38 UTC',
      meridian: '104° E',
      angle: '+62°',
      phase: 'SOLAR ZENITH',
      city: 'Bay of Bengal & East Asia',
      coord: '13.7° N · 100.5° E',
      temp: '+31° C',
      desc: 'Full daylight reveals the fragile paper-thin cyan halo protecting seven billion lives inside an infinite dark vacuum.'
    }
  ];

  // Dynamic color interpolation (Amber Night -> Violet Twilight -> Cyan Day)
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function sampleSunRgb(p) {
    // 0.0 -> 0.35: warm gold (255, 194, 102) -> violet (162, 134, 255)
    // 0.35 -> 0.72: violet (162, 134, 255) -> icy cyan (125, 216, 245)
    if (p < 0.35) {
      const t = p / 0.35;
      return [
        Math.round(lerp(255, 162, t)),
        Math.round(lerp(194, 134, t)),
        Math.round(lerp(102, 255, t))
      ];
    }
    const t = clamp01((p - 0.35) / 0.42);
    return [
      Math.round(lerp(162, 125, t)),
      Math.round(lerp(134, 216, t)),
      Math.round(lerp(255, 245, t))
    ];
  }

  /* ------------------------------------------------------------------------
     Canvas Sizing & Aspect-Fit Cover (full globe visible — zero crop!)
     ------------------------------------------------------------------------ */
  let dialW = 500, dialH = 500, tlW = 400;
  function resizeCanvas() {
    const r = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (dialRing?.parentElement) {
      const dr = dialRing.parentElement.getBoundingClientRect();
      dialW = Math.max(1, dr.width);
      dialH = Math.max(1, dr.height);
    }
    if (timeline) {
      tlW = Math.max(1, timeline.getBoundingClientRect().width);
    }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastDrawnIdx = -1;
      drawProgress(smoothP);
    }
    lastHudP = -1;
    applyHUD(smoothP, performance.now(), true);
  }

  function drawContainBlack(src) {
    const cw = canvas.width;
    const ch = canvas.height;
    const sw = src.videoWidth || src.naturalWidth || src.width;
    const sh = src.videoHeight || src.naturalHeight || src.height;
    if (!sw || !sh) return;
    // Fill width cleanly (cover the middle square where the full Earth sphere lives)
    // so zero vertical video seam EVER appears inside the circular orbital dial!
    const scale = Math.max(cw / sw, ch / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(src, dx, dy, dw, dh);
  }

  /* ------------------------------------------------------------------------
     Fast 1-Pass Forward Frame Extractor -> Sorted Compressed JPEG Cache
     ------------------------------------------------------------------------ */
  const frames = [];
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d', { alpha: false });
  const CACHE_W = 450;
  const CACHE_H = 800;
  off.width = CACHE_W;
  off.height = CACHE_H;

  let videoDur = 16.0;
  let decodeStarted = false;
  let decodeDone = false;
  let decodeBlocked = false;
  let lastCapT = -1;
  let lastDrawnIdx = -1;
  let pending = [];

  function setBadge(text, hide = false) {
    if (!loadBadge) return;
    const label = loadBadge.querySelector('span:last-child');
    if (label) label.textContent = text;
    loadBadge.classList.toggle('is-hidden', hide);
  }

  function captureFrame(mediaT) {
    if (lastCapT >= 0 && mediaT - lastCapT < 0.11) return;
    lastCapT = mediaT;
    const clamped = Math.max(0, Math.min(videoDur, mediaT));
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
            let lo = 0, hi = frames.length;
            while (lo < hi) {
              const mid = (lo + hi) >> 1;
              if (frames[mid].t < clamped) lo = mid + 1;
              else hi = mid;
            }
            frames.splice(lo, 0, { t: clamped, img });
            if (frames.length === 1) drawContainBlack(img);
            resolve();
          };
          img.onerror = () => { URL.revokeObjectURL(url); resolve(); };
          img.src = url;
        }, 'image/jpeg', 0.80);
      });
      pending.push(p);
    } catch (_) {}
  }

  function startDecode() {
    if (decodeStarted) return;
    decodeStarted = true;
    video.muted = true;
    video.playsInline = true;
    setBadge('INDEXING ORBIT · 00%');

    const finish = () => {
      if (decodeDone) return;
      decodeDone = true;
      video.pause();
      Promise.all(pending).then(() => {
        frames.sort((a, b) => a.t - b.t);
        pending = [];
        lastDrawnIdx = -1;
        drawProgress(smoothP);
        setBadge(`${frames.length} ORBIT FRAMES`, true);
      });
    };

    const begin = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) videoDur = video.duration;
      video.currentTime = 0;
      video.playbackRate = 2.0;

      const onVfc = (_, meta) => {
        if (decodeDone) return;
        const t = meta?.mediaTime ?? video.currentTime;
        captureFrame(t);
        const pct = Math.min(99, Math.round((t / Math.max(0.1, videoDur)) * 100));
        setBadge(`INDEXING ORBIT · ${String(pct).padStart(2, '0')}%`);
        if (video.ended || t >= videoDur - 0.08) { finish(); return; }
        if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(onVfc);
      };

      if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(onVfc);
      else {
        const poll = setInterval(() => {
          if (decodeDone || video.ended) { clearInterval(poll); finish(); return; }
          captureFrame(video.currentTime);
        }, 85);
      }

      video.addEventListener('ended', finish, { once: true });
      video.play().catch(() => {
        // Real live-video fallback if muted autoplay is blocked by browser policy
        decodeBlocked = true;
        setBadge('', true);
      });
    };

    if (video.readyState >= 2) begin();
    else {
      video.addEventListener('loadeddata', begin, { once: true });
      video.load();
    }
  }

  function findFrame(targetT) {
    const n = frames.length;
    if (!n) return -1;
    let lo = 0, hi = n - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].t < targetT) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0 && Math.abs(frames[lo - 1].t - targetT) < Math.abs(frames[lo].t - targetT)) return lo - 1;
    return lo;
  }

  let lastSeekT = -1;
  function drawProgress(p) {
    if (frames.length > 0) {
      const idx = findFrame(p * videoDur);
      if (idx >= 0 && (idx !== lastDrawnIdx || !decodeDone)) {
        lastDrawnIdx = idx;
        drawContainBlack(frames[idx].img);
      }
    } else if (decodeBlocked && video.readyState >= 2) {
      const targetT = p * videoDur;
      if (Math.abs(targetT - lastSeekT) > 0.06) {
        lastSeekT = targetT;
        video.currentTime = targetT;
      }
      drawContainBlack(video);
    }
  }

  /* ------------------------------------------------------------------------
     State, Scroll Binding, Manual Scrubbing & Auto-Orbit Play Mode
     ------------------------------------------------------------------------ */
  let targetP = 0.04;
  let smoothP = 0.04;
  let isPlaying = false;
  let isDragging = false;
  let manualOverride = false;
  let sectionVisible = false;
  let activeStopIdx = -1;
  let lastHudP = -1;
  let lastDayPct = -1;
  let rafId = 0;
  let lastMs = performance.now();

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

  function updateIss(p, ms) {
    if (!issDot) return;
    const orbitA = ms * 0.00055 + p * 4.2;
    const ix = (0.5 + Math.cos(orbitA) * 0.40) * dialW;
    const iy = (0.5 + Math.sin(orbitA) * 0.18) * dialH;
    issDot.style.transform = `translate3d(${ix.toFixed(1)}px, ${iy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    issDot.style.opacity = Math.sin(orbitA) < -0.15 ? '0.32' : '1';
  }

  function applyHUD(p, ms, force = false) {
    updateIss(p, ms);
    if (!force && Math.abs(p - lastHudP) < 0.00025) return;
    lastHudP = p;

    const [r, g, b] = sampleSunRgb(p);
    section.style.setProperty('--sun-rgb', `${r}, ${g}, ${b}`);
    section.style.setProperty('--sun-prog', p.toFixed(4));

    // Timeline bar (pure GPU transforms — zero layout reflow!)
    if (tlFill) tlFill.style.transform = `scaleX(${p.toFixed(4)})`;
    if (tlThumb) tlThumb.style.transform = `translate3d(${(p * tlW).toFixed(1)}px, -50%, 0)`;

    // Rotating SVG orbital compass + Sun marker orbiting globe perimeter
    if (dialRing) dialRing.style.transform = `rotate(${(p * 180 - 90).toFixed(2)}deg)`;
    if (sunMarker) {
      const angRad = (p * Math.PI * 1.15) - Math.PI * 0.92;
      const sx = (0.5 + Math.cos(angRad) * 0.44) * dialW;
      const sy = (0.5 + Math.sin(angRad) * 0.44) * dialH;
      sunMarker.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }

    // Day / Night Terminator Balance Meter (only update when integer % changes)
    const dayPct = Math.round(14 + p * 74);
    if (dayPct !== lastDayPct) {
      lastDayPct = dayPct;
      const nightPct = 100 - dayPct;
      if (nightBar) nightBar.style.width = `${nightPct}%`;
      if (dayBar) dayBar.style.width = `${dayPct}%`;
      if (nightPctEl) nightPctEl.textContent = `${nightPct}%`;
      if (dayPctEl) dayPctEl.textContent = `${dayPct}%`;
    }

    // Live single-letter sunrise wave across SOLAR & TERMINATOR synced to globe rotation!
    [termSolidChars, termHollowChars].forEach((list) => {
      const n = Math.max(1, list.length);
      list.forEach((sp, idx) => {
        const pos = (idx + 0.5) / n;
        // lit = 1 behind sunrise terminator, 0 ahead in nightside
        const lit = clamp01((p - (pos - 0.14)) / 0.22);
        // edge = intense peak right on the exact active letter crossing dawn!
        const distEdge = Math.abs(p - pos);
        const edge = Math.exp(-distEdge * distEdge * 72);
        sp.style.setProperty('--ch-lit', lit.toFixed(3));
        sp.style.setProperty('--ch-edge', edge.toFixed(3));
      });
    });

    // Nearest stop metadata crossfade
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < STOPS.length; i++) {
      const d = Math.abs(p - STOPS[i].p);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best !== activeStopIdx) {
      activeStopIdx = best;
      const s = STOPS[best];
      if (utcEl) utcEl.textContent = s.utc;
      if (phaseEl) phaseEl.textContent = s.phase;
      if (angleEl) angleEl.textContent = s.angle;
      if (meridianEl) meridianEl.textContent = s.meridian;
      if (cityNameEl) decodeText(cityNameEl, s.city);
      if (cityCoordEl) cityCoordEl.textContent = s.coord;
      if (cityTempEl) cityTempEl.textContent = s.temp;
      if (cityDescEl) cityDescEl.textContent = s.desc;
      cityBtns.forEach((btn, idx) => btn.classList.toggle('is-active', idx === best));
    }
  }

  // Scroll-linked progress inside the tall sticky track
  function syncFromScroll() {
    if (manualOverride || isPlaying || isDragging) return;
    const rect = section.getBoundingClientRect();
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    if (rect.top <= window.innerHeight && rect.bottom >= 0) {
      targetP = clamp01(-rect.top / scrollable);
    }
  }
  window.addEventListener('scroll', () => {
    manualOverride = false;
    syncFromScroll();
  }, { passive: true });

  // Interactive Horizontal Timeline Dragging
  function setFromClientX(clientX) {
    if (!timeline) return;
    const r = timeline.getBoundingClientRect();
    targetP = clamp01((clientX - r.left) / Math.max(1, r.width));
    manualOverride = true;
    isPlaying = false;
    syncPlayBtn();
  }

  if (timeline) {
    timeline.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.term-stop')) return;
      isDragging = true;
      setFromClientX(e.clientX);
      timeline.setPointerCapture?.(e.pointerId);
    });
    timeline.addEventListener('pointermove', (e) => {
      if (isDragging) setFromClientX(e.clientX);
    });
    window.addEventListener('pointerup', () => { isDragging = false; });
    timeline.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { manualOverride = true; targetP = clamp01(targetP + 0.05); }
      if (e.key === 'ArrowLeft') { manualOverride = true; targetP = clamp01(targetP - 0.05); }
    });
  }

  // Click city meridian stop buttons -> glide smoothly to that sunrise!
  cityBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stopIdx);
      const stop = STOPS[idx];
      if (!stop) return;
      isPlaying = false;
      syncPlayBtn();
      manualOverride = true;
      targetP = stop.p;
    });
  });

  function syncPlayBtn() {
    if (playBtn) playBtn.setAttribute('aria-pressed', String(isPlaying));
    if (playLabel) playLabel.textContent = isPlaying ? 'PAUSE' : 'AUTO-ORBIT';
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      manualOverride = isPlaying;
      syncPlayBtn();
    });
  }

  // Kick off background frame decode once section approaches viewport (or idle after Hero boots!)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      sectionVisible = entries.some((en) => en.isIntersecting);
      if (sectionVisible) {
        startDecode();
        startLoop();
      } else {
        stopLoop();
      }
    }, { rootMargin: '600px 0px' }).observe(section);
  } else {
    sectionVisible = true;
    startDecode();
    startLoop();
  }

  // Also pre-decode during browser idle after Hero settles so scrolling straight down is instant
  window.addEventListener('load', () => {
    const kick = () => ('requestIdleCallback' in window ? requestIdleCallback(startDecode, { timeout: 2500 }) : startDecode());
    setTimeout(kick, 1800);
  }, { once: true });

  // Main silky render loop (frame-rate-independent & zero idle CPU!)
  function tick(ms) {
    rafId = 0;
    if (!sectionVisible) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
    lastMs = ms;

    if (isPlaying) {
      targetP += dt * 0.068; // ~14.7s full orbit cycle
      if (targetP > 1) targetP -= 1;
    }

    const diff = targetP - smoothP;
    if (Math.abs(diff) > 0.0003) {
      const k = 1 - Math.exp(-(isDragging ? 26 : 9.2) * dt);
      smoothP += diff * k;
    } else {
      smoothP = targetP;
    }

    applyHUD(smoothP, ms);
    drawProgress(smoothP);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  applyHUD(smoothP, performance.now(), true);

  window.__p2Term = {
    jumpTo(p) { manualOverride = true; isPlaying = false; syncPlayBtn(); targetP = smoothP = clamp01(p); applyHUD(p, performance.now(), true); drawProgress(p); },
    get frameCount() { return frames.length; },
    get decodeDone() { return decodeDone; }
  };
})();
