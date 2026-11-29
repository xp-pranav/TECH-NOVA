(function () {
  'use strict';

  const TN = window.TN || {
    prefersReducedMotion: false,
    isFinePointer: true,
    playTone: () => {},
    playChord: () => {},
    showToast: () => {}
  };

  /* =====================================================================
     1. EXPANDABLE EVENT BRIEFS
     ===================================================================== */
  document.querySelectorAll('[data-toggle-activity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const world = btn.closest('[data-activity-world]');
      if (!world) return;
      const expanded = world.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', String(expanded));
      btn.textContent = expanded ? '− Hide Brief' : '+ Event Brief';
      TN.playTone(expanded ? 580 : 420, 0.05);
    });
  });

  /* =====================================================================
     2. WORLD 01: CODESTORM — INTERACTIVE BFS PATHFINDER + TERMINAL SHELL
     ===================================================================== */
  const ROWS = 4;
  const COLS = 10;
  const START = [0, 0];
  const GOAL = [3, 9];
  const defaultWalls = new Set(['0,3', '1,3', '2,3', '1,6', '2,6', '3,6']);
  let walls = new Set(defaultWalls);
  let bfsRunning = false;

  const bfsGrid = document.getElementById('bfsGrid');
  const runBfsBtn = document.getElementById('runBfsBtn');
  const resetBfsBtn = document.getElementById('resetBfsBtn');
  const bfsStatLabel = document.getElementById('bfsStatLabel');
  const terminalLog = document.getElementById('terminalLog');
  const terminalInput = document.getElementById('terminalInput');

  function appendTerminalLine(text, color = '#D9FF43') {
    if (!terminalLog) return;
    const div = document.createElement('div');
    div.style.color = color;
    div.textContent = text;
    terminalLog.appendChild(div);
    terminalLog.scrollTop = terminalLog.scrollHeight;
  }

  function renderBfsGrid() {
    if (!bfsGrid) return;
    bfsGrid.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const key = `${r},${c}`;
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'bfs-cell';
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);

        const isStart = r === START[0] && c === START[1];
        const isGoal = r === GOAL[0] && c === GOAL[1];
        if (isStart) {
          cell.classList.add('is-start');
          cell.textContent = 'S';
          cell.setAttribute('aria-label', 'Start cell');
        } else if (isGoal) {
          cell.classList.add('is-goal');
          cell.textContent = 'G';
          cell.setAttribute('aria-label', 'Goal cell');
        } else {
          if (walls.has(key)) cell.classList.add('is-wall');
          cell.setAttribute('aria-label', `Grid cell ${r + 1},${c + 1}`);
          cell.addEventListener('click', () => {
            if (bfsRunning) return;
            clearBfsHighlights();
            if (walls.has(key)) {
              walls.delete(key);
              cell.classList.remove('is-wall');
            } else {
              walls.add(key);
              cell.classList.add('is-wall');
            }
            TN.playTone(walls.has(key) ? 310 : 510, 0.04);
          });
        }
        bfsGrid.appendChild(cell);
      }
    }
  }

  function getCellEl(r, c) {
    return bfsGrid ? bfsGrid.querySelector(`[data-r="${r}"][data-c="${c}"]`) : null;
  }

  function clearBfsHighlights() {
    if (!bfsGrid) return;
    bfsGrid.querySelectorAll('.bfs-cell').forEach((el) => {
      el.classList.remove('is-visited', 'is-path');
    });
    if (bfsStatLabel) bfsStatLabel.textContent = 'PATH: READY';
  }

  function runBfs() {
    if (bfsRunning || !bfsGrid) return;
    clearBfsHighlights();
    bfsRunning = true;

    const queue = [[START[0], START[1]]];
    const visited = new Set([`${START[0]},${START[1]}`]);
    const parent = new Map();
    const visitOrder = [];
    let found = false;

    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      visitOrder.push([r, c]);
      if (r === GOAL[0] && c === GOAL[1]) {
        found = true;
        break;
      }
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        const nKey = `${nr},${nc}`;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        if (walls.has(nKey) || visited.has(nKey)) continue;
        visited.add(nKey);
        parent.set(nKey, `${r},${c}`);
        queue.push([nr, nc]);
      }
    }

    const path = [];
    if (found) {
      let cur = `${GOAL[0]},${GOAL[1]}`;
      while (cur) {
        const [pr, pc] = cur.split(',').map(Number);
        path.push([pr, pc]);
        cur = parent.get(cur);
      }
      path.reverse();
    }

    const stepMs = TN.prefersReducedMotion ? 0 : 20;
    appendTerminalLine(`$ ./bfs --grid=10x4 --walls=${walls.size}`, '#F5F2E9');

    if (stepMs === 0) {
      visitOrder.forEach(([r, c]) => getCellEl(r, c)?.classList.add('is-visited'));
      path.forEach(([r, c]) => getCellEl(r, c)?.classList.add('is-path'));
      bfsRunning = false;
      const msg = found ? `PATH: ${path.length - 1} STEPS` : 'NO PATH — BLOCKED';
      if (bfsStatLabel) bfsStatLabel.textContent = msg;
      appendTerminalLine(found ? `[AC] Shortest path: ${path.length - 1} steps` : '[WARN] Goal unreachable', found ? '#D9FF43' : '#FF7448');
      return;
    }

    visitOrder.forEach(([r, c], idx) => {
      setTimeout(() => {
        const el = getCellEl(r, c);
        if (el && !el.classList.contains('is-start') && !el.classList.contains('is-goal')) {
          el.classList.add('is-visited');
        }
        if (idx === visitOrder.length - 1) {
          if (found) {
            path.forEach(([pr, pc], pIdx) => {
              setTimeout(() => {
                const pel = getCellEl(pr, pc);
                if (pel && !pel.classList.contains('is-start') && !pel.classList.contains('is-goal')) {
                  pel.classList.add('is-path');
                }
                if (pIdx === path.length - 1) {
                  bfsRunning = false;
                  if (bfsStatLabel) bfsStatLabel.textContent = `PATH: ${path.length - 1} STEPS`;
                  appendTerminalLine(`[AC] Shortest path: ${path.length - 1} steps • ${visitOrder.length} explored`, '#D9FF43');
                  TN.playChord([523, 659]);
                }
              }, pIdx * 28);
            });
          } else {
            bfsRunning = false;
            if (bfsStatLabel) bfsStatLabel.textContent = 'NO PATH — BLOCKED';
            appendTerminalLine('[BLOCKED] Remove a wall to reach Goal (G).', '#FF7448');
            TN.playTone(210, 0.12, 'sawtooth');
          }
        }
      }, idx * stepMs);
    });
  }

  renderBfsGrid();
  if (runBfsBtn) runBfsBtn.addEventListener('click', runBfs);
  if (resetBfsBtn) {
    resetBfsBtn.addEventListener('click', () => {
      if (bfsRunning) return;
      walls = new Set();
      renderBfsGrid();
      if (bfsStatLabel) bfsStatLabel.textContent = 'WALLS CLEARED';
      appendTerminalLine('$ walls cleared — click cells or run bfs', '#B9A5FF');
      TN.playTone(430, 0.05);
    });
  }

  if (terminalInput) {
    terminalInput.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const cmd = terminalInput.value.trim().toLowerCase();
      terminalInput.value = '';
      if (!cmd) return;

      appendTerminalLine(`$ ${cmd}`, '#F5F2E9');
      if (cmd === 'help') {
        appendTerminalLine('Commands: run | reset | rules | prizes | clear | register', '#B9A5FF');
      } else if (cmd === 'run') {
        runBfs();
      } else if (cmd === 'reset') {
        walls = new Set(defaultWalls);
        renderBfsGrid();
      } else if (cmd === 'rules') {
        appendTerminalLine('180 mins • Solo/Duo • Zero internet access • C++/Py/Java', '#D9FF43');
      } else if (cmd === 'prizes') {
        appendTerminalLine('Top 3 teams win trophies, certificates & tech swag.', '#D9FF43');
      } else if (cmd === 'clear') {
        if (terminalLog) terminalLog.innerHTML = '';
      } else if (cmd === 'register') {
        preselectActivityAndScroll('CodeStorm');
      } else {
        appendTerminalLine(`Unknown command "${cmd}". Type "help".`, '#FF7448');
      }
    });
  }

  /* =====================================================================
     3. WORLD 02: AI INNOVATORS — ANIMATED SIGNAL PACKET GRAPH
     ===================================================================== */
  const aiNodeProfiles = {
    vision: { y: 38, focus: 'Edge Vision Track', prompt: 'Real-time camera defect & campus safety detection.', baseConf: 96 },
    agents: { y: 95, focus: 'Autonomous Agents Track', prompt: 'Multi-step research & workflow automation copilots.', baseConf: 94 },
    voice: { y: 152, focus: 'Multimodal Voice Track', prompt: 'Low-latency vernacular tutoring & accessibility UI.', baseConf: 92 }
  };
  let activeAiNode = 'vision';

  const aiFocusLabel = document.getElementById('aiFocusLabel');
  const aiPromptLabel = document.getElementById('aiPromptLabel');
  const aiConfLabel = document.getElementById('aiConfLabel');
  const aiTempSlider = document.getElementById('aiTempSlider');
  const fireInferenceBtn = document.getElementById('fireInferenceBtn');
  const neuralLinks = document.querySelectorAll('.neural-link');
  const neuralPacketLayer = document.getElementById('neuralPacketLayer');

  function updateAiReadout() {
    const profile = aiNodeProfiles[activeAiNode] || aiNodeProfiles.vision;
    const tempVal = aiTempSlider ? parseInt(aiTempSlider.value, 10) : 40;
    const tempFloat = (tempVal / 100).toFixed(2);
    const conf = Math.max(72, Math.min(99, Math.round(profile.baseConf - (tempVal - 40) * 0.14)));

    if (aiFocusLabel) aiFocusLabel.textContent = profile.focus;
    if (aiPromptLabel) aiPromptLabel.textContent = profile.prompt;
    if (aiConfLabel) aiConfLabel.textContent = `TEMP ${tempFloat} • ${conf}%`;
  }

  function spawnSignalPacket(x1, y1, x2, y2, color) {
    if (TN.prefersReducedMotion || !neuralPacketLayer) return;
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '5');
    dot.setAttribute('fill', color);
    dot.setAttribute('stroke', '#171717');
    dot.setAttribute('stroke-width', '2');
    neuralPacketLayer.appendChild(dot);

    const start = performance.now();
    const duration = 420;
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      dot.setAttribute('cx', (x1 + (x2 - x1) * t).toFixed(1));
      dot.setAttribute('cy', (y1 + (y2 - y1) * t).toFixed(1));
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        dot.remove();
      }
    }
    requestAnimationFrame(step);
  }

  function activateAiNode(nodeKey) {
    activeAiNode = nodeKey;
    const profile = aiNodeProfiles[nodeKey] || aiNodeProfiles.vision;

    neuralLinks.forEach((link) => {
      const grp = link.getAttribute('data-link-group');
      const isOut = link.hasAttribute('data-link-out');
      link.classList.toggle('is-firing', isOut || grp === nodeKey);
    });

    updateAiReadout();
    spawnSignalPacket(52, profile.y, 160, 95, '#D9FF43');
    setTimeout(() => {
      spawnSignalPacket(160, 95, 268, 66, '#465CFF');
      spawnSignalPacket(160, 95, 268, 126, '#FF7448');
    }, 240);
    TN.playChord([440, 587, 740]);
  }

  document.querySelectorAll('[data-ai-node]').forEach((node) => {
    node.addEventListener('click', () => activateAiNode(node.dataset.aiNode));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateAiNode(node.dataset.aiNode);
      }
    });
  });

  if (aiTempSlider) aiTempSlider.addEventListener('input', updateAiReadout);

  if (fireInferenceBtn) {
    const keys = ['vision', 'agents', 'voice'];
    fireInferenceBtn.addEventListener('click', () => {
      const next = keys[(keys.indexOf(activeAiNode) + 1) % keys.length];
      activateAiNode(next);
    });
  }
  updateAiReadout();

  /* =====================================================================
     4. WORLD 03: ROBOWARS — INTERACTIVE SVG COMBAT BOT ARENA SIMULATOR
     ===================================================================== */
  const weaponPresets = {
    spinner: { tag: 'SPINNER', baseMass: 5.4, baseRpm: 8800, elId: 'weaponSpinner' },
    flipper: { tag: 'FLIPPER', baseMass: 5.7, baseRpm: 5400, elId: 'weaponFlipper' },
    wedge: { tag: 'WEDGE', baseMass: 5.0, baseRpm: 4200, elId: 'weaponWedge' }
  };
  let activeWeapon = 'spinner';

  const roboWeaponBtns = document.querySelectorAll('[data-robo-weapon]');
  const roboTorqueSlider = document.getElementById('roboTorqueSlider');
  const roboArmorSlider = document.getElementById('roboArmorSlider');
  const roboTestBtn = document.getElementById('roboTestBtn');
  const roboTorqueStat = document.getElementById('roboTorqueStat');
  const roboWeaponStat = document.getElementById('roboWeaponStat');
  const roboWeightStat = document.getElementById('roboWeightStat');
  const roboChassisTag = document.getElementById('roboChassisTag');
  const roboBotGroup = document.getElementById('roboBotGroup');
  const roboTargetCrate = document.getElementById('roboTargetCrate');
  const worldRobowars = document.getElementById('world-robowars');

  function updateRoboSim(boost = false) {
    const preset = weaponPresets[activeWeapon] || weaponPresets.spinner;
    const driveVal = roboTorqueSlider ? parseInt(roboTorqueSlider.value, 10) : 55;
    const armorVal = roboArmorSlider ? parseInt(roboArmorSlider.value, 10) : 60;

    const torqueNm = Math.round(32 - (driveVal / 100) * 20);
    const rpm = Math.round(preset.baseRpm * (0.65 + (driveVal / 100) * 0.75) * (boost ? 1.5 : 1));
    const mass = (preset.baseMass + (armorVal / 100) * 2.9).toFixed(1);
    const isOverweight = parseFloat(mass) > 8.0;
    const dur = Math.max(0.8, (10 - (driveVal / 100) * 6.5) / (boost ? 3.2 : 1)).toFixed(2);

    if (worldRobowars) worldRobowars.style.setProperty('--gear-duration', `${dur}s`);
    if (roboChassisTag) roboChassisTag.textContent = preset.tag;
    if (roboTorqueStat) roboTorqueStat.textContent = `${torqueNm} Nm`;
    if (roboWeaponStat) roboWeaponStat.textContent = `${rpm.toLocaleString()} RPM`;
    if (roboWeightStat) {
      roboWeightStat.textContent = isOverweight ? `${mass} KG (OVER!)` : `${mass} / 8.0 KG`;
      roboWeightStat.style.color = isOverweight ? '#FF7448' : '#D9FF43';
    }

    ['weaponSpinner', 'weaponFlipper', 'weaponWedge'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = id === preset.elId ? '' : 'none';
    });
  }

  roboWeaponBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      roboWeaponBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeWeapon = btn.dataset.roboWeapon;
      updateRoboSim(false);
      TN.playTone(300, 0.08, 'sawtooth', 0.035);
    });
  });

  if (roboTorqueSlider) roboTorqueSlider.addEventListener('input', () => updateRoboSim(false));
  if (roboArmorSlider) roboArmorSlider.addEventListener('input', () => updateRoboSim(false));

  if (roboTestBtn) {
    roboTestBtn.addEventListener('click', () => {
      updateRoboSim(true);
      if (roboBotGroup) roboBotGroup.classList.add('is-striking');
      if (roboTargetCrate) roboTargetCrate.setAttribute('transform', 'translate(12, -8) rotate(8 258 72)');
      roboTestBtn.textContent = 'STRIKE!';
      TN.playTone(210, 0.16, 'sawtooth', 0.04);

      setTimeout(() => {
        if (roboBotGroup) roboBotGroup.classList.remove('is-striking');
        if (roboTargetCrate) roboTargetCrate.removeAttribute('transform');
        updateRoboSim(false);
        roboTestBtn.textContent = 'Test Weapon';
      }, 650);
    });
  }
  updateRoboSim(false);

  /* =====================================================================
     5. PASS FORGE — 3D FLIPPABLE LANYARD CREDENTIAL, VALIDATION & WALLET
     ===================================================================== */
  const STORAGE_KEY = 'technova2026_registrations';
  const form = document.getElementById('registrationForm');
  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('emailAddress');
  const hiddenActivityInput = document.getElementById('selectedActivityInput');
  const hiddenRoleInput = document.getElementById('selectedRoleInput');

  const passPreviewWrap = document.getElementById('passPreviewWrap');
  const passFlipInner = document.getElementById('passFlipInner');
  const livePassCard = document.getElementById('livePassCard');
  const flipPassBtn = document.getElementById('flipPassBtn');
  const previewName = document.getElementById('previewName');
  const previewRole = document.getElementById('previewRole');
  const previewActivity = document.getElementById('previewActivity');
  const previewBarcodeSvg = document.getElementById('previewBarcodeSvg');

  const customSelect = document.getElementById('customActivitySelect');
  const selectTrigger = document.getElementById('activitySelectTrigger');
  const selectText = document.getElementById('activitySelectText');
  const selectOptions = Array.from(document.querySelectorAll('.custom-select-option'));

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
  const confirmRole = document.getElementById('confirmRole');
  const registerAnotherBtn = document.getElementById('registerAnotherBtn');
  const copyRegIdBtn = document.getElementById('copyRegIdBtn');
  const downloadPassBtn = document.getElementById('downloadPassBtn');

  const savedWallet = document.getElementById('savedWallet');
  const savedCountText = document.getElementById('savedCountText');
  const savedWalletList = document.getElementById('savedWalletList');
  const clearSavedBtn = document.getElementById('clearSavedBtn');
  const confettiLayer = document.getElementById('confettiLayer');

  let lastMintedRecord = null;
  let passFlipped = false;

  if (flipPassBtn && passFlipInner) {
    flipPassBtn.addEventListener('click', () => {
      passFlipped = !passFlipped;
      passFlipInner.style.transform = '';
      passFlipInner.classList.toggle('is-flipped', passFlipped);
      flipPassBtn.textContent = passFlipped ? 'Front Side ↻' : 'Flip Pass ↻';
      TN.playTone(500, 0.05);
    });
  }

  const patternBtns = document.querySelectorAll('[data-pass-pattern]');
  patternBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      patternBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (livePassCard) {
        livePassCard.classList.remove('pass-pattern--diag', 'pass-pattern--dots', 'pass-pattern--grid');
        livePassCard.classList.add(`pass-pattern--${btn.dataset.passPattern}`);
      }
      TN.playTone(540, 0.04);
    });
  });

  if (TN.isFinePointer && !TN.prefersReducedMotion && passPreviewWrap && passFlipInner) {
    passPreviewWrap.addEventListener('mousemove', (e) => {
      if (passFlipped) return;
      const rect = passPreviewWrap.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      passFlipInner.style.transform = `rotateY(${(nx * 12).toFixed(1)}deg) rotateX(${(-ny * 9).toFixed(1)}deg)`;
    });
    passPreviewWrap.addEventListener('mouseleave', () => {
      passFlipInner.style.transform = '';
    });
  }

  function renderBarcode(seedStr) {
    if (!previewBarcodeSvg) return;
    const seed = (seedStr || 'TECHNOVA2026').toUpperCase();
    let x = 2;
    let bars = '';
    for (let i = 0; i < 34; i++) {
      const code = seed.charCodeAt(i % seed.length);
      const w = ((code + i * 7) % 3) + 1.5;
      const gap = ((code + i) % 2) + 1.8;
      bars += `<rect x="${x.toFixed(1)}" y="2" width="${w.toFixed(1)}" height="24" fill="${i % 5 === 0 ? '#D9FF43' : '#F5F2E9'}" />`;
      x += w + gap;
      if (x > 154) break;
    }
    previewBarcodeSvg.innerHTML = bars;
  }
  renderBarcode('TECHNOVA2026');

  function syncBarcodeSeed() {
    const seed = `${fullNameInput ? fullNameInput.value : ''}-${hiddenActivityInput ? hiddenActivityInput.value : ''}-${hiddenRoleInput ? hiddenRoleInput.value : ''}`;
    renderBarcode(seed);
  }

  const rolePickBtns = document.querySelectorAll('[data-pick-role]');
  rolePickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      rolePickBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const role = btn.dataset.pickRole;
      if (hiddenRoleInput) hiddenRoleInput.value = role;
      if (previewRole) previewRole.textContent = `ROLE: ${role.toUpperCase()}`;
      syncBarcodeSeed();
      TN.playTone(520, 0.05);
    });
  });

  function downloadPassSvg(record) {
    if (!record) return;
    const safe = (str) => String(str).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const colorMap = { 'CodeStorm': '#465CFF', 'AI Innovators': '#B9A5FF', 'RoboWars': '#FF7448' };
    const accent = colorMap[record.activity] || '#465CFF';
    const svgText = `
<svg xmlns="http://www.w3.org/2000/svg" width="760" height="400" viewBox="0 0 760 400">
  <rect width="760" height="400" fill="#F5F2E9" />
  <rect x="20" y="20" width="720" height="360" fill="#171717" stroke="#171717" stroke-width="4" />
  <rect x="14" y="14" width="720" height="360" fill="#F5F2E9" stroke="#171717" stroke-width="4" />
  <rect x="14" y="14" width="720" height="72" fill="${accent}" stroke="#171717" stroke-width="4" />
  <text x="42" y="59" font-family="monospace" font-weight="bold" font-size="24" fill="#171717">TECHNOVA® 2026 // OFFICIAL PASS</text>
  <rect x="548" y="28" width="160" height="42" fill="#D9FF43" stroke="#171717" stroke-width="3" />
  <text x="628" y="55" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="16" fill="#171717">${safe(record.id)}</text>
  <text x="42" y="145" font-family="monospace" font-size="14" fill="#555">PARTICIPANT</text>
  <text x="42" y="188" font-family="sans-serif" font-weight="bold" font-size="38" fill="#171717">${safe(record.fullName.toUpperCase())}</text>
  <text x="42" y="242" font-family="monospace" font-size="14" fill="#555">COMPETITIVE ARENA</text>
  <text x="42" y="274" font-family="monospace" font-weight="bold" font-size="22" fill="#171717">${safe(record.activity.toUpperCase())}</text>
  <text x="420" y="242" font-family="monospace" font-size="14" fill="#555">BUILDER ROLE</text>
  <text x="420" y="274" font-family="monospace" font-weight="bold" font-size="22" fill="#171717">${safe((record.role || 'Solo Hacker').toUpperCase())}</text>
  <line x1="42" y1="308" x2="706" y2="308" stroke="#171717" stroke-width="2" stroke-dasharray="8 6" />
  <text x="42" y="344" font-family="monospace" font-weight="bold" font-size="15" fill="#171717">15 DECEMBER 2026 • ITM SKILLS UNIVERSITY, NAVI MUMBAI</text>
</svg>`.trim();

    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    TN.showToast('PASS', `Downloaded ${record.id}.svg`);
  }

  function getSavedRegistrations() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveRegistrations(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage error
    }
  }

  function refreshSavedSummary() {
    const list = getSavedRegistrations();
    if (!savedWallet || !savedCountText || !savedWalletList) return;

    if (list.length === 0) {
      savedWallet.hidden = true;
      savedWalletList.innerHTML = '';
      return;
    }

    savedWallet.hidden = false;
    savedCountText.textContent = `${list.length} SAVED PASS${list.length > 1 ? 'ES' : ''} ON THIS DEVICE`;
    savedWalletList.innerHTML = '';

    list.slice().reverse().forEach((item) => {
      const chip = document.createElement('div');
      chip.className = 'wallet-pass-chip';

      const title = document.createElement('strong');
      title.textContent = `${item.fullName} — ${item.id}`;

      const meta = document.createElement('span');
      meta.textContent = `${item.activity} • ${item.role || 'Solo Hacker'}`;

      const actions = document.createElement('div');
      actions.className = 'wallet-pass-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'wallet-mini-btn';
      copyBtn.textContent = 'Copy ID';
      copyBtn.addEventListener('click', async () => {
        if (navigator.clipboard) {
          try { await navigator.clipboard.writeText(item.id); } catch { /* ignore */ }
        }
        copyBtn.textContent = 'Copied ✓';
        TN.showToast('COPIED', item.id);
        setTimeout(() => { copyBtn.textContent = 'Copy ID'; }, 1400);
      });

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'wallet-mini-btn';
      dlBtn.textContent = 'SVG Pass';
      dlBtn.addEventListener('click', () => downloadPassSvg(item));

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'wallet-mini-btn';
      rmBtn.textContent = 'Remove';
      rmBtn.addEventListener('click', () => {
        const updated = getSavedRegistrations().filter((r) => r.id !== item.id);
        saveRegistrations(updated);
        refreshSavedSummary();
        TN.showToast('WALLET', 'Pass removed from device');
      });

      actions.append(copyBtn, dlBtn, rmBtn);
      chip.append(title, meta, actions);
      savedWalletList.appendChild(chip);
    });
  }
  refreshSavedSummary();

  if (clearSavedBtn) {
    clearSavedBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      refreshSavedSummary();
      TN.playTone(320, 0.07);
      TN.showToast('WALLET', 'Cleared all local passes');
    });
  }

  const activityColors = {
    'CodeStorm': { bg: '#465CFF', fg: '#F5F2E9' },
    'AI Innovators': { bg: '#B9A5FF', fg: '#171717' },
    'RoboWars': { bg: '#FF7448', fg: '#171717' }
  };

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

  function setSelectedActivity(value) {
    if (hiddenActivityInput) hiddenActivityInput.value = value;
    if (selectText) selectText.textContent = value || 'Choose an activity...';
    selectOptions.forEach((opt) => {
      opt.setAttribute('aria-selected', String(opt.dataset.value === value));
    });
    if (previewActivity) {
      previewActivity.textContent = value ? value.toUpperCase() : 'SELECT AN ACTIVITY';
      const scheme = activityColors[value] || { bg: '#465CFF', fg: '#F5F2E9' };
      previewActivity.style.backgroundColor = scheme.bg;
      previewActivity.style.color = scheme.fg;
    }
    syncBarcodeSeed();
    clearFieldError(groupActivity, errorActivity);
  }

  function closeDropdown() {
    if (!customSelect || !selectTrigger) return;
    customSelect.classList.remove('is-open');
    selectTrigger.setAttribute('aria-expanded', 'false');
  }

  function openDropdown(focusSelected = true) {
    if (!customSelect || !selectTrigger) return;
    customSelect.classList.add('is-open');
    selectTrigger.setAttribute('aria-expanded', 'true');
    if (focusSelected && selectOptions.length) {
      const selected = selectOptions.find((o) => o.getAttribute('aria-selected') === 'true') || selectOptions[0];
      selected.focus();
    }
  }

  if (selectTrigger && customSelect) {
    selectTrigger.addEventListener('click', () => {
      if (customSelect.classList.contains('is-open')) {
        closeDropdown();
      } else {
        openDropdown(false);
      }
    });

    selectTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openDropdown(true);
      } else if (e.key === 'Escape') {
        closeDropdown();
      }
    });

    selectOptions.forEach((opt, idx) => {
      opt.addEventListener('click', () => {
        setSelectedActivity(opt.dataset.value);
        closeDropdown();
        selectTrigger.focus();
        TN.playTone(540, 0.05);
      });

      opt.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          selectOptions[(idx + 1) % selectOptions.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          selectOptions[(idx - 1 + selectOptions.length) % selectOptions.length].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          selectOptions[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          selectOptions[selectOptions.length - 1].focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSelectedActivity(opt.dataset.value);
          closeDropdown();
          selectTrigger.focus();
          TN.playTone(540, 0.05);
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

  if (fullNameInput && previewName) {
    fullNameInput.addEventListener('input', () => {
      const val = fullNameInput.value.trim();
      previewName.textContent = val ? val.toUpperCase() : 'YOUR NAME HERE';
      syncBarcodeSeed();
      clearFieldError(groupName, errorName);
    });
  }

  if (emailInput) {
    emailInput.addEventListener('input', () => clearFieldError(groupEmail, errorEmail));
  }

  function preselectActivityAndScroll(activity) {
    if (successPanel && successPanel.classList.contains('is-visible')) {
      successPanel.classList.remove('is-visible');
      if (registrationCard) registrationCard.style.display = 'block';
    }
    setSelectedActivity(activity);
    const regSection = document.getElementById('register');
    if (regSection) {
      regSection.scrollIntoView({ behavior: TN.prefersReducedMotion ? 'auto' : 'smooth' });
      setTimeout(() => {
        if (fullNameInput) fullNameInput.focus({ preventScroll: true });
      }, 420);
    }
    TN.playTone(580, 0.07);
    TN.showToast('ARENA', `Pre-selected ${activity}`);
  }

  document.querySelectorAll('[data-select-activity]').forEach((btn) => {
    btn.addEventListener('click', () => preselectActivityAndScroll(btn.getAttribute('data-select-activity')));
  });

  function generateRegId(activity) {
    const prefixMap = { 'CodeStorm': 'CS', 'AI Innovators': 'AI', 'RoboWars': 'RW' };
    const code = prefixMap[activity] || 'TN';
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `TN26-${code}-${rand}`;
  }

  function fireConfettiBurst() {
    if (TN.prefersReducedMotion || !confettiLayer) return;
    const colors = ['#D9FF43', '#465CFF', '#FF7448', '#B9A5FF'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.45;

    for (let i = 0; i < 26; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.style.backgroundColor = colors[i % colors.length];
      if (i % 3 === 0) el.style.borderRadius = '50%';
      confettiLayer.appendChild(el);

      const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.4;
      const dist = 120 + Math.random() * 260;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 80;
      const rot = Math.round((Math.random() - 0.5) * 420);

      el.animate(
        [
          { transform: 'translate(0, 0) scale(0.9) rotate(0deg)', opacity: 1 },
          { transform: `translate(${tx.toFixed(1)}px, ${(ty + 180).toFixed(1)}px) scale(1) rotate(${rot}deg)`, opacity: 0 }
        ],
        {
          duration: 850 + Math.random() * 300,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          fill: 'forwards'
        }
      ).onfinish = () => el.remove();
    }
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = fullNameInput.value.trim();
      const email = emailInput.value.trim();
      const activity = hiddenActivityInput.value.trim();
      const role = hiddenRoleInput ? hiddenRoleInput.value.trim() : 'Solo Hacker';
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

      if (!isValid) {
        TN.playTone(190, 0.14, 'sawtooth', 0.04);
        return;
      }

      const regId = generateRegId(activity);
      const record = { id: regId, fullName: name, email, activity, role, timestamp: new Date().toISOString() };
      lastMintedRecord = record;

      const existing = getSavedRegistrations();
      existing.push(record);
      saveRegistrations(existing);

      if (confirmName) confirmName.textContent = name;
      if (confirmActivity) confirmActivity.textContent = activity;
      if (confirmId) confirmId.textContent = regId;
      if (confirmRole) confirmRole.textContent = role;

      form.reset();
      setSelectedActivity('');
      if (hiddenRoleInput) hiddenRoleInput.value = 'Solo Hacker';
      rolePickBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.pickRole === 'Solo Hacker'));
      if (previewRole) previewRole.textContent = 'ROLE: SOLO HACKER';
      if (previewName) previewName.textContent = 'YOUR NAME HERE';
      syncBarcodeSeed();
      refreshSavedSummary();

      if (registrationCard) registrationCard.style.display = 'none';
      if (successPanel) successPanel.classList.add('is-visible');
      fireConfettiBurst();
      TN.playChord([523, 659, 784, 1046]);
      TN.showToast('MINTED', `Pass ${regId} saved`);
    });
  }

  if (registerAnotherBtn) {
    registerAnotherBtn.addEventListener('click', () => {
      if (successPanel) successPanel.classList.remove('is-visible');
      if (registrationCard) registrationCard.style.display = 'block';
      if (fullNameInput) fullNameInput.focus();
      TN.playTone(460, 0.05);
    });
  }

  if (copyRegIdBtn && confirmId) {
    copyRegIdBtn.addEventListener('click', async () => {
      const text = confirmId.textContent.trim();
      if (!text || text === '—') return;
      try {
        if (navigator.clipboard) await navigator.clipboard.writeText(text);
        copyRegIdBtn.textContent = 'Copied ✓';
        TN.showToast('COPIED', text);
        setTimeout(() => { copyRegIdBtn.textContent = 'Copy Pass ID'; }, 1800);
      } catch {
        copyRegIdBtn.textContent = text;
      }
    });
  }

  if (downloadPassBtn) {
    downloadPassBtn.addEventListener('click', () => {
      if (lastMintedRecord) downloadPassSvg(lastMintedRecord);
    });
  }

  if (window.TN) {
    window.TN.preselectActivityAndScroll = preselectActivityAndScroll;
    if (window.TN.registerCommands) {
      window.TN.registerCommands([
        { label: 'Run CodeStorm BFS Visualizer', hint: 'PLAY', run: () => { document.getElementById('world-codestorm')?.scrollIntoView({ behavior: TN.prefersReducedMotion ? 'auto' : 'smooth' }); runBfs(); } },
        { label: 'Fire AI Innovators Neural Signal', hint: 'PLAY', run: () => { document.getElementById('world-ai')?.scrollIntoView({ behavior: TN.prefersReducedMotion ? 'auto' : 'smooth' }); fireInferenceBtn?.click(); } },
        { label: 'Test RoboWars Strike Weapon', hint: 'PLAY', run: () => { document.getElementById('world-robowars')?.scrollIntoView({ behavior: TN.prefersReducedMotion ? 'auto' : 'smooth' }); roboTestBtn?.click(); } },
        { label: 'Register for CodeStorm', hint: 'MINT', run: () => preselectActivityAndScroll('CodeStorm') },
        { label: 'Register for AI Innovators', hint: 'MINT', run: () => preselectActivityAndScroll('AI Innovators') },
        { label: 'Register for RoboWars', hint: 'MINT', run: () => preselectActivityAndScroll('RoboWars') }
      ]);
    }
  }
})();
