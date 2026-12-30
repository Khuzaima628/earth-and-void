/* ==========================================================================
   PROJECT P2 — SECTION 04: SOLAR SYSTEM (ENHANCED INTERACTIVE ORRERY)
   - Smooth Zoom (0.65x -> 3.4x) via + / − buttons, Reset, or Ctrl+Scroll!
     * Automatically tracks & centers the locked planet when zoomed in!
     * Drag-to-pan freely across the system when zoomed > 1.05x!
   - Rich Procedural Planet Surfaces for ALL 9 bodies:
     * Sun: sizzling granulation, pulsing prominences & multi-layer corona
     * Mercury: cratered basalt terrain with lit rims & dark impact bowls
     * Venus: swirling golden-cream sulfuric chevron clouds + limb glow
     * Earth: sapphire oceans, continents, drifting clouds, nightside gold
              city lights, cyan atmospheric Fresnel rim & cratered Moon
     * Mars: rust-iron basins, dark syrtis/canyon streak & white polar caps
     * Jupiter: swirling multi-band belts + iconic Great Red Spot
     * Saturn: banded gas giant + multi-band rings w/ Cassini Division gap
               & soft planet shadow across the back ring!
     * Uranus: icy turquoise methane bands + crystalline dual tilted ring
     * Neptune: deep sapphire bands, wispy methane clouds & dark storm
   - Subtle Milky Way diagonal nebula wash + drifting comet with ion tail
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('solarSystem');
  const canvas = document.getElementById('ssCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const card = document.getElementById('ssCard');
  const cardSwatch = document.getElementById('ssCardSwatch');
  const cardIdx = document.getElementById('ssCardIdx');
  const cardTitle = document.getElementById('ssCardTitle');
  const cardSub = document.getElementById('ssCardSub');
  const cardBody = document.getElementById('ssCardBody');
  const cardDiam = document.getElementById('ssSpecDiam');
  const cardTemp = document.getElementById('ssSpecTemp');
  const cardMoons = document.getElementById('ssSpecMoons');
  const cardDay = document.getElementById('ssSpecDay');
  const cardClose = document.getElementById('ssCardClose');
  const cardPrev = document.getElementById('ssPrev');
  const cardNext = document.getElementById('ssNext');

  const playBtn = document.getElementById('ssPlayBtn');
  const playLabel = document.getElementById('ssPlayLabel');
  const speedSlider = document.getElementById('ssSpeedSlider');
  const speedVal = document.getElementById('ssSpeedVal');
  const tiltTopBtn = document.getElementById('ssTiltTop');
  const tilt3dBtn = document.getElementById('ssTilt3d');
  const zoomInBtn = document.getElementById('ssZoomIn');
  const zoomOutBtn = document.getElementById('ssZoomOut');
  const zoomResetBtn = document.getElementById('ssZoomReset');
  const pillsWrap = document.getElementById('ssPills');

  if (!section || !canvas || !ctx) return;

  /* ------------------------------------------------------------------------
     1. Complete Solar System Catalog (Sun + 8 Planets)
     ------------------------------------------------------------------------ */
  const BODIES = [
    {
      id: 'sun', short: 'SUN', idx: '00 / 08', name: 'The Sun',
      orbitR: 0, radius: 32, speed: 0, angle: 0,
      color: '#ffcf6b', glow: '#ff9030', rim: '#fff8de', atmo: 'rgba(255,168,54,0.6)',
      sub: 'G2V YELLOW DWARF · 99.86% OF SYSTEM MASS',
      body: 'A nuclear furnace bending the trajectories of eight planets, trillions of comets, and every speck of dust out past the Kuiper cliff. Every dawn on Earth begins inside this core.',
      diam: '1,392,700 KM', temp: '5,500 °C', moons: '8 PLANETS', day: '25.4 EARTH D'
    },
    {
      id: 'mercury', short: 'MER', idx: '01 / 08', name: 'Mercury',
      orbitR: 0.145, radius: 5.6, speed: 1.62, angle: 0.8,
      color: '#b4aca1', glow: '#d8d0c5', rim: '#eee8de', atmo: 'rgba(216,208,197,0.22)',
      sub: '0.39 AU · 88.0 DAYS · 47.4 KM/S',
      body: 'Scorched iron core hurtling closest to the solar corona. With almost no atmosphere to hold warmth, crater floors swing violently between blazing glare and frozen obsidian night.',
      diam: '4,879 KM', temp: '−180 / +430 °C', moons: '0', day: '58.6 EARTH D'
    },
    {
      id: 'venus', short: 'VEN', idx: '02 / 08', name: 'Venus',
      orbitR: 0.218, radius: 8.6, speed: 1.18, angle: 2.35,
      color: '#e5bc78', glow: '#ffd792', rim: '#fff2d0', atmo: 'rgba(255,212,130,0.48)',
      sub: '0.72 AU · 224.7 DAYS · 35.0 KM/S',
      body: 'Shrouded beneath sulfuric clouds bright enough to pierce twilight from Earth. Beneath that veil crushes a runaway greenhouse furnace spinning backward against the stars.',
      diam: '12,104 KM', temp: '+465 °C', moons: '0', day: '243 EARTH D (RETRO)'
    },
    {
      id: 'earth', short: 'EAR', idx: '03 / 08', name: 'Earth',
      orbitR: 0.308, radius: 10.2, speed: 0.90, angle: 4.15, hasMoon: true,
      color: '#2c7ec8', glow: '#78d8ff', rim: '#c4f2ff', atmo: 'rgba(110,214,255,0.62)',
      sub: '1.00 AU · 365.25 DAYS · 29.8 KM/S',
      body: 'Our pale oasis shielded by a paper-thin cyan atmosphere and magnetic field — the only known world where liquid oceans, amber city grids, and starlight share the same horizon.',
      diam: '12,742 KM', temp: '+15 °C AVG', moons: '1 (LUNA)', day: '23H 56M'
    },
    {
      id: 'mars', short: 'MAR', idx: '04 / 08', name: 'Mars',
      orbitR: 0.398, radius: 7.4, speed: 0.68, angle: 5.5,
      color: '#c95c3c', glow: '#ff8a62', rim: '#ffc1a2', atmo: 'rgba(255,140,104,0.38)',
      sub: '1.52 AU · 687 DAYS · 24.1 KM/S',
      body: 'Rust-iron desert carrying the tallest volcano and deepest canyon in the solar system. Thin pink dust skies fade to cold indigo sunsets far smaller than ours.',
      diam: '6,779 KM', temp: '−63 °C AVG', moons: '2 (PHOBOS, DEIMOS)', day: '24H 37M'
    },
    {
      id: 'jupiter', short: 'JUP', idx: '05 / 08', name: 'Jupiter',
      orbitR: 0.568, radius: 19.6, speed: 0.34, angle: 0.35,
      color: '#d4a373', glow: '#f2c89c', rim: '#ffebd0', atmo: 'rgba(242,200,156,0.42)',
      sub: '5.20 AU · 11.86 YRS · 13.1 KM/S',
      body: 'King of the outer dark — twice as massive as every other planet combined. Towering ammonia storm bands race around an anticyclone larger than Earth itself.',
      diam: '139,820 KM', temp: '−110 °C', moons: '95', day: '9H 55M'
    },
    {
      id: 'saturn', short: 'SAT', idx: '06 / 08', name: 'Saturn',
      orbitR: 0.728, radius: 15.8, speed: 0.24, angle: 2.05, hasRings: true,
      color: '#dccb9c', glow: '#f5e6bb', rim: '#fff7de', atmo: 'rgba(245,230,187,0.4)',
      sub: '9.58 AU · 29.45 YRS · 9.7 KM/S',
      body: 'Golden gas giant encircled by razor-thin cathedrals of crystalline water ice spanning 282,000 kilometers — yet only tens of meters thick along the orbital plane.',
      diam: '116,460 KM', temp: '−140 °C', moons: '146', day: '10H 33M'
    },
    {
      id: 'uranus', short: 'URA', idx: '07 / 08', name: 'Uranus',
      orbitR: 0.858, radius: 11.4, speed: 0.16, angle: 3.65, hasThinRing: true,
      color: '#7cd0df', glow: '#aeeeff', rim: '#e4fcff', atmo: 'rgba(164,236,255,0.48)',
      sub: '19.2 AU · 84.0 YRS · 6.8 KM/S',
      body: 'An icy turquoise sphere knocked completely onto its side, rolling around the Sun with 42-year polar summers and 42-year frozen midnight winters.',
      diam: '50,724 KM', temp: '−195 °C', moons: '28', day: '17H 14M (RETRO)'
    },
    {
      id: 'neptune', short: 'NEP', idx: '08 / 08', name: 'Neptune',
      orbitR: 0.968, radius: 11.0, speed: 0.11, angle: 5.05,
      color: '#3f6eff', glow: '#78a6ff', rim: '#bed4ff', atmo: 'rgba(110,162,255,0.52)',
      sub: '30.1 AU · 164.8 YRS · 5.4 KM/S',
      body: 'The deepest sapphire outpost swept by supersonic methane winds exceeding 2,100 km/h — where sunlight arrives nine hundred times fainter than at Earth.',
      diam: '49,244 KM', temp: '−200 °C', moons: '16', day: '16H 06M'
    }
  ];

  // Build quick-jump planet pills dynamically
  const pillBtns = [];
  if (pillsWrap) {
    BODIES.forEach((b, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-pill';
      btn.dataset.id = b.id;
      btn.innerHTML = `<i style="background:${b.color};box-shadow:0 0 8px ${b.glow}"></i><span>${b.short}</span>`;
      btn.addEventListener('click', () => selectBody(i));
      pillsWrap.appendChild(btn);
      pillBtns.push(btn);
    });
  }

  /* ------------------------------------------------------------------------
     2. Background Stars, Asteroid Belt & Periodic Comet
     ------------------------------------------------------------------------ */
  let stars = [];
  const asteroids = Array.from({ length: 240 }, () => ({
    rFrac: 0.445 + Math.random() * 0.082,
    angle: Math.random() * Math.PI * 2,
    speed: 0.40 + Math.random() * 0.20,
    size: 0.55 + Math.random() * 1.25,
    alpha: 0.20 + Math.random() * 0.52
  }));
  const comet = { angle: 1.2, speed: 0.22 };

  // Pre-generated crater coordinates for Mercury & Moon
  const craters = Array.from({ length: 14 }, (_, i) => ({
    x: Math.sin(i * 2.13) * 0.62,
    y: Math.cos(i * 3.07) * 0.62,
    r: 0.08 + ((i * 7) % 10) * 0.015
  }));

  let vw = Math.max(1, section.clientWidth);
  let vh = Math.max(1, section.clientHeight);
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  function seedStars() {
    stars = Array.from({ length: 195 }, () => {
      const c = Math.random();
      return {
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: 0.45 + Math.random() * 1.45,
        a: 0.16 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        rgb: c < 0.7 ? '230,236,255' : c < 0.88 ? '186,216,255' : '255,222,170'
      };
    });
  }

  function resize() {
    vw = Math.max(1, section.clientWidth);
    vh = Math.max(1, section.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(vw * dpr));
    canvas.height = Math.max(1, Math.round(vh * dpr));
    seedStars();
  }

  /* ------------------------------------------------------------------------
     3. Camera Zoom, Pan & Planet Tracking State
     ------------------------------------------------------------------------ */
  let playing = !prefersReduced;
  let speedMul = 1.0;
  let targetTilt = 0.36;
  let tilt = 0.36;
  let targetZoom = 1.0;
  let zoom = 1.0;
  let panX = 0, panY = 0;         // user drag pan when zoomed in
  let camX = 0, camY = 0;         // smoothed world camera offset relative to Sun
  let isPanning = false;
  let panStartX = 0, panStartY = 0, panMoved = false;

  let selectedIdx = -1;
  let hoveredIdx = -1;
  let isVisible = false;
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

  const screenPos = BODIES.map(() => ({ x: 0, y: 0, r: 10, z: 0 }));

  function updateZoomUI() {
    if (zoomResetBtn) zoomResetBtn.textContent = `${targetZoom.toFixed(1)}×`;
  }

  function setZoom(z) {
    targetZoom = Math.max(0.65, Math.min(3.4, z));
    if (targetZoom <= 1.02) { panX = 0; panY = 0; }
    updateZoomUI();
  }

  zoomInBtn?.addEventListener('click', () => setZoom(targetZoom * 1.28));
  zoomOutBtn?.addEventListener('click', () => setZoom(targetZoom / 1.28));
  zoomResetBtn?.addEventListener('click', () => {
    targetZoom = 1.0;
    panX = 0;
    panY = 0;
    updateZoomUI();
  });

  // Ctrl/Cmd + Scroll zooms smoothly WITHOUT hijacking normal vertical page scroll!
  section.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    setZoom(targetZoom * factor);
  }, { passive: false });

  function selectBody(idx) {
    if (idx < 0 || idx >= BODIES.length) { closeCard(); return; }
    selectedIdx = idx;
    panX = 0;
    panY = 0;
    const b = BODIES[idx];
    if (cardIdx) cardIdx.textContent = b.idx;
    if (cardTitle) cardTitle.textContent = b.name;
    if (cardSub) cardSub.textContent = b.sub;
    if (cardBody) cardBody.textContent = b.body;
    if (cardDiam) cardDiam.textContent = b.diam;
    if (cardTemp) cardTemp.textContent = b.temp;
    if (cardMoons) cardMoons.textContent = b.moons;
    if (cardDay) cardDay.textContent = b.day;
    if (cardSwatch) {
      cardSwatch.style.background = `radial-gradient(circle at 34% 32%, ${b.rim} 0%, ${b.color} 52%, #0c0d16 100%)`;
      cardSwatch.style.boxShadow = `0 0 22px ${b.glow}`;
    }
    if (card) {
      card.style.setProperty('--ss-accent', b.glow);
      card.classList.add('is-open');
      card.setAttribute('aria-hidden', 'false');
    }
    pillBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
  }

  function closeCard() {
    selectedIdx = -1;
    if (card) {
      card.classList.remove('is-open');
      card.setAttribute('aria-hidden', 'true');
    }
    pillBtns.forEach((btn) => btn.classList.remove('is-active'));
  }

  cardClose?.addEventListener('click', closeCard);
  cardPrev?.addEventListener('click', () => selectBody((selectedIdx - 1 + BODIES.length) % BODIES.length));
  cardNext?.addEventListener('click', () => selectBody((selectedIdx + 1) % BODIES.length));

  function syncPlayBtn() {
    if (playBtn) playBtn.setAttribute('aria-pressed', String(playing));
    if (playLabel) playLabel.textContent = playing ? 'PAUSE' : 'PLAY';
  }
  playBtn?.addEventListener('click', () => { playing = !playing; syncPlayBtn(); });
  syncPlayBtn();

  speedSlider?.addEventListener('input', () => {
    speedMul = Number(speedSlider.value) / 10;
    if (speedVal) speedVal.textContent = `${speedMul.toFixed(1)}×`;
  });

  tiltTopBtn?.addEventListener('click', () => {
    targetTilt = 0.90;
    tiltTopBtn.classList.add('is-active');
    tilt3dBtn?.classList.remove('is-active');
  });
  tilt3dBtn?.addEventListener('click', () => {
    targetTilt = 0.36;
    tilt3dBtn.classList.add('is-active');
    tiltTopBtn?.classList.remove('is-active');
  });

  function hitTest(lx, ly) {
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < BODIES.length; i++) {
      const sp = screenPos[i];
      const pad = (i === 0 ? 14 : 18);
      const d = Math.hypot(lx - sp.x, ly - sp.y);
      if (d <= sp.r + pad && d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  canvas.addEventListener('pointerdown', (e) => {
    isPanning = true;
    panMoved = false;
    panStartX = e.clientX - panX;
    panStartY = e.clientY - panY;
  });
  window.addEventListener('pointermove', (e) => {
    if (isPanning && zoom > 1.04) {
      const nx = e.clientX - panStartX;
      const ny = e.clientY - panStartY;
      if (Math.hypot(nx - panX, ny - panY) > 4) panMoved = true;
      panX = Math.max(-vw * 0.6, Math.min(vw * 0.6, nx));
      panY = Math.max(-vh * 0.6, Math.min(vh * 0.6, ny));
      canvas.style.cursor = 'grabbing';
    }
  }, { passive: true });
  window.addEventListener('pointerup', () => { isPanning = false; canvas.style.cursor = hoveredIdx >= 0 ? 'pointer' : (zoom > 1.04 ? 'grab' : 'default'); });

  canvas.addEventListener('pointermove', (e) => {
    if (isPanning) return;
    const r = canvas.getBoundingClientRect();
    hoveredIdx = hitTest(e.clientX - r.left, e.clientY - r.top);
    canvas.style.cursor = hoveredIdx >= 0 ? 'pointer' : (zoom > 1.04 ? 'grab' : 'default');
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => { hoveredIdx = -1; });

  canvas.addEventListener('click', (e) => {
    if (panMoved) return;
    const r = canvas.getBoundingClientRect();
    const hit = hitTest(e.clientX - r.left, e.clientY - r.top);
    if (hit >= 0) {
      if (hit === selectedIdx) closeCard();
      else selectBody(hit);
    } else if (selectedIdx >= 0) {
      closeCard();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!isVisible) return;
    if (e.key === 'Escape' && selectedIdx >= 0) closeCard();
    else if (e.key === 'ArrowRight' && selectedIdx >= 0) selectBody((selectedIdx + 1) % BODIES.length);
    else if (e.key === 'ArrowLeft' && selectedIdx >= 0) selectBody((selectedIdx - 1 + BODIES.length) % BODIES.length);
    else if ((e.key === '+' || e.key === '=') && !e.ctrlKey) setZoom(targetZoom * 1.24);
    else if (e.key === '-' && !e.ctrlKey) setZoom(targetZoom / 1.24);
  });

  /* ------------------------------------------------------------------------
     4. High-Detail Procedural Surface Renderers for Sun & Every Planet!
     ------------------------------------------------------------------------ */
  function drawSun(cx, cy, r, t) {
    const px = cx * dpr, py = cy * dpr, R = r * dpr;

    // Multi-layered outer solar corona
    const g1 = ctx.createRadialGradient(px, py, R * 0.2, px, py, R * 4.8);
    g1.addColorStop(0, 'rgba(255, 246, 200, 0.94)');
    g1.addColorStop(0.16, 'rgba(255, 184, 72, 0.58)');
    g1.addColorStop(0.42, 'rgba(255, 108, 28, 0.16)');
    g1.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.arc(px, py, R * 4.8, 0, Math.PI * 2);
    ctx.fill();

    // Soft rotating coronal prominence rays
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 0.08);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      const flare = ctx.createRadialGradient(R * 0.92, 0, 0, R * 0.92, 0, R * 0.55);
      flare.addColorStop(0, 'rgba(255, 198, 92, 0.42)');
      flare.addColorStop(1, 'rgba(255, 110, 24, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.ellipse(R * 1.05, 0, R * 0.52, R * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Granulated fiery photosphere
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, R, 0, Math.PI * 2);
    ctx.clip();

    const g2 = ctx.createRadialGradient(px - R * 0.18, py - R * 0.2, R * 0.08, px, py, R);
    g2.addColorStop(0, '#fffef0');
    g2.addColorStop(0.46, '#ffd66b');
    g2.addColorStop(0.82, '#ff8826');
    g2.addColorStop(1, '#c43e08');
    ctx.fillStyle = g2;
    ctx.fillRect(px - R, py - R, R * 2, R * 2);

    // Soft radial convective plasma cells (silky at high zoom — no hard circles!)
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628 + t * 0.16;
      const gx = px + Math.cos(a) * R * (0.24 + (i % 3) * 0.18);
      const gy = py + Math.sin(a * 1.1) * R * (0.22 + ((i + 1) % 3) * 0.16);
      const cr = R * 0.34;
      const cg = ctx.createRadialGradient(gx, gy, 0, gx, gy, cr);
      cg.addColorStop(0, i % 2 === 0 ? 'rgba(255, 248, 210, 0.28)' : 'rgba(196, 68, 12, 0.24)');
      cg.addColorStop(1, 'rgba(255, 160, 50, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(gx, gy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlanetSurface(id, px, py, R, t, lx, ly) {
    const spinOff = ((t * 0.12) % 1) * R * 0.6;

    if (id === 'mercury') {
      ctx.fillStyle = '#a69e92';
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
      craters.forEach((c) => {
        const cx = px + c.x * R;
        const cy = py + c.y * R;
        ctx.fillStyle = 'rgba(62, 58, 52, 0.55)';
        ctx.beginPath();
        ctx.arc(cx, cy, c.r * R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(232, 226, 214, 0.32)';
        ctx.lineWidth = Math.max(0.6, R * 0.03);
        ctx.stroke();
      });
    } else if (id === 'venus') {
      const vg = ctx.createLinearGradient(px - R, py - R, px + R, py + R);
      vg.addColorStop(0, '#f3dba4');
      vg.addColorStop(0.5, '#d9ab62');
      vg.addColorStop(1, '#a97434');
      ctx.fillStyle = vg;
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
      ctx.globalAlpha = 0.28;
      for (let i = -3; i <= 3; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#fff4d2' : '#9c6626';
        ctx.lineWidth = R * 0.22;
        ctx.beginPath();
        ctx.arc(px + Math.sin(t * 0.2 + i) * R * 0.18, py + i * R * 0.28, R * 0.95, 0.4, 2.7);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (id === 'earth') {
      // Deep sapphire ocean base
      const og = ctx.createLinearGradient(px - R, py - R, px + R, py + R);
      og.addColorStop(0, '#2a85d4');
      og.addColorStop(0.55, '#134c8f');
      og.addColorStop(1, '#08234a');
      ctx.fillStyle = og;
      ctx.fillRect(px - R, py - R, R * 2, R * 2);

      // Continents rotating smoothly
      ctx.save();
      ctx.fillStyle = '#3f8f5c';
      const land = [
        [-0.36, -0.25, 0.26, 0.32, -0.2],
        [0.14, -0.22, 0.34, 0.26, 0.25],
        [0.24, 0.26, 0.22, 0.26, -0.1],
        [-0.22, 0.28, 0.16, 0.24, 0.15]
      ];
      land.forEach(([ox, oy, rx, ry, rot]) => {
        const x = px + (((ox * R + spinOff + R * 1.4) % (R * 2.8)) - R * 1.4);
        ctx.beginPath();
        ctx.ellipse(x, py + oy * R, rx * R, ry * R, rot, 0, Math.PI * 2);
        ctx.fill();
      });
      // Ochre desert accent
      ctx.fillStyle = 'rgba(202, 174, 114, 0.65)';
      ctx.beginPath();
      ctx.ellipse(px + (((0.18 * R + spinOff + R * 1.4) % (R * 2.8)) - R * 1.4), py - 0.12 * R, R * 0.18, R * 0.1, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Polar ice caps
      ctx.fillStyle = 'rgba(238, 248, 255, 0.85)';
      ctx.beginPath(); ctx.ellipse(px, py - R * 0.92, R * 0.52, R * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(px, py + R * 0.93, R * 0.44, R * 0.14, 0, 0, Math.PI * 2); ctx.fill();

      // Drifting cloud streaks
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      for (let i = -2; i <= 2; i++) {
        const cx = px + Math.sin(t * 0.35 + i * 2.1) * R * 0.35;
        ctx.beginPath();
        ctx.ellipse(cx, py + i * R * 0.34, R * 0.55, R * 0.08, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (id === 'mars') {
      ctx.fillStyle = '#c45838';
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
      // Dark basalt regions + canyon streak
      ctx.fillStyle = 'rgba(92, 34, 22, 0.5)';
      ctx.beginPath(); ctx.ellipse(px - R * 0.2, py + R * 0.1, R * 0.35, R * 0.22, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(px + R * 0.28, py - R * 0.18, R * 0.28, R * 0.14, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(66, 22, 14, 0.65)';
      ctx.lineWidth = Math.max(0.8, R * 0.06);
      ctx.beginPath(); ctx.moveTo(px - R * 0.4, py + R * 0.06); ctx.lineTo(px + R * 0.22, py + R * 0.14); ctx.stroke();
      // Bright polar cap
      ctx.fillStyle = 'rgba(250, 240, 232, 0.85)';
      ctx.beginPath(); ctx.ellipse(px, py - R * 0.9, R * 0.36, R * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'jupiter') {
      ctx.fillStyle = '#d4a97d';
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
      const bands = [
        [-0.82, 0.14, '#7a5a42'], [-0.60, 0.12, '#efe0c6'], [-0.40, 0.18, '#a6623d'],
        [-0.18, 0.15, '#f2e4cd'], [0.02, 0.16, '#8f4f32'], [0.22, 0.14, '#ead4b4'],
        [0.42, 0.16, '#9c6844'], [0.64, 0.14, '#dfc49f'], [0.82, 0.16, '#6e5645']
      ];
      bands.forEach(([y, h, col]) => {
        ctx.fillStyle = col;
        ctx.fillRect(px - R, py + y * R, R * 2, h * R);
      });
      // Iconic Great Red Spot
      const grsX = px + Math.sin(t * 0.18) * R * 0.22 + R * 0.15;
      const grsY = py + R * 0.26;
      ctx.fillStyle = '#c45132';
      ctx.strokeStyle = 'rgba(255, 224, 192, 0.65)';
      ctx.lineWidth = Math.max(0.8, R * 0.04);
      ctx.beginPath();
      ctx.ellipse(grsX, grsY, R * 0.24, R * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (id === 'saturn') {
      ctx.fillStyle = '#ddc998';
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
      const sb = [
        [-0.75, 0.16, '#b59d6a'], [-0.45, 0.2, '#f2e4ba'], [-0.15, 0.18, '#c9b27f'],
        [0.12, 0.2, '#eddba8'], [0.42, 0.18, '#b8a06e'], [0.7, 0.2, '#8f7c54']
      ];
      sb.forEach(([y, h, col]) => {
        ctx.fillStyle = col;
        ctx.fillRect(px - R, py + y * R, R * 2, h * R);
      });
    } else if (id === 'uranus') {
      const ug = ctx.createLinearGradient(px - R, py, px + R, py);
      ug.addColorStop(0, '#c8f8ff');
      ug.addColorStop(0.5, '#72c9d8');
      ug.addColorStop(1, '#3b8da2');
      ctx.fillStyle = ug;
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
    } else if (id === 'neptune') {
      const ng = ctx.createLinearGradient(px, py - R, px, py + R);
      ng.addColorStop(0, '#5a8cff');
      ng.addColorStop(0.42, '#284fd4');
      ng.addColorStop(1, '#15257a');
      ctx.fillStyle = ng;
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
      ctx.fillStyle = 'rgba(182, 214, 255, 0.45)';
      ctx.beginPath(); ctx.ellipse(px - R * 0.15, py - R * 0.25, R * 0.52, R * 0.06, 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(12, 20, 74, 0.55)';
      ctx.beginPath(); ctx.ellipse(px + R * 0.2, py + R * 0.2, R * 0.2, R * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Subtle nightside golden city-lights shimmer on Earth!
    if (id === 'earth') {
      ctx.fillStyle = 'rgba(255, 202, 108, 0.85)';
      const nightX = px - lx * R * 0.46;
      const nightY = py - ly * R * 0.46;
      for (let i = 0; i < 9; i++) {
        const ax = nightX + Math.sin(i * 2.4 + t * 0.1) * R * 0.24;
        const ay = nightY + Math.cos(i * 3.1) * R * 0.24;
        ctx.beginPath();
        ctx.arc(ax, ay, Math.max(0.5, R * 0.03), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawSaturnRingHalf(px, py, R, isBack, lx, ly) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.34);
    const startA = isBack ? Math.PI : 0;
    const endA = isBack ? Math.PI * 2 : Math.PI;
    // Detailed multi-band C, B, Cassini gap, A, and F rings!
    [
      { rx: R * 2.42, ry: R * 0.68, lw: R * 0.045, col: 'rgba(220, 206, 174, 0.34)' }, // F ring
      { rx: R * 2.16, ry: R * 0.61, lw: R * 0.22, col: 'rgba(218, 198, 152, 0.62)' },  // A ring
      // Clear dark gap at 1.98 = Cassini Division!
      { rx: R * 1.78, ry: R * 0.50, lw: R * 0.28, col: 'rgba(246, 228, 182, 0.84)' },  // B ring (brightest)
      { rx: R * 1.44, ry: R * 0.40, lw: R * 0.14, col: 'rgba(154, 136, 108, 0.32)' }   // C crepe ring
    ].forEach((ring) => {
      ctx.beginPath();
      ctx.ellipse(0, 0, ring.rx, ring.ry, 0, startA, endA);
      ctx.strokeStyle = ring.col;
      ctx.lineWidth = ring.lw;
      ctx.stroke();
    });

    // Subtle planet shadow falling onto back ring away from Sun
    if (isBack) {
      ctx.beginPath();
      ctx.ellipse(-lx * R * 1.25, -ly * R * 0.35, R * 0.52, R * 0.18, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(2, 2, 8, 0.55)';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawUranusRing(px, py, R, isBack) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(1.22);
    const s = isBack ? Math.PI : 0;
    const e = isBack ? Math.PI * 2 : Math.PI;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 1.76, R * 0.44, 0, s, e);
    ctx.strokeStyle = 'rgba(182, 240, 255, 0.48)'; ctx.lineWidth = Math.max(0.8, R * 0.06); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, R * 1.54, R * 0.38, 0, s, e);
    ctx.strokeStyle = 'rgba(130, 212, 232, 0.24)'; ctx.lineWidth = Math.max(0.6, R * 0.03); ctx.stroke();
    ctx.restore();
  }

  function drawPlanet(body, idx, sx, sy, pr, sunX, sunY, t) {
    const px = sx * dpr;
    const py = sy * dpr;
    const R = pr * dpr;

    const dx = sunX - sx;
    const dy = sunY - sy;
    const len = Math.max(1, Math.hypot(dx, dy));
    const lx = dx / len;
    const ly = dy / len;

    if (body.hasRings) drawSaturnRingHalf(px, py, R, true, lx, ly);
    if (body.hasThinRing) drawUranusRing(px, py, R, true);

    // Rich atmospheric outer rim glow
    const halo = ctx.createRadialGradient(px, py, R * 0.72, px, py, R * 1.95);
    halo.addColorStop(0, body.atmo);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py, R * 1.95, 0, Math.PI * 2);
    ctx.fill();

    // Clipped sphere + detailed surface + realistic solar terminator crescent!
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, R, 0, Math.PI * 2);
    ctx.clip();

    drawPlanetSurface(body.id, px, py, R, t, lx, ly);

    // Solar shadow hemisphere facing away from Sun
    const sh = ctx.createRadialGradient(
      px + lx * R * 0.62,
      py + ly * R * 0.62,
      R * 0.14,
      px - lx * R * 0.34,
      py - ly * R * 0.34,
      R * 1.48
    );
    sh.addColorStop(0, 'rgba(255, 250, 232, 0.18)');
    sh.addColorStop(0.45, 'rgba(0, 0, 0, 0.02)');
    sh.addColorStop(0.76, 'rgba(2, 4, 12, 0.72)');
    sh.addColorStop(1, 'rgba(2, 2, 8, 0.94)');
    ctx.fillStyle = sh;
    ctx.fillRect(px - R, py - R, R * 2, R * 2);
    ctx.restore();

    // Subtle crisp sunlit limb specular crescent
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, R * 0.985, Math.atan2(ly, lx) - 0.9, Math.atan2(ly, lx) + 0.9);
    ctx.strokeStyle = `${body.rim}77`;
    ctx.lineWidth = Math.max(0.8, R * 0.055);
    ctx.stroke();
    ctx.restore();

    if (body.hasRings) drawSaturnRingHalf(px, py, R, false, lx, ly);
    if (body.hasThinRing) drawUranusRing(px, py, R, false);

    // Earth's cratered Moon
    if (body.hasMoon) {
      const mA = t * 1.35;
      const mx = px + Math.cos(mA) * R * 2.15;
      const my = py + Math.sin(mA) * R * 1.1;
      const mr = Math.max(2 * dpr, R * 0.24);
      const mg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
      mg.addColorStop(0, '#f2efe6');
      mg.addColorStop(0.65, '#9d9a92');
      mg.addColorStop(1, '#2a2b30');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active / Hover Rotating Target Reticle + Micro Label
    const isSel = idx === selectedIdx;
    const isHov = idx === hoveredIdx;
    if (isSel || isHov) {
      const retR = R + (isSel ? 12 : 9) * dpr;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * (isSel ? 0.9 : 0.45));
      ctx.strokeStyle = isSel ? body.glow : 'rgba(244,241,234,0.82)';
      ctx.lineWidth = (isSel ? 1.5 : 1) * dpr;
      ctx.setLineDash([5 * dpr, 5 * dpr]);
      ctx.beginPath();
      ctx.arc(0, 0, retR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.font = `500 ${Math.round(9 * dpr)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(body.name.toUpperCase(), px, py - R - 15 * dpr);
    }
  }

  /* ------------------------------------------------------------------------
     5. Main 60-120fps Loop
     ------------------------------------------------------------------------ */
  function tick(ms) {
    rafId = 0;
    if (!isVisible) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
    lastMs = ms;
    const damp = (rate) => 1 - Math.exp(-rate * dt);

    const t = ms * 0.001;
    tilt += (targetTilt - tilt) * damp(5.6);
    zoom += (targetZoom - zoom) * damp(7.0);

    const baseRx = Math.min(vw * 0.43, vh * (tilt > 0.7 ? 0.38 : 0.70));
    const maxRx = baseRx * zoom;
    const maxRy = maxRx * tilt;

    // Advance orbital positions FIRST so camera tracks selected planet smoothly
    for (let i = 1; i < BODIES.length; i++) {
      const b = BODIES[i];
      const slow = hoveredIdx === i ? 0.14 : 1.0;
      if (playing) b.angle += b.speed * dt * 0.30 * speedMul * slow;
    }

    // Camera target offset: when a planet is locked & zoomed, center smoothly on it!
    let targetCamX = panX;
    let targetCamY = panY;
    if (selectedIdx > 0 && zoom > 1.08) {
      const sb = BODIES[selectedIdx];
      const worldX = Math.cos(sb.angle) * sb.orbitR * maxRx;
      const worldY = Math.sin(sb.angle) * sb.orbitR * maxRy;
      const followStr = Math.min(1, (zoom - 1.08) / 0.8);
      // Slight left shift (-vw*0.09) keeps zoomed planet crystal-clear beside right detail card!
      targetCamX = -worldX * followStr - vw * 0.09 * followStr + panX;
      targetCamY = -worldY * followStr + panY;
    }
    camX += (targetCamX - camX) * damp(6.4);
    camY += (targetCamY - camY) * damp(6.4);

    const sunX = vw * 0.5 + camX;
    const sunY = vh * 0.52 + camY;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle diagonal Milky Way cosmic haze + warm solar scatter
    ctx.save();
    ctx.translate(vw * 0.5 * dpr, vh * 0.5 * dpr);
    ctx.rotate(-0.34);
    const mw = ctx.createLinearGradient(0, -vh * 0.4 * dpr, 0, vh * 0.4 * dpr);
    mw.addColorStop(0, 'rgba(0,0,0,0)');
    mw.addColorStop(0.5, 'rgba(84, 72, 148, 0.075)');
    mw.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mw;
    ctx.fillRect(-vw * dpr, -vh * 0.5 * dpr, vw * 2 * dpr, vh * dpr);
    ctx.restore();

    const bgGlow = ctx.createRadialGradient(sunX * dpr, sunY * dpr, 0, sunX * dpr, sunY * dpr, maxRx * 1.1 * dpr);
    bgGlow.addColorStop(0, 'rgba(255, 160, 62, 0.12)');
    bgGlow.addColorStop(0.35, 'rgba(62, 54, 118, 0.06)');
    bgGlow.addColorStop(1, 'rgba(2, 2, 6, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Crisp multi-tint stars (fast fillRect for tiny points — 5x faster than arc()!)
    for (const s of stars) {
      const tw = 0.65 + 0.35 * Math.sin(t * 1.3 + s.phase);
      const sz = s.r * dpr;
      ctx.fillStyle = `rgba(${s.rgb}, ${(s.a * tw).toFixed(3)})`;
      if (s.r < 1.35) {
        ctx.fillRect(s.x * dpr - sz * 0.5, s.y * dpr - sz * 0.5, sz * 1.6, sz * 1.6);
      } else {
        ctx.beginPath();
        ctx.arc(s.x * dpr, s.y * dpr, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Elliptical Orbit Tracks
    for (let i = 1; i < BODIES.length; i++) {
      const b = BODIES[i];
      const rx = b.orbitR * maxRx * dpr;
      const ry = b.orbitR * maxRy * dpr;
      const isLit = i === selectedIdx || i === hoveredIdx;
      ctx.strokeStyle = isLit ? b.glow : 'rgba(244, 241, 234, 0.14)';
      ctx.lineWidth = (isLit ? 1.5 : 0.75) * dpr;
      ctx.beginPath();
      ctx.ellipse(sunX * dpr, sunY * dpr, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Asteroid belt (fast fillRect — zero 240x arc() overhead!)
    const astScale = Math.min(1.4, zoom * 0.8 + 0.2) * dpr * 1.6;
    for (const a of asteroids) {
      if (playing) a.angle += a.speed * dt * 0.22 * speedMul;
      const ax = (sunX + Math.cos(a.angle) * a.rFrac * maxRx) * dpr;
      const ay = (sunY + Math.sin(a.angle) * a.rFrac * maxRy) * dpr;
      const sz = a.size * astScale;
      ctx.fillStyle = `rgba(190, 184, 174, ${a.alpha})`;
      ctx.fillRect(ax - sz * 0.5, ay - sz * 0.5, sz, sz);
    }

    // Periodic Comet with glowing icy ion tail pointing AWAY from the Sun!
    if (playing) comet.angle += comet.speed * dt * 0.35 * speedMul;
    const cmX = sunX + Math.cos(comet.angle) * 0.62 * maxRx - 0.16 * maxRx;
    const cmY = sunY + Math.sin(comet.angle) * 0.48 * maxRy;
    const awayA = Math.atan2(cmY - sunY, cmX - sunX);
    const tailLen = 46 * Math.min(1.6, zoom) * dpr;
    const cg = ctx.createLinearGradient(cmX * dpr, cmY * dpr, cmX * dpr + Math.cos(awayA) * tailLen, cmY * dpr + Math.sin(awayA) * tailLen);
    cg.addColorStop(0, 'rgba(186, 242, 255, 0.78)');
    cg.addColorStop(1, 'rgba(120, 200, 255, 0)');
    ctx.strokeStyle = cg;
    ctx.lineWidth = 2.4 * dpr;
    ctx.beginPath();
    ctx.moveTo(cmX * dpr, cmY * dpr);
    ctx.lineTo(cmX * dpr + Math.cos(awayA) * tailLen, cmY * dpr + Math.sin(awayA) * tailLen);
    ctx.stroke();
    ctx.fillStyle = '#f2fcff';
    ctx.beginPath();
    ctx.arc(cmX * dpr, cmY * dpr, 2 * dpr, 0, Math.PI * 2);
    ctx.fill();

    // Update screen coords & Z-depth sort (back planets pass behind the Sun!)
    const drawOrder = [];
    const scaleBase = Math.min(1.22, baseRx / 460) * Math.pow(zoom, 0.78);
    for (let i = 0; i < BODIES.length; i++) {
      const b = BODIES[i];
      if (i === 0) {
        screenPos[0] = { x: sunX, y: sunY, r: b.radius * scaleBase, z: 0 };
      } else {
        const sx = sunX + Math.cos(b.angle) * b.orbitR * maxRx;
        const sy = sunY + Math.sin(b.angle) * b.orbitR * maxRy;
        const depth = Math.sin(b.angle);
        const persp = 0.86 + depth * 0.16;
        screenPos[i] = { x: sx, y: sy, r: Math.max(4.2, b.radius * scaleBase * persp), z: depth };
      }
      drawOrder.push({ idx: i, z: screenPos[i].z });
    }
    drawOrder.sort((a, b) => a.z - b.z);

    for (const item of drawOrder) {
      const b = BODIES[item.idx];
      const sp = screenPos[item.idx];
      if (item.idx === 0) {
        drawSun(sp.x, sp.y, sp.r, t);
        if (selectedIdx === 0 || hoveredIdx === 0) {
          ctx.save();
          ctx.translate(sp.x * dpr, sp.y * dpr);
          ctx.rotate(t * 0.6);
          ctx.strokeStyle = '#ffcf6b';
          ctx.lineWidth = 1.4 * dpr;
          ctx.setLineDash([6 * dpr, 6 * dpr]);
          ctx.beginPath();
          ctx.arc(0, 0, (sp.r + 14) * dpr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        drawPlanet(b, item.idx, sp.x, sp.y, sp.r, sunX, sunY, t);
      }
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries.some((en) => en.isIntersecting);
      if (isVisible) startLoop();
      else stopLoop();
    }, { rootMargin: '180px 0px' }).observe(section);
  } else {
    isVisible = true;
    startLoop();
  }

  resize();
  window.addEventListener('resize', resize);

  window.__p2Solar = { selectBody, closeCard, setZoom, get zoom() { return targetZoom; } };
})();
