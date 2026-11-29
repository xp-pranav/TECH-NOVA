(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =====================================================================
     1. OPTIONAL WEB AUDIO MICRO-SYNTH
     ===================================================================== */
  let soundEnabled = false;
  let audioCtx = null;
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundLabel = document.getElementById('soundLabel');

  function playTone(freq, duration = 0.06, type = 'square', gainLevel = 0.035) {
    if (!soundEnabled) return;
    try {
      const AudioContextRef = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextRef) return;
      if (!audioCtx) audioCtx = new AudioContextRef();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainLevel, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore audio block errors
    }
  }

  function playChord(freqs) {
    freqs.forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.13, 'triangle', 0.035), idx * 55);
    });
  }

  /* =====================================================================
     2. NEO-BRUTALIST TOAST STACK (Pauses on Hover, Smooth Exit)
     ===================================================================== */
  const toastViewport = document.getElementById('toastViewport');

  function showToast(tag, message) {
    if (!toastViewport) return;
    const toast = document.createElement('div');
    toast.className = 'brutal-toast';

    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.alignItems = 'center';
    left.style.gap = '9px';

    const badge = document.createElement('span');
    badge.className = 'brutal-toast-tag';
    badge.textContent = tag;

    const msg = document.createElement('span');
    msg.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'brutal-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '✕';

    left.append(badge, msg);
    toast.append(left, closeBtn);
    toastViewport.appendChild(toast);

    while (toastViewport.children.length > 3) {
      toastViewport.firstElementChild.remove();
    }

    requestAnimationFrame(() => toast.classList.add('is-shown'));

    let timer = null;
    const dismiss = () => {
      if (toast.classList.contains('is-leaving')) return;
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 260);
    };

    const startTimer = () => {
      timer = setTimeout(dismiss, 2800);
    };
    const pauseTimer = () => {
      if (timer) clearTimeout(timer);
    };

    toast.addEventListener('mouseenter', pauseTimer);
    toast.addEventListener('mouseleave', startTimer);
    closeBtn.addEventListener('click', dismiss);
    startTimer();
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
      if (soundLabel) soundLabel.textContent = soundEnabled ? 'SFX On' : 'SFX Off';
      if (soundEnabled) playChord([440, 554, 659]);
      showToast('AUDIO', soundEnabled ? 'Synth sound effects enabled' : 'Sound muted');
    });
  }

  /* =====================================================================
     3. THEME SWITCHER & BLUEPRINT GRID & WIREFRAME TYPE
     ===================================================================== */
  const THEME_KEY = 'technova2026_theme';
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const mobileThemeBtn = document.getElementById('mobileThemeBtn');
  const themeLabel = document.getElementById('themeLabel');

  function applyTheme(theme) {
    const isNight = theme === 'night';
    document.documentElement.setAttribute('data-theme', isNight ? 'night' : 'paper');
    if (themeToggleBtn) themeToggleBtn.setAttribute('aria-pressed', String(isNight));
    if (themeLabel) themeLabel.textContent = isNight ? 'Night Lab' : 'Paper';
    try {
      localStorage.setItem(THEME_KEY, isNight ? 'night' : 'paper');
    } catch {
      // Ignore storage error
    }
  }

  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'night' || saved === 'paper') applyTheme(saved);
  } catch {
    // Ignore
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'night' ? 'paper' : 'night';
    applyTheme(next);
    playTone(next === 'night' ? 340 : 520, 0.07);
    showToast('THEME', next === 'night' ? 'Night Lab dark mode' : 'Paper Cream daylight mode');
  }

  if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
  if (mobileThemeBtn) mobileThemeBtn.addEventListener('click', toggleTheme);

  const blueprintToggleBtn = document.getElementById('blueprintToggleBtn');
  if (blueprintToggleBtn) {
    blueprintToggleBtn.addEventListener('click', () => {
      const active = document.body.classList.toggle('blueprint-active');
      blueprintToggleBtn.setAttribute('aria-pressed', String(active));
      playTone(active ? 680 : 420, 0.06);
      showToast('GRID', active ? 'Blueprint architectural grid active' : 'Default paper grid');
    });
  }

  const wireframeToggleBtn = document.getElementById('wireframeToggleBtn');
  const heroDisplayTitle = document.getElementById('heroDisplayTitle');
  if (wireframeToggleBtn && heroDisplayTitle) {
    wireframeToggleBtn.addEventListener('click', () => {
      const active = heroDisplayTitle.classList.toggle('is-wireframe');
      wireframeToggleBtn.setAttribute('aria-pressed', String(active));
      playTone(active ? 610 : 450, 0.06);
    });
  }

  /* =====================================================================
     4. GPU SCROLL PROGRESS, HEADER STATE & NAV OBSERVER
     ===================================================================== */
  const heroSection = document.querySelector('.hero-section');
  const siteHeader = document.getElementById('siteHeader');
  const heroScrollFill = document.getElementById('heroScrollFill');
  const scrollPctLabel = document.getElementById('scrollPctLabel');

  requestAnimationFrame(() => {
    if (heroSection) heroSection.classList.add('is-ready');
  });

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    const pct = Math.round(ratio * 100);

    document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
    if (heroScrollFill) heroScrollFill.style.transform = `scaleX(${Math.max(0.12, ratio).toFixed(4)})`;
    if (scrollPctLabel) scrollPctLabel.textContent = pct + '%';
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', scrollTop > 24);
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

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
     5. GPU CURSOR RETICLE & MAGNETIC BUTTONS (Fine Pointer)
     ===================================================================== */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorFollower = document.querySelector('.cursor-follower');
  const cursorLabel = document.querySelector('.cursor-label');
  const supportsFinePointer = isFinePointer || window.matchMedia('(any-pointer: fine)').matches;

  if (supportsFinePointer && cursorDot && cursorFollower) {
    let mouseX = -100;
    let mouseY = -100;
    let followX = -100;
    let followY = -100;
    let rafId = null;
    let cursorVisible = false;
    let pressed = false;

    function applyCursorTransforms() {
      const dotScale = pressed ? 0.78 : 1;
      const ringScale = pressed ? 0.88 : 1;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) scale(${dotScale})`;
      cursorFollower.style.transform = `translate3d(${followX.toFixed(1)}px, ${followY.toFixed(1)}px, 0) scale(${ringScale})`;
    }

    function renderCursor() {
      if (prefersReducedMotion) {
        followX = mouseX;
        followY = mouseY;
        applyCursorTransforms();
        rafId = null;
        return;
      }

      followX += (mouseX - followX) * 0.24;
      followY += (mouseY - followY) * 0.24;

      if (Math.abs(mouseX - followX) < 0.35 && Math.abs(mouseY - followY) < 0.35) {
        followX = mouseX;
        followY = mouseY;
        applyCursorTransforms();
        rafId = null;
      } else {
        applyCursorTransforms();
        rafId = requestAnimationFrame(renderCursor);
      }
    }

    function hideCursor() {
      cursorVisible = false;
      cursorDot.style.opacity = '0';
      cursorFollower.style.opacity = '0';
    }

    function updateCursorTarget(targetEl) {
      if (!targetEl || !(targetEl instanceof Element)) {
        cursorFollower.classList.remove('has-label');
        return;
      }

      if (targetEl.closest('input:not([type="range"]), textarea, select')) {
        hideCursor();
        cursorFollower.classList.remove('has-label');
        return;
      }

      if (!cursorVisible) {
        cursorVisible = true;
        cursorDot.style.opacity = '1';
        cursorFollower.style.opacity = '1';
      }

      const labeled = targetEl.closest('[data-cursor]');
      if (labeled && cursorLabel) {
        cursorLabel.textContent = labeled.getAttribute('data-cursor') || 'EXPLORE';
        cursorFollower.classList.add('has-label');
      } else if (targetEl.closest('input[type="range"]')) {
        if (cursorLabel) cursorLabel.textContent = 'SLIDE';
        cursorFollower.classList.add('has-label');
      } else if (targetEl.closest('[role="option"]')) {
        if (cursorLabel) cursorLabel.textContent = 'SELECT';
        cursorFollower.classList.add('has-label');
      } else if (targetEl.closest('a, button, [role="button"], [role="slider"]')) {
        if (cursorLabel) cursorLabel.textContent = 'CLICK';
        cursorFollower.classList.add('has-label');
      } else {
        cursorFollower.classList.remove('has-label');
      }
    }

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') {
        document.body.classList.remove('custom-cursor-active');
        hideCursor();
        return;
      }

      if (!document.body.classList.contains('custom-cursor-active')) {
        document.body.classList.add('custom-cursor-active');
        followX = e.clientX;
        followY = e.clientY;
      }

      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) scale(${pressed ? 0.78 : 1})`;

      updateCursorTarget(e.target);

      if (!rafId) rafId = requestAnimationFrame(renderCursor);
    }, { passive: true });

    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      pressed = true;
      cursorFollower.classList.add('is-pressed');
      applyCursorTransforms();
    });

    document.addEventListener('pointerup', () => {
      pressed = false;
      cursorFollower.classList.remove('is-pressed');
      applyCursorTransforms();
    });

    window.addEventListener('scroll', () => {
      if (cursorVisible && mouseX >= 0 && mouseY >= 0) {
        updateCursorTarget(document.elementFromPoint(mouseX, mouseY));
      }
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', hideCursor);
    window.addEventListener('blur', hideCursor);

    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        if (prefersReducedMotion) return;
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* =====================================================================
     6. INSTANT COMMAND PALETTE (Zero animation on open/close)
     ===================================================================== */
  const cmdBackdrop = document.getElementById('cmdBackdrop');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdOpenBtn = document.getElementById('cmdOpenBtn');
  const cmdCloseBtn = document.getElementById('cmdCloseBtn');

  let commandActions = [
    { label: 'Jump to Home Hero', hint: '#home', run: () => document.getElementById('home')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }) },
    { label: 'Jump to Interactive Bento Lab', hint: '#about', run: () => document.getElementById('about')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }) },
    { label: 'Jump to Three Playable Arenas', hint: '#activities', run: () => document.getElementById('activities')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }) },
    { label: 'Jump to Pass Forge & Registration', hint: '#register', run: () => document.getElementById('register')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }) },
    { label: 'Toggle Theme (Paper / Night Lab)', hint: 'THEME', run: toggleTheme },
    { label: 'Toggle Blueprint Grid Overlay', hint: 'GRID', run: () => blueprintToggleBtn?.click() },
    { label: 'Toggle Wireframe Hero Typography', hint: 'TYPE', run: () => wireframeToggleBtn?.click() },
    { label: 'Toggle Web Audio SFX', hint: 'AUDIO', run: () => soundToggleBtn?.click() }
  ];

  let filteredCmds = commandActions;
  let activeCmdIdx = 0;

  function renderCmdList() {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    if (filteredCmds.length === 0) {
      const li = document.createElement('li');
      li.className = 'cmd-item';
      li.textContent = 'No matching commands found.';
      cmdList.appendChild(li);
      return;
    }

    filteredCmds.forEach((cmd, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item' + (idx === activeCmdIdx ? ' is-selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === activeCmdIdx));

      const lbl = document.createElement('span');
      lbl.textContent = cmd.label;

      const kbd = document.createElement('span');
      kbd.className = 'cmd-item-kbd';
      kbd.textContent = cmd.hint;

      btn.append(lbl, kbd);
      btn.addEventListener('click', () => {
        closeCmdPalette();
        cmd.run();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function openCmdPalette() {
    if (!cmdBackdrop) return;
    cmdBackdrop.classList.add('is-open');
    filteredCmds = commandActions;
    activeCmdIdx = 0;
    if (cmdInput) {
      cmdInput.value = '';
      renderCmdList();
      cmdInput.focus();
    }
  }

  function closeCmdPalette() {
    if (!cmdBackdrop) return;
    cmdBackdrop.classList.remove('is-open');
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmdPalette);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener('click', closeCmdPalette);
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdBackdrop) closeCmdPalette();
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      filteredCmds = commandActions.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
      activeCmdIdx = 0;
      renderCmdList();
    });

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCmds.length) activeCmdIdx = (activeCmdIdx + 1) % filteredCmds.length;
        renderCmdList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCmds.length) activeCmdIdx = (activeCmdIdx - 1 + filteredCmds.length) % filteredCmds.length;
        renderCmdList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCmds[activeCmdIdx]) {
          const picked = filteredCmds[activeCmdIdx];
          closeCmdPalette();
          picked.run();
        }
      } else if (e.key === 'Escape') {
        closeCmdPalette();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop && cmdBackdrop.classList.contains('is-open')) {
        closeCmdPalette();
      } else {
        openCmdPalette();
      }
    } else if (e.key === 'Escape' && cmdBackdrop && cmdBackdrop.classList.contains('is-open')) {
      closeCmdPalette();
    }
  });

  window.TN = {
    prefersReducedMotion,
    isFinePointer,
    playTone,
    playChord,
    showToast,
    registerCommands(extra) {
      commandActions = commandActions.concat(extra);
    }
  };
})();
