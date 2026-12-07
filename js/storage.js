(() => {
  'use strict';

  const { STORAGE_KEY } = window.GameConfig;

  /* =====================================================================
     PANTALLA COMPLETA (ANDROID NATIVO + AVISO INTELIGENTE EN IPHONE)
  ===================================================================== */
  window.FullscreenManager = {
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
     GUARDADO LOCAL RETROCOMPATIBLE (3 RANURAS INTERNAS, 2 VISIBLES)
  ===================================================================== */
  window.SaveManager = {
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
        events: slot.events || {},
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
        events: { ...(prev ? prev.events : {}), ...incoming.events },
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
        events: {},
        updatedAt: new Date().toLocaleDateString('es-ES')
      };
      this.saveAll(slots);
      return slots[idx];
    }
  };
})();
