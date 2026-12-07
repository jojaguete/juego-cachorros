(() => {
  'use strict';

  /* =====================================================================
     CONTROLES DUALES (TECLADO PC + MULTITOUCH CON ARRASTRE DE DEDO)
  ===================================================================== */
  window.Input = {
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

    init(onAdvanceDialogue) {
      window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        if (window.Game && (window.Game.state === 'DIALOGUE' || window.Game.state === 'INTRO') &&
            (e.code === 'Space' || e.code === 'Enter')) {
          if (onAdvanceDialogue) onAdvanceDialogue();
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
        if (window.SoundFX) window.SoundFX.init();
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
})();
