(() => {
  'use strict';

  /* =====================================================================
     AUDIO PROCEDURAL (WEB AUDIO API + VILLANCICOS NAVIDEÑOS 16-BIT)
  ===================================================================== */
  window.SoundFX = {
    ctx: null,
    muted: false,
    bgmStep: 0,
    bgmTimer: 0,
    lastRailStep: -1,
    lastPoleStep: -1,
    lastHornZone: -1,

    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },

    resetLevelCounters() {
      this.bgmStep = 0;
      this.bgmTimer = 0;
      this.lastRailStep = -1;
      this.lastPoleStep = -1;
      this.lastHornZone = -1;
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

    bossHit() {
      this.beep(320, 0.1, 'square', 0.14, 640);
      setTimeout(() => this.beep(784, 0.18, 'triangle', 0.14, 1046), 80);
    },

    win() {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => this.beep(f, 0.18, 'triangle', 0.12), i * 110);
      });
    },

    christmasFanfare() {
      // "We Wish You a Merry Christmas" chiptune
      const notes = [
        { f: 392, d: 0.22 }, { f: 523, d: 0.22 }, { f: 523, d: 0.12 }, { f: 587, d: 0.12 },
        { f: 523, d: 0.12 }, { f: 494, d: 0.12 }, { f: 440, d: 0.22 }, { f: 440, d: 0.22 },
        { f: 440, d: 0.22 }, { f: 587, d: 0.22 }, { f: 587, d: 0.12 }, { f: 659, d: 0.12 },
        { f: 587, d: 0.12 }, { f: 523, d: 0.12 }, { f: 494, d: 0.22 }, { f: 392, d: 0.25 },
        { f: 392, d: 0.22 }, { f: 659, d: 0.22 }, { f: 659, d: 0.12 }, { f: 698, d: 0.12 },
        { f: 659, d: 0.12 }, { f: 587, d: 0.12 }, { f: 523, d: 0.24 }, { f: 440, d: 0.24 },
        { f: 392, d: 0.16 }, { f: 392, d: 0.16 }, { f: 440, d: 0.24 }, { f: 587, d: 0.24 },
        { f: 494, d: 0.24 }, { f: 523, d: 0.55 }
      ];
      let t = 0;
      notes.forEach((n) => {
        setTimeout(() => this.beep(n.f, n.d * 0.9, 'triangle', 0.11), t * 1000);
        t += n.d;
      });
    },

    trainHorn() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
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
      const vol = 0.095 * speedFactor;
      this.trainNoiseBurst(0.032, 320, 'bandpass', vol, 140);
      setTimeout(() => this.trainNoiseBurst(0.032, 380, 'bandpass', vol * 0.85, 160), 82);
    },

    catenaryWhoosh(speedFactor) {
      if (this.muted || speedFactor <= 0.15) return;
      this.trainNoiseBurst(0.14, 950, 'bandpass', 0.045 * speedFactor, 320);
    },

    updateAudio(dt, state, theme, camX, levelWidth) {
      if (this.muted) return;
      if (state !== 'PLAYING' && state !== 'XMAS_FINALE') return;
      this.init();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const isTrain = theme === 'trains_sevilla';
      const isXmas = theme === 'christmas_climb';

      const stepInterval = isXmas ? 0.21 : (isTrain ? 0.18 : 0.23);
      this.bgmTimer += dt;
      if (this.bgmTimer >= stepInterval) {
        this.bgmTimer -= stepInterval;

        const normalNotes = [523, 0, 659, 587, 523, 0, 392, 440, 523, 659, 784, 0, 659, 587, 523, 0];
        const trainNotes  = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1046, 880, 784, 659, 587];
        // Villancico navideño en bucle: Jingle Bells + Deck the Halls
        const xmasNotes = [
          659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 0,
          698, 698, 698, 698, 698, 659, 659, 659, 659, 587, 587, 659, 587, 0, 784, 0,
          784, 698, 659, 587, 523, 587, 659, 523, 587, 659, 698, 587, 659, 587, 523, 494, 523, 0
        ];

        const seq = isXmas ? xmasNotes : (isTrain ? trainNotes : normalNotes);
        const freq = seq[this.bgmStep % seq.length];
        if (freq > 0) {
          this.beep(freq, stepInterval * 0.82, isXmas ? 'triangle' : 'sine', isXmas ? 0.018 : 0.011);
        }
        this.bgmStep++;
      }

      if (isTrain) {
        const santaStart = (levelWidth || 7850) - 960;
        const santaScreenX = santaStart - camX;
        let speedFactor = 1;
        if (camX < 35 || santaScreenX <= 0) {
          speedFactor = 0;
        } else if (santaScreenX < 960) {
          speedFactor = Math.max(0, santaScreenX / 960);
        }

        const autoScroll = (window.Renderer && window.Renderer._trainAutoScroll) || 0;
        const trackScroll = camX + autoScroll;

        if (speedFactor > 0.08) {
          const railStep = Math.floor(trackScroll / 210);
          if (railStep !== this.lastRailStep) {
            this.lastRailStep = railStep;
            this.trainChug(speedFactor);
          }

          const poleStep = Math.floor((trackScroll * 1.35) / 520);
          if (poleStep !== this.lastPoleStep) {
            this.lastPoleStep = poleStep;
            this.catenaryWhoosh(speedFactor);
          }
        }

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
})();
