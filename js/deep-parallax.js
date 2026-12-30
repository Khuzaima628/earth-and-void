/* ==========================================================================
   PROJECT P2 — SECTION 05: DEEP SPACE ATLAS (4-PLATE STACKED 3D PARALLAX)
   Long 480vh sticky scroll journey where each new 16:9 space world literally
   glides UP right over the previous world while the previous plate scales down
   and recedes into shadow — paired with giant parallax typography, subtle 3D
   mouse tilt, velocity-reactive star dust, and clickable 4-plate rail!
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('saturnParallax');
  const pinEl = document.getElementById('dpPin');
  const fgCanvas = document.getElementById('dpFgCanvas');
  const fgCtx = fgCanvas ? fgCanvas.getContext('2d') : null;
  const depthFill = document.getElementById('dpDepthFill');
  const distEl = document.getElementById('dpDistVal');
  const idxEl = document.getElementById('dpIdxVal');
  const zEl = document.getElementById('dpZVal');
  const stageLbl = document.getElementById('dpStageLbl');
  const dotBtns = Array.from(document.querySelectorAll('.dp-dot'));

  const PLATES = [
    { el: document.getElementById('dpPlate0'), word: document.getElementById('dpWord0'), img: document.getElementById('dpImg0'), name: 'SATURN · RING PLANE', dist: '9.58 AU', rgb: '242, 223, 168', enter: 0.0, hold: 0.22 },
    { el: document.getElementById('dpPlate1'), word: document.getElementById('dpWord1'), img: document.getElementById('dpImg1'), name: 'NEBULA · STELLAR PILLARS', dist: '6,500 LY', rgb: '176, 148, 255', enter: 0.24, hold: 0.48 },
    { el: document.getElementById('dpPlate2'), word: document.getElementById('dpWord2'), img: document.getElementById('dpImg2'), name: 'ECLIPSE · EARTH LIMB', dist: '1.00 AU', rgb: '134, 216, 240', enter: 0.50, hold: 0.74 },
    { el: document.getElementById('dpPlate3'), word: document.getElementById('dpWord3'), img: document.getElementById('dpImg3'), name: 'GALAXY · DEEP FIELD', dist: '105,700 LY', rgb: '214, 226, 255', enter: 0.76, hold: 1.0 }
  ];

  if (!section || !pinEl || !fgCanvas) return;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  // Split giant display titles (SATURN / NEBULA / ECLIPSE / GALAXY) & footer
  // into individual blazing hoverable letters w/ neighbor flare!
  function attachBlazeLetters(el) {
    if (!el) return;
    const raw = el.textContent || '';
    el.textContent = '';
    const spans = Array.from(raw).map((c) => {
      const sp = document.createElement('span');
      sp.className = 'ch';
      sp.textContent = c === ' ' ? '\u00A0' : c;
      el.appendChild(sp);
      return sp;
    });
    spans.forEach((sp, i) => {
      sp.addEventListener('pointerenter', () => {
        sp.classList.add('is-blaze');
        spans[i - 1]?.classList.add('is-near');
        spans[i + 1]?.classList.add('is-near');
      });
      sp.addEventListener('pointerleave', () => {
        sp.classList.remove('is-blaze');
        spans[i - 1]?.classList.remove('is-near');
        spans[i + 1]?.classList.remove('is-near');
      });
    });
  }
  PLATES.forEach((pl) => attachBlazeLetters(pl.word));
  document.querySelectorAll('#sfTitle > span').forEach(attachBlazeLetters);

  // Global top scroll progress hairline + cached active chapter highlight (01-07) + keys 1-7
  // Cached offsets + rAF throttle = ZERO forced layout reads on every raw wheel tick!
  const globalBar = document.getElementById('globalBar');
  const navLinks = Array.from(document.querySelectorAll('#hudChapters a'));
  const chapterIds = ['hero', 'terminator', 'blackHole', 'solarSystem', 'saturnParallax', 'cosmicScale', 'resonance'];
  const sfYear = document.getElementById('sfYear');
  if (sfYear) sfYear.textContent = String(new Date().getFullYear());

  let cachedScrollMax = 1;
  let cachedChapterTops = [];
  let cachedSectionTop = 0;
  let cachedSectionTrack = 1;
  let targetP = 0;
  let navRaf = 0;
  let lastActiveNav = -1;

  function cacheMetrics() {
    cachedScrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    cachedChapterTops = chapterIds.map((id) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
    });
    cachedSectionTop = section.getBoundingClientRect().top + window.scrollY;
    cachedSectionTrack = Math.max(1, section.offsetHeight - window.innerHeight);
  }

  function syncGlobalNavNow() {
    navRaf = 0;
    const y = window.scrollY;
    if (globalBar) globalBar.style.transform = `scaleX(${clamp01(y / cachedScrollMax).toFixed(4)})`;
    const probe = y + window.innerHeight * 0.45;
    let active = 0;
    for (let i = 0; i < cachedChapterTops.length; i++) {
      if (cachedChapterTops[i] <= probe) active = i;
    }
    if (active !== lastActiveNav) {
      lastActiveNav = active;
      navLinks.forEach((a, i) => a.classList.toggle('is-active', i === active));
    }
    targetP = clamp01((y - cachedSectionTop) / cachedSectionTrack);
  }

  function onScroll() {
    if (!navRaf) navRaf = requestAnimationFrame(syncGlobalNavNow);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', () => { cacheMetrics(); syncGlobalNavNow(); }, { once: true });
  cacheMetrics();
  syncGlobalNavNow();

  window.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '7') {
      const el = document.getElementById(chapterIds[Number(e.key) - 1]);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  let vw = Math.max(1, pinEl.clientWidth);
  let vh = Math.max(1, pinEl.clientHeight);
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let motes = [];

  function seedMotes() {
    motes = Array.from({ length: 64 }, () => {
      const z = 0.25 + Math.random() * 1.45;
      return {
        x: Math.random() * vw,
        y: Math.random() * vh,
        size: 0.7 + Math.pow(z, 1.35) * 1.9,
        z,
        vx: (Math.random() - 0.5) * 0.22 * z,
        a: 0.22 + Math.min(0.68, z * 0.36),
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.36
      };
    });
  }

  function resize() {
    vw = Math.max(1, pinEl.clientWidth);
    vh = Math.max(1, pinEl.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    fgCanvas.width = Math.max(1, Math.round(vw * dpr));
    fgCanvas.height = Math.max(1, Math.round(vh * dpr));
    seedMotes();
    cacheMetrics();
    lastAppliedP = -1;
  }

  let smoothP = 0;
  let lastP = 0;
  let vel = 0;
  let mx = 0, my = 0, tx = 0, ty = 0;
  let isVisible = false;
  let activeIdx = -1;
  let lastAppliedP = -1;
  let lastMx = -9, lastMy = -9;
  let lastZTxt = '';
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

  function syncScroll() {
    targetP = clamp01((window.scrollY - cachedSectionTop) / cachedSectionTrack);
  }

  section.addEventListener('pointermove', (e) => {
    const r = pinEl.getBoundingClientRect();
    tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
  }, { passive: true });
  section.addEventListener('pointerleave', () => { tx = 0; ty = 0; });

  // Click right-edge dot rail to jump smoothly to any of the 4 plates
  const STOP_PS = [0.06, 0.36, 0.62, 0.90];
  dotBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      cacheMetrics();
      window.scrollTo({ top: cachedSectionTop + cachedSectionTrack * STOP_PS[idx], behavior: 'smooth' });
    });
  });

  function drawMotes(p, curVel, ms) {
    if (!fgCtx) return;
    const t = ms * 0.001;
    fgCtx.clearRect(0, 0, fgCanvas.width, fgCanvas.height);
    const streak = Math.min(34, Math.abs(curVel) * 1100);

    for (const m of motes) {
      m.x += m.vx;
      if (m.x < -20) m.x = vw + 20;
      if (m.x > vw + 20) m.x = -20;

      const pyRaw = (m.y - p * vh * m.z * 0.95 + my * -32 * m.z) % vh;
      const y = (pyRaw + vh) % vh;
      const x = ((m.x + mx * -38 * m.z) % vw + vw) % vw;
      const tw = 0.65 + 0.35 * Math.sin(t * 1.8 + m.phase);
      const a = m.a * tw;

      if (streak > 2.4) {
        fgCtx.strokeStyle = m.warm ? `rgba(255, 224, 152, ${(a * 0.55).toFixed(3)})` : `rgba(196, 228, 255, ${(a * 0.55).toFixed(3)})`;
        fgCtx.lineWidth = Math.max(0.8, m.size * 0.65) * dpr;
        fgCtx.beginPath();
        fgCtx.moveTo(x * dpr, y * dpr);
        fgCtx.lineTo(x * dpr, (y + Math.sign(curVel) * streak * m.z) * dpr);
        fgCtx.stroke();
      } else {
        fgCtx.fillStyle = m.warm ? `rgba(255, 224, 152, ${a.toFixed(3)})` : `rgba(216, 232, 255, ${a.toFixed(3)})`;
        fgCtx.beginPath();
        fgCtx.arc(x * dpr, y * dpr, m.size * dpr, 0, Math.PI * 2);
        fgCtx.fill();
      }
    }
  }

  function applyStack(p, force = false) {
    if (!force && Math.abs(p - lastAppliedP) < 0.00015 && Math.abs(mx - lastMx) < 0.001 && Math.abs(my - lastMy) < 0.001) return;
    lastAppliedP = p;
    lastMx = mx;
    lastMy = my;

    // Stacked overlapping curtains: Plate 0 fills base; Plates 1, 2, 3 rise UP over the one below!
    const windows = [
      { riseStart: -0.2, riseEnd: 0.0, coverStart: 0.22, coverEnd: 0.34 },
      { riseStart: 0.22, riseEnd: 0.34, coverStart: 0.48, coverEnd: 0.60 },
      { riseStart: 0.48, riseEnd: 0.60, coverStart: 0.74, coverEnd: 0.86 },
      { riseStart: 0.74, riseEnd: 0.86, coverStart: 1.2, coverEnd: 1.4 }
    ];

    let curActive = 0;
    PLATES.forEach((pl, i) => {
      if (!pl.el) return;
      const w = windows[i];
      const rise = i === 0 ? 1 : smoothstep(w.riseStart, w.riseEnd, p);
      const cover = i === 3 ? 0 : smoothstep(w.coverStart, w.coverEnd, p);
      const hidden = rise <= 0.002 || (i < 3 && cover >= 0.999);

      if (rise > 0.45) curActive = i;

      if (hidden) {
        pl.el.style.visibility = 'hidden';
        pl.el.style.opacity = '0';
        return;
      }

      pl.el.style.visibility = 'visible';
      // Incoming plate glides smoothly UP from +100% -> 0%; retreating plate gently drifts UP -7%!
      const yPct = (1 - rise) * 102 - cover * 7;
      const scale = 1.0 - cover * 0.06;
      const dim = 1.0 - cover * 0.48;
      pl.el.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      pl.el.style.opacity = '1';

      // Pure compositor opacity dimming over #020206 (ZERO filter: brightness GPU pass!)
      if (pl.img) {
        const localHold = clamp01((p - w.riseEnd) / Math.max(0.1, w.coverEnd - w.riseEnd));
        const imgScale = (1.06 + localHold * 0.12) * scale;
        const imgY = (localHold - 0.5) * -36 + my * -18;
        const imgX = mx * -22;
        pl.img.style.transform = `translate3d(${imgX.toFixed(1)}px, ${imgY.toFixed(1)}px, 0) scale(${imgScale.toFixed(3)})`;
        pl.img.style.opacity = dim.toFixed(3);
      }

      // Giant hollow word floats faster in counter-parallax above each world!
      if (pl.word) {
        const local = clamp01((p - w.riseStart) / Math.max(0.12, w.coverEnd - w.riseStart));
        const wy = (0.5 - local) * 90 + my * -28;
        const wx = (local - 0.5) * 40 + mx * -32;
        pl.word.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
      }
    });

    if (curActive !== activeIdx) {
      activeIdx = curActive;
      const ap = PLATES[curActive];
      section.style.setProperty('--dp-rgb', ap.rgb);
      if (stageLbl) stageLbl.textContent = ap.name;
      if (distEl) distEl.textContent = ap.dist;
      if (idxEl) idxEl.textContent = `0${curActive + 1} / 04`;
      dotBtns.forEach((d, idx) => d.classList.toggle('is-active', idx === curActive));
    }

    if (depthFill) depthFill.style.transform = `scaleX(${p.toFixed(4)})`;
    if (zEl) {
      const zStr = `Z +${Math.round(p * 1200)}`;
      if (zStr !== lastZTxt) { lastZTxt = zStr; zEl.textContent = zStr; }
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries.some((en) => en.isIntersecting);
      if (isVisible) { syncScroll(); startLoop(); }
      else stopLoop();
    }, { rootMargin: '200px 0px' }).observe(section);
  } else {
    isVisible = true;
    startLoop();
  }

  function tick(ms) {
    rafId = 0;
    if (!isVisible) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
    lastMs = ms;

    const kP = 1 - Math.exp(-8.6 * dt);
    const kM = 1 - Math.exp(-5.0 * dt);
    smoothP += (targetP - smoothP) * kP;
    vel = ((smoothP - lastP) / Math.max(0.008, dt)) * 0.016;
    lastP = smoothP;

    mx += (tx - mx) * kM;
    my += (ty - my) * kM;

    applyStack(smoothP);
    if (!prefersReduced) drawMotes(smoothP, vel, ms);
  }

  resize();
  syncScroll();
  applyStack(smoothP, true);
  window.addEventListener('resize', resize);

  window.__p2Deep = { setProgress: (p) => { targetP = smoothP = clamp01(p); applyStack(smoothP, true); } };
})();
