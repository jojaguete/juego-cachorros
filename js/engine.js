(() => {
  'use strict';

  const {
    VIEW_W,
    VIEW_H,
    FLOOR_Y,
    OUTLINE,
    VISIBLE_SLOTS,
    LOADING_TIPS,
    INTRO_STORY_LINES,
    CHARACTERS,
    makeItemForChar
  } = window.GameConfig;

  const LEVELS = window.GAME_LEVELS || {};
  const EVENTS = window.GAME_EVENTS || {};

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const UI = {
    loadingOverlay: document.getElementById('loadingOverlay'),
    loadingTitle: document.getElementById('loadingTitle'),
    loadingTip: document.getElementById('loadingTip'),
    loadingBarFill: document.getElementById('loadingBarFill'),
    loadingPct: document.getElementById('loadingPct'),
    hud: document.getElementById('hud'),
    hudHearts: document.getElementById('hudHearts'),
    hudChar: document.getElementById('hudChar'),
    hudLevel: document.getElementById('hudLevel'),
    hudScore: document.getElementById('hudScore'),
    menuOverlay: document.getElementById('menuOverlay'),
    slotsContainer: document.getElementById('slotsContainer'),
    charOverlay: document.getElementById('charOverlay'),
    charSlotLabel: document.getElementById('charSlotLabel'),
    selectedLevelBtnText: document.getElementById('selectedLevelBtnText'),
    levelsModalOverlay: document.getElementById('levelsModalOverlay'),
    levelsModalGrid: document.getElementById('levelsModalGrid'),
    dialogueBox: document.getElementById('dialogueBox'),
    dialogueSpeaker: document.getElementById('dialogueSpeaker'),
    dialogueStep: document.getElementById('dialogueStep'),
    dialogueText: document.getElementById('dialogueText'),
    completeOverlay: document.getElementById('completeOverlay'),
    completeTitle: document.getElementById('completeTitle'),
    completeSubtitle: document.getElementById('completeSubtitle'),
    completeNextHint: document.getElementById('completeNextHint'),
    btnNextLevel: document.getElementById('btnNextLevel'),
    statScore: document.getElementById('statScore'),
    statItems: document.getElementById('statItems'),
    statBugs: document.getElementById('statBugs'),
    gameOverOverlay: document.getElementById('gameOverOverlay'),
    touchControls: document.getElementById('touchControls'),
    rotateOverlay: document.getElementById('rotateOverlay'),
    rotateCanvas: document.getElementById('rotateCanvas'),
    xmasPlaceStarWrap: document.getElementById('xmasPlaceStarWrap'),
    btnPlaceStar: document.getElementById('btnPlaceStar')
  };

  window.Game = {
    state: 'LOADING',
    activeSlot: 0,
    slotData: null,
    selectedLevelNum: 1,
    activeEventId: null,
    selectedEventStage: 1,
    charId: 'cat',
    levelDef: null,
    level: null,
    player: null,
    bossState: null,
    puzzleState: null,
    activeZipline: null,
    xmasProjectiles: [],
    xmasFinaleTimer: 0,
    xmasFinalePhase: 'place', // 'place' -> 'zoom' -> 'card'
    camX: 0,
    camY: 0,
    score: 0,
    itemsCollected: 0,
    bugsSquashed: 0,
    particles: [],
    popups: [],
    dialogueLines: [],
    dialogueIdx: 0,
    introTimer: 0,
    time: 0,
    lastTimestamp: 0,
    loadingTimer: null,
    isPortraitPaused: false,
    lastSafePos: null,

    init() {
      SpriteLoader.init();
      FullscreenManager.init();
      Input.init(() => this.advanceDialogue());
      this.renderCharacterPreviews();
      this.bindUI();
      this.checkOrientation();
      window.addEventListener('resize', () => this.checkOrientation());
      window.addEventListener('orientationchange', () => {
        setTimeout(() => this.checkOrientation(), 120);
      });
      this.showLoadingScreen('🐾 Aventuras de Cachorros', 1100, () => {
        this.renderCharacterPreviews();
        this.openMenu();
      });
      requestAnimationFrame((ts) => this.loop(ts));
    },

    checkOrientation() {
      const isPortrait = window.innerHeight > window.innerWidth && window.innerWidth <= 900;

      if (isPortrait) {
        if (!this.isPortraitPaused) {
          this.isPortraitPaused = true;
          Input.clearAll();
        }
        if (UI.rotateOverlay) UI.rotateOverlay.classList.remove('hidden');
      } else {
        if (this.isPortraitPaused) {
          this.isPortraitPaused = false;
          this.lastTimestamp = 0;
        }
        if (UI.rotateOverlay) UI.rotateOverlay.classList.add('hidden');
      }
    },

    drawRotateScene() {
      const c = UI.rotateCanvas;
      if (!c) return;
      const rctx = c.getContext('2d');
      rctx.clearRect(0, 0, c.width, c.height);

      rctx.fillStyle = 'rgba(217, 142, 59, 0.22)';
      rctx.beginPath();
      rctx.ellipse(140, 118, 110, 10, 0, 0, Math.PI * 2);
      rctx.fill();

      Renderer.drawPuppy(rctx, 'cat', 26, 70, 44, 48, 1, false, 0, true, false);
      Renderer.drawPuppy(rctx, 'dog', 210, 70, 44, 48, -1, false, 0, true, false);

      const cycle = (this.time % 2.4) / 2.4;
      let angle = 0;
      if (cycle > 0.25 && cycle < 0.65) {
        const p = (cycle - 0.25) / 0.4;
        angle = (Math.PI / 2) * (p * p * (3 - 2 * p));
      } else if (cycle >= 0.65 && cycle < 0.9) {
        angle = Math.PI / 2;
      }

      rctx.save();
      rctx.translate(140, 62);

      rctx.strokeStyle = '#ffd23f';
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.arc(0, 0, 38, -Math.PI * 0.75, -Math.PI * 0.1);
      rctx.stroke();
      rctx.fillStyle = '#ffd23f';
      rctx.beginPath();
      rctx.moveTo(39, -12);
      rctx.lineTo(31, -20);
      rctx.lineTo(43, -22);
      rctx.closePath();
      rctx.fill();

      rctx.rotate(angle);
      Renderer.drawPixelBox(rctx, -18, -30, 36, 60, '#334155', '#64748b', '#0f172a', 6);
      rctx.fillStyle = '#38bdf8';
      rctx.fillRect(-12, -22, 24, 42);
      rctx.restore();
    },

    showLoadingScreen(titleText, durationMs, onDone) {
      if (this.loadingTimer) clearInterval(this.loadingTimer);
      Input.clearAll();
      this.state = 'LOADING';
      this.hideAllOverlays();

      UI.loadingTitle.textContent = titleText;
      UI.loadingTip.textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
      UI.loadingBarFill.style.width = '0%';
      UI.loadingPct.textContent = '0%';
      UI.loadingOverlay.classList.remove('hidden');

      const start = performance.now();
      this.loadingTimer = setInterval(() => {
        const elapsed = performance.now() - start;
        const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
        UI.loadingBarFill.style.width = `${pct}%`;
        UI.loadingPct.textContent = `${pct}%`;
        if (pct >= 100) {
          clearInterval(this.loadingTimer);
          this.loadingTimer = null;
          UI.loadingOverlay.classList.add('hidden');
          if (onDone) onDone();
        }
      }, 30);
    },

    renderCharacterPreviews() {
      const drawPrev = (canvasId, charId) => {
        const c = document.getElementById(canvasId);
        if (!c) return;
        const pctx = c.getContext('2d');
        pctx.clearRect(0, 0, c.width, c.height);
        Renderer.drawPuppy(pctx, charId, 28, 22, 40, 46, 1, false, 0, true, false);
      };
      drawPrev('previewCat', 'cat');
      drawPrev('previewDog', 'dog');
    },

    bindUI() {
      document.getElementById('pickCat').addEventListener('click', () => this.launchSelectionWithLoading('cat'));
      document.getElementById('pickDog').addEventListener('click', () => this.launchSelectionWithLoading('dog'));
      document.getElementById('btnBackToSlots').addEventListener('click', () => this.openMenu());
      document.getElementById('btnOpenLevelsModal').addEventListener('click', () => this.openLevelsModal());
      document.getElementById('btnCloseLevelsModal').addEventListener('click', () => this.closeLevelsModal());
      UI.levelsModalOverlay.addEventListener('click', (e) => {
        if (e.target === UI.levelsModalOverlay) this.closeLevelsModal();
      });

      document.getElementById('btnPauseMenu').addEventListener('click', () => this.openMenu());
      document.getElementById('btnQuickRestart').addEventListener('click', () => {
        if (this.activeEventId) this.startEventStage(this.activeEventId, this.selectedEventStage, this.charId);
        else if (this.level) this.startLevel(this.level.id, this.charId);
      });
      document.getElementById('btnMute').addEventListener('click', (e) => {
        SoundFX.muted = !SoundFX.muted;
        e.target.textContent = SoundFX.muted ? '🔇' : '🔊';
      });
      UI.dialogueBox.addEventListener('click', () => this.advanceDialogue());

      if (UI.btnPlaceStar) {
        UI.btnPlaceStar.addEventListener('click', () => {
          if (UI.xmasPlaceStarWrap) UI.xmasPlaceStarWrap.classList.add('hidden');
          this.xmasFinalePhase = 'zoom';
          this.xmasFinaleTimer = 0;
          SoundFX.christmasFanfare();
          this.spawnParticles(480, 120, '#ffd23f', 35);
        });
      }

      UI.btnNextLevel.addEventListener('click', () => {
        if (this.activeEventId) {
          const evDef = EVENTS[this.activeEventId];
          const nextSt = this.selectedEventStage + 1;
          if (evDef && evDef.stages && evDef.stages[nextSt]) {
            this.selectedEventStage = nextSt;
            this.showLoadingScreen(`Cargando ${evDef.stages[nextSt].shortName}...`, 850, () => this.openCharSelect());
          }
          return;
        }
        const nextId = this.level.id + 1;
        if (LEVELS[nextId]) {
          this.selectedLevelNum = nextId;
          this.showLoadingScreen(`Cargando ${LEVELS[nextId].shortName}...`, 850, () => this.openCharSelect());
        }
      });

      document.getElementById('btnReplaySame').addEventListener('click', () => {
        if (this.activeEventId) this.startEventStage(this.activeEventId, this.selectedEventStage, this.charId);
        else this.startLevel(this.level.id, this.charId);
      });
      document.getElementById('btnCompleteMenu').addEventListener('click', () => this.openMenu());
      document.getElementById('btnRetry').addEventListener('click', () => {
        if (this.activeEventId) this.startEventStage(this.activeEventId, this.selectedEventStage, this.charId);
        else this.startLevel(this.level.id, this.charId);
      });
      document.getElementById('btnGameOverMenu').addEventListener('click', () => this.openMenu());
    },

    openLevelsModal() {
      UI.levelsModalGrid.innerHTML = '';

      if (this.activeEventId && EVENTS[this.activeEventId]) {
        const evDef = EVENTS[this.activeEventId];
        const evSlot = SaveManager.getSlot(2) || {};
        const evProgress = (evSlot.events && evSlot.events[this.activeEventId]) || { unlockedStage: 1 };
        const unlockedStage = evProgress.unlockedStage || 1;

        Object.keys(evDef.stages).map(Number).sort((a, b) => a - b).forEach((stId) => {
          const st = evDef.stages[stId];
          const dateOpen = st.isUnlocked ? st.isUnlocked() : true;
          const prevDone = stId <= unlockedStage;
          const locked = !dateOpen || !prevDone;

          const tile = document.createElement('button');
          tile.className = 'level-tile';
          if (stId === this.selectedEventStage) tile.classList.add('selected');
          tile.disabled = locked;

          let statusBadge = '🐾 Disponible ahora';
          let statusColor = '#ffd23f';
          if (!dateOpen) {
            statusBadge = `⏰ Se abre el ${st.unlockLabel()}`;
            statusColor = '#38bdf8';
          } else if (!prevDone) {
            statusBadge = '🔒 Completa la fase anterior';
            statusColor = '#9ca3af';
          } else if (stId < unlockedStage) {
            statusBadge = '✅ Completada (Rejugar)';
            statusColor = '#4ade80';
          }

          tile.innerHTML = `
            <div class="level-tile-top">
              <span>${locked ? '🔒' : (st.icon || '🎄')} ${st.shortName}</span>
            </div>
            <div class="level-tile-desc">${st.name}</div>
            <div class="level-tile-status" style="color:${statusColor};">${statusBadge}</div>
          `;

          tile.onclick = () => {
            if (locked) return;
            this.selectEventStageTab(stId);
            this.closeLevelsModal();
          };
          UI.levelsModalGrid.appendChild(tile);
        });

        UI.levelsModalOverlay.classList.remove('hidden');
        return;
      }

      const unlocked = (this.slotData && this.slotData.unlockedLevel) || 1;
      const availableIds = window.GameConfig.getAvailableLevelIds();
      const maxAvailable = window.GameConfig.getMaxAvailableLevel();

      availableIds.forEach((lvlId) => {
        const def = LEVELS[lvlId];
        const locked = lvlId > unlocked;
        const completed = lvlId < unlocked;

        const tile = document.createElement('button');
        tile.className = 'level-tile';
        if (lvlId === this.selectedLevelNum) tile.classList.add('selected');
        tile.disabled = locked;

        let statusBadge = '🔒 Bloqueada';
        let statusColor = '#9ca3af';
        if (completed) {
          statusBadge = '✅ Completada (Rejugar)';
          statusColor = '#4ade80';
        } else if (!locked) {
          statusBadge = '🐾 Disponible ahora';
          statusColor = '#ffd23f';
        }

        tile.innerHTML = `
          <div class="level-tile-top">
            <span>${locked ? '🔒' : (def.icon || '🐾')} ${def.shortName}</span>
          </div>
          <div class="level-tile-desc">${def.name}</div>
          <div class="level-tile-status" style="color:${statusColor};">${statusBadge}</div>
        `;

        tile.onclick = () => {
          if (locked) return;
          this.selectLevelTab(lvlId);
          this.closeLevelsModal();
        };

        UI.levelsModalGrid.appendChild(tile);
      });

      const nextUpcomingId = maxAvailable + 1;
      const comingTile = document.createElement('button');
      comingTile.className = 'level-tile';
      comingTile.disabled = true;
      comingTile.innerHTML = `
        <div class="level-tile-top">
          <span>🔒 Nivel ${nextUpcomingId}: Próximamente</span>
        </div>
        <div class="level-tile-desc">Nuevo capítulo en desarrollo</div>
        <div class="level-tile-status" style="color:#fbbf24;">🚧 Próximamente</div>
      `;
      UI.levelsModalGrid.appendChild(comingTile);

      UI.levelsModalOverlay.classList.remove('hidden');
    },

    closeLevelsModal() {
      UI.levelsModalOverlay.classList.add('hidden');
    },

    selectLevelTab(lvlNum) {
      this.selectedLevelNum = lvlNum;
      const def = LEVELS[lvlNum] || LEVELS[1];
      UI.selectedLevelBtnText.textContent = `${def.icon || '🗺️'} Fase: ${def.shortName}`;
      UI.charSlotLabel.textContent = `Partida ${this.activeSlot + 1} · ${def.name}`;
    },

    selectEventStageTab(stageNum) {
      this.selectedEventStage = stageNum;
      const evDef = EVENTS[this.activeEventId];
      const st = evDef.stages[stageNum] || evDef.stages[1];
      UI.selectedLevelBtnText.textContent = `${st.icon || '🎄'} Fase: ${st.shortName}`;
      UI.charSlotLabel.textContent = `${evDef.icon || '🎄'} ${st.name}`;
    },

    hideAllOverlays() {
      UI.loadingOverlay.classList.add('hidden');
      UI.menuOverlay.classList.add('hidden');
      UI.charOverlay.classList.add('hidden');
      UI.levelsModalOverlay.classList.add('hidden');
      UI.dialogueBox.classList.add('hidden');
      UI.completeOverlay.classList.add('hidden');
      UI.gameOverOverlay.classList.add('hidden');
      UI.hud.classList.add('hidden');
      UI.touchControls.classList.add('hidden');
      if (UI.xmasPlaceStarWrap) UI.xmasPlaceStarWrap.classList.add('hidden');
    },

    openMenu() {
      Input.clearAll();
      this.activeEventId = null;
      this.state = 'MENU';
      this.hideAllOverlays();
      UI.menuOverlay.classList.remove('hidden');
      this.renderSaveSlots();
    },

    renderSaveSlots() {
      const slots = SaveManager.loadAll();
      const maxAvailable = window.GameConfig.getMaxAvailableLevel();
      const eventKeys = Object.keys(EVENTS);
      const hasActiveEvent = eventKeys.length > 0;

      UI.slotsContainer.innerHTML = '';
      UI.slotsContainer.classList.toggle('two-slots', !hasActiveEvent);
      UI.slotsContainer.classList.toggle('three-slots', hasActiveEvent);

      for (let idx = 0; idx < VISIBLE_SLOTS; idx++) {
        const slot = slots[idx];
        const card = document.createElement('div');
        card.className = 'slot-card';

        const unlockedLvl = slot ? slot.unlockedLevel : 1;
        const playableLvl = Math.min(maxAvailable, unlockedLvl);
        const statusText = unlockedLvl > maxAvailable
          ? `<strong>🏆 ¡Campaña Completada!</strong> (${maxAvailable}/${maxAvailable} fases)`
          : `<strong>Fase desbloqueada: Nivel ${playableLvl}</strong>`;

        const infoHtml = slot
          ? `${statusText}<br>⭐ ${slot.score} pts · Último: ${slot.lastChar === 'cat' ? '🐱 Milo' : '🐶 Toby'}<br><small>Guardado: ${slot.updatedAt}</small>`
          : `<em>Ranura vacía</em><br><small>Lista para empezar</small>`;

        card.innerHTML = `
          <div class="slot-title">Partida ${idx + 1}</div>
          <div class="slot-info">${infoHtml}</div>
          <div class="slot-actions"></div>
        `;

        const actions = card.querySelector('.slot-actions');

        if (slot) {
          const btnCont = document.createElement('button');
          btnCont.className = 'btn btn-primary';
          btnCont.textContent = 'Continuar';
          btnCont.onclick = () => {
            SoundFX.init();
            this.activeEventId = null;
            this.activeSlot = idx;
            this.slotData = slot;
            this.selectedLevelNum = playableLvl;
            this.openCharSelect();
          };
          actions.appendChild(btnCont);

          const btnNew = document.createElement('button');
          btnNew.className = 'btn btn-danger';
          btnNew.textContent = 'Nueva Partida';
          btnNew.onclick = () => {
            SoundFX.init();
            this.activeEventId = null;
            this.activeSlot = idx;
            this.slotData = SaveManager.resetSlot(idx);
            this.selectedLevelNum = 1;
            this.startIntroCinematic();
          };
          actions.appendChild(btnNew);
        } else {
          const btnStart = document.createElement('button');
          btnStart.className = 'btn';
          btnStart.textContent = 'Nueva Partida';
          btnStart.onclick = () => {
            SoundFX.init();
            this.activeEventId = null;
            this.activeSlot = idx;
            this.slotData = SaveManager.resetSlot(idx);
            this.selectedLevelNum = 1;
            this.startIntroCinematic();
          };
          actions.appendChild(btnStart);
        }

        UI.slotsContainer.appendChild(card);
      }

      if (hasActiveEvent) {
        const evKey = eventKeys[0];
        const evDef = EVENTS[evKey];
        const eventSlot = slots[2] || SaveManager.resetSlot(2);
        const evRecord = (eventSlot.events && eventSlot.events[evKey]) || null;
        const stage1 = evDef.stages && evDef.stages[1];
        const isFirstOpen = stage1 && stage1.isUnlocked ? stage1.isUnlocked() : true;

        const evCard = document.createElement('div');
        evCard.className = 'slot-card event-slot-card';
        evCard.innerHTML = `
          <div class="slot-title">${evDef.icon || '🎄'} ${evDef.badge || 'Evento Especial'}</div>
          <div class="slot-info">
            <strong>${evDef.shortName}</strong><br>
            ${evRecord ? `⭐ Fase ${Math.min(evDef.totalStages, evRecord.unlockedStage || 1)}/${evDef.totalStages} · Récord: ${evRecord.bestScore || 0} pts` : '4 fases especiales de Navidad'}<br>
            <small>${isFirstOpen ? '¡Evento disponible!' : `Se abre el ${stage1.unlockLabel()}`}</small>
          </div>
          <div class="slot-actions"></div>
        `;

        const btnEv = document.createElement('button');
        btnEv.className = isFirstOpen ? 'btn btn-primary' : 'btn btn-secondary';
        btnEv.textContent = isFirstOpen ? (evRecord ? 'Continuar Evento' : 'Jugar Evento') : `🔒 ${stage1.unlockLabel()}`;
        btnEv.disabled = !isFirstOpen;
        btnEv.onclick = () => {
          if (!isFirstOpen) return;
          SoundFX.init();
          this.activeSlot = 2;
          this.slotData = eventSlot;
          this.activeEventId = evKey;

          const savedStage = (evRecord && evRecord.unlockedStage) || 1;
          let playableStage = 1;
          for (let s = 1; s <= Math.min(evDef.totalStages, savedStage); s++) {
            if (evDef.stages[s] && evDef.stages[s].isUnlocked()) playableStage = s;
          }
          this.selectedEventStage = playableStage;

          if (!evRecord || !evRecord.introSeen) {
            this.startXmasIntroCinematic();
          } else {
            this.openCharSelect();
          }
        };
        evCard.querySelector('.slot-actions').appendChild(btnEv);
        UI.slotsContainer.appendChild(evCard);
      }
    },

    startIntroCinematic() {
      Input.clearAll();
      this.state = 'INTRO_ANIM';
      this.introTimer = 0;
      this.hideAllOverlays();
      SoundFX.beep(440, 0.08, 'triangle', 0.08, 320);
    },

    startXmasIntroCinematic() {
      Input.clearAll();
      this.state = 'XMAS_INTRO_ANIM';
      this.introTimer = 0;
      this.hideAllOverlays();
      SoundFX.beep(523, 0.1, 'triangle', 0.09, 659);
    },

    openCharSelect() {
      Input.clearAll();
      this.state = 'CHAR_SELECT';
      this.hideAllOverlays();

      const freshSlot = SaveManager.getSlot(this.activeSlot) || this.slotData;
      if (freshSlot) this.slotData = freshSlot;

      const levelsRow = document.querySelector('.level-picker-row');
      if (levelsRow) levelsRow.classList.remove('hidden');

      if (this.activeEventId && EVENTS[this.activeEventId]) {
        this.selectEventStageTab(this.selectedEventStage || 1);
      } else {
        const unlocked = (this.slotData && this.slotData.unlockedLevel) || 1;
        this.selectLevelTab(this.selectedLevelNum > unlocked ? 1 : this.selectedLevelNum);
      }

      this.renderCharacterPreviews();
      UI.charOverlay.classList.remove('hidden');
    },

    launchSelectionWithLoading(charId) {
      if (this.activeEventId && EVENTS[this.activeEventId]) {
        const evDef = EVENTS[this.activeEventId];
        const stDef = evDef.stages[this.selectedEventStage] || evDef.stages[1];
        this.showLoadingScreen(`Cargando ${stDef.shortName}...`, 850, () => {
          this.startEventStage(this.activeEventId, this.selectedEventStage, charId);
        });
      } else {
        const def = LEVELS[this.selectedLevelNum] || LEVELS[1];
        this.showLoadingScreen(`Cargando ${def.shortName}...`, 850, () => {
          this.startLevel(this.selectedLevelNum, charId);
        });
      }
    },

    setupLevelInstance(def, charId, baseScore) {
      this.charId = charId;
      this.levelDef = def;
      this.level = def.build(charId, makeItemForChar, FLOOR_Y);
      this.score = baseScore;
      this.itemsCollected = 0;
      this.bugsSquashed = 0;
      this.particles = [];
      this.popups = [];
      this.lastSafePos = null;
      this.xmasProjectiles = [];
      this.activeZipline = null;
      SoundFX.resetLevelCounters();

      if (this.level.puzzle) {
        this.puzzleState = {
          step: 0,
          timer: 0,
          active: false,
          solved: false,
          cooldown: 0,
          penaltySpawned: false
        };
      } else {
        this.puzzleState = null;
      }

      if (this.level.boss) {
        this.bossState = {
          x: this.level.boss.x,
          y: this.level.boss.y,
          hp: this.level.boss.hp,
          maxHp: this.level.boss.maxHp,
          throwTimer: 1.0,
          throwAnimTimer: 0,
          throwCount: 0,
          ko: false,
          facing: -1
        };
      } else {
        this.bossState = null;
      }

      const spawnX = (this.level.spawn && this.level.spawn.x !== undefined) ? this.level.spawn.x : 70;
      const spawnY = (this.level.spawn && this.level.spawn.y !== undefined) ? this.level.spawn.y : (FLOOR_Y - 44);

      this.player = {
        x: spawnX,
        y: spawnY,
        w: 40,
        h: 44,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        crouching: false,
        walkPhase: 0,
        hearts: 3,
        invulnTimer: 0,
        coyoteTimer: 0,
        jumpBufferTimer: 0
      };

      this.camX = 0;
      this.camY = this.level.mode === 'vertical_climb'
        ? Math.max(0, (this.level.height || 3400) - VIEW_H)
        : 0;

      this.state = 'PLAYING';
      this.hideAllOverlays();
      UI.hud.classList.remove('hidden');
      UI.touchControls.classList.remove('hidden');
      this.updateHUD();
    },

    startLevel(levelNum, charId) {
      SoundFX.init();
      Input.clearAll();
      this.activeEventId = null;
      const def = LEVELS[levelNum] || LEVELS[1];
      const baseScore = (this.slotData && this.slotData.score) ? this.slotData.score : 0;
      this.setupLevelInstance(def, charId, baseScore);
    },

    startEventStage(eventKey, stageNum, charId) {
      SoundFX.init();
      Input.clearAll();
      this.activeEventId = eventKey;
      this.selectedEventStage = stageNum;
      const evDef = EVENTS[eventKey];
      if (!evDef || !evDef.stages[stageNum]) return;
      this.setupLevelInstance(evDef.stages[stageNum], charId, 0);
    },

    updateHUD() {
      const ch = CHARACTERS[this.charId];
      UI.hudHearts.textContent = '❤️'.repeat(Math.max(0, this.player.hearts)) + '🖤'.repeat(Math.max(0, 3 - this.player.hearts));
      UI.hudChar.textContent = `${ch.emoji} ${ch.name}`;
      UI.hudLevel.textContent = this.level.shortName;
      UI.hudScore.textContent = `⭐ ${this.score}`;
    },

    spawnParticles(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 140;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          size: 3 + Math.random() * 4,
          color
        });
      }
    },

    spawnPopup(x, y, text, color = '#ffd23f') {
      this.popups.push({ x, y, text, color, life: 0.85 });
    },

    rectsOverlap(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    },

    canStandUp() {
      const p = this.player;
      const testRect = { x: p.x, y: p.y + p.h - 44, w: 40, h: 44 };
      for (const plat of this.level.platforms) {
        if (!plat.solid) continue;
        if (this.rectsOverlap(testRect, plat)) return false;
      }
      return true;
    },

    triggerPuzzleReset(x, y, reasonText) {
      const pz = this.level.puzzle;
      const st = this.puzzleState;
      st.step = 0;
      st.active = false;
      st.timer = 0;
      st.cooldown = 1.0;
      pz.switches.forEach((s) => { s.active = false; });

      if (!st.penaltySpawned && Array.isArray(pz.penaltySpawns)) {
        st.penaltySpawned = true;
        pz.penaltySpawns.forEach((sp) => {
          this.level.enemies.push(Object.assign({}, sp, { alive: true }));
        });
      }

      SoundFX.hurt();
      this.spawnParticles(x, y, '#ef4444', 14);
      this.spawnPopup(x, y - 16, reasonText, '#ef4444');
    },

    updatePuzzle(dt) {
      const pz = this.level.puzzle;
      const st = this.puzzleState;
      if (!pz || !st || st.solved) return;

      if (st.cooldown > 0) st.cooldown = Math.max(0, st.cooldown - dt);

      if (st.active) {
        st.timer -= dt;
        if (st.timer <= 0) {
          const gate = this.level.platforms.find((pl) => pl.puzzleGate);
          const gx = gate ? gate.x : (this.player.x + 40);
          const gy = gate ? (gate.y + 40) : this.player.y;
          this.triggerPuzzleReset(gx, gy, '⏰ ¡TIEMPO AGOTADO!');
          return;
        }
      }

      if (st.cooldown > 0) return;

      const p = this.player;
      for (const sw of pz.switches) {
        if (sw.active) continue;
        if (this.rectsOverlap(p, sw)) {
          const expectedColor = pz.sequence[st.step];
          if (sw.color === expectedColor) {
            sw.active = true;
            if (st.step === 0) {
              st.active = true;
              st.timer = pz.timeLimit || 15;
            }
            st.step++;
            SoundFX.collect();
            this.spawnParticles(sw.x + sw.w / 2, sw.y, '#38bdf8', 12);

            if (st.step >= pz.sequence.length) {
              st.solved = true;
              st.active = false;
              const gate = this.level.platforms.find((pl) => pl.puzzleGate);
              if (gate) {
                gate.solid = false;
                gate.open = true;
                this.spawnParticles(gate.x + gate.w / 2, gate.y + gate.h / 2, '#ffd23f', 24);
              }
              this.score += 500;
              this.updateHUD();
              SoundFX.win();
              this.spawnPopup(sw.x + sw.w / 2, sw.y - 18, '🔓 ¡VERJA ABIERTA! +500', '#4ade80');
            } else {
              this.spawnPopup(sw.x + sw.w / 2, sw.y - 16, `¡Azulejo ${st.step}/${pz.sequence.length}!`, '#4ade80');
            }
          } else {
            this.triggerPuzzleReset(sw.x + sw.w / 2, sw.y, '❌ ¡ORDEN INCORRECTO!');
          }
          break;
        }
      }
    },

    updateBossAndProjectiles(dt) {
      const b = this.bossState;
      const bossCfg = this.level.boss;
      if (!b || !bossCfg) return;

      if (b.throwAnimTimer > 0) b.throwAnimTimer -= dt;

      if (!b.ko) {
        b.facing = (this.player.x < b.x) ? -1 : 1;
        b.throwTimer -= dt;
        if (b.throwTimer <= 0) {
          b.throwTimer = bossCfg.throwInterval || 2.0;
          b.throwAnimTimer = 0.4;

          const pattern = bossCfg.projectiles || ['red'];
          const kind = pattern[b.throwCount % pattern.length];
          b.throwCount++;

          const dir = (this.player.x < b.x) ? -1 : 1;
          const speedX = kind === 'blue' ? 235 : (kind === 'counter_gift' ? 145 : 175);
          this.xmasProjectiles.push({
            x: b.x + dir * 24,
            y: b.y - 26,
            r: 16,
            vx: dir * speedX,
            vy: -110,
            kind,
            returned: false,
            alive: true
          });
        }
      }

      const levelW = this.level.width || VIEW_W;
      const levelH = this.level.height || VIEW_H;

      for (let i = this.xmasProjectiles.length - 1; i >= 0; i--) {
        const pr = this.xmasProjectiles[i];
        if (!pr.alive) {
          this.xmasProjectiles.splice(i, 1);
          continue;
        }

        if (pr.returned) {
          const dx = b.x - pr.x;
          const dy = (b.y - 40) - pr.y;
          const dist = Math.hypot(dx, dy) || 1;
          pr.x += (dx / dist) * 560 * dt;
          pr.y += (dy / dist) * 560 * dt;

          if (dist < 42) {
            pr.alive = false;
            b.hp = Math.max(0, b.hp - 1);
            SoundFX.bossHit();
            this.spawnParticles(b.x, b.y - 40, '#ffd23f', 18);
            this.spawnPopup(b.x, b.y - 85, b.hp > 0 ? '¡IMPACTO! -1 💚' : '¡NOQUEADO!', '#4ade80');
            if (b.hp <= 0) {
              b.ko = true;
              this.xmasProjectiles = [];
              this.triggerDialogue();
              return;
            }
          }
          continue;
        }

        pr.vy += 680 * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;

        if (pr.x < 24) { pr.x = 24; pr.vx = Math.abs(pr.vx); }
        if (pr.x > levelW - 24) { pr.x = levelW - 24; pr.vx = -Math.abs(pr.vx); }

        for (const plat of this.level.platforms) {
          if (pr.vy > 0 &&
              pr.x >= plat.x && pr.x <= plat.x + plat.w &&
              pr.y + pr.r >= plat.y && pr.y - pr.r <= plat.y + 18) {
            pr.y = plat.y - pr.r;
            pr.vy = pr.kind === 'counter_gift' ? -250 : -195;
            if (Math.random() < 0.35) {
              pr.vx = (this.player.x < pr.x ? -1 : 1) * Math.abs(pr.vx);
            }
          }
        }

        const p = this.player;
        const pBox = { x: p.x, y: p.y, w: p.w, h: p.h };
        const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };

        if (this.rectsOverlap(pBox, prBox)) {
          const prevBottom = p.y + p.h - p.vy * dt;
          if (pr.kind === 'counter_gift' && p.vy > 0 && prevBottom <= pr.y + 8) {
            pr.returned = true;
            p.vy = -440;
            this.score += 250;
            SoundFX.stomp();
            this.spawnParticles(pr.x, pr.y, '#ffd23f', 12);
            this.spawnPopup(pr.x, pr.y - 16, '¡DEVUELTO!', '#ffd23f');
            this.updateHUD();
          } else if (p.invulnTimer <= 0) {
            pr.alive = false;
            p.hearts--;
            p.invulnTimer = 1.4;
            p.vy = -300;
            SoundFX.hurt();
            this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ef4444', 10);
            this.updateHUD();
            if (p.hearts <= 0) {
              this.triggerGameOver();
              return;
            }
          }
        }

        if (pr.y > levelH + 60) {
          pr.alive = false;
        }
      }
    },

    updatePlaying(dt) {
      const p = this.player;
      const cfg = CHARACTERS[this.charId];
      const isVertical = this.level.mode === 'vertical_climb';
      const levelW = this.level.width || VIEW_W;
      const levelH = this.level.height || VIEW_H;

      if (p.invulnTimer > 0) p.invulnTimer -= dt;

      // Desplazamiento en tirolina de farolillos (Acto 2 de Sevilla)
      if (this.activeZipline) {
        const zl = this.activeZipline.zl;
        const dx = zl.endX - zl.startX;
        const dy = zl.endY - zl.startY;
        const totalDist = Math.hypot(dx, dy) || 1;
        this.activeZipline.progress += ((zl.speed || 580) * dt) / totalDist;
        const t = Math.min(1, this.activeZipline.progress);

        p.x = zl.startX + dx * t - p.w / 2;
        p.y = zl.startY + dy * t + 6;
        p.vx = 0;
        p.vy = 0;
        p.facing = 1;
        p.onGround = false;

        if (Math.random() < 0.4) {
          this.spawnParticles(p.x + p.w / 2, p.y, '#facc15', 2);
        }

        for (const item of this.level.collectibles) {
          if (item.collected) continue;
          const idx = (p.x + p.w / 2) - item.x;
          const idy = (p.y + p.h / 2) - item.y;
          if (idx * idx + idy * idy < (item.r + 28) * (item.r + 28)) {
            item.collected = true;
            this.score += item.points;
            this.itemsCollected++;
            SoundFX.collect();
            this.spawnParticles(item.x, item.y, '#ffd23f', 9);
            this.spawnPopup(item.x, item.y - 10, `+${item.points}`);
            this.updateHUD();
          }
        }

        if (t >= 1) {
          this.activeZipline = null;
          p.vx = 180;
          p.vy = -120;
        }

        const targetCamX = Math.max(0, Math.min(levelW - VIEW_W, p.x - VIEW_W * 0.36));
        const targetCamY = Math.min(0, p.y - VIEW_H * 0.45);
        this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8);
        this.camY += (targetCamY - this.camY) * Math.min(1, dt * 8);
        return;
      }

      const wantCrouch = Input.isHeld('down') && p.onGround;
      if (wantCrouch && !p.crouching) {
        p.crouching = true;
        p.y += (44 - 24);
        p.h = 24;
        p.w = 42;
      } else if (!wantCrouch && p.crouching && this.canStandUp()) {
        p.crouching = false;
        p.y -= (44 - 24);
        p.h = 44;
        p.w = 40;
      }

      const moveDir = (Input.isHeld('right') ? 1 : 0) - (Input.isHeld('left') ? 1 : 0);
      const maxSpd = p.crouching ? cfg.crouchSpeed : cfg.speed;
      const accel = p.onGround ? cfg.accel : cfg.airAccel;

      if (moveDir !== 0) {
        p.facing = moveDir;
        p.vx += moveDir * accel * dt;
        if (Math.abs(p.vx) > maxSpd) p.vx = moveDir * maxSpd;
        p.walkPhase += dt * (p.crouching ? 0.72 : 1.15);
      } else {
        const friction = p.onGround ? 1900 : 600;
        if (Math.abs(p.vx) <= friction * dt) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * friction * dt;
      }

      if (p.onGround) p.coyoteTimer = 0.1;
      else p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);

      if (Input.jumpPressedThisFrame) {
        p.jumpBufferTimer = 0.12;
        Input.jumpPressedThisFrame = false;
      } else {
        p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
      }

      if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0 && (!p.crouching || this.canStandUp())) {
        if (p.crouching) {
          p.crouching = false;
          p.y -= (44 - 24);
          p.h = 44;
          p.w = 40;
        }
        p.vy = cfg.jumpVel;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        SoundFX.jump();
        this.spawnParticles(p.x + p.w / 2, p.y + p.h, '#fef3c7', 6);
      }

      p.vy += cfg.gravity * dt;
      if (!Input.isHeld('jump') && p.vy < -220) {
        p.vy += cfg.gravity * 0.7 * dt;
      }
      if (p.vy > 900) p.vy = 900;

      p.x += p.vx * dt;
      if (p.x < 0) { p.x = 0; p.vx = 0; }
      if (p.x + p.w > levelW) { p.x = levelW - p.w; p.vx = 0; }

      for (const plat of this.level.platforms) {
        if (!plat.solid) continue;

        let effPlat = plat;
        if (plat.type === 'train_ave_pilot' || plat.type === 'train_iryo_pilot') {
          const noseTrim = 62;
          effPlat = plat.flipX
            ? { x: plat.x + noseTrim, y: plat.y, w: plat.w - noseTrim, h: plat.h }
            : { x: plat.x, y: plat.y, w: plat.w - noseTrim, h: plat.h };
        } else if (plat.type === 'railway_overhead') {
          effPlat = { x: plat.x + 12, y: 0, w: plat.w - 24, h: plat.y + plat.h };
        }

        if (this.rectsOverlap(p, effPlat)) {
          if (p.vx > 0) p.x = effPlat.x - p.w;
          else if (p.vx < 0) p.x = effPlat.x + effPlat.w;
          p.vx = 0;
        }
      }

      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      p.onGround = false;

      for (const plat of this.level.platforms) {
        if (plat.oneWay) {
          if (p.vy >= 0 && prevBottom <= plat.y + 8 && this.rectsOverlap(p, plat)) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.onGround = true;
          }
        } else if (plat.solid) {
          let effPlat = plat;
          if (plat.type === 'train_ave_pilot' || plat.type === 'train_iryo_pilot') {
            const noseTrim = 62;
            effPlat = plat.flipX
              ? { x: plat.x + noseTrim, y: plat.y, w: plat.w - noseTrim, h: plat.h }
              : { x: plat.x, y: plat.y, w: plat.w - noseTrim, h: plat.h };
          } else if (plat.type === 'railway_overhead') {
            effPlat = { x: plat.x + 12, y: 0, w: plat.w - 24, h: plat.y + plat.h };
          }

          if (this.rectsOverlap(p, effPlat)) {
            if (p.vy >= 0 && plat.type !== 'railway_overhead') {
              p.y = effPlat.y - p.h;
              if (plat.bounceVel) {
                p.vy = plat.bounceVel;
                p.onGround = false;
                plat.bounceAnim = 0.25;
                SoundFX.jump();
                this.spawnParticles(p.x + p.w / 2, effPlat.y, '#38bdf8', 14);
                this.spawnPopup(p.x + p.w / 2, effPlat.y - 14, '¡IMPULSO!', '#38bdf8');
              } else {
                p.vy = 0;
                p.onGround = true;
              }
            } else if (p.vy < 0) {
              p.y = effPlat.y + effPlat.h;
              p.vy = 0;
            }
          }
        }
      }

      // Enganche a tirolinas de farolillos si el nivel tiene
      if (this.level.ziplines) {
        const pcx = p.x + p.w / 2;
        const pcy = p.y + p.h / 2;
        for (const zl of this.level.ziplines) {
          if (Math.hypot(pcx - zl.startX, pcy - zl.startY) < 54 && p.x < zl.endX - 60) {
            if (p.crouching) {
              p.crouching = false;
              p.h = 44;
              p.w = 40;
            }
            this.activeZipline = { zl, progress: 0 };
            SoundFX.jump();
            this.spawnParticles(zl.startX, zl.startY, '#facc15', 14);
            this.spawnPopup(zl.startX, zl.startY - 26, '🏮 ¡TIROLINA!', '#ffd23f');
            return;
          }
        }
      }

      // Actualizar puzle de azulejos si el nivel tiene
      if (this.puzzleState) {
        this.updatePuzzle(dt);
      }

      for (const item of this.level.collectibles) {
        if (item.collected) continue;
        const dx = (p.x + p.w / 2) - item.x;
        const dy = (p.y + p.h / 2) - item.y;
        if (dx * dx + dy * dy < (item.r + 22) * (item.r + 22)) {
          item.collected = true;
          this.score += item.points;
          this.itemsCollected++;
          SoundFX.collect();
          this.spawnParticles(item.x, item.y, '#ffd23f', 9);
          this.spawnPopup(item.x, item.y - 10, `+${item.points}`);
          this.updateHUD();
        }
      }

      for (const en of this.level.enemies) {
        if (!en.alive) continue;
        en.x += en.vx * dt;
        if (en.x <= en.minX) { en.x = en.minX; en.vx = Math.abs(en.vx); }
        if (en.x + en.w >= en.maxX) { en.x = en.maxX - en.w; en.vx = -Math.abs(en.vx); }
        if (en.type === 'bee' || en.type === 'pigeon' || en.type === 'xmas_elf') {
          en.y = en.baseY + Math.sin(this.time * 4.5 + en.x * 0.02) * en.flyAmp;
        }

        if (this.rectsOverlap(p, en)) {
          const stomping = p.vy > 0 && (prevBottom <= en.y + en.h * 0.58);
          if (stomping) {
            en.alive = false;
            p.vy = -425;
            this.score += 200;
            this.bugsSquashed++;
            SoundFX.stomp();
            this.spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#a855f7', 12);
            this.spawnPopup(en.x + en.w / 2, en.y - 8, '+200 ¡Genial!', '#4ade80');
            this.updateHUD();
          } else if (p.invulnTimer <= 0) {
            p.hearts--;
            p.invulnTimer = 1.4;
            p.vy = -310;
            p.vx = (p.x < en.x ? -1 : 1) * 240;
            SoundFX.hurt();
            this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ef4444', 10);
            this.updateHUD();
            if (p.hearts <= 0) {
              this.triggerGameOver();
              return;
            }
          }
        }
      }

      // Actualizar jefe navideño y proyectiles si existen
      if (this.bossState) {
        this.updateBossAndProjectiles(dt);
        if (this.state !== 'PLAYING') return;
      }

      if ((this.level.hasTrackPit || isVertical) && p.onGround) {
        if (!this.level.hasTrackPit || p.y < FLOOR_Y - 20) {
          this.lastSafePos = { x: p.x, y: p.y };
        }
      }

      const fellInPit = this.level.hasTrackPit && p.y + p.h >= FLOOR_Y + 24;
      const fellInClimb = isVertical && p.y > this.camY + VIEW_H + 40;

      if (fellInPit || fellInClimb) {
        p.hearts--;
        p.invulnTimer = 1.5;
        SoundFX.hurt();
        this.spawnParticles(p.x + p.w / 2, isVertical ? (this.camY + VIEW_H - 20) : FLOOR_Y, '#ef4444', 12);
        this.updateHUD();
        if (p.hearts <= 0) {
          this.triggerGameOver();
          return;
        }
        const isGiraldaZone = this.level.giraldaRespawn && p.x >= 3100 && p.x <= 4500;
        const safe = isGiraldaZone
          ? this.level.giraldaRespawn
          : (this.lastSafePos || {
              x: (this.level.spawn && this.level.spawn.x) || 120,
              y: (this.level.spawn && this.level.spawn.y) || 290
            });
        p.x = safe.x;
        p.y = safe.y - 10;
        p.vx = 0;
        p.vy = 0;
        return;
      }

      // En la Fase 4 de Navidad, la meta solo se activa cuando el jefe ha sido noqueado (hp <= 0)
      const bossBlocksGoal = this.bossState && this.bossState.maxHp > 0 && !this.bossState.ko;
      if (!bossBlocksGoal && this.rectsOverlap(p, this.level.goal)) {
        this.triggerDialogue();
        return;
      }

      if (isVertical) {
        const targetCamX = Math.max(0, Math.min(levelW - VIEW_W, p.x - VIEW_W * 0.5));
        const targetCamY = Math.max(0, Math.min(levelH - VIEW_H, p.y - VIEW_H * 0.55));
        this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8);
        this.camY += (targetCamY - this.camY) * Math.min(1, dt * 7);
      } else if (this.level.theme === 'seville_center') {
        const targetCamX = Math.max(0, Math.min(levelW - VIEW_W, p.x - VIEW_W * 0.36));
        const targetCamY = p.y < 230 ? Math.min(0, p.y - 230) : 0;
        this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8);
        this.camY += (targetCamY - this.camY) * Math.min(1, dt * 7);
      } else {
        const targetCamX = Math.max(0, Math.min(levelW - VIEW_W, p.x - VIEW_W * 0.36));
        this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8);
        this.camY = 0;
      }
    },

    triggerDialogue() {
      Input.clearAll();
      this.state = 'DIALOGUE';
      UI.touchControls.classList.add('hidden');
      this.player.crouching = false;
      this.player.h = 44;

      if (this.level.mode === 'vertical_climb') {
        this.player.y = this.level.goal.y + this.level.goal.h - 44;
        this.player.x = Math.max(40, this.level.goal.x - 50);
        this.camY = 0;
      } else {
        const endFloorY = (this.level.goal && this.level.goal.floorY) || FLOOR_Y;
        this.player.y = endFloorY - 44;
        this.player.x = this.level.goal.x - 42;
        this.camY = 0;
        this.camX = this.level.goal.type === 'santa_justa_escape'
          ? (this.level.width - VIEW_W)
          : Math.max(0, Math.min(this.level.width - VIEW_W, this.level.goal.x - VIEW_W * 0.45));
      }

      this.player.facing = 1;
      this.player.vx = 0;
      this.player.vy = 0;

      this.dialogueLines = this.levelDef.getDialogue(this.charId);
      this.dialogueIdx = 0;
      UI.dialogueBox.classList.remove('hidden');
      this.showCurrentDialogue();
    },

    showCurrentDialogue() {
      const line = this.dialogueLines[this.dialogueIdx];
      const ch = CHARACTERS[line.char] || CHARACTERS.cat;
      UI.dialogueSpeaker.textContent = `${ch.emoji} ${line.speaker}`;
      UI.dialogueSpeaker.style.background = ch.badgeColor;
      UI.dialogueStep.textContent = `${this.dialogueIdx + 1} / ${this.dialogueLines.length}`;
      UI.dialogueText.textContent = line.text;
      SoundFX.dialogue();
    },

    advanceDialogue() {
      this.dialogueIdx++;
      if (this.dialogueIdx >= this.dialogueLines.length) {
        if (this.state === 'INTRO') {
          this.openCharSelect();
        } else if (this.state === 'XMAS_INTRO') {
          this.slotData = SaveManager.saveSlot(2, {
            events: {
              [this.activeEventId]: { introSeen: true, unlockedStage: 1 }
            }
          });
          this.openCharSelect();
        } else if (this.activeEventId && this.selectedEventStage === 4) {
          UI.dialogueBox.classList.add('hidden');
          this.state = 'XMAS_FINALE';
          this.xmasFinalePhase = 'place';
          this.xmasFinaleTimer = 0;
          if (UI.xmasPlaceStarWrap) UI.xmasPlaceStarWrap.classList.remove('hidden');
        } else {
          this.completeLevel();
        }
      } else {
        this.showCurrentDialogue();
      }
    },

    completeLevel() {
      this.state = 'COMPLETE';
      UI.dialogueBox.classList.add('hidden');
      if (UI.xmasPlaceStarWrap) UI.xmasPlaceStarWrap.classList.add('hidden');

      if (this.activeEventId) {
        const evDef = EVENTS[this.activeEventId];
        const prevEvents = (this.slotData && this.slotData.events) || {};
        const prevEv = prevEvents[this.activeEventId] || { unlockedStage: 1, bestScore: 0 };
        const nextStage = Math.min(evDef.totalStages, this.selectedEventStage + 1);
        const bestScore = Math.max(prevEv.bestScore || 0, this.score);

        this.slotData = SaveManager.saveSlot(2, {
          lastChar: this.charId,
          events: {
            [this.activeEventId]: {
              introSeen: true,
              unlockedStage: Math.max(prevEv.unlockedStage || 1, nextStage),
              bestScore,
              completed: this.selectedEventStage >= evDef.totalStages
            }
          }
        });

        const isGrandFinale = this.selectedEventStage >= evDef.totalStages;
        if (!isGrandFinale) SoundFX.win();

        UI.completeTitle.textContent = isGrandFinale
          ? '🎄 ¡Feliz Navidad de parte de Milo y Toby! 🐾'
          : `🎄 ¡${this.level.shortName} Completada!`;
        UI.completeSubtitle.textContent = isGrandFinale
          ? 'Has iluminado el gran árbol con la Estrella de Oriente'
          : 'Progreso navideño guardado automáticamente';
        UI.statScore.textContent = this.score;
        UI.statItems.textContent = this.itemsCollected;
        UI.statBugs.textContent = this.bugsSquashed;

        const nextStObj = evDef.stages[this.selectedEventStage + 1];
        if (nextStObj) {
          const isNextDateOpen = nextStObj.isUnlocked ? nextStObj.isUnlocked() : true;
          if (isNextDateOpen) {
            UI.btnNextLevel.classList.remove('hidden');
            UI.completeNextHint.innerHTML = `¡Ya puedes jugar a <strong>${nextStObj.shortName}</strong>!`;
          } else {
            UI.btnNextLevel.classList.add('hidden');
            UI.completeNextHint.innerHTML = `🎁 <strong>${nextStObj.shortName}</strong> se desbloqueará el <strong>${nextStObj.unlockLabel()}</strong>.`;
          }
        } else {
          UI.btnNextLevel.classList.add('hidden');
          UI.completeNextHint.innerHTML = `✨ <strong>¡Milo y Toby os desean una muy Feliz Navidad!</strong> Récord del evento: <strong>${bestScore} pts</strong>.`;
        }

        UI.completeOverlay.classList.remove('hidden');
        return;
      }

      SoundFX.win();
      const nextId = this.level.id + 1;
      this.slotData = SaveManager.saveSlot(this.activeSlot, {
        unlockedLevel: nextId,
        score: this.score,
        lastChar: this.charId
      });

      UI.completeTitle.textContent = window.GameConfig.isFinalLevel(this.level.id)
        ? '🏆 ¡Aventura Completada!'
        : `🎉 ¡${this.level.shortName} Completado!`;
      UI.completeSubtitle.textContent = `Progreso guardado automáticamente en la Partida ${this.activeSlot + 1}`;
      UI.statScore.textContent = this.slotData.score;
      UI.statItems.textContent = this.itemsCollected;
      UI.statBugs.textContent = this.bugsSquashed;

      if (LEVELS[nextId]) {
        UI.btnNextLevel.classList.remove('hidden');
        UI.completeNextHint.innerHTML = `¡Has desbloqueado <strong>${LEVELS[nextId].shortName}</strong>!`;
      } else {
        UI.btnNextLevel.classList.add('hidden');
        UI.completeNextHint.innerHTML = `🎊 <strong>¡Enhorabuena!</strong> Has superado todas las fases publicadas hasta ahora. La aventura continuará muy pronto en el <strong>Nivel ${nextId}</strong>.`;
      }

      UI.completeOverlay.classList.remove('hidden');
    },

    triggerGameOver() {
      Input.clearAll();
      this.state = 'GAME_OVER';
      UI.touchControls.classList.add('hidden');
      UI.gameOverOverlay.classList.remove('hidden');
    },

    updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 380 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 36 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
    },

    drawXmasFinaleScene() {
      Renderer.drawChristmasClimbBackground(ctx, 0, this.time, this.level);

      const treeImg = SpriteLoader.get('xmas_tree_full');
      const starImg = SpriteLoader.get('star_east');

      const zoomP = this.xmasFinalePhase === 'place'
        ? 0
        : Math.min(1, this.xmasFinaleTimer / 3.2);
      const ease = 1 - Math.pow(1 - zoomP, 3);
      const scale = 2.4 - 1.4 * ease;

      ctx.save();
      ctx.translate(VIEW_W / 2, 70 + 210 * ease);
      ctx.scale(scale, scale);

      if (treeImg) {
        Renderer.drawPngBottomCentered(ctx, treeImg, 0, 210, 410, false);
      } else {
        Renderer.drawPixelBox(ctx, -110, -180, 220, 390, '#15803d', '#4ade80', '#14532d', 14);
      }

      if (starImg) {
        const starGlow = 56 + Math.sin(this.time * 6) * 4;
        Renderer.drawPngBottomCentered(ctx, starImg, 0, -195, starGlow, false);
      }
      ctx.restore();

      if (zoomP > 0.65) {
        const hop = Math.abs(Math.sin(this.time * 7)) * 10;
        Renderer.drawPuppy(ctx, 'cat', 250, 442 - hop, 44, 48, 1, false, 0, true, false);
        Renderer.drawPuppy(ctx, 'dog', 666, 442 - hop, 44, 48, -1, false, 0, true, false);
      }

      if (zoomP >= 0.85) {
        Renderer.drawPixelBox(ctx, 165, 22, 630, 56, '#991b1b', '#facc15', '#450a0a', 12);
        ctx.fillStyle = '#ffd23f';
        ctx.font = 'bold 23px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎄 ¡Milo y Toby os desean una Feliz Navidad! 🐾', VIEW_W / 2, 57);
      }

      this.particles.forEach((pt) => {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.round(pt.size), Math.round(pt.size));
      });
      ctx.globalAlpha = 1;
    },

    drawScene() {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

      if (this.state === 'XMAS_FINALE') {
        this.drawXmasFinaleScene();
        return;
      }

      if (this.state === 'XMAS_INTRO_ANIM' || this.state === 'XMAS_INTRO') {
        Renderer.drawBackground(ctx, 'living_room', 120, this.time);

        for (let gx = 40; gx < VIEW_W; gx += 48) {
          ctx.fillStyle = (gx / 48) % 2 === 0 ? '#ef4444' : '#22c55e';
          ctx.beginPath();
          ctx.arc(gx, 28 + Math.sin(gx * 0.05) * 8, 7, 0, Math.PI * 2);
          ctx.fill();
        }

        Renderer.drawPixelBox(ctx, 640, FLOOR_Y - 58, 90, 58, '#78350f', '#b45309', '#451a03', 6);
        const t = this.state === 'XMAS_INTRO_ANIM' ? this.introTimer : 3.2;
        const starImg = SpriteLoader.get('star_east');

        if (t < 1.3 && starImg) {
          Renderer.drawPngBottomCentered(ctx, starImg, 685, FLOOR_Y - 62, 42, false);
        }

        if (t < 2.6) {
          const gx = t < 1.3 ? (890 - t * 155) : (688 + (t - 1.3) * 210);
          const gy = t < 1.3 ? FLOOR_Y : (FLOOR_Y - Math.sin(((t - 1.3) / 1.3) * Math.PI) * 110);
          Renderer.drawGrinch(ctx, gx, gy, t < 1.3 ? 'idle' : 'throw', t < 1.3, this.time, 0, 0);
          if (t >= 1.3 && starImg) {
            Renderer.drawPngBottomCentered(ctx, starImg, gx, gy - 88, 38, false);
          }
        }

        Renderer.drawPuppy(ctx, 'cat', 320, FLOOR_Y - 44, 44, 48, 1, false, 0, true, false);
        Renderer.drawPuppy(ctx, 'dog', 415, FLOOR_Y - 44, 44, 48, 1, false, 0, true, false);
        return;
      }

      if (this.state === 'INTRO_ANIM' || this.state === 'INTRO') {
        Renderer.drawBackground(ctx, 'living_room', 120, this.time);

        const doorX = 760;
        Renderer.drawPixelBox(ctx, doorX - 8, FLOOR_Y - 148, 96, 148, '#5c3a21', '#8b5a2b', '#3b1f0e', 6);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(doorX, FLOOR_Y - 140, 80, 140);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(doorX, FLOOR_Y - 140, 80, 140);

        const t = this.state === 'INTRO_ANIM' ? this.introTimer : 3.2;

        const rackX = 685;
        let wobble = 0;
        if (t >= 0.85 && t < 2.2) {
          const wt = t - 0.85;
          wobble = Math.sin(wt * 22) * 0.09 * Math.exp(-wt * 2.5);
        }
        Renderer.drawCoatRack(ctx, rackX, FLOOR_Y, wobble);

        if (t < 2.2) {
          const ownerX = 500 + t * 145;
          const walkBob = Math.abs(Math.sin(t * 14)) * 3;
          Renderer.drawOwner(ctx, ownerX, FLOOR_Y, 1, walkBob);
        }

        let capX = rackX - 18;
        let capY = FLOOR_Y - 118;
        if (t >= 0.85 && t < 1.45) {
          const fallP = (t - 0.85) / 0.6;
          capX = (rackX - 18) - fallP * 28;
          capY = (FLOOR_Y - 118) + fallP * fallP * 110;
        } else if (t >= 1.45) {
          capX = rackX - 46;
          capY = FLOOR_Y - 8;
        }
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.arc(capX, capY, 11, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(capX, capY - 3, 17, 4);

        Renderer.drawPuppy(ctx, 'cat', 360, FLOOR_Y - 44, 44, 48, 1, false, 0, true, false);
        Renderer.drawPuppy(ctx, 'dog', 455, FLOOR_Y - 44, 44, 48, 1, false, 0, true, false);

        this.particles.forEach((pt) => {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.round(pt.size), Math.round(pt.size));
        });
        ctx.globalAlpha = 1;
        return;
      }

      if (!this.level) {
        Renderer.drawBackground(ctx, 'garden', (this.time * 24) % 1400, this.time);
        return;
      }

      Renderer.drawBackground(ctx, this.level.theme, this.camX, this.time, this.level, this.camY);

      if (Renderer.drawLevelMechanics) {
        Renderer.drawLevelMechanics(ctx, this.level, this.puzzleState, this.activeZipline, this.camX, this.camY, this.time);
      }

      Renderer.drawPlatforms(ctx, this.level.platforms, this.camX, this.camY);
      Renderer.drawGoal(ctx, this.level.goal, this.camX, this.time, this.camY);

      if (this.bossState) {
        const b = this.bossState;
        const bx = b.x - this.camX;
        const by = b.y - this.camY;
        if (by > -120 && by < VIEW_H + 120) {
          const pose = b.ko ? 'ko' : (b.throwAnimTimer > 0 ? 'throw' : 'idle');
          Renderer.drawGrinch(ctx, bx, by, pose, b.facing < 0, this.time, b.hp, b.maxHp);
        }
      }

      this.xmasProjectiles.forEach((pr) => Renderer.drawXmasProjectile(ctx, pr, this.camX, this.camY, this.time));

      const siblingId = this.charId === 'cat' ? 'dog' : 'cat';
      const isRightWatchGoal = this.level.goal.type === 'atocha_departure' ||
        this.level.goal.type === 'santa_justa_escape' ||
        this.level.goal.type === 'seville_carriage';
      const siblingFacing = isRightWatchGoal ? 1 : -1;
      const siblingFloorY = this.level.mode === 'vertical_climb'
        ? (this.level.goal.y + this.level.goal.h)
        : (this.level.goal.floorY || FLOOR_Y);
      const siblingX = isRightWatchGoal
        ? this.level.goal.x - 14 - this.camX
        : this.level.goal.x + 85 - this.camX;
      Renderer.drawPuppy(
        ctx,
        siblingId,
        siblingX,
        siblingFloorY - 44 - this.camY,
        40,
        44,
        siblingFacing,
        false,
        0,
        true,
        false
      );

      this.level.collectibles.forEach(item => Renderer.drawCollectible(ctx, item, this.camX, this.time, this.camY));
      this.level.enemies.forEach(en => Renderer.drawEnemy(ctx, en, this.camX, this.time, this.camY));

      if (this.player) {
        const p = this.player;
        const blink = p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0;
        Renderer.drawPuppy(
          ctx,
          this.charId,
          p.x - this.camX,
          p.y - this.camY,
          p.w,
          p.h,
          p.facing,
          p.crouching,
          p.walkPhase,
          p.onGround,
          blink
        );
      }

      this.particles.forEach((pt) => {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        const s = Math.max(3, Math.round(pt.size));
        ctx.fillRect(Math.round(pt.x - this.camX), Math.round(pt.y - this.camY), s, s);
      });
      ctx.globalAlpha = 1;

      this.popups.forEach((pop) => {
        ctx.globalAlpha = Math.min(1, pop.life * 1.6);
        ctx.font = 'bold 15px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        const px = Math.round(pop.x - this.camX);
        const py = Math.round(pop.y - this.camY);
        ctx.lineWidth = 4;
        ctx.strokeStyle = OUTLINE;
        ctx.strokeText(pop.text, px, py);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, px, py);
      });
      ctx.globalAlpha = 1;
    },

    loop(timestamp) {
      if (!this.lastTimestamp) this.lastTimestamp = timestamp;
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;
      this.time += dt;

      if (this.isPortraitPaused) {
        this.drawRotateScene();
        requestAnimationFrame((ts) => this.loop(ts));
        return;
      }

      if (this.state === 'XMAS_INTRO_ANIM') {
        this.introTimer += dt;
        if (this.introTimer >= 2.8) {
          this.state = 'XMAS_INTRO';
          const evDef = EVENTS[this.activeEventId];
          this.dialogueLines = evDef.introDialogue;
          this.dialogueIdx = 0;
          UI.dialogueBox.classList.remove('hidden');
          this.showCurrentDialogue();
        }
      } else if (this.state === 'XMAS_FINALE') {
        if (this.xmasFinalePhase === 'zoom') {
          this.xmasFinaleTimer += dt;
          if (Math.random() < 0.35) {
            this.spawnParticles(220 + Math.random() * 520, 60 + Math.random() * 340, '#ffd23f', 3);
          }
          if (this.xmasFinaleTimer >= 9.5) {
            this.completeLevel();
          }
        }
      } else if (this.state === 'INTRO_ANIM') {
        this.introTimer += dt;
        if (this.introTimer >= 0.85 && this.introTimer - dt < 0.85) {
          SoundFX.beep(320, 0.08, 'triangle', 0.09, 210);
        }
        if (this.introTimer >= 1.45 && this.introTimer - dt < 1.45) {
          SoundFX.beep(260, 0.1, 'sine', 0.1, 180);
          this.spawnParticles(639, FLOOR_Y - 6, '#38bdf8', 7);
        }
        if (this.introTimer >= 3.0) {
          this.state = 'INTRO';
          this.dialogueLines = INTRO_STORY_LINES;
          this.dialogueIdx = 0;
          UI.dialogueBox.classList.remove('hidden');
          this.showCurrentDialogue();
        }
      } else if (this.state === 'PLAYING') {
        this.updatePlaying(dt);
        SoundFX.updateAudio(
          dt,
          this.state,
          this.level ? this.level.theme : '',
          this.camX,
          this.level ? this.level.width : 0
        );
      }

      this.updateEffects(dt);
      this.drawScene();

      requestAnimationFrame((ts) => this.loop(ts));
    }
  };

  window.Game.init();
})();