(() => {
  'use strict';

  const VIEW_W = 960;
  const VIEW_H = 540;
  const FLOOR_Y = 468;
  const STORAGE_KEY = 'aventuras_cachorros_saves_v1';

  window.GAME_LEVELS = window.GAME_LEVELS || {};
  const LEVELS = window.GAME_LEVELS;
  const AVAILABLE_LEVEL_IDS = Object.keys(LEVELS).map(Number).sort((a, b) => a - b);
  const MAX_AVAILABLE_LEVEL = AVAILABLE_LEVEL_IDS.length ? Math.max(...AVAILABLE_LEVEL_IDS) : 1;

  const LOADING_TIPS = [
    'Consejo: Milo salta mucho más alto para alcanzar estanterías, toldos y ramas.',
    'Consejo: Toby corre más rápido para esquivar enemigos y cruzar zonas largas.',
    'Consejo: Salta encima de insectos, ratones, palomas y ardillas para derrotarlos.',
    'Consejo: Mantén pulsado ▼ Agach. a la derecha mientras corres con ▶ a la izquierda.'
  ];

  const INTRO_STORY_LINES = [
    { speaker: 'Toby', char: 'dog', text: '¡Guau, Milo! Nuestro dueño acaba de salir por la puerta con mucha prisa y se ha dejado su gorra favorita.' },
    { speaker: 'Milo', char: 'cat', text: '¡Miau! Además, la puerta del jardín ha quedado entreabierta y han entrado un montón de bichos.' },
    { speaker: 'Toby', char: 'dog', text: '¡Tenemos que cruzar el salón, el jardín, la calle y el parque hasta la estación de tren!' },
    { speaker: 'Milo', char: 'cat', text: '¡Equipo de hermanos listo! Elige quién va primero en cada fase y sigamos su rastro.' }
  ];

  const CHARACTERS = {
    cat: {
      id: 'cat',
      name: 'Milo',
      species: 'Gato',
      emoji: '🐱',
      speed: 255,
      accel: 2200,
      airAccel: 1750,
      jumpVel: -640,
      gravity: 1420,
      crouchSpeed: 140,
      badgeColor: '#fb923c'
    },
    dog: {
      id: 'dog',
      name: 'Toby',
      species: 'Perro',
      emoji: '🐶',
      speed: 325,
      accel: 2400,
      airAccel: 1450,
      jumpVel: -555,
      gravity: 1520,
      crouchSpeed: 165,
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
      kind = special ? 'gold_bone' : 'bone';
      points = special ? 150 : 100;
    }
    return { x, y, r: 15, kind, points, collected: false, bobOffset: Math.random() * Math.PI * 2 };
  }

  /* =====================================================================
     1. GUARDADO LOCAL RETROCOMPATIBLE (3 RANURAS)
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
     2. AUDIO PROCEDURAL (WEB AUDIO API)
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
    }
  };

  /* =====================================================================
     3. CONTROLES DUALES (TECLADO PC + MULTITOUCH CON ARRASTRE DE DEDO)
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
     4. RENDERIZADO PROCEDURAL EN CANVAS (5 TEMÁTICAS + ENEMIGOS + PERSONAJES)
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

    drawOwner(ctx, ox, oy, facing = 1, walkBob = 0) {
      ctx.save();
      ctx.translate(ox, oy - walkBob);
      ctx.scale(facing, 1);

      // Piernas y zapatos
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-10, -34, 8, 30);
      ctx.fillRect(2, -34, 8, 30);
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-11, -5, 11, 5);
      ctx.fillRect(2, -5, 11, 5);

      // Camiseta verde con borde
      ctx.fillStyle = '#059669';
      this.drawRoundedRect(ctx, -13, -72, 26, 40, 6);
      ctx.fill();
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Cuello y cabeza con tono cálido más oscuro para contrastar con la pared
      ctx.fillStyle = '#d28b54';
      ctx.fillRect(-4, -76, 8, 6);

      ctx.beginPath();
      ctx.arc(0, -87, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Cabello castaño oscuro
      ctx.fillStyle = '#3b1f0e';
      ctx.beginPath();
      ctx.arc(0, -90, 14, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(10, -86);
      ctx.lineTo(-10, -86);
      ctx.closePath();
      ctx.fill();
      // Patilla
      ctx.fillRect(-13, -90, 5, 9);

      // Ceja
      ctx.strokeStyle = '#3b1f0e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(2, -92);
      ctx.lineTo(8, -92);
      ctx.stroke();

      // Ojo con brillo
      ctx.fillStyle = '#1c1512';
      ctx.beginPath();
      ctx.arc(5, -88, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(5.6, -88.7, 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Nariz
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(10, -87);
      ctx.lineTo(13, -84);
      ctx.lineTo(10, -83);
      ctx.stroke();

      // Boca sonriente
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(6, -81, 4, 0.15, Math.PI * 0.78);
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
        this.drawStationBackground(ctx, camX, time);
      } else {
        this.drawLivingRoomBackground(ctx, camX);
      }
    },

    drawLivingRoomBackground(ctx, camX) {
      const wallGrad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      wallGrad.addColorStop(0, '#f5e6d3');
      wallGrad.addColorStop(1, '#e7cfb4');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

      const stripeW = 48;
      const offset = -(camX * 0.4) % (stripeW * 2);
      ctx.fillStyle = 'rgba(217, 160, 102, 0.14)';
      for (let x = offset - stripeW * 2; x < VIEW_W + stripeW * 2; x += stripeW * 2) {
        ctx.fillRect(x, 0, stripeW, FLOOR_Y);
      }

      const windowPositions = [260, 1020, 1820, 2600];
      windowPositions.forEach((wx) => {
        const sx = wx - camX * 0.35;
        if (sx < -220 || sx > VIEW_W + 40) return;
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(sx, 75, 170, 155);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(sx, 185, 170, 45);
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(sx + 35, 185, 28, 0, Math.PI * 2);
        ctx.arc(sx + 90, 178, 34, 0, Math.PI * 2);
        ctx.arc(sx + 145, 188, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 8;
        ctx.strokeRect(sx, 75, 170, 155);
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
        const sx = f.x - camX * 0.55;
        if (sx < -120 || sx > VIEW_W + 20) return;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(sx - 6, f.y - 6, f.w + 12, f.h + 12);
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(sx, f.y, f.w, f.h);
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(sx + f.w * 0.5, f.y + f.h * 0.5, 18, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#9a6b43';
      ctx.fillRect(0, FLOOR_Y - 22, VIEW_W, 22);
      ctx.fillStyle = '#7c5230';
      ctx.fillRect(0, FLOOR_Y - 24, VIEW_W, 4);

      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
      const plankW = 90;
      const pOff = -camX % plankW;
      ctx.strokeStyle = 'rgba(60, 32, 12, 0.35)';
      ctx.lineWidth = 2;
      for (let x = pOff; x < VIEW_W + plankW; x += plankW) {
        ctx.beginPath();
        ctx.moveTo(x, FLOOR_Y);
        ctx.lineTo(x, VIEW_H);
        ctx.stroke();
      }

      const rugX = 40 - camX;
      if (rugX + 390 > 0 && rugX < VIEW_W) {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(rugX, FLOOR_Y - 5, 370, 12);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(rugX + 12, FLOOR_Y - 3, 346, 5);
      }
      const rug2X = 2680 - camX;
      if (rug2X + 420 > 0 && rug2X < VIEW_W) {
        ctx.fillStyle = '#0f766e';
        ctx.fillRect(rug2X, FLOOR_Y - 5, 400, 12);
        ctx.fillStyle = '#5eead4';
        ctx.fillRect(rug2X + 10, FLOOR_Y - 3, 380, 5);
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
      ctx.arc(820, 82, 38, 0, Math.PI * 2);
      ctx.fill();

      const clouds = [140, 460, 820, 1210, 1620, 2100];
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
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
        const sx = tx - camX * 0.45;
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
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, FLOOR_Y - 68, VIEW_W, 8);
      ctx.fillRect(0, FLOOR_Y - 36, VIEW_W, 8);
      for (let x = fOff - fenceStep; x < VIEW_W + fenceStep; x += fenceStep) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, FLOOR_Y - 82, 22, 82);
        ctx.beginPath();
        ctx.moveTo(x, FLOOR_Y - 82);
        ctx.lineTo(x + 11, FLOOR_Y - 94);
        ctx.lineTo(x + 22, FLOOR_Y - 82);
        ctx.closePath();
        ctx.fill();
      }

      [1825, 3890].forEach((treeWorldX) => {
        const bigTreeX = treeWorldX - camX;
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

      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, 18);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, 6);

      const pondX = 2250 - camX;
      if (pondX + 550 > 0 && pondX < VIEW_W) {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(pondX, FLOOR_Y - 3, 540, 14);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(pondX + 16, FLOOR_Y - 1, 508, 4);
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
        const sx = b.x - camX * 0.45;
        if (sx + b.w < -40 || sx > VIEW_W + 40) return;
        ctx.fillStyle = b.c;
        ctx.fillRect(sx, FLOOR_Y - b.h, b.w, b.h);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 3;
        ctx.strokeRect(sx, FLOOR_Y - b.h, b.w, b.h);
        ctx.fillStyle = '#fef9c3';
        for (let wy = FLOOR_Y - b.h + 24; wy < FLOOR_Y - 50; wy += 44) {
          for (let wx = sx + 22; wx < sx + b.w - 30; wx += 44) {
            ctx.fillRect(wx, wy, 22, 26);
          }
        }
      });

      const lampStep = 360;
      const lOff = -(camX * 0.85) % lampStep;
      for (let x = lOff; x < VIEW_W + lampStep; x += lampStep) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(x, FLOOR_Y - 175, 8, 175);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(x + 4, FLOOR_Y - 180, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, FLOOR_Y - 12, VIEW_W, 12);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);

      const dashStep = 110;
      const dOff = -camX % dashStep;
      ctx.fillStyle = '#f8fafc';
      for (let x = dOff; x < VIEW_W + dashStep; x += dashStep) {
        ctx.fillRect(x, FLOOR_Y + 28, 55, 8);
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
        const sx = tx - camX * 0.5;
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
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(x + 160, 195, 110, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(x + 160, 195, 110, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.fillRect(x + 42, 195, 16, FLOOR_Y - 195);
        ctx.fillRect(x + 262, 195, 16, FLOOR_Y - 195);
      }

      [480, 1480, 2480].forEach((cx) => {
        const sx = cx - camX * 0.55;
        if (sx < -60 || sx > VIEW_W + 60) return;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(sx - 3, 0, 6, 75);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(sx, 95, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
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
    },

    drawPlatforms(ctx, platforms, camX) {
      platforms.forEach((p) => {
        if (['floor', 'grass_floor', 'street_floor', 'station_floor'].includes(p.type)) return;
        const x = p.x - camX;
        if (x + p.w < -60 || x > VIEW_W + 60) return;

        ctx.save();
        if (p.type === 'sofa_seat') {
          ctx.fillStyle = '#2563eb';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 10);
          ctx.fill();
          ctx.fillStyle = '#3b82f6';
          this.drawRoundedRect(ctx, x + 6, p.y + 4, p.w / 2 - 10, 26, 8);
          ctx.fill();
          this.drawRoundedRect(ctx, x + p.w / 2 + 4, p.y + 4, p.w / 2 - 10, 26, 8);
          ctx.fill();
        } else if (p.type === 'sofa_arm') {
          ctx.fillStyle = '#1d4ed8';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 12);
          ctx.fill();
        } else if (p.type === 'sofa_back') {
          ctx.fillStyle = '#1e40af';
          this.drawRoundedRect(ctx, x, p.y, p.w, 85, 14);
          ctx.fill();
        } else if (p.type === 'coffee_table' || p.type === 'bench') {
          ctx.fillStyle = '#6b3e1e';
          ctx.fillRect(x + 10, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 22, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = p.type === 'bench' ? '#92400e' : '#a16207';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 6);
          ctx.fill();
        } else if (p.type === 'tv_cabinet') {
          ctx.fillStyle = '#5c3a21';
          ctx.fillRect(x + 8, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 20, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = '#78350f';
          this.drawRoundedRect(ctx, x, p.y + 115, p.w, 80, 6);
          ctx.fill();
          ctx.fillStyle = '#1f2937';
          this.drawRoundedRect(ctx, x + 22, p.y, p.w - 44, 105, 8);
          ctx.fill();
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x + 30, p.y + 8, p.w - 60, 82);
        } else if (p.type === 'shelf') {
          ctx.fillStyle = '#7c2d12';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 4);
          ctx.fill();
          const bookColors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = bookColors[(i + Math.floor(p.x)) % bookColors.length];
            ctx.fillRect(x + 14 + i * 14, p.y - 24, 11, 24);
          }
        } else if (p.type === 'side_table') {
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x + 12, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 22, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = '#b45309';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 5);
          ctx.fill();
        } else if (p.type === 'lamp_shade') {
          ctx.fillStyle = '#ca8a04';
          ctx.fillRect(x + p.w / 2 - 5, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(x + 12, p.y);
          ctx.lineTo(x + p.w - 12, p.y);
          ctx.lineTo(x + p.w, p.y + 42);
          ctx.lineTo(x, p.y + 42);
          ctx.closePath();
          ctx.fill();
        } else if (p.type === 'pot') {
          ctx.fillStyle = '#c2410c';
          ctx.beginPath();
          ctx.moveTo(x + 6, p.y + 14);
          ctx.lineTo(x + p.w - 6, p.y + 14);
          ctx.lineTo(x + p.w - 14, p.y + p.h);
          ctx.lineTo(x + 14, p.y + p.h);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ea580c';
          this.drawRoundedRect(ctx, x, p.y, p.w, 16, 5);
          ctx.fill();
        } else if (p.type === 'hedge_tunnel') {
          ctx.fillStyle = '#5c3a21';
          ctx.fillRect(x + 12, p.y + p.h, 14, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 26, p.y + p.h, 14, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = '#15803d';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 16);
          ctx.fill();
          ctx.fillStyle = '#22c55e';
          for (let i = 18; i < p.w - 18; i += 28) {
            ctx.beginPath();
            ctx.arc(x + i, p.y + 14, 15, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (p.type === 'wood_crate' || p.type === 'play_step' || p.type === 'slide_top') {
          ctx.fillStyle = p.type === 'wood_crate' ? '#b45309' : '#f97316';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 6);
          ctx.fill();
          ctx.strokeStyle = p.type === 'wood_crate' ? '#78350f' : '#c2410c';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 4, p.y + 4, p.w - 8, p.h - 8);
        } else if (p.type === 'doghouse') {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(x + 14, p.y + 38, p.w - 28, p.h - 38);
          ctx.fillStyle = '#291d18';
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
        } else if (p.type === 'tree_branch') {
          ctx.fillStyle = '#78350f';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 8);
          ctx.fill();
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.arc(x + 22, p.y + 4, 14, 0, Math.PI * 2);
          ctx.arc(x + p.w - 22, p.y + 4, 14, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'garden_bench' || p.type === 'wood_pergola' || p.type === 'street_bench' || p.type === 'station_bench') {
          ctx.fillStyle = '#334155';
          ctx.fillRect(x + 12, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, p.y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = p.type === 'station_bench' ? '#0284c7' : '#92400e';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 6);
          ctx.fill();
        } else if (p.type === 'hydrant') {
          ctx.fillStyle = '#dc2626';
          this.drawRoundedRect(ctx, x + 6, p.y + 8, p.w - 12, p.h - 8, 6);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x + p.w / 2, p.y + 10, 15, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.fillRect(x, p.y + 18, p.w, 8);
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
          ctx.fillStyle = isVan ? '#f8fafc' : '#ef4444';
          this.drawRoundedRect(ctx, x, p.y + (isVan ? 0 : 22), p.w, p.h - (isVan ? 0 : 22), 12);
          ctx.fill();
          if (!isVan) {
            ctx.fillStyle = '#dc2626';
            this.drawRoundedRect(ctx, x + 42, p.y, p.w - 84, 32, 10);
            ctx.fill();
          }
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(x + 52, p.y + 8, p.w - 104, 20);
        } else if (p.type === 'awning') {
          ctx.fillStyle = '#e11d48';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 6);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          for (let sx = x + 14; sx < x + p.w - 18; sx += 32) {
            ctx.fillRect(sx, p.y, 14, p.h);
          }
        } else if (p.type === 'fountain_base' || p.type === 'fountain_tier') {
          ctx.fillStyle = '#94a3b8';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 8);
          ctx.fill();
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x + 8, p.y + 4, p.w - 16, 8);
        } else if (p.type === 'suitcase') {
          const colors = ['#7c3aed', '#0d9488', '#db2777', '#d97706'];
          ctx.fillStyle = colors[Math.floor(p.x) % colors.length];
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 10);
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 12, p.y + 4, p.w - 24, p.h - 8);
        } else if (p.type === 'luggage_cart') {
          ctx.fillStyle = '#eab308';
          ctx.fillRect(x + 14, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, p.y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = '#facc15';
          this.drawRoundedRect(ctx, x, p.y + 38, p.w, 22, 6);
          ctx.fill();
          ctx.fillStyle = '#2563eb';
          this.drawRoundedRect(ctx, x + 22, p.y, 90, 40, 8);
          ctx.fill();
          ctx.fillStyle = '#dc2626';
          this.drawRoundedRect(ctx, x + 125, p.y + 6, 95, 34, 8);
          ctx.fill();
        } else if (p.type === 'station_sign') {
          ctx.fillStyle = '#0f172a';
          this.drawRoundedRect(ctx, x, p.y, p.w, p.h, 5);
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 2, p.y + 2, p.w - 4, p.h - 4);
        }

        if (p.label) {
          ctx.fillStyle = 'rgba(28, 20, 16, 0.85)';
          this.drawRoundedRect(ctx, x + p.w / 2 - 72, p.y + p.h - 26, 144, 20, 6);
          ctx.fill();
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.label, x + p.w / 2, p.y + p.h - 12);
        }
        ctx.restore();
      });
    },

    drawGoal(ctx, goal, camX, time) {
      const x = goal.x - camX;
      if (x + goal.w < -40 || x > VIEW_W + 40) return;
      const bounce = Math.sin(time * 4) * 3;

      if (goal.type === 'train_reunion') {
        ctx.fillStyle = '#1d4ed8';
        this.drawRoundedRect(ctx, x + 24, goal.y - 20, 170, goal.h + 20, 14);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x + 24, goal.y + 72, 170, 16);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(x + 42, goal.y + 8, 52, 46);
        ctx.fillRect(x + 112, goal.y + 8, 52, 46);

        // Dueño mirando hacia Milo y Toby con rostro detallado
        this.drawOwner(ctx, x + 16, FLOOR_Y, -1, 0);

        ctx.fillStyle = '#f59e0b';
        this.drawRoundedRect(ctx, x - 6, goal.y - 46 + bounce, 130, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#1c1512';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 ¡REENCUENTRO!', x + 59, goal.y - 30 + bounce);
        return;
      }

      if (goal.type === 'park_arch') {
        ctx.fillStyle = '#15803d';
        ctx.fillRect(x, goal.y + 20, 16, goal.h - 20);
        ctx.fillRect(x + goal.w - 16, goal.y + 20, 16, goal.h - 20);
        ctx.beginPath();
        ctx.arc(x + goal.w / 2, goal.y + 26, goal.w / 2, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        this.drawRoundedRect(ctx, x - 4, goal.y - 36 + bounce, goal.w + 8, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏞️ EL PARQUE', x + goal.w / 2, goal.y - 20 + bounce);
        return;
      }

      if (goal.type === 'station_entrance') {
        ctx.fillStyle = '#334155';
        this.drawRoundedRect(ctx, x, goal.y, goal.w, goal.h, 10);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x + 12, goal.y + 18, goal.w - 24, goal.h - 18);
        ctx.fillStyle = '#0284c7';
        this.drawRoundedRect(ctx, x - 6, goal.y - 36 + bounce, goal.w + 12, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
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
        ctx.fillStyle = '#0284c7';
        this.drawRoundedRect(ctx, x + 2, goal.y - 36 + bounce, goal.w - 4, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏙️ LA CALLE', x + goal.w / 2, goal.y - 20 + bounce);
        return;
      }

      ctx.fillStyle = '#5c3a21';
      this.drawRoundedRect(ctx, x - 8, goal.y - 8, goal.w + 16, goal.h + 8, 8);
      ctx.fill();
      const gGrad = ctx.createLinearGradient(x, goal.y, x, goal.y + goal.h);
      gGrad.addColorStop(0, '#7dd3fc');
      gGrad.addColorStop(0.65, '#bbf7d0');
      gGrad.addColorStop(1, '#22c55e');
      ctx.fillStyle = gGrad;
      ctx.fillRect(x, goal.y, goal.w, goal.h);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, goal.y, goal.w, goal.h);
      ctx.fillStyle = '#15803d';
      this.drawRoundedRect(ctx, x + 5, goal.y - 36 + bounce, goal.w - 10, 24, 8);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌿 JARDÍN', x + goal.w / 2, goal.y - 20 + bounce);
    },

    drawPuppy(ctx, charId, x, y, w, h, facing, crouching, walkPhase, onGround, hurtFlash = false) {
      ctx.save();
      if (hurtFlash) ctx.globalAlpha = 0.45;
      const cx = x + w / 2;
      const bottom = y + h;
      ctx.translate(cx, bottom);
      ctx.scale(facing, 1);

      const isCat = charId === 'cat';
      const bodyW = crouching ? 38 : 32;
      const bodyH = crouching ? 16 : 22;
      const bodyY = crouching ? -bodyH - 2 : -bodyH - 8;
      const step = onGround ? Math.sin(walkPhase * 12) * 4 : 3;

      const tailWag = Math.sin(walkPhase * 10 + 1) * 0.35;
      ctx.save();
      ctx.translate(-bodyW / 2 + 2, bodyY + 6);
      ctx.rotate(isCat ? -0.7 + tailWag : -0.4 + tailWag * 1.6);
      ctx.strokeStyle = isCat ? '#ea580c' : '#18181b';
      ctx.lineWidth = isCat ? 5 : 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      if (isCat) {
        ctx.quadraticCurveTo(-12, -10, -6, -22);
      } else {
        ctx.lineTo(-11, -9);
      }
      ctx.stroke();
      ctx.restore();

      const legH = crouching ? 5 : 10;

      if (isCat) {
        ctx.fillStyle = '#fed7aa';
        ctx.fillRect(-12 + step, -legH, 7, legH);
        ctx.fillRect(4 - step, -legH, 7, legH);

        ctx.fillStyle = '#f97316';
        this.drawRoundedRect(ctx, -bodyW / 2, bodyY, bodyW, bodyH, 9);
        ctx.fill();

        ctx.fillStyle = '#ffedd5';
        ctx.beginPath();
        ctx.ellipse(2, bodyY + bodyH - 5, bodyW * 0.32, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-12 + step, -legH, 7, legH * 0.45);
        ctx.fillRect(4 - step, -legH, 7, legH * 0.45);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-12 + step, -legH * 0.55, 7, legH * 0.55);
        ctx.fillRect(4 - step, -legH * 0.55, 7, legH * 0.55);

        ctx.fillStyle = '#18181b';
        this.drawRoundedRect(ctx, -bodyW / 2, bodyY, bodyW, bodyH, 9);
        ctx.fill();

        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.ellipse(-7, bodyY + bodyH - 7, 6, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(9, bodyY + bodyH - 7, 7, 7, 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(5, bodyY + 1, 9, 4);
      }

      const headX = crouching ? 10 : 7;
      const headY = crouching ? bodyY - 4 : bodyY - 12;
      const headR = crouching ? 11 : 13;

      ctx.fillStyle = isCat ? '#fb923c' : '#18181b';
      ctx.beginPath();
      ctx.arc(headX, headY, headR, 0, Math.PI * 2);
      ctx.fill();

      if (isCat) {
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(headX - 10, headY - 6);
        ctx.lineTo(headX - 12, headY - 21);
        ctx.lineTo(headX - 1, headY - 11);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(headX + 1, headY - 11);
        ctx.lineTo(headX + 10, headY - 21);
        ctx.lineTo(headX + 11, headY - 6);
        ctx.fill();

        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.moveTo(headX - 8, headY - 9);
        ctx.lineTo(headX - 10, headY - 17);
        ctx.lineTo(headX - 3, headY - 11);
        ctx.fill();

        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(headX + 8, headY + 2); ctx.lineTo(headX + 17, headY);
        ctx.moveTo(headX + 8, headY + 4); ctx.lineTo(headX + 17, headY + 5);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(headX + 5, headY - 6, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(headX + 3, headY + 3, 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(headX + 8, headY + 3, 6.2, 4.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.ellipse(headX - 6, headY + 4, 6, 12.5, 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3f3f46';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.fillStyle = isCat ? '#1c1512' : '#09090b';
      ctx.beginPath();
      ctx.arc(headX + 5, headY - 2, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(headX + 6, headY - 3, 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isCat ? '#fb7185' : '#09090b';
      ctx.beginPath();
      ctx.arc(headX + 11.5, headY + 1, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawCollectible(ctx, item, camX, time) {
      if (item.collected) return;
      const x = item.x - camX;
      if (x < -30 || x > VIEW_W + 30) return;
      const y = item.y + Math.sin(time * 4 + item.bobOffset) * 4;

      ctx.save();
      ctx.translate(x, y);

      if (item.kind === 'fish') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(2, 0, 11, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-15, -6);
        ctx.lineTo(-15, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(8, -1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'yarn') {
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-2, -1, 7, 0.2, 2.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(3, 2, 6, 3.2, 5.8);
        ctx.stroke();
        ctx.strokeStyle = '#ec4899';
        ctx.beginPath();
        ctx.moveTo(8, 7);
        ctx.quadraticCurveTo(15, 10, 13, 15);
        ctx.stroke();
      } else {
        const isGold = item.kind === 'gold_bone';
        ctx.fillStyle = isGold ? '#facc15' : '#fefce8';
        ctx.strokeStyle = isGold ? '#a16207' : '#a8a29e';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-9, -3.5, 18, 7);
        const knobs = [[-10, -4], [-10, 4], [10, -4], [10, 4]];
        knobs.forEach(([kx, ky]) => {
          ctx.beginPath();
          ctx.arc(kx, ky, 4.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.fillRect(-9, -3, 18, 6);
      }

      ctx.restore();
    },

    drawEnemy(ctx, en, camX, time) {
      if (!en.alive) return;
      const x = en.x - camX;
      if (x + en.w < -40 || x > VIEW_W + 40) return;

      ctx.save();
      const cx = x + en.w / 2;
      const bottom = en.y + en.h;
      ctx.translate(cx, bottom);
      if (en.vx < 0) ctx.scale(-1, 1);

      const wiggle = Math.sin(time * 16 + en.x) * 2.5;

      if (en.type === 'beetle') {
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = 2;
        for (let i = -10; i <= 10; i += 10) {
          ctx.beginPath();
          ctx.moveTo(i, -6);
          ctx.lineTo(i + wiggle, 0);
          ctx.stroke();
        }
        ctx.fillStyle = '#4338ca';
        ctx.beginPath();
        ctx.arc(0, -6, 15, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(10, -10, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.type === 'spider') {
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 2.2;
        for (let i = -1; i <= 1; i += 2) {
          for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            ctx.moveTo(i * 4, -10);
            ctx.lineTo(i * (11 + j * 3), -15 + wiggle * (j % 2 === 0 ? 1 : -1));
            ctx.lineTo(i * (14 + j * 3), 0);
            ctx.stroke();
          }
        }
        ctx.fillStyle = '#27272a';
        ctx.beginPath();
        ctx.ellipse(0, -11, 12, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(5, -12, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.type === 'snail') {
        ctx.fillStyle = '#fde047';
        this.drawRoundedRect(ctx, -16, -8, 32, 8, 4);
        ctx.fill();
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(-2, -13, 11, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.type === 'bee') {
        const wingY = -18 + Math.sin(time * 42) * 4;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.ellipse(-2, wingY, 7, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.ellipse(0, -11, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(-6, -19, 4, 16);
        ctx.fillRect(2, -19, 4, 16);
      } else if (en.type === 'mouse') {
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-14, -7);
        ctx.quadraticCurveTo(-24, -14 + wiggle, -26, -6);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(0, -8, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(7, -14, 5, 0, Math.PI * 2);
        ctx.arc(16, -7, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(11, -9, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (en.type === 'pigeon') {
        const flap = Math.sin(time * 30) * 6;
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(0, -10, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(-2, -14 + flap, 9, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(13, -11);
        ctx.lineTo(19, -9);
        ctx.lineTo(13, -7);
        ctx.fill();
      } else if (en.type === 'squirrel') {
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(-11, -14, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.ellipse(1, -9, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(10, -14, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(12, -15, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  /* =====================================================================
     5. MOTOR DEL JUEGO Y MÁQUINA DE ESTADOS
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
    levelSelectorBar: document.getElementById('levelSelectorBar'),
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
      Input.init();
      this.renderCharacterPreviews();
      this.bindUI();
      this.checkOrientation();
      window.addEventListener('resize', () => this.checkOrientation());
      window.addEventListener('orientationchange', () => {
        setTimeout(() => this.checkOrientation(), 120);
      });
      this.showLoadingScreen('🐾 Aventuras de Cachorros', 1100, () => this.openMenu());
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

      // Suelo sutil bajo los cachorros
      rctx.fillStyle = 'rgba(217, 160, 102, 0.2)';
      rctx.beginPath();
      rctx.ellipse(140, 118, 110, 10, 0, 0, Math.PI * 2);
      rctx.fill();

      // Milo a la izquierda mirando al móvil
      Renderer.drawPuppy(rctx, 'cat', 26, 70, 44, 48, 1, false, this.time * 1.4, true, false);
      // Toby a la derecha mirando al móvil
      Renderer.drawPuppy(rctx, 'dog', 210, 70, 44, 48, -1, false, this.time * 1.6, true, false);

      // Teléfono animado en el centro girando de vertical a horizontal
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

      // Flecha curva indicando el giro
      rctx.strokeStyle = '#fbbf24';
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.arc(0, 0, 38, -Math.PI * 0.75, -Math.PI * 0.1);
      rctx.stroke();
      rctx.fillStyle = '#fbbf24';
      rctx.beginPath();
      rctx.moveTo(39, -12);
      rctx.lineTo(31, -20);
      rctx.lineTo(43, -22);
      rctx.closePath();
      rctx.fill();

      // Cuerpo del móvil rotando
      rctx.rotate(angle);
      rctx.fillStyle = '#334155';
      Renderer.drawRoundedRect(rctx, -18, -30, 36, 60, 7);
      rctx.fill();
      rctx.strokeStyle = '#fde68a';
      rctx.lineWidth = 2.5;
      rctx.stroke();
      rctx.fillStyle = '#38bdf8';
      rctx.fillRect(-13, -22, 26, 42);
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
        Renderer.drawPuppy(pctx, charId, 28, 20, 40, 44, 1, false, 0.3, true, false);
      };
      drawPrev('previewCat', 'cat');
      drawPrev('previewDog', 'dog');
    },

    bindUI() {
      document.getElementById('pickCat').addEventListener('click', () => this.launchLevelWithLoading(this.selectedLevelNum, 'cat'));
      document.getElementById('pickDog').addEventListener('click', () => this.launchLevelWithLoading(this.selectedLevelNum, 'dog'));
      document.getElementById('btnBackToSlots').addEventListener('click', () => this.openMenu());
      document.getElementById('btnPauseMenu').addEventListener('click', () => this.openMenu());
      document.getElementById('btnQuickRestart').addEventListener('click', () => {
        if (this.level) this.startLevel(this.level.id, this.charId);
      });
      document.getElementById('btnMute').addEventListener('click', (e) => {
        SoundFX.muted = !SoundFX.muted;
        e.target.textContent = SoundFX.muted ? '🔇' : '🔊';
      });
      const btnFs = document.getElementById('btnFullscreen');
        if (btnFs) {
          const doc = document.documentElement;
          const fsSupported = !!(doc.requestFullscreen || doc.webkitRequestFullscreen);
          if (!fsSupported) {
            btnFs.style.display = 'none'; // Se oculta en iPhone automáticamente
          } else {
            btnFs.addEventListener('click', () => {
              if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                (doc.requestFullscreen || doc.webkitRequestFullscreen).call(doc);
              } else {
                (document.exitFullscreen || document.webkitExitFullscreen).call(document);
              }
            });
          }
        }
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

    renderLevelSelector(unlocked) {
      UI.levelSelectorBar.innerHTML = '';
      AVAILABLE_LEVEL_IDS.forEach((lvlId) => {
        const def = LEVELS[lvlId];
        const btn = document.createElement('button');
        btn.className = 'lvl-pill';
        const locked = lvlId > unlocked;
        btn.disabled = locked;
        btn.dataset.lvl = String(lvlId);
        btn.textContent = locked ? `🔒 ${def.shortName}` : `${def.icon || '🐾'} ${def.shortName}`;
        btn.onclick = () => {
          if (!locked) this.selectLevelTab(lvlId);
        };
        UI.levelSelectorBar.appendChild(btn);
      });
    },

    selectLevelTab(lvlNum) {
      this.selectedLevelNum = lvlNum;
      UI.levelSelectorBar.querySelectorAll('.lvl-pill').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.lvl) === lvlNum);
      });
      const def = LEVELS[lvlNum] || LEVELS[1];
      UI.charSlotLabel.textContent = `Partida ${this.activeSlot + 1} · ${def.name}`;
    },

    hideAllOverlays() {
      UI.loadingOverlay.classList.add('hidden');
      UI.menuOverlay.classList.add('hidden');
      UI.charOverlay.classList.add('hidden');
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

      slots.forEach((slot, idx) => {
        const card = document.createElement('div');
        card.className = 'slot-card';

        const unlockedLvl = slot ? slot.unlockedLevel : 1;
        const playableLvl = Math.min(MAX_AVAILABLE_LEVEL, unlockedLvl);
        const statusText = unlockedLvl > MAX_AVAILABLE_LEVEL
          ? `<strong>🏆 ¡Campaña Completada!</strong> (5/5 fases)`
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
      });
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
      this.renderLevelSelector(unlocked);
      this.selectLevelTab(this.selectedLevelNum > unlocked ? 1 : this.selectedLevelNum);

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

    spawnPopup(x, y, text, color = '#fde047') {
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
        if (this.rectsOverlap(p, plat)) {
          if (p.vx > 0) p.x = plat.x - p.w;
          else if (p.vx < 0) p.x = plat.x + plat.w;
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
          if (this.rectsOverlap(p, plat)) {
            if (p.vy >= 0) {
              p.y = plat.y - p.h;
              p.vy = 0;
              p.onGround = true;
            } else if (p.vy < 0) {
              p.y = plat.y + plat.h;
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
          this.spawnParticles(item.x, item.y, '#fde047', 9);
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
      this.player.y = FLOOR_Y - 44;
      this.player.x = this.level.goal.x - 42;
      this.player.facing = 1;
      this.player.vx = 0;
      this.player.vy = 0;

      this.camX = Math.max(0, Math.min(this.level.width - VIEW_W, this.level.goal.x - VIEW_W * 0.45));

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
        UI.completeNextHint.innerHTML = '🎊 <strong>¡Enhorabuena!</strong> Milo y Toby han recuperado la gorra y vuelto a casa con su dueño. Puedes repetir cualquier fase para batir tu récord de puntos.';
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

        // Puerta de salida a la derecha de la escena
        const doorX = 740;
        ctx.fillStyle = '#5c3a21';
        Renderer.drawRoundedRect(ctx, doorX - 8, FLOOR_Y - 148, 96, 148, 8);
        ctx.fill();
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(doorX, FLOOR_Y - 140, 80, 140);

        const t = this.state === 'INTRO_ANIM' ? this.introTimer : 3.0;

        // Dueño caminando rápido hacia la puerta y saliendo (0s a 2.2s)
        if (t < 2.2) {
          const ownerX = 480 + t * 145;
          const walkBob = Math.abs(Math.sin(t * 14)) * 3;
          Renderer.drawOwner(ctx, ownerX, FLOOR_Y, 1, walkBob);
        }

        // Gorra favorita cayendo al suelo y quedándose en la alfombra
        const capX = 645;
        let capY = FLOOR_Y - 8;
        if (t < 0.7) {
          capY = FLOOR_Y - 94;
        } else if (t < 1.25) {
          const fallP = (t - 0.7) / 0.55;
          capY = (FLOOR_Y - 94) + fallP * fallP * 86;
        }
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.arc(capX, capY, 11, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(capX, capY - 3, 17, 4);

        // Milo y Toby mirando la gorra y conversando
        Renderer.drawPuppy(ctx, 'cat', 360, FLOOR_Y - 44, 44, 48, 1, false, this.time * 1.1, true, false);
        Renderer.drawPuppy(ctx, 'dog', 455, FLOOR_Y - 44, 44, 48, 1, false, this.time * 1.4, true, false);

        // Partículas del impacto de la gorra
        this.particles.forEach((pt) => {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        return;
      }

      if (!this.level) {
        Renderer.drawBackground(ctx, 'park', (this.time * 24) % 1400, this.time);
        return;
      }

      Renderer.drawBackground(ctx, this.level.theme, this.camX, this.time);
      Renderer.drawPlatforms(ctx, this.level.platforms, this.camX);
      Renderer.drawGoal(ctx, this.level.goal, this.camX, this.time);

      const siblingId = this.charId === 'cat' ? 'dog' : 'cat';
      Renderer.drawPuppy(
        ctx,
        siblingId,
        this.level.goal.x + 28 - this.camX,
        FLOOR_Y - 44,
        40,
        44,
        -1,
        false,
        this.time * 0.8,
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
        ctx.beginPath();
        ctx.arc(pt.x - this.camX, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      this.popups.forEach((pop) => {
        ctx.globalAlpha = Math.min(1, pop.life * 1.6);
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1c1512';
        ctx.fillText(pop.text, pop.x - this.camX + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x - this.camX, pop.y);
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
        // Sonido sutil y chispas cuando cae la gorra al suelo (segundo 1.25)
        if (this.introTimer >= 1.25 && this.introTimer - dt < 1.25) {
          SoundFX.beep(260, 0.1, 'sine', 0.1, 180);
          this.spawnParticles(645, FLOOR_Y - 6, '#38bdf8', 7);
        }
        // Al terminar los 2.8s de animación, arranca el diálogo de Milo y Toby
        if (this.introTimer >= 2.8) {
          this.state = 'INTRO';
          this.dialogueLines = INTRO_STORY_LINES;
          this.dialogueIdx = 0;
          UI.dialogueBox.classList.remove('hidden');
          this.showCurrentDialogue();
        }
      } else if (this.state === 'PLAYING') {
        this.updatePlaying(dt);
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