(() => {
  'use strict';

  const VIEW_W = 960;
  const VIEW_H = 540;
  const FLOOR_Y = 468;
  const STORAGE_KEY = 'aventuras_cachorros_saves_v1';
  const OUTLINE = '#1a0b05';
  const VISIBLE_SLOTS = 2; // 2 ranuras activas (3ª reservada para eventos especiales)

  window.GAME_LEVELS = window.GAME_LEVELS || {};
  const LEVELS = window.GAME_LEVELS;
  const AVAILABLE_LEVEL_IDS = Object.keys(LEVELS).map(Number).sort((a, b) => a - b);
  const MAX_AVAILABLE_LEVEL = AVAILABLE_LEVEL_IDS.length ? Math.max(...AVAILABLE_LEVEL_IDS) : 1;

  /* =====================================================================
     0. CARGADOR DE SPRITES PNG (MILO, TOBY, DUEÑO, ENEMIGOS, PREMIOS Y TRENES)
  ===================================================================== */
  const SpriteLoader = {
    images: {},
    loadedCount: 0,
    totalCount: 0,
    files: {
      // Milo (6 poses)
      milo_idle: 'images/sprites/milo_idle.png',
      milo_walk1: 'images/sprites/milo_walk1.png',
      milo_walk2: 'images/sprites/milo_walk2.png',
      milo_jump: 'images/sprites/milo_jump.png',
      milo_crouch: 'images/sprites/milo_crouch.png',
      milo_crouch_walk: 'images/sprites/milo_crouch_walk.png',

      // Toby (6 poses)
      toby_idle: 'images/sprites/toby_idle.png',
      toby_walk1: 'images/sprites/toby_walk1.png',
      toby_walk2: 'images/sprites/toby_walk2.png',
      toby_jump: 'images/sprites/toby_jump.png',
      toby_crouch: 'images/sprites/toby_crouch.png',
      toby_crouch_walk: 'images/sprites/toby_crouch_walk.png',

      // Dueño (3 poses)
      owner_idle: 'images/sprites/owner_idle.png',
      owner_walk1: 'images/sprites/owner_walk1.png',
      owner_walk2: 'images/sprites/owner_walk2.png',

      // 7 Enemigos (2 poses cada uno)
      beetle_1: 'images/sprites/beetle_1.png',
      beetle_2: 'images/sprites/beetle_2.png',
      spider_1: 'images/sprites/spider_1.png',
      spider_2: 'images/sprites/spider_2.png',
      snail_1: 'images/sprites/snail_1.png',
      snail_2: 'images/sprites/snail_2.png',
      bee_1: 'images/sprites/bee_1.png',
      bee_2: 'images/sprites/bee_2.png',
      mouse_1: 'images/sprites/mouse_1.png',
      mouse_2: 'images/sprites/mouse_2.png',
      pigeon_1: 'images/sprites/pigeon_1.png',
      pigeon_2: 'images/sprites/pigeon_2.png',
      squirrel_1: 'images/sprites/squirrel_1.png',
      squirrel_2: 'images/sprites/squirrel_2.png',

      // 4 Coleccionables PNG Pixel-Art
      fish: 'images/sprites/fish.png',
      yarn: 'images/sprites/yarn.png',
      bone: 'images/sprites/bone.png',
      steak: 'images/sprites/steak.png',

      // Estaciones, Trenes y Obstáculos de vía (Niveles 5 y 6)
      station_atocha: 'images/sprites/station_atocha.png',
      station_atocha_aisle: 'images/sprites/station_atocha_aisle.png',
      station_santa_justa: 'images/sprites/station_santa_justa.png',
      train_ave_pilot: 'images/sprites/train_ave_pilot.png',
      train_ave_vagon: 'images/sprites/train_ave_vagon.png',
      train_iryo_pilot: 'images/sprites/train_iryo_pilot.png',
      train_iryo_vagon: 'images/sprites/train_iryo_vagon.png',
      train_talgo: 'images/sprites/train_talgo.png',
      railway_barrier: 'images/sprites/railway_barrier.png',
      railway_overhead: 'images/sprites/railway_overhead.png',
      railway_countryside: 'images/sprites/railway_countryside.png',
      railway_despenaperros: 'images/sprites/railway_despenaperros.png',
      railway_bridge: 'images/sprites/railway_bridge.png'
    },

    init() {
      const keys = Object.keys(this.files);
      this.totalCount = keys.length;
      keys.forEach((key) => {
        const img = new Image();
        img.src = this.files[key];
        img.onload = () => {
          this.images[key] = img;
          this.loadedCount++;
        };
        img.onerror = () => {
          console.warn('No se pudo cargar sprite PNG:', this.files[key]);
          this.loadedCount++;
        };
      });
    },

    get(key) {
      const img = this.images[key];
      return img && img.complete && img.naturalWidth > 0 ? img : null;
    }
  };

  const LOADING_TIPS = [
    'Consejo: Milo y Toby tienen la máxima velocidad, agilidad y salto para explorar cada rincón.',
    'Consejo: Recoge los ovillos y los filetes T-Bone para sumar 150 puntos extra.',
    'Consejo: Salta encima de insectos, ratones, palomas y ardillas para derrotarlos.',
    'Consejo: Mantén pulsado ▼ Agach. a la derecha mientras corres con ▶ a la izquierda.'
  ];

  const INTRO_STORY_LINES = [
    { speaker: 'Toby', char: 'dog', text: '¡Guau, Milo! Nuestro dueño acaba de salir por la puerta con mucha prisa y ha tirado su gorra del perchero.' },
    { speaker: 'Milo', char: 'cat', text: '¡Miau! Además, la puerta del jardín ha quedado entreabierta y han entrado un montón de bichos.' },
    { speaker: 'Toby', char: 'dog', text: '¡Tenemos que cruzar el salón, el jardín, la calle y el parque hasta la estación de tren!' },
    { speaker: 'Milo', char: 'cat', text: '¡Equipo de hermanos listo! Elige quién va primero en cada fase y sigamos su rastro.' }
  ];

  const SHARED_PUPPY_STATS = {
    speed: 325,
    accel: 2300,
    airAccel: 1750,
    jumpVel: -640,
    gravity: 1420,
    crouchSpeed: 165
  };

  const CHARACTERS = {
    cat: {
      id: 'cat',
      name: 'Milo',
      species: 'Gato',
      emoji: '🐱',
      ...SHARED_PUPPY_STATS,
      badgeColor: '#ff9f1c'
    },
    dog: {
      id: 'dog',
      name: 'Toby',
      species: 'Perro',
      emoji: '🐶',
      ...SHARED_PUPPY_STATS,
      badgeColor: '#d97706'
    },
    owner: {
      id: 'owner',
      name: 'Dueño',
      species: 'Humano',
      emoji: '🧢',
      badgeColor: '#38bdf8'
    }
  };

  function makeItemForChar(charId, x, y, special = false) {
    let kind, points;
    if (charId === 'cat') {
      kind = special ? 'yarn' : 'fish';
      points = special ? 150 : 100;
    } else {
      kind = special ? 'steak' : 'bone';
      points = special ? 150 : 100;
    }
    return { x, y, r: 15, kind, points, collected: false, bobOffset: Math.random() * Math.PI * 2 };
  }

  /* =====================================================================
     1. PANTALLA COMPLETA (ANDROID NATIVO + AVISO INTELIGENTE EN IPHONE)
  ===================================================================== */
  const FullscreenManager = {
    toastTimer: null,
    init() {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const isStandalone = window.navigator.standalone === true ||
        window.matchMedia('(display-mode: standalone)').matches;

      if (isIOS && isStandalone) {
        document.body.classList.add('ios-standalone');
      }

      document.querySelectorAll('.btn-fullscreen-trigger').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggle(isIOS, isStandalone);
        });
      });

      document.addEventListener('fullscreenchange', () => this.updateLabels());
    },
    updateLabels() {
      const isFs = !!document.fullscreenElement;
      document.querySelectorAll('.corner-fs-btn').forEach((btn) => {
        if (btn.textContent.includes('Pantalla') || btn.textContent.includes('Salir')) {
          btn.textContent = isFs ? '⛶ Salir' : '⛶ Pantalla completa';
        }
      });
    },
    showToast(msg) {
      const el = document.getElementById('fsToast');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => el.classList.add('hidden'), 4200);
    },
    async toggle(isIOS, isStandalone) {
      const docEl = document.documentElement;
      const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.msRequestFullscreen;
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;

      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (exitFs) exitFs.call(document);
        return;
      }

      if (reqFs && !isIOS) {
        try {
          await reqFs.call(docEl);
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
          return;
        } catch (err) {
          console.warn('No se pudo activar pantalla completa:', err);
        }
      }

      if (isIOS && !isStandalone) {
        this.showToast('📱 En iPhone: pulsa Compartir (↑) en Safari y elige "Añadir a pantalla de inicio" para jugar sin barras.');
      } else {
        this.showToast('Pulsa F11 o gira el móvil en horizontal para aprovechar toda la pantalla.');
      }
    }
  };

  /* =====================================================================
     2. GUARDADO LOCAL RETROCOMPATIBLE (3 RANURAS INTERNAS, 2 VISIBLES)
  ===================================================================== */
  const SaveManager = {
    normalize(slot) {
      if (!slot || typeof slot !== 'object') return null;
      let unlocked = Number(slot.unlockedLevel || slot.level || 1);
      if (slot.completedLevel1 && unlocked < 2) unlocked = 2;
      if (slot.completedLevel2 && unlocked < 3) unlocked = 3;

      return {
        unlockedLevel: Math.max(1, unlocked),
        score: Math.max(0, Number(slot.score) || 0),
        lastChar: slot.lastChar === 'dog' ? 'dog' : 'cat',
        upgrades: slot.upgrades || {},
        updatedAt: slot.updatedAt || new Date().toLocaleDateString('es-ES')
      };
    },
    loadAll() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length === 3) {
            return parsed.map(s => this.normalize(s));
          }
        }
      } catch (e) {
        console.warn('localStorage no disponible:', e);
      }
      return [null, null, null];
    },
    saveAll(slots) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
      } catch (e) {
        console.warn('No se pudo guardar en localStorage:', e);
      }
    },
    getSlot(idx) {
      return this.loadAll()[idx];
    },
    saveSlot(idx, data) {
      const slots = this.loadAll();
      const prev = slots[idx];
      const incoming = this.normalize(data);
      slots[idx] = {
        unlockedLevel: Math.max(prev ? prev.unlockedLevel : 1, incoming.unlockedLevel),
        score: Math.max(prev ? prev.score : 0, incoming.score),
        lastChar: incoming.lastChar,
        upgrades: { ...(prev ? prev.upgrades : {}), ...incoming.upgrades },
        updatedAt: new Date().toLocaleDateString('es-ES')
      };
      this.saveAll(slots);
      return slots[idx];
    },
    resetSlot(idx) {
      const slots = this.loadAll();
      slots[idx] = {
        unlockedLevel: 1,
        score: 0,
        lastChar: 'cat',
        upgrades: {},
        updatedAt: new Date().toLocaleDateString('es-ES')
      };
      this.saveAll(slots);
      return slots[idx];
    }
  };

  /* =====================================================================
     3. AUDIO PROCEDURAL (WEB AUDIO API)
  ===================================================================== */
  const SoundFX = {
    ctx: null,
    muted: false,
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },
    beep(freq, duration, type = 'sine', vol = 0.12, endFreq = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    },
    jump() { this.beep(280, 0.14, 'triangle', 0.13, 560); },
    collect() {
      this.beep(660, 0.08, 'sine', 0.12, 880);
      setTimeout(() => this.beep(990, 0.11, 'sine', 0.1, 1180), 65);
    },
    stomp() { this.beep(220, 0.12, 'square', 0.11, 95); },
    hurt() { this.beep(190, 0.22, 'sawtooth', 0.13, 75); },
    dialogue() { this.beep(520, 0.045, 'triangle', 0.07, 600); },
    win() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.beep(f, 0.18, 'triangle', 0.12), i * 110);
      });
    },
    trainHorn() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    // Bocina bitonal clara estilo tren de alta velocidad (Mi4 -> Do#4)
    this.beep(330, 0.26, 'sawtooth', 0.075, 326);
    this.beep(659, 0.26, 'triangle', 0.055, 652);
    setTimeout(() => {
      this.beep(277, 0.42, 'sawtooth', 0.08, 272);
      this.beep(554, 0.42, 'triangle', 0.06, 546);
    }, 240);
    },
    trainNoiseBurst(duration, filterFreq, filterType, vol, endFilterFreq = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    if (endFilterFreq) {
      filter.frequency.exponentialRampToValueAtTime(endFilterFreq, now + duration);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  },
  trainChug(speedFactor) {
    if (this.muted || speedFactor <= 0.08) return;
    // Golpe seco percusivo de rueda sobre junta de raíl ("taca-taca" real, no musical)
    const vol = 0.095 * speedFactor;
    this.trainNoiseBurst(0.032, 320, 'bandpass', vol, 140);
    setTimeout(() => this.trainNoiseBurst(0.032, 380, 'bandpass', vol * 0.85, 160), 82);
  },
  catenaryWhoosh(speedFactor) {
    if (this.muted || speedFactor <= 0.15) return;
    // Paso rápido de poste/catenaria ("¡fiuuu!")
    this.trainNoiseBurst(0.14, 950, 'bandpass', 0.045 * speedFactor, 320);
  },
    bgmStep: 0,
    bgmTimer: 0,
    lastRailStep: -1,
    lastPoleStep: -1,
    lastHornZone: -1,
    updateAudio(dt, state, theme, camX, levelWidth) {
      if (this.muted) return;
      if (state !== 'PLAYING') return;
      this.init();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const isTrain = theme === 'trains_sevilla';

      // 1. Música melódica de fondo bajita (volumen 0.011)
      const stepInterval = isTrain ? 0.18 : 0.23;
      this.bgmTimer += dt;
      if (this.bgmTimer >= stepInterval) {
        this.bgmTimer -= stepInterval;
        const normalNotes = [523, 0, 659, 587, 523, 0, 392, 440, 523, 659, 784, 0, 659, 587, 523, 0];
        const trainNotes  = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1046, 880, 784, 659, 587];
        const seq = isTrain ? trainNotes : normalNotes;
        const freq = seq[this.bgmStep % seq.length];
        if (freq > 0) {
          this.beep(freq, stepInterval * 0.78, 'sine', 0.011);
        }
        this.bgmStep++;
      }

      // 2. Sonidos del tren acoplados al desplazamiento real de las vías (trackScroll)
      if (isTrain) {
        const santaStart = (levelWidth || 7850) - 960;
        const santaScreenX = santaStart - camX;
        let speedFactor = 1;
        if (camX < 35 || santaScreenX <= 0) {
          speedFactor = 0; // Parado en Atocha al inicio o detenido ya en Santa Justa
        } else if (santaScreenX < 960) {
          speedFactor = Math.max(0, santaScreenX / 960);
        }

        const trackScroll = camX + (Renderer._trainAutoScroll || 0);

        if (speedFactor > 0.08) {
          // Un "taca-taca" cada 210px de desplazamiento real del tren sobre la vía
          const railStep = Math.floor(trackScroll / 210);
          if (railStep !== this.lastRailStep) {
            this.lastRailStep = railStep;
            this.trainChug(speedFactor);
          }

          // Un "¡fiuuu!" cada vez que pasa un poste de catenaria (cada 520px visuales)
          const poleStep = Math.floor((trackScroll * 1.35) / 520);
          if (poleStep !== this.lastPoleStep) {
            this.lastPoleStep = poleStep;
            this.catenaryWhoosh(speedFactor);
          }
        }

        // Silbato del AVE al arrancar en Atocha, en Despeñaperros y en el Puente
        let hornZone = -1;
        if (camX >= 4550) hornZone = 2;
        else if (camX >= 2550) hornZone = 1;
        else if (camX >= 35) hornZone = 0;

        if (hornZone !== -1 && hornZone !== this.lastHornZone) {
          this.lastHornZone = hornZone;
          this.trainHorn();
        }
      }
    }
  };

  /* =====================================================================
     4. CONTROLES DUALES (TECLADO PC + MULTITOUCH CON ARRASTRE DE DEDO)
  ===================================================================== */
  const Input = {
    keys: { left: false, right: false, down: false, jump: false },
    activeTouches: new Map(),
    jumpPressedThisFrame: false,

    isHeld(action) {
      if (this.keys[action]) return true;
      for (const act of this.activeTouches.values()) {
        if (act === action) return true;
      }
      return false;
    },

    syncButtonVisuals() {
      document.querySelectorAll('.tbtn').forEach((btn) => {
        const act = btn.dataset.action;
        let pressed = false;
        for (const a of this.activeTouches.values()) {
          if (a === act) { pressed = true; break; }
        }
        btn.classList.toggle('active', pressed);
      });
    },

    clearAll() {
      Object.keys(this.keys).forEach(k => this.keys[k] = false);
      this.activeTouches.clear();
      this.syncButtonVisuals();
      this.jumpPressedThisFrame = false;
    },

    init() {
      window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        if ((Game.state === 'DIALOGUE' || Game.state === 'INTRO') && (e.code === 'Space' || e.code === 'Enter')) {
          Game.advanceDialogue();
          return;
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
        if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = true;
        if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
          if (!this.keys.jump) this.jumpPressedThisFrame = true;
          this.keys.jump = true;
        }
      });

      window.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
        if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = false;
        if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') this.keys.jump = false;
      });

      window.addEventListener('blur', () => this.clearAll());

      const getActionAt = (clientX, clientY) => {
        const el = document.elementFromPoint(clientX, clientY);
        const btn = el ? el.closest('.tbtn') : null;
        return btn ? btn.dataset.action : null;
      };

      const handlePointerDown = (e) => {
        const action = getActionAt(e.clientX, e.clientY);
        if (!action) return;
        e.preventDefault();
        SoundFX.init();
        if (action === 'jump' && !this.isHeld('jump')) {
          this.jumpPressedThisFrame = true;
        }
        this.activeTouches.set(e.pointerId, action);
        this.syncButtonVisuals();
      };

      const handlePointerMove = (e) => {
        if (!this.activeTouches.has(e.pointerId)) return;
        e.preventDefault();
        const prevAction = this.activeTouches.get(e.pointerId);
        const newAction = getActionAt(e.clientX, e.clientY);
        if (prevAction !== newAction) {
          if (newAction) {
            if (newAction === 'jump' && !this.isHeld('jump')) {
              this.jumpPressedThisFrame = true;
            }
            this.activeTouches.set(e.pointerId, newAction);
          } else {
            this.activeTouches.delete(e.pointerId);
          }
          this.syncButtonVisuals();
        }
      };

      const handlePointerUp = (e) => {
        if (this.activeTouches.has(e.pointerId)) {
          this.activeTouches.delete(e.pointerId);
          this.syncButtonVisuals();
        }
      };

      window.addEventListener('pointerdown', handlePointerDown, { passive: false });
      window.addEventListener('pointermove', handlePointerMove, { passive: false });
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    }
  };

  /* =====================================================================
     5. RENDERIZADO 16-BIT + SPRITES PNG + PERCHERO DE PIE + ESTACIONES
  ===================================================================== */
  const Renderer = {
    drawRoundedRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    },

    drawPixelBox(ctx, x, y, w, h, fill, highlight = null, shadow = null, r = 4) {
      this.drawRoundedRect(ctx, x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
      if (highlight) {
        ctx.fillStyle = highlight;
        ctx.fillRect(x + 3, y + 2, Math.max(0, w - 6), 4);
      }
      if (shadow) {
        ctx.fillStyle = shadow;
        ctx.fillRect(x + 3, y + h - 6, Math.max(0, w - 6), 4);
      }
      this.drawRoundedRect(ctx, x, y, w, h, r);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    },

    drawPngBottomCentered(ctx, img, cx, bottomY, targetH, flipX = false, scaleY = 1) {
      const scale = targetH / img.naturalHeight;
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(targetH);

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(cx), Math.round(bottomY));
      ctx.scale(flipX ? -1 : 1, scaleY);
      ctx.drawImage(img, -Math.round(dw / 2), -dh, dw, dh);
      ctx.restore();
    },

    drawCoatRack(ctx, rx, ry, wobbleAngle = 0) {
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(wobbleAngle);

      this.drawPixelBox(ctx, -22, -9, 44, 9, '#5c3a21', '#8b5a2b', '#3b1f0e', 4);
      this.drawPixelBox(ctx, -14, -16, 28, 8, '#78350f', '#b45309', null, 3);

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-5, -124, 10, 110);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-2, -124, 3, 110);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.strokeRect(-5, -124, 10, 110);

      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, -128, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -110);
      ctx.quadraticCurveTo(-15, -112, -18, -118);
      ctx.moveTo(4, -104);
      ctx.quadraticCurveTo(15, -106, 18, -112);
      ctx.moveTo(-4, -92);
      ctx.quadraticCurveTo(-13, -94, -15, -99);
      ctx.stroke();

      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.restore();
    },

    drawOwner(ctx, ox, oy, facing = 1, walkBob = 0) {
      const moving = walkBob > 0.2;
      const frame = Math.floor(Game.time * 7) % 2;
      const key = moving ? (frame === 0 ? 'owner_walk1' : 'owner_walk2') : 'owner_idle';
      const img = SpriteLoader.get(key) || SpriteLoader.get('owner_idle');

      if (img) {
        this.drawPngBottomCentered(ctx, img, ox, oy + 2, 104, facing < 0);
        return;
      }

      ctx.save();
      ctx.translate(ox, oy - walkBob);
      ctx.scale(facing, 1);
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-10, -34, 8, 34);
      ctx.fillRect(2, -34, 8, 34);
      this.drawPixelBox(ctx, -13, -72, 26, 40, '#059669', '#34d399', '#047857', 5);
      ctx.fillStyle = '#d28b54';
      ctx.beginPath();
      ctx.arc(0, -87, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    },

    drawBackground(ctx, theme, camX, time) {
      if (theme === 'garden') {
        this.drawGardenBackground(ctx, camX, time);
      } else if (theme === 'street') {
        this.drawStreetBackground(ctx, camX, time);
      } else if (theme === 'park') {
        this.drawParkBackground(ctx, camX, time);
      } else if (theme === 'station') {
        this.drawAtochaBackground(ctx, camX);
      } else if (theme === 'trains_sevilla') {
        this.drawTrainChaseBackground(ctx, camX, time);
      } else {
        this.drawLivingRoomBackground(ctx, camX);
      }
    },

    drawLivingRoomBackground(ctx, camX) {
      const wallGrad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      wallGrad.addColorStop(0, '#f7e4c8');
      wallGrad.addColorStop(1, '#e4c39b');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

      const stripeW = 48;
      const offset = -(camX * 0.4) % (stripeW * 2);
      ctx.fillStyle = 'rgba(180, 115, 58, 0.14)';
      for (let x = offset - stripeW * 2; x < VIEW_W + stripeW * 2; x += stripeW * 2) {
        ctx.fillRect(x, 0, stripeW, FLOOR_Y);
      }

      const windowPositions = [260, 1020, 1820, 2600];
      windowPositions.forEach((wx) => {
        const sx = Math.round(wx - camX * 0.35);
        if (sx < -220 || sx > VIEW_W + 40) return;
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(sx, 75, 170, 155);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(sx, 185, 170, 45);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(sx + 35, 185, 28, 0, Math.PI * 2);
        ctx.arc(sx + 90, 178, 34, 0, Math.PI * 2);
        ctx.arc(sx + 145, 188, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5c2d13';
        ctx.lineWidth = 8;
        ctx.strokeRect(sx, 75, 170, 155);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 4, 71, 178, 163);
        ctx.strokeStyle = '#5c2d13';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(sx + 85, 75); ctx.lineTo(sx + 85, 230);
        ctx.moveTo(sx, 152); ctx.lineTo(sx + 170, 152);
        ctx.stroke();
      });

      const frames = [
        { x: 640, y: 110, w: 95, h: 72, color: '#fb923c' },
        { x: 1450, y: 100, w: 85, h: 85, color: '#60a5fa' },
        { x: 2250, y: 115, w: 100, h: 70, color: '#34d399' }
      ];
      frames.forEach((f) => {
        const sx = Math.round(f.x - camX * 0.55);
        if (sx < -120 || sx > VIEW_W + 20) return;
        this.drawPixelBox(ctx, sx - 6, f.y - 6, f.w + 12, f.h + 12, '#78350f', '#b45309', '#451a03', 4);
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(sx, f.y, f.w, f.h);
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(sx + f.w * 0.5, f.y + f.h * 0.5, 18, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#8b5228';
      ctx.fillRect(0, FLOOR_Y - 22, VIEW_W, 22);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, FLOOR_Y - 24, VIEW_W, 3);
      ctx.fillRect(0, FLOOR_Y - 2, VIEW_W, 3);

      ctx.fillStyle = '#7c4720';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
      const plankW = 90;
      const pOff = -(camX % plankW);
      ctx.fillStyle = '#5c3113';
      for (let x = pOff; x < VIEW_W + plankW; x += plankW) {
        ctx.fillRect(Math.round(x), FLOOR_Y, 3, VIEW_H - FLOOR_Y);
      }

      const rugX = Math.round(40 - camX);
      if (rugX + 390 > 0 && rugX < VIEW_W) {
        this.drawPixelBox(ctx, rugX, FLOOR_Y - 6, 370, 12, '#b91c1c', '#f59e0b', '#7f1d1d', 3);
      }
      const rug2X = Math.round(2680 - camX);
      if (rug2X + 420 > 0 && rug2X < VIEW_W) {
        this.drawPixelBox(ctx, rug2X, FLOOR_Y - 6, 400, 12, '#0f766e', '#5eead4', '#134e4a', 3);
      }
    },

    drawGardenBackground(ctx, camX, time) {
      const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.65, '#bae6fd');
      sky.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(820, 82, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3;
      ctx.stroke();

      const clouds = [140, 460, 820, 1210, 1620, 2100];
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      clouds.forEach((cx, i) => {
        const sx = ((cx - camX * 0.18 + time * 8) % 2100) - 150;
        const cy = 68 + (i % 3) * 28;
        ctx.beginPath();
        ctx.arc(sx, cy, 24, 0, Math.PI * 2);
        ctx.arc(sx + 24, cy - 8, 30, 0, Math.PI * 2);
        ctx.arc(sx + 52, cy, 22, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#86efac';
      for (let i = 0; i < 6; i++) {
        const hx = i * 340 - (camX * 0.3) % 340 - 120;
        ctx.beginPath();
        ctx.arc(hx + 170, FLOOR_Y + 20, 210, Math.PI, 0);
        ctx.fill();
      }

      const bgTrees = [190, 690, 1180, 1750, 2320, 2900, 3520, 4150];
      bgTrees.forEach((tx) => {
        const sx = Math.round(tx - camX * 0.45);
        if (sx < -140 || sx > VIEW_W + 140) return;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(sx - 14, FLOOR_Y - 155, 28, 155);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(sx, FLOOR_Y - 180, 58, 0, Math.PI * 2);
        ctx.arc(sx - 38, FLOOR_Y - 150, 42, 0, Math.PI * 2);
        ctx.arc(sx + 38, FLOOR_Y - 150, 42, 0, Math.PI * 2);
        ctx.fill();
      });

      const fenceStep = 44;
      const fOff = -(camX * 0.75) % fenceStep;
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, FLOOR_Y - 68, VIEW_W, 8);
      ctx.fillRect(0, FLOOR_Y - 36, VIEW_W, 8);
      for (let x = fOff - fenceStep; x < VIEW_W + fenceStep; x += fenceStep) {
        const rx = Math.round(x);
        ctx.fillStyle = '#d98e3b';
        ctx.fillRect(rx, FLOOR_Y - 82, 24, 82);
        ctx.beginPath();
        ctx.moveTo(rx, FLOOR_Y - 82);
        ctx.lineTo(rx + 12, FLOOR_Y - 94);
        ctx.lineTo(rx + 24, FLOOR_Y - 82);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#5c2d13';
        ctx.lineWidth = 2;
        ctx.strokeRect(rx, FLOOR_Y - 82, 24, 82);
      }

      [1825, 3890].forEach((treeWorldX) => {
        const bigTreeX = Math.round(treeWorldX - camX);
        if (bigTreeX + 150 > 0 && bigTreeX - 150 < VIEW_W) {
          ctx.fillStyle = '#6b3e1e';
          ctx.fillRect(bigTreeX - 38, 140, 76, FLOOR_Y - 140);
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.arc(bigTreeX, 120, 145, 0, Math.PI * 2);
          ctx.arc(bigTreeX - 105, 165, 95, 0, Math.PI * 2);
          ctx.arc(bigTreeX + 115, 165, 95, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.fillStyle = '#6b3a17';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, 18);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, 6);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, FLOOR_Y - 2, VIEW_W, 3);

      const pondX = Math.round(2250 - camX);
      if (pondX + 550 > 0 && pondX < VIEW_W) {
        this.drawPixelBox(ctx, pondX, FLOOR_Y - 4, 540, 15, '#0284c7', '#7dd3fc', '#0369a1', 4);
      }
    },

    drawStreetBackground(ctx, camX, time) {
      const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      sky.addColorStop(0, '#60a5fa');
      sky.addColorStop(1, '#dbeafe');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

      const buildings = [
        { x: 60, w: 210, h: 270, c: '#f87171' },
        { x: 300, w: 240, h: 320, c: '#fbbf24' },
        { x: 580, w: 195, h: 250, c: '#60a5fa' },
        { x: 820, w: 260, h: 340, c: '#a78bfa' },
        { x: 1120, w: 220, h: 290, c: '#34d399' },
        { x: 1380, w: 250, h: 310, c: '#fb923c' },
        { x: 1680, w: 230, h: 280, c: '#f472b6' },
        { x: 1950, w: 260, h: 330, c: '#38bdf8' },
        { x: 2260, w: 220, h: 265, c: '#facc15' }
      ];
      buildings.forEach((b) => {
        const sx = Math.round(b.x - camX * 0.45);
        if (sx + b.w < -40 || sx > VIEW_W + 40) return;
        ctx.fillStyle = b.c;
        ctx.fillRect(sx, FLOOR_Y - b.h, b.w, b.h);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeRect(sx, FLOOR_Y - b.h, b.w, b.h);
        ctx.fillStyle = '#fef9c3';
        for (let wy = FLOOR_Y - b.h + 24; wy < FLOOR_Y - 50; wy += 44) {
          for (let wx = sx + 22; wx < sx + b.w - 30; wx += 44) {
            ctx.fillRect(wx, wy, 22, 26);
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 2;
            ctx.strokeRect(wx, wy, 22, 26);
          }
        }
      });

      const lampStep = 360;
      const lOff = -(camX * 0.85) % lampStep;
      for (let x = lOff; x < VIEW_W + lampStep; x += lampStep) {
        const rx = Math.round(x);
        ctx.fillStyle = '#334155';
        ctx.fillRect(rx, FLOOR_Y - 175, 8, 175);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(rx + 4, FLOOR_Y - 180, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, FLOOR_Y - 12, VIEW_W, 12);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, FLOOR_Y - 13, VIEW_W, 2);
      ctx.fillRect(0, FLOOR_Y - 2, VIEW_W, 3);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);

      const dashStep = 110;
      const dOff = -camX % dashStep;
      ctx.fillStyle = '#f8fafc';
      for (let x = dOff; x < VIEW_W + dashStep; x += dashStep) {
        ctx.fillRect(Math.round(x), FLOOR_Y + 28, 55, 8);
      }
    },

    drawParkBackground(ctx, camX, time) {
      const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      sky.addColorStop(0, '#34d399');
      sky.addColorStop(0.55, '#a7f3d0');
      sky.addColorStop(1, '#ecfdf5');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

      ctx.fillStyle = '#6ee7b7';
      for (let i = 0; i < 6; i++) {
        const hx = i * 360 - (camX * 0.28) % 360 - 120;
        ctx.beginPath();
        ctx.arc(hx + 180, FLOOR_Y + 15, 220, Math.PI, 0);
        ctx.fill();
      }

      const trees = [160, 580, 990, 1420, 1890, 2360, 2850, 3360, 3920, 4480];
      trees.forEach((tx) => {
        const sx = Math.round(tx - camX * 0.5);
        if (sx < -140 || sx > VIEW_W + 140) return;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(sx - 16, FLOOR_Y - 175, 32, 175);
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(sx, FLOOR_Y - 195, 66, 0, Math.PI * 2);
        ctx.arc(sx - 44, FLOOR_Y - 160, 48, 0, Math.PI * 2);
        ctx.arc(sx + 44, FLOOR_Y - 160, 48, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, 18);
      ctx.fillStyle = '#d6a271';
      ctx.fillRect(0, FLOOR_Y + 22, VIEW_W, 34);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, FLOOR_Y - 2, VIEW_W, 3);
    },

    drawTrainChaseBackground(ctx, camX, time) {
      const bgW = 960;
      const bgH = 540;
      const levelW = (this.level && this.level.width) ? this.level.width : 7850;
      const santaJustaWorldX = levelW - bgW; // 6890..7850 (encaja al 100% en pantalla al llegar)
      const santaScreenX = Math.round(santaJustaWorldX - camX);

      // Frenada progresiva al entrar en Sevilla-Santa Justa (de 1.0 a 0.0 cuando la estación entra en pantalla)
      const inEndScene = Game.state === 'DIALOGUE' || Game.state === 'COMPLETE';
      let speedFactor = 1;
      if (inEndScene || santaScreenX <= 0) {
        speedFactor = 0;
      } else if (santaScreenX < VIEW_W) {
        speedFactor = Math.max(0, santaScreenX / VIEW_W);
      }

      if (camX < 80 || this._lastTrainCamX === undefined) {
        this._trainAutoScroll = 0;
      } else {
        const dtApprox = 1 / 60;
        this._trainAutoScroll += 420 * speedFactor * dtApprox;
      }
      this._lastTrainCamX = camX;
      const trackScroll = camX + this._trainAutoScroll;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Degradado de cielo idéntico al borde superior de railway_bridge.png para que no se note ningún corte
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 240);
      skyGrad.addColorStop(0, '#2795ec');
      skyGrad.addColorStop(1, '#41abf6');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      // Gris de vías/muro abajo para cubrir los 30px inferiores cuando subimos Atocha
      ctx.fillStyle = '#3b3f4a';
      ctx.fillRect(0, 480, VIEW_W, VIEW_H - 480);

      let zoneKey = 'railway_countryside';
      if (camX < 750) zoneKey = 'station_atocha';
      else if (camX >= 2550 && camX < 4550) zoneKey = 'railway_despenaperros';
      else if (camX >= 4550) zoneKey = 'railway_bridge';

      const mainImg = SpriteLoader.get(zoneKey) || SpriteLoader.get('railway_countryside');
      if (mainImg) {
        const drawY = zoneKey === 'railway_bridge' ? 232 : (zoneKey === 'station_atocha' ? -30 : 0);
        const parallaxX = -(trackScroll * 0.85) % bgW;
        const maxRightX = santaScreenX < VIEW_W ? Math.max(0, santaScreenX) : VIEW_W + bgW;
        for (let x = parallaxX - bgW; x < maxRightX; x += bgW) {
          ctx.drawImage(mainImg, Math.round(x), drawY, bgW, bgH);
        }
      }

      // Estación de Sevilla-Santa Justa única y completa encajada al borde derecho del nivel
      const santaJustaImg = SpriteLoader.get('station_santa_justa');
      if (santaJustaImg && santaScreenX < VIEW_W) {
        ctx.drawImage(santaJustaImg, santaScreenX, 0, bgW, bgH);

        // Columna metálica de entrada a la estación Santa Justa
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(santaScreenX - 12, 0, 24, VIEW_H);
        ctx.fillStyle = '#334155';
        ctx.fillRect(santaScreenX - 6, 0, 8, VIEW_H);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeRect(santaScreenX - 12, 0, 24, VIEW_H);
      }

      // Postes de catenaria pasando en primer plano antes de entrar en la estación
      if (santaScreenX > 200) {
        const poleStep = 520;
        const pOff = -(trackScroll * 1.35) % poleStep;
        for (let px = pOff; px < santaScreenX - 30; px += poleStep) {
          const rx = Math.round(px);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(rx, 45, 9, FLOOR_Y - 15);
          ctx.fillRect(rx - 18, 92, 44, 5);
        }
      }

      ctx.restore();
    },

    drawAtochaBackground(ctx, camX) {
      const aisleImg = SpriteLoader.get('station_atocha_aisle');
      const atochaImg = SpriteLoader.get('station_atocha');

      if (!aisleImg && !atochaImg) {
        this.drawStationBackground(ctx, camX, 0);
        return;
      }

      const bgW = 960;
      const bgH = 540;
      const levelW = (this.level && this.level.width) ? this.level.width : 5800;
      // La escena final de Atocha ocupa los últimos 960px del nivel (encaja exacta en pantalla al llegar)
      const endSceneWorldX = levelW - bgW;
      const endSceneScreenX = Math.round(endSceneWorldX - camX);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // 1. Pasillo continuo fijo 1:1 con el suelo (sin parallax para evitar mareo con los carros)
      if (aisleImg) {
        const startTile = Math.floor(camX / bgW) * bgW;
        for (let worldX = startTile; worldX < endSceneWorldX; worldX += bgW) {
          const drawX = Math.round(worldX - camX);
          const remainingW = endSceneWorldX - worldX;
          if (remainingW >= bgW) {
            ctx.drawImage(aisleImg, drawX, 0, bgW, bgH);
          } else if (remainingW > 0) {
            // Recortamos limpiamente justo donde empieza la columna de Atocha
            const srcW = Math.round((remainingW / bgW) * aisleImg.naturalWidth);
            ctx.drawImage(aisleImg, 0, 0, srcW, aisleImg.naturalHeight, drawX, 0, remainingW, bgH);
          }
        }
      }

      // 2. Invernadero final de Madrid-Atocha al final de la fase (ocupa toda la pantalla al llegar)
      if (atochaImg && endSceneScreenX < VIEW_W) {
        ctx.drawImage(atochaImg, endSceneScreenX, 0, bgW, bgH);

        // Columna metálica de transición entre el pasillo y el invernadero
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(endSceneScreenX - 12, 0, 24, FLOOR_Y);
        ctx.fillStyle = '#334155';
        ctx.fillRect(endSceneScreenX - 6, 0, 8, FLOOR_Y);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeRect(endSceneScreenX - 12, 0, 24, FLOOR_Y);
      }

      ctx.restore();
    },

    drawStationBackground(ctx, camX, time) {
      const bg = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      bg.addColorStop(0, '#1e293b');
      bg.addColorStop(1, '#475569');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

      const archStep = 320;
      const aOff = -(camX * 0.45) % archStep;
      for (let x = aOff - archStep; x < VIEW_W + archStep; x += archStep) {
        const rx = Math.round(x);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(rx + 160, 195, 110, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(rx + 160, 195, 110, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.fillRect(rx + 42, 195, 16, FLOOR_Y - 195);
        ctx.fillRect(rx + 262, 195, 16, FLOOR_Y - 195);
      }

      [480, 1480, 2480].forEach((cx) => {
        const sx = Math.round(cx - camX * 0.55);
        if (sx < -60 || sx > VIEW_W + 60) return;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(sx - 3, 0, 6, 75);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(sx, 95, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx, 95); ctx.lineTo(sx, 77);
        ctx.moveTo(sx, 95); ctx.lineTo(sx + 14, 95);
        ctx.stroke();
      });

      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, 10);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, FLOOR_Y - 2, VIEW_W, 3);
    },

    drawPlatforms(ctx, platforms, camX) {
      platforms.forEach((p) => {
        if (['floor', 'grass_floor', 'street_floor', 'station_floor'].includes(p.type)) return;
        const x = Math.round(p.x - camX);
        if (x + p.w < -60 || x > VIEW_W + 60) return;

        ctx.save();
        if (p.type === 'sofa_seat') {
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x + 12, FLOOR_Y - 10, 12, 10);
          ctx.fillRect(x + p.w - 24, FLOOR_Y - 10, 12, 10);
          this.drawPixelBox(ctx, x, p.y, p.w, p.h - 6, '#b45309', '#f59e0b', '#78350f', 8);
          this.drawPixelBox(ctx, x + 6, p.y + 4, p.w / 2 - 10, 28, '#d97706', '#fbbf24', '#92400e', 7);
          this.drawPixelBox(ctx, x + p.w / 2 + 4, p.y + 4, p.w / 2 - 10, 28, '#d97706', '#fbbf24', '#92400e', 7);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x + p.w * 0.25 - 3, p.y + 16, 6, 5);
          ctx.fillRect(x + p.w * 0.75 - 3, p.y + 16, 6, 5);
        } else if (p.type === 'sofa_arm') {
          this.drawPixelBox(ctx, x, p.y, p.w, p.h - 4, '#9a3412', '#ea580c', '#6c2208', 12);
          ctx.fillStyle = '#fb923c';
          ctx.fillRect(x + 8, p.y + 6, p.w - 16, 5);
        } else if (p.type === 'sofa_back') {
          this.drawPixelBox(ctx, x, p.y, p.w, 85, '#92400e', '#d97706', '#5c2606', 12);
          ctx.fillStyle = '#5c2606';
          ctx.fillRect(x + p.w / 2 - 2, p.y + 8, 4, 65);
          ctx.fillRect(x + p.w * 0.25 - 3, p.y + 34, 6, 6);
          ctx.fillRect(x + p.w * 0.75 - 3, p.y + 34, 6, 6);
        } else if (p.type === 'coffee_table' || p.type === 'bench') {
          ctx.fillStyle = '#5c3113';
          ctx.fillRect(x + 12, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 12, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.strokeRect(x + p.w - 24, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, p.type === 'bench' ? '#92400e' : '#a16207', '#eab308', '#6b340a', 5);
          if (p.type === 'coffee_table') {
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(x + 28, p.y - 3, 24, 3);
            this.drawPixelBox(ctx, x + 32, p.y - 17, 16, 15, '#ffffff', null, '#cbd5e1', 3);
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 48, p.y - 13, 5, 7);
          }
        } else if (p.type === 'tv_cabinet') {
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x + 10, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 22, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, p.y + 115, p.w, 80, '#78350f', '#b45309', '#451a03', 5);
          this.drawPixelBox(ctx, x + 12, p.y + 128, p.w / 2 - 18, 54, '#92400e', '#d97706', null, 4);
          this.drawPixelBox(ctx, x + p.w / 2 + 6, p.y + 128, p.w / 2 - 18, 54, '#92400e', '#d97706', null, 4);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(x + p.w / 2 - 14, p.y + 150, 5, 10);
          ctx.fillRect(x + p.w / 2 + 10, p.y + 150, 5, 10);
          ctx.fillStyle = '#334155';
          ctx.fillRect(x + p.w / 2 - 20, p.y + 104, 40, 12);
          this.drawPixelBox(ctx, x + 18, p.y, p.w - 36, 104, '#1e293b', '#475569', '#0f172a', 7);
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(x + 28, p.y + 10, p.w - 56, 78);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.beginPath();
          ctx.moveTo(x + 36, p.y + 10);
          ctx.lineTo(x + 68, p.y + 10);
          ctx.lineTo(x + 42, p.y + 88);
          ctx.lineTo(x + 28, p.y + 88);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 28, p.y + 10, p.w - 56, 78);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(x + p.w - 34, p.y + 93, 6, 4);
        } else if (p.type === 'shelf') {
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#7c2d12', '#c26d27', '#451a03', 4);
          const bookColors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = bookColors[(i + Math.floor(p.x)) % bookColors.length];
            ctx.fillRect(x + 14 + i * 14, p.y - 24, 11, 24);
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 1.8;
            ctx.strokeRect(x + 14 + i * 14, p.y - 24, 11, 24);
          }
        } else if (p.type === 'side_table') {
          ctx.fillStyle = '#5c3113';
          ctx.fillRect(x + 12, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 22, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#b45309', '#f59e0b', '#78350f', 4);
        } else if (p.type === 'lamp_shade') {
          ctx.fillStyle = '#ca8a04';
          ctx.fillRect(x + p.w / 2 - 5, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + p.w / 2 - 5, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(x + 12, p.y);
          ctx.lineTo(x + p.w - 12, p.y);
          ctx.lineTo(x + p.w, p.y + 42);
          ctx.lineTo(x, p.y + 42);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (p.type === 'pot') {
          ctx.fillStyle = '#c2410c';
          ctx.beginPath();
          ctx.moveTo(x + 6, p.y + 14);
          ctx.lineTo(x + p.w - 6, p.y + 14);
          ctx.lineTo(x + p.w - 14, p.y + p.h);
          ctx.lineTo(x + 14, p.y + p.h);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          this.drawPixelBox(ctx, x, p.y, p.w, 16, '#ea580c', '#fb923c', '#9a3412', 4);
        } else if (p.type === 'hedge_tunnel') {
          ctx.fillStyle = '#5c3a21';
          ctx.fillRect(x + 12, p.y + p.h, 14, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 26, p.y + p.h, 14, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#15803d', '#4ade80', '#14532d', 12);
          ctx.fillStyle = '#22c55e';
          for (let i = 18; i < p.w - 18; i += 28) {
            ctx.beginPath();
            ctx.arc(x + i, p.y + 14, 13, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (p.type === 'wood_crate' || p.type === 'play_step' || p.type === 'slide_top') {
          const isWood = p.type === 'wood_crate';
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, isWood ? '#b45309' : '#f97316', isWood ? '#eab308' : '#fdba74', isWood ? '#78350f' : '#c2410c', 5);
          ctx.strokeStyle = isWood ? '#78350f' : '#9a3412';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x + 6, p.y + 6, p.w - 12, p.h - 12);
        } else if (p.type === 'doghouse') {
          this.drawPixelBox(ctx, x + 14, p.y + 38, p.w - 28, p.h - 38, '#d97706', '#fbbf24', '#92400e', 4);
          ctx.fillStyle = '#1c0f08';
          ctx.beginPath();
          ctx.arc(x + p.w / 2, p.y + 92, 26, Math.PI, 0);
          ctx.lineTo(x + p.w / 2 + 26, p.y + p.h);
          ctx.lineTo(x + p.w / 2 - 26, p.y + p.h);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(x - 6, p.y + 42);
          ctx.lineTo(x + p.w / 2, p.y);
          ctx.lineTo(x + p.w + 6, p.y + 42);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (p.type === 'tree_branch') {
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#78350f', '#b45309', '#451a03', 7);
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.arc(x + 22, p.y + 4, 13, 0, Math.PI * 2);
          ctx.arc(x + p.w - 22, p.y + 4, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (p.type === 'garden_bench' || p.type === 'wood_pergola' || p.type === 'street_bench' || p.type === 'station_bench') {
          ctx.fillStyle = '#334155';
          ctx.fillRect(x + 12, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          const isSt = p.type === 'station_bench';
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, isSt ? '#0284c7' : '#92400e', isSt ? '#38bdf8' : '#d97706', isSt ? '#0369a1' : '#5c2d13', 5);
        } else if (p.type === 'hydrant') {
          this.drawPixelBox(ctx, x + 6, p.y + 8, p.w - 12, p.h - 8, '#dc2626', '#f87171', '#991b1b', 5);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(x, p.y + 18, p.w, 8);
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x, p.y + 18, p.w, 8);
        } else if (p.type === 'parked_car' || p.type === 'delivery_van') {
          const isVan = p.type === 'delivery_van';
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(x + 42, FLOOR_Y - 18, 18, 0, Math.PI * 2);
          ctx.arc(x + p.w - 42, FLOOR_Y - 18, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.arc(x + 42, FLOOR_Y - 18, 8, 0, Math.PI * 2);
          ctx.arc(x + p.w - 42, FLOOR_Y - 18, 8, 0, Math.PI * 2);
          ctx.fill();
          this.drawPixelBox(ctx, x, p.y + (isVan ? 0 : 22), p.w, p.h - (isVan ? 0 : 22), isVan ? '#f8fafc' : '#ef4444', isVan ? '#ffffff' : '#fca5a5', isVan ? '#cbd5e1' : '#b91c1c', 10);
          if (!isVan) {
            this.drawPixelBox(ctx, x + 42, p.y, p.w - 84, 32, '#dc2626', '#f87171', null, 8);
          }
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(x + 52, p.y + 8, p.w - 104, 20);
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 52, p.y + 8, p.w - 104, 20);
        } else if (p.type === 'awning') {
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#e11d48', '#fb7185', '#9f1239', 5);
          ctx.fillStyle = '#ffffff';
          for (let sx = x + 14; sx < x + p.w - 18; sx += 32) {
            ctx.fillRect(sx, p.y + 2, 14, p.h - 4);
          }
        } else if (p.type === 'fountain_base' || p.type === 'fountain_tier') {
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#94a3b8', '#e2e8f0', '#64748b', 6);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x + 8, p.y + 4, p.w - 16, 8);
        } else if (p.type === 'suitcase') {
          const colors = ['#7c3aed', '#0d9488', '#db2777', '#d97706'];
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, colors[Math.floor(p.x) % colors.length], 'rgba(255,255,255,0.28)', 'rgba(0,0,0,0.25)', 8);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 12, p.y + 5, p.w - 24, p.h - 10);
        } else if (p.type === 'luggage_cart') {
          ctx.fillStyle = '#eab308';
          ctx.fillRect(x + 14, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, p.y + 38, p.w, 22, '#facc15', '#fef08a', '#ca8a04', 5);
          this.drawPixelBox(ctx, x + 22, p.y, 90, 40, '#2563eb', '#60a5fa', '#1e40af', 6);
          this.drawPixelBox(ctx, x + 125, p.y + 6, 95, 34, '#dc2626', '#f87171', '#991b1b', 6);
        } else if (p.type === 'station_sign') {
          this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#0f172a', '#38bdf8', null, 4);
        }  else if (['train_ave_pilot', 'train_ave_vagon', 'train_iryo_pilot', 'train_iryo_vagon', 'train_talgo'].includes(p.type)) {
          const tImg = SpriteLoader.get(p.type);
          if (tImg) {
            const visualH = p.h + 24;
            const bottomY = FLOOR_Y + 14;
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            if (p.flipX) {
              ctx.translate(x + p.w / 2, bottomY);
              ctx.scale(-1, 1);
              ctx.drawImage(tImg, -p.w / 2, -visualH, p.w, visualH);
            } else {
              ctx.drawImage(tImg, x, bottomY - visualH, p.w, visualH);
            }
            ctx.restore();
          } else {
            const isIryo = p.type.includes('iryo');
            this.drawPixelBox(ctx, x, p.y, p.w, p.h, isIryo ? '#dc2626' : '#f8fafc', isIryo ? '#f87171' : '#7e22ce', '#cbd5e1', 8);
          }
          } else if (p.type === 'railway_barrier') {
          const bImg = SpriteLoader.get('railway_barrier');
          if (bImg) {
            this.drawPngBottomCentered(ctx, bImg, x + p.w / 2, p.y + p.h + 4, p.h + 16, false);
          } else {
            this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#f59e0b', '#fef08a', '#b45309', 4);
          }
        } else if (p.type === 'railway_overhead') {
          // Tirantes verticales desde la parte superior para que parezca colgado de la catenaria aérea
          ctx.save();
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(x + 14, 0, 5, p.y + 8);
          ctx.fillRect(x + p.w - 19, 0, 5, p.y + 8);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x + 15, 0, 2, p.y + 8);
          ctx.fillRect(x + p.w - 18, 0, 2, p.y + 8);

          const oImg = SpriteLoader.get('railway_overhead');
          if (oImg) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(oImg, x, p.y, p.w, p.h);
          } else {
            this.drawPixelBox(ctx, x, p.y, p.w, p.h, '#334155', '#94a3b8', '#0f172a', 4);
          }
          ctx.restore();
        }

        if (p.label) {
        const lblY = p.type === 'railway_overhead' ? (p.y - 26) : (p.y + p.h - 26);
        this.drawPixelBox(ctx, x + p.w / 2 - 76, lblY, 152, 21, '#2c170d', null, null, 5);
        ctx.fillStyle = '#ffd23f';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, x + p.w / 2, lblY + 15);
      }
        ctx.restore();
      });
    },

    drawGoal(ctx, goal, camX, time) {
      const x = Math.round(goal.x - camX);
      if (x + goal.w < -40 || x > VIEW_W + 40) return;
      const bounce = Math.round(Math.sin(time * 4) * 3);

      if (goal.type === 'santa_justa_escape') {
        const platY = goal.floorY || 428;
        const inDialogue = Game.state === 'DIALOGUE';
        const isComplete = Game.state === 'COMPLETE';
        const step = inDialogue ? Game.dialogueIdx : (isComplete ? 4 : -1);

        if (step !== goal.lastStep) {
          goal.lastStep = step;
          goal.stepStartTime = time;
        }
        const stepElapsed = goal.stepStartTime ? Math.max(0, time - goal.stepStartTime) : 0;

        // El dueño cruza el andén de Santa Justa y sale por las puertas hacia Sevilla en el bocadillo 3/4
        if (step <= 1) {
          const walkBob = step === 1 ? Math.abs(Math.sin(time * 10)) * 2.5 : 0;
          const ownerX = x + 150 + (step === 1 ? Math.min(45, stepElapsed * 35) : 0);
          this.drawOwner(ctx, ownerX, platY, 1, walkBob);
        } else if (step === 2 && stepElapsed < 1.1) {
          const walkP = stepElapsed / 1.1;
          const ownerX = x + 195 + walkP * 145;
          const walkBob = Math.abs(Math.sin(time * 16)) * 3.5;
          this.drawOwner(ctx, ownerX, platY, 1, walkBob);
        }

        // Cartel superior de destino
        this.drawPixelBox(ctx, x - 20, goal.y - 46 + bounce, 196, 24, '#d97706', '#fde047', '#92400e', 6);
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏛️ SEVILLA-SANTA JUSTA', x + 78, goal.y - 30 + bounce);
        return;
      }

      if (goal.type === 'atocha_departure') {
        const inDialogue = Game.state === 'DIALOGUE';
        const isComplete = Game.state === 'COMPLETE';
        const step = inDialogue ? Game.dialogueIdx : (isComplete ? 4 : -1);

        if (step !== goal.lastStep) {
          // Guardamos la posición exacta donde estaba el tren antes de cambiar de bocadillo (evita saltos/reinicios)
          if (goal.lastStep === 2 && goal.stepStartTime) {
            goal.step2EndOffset = (time - goal.stepStartTime) * 45;
          }
          goal.lastStep = step;
          goal.stepStartTime = time;
        }
        const stepElapsed = goal.stepStartTime ? Math.max(0, time - goal.stepStartTime) : 0;

        let trainOffset = 0;
        if (step === 2) {
          trainOffset = stepElapsed * 45;
        } else if (step === 3) {
          const baseOffset = goal.step2EndOffset || 0;
          trainOffset = baseOffset + Math.pow(stepElapsed, 1.8) * 320;
        } else if (step >= 4) {
          trainOffset = 1400;
        }

        // Tren AVE más grande (144px) y desplazado a la derecha para no tapar a Milo y Toby
        const trainX = x + 135 + trainOffset;
        const trainBottomY = FLOOR_Y + 52;

        const pilotImg = SpriteLoader.get('train_ave_pilot');
        const vagonImg = SpriteLoader.get('train_ave_vagon');
        if (pilotImg) {
          this.drawPngBottomCentered(ctx, pilotImg, trainX + 275, trainBottomY, 144, true);
          if (vagonImg) {
            this.drawPngBottomCentered(ctx, vagonImg, trainX + 70, trainBottomY, 144, false);
          }
        } else {
          this.drawPixelBox(ctx, trainX, trainBottomY - 126, 350, 126, '#f8fafc', '#7e22ce', '#cbd5e1', 10);
        }

        // Dueño caminando hacia la puerta del tren (más a la derecha) en el bocadillo 1/4
        if (step === -1) {
          this.drawOwner(ctx, x + 95, FLOOR_Y, 1, 0);
        } else if (step === 0 && stepElapsed < 0.9) {
          const walkP = stepElapsed / 0.9;
          const ownerX = x + 95 + walkP * 85;
          const walkBob = Math.abs(Math.sin(time * 15)) * 3;
          this.drawOwner(ctx, ownerX, FLOOR_Y, 1, walkBob);
        }

        // Cartel superior de destino
        this.drawPixelBox(ctx, x - 24, goal.y - 54 + bounce, 184, 24, '#7e22ce', '#c084fc', '#581c87', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚄 FASE 6: RUMBO A SEVILLA', x + 68, goal.y - 38 + bounce);
        return;
      }

      if (goal.type === 'train_reunion') {
        this.drawPixelBox(ctx, x + 24, goal.y - 20, 170, goal.h + 20, '#1d4ed8', '#60a5fa', '#1e3a8a', 12);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x + 26, goal.y + 72, 166, 16);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(x + 42, goal.y + 8, 52, 46);
        ctx.fillRect(x + 112, goal.y + 8, 52, 46);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 42, goal.y + 8, 52, 46);
        ctx.strokeRect(x + 112, goal.y + 8, 52, 46);

        this.drawOwner(ctx, x + 16, FLOOR_Y, -1, 0);

        this.drawPixelBox(ctx, x - 6, goal.y - 46 + bounce, 134, 24, '#ffd23f', '#fff3b0', '#d97706', 6);
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 ¡REENCUENTRO!', x + 61, goal.y - 30 + bounce);
        return;
      }

      if (goal.type === 'park_arch') {
        ctx.fillStyle = '#15803d';
        ctx.fillRect(x, goal.y + 20, 16, goal.h - 20);
        ctx.fillRect(x + goal.w - 16, goal.y + 20, 16, goal.h - 20);
        ctx.beginPath();
        ctx.arc(x + goal.w / 2, goal.y + 26, goal.w / 2, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        this.drawPixelBox(ctx, x - 4, goal.y - 36 + bounce, goal.w + 8, 24, '#22c55e', '#86efac', '#15803d', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏞️ EL PARQUE', x + goal.w / 2, goal.y - 20 + bounce);
        return;
      }

      if (goal.type === 'station_entrance') {
        this.drawPixelBox(ctx, x, goal.y, goal.w, goal.h, '#334155', '#64748b', '#0f172a', 8);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x + 12, goal.y + 18, goal.w - 24, goal.h - 18);
        this.drawPixelBox(ctx, x - 6, goal.y - 36 + bounce, goal.w + 12, 24, '#0284c7', '#7dd3fc', '#0369a1', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚂 ESTACIÓN', x + goal.w / 2, goal.y - 20 + bounce);
        return;
      }

      if (goal.type === 'street_gate') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x - 10, goal.y - 10, 16, goal.h + 10);
        ctx.fillRect(x + goal.w - 6, goal.y - 10, 16, goal.h + 10);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(x + 6, goal.y, goal.w - 12, goal.h);
        ctx.fillStyle = '#b45309';
        for (let bx = x + 12; bx < x + goal.w - 12; bx += 18) {
          ctx.fillRect(bx, goal.y + 18, 8, goal.h - 18);
        }
        this.drawPixelBox(ctx, x + 2, goal.y - 36 + bounce, goal.w - 4, 24, '#0284c7', '#7dd3fc', '#0369a1', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏙️ LA CALLE', x + goal.w / 2, goal.y - 20 + bounce);
        return;
      }

      this.drawPixelBox(ctx, x - 8, goal.y - 8, goal.w + 16, goal.h + 8, '#5c3a21', '#8b5a2b', '#3b1f0e', 6);
      const gGrad = ctx.createLinearGradient(x, goal.y, x, goal.y + goal.h);
      gGrad.addColorStop(0, '#7dd3fc');
      gGrad.addColorStop(0.65, '#bbf7d0');
      gGrad.addColorStop(1, '#22c55e');
      ctx.fillStyle = gGrad;
      ctx.fillRect(x, goal.y, goal.w, goal.h);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, goal.y, goal.w, goal.h);
      this.drawPixelBox(ctx, x + 5, goal.y - 36 + bounce, goal.w - 10, 24, '#16a34a', '#4ade80', '#14532d', 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌿 JARDÍN', x + goal.w / 2, goal.y - 20 + bounce);
    },

    drawPuppy(ctx, charId, x, y, w, h, facing, crouching, walkPhase, onGround, hurtFlash = false) {
      const isCat = charId === 'cat';
      const prefix = isCat ? 'milo' : 'toby';
      const isMoving = walkPhase > 0.05 && Math.abs(Game.player ? Game.player.vx : 0) > 10;

      let key = `${prefix}_idle`;
      let targetH = isCat ? 46 : 58;
      let scaleY = 1;
      let bobY = 0;

      if (crouching) {
        targetH = isCat ? 30 : 37;
        const crouchKey = isMoving && (Math.floor(walkPhase * 8) % 2 === 1)
          ? `${prefix}_crouch_walk`
          : `${prefix}_crouch`;
        if (SpriteLoader.get(crouchKey)) {
          key = crouchKey;
        } else if (SpriteLoader.get(`${prefix}_crouch`)) {
          key = `${prefix}_crouch`;
        } else {
          targetH = isCat ? 46 : 58;
          scaleY = 0.62;
        }
        if (isMoving) {
          bobY = Math.abs(Math.sin(walkPhase * 12)) * 2;
        }
      } else if (!onGround) {
        if (SpriteLoader.get(`${prefix}_jump`)) {
          key = `${prefix}_jump`;
          targetH = isCat ? 50 : 62;
        }
      } else if (isMoving) {
        const walkKey = (Math.floor(walkPhase * 8) % 2 === 0) ? `${prefix}_walk1` : `${prefix}_walk2`;
        if (SpriteLoader.get(walkKey)) {
          key = walkKey;
        }
        bobY = Math.abs(Math.sin(walkPhase * 12)) * 3.5;
      }

      const img = SpriteLoader.get(key) || SpriteLoader.get(`${prefix}_idle`);
      if (img) {
        ctx.save();
        if (hurtFlash) ctx.globalAlpha = 0.45;
        this.drawPngBottomCentered(ctx, img, x + w / 2, y + h + 3 - bobY, targetH, facing < 0, scaleY);
        ctx.restore();
        return;
      }

      ctx.save();
      if (hurtFlash) ctx.globalAlpha = 0.45;
      this.drawPixelBox(ctx, x, y, w, h, isCat ? '#f97316' : '#18181b', null, null, 8);
      ctx.restore();
    },

    drawCollectible(ctx, item, camX, time) {
      if (item.collected) return;
      const x = Math.round(item.x - camX);
      if (x < -30 || x > VIEW_W + 30) return;
      const y = Math.round(item.y + Math.sin(time * 4 + item.bobOffset) * 4);

      const img = SpriteLoader.get(item.kind);
      if (img) {
        const isSpecial = item.kind === 'yarn' || item.kind === 'steak';
        const targetSize = isSpecial ? 34 : 30;
        this.drawPngBottomCentered(ctx, img, x, y + Math.round(targetSize / 2), targetSize, false);
        return;
      }

      ctx.save();
      ctx.fillStyle = item.kind === 'yarn' ? '#ec4899' : (item.kind === 'steak' ? '#ef4444' : '#ffd23f');
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawEnemy(ctx, en, camX, time) {
      if (!en.alive) return;
      const x = Math.round(en.x - camX);
      if (x + en.w < -40 || x > VIEW_W + 40) return;

      const cx = x + en.w / 2;
      const bottom = Math.round(en.y + en.h);
      const speed = (en.type === 'bee' || en.type === 'pigeon') ? 12 : 7;
      const frame = Math.floor(time * speed) % 2;

      const pngKey = `${en.type}_${frame + 1}`;
      const img = SpriteLoader.get(pngKey) || SpriteLoader.get(`${en.type}_1`);
      if (img) {
        const heights = {
          beetle: 28,
          spider: 30,
          snail: 30,
          bee: 32,
          mouse: 28,
          pigeon: 38,
          squirrel: 38
        };
        const targetH = heights[en.type] || 30;
        this.drawPngBottomCentered(ctx, img, cx, bottom + 2, targetH, en.vx < 0);
      }
    }
  };

  /* =====================================================================
     6. MOTOR DEL JUEGO Y MÁQUINA DE ESTADOS
  ===================================================================== */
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
    rotateCanvas: document.getElementById('rotateCanvas')
  };

  const Game = {
    state: 'LOADING',
    activeSlot: 0,
    slotData: null,
    selectedLevelNum: 1,
    charId: 'cat',
    levelDef: null,
    level: null,
    player: null,
    camX: 0,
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

    init() {
      SpriteLoader.init();
      FullscreenManager.init();
      Input.init();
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
        const pctx = c.getContext('2d');
        pctx.clearRect(0, 0, c.width, c.height);
        Renderer.drawPuppy(pctx, charId, 28, 22, 40, 46, 1, false, 0, true, false);
      };
      drawPrev('previewCat', 'cat');
      drawPrev('previewDog', 'dog');
    },

    bindUI() {
      document.getElementById('pickCat').addEventListener('click', () => this.launchLevelWithLoading(this.selectedLevelNum, 'cat'));
      document.getElementById('pickDog').addEventListener('click', () => this.launchLevelWithLoading(this.selectedLevelNum, 'dog'));
      document.getElementById('btnBackToSlots').addEventListener('click', () => this.openMenu());
      document.getElementById('btnOpenLevelsModal').addEventListener('click', () => this.openLevelsModal());
      document.getElementById('btnCloseLevelsModal').addEventListener('click', () => this.closeLevelsModal());
      UI.levelsModalOverlay.addEventListener('click', (e) => {
        if (e.target === UI.levelsModalOverlay) this.closeLevelsModal();
      });

      document.getElementById('btnPauseMenu').addEventListener('click', () => this.openMenu());
      document.getElementById('btnQuickRestart').addEventListener('click', () => {
        if (this.level) this.startLevel(this.level.id, this.charId);
      });
      document.getElementById('btnMute').addEventListener('click', (e) => {
        SoundFX.muted = !SoundFX.muted;
        e.target.textContent = SoundFX.muted ? '🔇' : '🔊';
      });
      UI.dialogueBox.addEventListener('click', () => this.advanceDialogue());
      UI.btnNextLevel.addEventListener('click', () => {
        const nextId = this.level.id + 1;
        if (LEVELS[nextId]) {
          this.selectedLevelNum = nextId;
          this.showLoadingScreen(`Cargando ${LEVELS[nextId].shortName}...`, 850, () => this.openCharSelect());
        }
      });
      document.getElementById('btnReplaySame').addEventListener('click', () => this.startLevel(this.level.id, this.charId));
      document.getElementById('btnCompleteMenu').addEventListener('click', () => this.openMenu());
      document.getElementById('btnRetry').addEventListener('click', () => this.startLevel(this.level.id, this.charId));
      document.getElementById('btnGameOverMenu').addEventListener('click', () => this.openMenu());
    },

    openLevelsModal() {
      const unlocked = (this.slotData && this.slotData.unlockedLevel) || 1;
      UI.levelsModalGrid.innerHTML = '';

      AVAILABLE_LEVEL_IDS.forEach((lvlId) => {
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

      // Tarjeta automática para la siguiente fase aún no publicada
      const nextUpcomingId = MAX_AVAILABLE_LEVEL + 1;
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
    },

    openMenu() {
      Input.clearAll();
      this.state = 'MENU';
      this.hideAllOverlays();
      UI.menuOverlay.classList.remove('hidden');
      this.renderSaveSlots();
    },

    renderSaveSlots() {
      const slots = SaveManager.loadAll();
      UI.slotsContainer.innerHTML = '';

      for (let idx = 0; idx < VISIBLE_SLOTS; idx++) {
        const slot = slots[idx];
        const card = document.createElement('div');
        card.className = 'slot-card';

        const unlockedLvl = slot ? slot.unlockedLevel : 1;
        const playableLvl = Math.min(MAX_AVAILABLE_LEVEL, unlockedLvl);
        const statusText = unlockedLvl > MAX_AVAILABLE_LEVEL
          ? `<strong>🏆 ¡Campaña Completada!</strong> (${MAX_AVAILABLE_LEVEL}/${MAX_AVAILABLE_LEVEL} fases)`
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
            this.activeSlot = idx;
            this.slotData = SaveManager.resetSlot(idx);
            this.selectedLevelNum = 1;
            this.startIntroCinematic();
          };
          actions.appendChild(btnStart);
        }

        UI.slotsContainer.appendChild(card);
      }
    },

    startIntroCinematic() {
      Input.clearAll();
      this.state = 'INTRO_ANIM';
      this.introTimer = 0;
      this.hideAllOverlays();
      SoundFX.beep(440, 0.08, 'triangle', 0.08, 320);
    },

    openCharSelect() {
      Input.clearAll();
      this.state = 'CHAR_SELECT';
      this.hideAllOverlays();

      const freshSlot = SaveManager.getSlot(this.activeSlot) || this.slotData;
      if (freshSlot) this.slotData = freshSlot;

      const unlocked = (this.slotData && this.slotData.unlockedLevel) || 1;
      this.selectLevelTab(this.selectedLevelNum > unlocked ? 1 : this.selectedLevelNum);
      this.renderCharacterPreviews();

      UI.charOverlay.classList.remove('hidden');
    },

    launchLevelWithLoading(levelNum, charId) {
      const def = LEVELS[levelNum] || LEVELS[1];
      this.showLoadingScreen(`Cargando ${def.shortName}...`, 850, () => {
        this.startLevel(levelNum, charId);
      });
    },

    startLevel(levelNum, charId) {
      SoundFX.init();
      Input.clearAll();
      this.charId = charId;
      this.levelDef = LEVELS[levelNum] || LEVELS[1];
      this.level = this.levelDef.build(charId, makeItemForChar, FLOOR_Y);
      this.score = (this.slotData && this.slotData.score) ? this.slotData.score : 0;
      this.itemsCollected = 0;
      this.bugsSquashed = 0;
      this.particles = [];
      this.popups = [];
      this.camX = 0;
      SoundFX.bgmStep = 0;
      SoundFX.bgmTimer = 0;
      SoundFX.lastRailStep = -1;
      SoundFX.lastPoleStep = -1;
      SoundFX.lastHornZone = -1;

      this.player = {
        x: 70,
        y: FLOOR_Y - 44,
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

      this.state = 'PLAYING';
      this.hideAllOverlays();
      UI.hud.classList.remove('hidden');
      UI.touchControls.classList.remove('hidden');
      this.updateHUD();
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

    updatePlaying(dt) {
      const p = this.player;
      const cfg = CHARACTERS[this.charId];

      if (p.invulnTimer > 0) p.invulnTimer -= dt;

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
      if (p.x + p.w > this.level.width) { p.x = this.level.width - p.w; p.vx = 0; }

      for (const plat of this.level.platforms) {
        if (!plat.solid) continue;

        let effPlat = plat;
        if (plat.type === 'train_ave_pilot' || plat.type === 'train_iryo_pilot') {
          const noseTrim = 62;
          effPlat = plat.flipX
            ? { x: plat.x + noseTrim, y: plat.y, w: plat.w - noseTrim, h: plat.h }
            : { x: plat.x, y: plat.y, w: plat.w - noseTrim, h: plat.h };
        } else if (plat.type === 'railway_overhead') {
          // Caja física invisible desde el techo (y = 0) hasta la base de la viga para que los cables bloqueen el paso arriba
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
          // Recortamos 62px en el extremo inclinado de las cabinas (pilot) para no pisar el aire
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
              p.vy = 0;
              p.onGround = true;
            } else if (p.vy < 0) {
              p.y = effPlat.y + effPlat.h;
              p.vy = 0;
            }
          }
        }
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
        if (en.type === 'bee' || en.type === 'pigeon') {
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

      // Guardar última posición segura sobre un techo de tren
      if (this.level.hasTrackPit && p.onGround && p.y < FLOOR_Y - 20) {
        this.lastSafePos = { x: p.x, y: p.y };
      }

      // Caída a las vías entre trenes en Nivel 6
      if (this.level.hasTrackPit && p.y + p.h >= FLOOR_Y + 24) {
        p.hearts--;
        p.invulnTimer = 1.5;
        SoundFX.hurt();
        this.spawnParticles(p.x + p.w / 2, FLOOR_Y, '#ef4444', 12);
        this.updateHUD();
        if (p.hearts <= 0) {
          this.triggerGameOver();
          return;
        }
        const safe = this.lastSafePos || { x: 120, y: 290 };
        p.x = safe.x;
        p.y = safe.y - 10;
        p.vx = 0;
        p.vy = 0;
        return;
      }

      if (this.rectsOverlap(p, this.level.goal)) {
        this.triggerDialogue();
        return;
      }

      const targetCam = Math.max(0, Math.min(this.level.width - VIEW_W, p.x - VIEW_W * 0.36));
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 8);
    },

    triggerDialogue() {
      Input.clearAll();
      this.state = 'DIALOGUE';
      UI.touchControls.classList.add('hidden');
      this.player.crouching = false;
      this.player.h = 44;
      const endFloorY = (this.level.goal && this.level.goal.floorY) || FLOOR_Y;
      this.player.y = endFloorY - 44;
      this.player.x = this.level.goal.x - 42;
      this.player.facing = 1;
      this.player.vx = 0;
      this.player.vy = 0;

      this.camX = this.level.goal.type === 'santa_justa_escape'
      ? (this.level.width - VIEW_W)
      : Math.max(0, Math.min(this.level.width - VIEW_W, this.level.goal.x - VIEW_W * 0.45));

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
      SoundFX.win();

      const nextId = this.level.id + 1;
      this.slotData = SaveManager.saveSlot(this.activeSlot, {
        unlockedLevel: nextId,
        score: this.score,
        lastChar: this.charId
      });

      UI.completeTitle.textContent = LEVEL_IS_FINAL(this.level.id)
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

    drawScene() {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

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

      Renderer.drawBackground(ctx, this.level.theme, this.camX, this.time);
      Renderer.drawPlatforms(ctx, this.level.platforms, this.camX);
      Renderer.drawGoal(ctx, this.level.goal, this.camX, this.time);

      const siblingId = this.charId === 'cat' ? 'dog' : 'cat';
      const isStationDeparture = this.level.goal.type === 'atocha_departure' || this.level.goal.type === 'santa_justa_escape';
      const siblingFacing = isStationDeparture ? 1 : -1;
      const siblingFloorY = this.level.goal.floorY || FLOOR_Y;
      const siblingX = isStationDeparture
        ? this.level.goal.x - 12 - this.camX
        : this.level.goal.x + 28 - this.camX;
      Renderer.drawPuppy(
        ctx,
        siblingId,
        siblingX,
        siblingFloorY - 44,
        40,
        44,
        siblingFacing,
        false,
        0,
        true,
        false
      );

      this.level.collectibles.forEach(item => Renderer.drawCollectible(ctx, item, this.camX, this.time));
      this.level.enemies.forEach(en => Renderer.drawEnemy(ctx, en, this.camX, this.time));

      if (this.player) {
        const p = this.player;
        const blink = p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0;
        Renderer.drawPuppy(
          ctx,
          this.charId,
          p.x - this.camX,
          p.y,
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
        ctx.fillRect(Math.round(pt.x - this.camX), Math.round(pt.y), s, s);
      });
      ctx.globalAlpha = 1;

      this.popups.forEach((pop) => {
        ctx.globalAlpha = Math.min(1, pop.life * 1.6);
        ctx.font = 'bold 15px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        const px = Math.round(pop.x - this.camX);
        const py = Math.round(pop.y);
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

      if (this.state === 'INTRO_ANIM') {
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

  function LEVEL_IS_FINAL(id) {
    return id >= MAX_AVAILABLE_LEVEL;
  }

  Game.init();
})();