(function () {
  'use strict';

  const TN = window.TN || {
    prefersReducedMotion: false,
    playTone: () => {},
    playChord: () => {},
    showToast: () => {},
    preselectActivityAndScroll: () => {}
  };

  /* =====================================================================
     1. MOBILE NAVIGATION DRAWER
     ===================================================================== */
  const mobileOverlay = document.getElementById('mobileNavOverlay');
  const mobileOpenBtn = document.getElementById('mobileMenuOpen');
  const mobileCloseBtn = document.getElementById('mobileMenuClose');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  function setMobileMenu(open, restoreFocus = true) {
    if (!mobileOverlay || !mobileOpenBtn) return;
    mobileOverlay.classList.toggle('is-open', open);
    mobileOverlay.setAttribute('aria-hidden', String(!open));
    mobileOpenBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && mobileCloseBtn) {
      mobileCloseBtn.focus();
    } else if (!open && restoreFocus) {
      mobileOpenBtn.focus();
    }
  }

  if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', () => setMobileMenu(true));
  if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => setMobileMenu(false, true));
  mobileLinks.forEach((link) => link.addEventListener('click', () => setMobileMenu(false, false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileOverlay && mobileOverlay.classList.contains('is-open')) {
      setMobileMenu(false, true);
    }
  });

  /* =====================================================================
     2. WIND-TUNNEL SIGNATURE FLAG + T-MINUS COUNTDOWN + STICKERS
     ===================================================================== */
  const heroFlagCell = document.getElementById('heroFlagCell');
  const heroFlagSvg = document.getElementById('heroFlagSvg');
  const flagStage = document.getElementById('flagStage');
  const flagStripeBase = document.getElementById('flagStripeBase');
  const flagStripeMid = document.getElementById('flagStripeMid');
  const flagColorToggle = document.getElementById('flagColorToggle');
  const flagWindToggle = document.getElementById('flagWindToggle');
  const flagGustBtn = document.getElementById('flagGustBtn');
  const flagWaveLabel = document.getElementById('flagWaveLabel');

  const flagPalettes = [
    { cell: '#465CFF', headerInk: '#F5F2E9', base: '#D9FF43', mid: '#FF7448', name: 'Cobalt' },
    { cell: '#171717', headerInk: '#F5F2E9', base: '#B9A5FF', mid: '#D9FF43', name: 'Midnight' },
    { cell: '#FF7448', headerInk: '#171717', base: '#F5F2E9', mid: '#465CFF', name: 'Solar' }
  ];
  const windModes = [
    { label: 'Breeze', speed: 0.045, amp: 8 },
    { label: 'Gale', speed: 0.085, amp: 13 },
    { label: 'Storm', speed: 0.14, amp: 18 }
  ];
  let paletteIdx = 0;
  let windIdx = 0;
  let gustImpulse = 0;

  function updateFlagHeader() {
    if (flagWaveLabel) {
      flagWaveLabel.textContent = `Wind: ${windModes[windIdx].label} // ${flagPalettes[paletteIdx].name}`;
    }
  }

  if (flagColorToggle && heroFlagCell && flagStripeBase && flagStripeMid) {
    const flagHeader = heroFlagCell.querySelector('.hero-flag-header');
    flagColorToggle.addEventListener('click', () => {
      paletteIdx = (paletteIdx + 1) % flagPalettes.length;
      const p = flagPalettes[paletteIdx];
      heroFlagCell.style.backgroundColor = p.cell;
      if (flagHeader) flagHeader.style.color = p.headerInk;
      flagStripeBase.setAttribute('fill', p.base);
      flagStripeMid.setAttribute('fill', p.mid);
      updateFlagHeader();
      TN.playTone(580, 0.06);
    });
  }

  if (flagWindToggle) {
    flagWindToggle.addEventListener('click', () => {
      windIdx = (windIdx + 1) % windModes.length;
      updateFlagHeader();
      TN.playTone(420 + windIdx * 110, 0.07);
    });
  }

  function triggerFlagGust() {
    gustImpulse = 14;
    TN.playTone(280, 0.09, 'sawtooth', 0.03);
  }

  if (flagGustBtn) flagGustBtn.addEventListener('click', triggerFlagGust);
  if (flagStage) flagStage.addEventListener('click', triggerFlagGust);

  if (heroFlagCell && heroFlagSvg && !TN.prefersReducedMotion) {
    let wavePhase = 0;
    let pointerBoost = 0;

    heroFlagCell.addEventListener('mousemove', (e) => {
      const rect = heroFlagCell.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroFlagSvg.style.transform = `rotateY(${(nx * 14).toFixed(1)}deg) rotateX(${(-ny * 10).toFixed(1)}deg)`;
      pointerBoost = 0.05;
    });

    heroFlagCell.addEventListener('mouseleave', () => {
      heroFlagSvg.style.transform = '';
      pointerBoost = 0;
    });

    function animateFlagFabric() {
      const mode = windModes[windIdx];
      gustImpulse *= 0.94;
      wavePhase += mode.speed + pointerBoost + gustImpulse * 0.012;
      const amp = mode.amp + gustImpulse;
      const w1 = Math.sin(wavePhase) * amp;
      const w2 = Math.cos(wavePhase * 1.25) * (amp * 0.9);

      if (flagStripeBase) {
        flagStripeBase.setAttribute(
          'd',
          `M26 26 Q115 ${(14 + w1).toFixed(1)} 205 ${(28 - w2).toFixed(1)} T356 ${(24 + w1 * 0.55).toFixed(1)} L322 92 L356 ${(162 + w2 * 0.55).toFixed(1)} Q265 ${(174 - w1).toFixed(1)} 180 ${(158 + w2).toFixed(1)} T26 164 Z`
        );
      }
      if (flagStripeMid) {
        flagStripeMid.setAttribute(
          'd',
          `M26 70 Q115 ${(58 + w1).toFixed(1)} 205 ${(72 - w2).toFixed(1)} T340 ${(68 + w1 * 0.45).toFixed(1)} L322 92 L338 ${(116 + w2 * 0.45).toFixed(1)} Q255 ${(126 - w1).toFixed(1)} 180 ${(112 + w2).toFixed(1)} T26 118 Z`
        );
      }
      requestAnimationFrame(animateFlagFabric);
    }
    requestAnimationFrame(animateFlagFabric);
  }

  // Countdown
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');
  const eventTargetMs = new Date('2026-12-15T09:00:00+05:30').getTime();

  function tickCountdown() {
    const diff = Math.max(0, eventTargetMs - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (cdDays) cdDays.textContent = String(d).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(h).padStart(2, '0');
    if (cdMins) cdMins.textContent = String(m).padStart(2, '0');
    if (cdSecs) cdSecs.textContent = String(s).padStart(2, '0');
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  const metaSwitchBtn = document.getElementById('metaSwitchBtn');
  const metaFaceLabel = document.getElementById('metaFaceLabel');
  const countdownView = document.getElementById('countdownView');
  const venueView = document.getElementById('venueView');
  let showingVenue = false;

  if (metaSwitchBtn && countdownView && venueView) {
    metaSwitchBtn.addEventListener('click', () => {
      showingVenue = !showingVenue;
      countdownView.hidden = showingVenue;
      venueView.hidden = !showingVenue;
      if (metaFaceLabel) metaFaceLabel.textContent = showingVenue ? 'Confirmed Date' : 'T-Minus';
      metaSwitchBtn.textContent = showingVenue ? 'Show Timer' : 'Show Venue';
      TN.playTone(480, 0.05);
    });
  }

  // Constrained Draggable Stickers + Drop Sticker Spawner
  const heroBento = document.getElementById('heroBento');
  const resetStickersBtn = document.getElementById('resetStickersBtn');
  const dropStickerBtn = document.getElementById('dropStickerBtn');
  const stickerStates = [];
  const spawnedStickers = [];

  function makeDraggable(el) {
    const state = { el, x: 0, y: 0, rot: 0 };
    stickerStates.push(state);
    let isDragging = false;
    let startX = 0;
    let startY = 0;

    el.addEventListener('pointerdown', (e) => {
      isDragging = true;
      el.classList.add('is-dragging');
      el.setPointerCapture(e.pointerId);
      startX = e.clientX - state.x;
      startY = e.clientY - state.y;
      TN.playTone(620, 0.04);
    });

    el.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      let nextX = e.clientX - startX;
      let nextY = e.clientY - startY;

      if (heroBento) {
        const maxShiftX = heroBento.clientWidth * 0.45;
        const maxShiftY = heroBento.clientHeight * 0.45;
        nextX = Math.max(-maxShiftX, Math.min(maxShiftX, nextX));
        nextY = Math.max(-maxShiftY, Math.min(maxShiftY, nextY));
      }

      const vx = nextX - state.x;
      state.x = nextX;
      state.y = nextY;
      state.rot = Math.max(-14, Math.min(14, vx * 0.6));
      el.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) rotate(${state.rot.toFixed(1)}deg)`;
      if (resetStickersBtn) resetStickersBtn.classList.add('is-visible');
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      el.classList.remove('is-dragging');
      el.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
    };

    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
  }

  document.querySelectorAll('[data-draggable]').forEach(makeDraggable);

  if (dropStickerBtn && heroBento) {
    const stickerDefs = [
      { label: 'CODE!', bg: '#465CFF', fg: '#F5F2E9' },
      { label: 'AI//26', bg: '#B9A5FF', fg: '#171717' },
      { label: '8KG BOT', bg: '#FF7448', fg: '#171717' },
      { label: 'BUILD ★', bg: '#D9FF43', fg: '#171717' }
    ];
    dropStickerBtn.addEventListener('click', () => {
      if (spawnedStickers.length >= 6) {
        TN.showToast('STICKERS', 'Canvas full — click Reset');
        return;
      }
      const def = stickerDefs[spawnedStickers.length % stickerDefs.length];
      const div = document.createElement('div');
      div.className = 'draggable-sticker';
      div.setAttribute('data-cursor', 'DRAG');
      div.style.top = `${18 + spawnedStickers.length * 10}%`;
      div.style.left = `${48 + (spawnedStickers.length % 3) * 10}%`;
      div.style.backgroundColor = def.bg;
      div.style.color = def.fg;
      div.style.border = '3px solid #171717';
      div.style.padding = '7px 12px';
      div.style.fontFamily = 'var(--font-mono)';
      div.style.fontWeight = '700';
      div.style.fontSize = '0.76rem';
      div.textContent = def.label;
      heroBento.appendChild(div);
      spawnedStickers.push(div);
      makeDraggable(div);
      if (resetStickersBtn) resetStickersBtn.classList.add('is-visible');
      TN.playTone(680, 0.05);
    });
  }

  if (resetStickersBtn) {
    resetStickersBtn.addEventListener('click', () => {
      stickerStates.forEach((s) => {
        s.x = 0;
        s.y = 0;
        s.el.style.transform = '';
      });
      while (spawnedStickers.length) spawnedStickers.pop().remove();
      resetStickersBtn.classList.remove('is-visible');
      TN.playTone(400, 0.06);
    });
  }

  // Quick Jump Arena Pills
  document.querySelectorAll('[data-jump-arena]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.jumpArena);
      if (!target) return;
      target.scrollIntoView({ behavior: TN.prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
      target.classList.add('is-highlighted');
      setTimeout(() => target.classList.remove('is-highlighted'), 1500);
      TN.playTone(520, 0.06);
    });
  });

  /* =====================================================================
     3. MARQUEE DIRECTION FLIP
     ===================================================================== */
  const marqueeWrap = document.getElementById('marqueeWrap');
  if (marqueeWrap) {
    const flipMarquee = () => {
      marqueeWrap.classList.toggle('is-reversed');
      TN.playTone(390, 0.05);
    };
    marqueeWrap.addEventListener('click', flipMarquee);
    marqueeWrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipMarquee();
      }
    });
  }

  /* =====================================================================
     4. MANIFESTO LENS + MEMPHIS STUDIO + COUNTERS
     ===================================================================== */
  const lensCopy = {
    all: 'Three simultaneous arenas across campus: algorithmic problem solving, live AI product demos, and 8 kg combat robotics.',
    code: 'CodeStorm tests pure algorithmic speed across C++, Python, and Java with automated hidden vector verification.',
    ai: 'AI Innovators challenges teams of 1–4 to ship live applied ML, vision, and agentic prototypes before a technical jury.',
    robotics: 'RoboWars pits custom-built 8 kg wired or RC machines against each other inside a reinforced polycarbonate combat cage.'
  };

  const lensTabs = document.querySelectorAll('[data-lens-tab]');
  const lensOutput = document.getElementById('lensOutput');
  lensTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      lensTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      if (lensOutput) lensOutput.textContent = lensCopy[tab.dataset.lensTab] || lensCopy.all;
      TN.playTone(500, 0.05);
    });
  });

  const memphisColors = ['#D9FF43', '#465CFF', '#B9A5FF', '#F5F2E9', '#FF7448'];
  const memphisShapes = document.querySelectorAll('.memphis-shape');
  const memphisRemixBtn = document.getElementById('memphisRemixBtn');
  const memphisSpinBtn = document.getElementById('memphisSpinBtn');
  const memphisMixCount = document.getElementById('memphisMixCount');
  let mixCounter = 1;

  function updateMixCounter() {
    mixCounter += 1;
    if (memphisMixCount) memphisMixCount.textContent = 'MIX #' + String(mixCounter).padStart(2, '0');
  }

  memphisShapes.forEach((shape, idx) => {
    let colorStep = idx;
    let angle = 0;
    shape.addEventListener('click', () => {
      colorStep = (colorStep + 1) % memphisColors.length;
      angle += 30;
      if (shape.tagName.toLowerCase() === 'path') {
        shape.setAttribute('stroke', memphisColors[colorStep]);
      } else {
        shape.setAttribute('fill', memphisColors[colorStep]);
      }
      shape.style.transform = `rotate(${angle}deg) scale(1.06)`;
      setTimeout(() => { shape.style.transform = `rotate(${angle}deg) scale(1)`; }, 180);
      updateMixCounter();
      TN.playTone(440 + idx * 90, 0.06);
    });
  });

  if (memphisRemixBtn) {
    memphisRemixBtn.addEventListener('click', () => {
      memphisShapes.forEach((s, idx) => {
        const nextColor = memphisColors[(mixCounter + idx) % memphisColors.length];
        if (s.tagName.toLowerCase() === 'path') s.setAttribute('stroke', nextColor);
        else s.setAttribute('fill', nextColor);
        s.style.transform = `rotate(${(mixCounter * 25 + idx * 15) % 360}deg)`;
      });
      updateMixCounter();
      TN.playChord([440, 554, 659]);
    });
  }

  if (memphisSpinBtn) {
    let spinDeg = 0;
    memphisSpinBtn.addEventListener('click', () => {
      spinDeg += 180;
      memphisShapes.forEach((s) => { s.style.transform = `rotate(${spinDeg}deg)`; });
      TN.playTone(620, 0.08);
    });
  }

  const revealItems = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const countersGrid = document.getElementById('countersGrid');
  let countersAnimated = false;

  function runCounters(forceReplay = false) {
    if (countersAnimated && !forceReplay) return;
    countersAnimated = true;

    document.querySelectorAll('[data-counter-target]').forEach((el) => {
      const target = parseInt(el.dataset.counterTarget, 10);
      const pad = parseInt(el.dataset.counterPad || '2', 10);
      let current = 0;
      el.textContent = '00';
      const stepTime = TN.prefersReducedMotion ? 10 : 110;
      const timer = setInterval(() => {
        current += 1;
        el.textContent = String(current).padStart(pad, '0');
        if (current >= target) clearInterval(timer);
      }, stepTime);
    });

    const infEl = document.querySelector('[data-counter-infinity]');
    if (infEl) {
      if (TN.prefersReducedMotion) {
        infEl.textContent = '∞';
      } else {
        const seq = ['08', '16', '32', '64', '99', '∞'];
        let idx = 0;
        const t = setInterval(() => {
          infEl.textContent = seq[idx++];
          if (idx >= seq.length) clearInterval(t);
        }, 85);
      }
    }
  }

  if (countersGrid && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        runCounters(false);
        counterObserver.disconnect();
      }
    }, { threshold: 0.25 });
    counterObserver.observe(countersGrid);
  } else {
    runCounters(false);
  }

  document.querySelectorAll('.counter-card').forEach((card) => {
    card.addEventListener('click', () => {
      runCounters(true);
      TN.playTone(660, 0.07);
    });
  });

  /* =====================================================================
     5. BENTO DASHBOARD TILES (TRACKS, LED MATRIX, MATCHER, SLIDER, PINBOARD, MAP)
     ===================================================================== */
  // Tile 01: Track Inspector
  const trackSpecs = {
    'CodeStorm': { duration: '180 Mins', team: 'Solo / Duo', stack: 'C++ / Py / Java' },
    'AI Innovators': { duration: 'Full Day', team: 'Team (1–4)', stack: 'Applied ML / LLM' },
    'RoboWars': { duration: 'Knockout', team: 'Team (1–5)', stack: '8 kg Wired / RC' }
  };
  const bentoTrackBtns = document.querySelectorAll('[data-bento-track]');
  const bentoTrackDuration = document.getElementById('bentoTrackDuration');
  const bentoTrackTeam = document.getElementById('bentoTrackTeam');
  const bentoTrackStack = document.getElementById('bentoTrackStack');

  bentoTrackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      bentoTrackBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const spec = trackSpecs[btn.dataset.bentoTrack];
      if (spec) {
        if (bentoTrackDuration) bentoTrackDuration.textContent = spec.duration;
        if (bentoTrackTeam) bentoTrackTeam.textContent = spec.team;
        if (bentoTrackStack) bentoTrackStack.textContent = spec.stack;
      }
      TN.playTone(540, 0.05);
    });
  });

  // Tile 02: Interactive 12x5 Pixel Synth Matrix
  const LED_ROWS = 5;
  const LED_COLS = 12;
  const ledGrid = document.getElementById('ledMatrixGrid');
  const ledPlayBtn = document.getElementById('ledPlayBtn');
  const ledPresetBtn = document.getElementById('ledPresetBtn');
  const ledClearBtn = document.getElementById('ledClearBtn');
  const ledPresetLabel = document.getElementById('ledPresetLabel');

  const ledPresets = [
    {
      name: 'TN-26',
      grid: [
        [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
        [0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0],
        [0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0],
        [0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0],
        [0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0]
      ]
    },
    {
      name: 'WAVE',
      grid: [
        [0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        [0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0],
        [1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0],
        [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      ]
    },
    {
      name: 'BOT',
      grid: [
        [0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0],
        [0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
        [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
        [0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0],
        [0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0]
      ]
    }
  ];
  let ledPresetIdx = 0;
  let ledMatrix = ledPresets[0].grid.map((row) => row.slice());
  let ledPlaying = false;
  let ledTimer = null;
  let ledStep = 0;
  const scaleFreqs = [659, 587, 523, 440, 392];

  function renderLedMatrix() {
    if (!ledGrid) return;
    ledGrid.innerHTML = '';
    for (let r = 0; r < LED_ROWS; r++) {
      for (let c = 0; c < LED_COLS; c++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'led-cell' + (ledMatrix[r][c] ? ' is-on' : '');
        btn.dataset.r = String(r);
        btn.dataset.c = String(c);
        btn.setAttribute('aria-label', `LED pixel row ${r + 1} column ${c + 1}`);
        btn.addEventListener('click', () => {
          ledMatrix[r][c] = ledMatrix[r][c] ? 0 : 1;
          btn.classList.toggle('is-on', Boolean(ledMatrix[r][c]));
          if (ledMatrix[r][c]) TN.playTone(scaleFreqs[r], 0.06, 'triangle');
        });
        ledGrid.appendChild(btn);
      }
    }
  }

  function stepLedSequencer() {
    if (!ledGrid) return;
    ledGrid.querySelectorAll('.led-cell').forEach((cell) => {
      const col = parseInt(cell.dataset.c, 10);
      cell.classList.toggle('is-playhead', col === ledStep);
    });
    for (let r = 0; r < LED_ROWS; r++) {
      if (ledMatrix[r][ledStep]) TN.playTone(scaleFreqs[r], 0.08, 'triangle', 0.025);
    }
    ledStep = (ledStep + 1) % LED_COLS;
  }

  function toggleLedPlay() {
    ledPlaying = !ledPlaying;
    if (ledPlayBtn) {
      ledPlayBtn.classList.toggle('is-active', ledPlaying);
      ledPlayBtn.textContent = ledPlaying ? '■ Stop' : '▶ Play';
    }
    if (ledPlaying) {
      ledStep = 0;
      stepLedSequencer();
      ledTimer = setInterval(stepLedSequencer, 210);
    } else {
      if (ledTimer) clearInterval(ledTimer);
      ledTimer = null;
      if (ledGrid) ledGrid.querySelectorAll('.led-cell').forEach((c) => c.classList.remove('is-playhead'));
    }
  }

  renderLedMatrix();
  if (ledPlayBtn) ledPlayBtn.addEventListener('click', toggleLedPlay);
  if (ledPresetBtn) {
    ledPresetBtn.addEventListener('click', () => {
      ledPresetIdx = (ledPresetIdx + 1) % ledPresets.length;
      const preset = ledPresets[ledPresetIdx];
      ledMatrix = preset.grid.map((r) => r.slice());
      if (ledPresetLabel) ledPresetLabel.textContent = `PRESET: ${preset.name}`;
      renderLedMatrix();
      TN.playTone(540, 0.05);
    });
  }
  if (ledClearBtn) {
    ledClearBtn.addEventListener('click', () => {
      ledMatrix = Array.from({ length: LED_ROWS }, () => Array(LED_COLS).fill(0));
      if (ledPresetLabel) ledPresetLabel.textContent = 'PRESET: BLANK';
      renderLedMatrix();
      TN.playTone(300, 0.05);
    });
  }

  // Tile 03: Arena Matcher Quiz
  const matcherBtns = document.querySelectorAll('[data-match-pick]');
  const matcherResultText = document.getElementById('matcherResultText');
  const matcherJumpBtn = document.getElementById('matcherJumpBtn');
  let matchedTrack = '';

  matcherBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      matchedTrack = btn.dataset.matchPick;
      if (matcherResultText) matcherResultText.textContent = `Match: ${matchedTrack}`;
      if (matcherJumpBtn) matcherJumpBtn.style.display = 'inline-block';
      TN.playChord([523, 659]);
    });
  });

  if (matcherJumpBtn) {
    matcherJumpBtn.addEventListener('click', () => {
      if (matchedTrack) TN.preselectActivityAndScroll(matchedTrack);
    });
  }

  // Tile 04: Tech × Craft Comparison Slider
  const compareStage = document.getElementById('compareStage');
  const compareCodeLayer = document.getElementById('compareCodeLayer');
  const compareHandle = document.getElementById('compareHandle');
  const comparePctLabel = document.getElementById('comparePctLabel');
  let splitPct = 50;

  function setCompareSplit(pct) {
    splitPct = Math.max(5, Math.min(95, Math.round(pct)));
    if (compareCodeLayer) compareCodeLayer.style.clipPath = `inset(0 ${100 - splitPct}% 0 0)`;
    if (compareHandle) compareHandle.style.left = `${splitPct}%`;
    if (comparePctLabel) comparePctLabel.textContent = `${splitPct} / ${100 - splitPct}`;
    if (compareStage) compareStage.setAttribute('aria-valuenow', String(splitPct));
  }

  if (compareStage) {
    let sliding = false;
    const updateFromPointer = (clientX) => {
      const rect = compareStage.getBoundingClientRect();
      setCompareSplit(((clientX - rect.left) / rect.width) * 100);
    };

    compareStage.addEventListener('pointerdown', (e) => {
      sliding = true;
      compareStage.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX);
    });
    compareStage.addEventListener('pointermove', (e) => {
      if (sliding) updateFromPointer(e.clientX);
    });
    const stopSlide = () => { sliding = false; };
    compareStage.addEventListener('pointerup', stopSlide);
    compareStage.addEventListener('pointercancel', stopSlide);

    compareStage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setCompareSplit(splitPct - 5); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setCompareSplit(splitPct + 5); }
      else if (e.key === 'Home') { e.preventDefault(); setCompareSplit(5); }
      else if (e.key === 'End') { e.preventDefault(); setCompareSplit(95); }
    });
  }

  // Tile 05: Schedule + .ICS Download
  const scheduleData = {
    morning: [
      ['09:00 AM', 'Pass Check-In & Kit'],
      ['10:00 AM', 'Opening Flag Ceremony'],
      ['10:30 AM', 'All 3 Arenas Open']
    ],
    arenas: [
      ['11:00 AM', 'CodeStorm Round Lock'],
      ['01:30 PM', 'RoboWars Qualifiers'],
      ['03:00 PM', 'AI Prototype Jury']
    ],
    finals: [
      ['04:30 PM', 'RoboWars Cage Finals'],
      ['05:30 PM', 'Awards & Flag Lowering'],
      ['06:15 PM', 'Builder Mixer & Demos']
    ]
  };
  const scheduleTabs = document.querySelectorAll('[data-schedule-tab]');
  const scheduleList = document.getElementById('scheduleList');

  scheduleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      scheduleTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      const items = scheduleData[tab.dataset.scheduleTab] || [];
      if (scheduleList) {
        scheduleList.innerHTML = items.map(([time, title]) => `<li><span>${time}</span><span>${title}</span></li>`).join('');
      }
      TN.playTone(500, 0.05);
    });
  });

  const downloadIcsBtn = document.getElementById('downloadIcsBtn');
  if (downloadIcsBtn) {
    downloadIcsBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//TECHNOVA 2026//ITM Skills University//EN',
        'BEGIN:VEVENT',
        'UID:technova-2026-isu@technova.edu',
        'DTSTAMP:20261129T000000Z',
        'DTSTART;TZID=Asia/Kolkata:20261215T090000',
        'DTEND;TZID=Asia/Kolkata:20261215T183000',
        'SUMMARY:TECHNOVA 2026 — ITM Skills University',
        'LOCATION:ITM Skills University, Navi Mumbai, Maharashtra, India',
        'DESCRIPTION:CodeStorm, AI Innovators, and RoboWars at TECHNOVA 2026.',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'TECHNOVA-2026.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      downloadIcsBtn.textContent = 'Calendar File Saved ✓';
      TN.showToast('CALENDAR', 'Downloaded TECHNOVA-2026.ics');
      TN.playChord([523, 659, 784]);
      setTimeout(() => { downloadIcsBtn.textContent = 'Download Calendar (.ICS) ↓'; }, 2000);
    });
  }

  // Tile 06: Interactive Builder Pinboard
  const PIN_KEY = 'technova2026_pinboard';
  const pinboardForm = document.getElementById('pinboardForm');
  const pinboardInput = document.getElementById('pinboardInput');
  const pinboardNotes = document.getElementById('pinboardNotes');
  const pinColors = ['#D9FF43', '#B9A5FF', '#FF7448'];

  const defaultPins = [
    { text: 'Shipping a C++ Dijkstra visualizer for CodeStorm', tag: 'CODE', color: '#D9FF43' },
    { text: 'Edge camera safety agent running locally', tag: 'AI', color: '#B9A5FF' },
    { text: '7.6kg drum spinner wired with dual brushless ESCs', tag: 'BOT', color: '#FF7448' }
  ];

  function loadPins() {
    try {
      const raw = localStorage.getItem(PIN_KEY);
      return raw ? JSON.parse(raw) : defaultPins;
    } catch {
      return defaultPins;
    }
  }

  function renderPins() {
    if (!pinboardNotes) return;
    const list = loadPins();
    pinboardNotes.innerHTML = '';
    list.slice().reverse().forEach((item) => {
      const row = document.createElement('div');
      row.className = 'pin-note';

      const txt = document.createElement('span');
      txt.textContent = item.text;

      const tag = document.createElement('span');
      tag.className = 'pin-note-tag';
      tag.style.backgroundColor = item.color || '#D9FF43';
      tag.textContent = item.tag || 'BUILD';

      row.append(txt, tag);
      pinboardNotes.appendChild(row);
    });
  }
  renderPins();

  if (pinboardForm && pinboardInput) {
    pinboardForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = pinboardInput.value.trim();
      if (!val) return;
      const list = loadPins();
      list.push({ text: val, tag: 'SHIP', color: pinColors[list.length % pinColors.length] });
      try { localStorage.setItem(PIN_KEY, JSON.stringify(list.slice(-10))); } catch { /* ignore */ }
      pinboardInput.value = '';
      renderPins();
      TN.playTone(620, 0.06);
      TN.showToast('PINBOARD', 'Note pinned locally');
    });
  }

  // Tile 07: Interactive Campus Route Schematic
  const campusZones = {
    zoneA: {
      title: 'Zone A — CodeStorm Labs',
      desc: 'High-speed wired workstations with dual-boot Linux judges, isolated sandbox containers, and live scoreboard screens.',
      specs: 'Floor 2 • Lab Block A • 180-Min Lockout',
      route: 'M 94 95 L 122 95'
    },
    zoneB: {
      title: 'Zone B — AI Innovation Studio',
      desc: 'Collaborative demo pods with high-density power strips, low-latency Wi-Fi, and big-screen HDMI pitch displays.',
      specs: 'Floor 1 • Innovation Atrium • Live Jury Demos',
      route: 'M 94 95 L 110 95 L 110 176 L 280 176 L 280 95 L 294 95'
    },
    zoneC: {
      title: 'Zone C — RoboWars Combat Cage',
      desc: 'Reinforced polycarbonate arena with safety pit bays, LiPo charging bunker, and calibrated 8.0 kg weigh-in scales.',
      specs: 'Ground Courtyard • Main Arena • Max 8 kg',
      route: 'M 94 95 L 110 95 L 110 176 L 452 176 L 452 95 L 466 95'
    }
  };
  const zoneSvgEls = document.querySelectorAll('.campus-zone[data-zone]');
  const zoneBtns = document.querySelectorAll('[data-zone-btn]');
  const zoneTitle = document.getElementById('zoneTitle');
  const zoneDesc = document.getElementById('zoneDesc');
  const zoneSpecs = document.getElementById('zoneSpecs');
  const campusRoutePath = document.getElementById('campusRoutePath');

  function selectCampusZone(zoneKey) {
    const data = campusZones[zoneKey];
    if (!data) return;
    zoneSvgEls.forEach((el) => el.classList.toggle('is-active', el.dataset.zone === zoneKey));
    zoneBtns.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.zoneBtn === zoneKey));
    if (zoneTitle) zoneTitle.textContent = data.title;
    if (zoneDesc) zoneDesc.textContent = data.desc;
    if (zoneSpecs) zoneSpecs.textContent = data.specs;
    if (campusRoutePath) campusRoutePath.setAttribute('d', data.route);
    TN.playTone(540, 0.05);
  }

  zoneSvgEls.forEach((el) => {
    el.addEventListener('click', () => selectCampusZone(el.dataset.zone));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCampusZone(el.dataset.zone);
      }
    });
  });
  zoneBtns.forEach((btn) => btn.addEventListener('click', () => selectCampusZone(btn.dataset.zoneBtn)));

  /* =====================================================================
     6. BACK TO TOP & COMMAND PALETTE HOOKS
     ===================================================================== */
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: TN.prefersReducedMotion ? 'auto' : 'smooth' });
      TN.playTone(600, 0.06);
    });
  }

  if (window.TN && window.TN.registerCommands) {
    window.TN.registerCommands([
      { label: 'Fire Gust on Signature Flag', hint: 'HERO', run: triggerFlagGust },
      { label: 'Play / Stop LED Synth Matrix', hint: 'BENTO', run: toggleLedPlay },
      { label: 'Download Event Schedule (.ICS)', hint: 'SAVE', run: () => downloadIcsBtn?.click() }
    ]);
  }
})();
