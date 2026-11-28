(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =====================================================================
     1. HERO ENTRANCE & SCROLL PROGRESS + NAVIGATION STATE
     ===================================================================== */
  const heroSection = document.querySelector('.hero-section');
  const siteHeader = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const heroScrollFill = document.getElementById('heroScrollFill');
  const scrollPctLabel = document.getElementById('scrollPctLabel');

  requestAnimationFrame(() => {
    if (heroSection) heroSection.classList.add('is-ready');
  });

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0;

    if (progressBar) progressBar.style.width = pct + '%';
    if (heroScrollFill) heroScrollFill.style.width = Math.max(12, pct) + '%';
    if (scrollPctLabel) scrollPctLabel.textContent = pct + '%';

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 24);
    }

    if (!prefersReducedMotion) {
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax') || '0.05');
        const rect = el.getBoundingClientRect();
        const offset = (rect.top - window.innerHeight / 2) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* =====================================================================
     2. ACTIVE NAV INDICATOR VIA INTERSECTION OBSERVER
     ===================================================================== */
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const observedSections = document.querySelectorAll('[data-observe-section]');

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('data-observe-section');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.section === id);
          });
        }
      });
    }, { rootMargin: '-35% 0px -50% 0px', threshold: 0 });

    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* =====================================================================
     3. MOBILE NAVIGATION OVERLAY
     ===================================================================== */
  const mobileOverlay = document.getElementById('mobileNavOverlay');
  const mobileOpenBtn = document.getElementById('mobileMenuOpen');
  const mobileCloseBtn = document.getElementById('mobileMenuClose');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  function setMobileMenu(open) {
    if (!mobileOverlay || !mobileOpenBtn) return;
    mobileOverlay.classList.toggle('is-open', open);
    mobileOverlay.setAttribute('aria-hidden', String(!open));
    mobileOpenBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && mobileCloseBtn) mobileCloseBtn.focus();
  }

  if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', () => setMobileMenu(true));
  if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => setMobileMenu(false));
  mobileLinks.forEach((link) => link.addEventListener('click', () => setMobileMenu(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileOverlay && mobileOverlay.classList.contains('is-open')) {
      setMobileMenu(false);
    }
  });

  /* =====================================================================
     4. CUSTOM CURSOR + MAGNETIC BUTTONS (Desktop Fine Pointer Only)
     ===================================================================== */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorFollower = document.querySelector('.cursor-follower');
  const cursorLabel = document.querySelector('.cursor-label');

  if (isFinePointer && !prefersReducedMotion && cursorDot && cursorFollower) {
    document.body.classList.add('custom-cursor-active');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let followX = mouseX;
    let followY = mouseY;
    let rafId = null;

    function renderCursor() {
      followX += (mouseX - followX) * 0.18;
      followY += (mouseY - followY) * 0.18;

      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      cursorFollower.style.transform = `translate3d(${followX}px, ${followY}px, 0)`;

      if (Math.abs(mouseX - followX) > 0.2 || Math.abs(mouseY - followY) > 0.2) {
        rafId = requestAnimationFrame(renderCursor);
      } else {
        rafId = null;
      }
    }

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.opacity = '1';
      cursorFollower.style.opacity = '1';
      if (!rafId) rafId = requestAnimationFrame(renderCursor);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorFollower.style.opacity = '0';
    });

    document.addEventListener('mousedown', () => cursorFollower.classList.add('is-pressed'));
    document.addEventListener('mouseup', () => cursorFollower.classList.remove('is-pressed'));

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-cursor]');
      if (target) {
        cursorLabel.textContent = target.getAttribute('data-cursor') || 'EXPLORE';
        cursorFollower.classList.add('has-label');
      } else {
        cursorFollower.classList.remove('has-label');
      }
    });

    // Magnetic CTA behavior
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* =====================================================================
     5. HERO FLAG INTERACTIVITY (Wave + Pointer Reaction + Palette Shift)
     ===================================================================== */
  const heroFlagCell = document.getElementById('heroFlagCell');
  const heroFlagSvg = document.getElementById('heroFlagSvg');
  const flagStripeBase = document.getElementById('flagStripeBase');
  const flagStripeMid = document.getElementById('flagStripeMid');
  const flagColorToggle = document.getElementById('flagColorToggle');
  const flagWaveLabel = document.getElementById('flagWaveLabel');

  const flagPalettes = [
    { cell: '#465CFF', base: '#D9FF43', mid: '#FF7448', label: 'ACID/ORANGE' },
    { cell: '#171717', base: '#B9A5FF', mid: '#D9FF43', label: 'NEON/LAVENDER' },
    { cell: '#FF7448', base: '#F5F2E9', mid: '#465CFF', label: 'SWISS/BLUE' }
  ];
  let paletteIdx = 0;

  if (flagColorToggle && heroFlagCell && flagStripeBase && flagStripeMid) {
    flagColorToggle.addEventListener('click', () => {
      paletteIdx = (paletteIdx + 1) % flagPalettes.length;
      const p = flagPalettes[paletteIdx];
      heroFlagCell.style.backgroundColor = p.cell;
      flagStripeBase.setAttribute('fill', p.base);
      flagStripeMid.setAttribute('fill', p.mid);
      if (flagWaveLabel) flagWaveLabel.textContent = 'MODE: ' + p.label;
    });
  }

  if (heroFlagCell && heroFlagSvg && !prefersReducedMotion) {
    let wavePhase = 0;
    let pointerBoost = 0;

    heroFlagCell.addEventListener('mousemove', (e) => {
      const rect = heroFlagCell.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroFlagSvg.style.transform = `rotateY(${nx * 16}deg) rotateX(${-ny * 12}deg)`;
      pointerBoost = 0.08;
    });

    heroFlagCell.addEventListener('mouseleave', () => {
      heroFlagSvg.style.transform = '';
      pointerBoost = 0;
    });

    // Subtle continuous SVG fabric wave
    function animateFlagFabric() {
      wavePhase += 0.045 + pointerBoost;
      const w1 = Math.sin(wavePhase) * 9;
      const w2 = Math.cos(wavePhase * 1.2) * 8;
      if (flagStripeBase) {
        flagStripeBase.setAttribute(
          'd',
          `M26 26 Q115 ${12 + w1} 205 ${28 - w2} T356 ${24 + w1 * 0.6} L322 92 L356 ${162 + w2 * 0.6} Q265 ${176 - w1} 180 ${158 + w2} T26 164 Z`
        );
      }
      if (flagStripeMid) {
        flagStripeMid.setAttribute(
          'd',
          `M26 70 Q115 ${56 + w1} 205 ${72 - w2} T340 ${68 + w1 * 0.5} L322 92 L338 ${116 + w2 * 0.5} Q255 ${128 - w1} 180 ${112 + w2} T26 118 Z`
        );
      }
      requestAnimationFrame(animateFlagFabric);
    }
    requestAnimationFrame(animateFlagFabric);
  }

  /* =====================================================================
     6. DRAGGABLE STICKERS (Pointer Events)
     ===================================================================== */
  document.querySelectorAll('[data-draggable]').forEach((el) => {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let offsetX = 0;
    let offsetY = 0;

    el.addEventListener('pointerdown', (e) => {
      isDragging = true;
      el.classList.add('is-dragging');
      el.setPointerCapture(e.pointerId);
      startX = e.clientX - offsetX;
      startY = e.clientY - offsetY;
    });

    el.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      offsetX = e.clientX - startX;
      offsetY = e.clientY - startY;
      el.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      el.classList.remove('is-dragging');
    };

    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
  });

  /* =====================================================================
     7. MEMPHIS TOY REMIX & SCROLL REVEALS & COUNTERS
     ===================================================================== */
  const memphisToy = document.getElementById('memphisToy');
  if (memphisToy) {
    const colors = ['#D9FF43', '#465CFF', '#B9A5FF', '#F5F2E9', '#FF7448'];
    let remixStep = 0;
    memphisToy.addEventListener('click', () => {
      remixStep++;
      const shapes = memphisToy.querySelectorAll('circle, polygon, rect');
      shapes.forEach((s, idx) => {
        s.setAttribute('fill', colors[(remixStep + idx) % colors.length]);
      });
    });
  }

  // Scroll Reveal Observer
  const revealItems = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Animated Counters
  const countersGrid = document.getElementById('countersGrid');
  let countersAnimated = false;

  function runCounters() {
    if (countersAnimated) return;
    countersAnimated = true;

    document.querySelectorAll('[data-counter-target]').forEach((el) => {
      const target = parseInt(el.dataset.counterTarget, 10);
      const pad = parseInt(el.dataset.counterPad || '2', 10);
      let current = 0;
      const stepTime = prefersReducedMotion ? 10 : 120;

      const timer = setInterval(() => {
        current += 1;
        el.textContent = String(current).padStart(pad, '0');
        if (current >= target) clearInterval(timer);
      }, stepTime);
    });

    const infEl = document.querySelector('[data-counter-infinity]');
    if (infEl) {
      if (prefersReducedMotion) {
        infEl.textContent = '∞';
      } else {
        const seq = ['08', '16', '32', '64', '99', '∞'];
        let idx = 0;
        const t = setInterval(() => {
          infEl.textContent = seq[idx++];
          if (idx >= seq.length) clearInterval(t);
        }, 95);
      }
    }
  }

  if (countersGrid && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        runCounters();
        counterObserver.disconnect();
      }
    }, { threshold: 0.3 });
    counterObserver.observe(countersGrid);
  } else {
    runCounters();
  }

  /* =====================================================================
     8. BENTO GRID & ACTIVITY CARD EXPANSIONS + POINTER TILT
     ===================================================================== */
  document.querySelectorAll('[data-bento-card]').forEach((card) => {
    const toggleCard = () => {
      const expanded = card.classList.toggle('is-expanded');
      card.setAttribute('aria-expanded', String(expanded));
      const hint = card.querySelector('.bento-expand-hint');
      if (hint) hint.textContent = expanded ? '− CLOSE' : '+ EXPAND';
    };
    card.addEventListener('click', toggleCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCard();
      }
    });
  });

  document.querySelectorAll('[data-toggle-activity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const world = btn.closest('[data-activity-world]');
      if (!world) return;
      const expanded = world.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', String(expanded));
      btn.textContent = expanded ? '− HIDE BRIEF' : '+ EVENT BRIEF';
    });
  });

  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-pointer-tilt]').forEach((visual) => {
      const inner = visual.firstElementChild;
      if (!inner) return;
      visual.addEventListener('mousemove', (e) => {
        const rect = visual.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
        inner.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      visual.addEventListener('mouseleave', () => {
        inner.style.transform = '';
      });
    });
  }

  /* =====================================================================
     9. REGISTRATION FORM, CUSTOM DROPDOWN & LOCALSTORAGE
     ===================================================================== */
  const STORAGE_KEY = 'technova2026_registrations';
  const form = document.getElementById('registrationForm');
  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('emailAddress');
  const hiddenActivityInput = document.getElementById('selectedActivityInput');

  const previewName = document.getElementById('previewName');
  const previewActivity = document.getElementById('previewActivity');

  const customSelect = document.getElementById('customActivitySelect');
  const selectTrigger = document.getElementById('activitySelectTrigger');
  const selectText = document.getElementById('activitySelectText');
  const selectOptions = document.querySelectorAll('.custom-select-option');

  const groupName = document.getElementById('groupName');
  const groupEmail = document.getElementById('groupEmail');
  const groupActivity = document.getElementById('groupActivity');
  const errorName = document.getElementById('errorName');
  const errorEmail = document.getElementById('errorEmail');
  const errorActivity = document.getElementById('errorActivity');

  const registrationCard = document.getElementById('registrationCard');
  const successPanel = document.getElementById('successPanel');
  const confirmName = document.getElementById('confirmName');
  const confirmActivity = document.getElementById('confirmActivity');
  const confirmId = document.getElementById('confirmId');
  const registerAnotherBtn = document.getElementById('registerAnotherBtn');

  const savedSummaryBar = document.getElementById('savedSummaryBar');
  const savedCountText = document.getElementById('savedCountText');
  const clearSavedBtn = document.getElementById('clearSavedBtn');

  function getSavedRegistrations() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function refreshSavedSummary() {
    const list = getSavedRegistrations();
    if (savedSummaryBar && savedCountText) {
      if (list.length > 0) {
        savedSummaryBar.style.display = 'flex';
        savedCountText.textContent = `${list.length} SAVED PASS${list.length > 1 ? 'ES' : ''} ON THIS DEVICE`;
      } else {
        savedSummaryBar.style.display = 'none';
      }
    }
  }
  refreshSavedSummary();

  if (clearSavedBtn) {
    clearSavedBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      refreshSavedSummary();
    });
  }

  const activityColors = {
    'CodeStorm': { bg: '#465CFF', fg: '#F5F2E9' },
    'AI Innovators': { bg: '#B9A5FF', fg: '#171717' },
    'RoboWars': { bg: '#FF7448', fg: '#171717' }
  };

  function setSelectedActivity(value) {
    hiddenActivityInput.value = value;
    selectText.textContent = value || 'Choose an activity...';
    selectOptions.forEach((opt) => {
      opt.setAttribute('aria-selected', String(opt.dataset.value === value));
    });
    if (previewActivity) {
      previewActivity.textContent = value ? value.toUpperCase() : 'SELECT AN ACTIVITY';
      const scheme = activityColors[value] || { bg: '#465CFF', fg: '#F5F2E9' };
      previewActivity.style.backgroundColor = scheme.bg;
      previewActivity.style.color = scheme.fg;
    }
    clearFieldError(groupActivity, errorActivity);
  }

  function closeDropdown() {
    if (!customSelect || !selectTrigger) return;
    customSelect.classList.remove('is-open');
    selectTrigger.setAttribute('aria-expanded', 'false');
  }

  if (selectTrigger && customSelect) {
    selectTrigger.addEventListener('click', () => {
      const isOpen = customSelect.classList.toggle('is-open');
      selectTrigger.setAttribute('aria-expanded', String(isOpen));
    });

    selectOptions.forEach((opt) => {
      opt.addEventListener('click', () => {
        setSelectedActivity(opt.dataset.value);
        closeDropdown();
        selectTrigger.focus();
      });
      opt.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSelectedActivity(opt.dataset.value);
          closeDropdown();
          selectTrigger.focus();
        } else if (e.key === 'Escape') {
          closeDropdown();
          selectTrigger.focus();
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!customSelect.contains(e.target)) closeDropdown();
    });
  }

  // Live Pass Preview Sync
  if (fullNameInput && previewName) {
    fullNameInput.addEventListener('input', () => {
      const val = fullNameInput.value.trim();
      previewName.textContent = val ? val.toUpperCase() : 'YOUR NAME HERE';
      clearFieldError(groupName, errorName);
    });
  }

  if (emailInput) {
    emailInput.addEventListener('input', () => clearFieldError(groupEmail, errorEmail));
  }

  // Activity CTA buttons auto-select event & scroll to registration
  document.querySelectorAll('[data-select-activity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const activity = btn.getAttribute('data-select-activity');
      if (successPanel && successPanel.classList.contains('is-visible')) {
        successPanel.classList.remove('is-visible');
        if (registrationCard) registrationCard.style.display = 'block';
      }
      setSelectedActivity(activity);
      const regSection = document.getElementById('register');
      if (regSection) {
        regSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        setTimeout(() => {
          if (fullNameInput) fullNameInput.focus({ preventScroll: true });
        }, 500);
      }
    });
  });

  function setFieldError(group, errEl, message) {
    if (group) {
      group.classList.add('has-error');
      group.classList.remove('is-shaking');
      void group.offsetWidth;
      group.classList.add('is-shaking');
    }
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(group, errEl) {
    if (group) group.classList.remove('has-error', 'is-shaking');
    if (errEl) errEl.textContent = '';
  }

  function generateRegId(activity) {
    const prefixMap = {
      'CodeStorm': 'CS',
      'AI Innovators': 'AI',
      'RoboWars': 'RW'
    };
    const code = prefixMap[activity] || 'TN';
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `TN26-${code}-${rand}`;
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = fullNameInput.value.trim();
      const email = emailInput.value.trim();
      const activity = hiddenActivityInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      let isValid = true;

      if (!name) {
        setFieldError(groupName, errorName, 'Please enter your full name.');
        isValid = false;
      } else {
        clearFieldError(groupName, errorName);
      }

      if (!email) {
        setFieldError(groupEmail, errorEmail, 'Please enter your email address.');
        isValid = false;
      } else if (!emailPattern.test(email)) {
        setFieldError(groupEmail, errorEmail, 'Please enter a valid email address (e.g. name@domain.com).');
        isValid = false;
      } else {
        clearFieldError(groupEmail, errorEmail);
      }

      if (!activity) {
        setFieldError(groupActivity, errorActivity, 'Please select an activity.');
        isValid = false;
      } else {
        clearFieldError(groupActivity, errorActivity);
      }

      if (!isValid) return;

      const regId = generateRegId(activity);
      const record = {
        id: regId,
        fullName: name,
        email: email,
        activity: activity,
        timestamp: new Date().toISOString()
      };

      const existing = getSavedRegistrations();
      existing.push(record);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
      } catch {
        // Storage quota fallback silently ignored
      }

      confirmName.textContent = name;
      confirmActivity.textContent = activity;
      confirmId.textContent = regId;

      form.reset();
      setSelectedActivity('');
      if (previewName) previewName.textContent = 'YOUR NAME HERE';
      refreshSavedSummary();

      if (registrationCard) registrationCard.style.display = 'none';
      if (successPanel) successPanel.classList.add('is-visible');
    });
  }

  if (registerAnotherBtn) {
    registerAnotherBtn.addEventListener('click', () => {
      if (successPanel) successPanel.classList.remove('is-visible');
      if (registrationCard) registrationCard.style.display = 'block';
      if (fullNameInput) fullNameInput.focus();
    });
  }

  const copyRegIdBtn = document.getElementById('copyRegIdBtn');
  if (copyRegIdBtn && confirmId) {
    copyRegIdBtn.addEventListener('click', async () => {
      const text = confirmId.textContent.trim();
      if (!text || text === '—') return;
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(text);
        }
        copyRegIdBtn.textContent = 'COPIED ✓';
        setTimeout(() => {
          copyRegIdBtn.textContent = 'COPY PASS ID';
        }, 1800);
      } catch {
        copyRegIdBtn.textContent = text;
      }
    });
  }

  /* =====================================================================
     10. BACK TO TOP
     ===================================================================== */
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
})();
