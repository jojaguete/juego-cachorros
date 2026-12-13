(() => {
  'use strict';

  const { VIEW_W, VIEW_H, FLOOR_Y, OUTLINE } = window.GameConfig;

  /* =====================================================================
     CARGADOR DE SPRITES PNG (MILO, TOBY, DUEÑO, ENEMIGOS, PREMIOS, TRENES, NAVIDAD Y SEVILLA)
  ===================================================================== */
  window.SpriteLoader = {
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
      railway_bridge: 'images/sprites/railway_bridge.png',

      // Nivel 7: Sevilla Centro (12 sprites nuevos)
      seville_street_bg: 'images/sprites/seville_street_bg.png',
      seville_plaza_bg: 'images/sprites/seville_plaza_bg.png',
      giralda_tower: 'images/sprites/giralda_tower.png',
      torre_del_oro: 'images/sprites/torre_del_oro.png',
      seville_gate: 'images/sprites/seville_gate.png',
      tile_switch_blue: 'images/sprites/tile_switch_blue.png',
      tile_switch_yellow: 'images/sprites/tile_switch_yellow.png',
      tile_switch_orange: 'images/sprites/tile_switch_orange.png',
      tapas_awning: 'images/sprites/tapas_awning.png',
      orange_tree: 'images/sprites/orange_tree.png',
      work_trampoline: 'images/sprites/work_trampoline.png',
      seville_carriage: 'images/sprites/seville_carriage.png'
    },

    registerSprites(extraMap) {
      Object.assign(this.files, extraMap);
    },

    init() {
      const keys = Object.keys(this.files);
      this.totalCount = keys.length;
      keys.forEach((key) => {
        if (this.images[key]) return;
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

  /* =====================================================================
     RENDERIZADO 16-BIT + SPRITES PNG + PERCHERO + ESTACIONES + NAVIDAD + SEVILLA
  ===================================================================== */
  window.Renderer = {
    _trainAutoScroll: 0,
    _lastTrainCamX: undefined,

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
      const time = window.Game ? window.Game.time : 0;
      const frame = Math.floor(time * 7) % 2;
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

    drawGrinch(ctx, gx, gy, pose = 'idle', flipX = false, time = 0, hp = 0, maxHp = 0) {
      let key = 'grinch_idle';
      if (pose === 'throw') {
        key = 'grinch_throw';
      } else if (pose === 'ko') {
        key = (Math.floor(time * 5) % 2 === 0) ? 'grinch_ko_1' : 'grinch_ko_2';
      }

      const img = SpriteLoader.get(key) || SpriteLoader.get('grinch_idle');
      const targetH = pose === 'ko' ? 76 : 92;

      if (img) {
        this.drawPngBottomCentered(ctx, img, gx, gy + 3, targetH, flipX);
      } else {
        this.drawPixelBox(ctx, gx - 24, gy - 75, 48, 75, '#16a34a', '#4ade80', '#14532d', 10);
      }

      if (maxHp > 0 && hp > 0) {
        const hearts = '💚'.repeat(hp) + '🖤'.repeat(Math.max(0, maxHp - hp));
        ctx.font = 'bold 16px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hearts, Math.round(gx), Math.round(gy - targetH - 8));
      }
    },

    drawXmasProjectile(ctx, proj, camX, camY, time) {
      const x = Math.round(proj.x - camX);
      const y = Math.round(proj.y - camY);
      if (x < -50 || x > VIEW_W + 50 || y < -50 || y > VIEW_H + 50) return;

      const keyMap = {
        red: 'xmas_ornament_red',
        blue: 'xmas_ornament_blue',
        counter_gift: 'xmas_counter_gift'
      };
      const img = SpriteLoader.get(keyMap[proj.kind] || 'xmas_ornament_red');
      const size = proj.kind === 'counter_gift' ? 40 : 34;

      if (img) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(x, y);
        if (proj.kind !== 'counter_gift') {
          ctx.rotate((proj.vx > 0 ? 1 : -1) * time * 6);
        }
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
      } else {
        ctx.fillStyle = proj.kind === 'blue' ? '#38bdf8' : (proj.kind === 'counter_gift' ? '#facc15' : '#ef4444');
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      if (proj.kind === 'counter_gift' && !proj.returned) {
        ctx.font = 'bold 11px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd23f';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeText('¡SALTA ENCIMA!', x, y - 24);
        ctx.fillText('¡SALTA ENCIMA!', x, y - 24);
      }
    },

    drawBackground(ctx, theme, camX, time, levelObj = null, camY = 0) {
      if (theme === 'garden') {
        this.drawGardenBackground(ctx, camX, time);
      } else if (theme === 'street') {
        this.drawStreetBackground(ctx, camX, time);
      } else if (theme === 'park') {
        this.drawParkBackground(ctx, camX, time);
      } else if (theme === 'station') {
        this.drawAtochaBackground(ctx, camX, levelObj);
      } else if (theme === 'trains_sevilla') {
        this.drawTrainChaseBackground(ctx, camX, time, levelObj);
      } else if (theme === 'christmas_climb') {
        this.drawChristmasClimbBackground(ctx, camY, time, levelObj);
      } else if (theme === 'seville_center') {
        this.drawSevilleBackground(ctx, camX, time, levelObj, camY);
      } else {
        this.drawLivingRoomBackground(ctx, camX);
      }
    },

    drawSevilleBackground(ctx, camX, time, levelObj, camY = 0) {
      const bgW = 960;
      const bgH = 540;
      const zones = (levelObj && levelObj.bgZones) || [
        { fromX: 0, toX: 960, bg: 'station_santa_justa' },
        { fromX: 960, toX: 5400, bg: 'seville_street_bg' },
        { fromX: 5400, toX: 7900, bg: 'seville_plaza_bg' }
      ];

      const santaJustaEnd = zones[0].toX;
      const streetEnd = zones[1].toX;

      const santaImg = SpriteLoader.get('station_santa_justa');
      const streetImg = SpriteLoader.get('seville_street_bg');
      const plazaImg = SpriteLoader.get('seville_plaza_bg');

      const yOffset = Math.round(-camY);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Cielo base cálido sevillano
      const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      const santaScreenEnd = Math.round(santaJustaEnd - camX);
      const streetScreenEnd = Math.round(streetEnd - camX);

      // Tramo 1 (x: 0 -> 960): Salida de Sevilla-Santa Justa (fijo)
      if (santaImg && santaScreenEnd > 0) {
        const drawX = Math.round(-camX);
        ctx.drawImage(santaImg, drawX, yOffset, bgW, bgH);
      }

      // Tramo 2 (x: 960 -> 5400): Barrio histórico de Santa Cruz (fijo 1:1 con el suelo)
      if (streetImg && streetScreenEnd > Math.max(0, santaScreenEnd) && santaScreenEnd < VIEW_W) {
        const startClipX = Math.max(0, santaScreenEnd);
        const endClipX = Math.min(VIEW_W, streetScreenEnd);
        ctx.save();
        ctx.beginPath();
        ctx.rect(startClipX, 0, endClipX - startClipX, VIEW_H);
        ctx.clip();

        const firstWorldX = santaJustaEnd + Math.floor(Math.max(0, camX - santaJustaEnd) / bgW) * bgW;
        for (let wx = firstWorldX; wx < streetEnd; wx += bgW) {
          const drawX = Math.round(wx - camX);
          if (drawX > endClipX) break;
          ctx.drawImage(streetImg, drawX, yOffset, bgW, bgH);
        }
        ctx.restore();
      }

      // Tramo 3 (x: 5400 -> 7900): Plaza de España (fijo 1:1 con el suelo)
      if (plazaImg && streetScreenEnd < VIEW_W) {
        const startClipX = Math.max(0, streetScreenEnd);
        ctx.save();
        ctx.beginPath();
        ctx.rect(startClipX, 0, VIEW_W - startClipX, VIEW_H);
        ctx.clip();

        const firstWorldX = streetEnd + Math.floor(Math.max(0, camX - streetEnd) / bgW) * bgW;
        for (let wx = firstWorldX; wx < streetEnd + bgW * 6; wx += bgW) {
          const drawX = Math.round(wx - camX);
          if (drawX > VIEW_W) break;
          ctx.drawImage(plazaImg, drawX, yOffset, bgW, bgH);
        }
        ctx.restore();
      }

      // Pilastra ornamental de transición entre el barrio y la Plaza de España
      if (streetScreenEnd > -30 && streetScreenEnd < VIEW_W + 30) {
        this.drawPixelBox(ctx, streetScreenEnd - 10, FLOOR_Y - 195 + yOffset, 20, 195, '#d97706', '#fde047', '#78350f', 4);
      }

      // Suelo adoquinado continuo con corte bajo La Giralda
      const floorYScreen = FLOOR_Y + yOffset;
      if (floorYScreen < VIEW_H && levelObj && Array.isArray(levelObj.platforms)) {
        levelObj.platforms.forEach((pl) => {
          if (pl.type !== 'seville_floor') return;
          const sx = Math.round(pl.x - camX);
          if (sx + pl.w < 0 || sx > VIEW_W) return;

          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(sx, floorYScreen, pl.w, VIEW_H - floorYScreen + 40);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(sx, floorYScreen, pl.w, 12);
          ctx.fillStyle = OUTLINE;
          ctx.fillRect(sx, floorYScreen - 2, pl.w, 3);

          const cobbleStep = 64;
          const firstCobble = Math.floor(pl.x / cobbleStep) * cobbleStep;
          ctx.fillStyle = '#64748b';
          for (let wx = firstCobble; wx < pl.x + pl.w - 32; wx += cobbleStep) {
            const cx = Math.round(wx - camX);
            if (cx + 60 < 0 || cx > VIEW_W) continue;
            ctx.fillRect(cx, floorYScreen + 18, 28, 8);
            ctx.fillRect(cx + 32, floorYScreen + 34, 28, 8);
          }
        });
      }

      ctx.restore();
    },

    drawLevelMechanics(ctx, level, puzzleState, activeZipline, camX, camY, time) {
      if (!level) return;

      // 1. Monumentos de fondo cercano (La Giralda y Torre del Oro)
      if (Array.isArray(level.landmarks)) {
        level.landmarks.forEach((lm) => {
          const sx = Math.round(lm.x - camX);
          const sy = Math.round(lm.y - camY);
          if (sx + lm.w < -100 || sx > VIEW_W + 100) return;
          if (sy < -80 || sy - lm.h > VIEW_H + 80) return;

          const img = SpriteLoader.get(lm.sprite);
          if (img) {
            this.drawPngBottomCentered(ctx, img, sx + lm.w / 2, sy + 6, lm.h, false);
          } else {
            this.drawPixelBox(ctx, sx, sy - lm.h, lm.w, lm.h, '#d97706', '#fcd34d', '#78350f', 8);
          }
        });
      }

      // 2. Tirolinas de farolillos de feria (Acto 2: desde lo alto de La Giralda al río)
      if (Array.isArray(level.ziplines)) {
        level.ziplines.forEach((zl) => {
          const x1 = Math.round(zl.startX - camX);
          const y1 = Math.round(zl.startY - camY);
          const x2 = Math.round(zl.endX - camX);
          const y2 = Math.round(zl.endY - camY);
          if (x2 < -60 || x1 > VIEW_W + 60) return;

          ctx.save();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x1, y1 - 1);
          ctx.lineTo(x2, y2 - 1);
          ctx.stroke();

          const colors = zl.lanternColors || ['#ef4444', '#facc15', '#ffffff', '#22c55e'];
          const count = 18;
          for (let i = 1; i < count; i++) {
            const t = i / count;
            const lx = Math.round(x1 + (x2 - x1) * t);
            const ly = Math.round(y1 + (y2 - y1) * t);
            const sway = Math.sin(time * 4 + i) * 2;
            const col = colors[i % colors.length];

            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(lx + sway, ly + 11, 7, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          this.drawPixelBox(ctx, x1 - 12, y1 - 10, 24, 18, '#f59e0b', '#fef08a', '#92400e', 4);
          ctx.restore();
        });
      }

      // 3. Puzle de los Azulejos Sevillanos (Acto 1: Salida de Santa Justa)
      if (level.puzzle) {
        const pz = level.puzzle;

        pz.switches.forEach((sw) => {
          const sx = Math.round(sw.x - camX);
          const sy = Math.round(sw.y - camY);
          if (sx + sw.w < -40 || sx > VIEW_W + 40) return;

          const img = SpriteLoader.get(sw.sprite);
          const pressOffset = sw.active ? 5 : 0;

          if (img) {
            this.drawPngBottomCentered(ctx, img, sx + sw.w / 2, sy + sw.h + 2 + pressOffset, sw.h + 12, false, sw.active ? 0.78 : 1);
          } else {
            const cMap = { blue: '#2563eb', yellow: '#eab308', orange: '#f97316' };
            this.drawPixelBox(ctx, sx, sy + pressOffset, sw.w, sw.h - pressOffset, cMap[sw.color] || '#38bdf8', '#ffffff', null, 4);
          }

          if (sw.active) {
            ctx.save();
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(sx + sw.w / 2, sy + 6, 18 + Math.sin(time * 8) * 2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        });

        if (pz.clueBoard) {
          const bx = Math.round(pz.clueBoard.x - camX);
          const by = Math.round(pz.clueBoard.y - camY);
          if (bx > -180 && bx < VIEW_W + 60) {
            this.drawPixelBox(ctx, bx, by, 148, 56, '#fef3c7', '#ffffff', '#d97706', 6);
            ctx.fillStyle = OUTLINE;
            ctx.font = 'bold 11px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('ORDEN AZULEJOS (15s)', bx + 74, by + 16);

            const dots = [
              { color: '#2563eb', done: puzzleState && puzzleState.step >= 1 },
              { color: '#eab308', done: puzzleState && puzzleState.step >= 2 },
              { color: '#f97316', done: puzzleState && puzzleState.step >= 3 }
            ];
            dots.forEach((d, idx) => {
              const cx = bx + 32 + idx * 42;
              const cy = by + 36;
              ctx.fillStyle = d.color;
              ctx.fillRect(cx - 11, cy - 11, 22, 22);
              ctx.strokeStyle = d.done ? '#16a34a' : OUTLINE;
              ctx.lineWidth = d.done ? 3 : 2;
              ctx.strokeRect(cx - 11, cy - 11, 22, 22);
              if (d.done) {
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 13px Fredoka, sans-serif';
                ctx.fillText('✓', cx, cy + 5);
              }
            });
          }
        }

        if (puzzleState && puzzleState.active && !puzzleState.solved) {
          const secs = Math.max(0, puzzleState.timer).toFixed(1);
          const urgent = puzzleState.timer <= 5;
          this.drawPixelBox(ctx, VIEW_W / 2 - 145, 56, 290, 34, urgent ? '#991b1b' : '#1e3a8a', '#ffd23f', '#0f172a', 8);
          ctx.fillStyle = urgent ? '#fecaca' : '#ffd23f';
          ctx.font = 'bold 15px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`⏰ AZULEJOS: ${puzzleState.step}/3 · ${secs}s`, VIEW_W / 2, 78);
        }
      }
    },

    drawChristmasClimbBackground(ctx, camY, time, levelObj) {
      const totalH = (levelObj && levelObj.height) ? levelObj.height : 3400;
      const progress = Math.max(0, Math.min(1, 1 - (camY / Math.max(1, totalH - VIEW_H))));

      const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      sky.addColorStop(0, progress > 0.6 ? '#070b1e' : '#0f172a');
      sky.addColorStop(0.55, '#172e54');
      sky.addColorStop(1, '#1e3a5f');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.fillStyle = 'rgba(254, 249, 195, 0.9)';
      ctx.beginPath();
      ctx.arc(820, 78, 30, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 55; i++) {
        const sx = (i * 197) % VIEW_W;
        const sy = ((i * 113 - camY * 0.22) % VIEW_H + VIEW_H) % VIEW_H;
        const blink = 0.45 + 0.55 * Math.sin(time * 3 + i);
        ctx.fillStyle = `rgba(254, 249, 195, ${blink.toFixed(2)})`;
        ctx.fillRect(sx, sy, (i % 3 === 0) ? 3 : 2, (i % 3 === 0) ? 3 : 2);
      }

      ctx.fillStyle = 'rgba(42, 22, 11, 0.45)';
      ctx.fillRect(VIEW_W / 2 - 95, 0, 190, VIEW_H);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 42; i++) {
        const fx = (i * 83 + Math.sin(time * 1.6 + i) * 22 + VIEW_W) % VIEW_W;
        const fy = (i * 61 + time * (38 + (i % 4) * 12) - camY * 0.55) % VIEW_H;
        const yPos = (fy + VIEW_H) % VIEW_H;
        ctx.beginPath();
        ctx.arc(fx, yPos, 2 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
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

    drawTrainChaseBackground(ctx, camX, time, levelObj) {
      const bgW = 960;
      const bgH = 540;
      const levelW = (levelObj && levelObj.width) ? levelObj.width : 7850;
      const santaJustaWorldX = levelW - bgW;
      const santaScreenX = Math.round(santaJustaWorldX - camX);

      const state = window.Game ? window.Game.state : 'PLAYING';
      const inEndScene = state === 'DIALOGUE' || state === 'COMPLETE';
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

      const skyGrad = ctx.createLinearGradient(0, 0, 0, 240);
      skyGrad.addColorStop(0, '#2795ec');
      skyGrad.addColorStop(1, '#41abf6');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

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

      const santaJustaImg = SpriteLoader.get('station_santa_justa');
      if (santaJustaImg && santaScreenX < VIEW_W) {
        ctx.drawImage(santaJustaImg, santaScreenX, 0, bgW, bgH);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(santaScreenX - 12, 0, 24, VIEW_H);
        ctx.fillStyle = '#334155';
        ctx.fillRect(santaScreenX - 6, 0, 8, VIEW_H);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.strokeRect(santaScreenX - 12, 0, 24, VIEW_H);
      }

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

    drawAtochaBackground(ctx, camX, levelObj) {
      const aisleImg = SpriteLoader.get('station_atocha_aisle');
      const atochaImg = SpriteLoader.get('station_atocha');

      if (!aisleImg && !atochaImg) {
        this.drawStationBackground(ctx, camX, 0);
        return;
      }

      const bgW = 960;
      const bgH = 540;
      const levelW = (levelObj && levelObj.width) ? levelObj.width : 5800;
      const endSceneWorldX = levelW - bgW;
      const endSceneScreenX = Math.round(endSceneWorldX - camX);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (aisleImg) {
        const startTile = Math.floor(camX / bgW) * bgW;
        for (let worldX = startTile; worldX < endSceneWorldX; worldX += bgW) {
          const drawX = Math.round(worldX - camX);
          const remainingW = endSceneWorldX - worldX;
          if (remainingW >= bgW) {
            ctx.drawImage(aisleImg, drawX, 0, bgW, bgH);
          } else if (remainingW > 0) {
            const srcW = Math.round((remainingW / bgW) * aisleImg.naturalWidth);
            ctx.drawImage(aisleImg, 0, 0, srcW, aisleImg.naturalHeight, drawX, 0, remainingW, bgH);
          }
        }
      }

      if (atochaImg && endSceneScreenX < VIEW_W) {
        ctx.drawImage(atochaImg, endSceneScreenX, 0, bgW, bgH);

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

    drawPlatforms(ctx, platforms, camX, camY = 0) {
      platforms.forEach((p) => {
        if (['floor', 'grass_floor', 'street_floor', 'station_floor', 'seville_floor'].includes(p.type)) return;
        const x = Math.round(p.x - camX);
        const y = Math.round(p.y - camY);
        if (x + p.w < -60 || x > VIEW_W + 60) return;
        if (y + p.h < -80 || y > VIEW_H + 80) return;

        ctx.save();
        if (p.type === 'tapas_awning') {
          const aImg = SpriteLoader.get('tapas_awning');
          if (aImg) {
            ctx.imageSmoothingEnabled = false;
            const visualH = p.solid ? (FLOOR_Y - p.y + 4) : (p.h + 26);
            ctx.drawImage(aImg, x - 6, y - 4, p.w + 12, visualH);
          } else {
            if (p.solid) {
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(x + 8, y + p.h, 6, FLOOR_Y - (p.y + p.h));
              ctx.fillRect(x + p.w - 14, y + p.h, 6, FLOOR_Y - (p.y + p.h));
            }
            this.drawPixelBox(ctx, x, y, p.w, p.h, '#dc2626', '#fef3c7', '#991b1b', 5);
          }
        } else if (p.type === 'orange_tree') {
          const tImg = SpriteLoader.get('orange_tree');
          if (tImg) {
            this.drawPngBottomCentered(ctx, tImg, x + p.w / 2, FLOOR_Y + 4 - camY, FLOOR_Y - p.y + 18, false);
          } else {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(x + p.w / 2 - 14, y + 40, 28, FLOOR_Y - (p.y + 40));
            this.drawPixelBox(ctx, x, y, p.w, 66, '#15803d', '#4ade80', '#14532d', 18);
          }
        } else if (p.type === 'seville_gate') {
          if (p.open) {
            this.drawPixelBox(ctx, x, y, 18, p.h, '#f8fafc', '#38bdf8', '#cbd5e1', 4);
            this.drawPixelBox(ctx, x + p.w - 18, y, 18, p.h, '#f8fafc', '#38bdf8', '#cbd5e1', 4);
          } else {
            const gImg = SpriteLoader.get('seville_gate');
            if (gImg) {
              this.drawPngBottomCentered(ctx, gImg, x + p.w / 2, y + p.h + 4, p.h + 14, false);
            } else {
              this.drawPixelBox(ctx, x, y, p.w, p.h, '#1e293b', '#facc15', '#0f172a', 6);
            }
          }
        } else if (p.type === 'giralda_ledge' || p.type === 'giralda_bell_balcony') {
          const isBell = p.type === 'giralda_bell_balcony';
          this.drawPixelBox(ctx, x, y, p.w, p.h, isBell ? '#f59e0b' : '#d97706', '#fef3c7', '#78350f', 4);
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 2;
          for (let bx = x + 10; bx < x + p.w - 8; bx += 14) {
            ctx.beginPath();
            ctx.moveTo(bx, y - 10);
            ctx.lineTo(bx, y);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(x + 6, y - 10);
          ctx.lineTo(x + p.w - 6, y - 10);
          ctx.stroke();
        } else if (p.type === 'torre_oro_ledge' || p.type === 'torre_oro_top') {
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#eab308', '#fef08a', '#a16207', 4);
        } else if (p.type === 'seville_balcony' || p.type === 'plaza_bridge') {
          const isBridge = p.type === 'plaza_bridge';
          this.drawPixelBox(ctx, x, y, p.w, p.h, isBridge ? '#b45309' : '#f8fafc', isBridge ? '#38bdf8' : '#fde047', '#78350f', 5);
        } else if (p.type === 'work_barrier_wall') {
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#facc15', '#fef08a', '#ca8a04', 6);
          ctx.fillStyle = '#1e293b';
          for (let sy = y + 18; sy < y + p.h - 14; sy += 32) {
            ctx.fillRect(x + 6, sy, p.w - 12, 10);
          }
        } else if (p.type === 'work_trampoline') {
          if (p.bounceAnim && p.bounceAnim > 0) {
            p.bounceAnim = Math.max(0, p.bounceAnim - 1 / 60);
          }
          const scaleY = p.bounceAnim > 0 ? (1 - Math.sin((p.bounceAnim / 0.25) * Math.PI) * 0.28) : 1;
          const trImg = SpriteLoader.get('work_trampoline');
          if (trImg) {
            this.drawPngBottomCentered(ctx, trImg, x + p.w / 2, y + p.h + 4, p.h + 22, false, scaleY);
          } else {
            this.drawPixelBox(ctx, x, y, p.w, p.h, '#2563eb', '#60a5fa', '#1e3a8a', 6);
          }
        } else if (p.type === 'xmas_snow_floor') {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(x, y, p.w, p.h);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, y, p.w, 16);
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(x, y + 16, p.w, 8);
          ctx.fillStyle = OUTLINE;
          ctx.fillRect(x, y - 2, p.w, 3);
        } else if (p.type === 'xmas_pine_branch') {
          const bImg = SpriteLoader.get('xmas_pine_branch');
          if (bImg) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(bImg, x - 6, y - 4, p.w + 12, p.h + 24);
          } else {
            this.drawPixelBox(ctx, x, y, p.w, p.h, '#15803d', '#ffffff', '#14532d', 8);
          }
        } else if (p.type === 'xmas_gift_block') {
          const gImg = SpriteLoader.get('xmas_gift_block');
          if (gImg) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(gImg, x, y - 2, p.w, p.h + 6);
          } else {
            this.drawPixelBox(ctx, x, y, p.w, p.h, '#dc2626', '#facc15', '#991b1b', 6);
          }
        } else if (p.type === 'sofa_seat') {
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x + 12, FLOOR_Y - 10 - camY, 12, 10);
          ctx.fillRect(x + p.w - 24, FLOOR_Y - 10 - camY, 12, 10);
          this.drawPixelBox(ctx, x, y, p.w, p.h - 6, '#b45309', '#f59e0b', '#78350f', 8);
          this.drawPixelBox(ctx, x + 6, y + 4, p.w / 2 - 10, 28, '#d97706', '#fbbf24', '#92400e', 7);
          this.drawPixelBox(ctx, x + p.w / 2 + 4, y + 4, p.w / 2 - 10, 28, '#d97706', '#fbbf24', '#92400e', 7);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x + p.w * 0.25 - 3, y + 16, 6, 5);
          ctx.fillRect(x + p.w * 0.75 - 3, y + 16, 6, 5);
        } else if (p.type === 'sofa_arm') {
          this.drawPixelBox(ctx, x, y, p.w, p.h - 4, '#9a3412', '#ea580c', '#6c2208', 12);
          ctx.fillStyle = '#fb923c';
          ctx.fillRect(x + 8, y + 6, p.w - 16, 5);
        } else if (p.type === 'sofa_back') {
          this.drawPixelBox(ctx, x, y, p.w, 85, '#92400e', '#d97706', '#5c2606', 12);
          ctx.fillStyle = '#5c2606';
          ctx.fillRect(x + p.w / 2 - 2, y + 8, 4, 65);
          ctx.fillRect(x + p.w * 0.25 - 3, y + 34, 6, 6);
          ctx.fillRect(x + p.w * 0.75 - 3, y + 34, 6, 6);
        } else if (p.type === 'coffee_table' || p.type === 'bench') {
          ctx.fillStyle = '#5c3113';
          ctx.fillRect(x + 12, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 12, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.strokeRect(x + p.w - 24, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, y, p.w, p.h, p.type === 'bench' ? '#92400e' : '#a16207', '#eab308', '#6b340a', 5);
          if (p.type === 'coffee_table') {
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(x + 28, y - 3, 24, 3);
            this.drawPixelBox(ctx, x + 32, y - 17, 16, 15, '#ffffff', null, '#cbd5e1', 3);
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 48, y - 13, 5, 7);
          }
        } else if (p.type === 'tv_cabinet') {
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x + 10, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 22, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, y + 115, p.w, 80, '#78350f', '#b45309', '#451a03', 5);
          this.drawPixelBox(ctx, x + 12, y + 128, p.w / 2 - 18, 54, '#92400e', '#d97706', null, 4);
          this.drawPixelBox(ctx, x + p.w / 2 + 6, y + 128, p.w / 2 - 18, 54, '#92400e', '#d97706', null, 4);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(x + p.w / 2 - 14, y + 150, 5, 10);
          ctx.fillRect(x + p.w / 2 + 10, y + 150, 5, 10);
          ctx.fillStyle = '#334155';
          ctx.fillRect(x + p.w / 2 - 20, y + 104, 40, 12);
          this.drawPixelBox(ctx, x + 18, y, p.w - 36, 104, '#1e293b', '#475569', '#0f172a', 7);
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(x + 28, y + 10, p.w - 56, 78);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.beginPath();
          ctx.moveTo(x + 36, y + 10);
          ctx.lineTo(x + 68, y + 10);
          ctx.lineTo(x + 42, y + 88);
          ctx.lineTo(x + 28, y + 88);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 28, y + 10, p.w - 56, 78);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(x + p.w - 34, y + 93, 6, 4);
        } else if (p.type === 'shelf') {
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#7c2d12', '#c26d27', '#451a03', 4);
          const bookColors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = bookColors[(i + Math.floor(p.x)) % bookColors.length];
            ctx.fillRect(x + 14 + i * 14, y - 24, 11, 24);
            ctx.strokeStyle = OUTLINE;
            ctx.lineWidth = 1.8;
            ctx.strokeRect(x + 14 + i * 14, y - 24, 11, 24);
          }
        } else if (p.type === 'side_table') {
          ctx.fillStyle = '#5c3113';
          ctx.fillRect(x + 12, y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 22, y + p.h, 10, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#b45309', '#f59e0b', '#78350f', 4);
        } else if (p.type === 'lamp_shade') {
          ctx.fillStyle = '#ca8a04';
          ctx.fillRect(x + p.w / 2 - 5, y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + p.w / 2 - 5, y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.moveTo(x + 12, y);
          ctx.lineTo(x + p.w - 12, y);
          ctx.lineTo(x + p.w, y + 42);
          ctx.lineTo(x, y + 42);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (p.type === 'pot') {
          ctx.fillStyle = '#c2410c';
          ctx.beginPath();
          ctx.moveTo(x + 6, y + 14);
          ctx.lineTo(x + p.w - 6, y + 14);
          ctx.lineTo(x + p.w - 14, y + p.h);
          ctx.lineTo(x + 14, y + p.h);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          this.drawPixelBox(ctx, x, y, p.w, 16, '#ea580c', '#fb923c', '#9a3412', 4);
        } else if (p.type === 'hedge_tunnel') {
          ctx.fillStyle = '#5c3a21';
          ctx.fillRect(x + 12, y + p.h, 14, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 26, y + p.h, 14, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#15803d', '#4ade80', '#14532d', 12);
          ctx.fillStyle = '#22c55e';
          for (let i = 18; i < p.w - 18; i += 28) {
            ctx.beginPath();
            ctx.arc(x + i, y + 14, 13, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (p.type === 'wood_crate' || p.type === 'play_step' || p.type === 'slide_top') {
          const isWood = p.type === 'wood_crate';
          this.drawPixelBox(ctx, x, y, p.w, p.h, isWood ? '#b45309' : '#f97316', isWood ? '#eab308' : '#fdba74', isWood ? '#78350f' : '#c2410c', 5);
          ctx.strokeStyle = isWood ? '#78350f' : '#9a3412';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x + 6, y + 6, p.w - 12, p.h - 12);
        } else if (p.type === 'doghouse') {
          this.drawPixelBox(ctx, x + 14, y + 38, p.w - 28, p.h - 38, '#d97706', '#fbbf24', '#92400e', 4);
          ctx.fillStyle = '#1c0f08';
          ctx.beginPath();
          ctx.arc(x + p.w / 2, y + 92, 26, Math.PI, 0);
          ctx.lineTo(x + p.w / 2 + 26, y + p.h);
          ctx.lineTo(x + p.w / 2 - 26, y + p.h);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(x - 6, y + 42);
          ctx.lineTo(x + p.w / 2, y);
          ctx.lineTo(x + p.w + 6, y + 42);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (p.type === 'tree_branch') {
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#78350f', '#b45309', '#451a03', 7);
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.arc(x + 22, y + 4, 13, 0, Math.PI * 2);
          ctx.arc(x + p.w - 22, y + 4, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (p.type === 'garden_bench' || p.type === 'wood_pergola' || p.type === 'street_bench' || p.type === 'station_bench') {
          ctx.fillStyle = '#334155';
          ctx.fillRect(x + 12, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, y + p.h, 12, FLOOR_Y - (p.y + p.h));
          const isSt = p.type === 'station_bench';
          this.drawPixelBox(ctx, x, y, p.w, p.h, isSt ? '#0284c7' : '#92400e', isSt ? '#38bdf8' : '#d97706', isSt ? '#0369a1' : '#5c2d13', 5);
        } else if (p.type === 'hydrant') {
          this.drawPixelBox(ctx, x + 6, y + 8, p.w - 12, p.h - 8, '#dc2626', '#f87171', '#991b1b', 5);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(x, y + 18, p.w, 8);
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y + 18, p.w, 8);
        } else if (p.type === 'parked_car' || p.type === 'delivery_van') {
          const isVan = p.type === 'delivery_van';
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(x + 42, FLOOR_Y - 18 - camY, 18, 0, Math.PI * 2);
          ctx.arc(x + p.w - 42, FLOOR_Y - 18 - camY, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.arc(x + 42, FLOOR_Y - 18 - camY, 8, 0, Math.PI * 2);
          ctx.arc(x + p.w - 42, FLOOR_Y - 18 - camY, 8, 0, Math.PI * 2);
          ctx.fill();
          this.drawPixelBox(ctx, x, y + (isVan ? 0 : 22), p.w, p.h - (isVan ? 0 : 22), isVan ? '#f8fafc' : '#ef4444', isVan ? '#ffffff' : '#fca5a5', isVan ? '#cbd5e1' : '#b91c1c', 10);
          if (!isVan) {
            this.drawPixelBox(ctx, x + 42, y, p.w - 84, 32, '#dc2626', '#f87171', null, 8);
          }
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(x + 52, y + 8, p.w - 104, 20);
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 52, y + 8, p.w - 104, 20);
        } else if (p.type === 'awning') {
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#e11d48', '#fb7185', '#9f1239', 5);
          ctx.fillStyle = '#ffffff';
          for (let sx = x + 14; sx < x + p.w - 18; sx += 32) {
            ctx.fillRect(sx, y + 2, 14, p.h - 4);
          }
        } else if (p.type === 'fountain_base' || p.type === 'fountain_tier') {
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#94a3b8', '#e2e8f0', '#64748b', 6);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x + 8, y + 4, p.w - 16, 8);
        } else if (p.type === 'suitcase') {
          const colors = ['#7c3aed', '#0d9488', '#db2777', '#d97706'];
          this.drawPixelBox(ctx, x, y, p.w, p.h, colors[Math.floor(p.x) % colors.length], 'rgba(255,255,255,0.28)', 'rgba(0,0,0,0.25)', 8);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 12, y + 5, p.w - 24, p.h - 10);
        } else if (p.type === 'luggage_cart') {
          ctx.fillStyle = '#eab308';
          ctx.fillRect(x + 14, y + p.h, 10, FLOOR_Y - (p.y + p.h));
          ctx.fillRect(x + p.w - 24, y + p.h, 10, FLOOR_Y - (p.y + p.h));
          this.drawPixelBox(ctx, x, y + 38, p.w, 22, '#facc15', '#fef08a', '#ca8a04', 5);
          this.drawPixelBox(ctx, x + 22, y, 90, 40, '#2563eb', '#60a5fa', '#1e40af', 6);
          this.drawPixelBox(ctx, x + 125, y + 6, 95, 34, '#dc2626', '#f87171', '#991b1b', 6);
        } else if (p.type === 'station_sign') {
          this.drawPixelBox(ctx, x, y, p.w, p.h, '#0f172a', '#38bdf8', null, 4);
        } else if (['train_ave_pilot', 'train_ave_vagon', 'train_iryo_pilot', 'train_iryo_vagon', 'train_talgo'].includes(p.type)) {
          const tImg = SpriteLoader.get(p.type);
          if (tImg) {
            const visualH = p.h + 24;
            const bottomY = FLOOR_Y + 14 - camY;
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
            this.drawPixelBox(ctx, x, y, p.w, p.h, isIryo ? '#dc2626' : '#f8fafc', isIryo ? '#f87171' : '#7e22ce', '#cbd5e1', 8);
          }
        } else if (p.type === 'railway_barrier') {
          const bImg = SpriteLoader.get('railway_barrier');
          if (bImg) {
            this.drawPngBottomCentered(ctx, bImg, x + p.w / 2, y + p.h + 4, p.h + 16, false);
          } else {
            this.drawPixelBox(ctx, x, y, p.w, p.h, '#f59e0b', '#fef08a', '#b45309', 4);
          }
        } else if (p.type === 'railway_overhead') {
          ctx.save();
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(x + 14, 0, 5, y + 8);
          ctx.fillRect(x + p.w - 19, 0, 5, y + 8);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x + 15, 0, 2, y + 8);
          ctx.fillRect(x + p.w - 18, 0, 2, y + 8);

          const oImg = SpriteLoader.get('railway_overhead');
          if (oImg) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(oImg, x, y, p.w, p.h);
          } else {
            this.drawPixelBox(ctx, x, y, p.w, p.h, '#334155', '#94a3b8', '#0f172a', 4);
          }
          ctx.restore();
        }

        if (p.label && !(p.type === 'seville_gate' && p.open)) {
          const lblY = p.type === 'railway_overhead' ? (y - 26) : (p.type === 'seville_gate' ? (y - 28) : (y + p.h - 26));
          const boxW = p.type === 'seville_gate' ? 186 : 164;
          this.drawPixelBox(ctx, x + p.w / 2 - boxW / 2, lblY, boxW, 21, '#2c170d', null, null, 5);
          ctx.fillStyle = '#ffd23f';
          ctx.font = 'bold 12px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.label, x + p.w / 2, lblY + 15);
        }
        ctx.restore();
      });
    },

    drawGoal(ctx, goal, camX, time, camY = 0) {
      const x = Math.round(goal.x - camX);
      const y = Math.round(goal.y - camY);
      if (x + goal.w < -40 || x > VIEW_W + 40) return;
      if (y + goal.h < -80 || y > VIEW_H + 80) return;
      const bounce = Math.round(Math.sin(time * 4) * 3);

      const gameState = window.Game ? window.Game.state : 'PLAYING';
      const dialogueIdx = window.Game ? window.Game.dialogueIdx : 0;

      if (goal.type === 'seville_carriage') {
        const inDialogue = gameState === 'DIALOGUE';
        const isComplete = gameState === 'COMPLETE';
        const step = inDialogue ? dialogueIdx : (isComplete ? 4 : -1);

        if (step !== goal.lastStep) {
          goal.lastStep = step;
          goal.stepStartTime = time;
        }
        const stepElapsed = goal.stepStartTime ? Math.max(0, time - goal.stepStartTime) : 0;

        let carriageOffset = 0;
        if (step === 2) {
          carriageOffset = stepElapsed * 55;
        } else if (step === 3) {
          carriageOffset = 80 + stepElapsed * 190;
        } else if (step >= 4) {
          carriageOffset = 900;
        }

        const cx = x + 115 + carriageOffset;
        const bottomY = FLOOR_Y + 4 - camY;
        const cImg = SpriteLoader.get('seville_carriage');

       if (carriageOffset < 750) {
          // Sentado en el asiento trasero (cx - 54) con recorte en la puerta para ocultar las piernas
          ctx.save();
          ctx.beginPath();
          ctx.rect(cx - 100, bottomY - 170, 200, 126);
          ctx.clip();
          this.drawOwner(ctx, cx - 54, bottomY - 22, 1, 0);
          ctx.restore();

          if (cImg) {
            this.drawPngBottomCentered(ctx, cImg, cx, bottomY, 132, false);
          } else {
            this.drawPixelBox(ctx, cx - 80, bottomY - 90, 160, 90, '#1e293b', '#facc15', '#0f172a', 10);
          }
        }

        this.drawPixelBox(ctx, x - 14, y - 46 + bounce, 200, 24, '#d97706', '#fde047', '#92400e', 6);
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🐎 PLAZA DE ESPAÑA', x + 86, y - 30 + bounce);
        return;
      }

      if (goal.type === 'xmas_stage_checkpoint') {
        this.drawPixelBox(ctx, x - 14, y - 36 + bounce, goal.w + 28, 24, '#dc2626', '#facc15', '#991b1b', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⬆️ ¡SIGUIENTE TRAMO!', x + goal.w / 2, y - 20 + bounce);
        return;
      }

      if (goal.type === 'christmas_tree_star') {
        const starImg = SpriteLoader.get('star_east');
        const bossHp = (window.Game && window.Game.bossState) ? window.Game.bossState.hp : 0;
        const starY = y + goal.h - 14 + bounce;

        if (starImg) {
          this.drawPngBottomCentered(ctx, starImg, x + goal.w / 2, starY, 54, false);
        } else {
          this.drawPixelBox(ctx, x, y, goal.w, goal.h, '#facc15', '#fef08a', '#ca8a04', 10);
        }

        const labelText = bossHp > 0 ? '💚 ¡DEVUELVE REGALOS DORADOS!' : '⭐ ¡ESTRELLA DE ORIENTE!';
        this.drawPixelBox(ctx, x - 34, y - 42 + bounce, goal.w + 68, 24, '#dc2626', '#facc15', '#991b1b', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(labelText, x + goal.w / 2, y - 26 + bounce);
        return;
      }

      if (goal.type === 'santa_justa_escape') {
        const platY = (goal.floorY || 428) - camY;
        const inDialogue = gameState === 'DIALOGUE';
        const isComplete = gameState === 'COMPLETE';
        const step = inDialogue ? dialogueIdx : (isComplete ? 4 : -1);

        if (step !== goal.lastStep) {
          goal.lastStep = step;
          goal.stepStartTime = time;
        }
        const stepElapsed = goal.stepStartTime ? Math.max(0, time - goal.stepStartTime) : 0;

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

        this.drawPixelBox(ctx, x - 20, y - 46 + bounce, 196, 24, '#d97706', '#fde047', '#92400e', 6);
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏛️ SEVILLA-SANTA JUSTA', x + 78, y - 30 + bounce);
        return;
      }

      if (goal.type === 'atocha_departure') {
        const inDialogue = gameState === 'DIALOGUE';
        const isComplete = gameState === 'COMPLETE';
        const step = inDialogue ? dialogueIdx : (isComplete ? 4 : -1);

        if (step !== goal.lastStep) {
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

        const trainX = x + 135 + trainOffset;
        const trainBottomY = FLOOR_Y + 52 - camY;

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

        if (step === -1) {
          this.drawOwner(ctx, x + 95, FLOOR_Y - camY, 1, 0);
        } else if (step === 0 && stepElapsed < 0.9) {
          const walkP = stepElapsed / 0.9;
          const ownerX = x + 95 + walkP * 85;
          const walkBob = Math.abs(Math.sin(time * 15)) * 3;
          this.drawOwner(ctx, ownerX, FLOOR_Y - camY, 1, walkBob);
        }

        this.drawPixelBox(ctx, x - 24, y - 54 + bounce, 184, 24, '#7e22ce', '#c084fc', '#581c87', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚄 FASE 6: RUMBO A SEVILLA', x + 68, y - 38 + bounce);
        return;
      }

      if (goal.type === 'train_reunion') {
        this.drawPixelBox(ctx, x + 24, y - 20, 170, goal.h + 20, '#1d4ed8', '#60a5fa', '#1e3a8a', 12);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x + 26, y + 72, 166, 16);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(x + 42, y + 8, 52, 46);
        ctx.fillRect(x + 112, y + 8, 52, 46);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 42, y + 8, 52, 46);
        ctx.strokeRect(x + 112, y + 8, 52, 46);

        this.drawOwner(ctx, x + 16, FLOOR_Y - camY, -1, 0);

        this.drawPixelBox(ctx, x - 6, y - 46 + bounce, 134, 24, '#ffd23f', '#fff3b0', '#d97706', 6);
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎉 ¡REENCUENTRO!', x + 61, y - 30 + bounce);
        return;
      }

      if (goal.type === 'park_arch') {
        ctx.fillStyle = '#15803d';
        ctx.fillRect(x, y + 20, 16, goal.h - 20);
        ctx.fillRect(x + goal.w - 16, y + 20, 16, goal.h - 20);
        ctx.beginPath();
        ctx.arc(x + goal.w / 2, y + 26, goal.w / 2, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        this.drawPixelBox(ctx, x - 4, y - 36 + bounce, goal.w + 8, 24, '#22c55e', '#86efac', '#15803d', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏞️ EL PARQUE', x + goal.w / 2, y - 20 + bounce);
        return;
      }

      if (goal.type === 'station_entrance') {
        this.drawPixelBox(ctx, x, y, goal.w, goal.h, '#334155', '#64748b', '#0f172a', 8);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x + 12, y + 18, goal.w - 24, goal.h - 18);
        this.drawPixelBox(ctx, x - 6, y - 36 + bounce, goal.w + 12, 24, '#0284c7', '#7dd3fc', '#0369a1', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚂 ESTACIÓN', x + goal.w / 2, y - 20 + bounce);
        return;
      }

      if (goal.type === 'street_gate') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x - 10, y - 10, 16, goal.h + 10);
        ctx.fillRect(x + goal.w - 6, y - 10, 16, goal.h + 10);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(x + 6, y, goal.w - 12, goal.h);
        ctx.fillStyle = '#b45309';
        for (let bx = x + 12; bx < x + goal.w - 12; bx += 18) {
          ctx.fillRect(bx, y + 18, 8, goal.h - 18);
        }
        this.drawPixelBox(ctx, x + 2, y - 36 + bounce, goal.w - 4, 24, '#0284c7', '#7dd3fc', '#0369a1', 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏙️ LA CALLE', x + goal.w / 2, y - 20 + bounce);
        return;
      }

      this.drawPixelBox(ctx, x - 8, y - 8, goal.w + 16, goal.h + 8, '#5c3a21', '#8b5a2b', '#3b1f0e', 6);
      const gGrad = ctx.createLinearGradient(x, y, x, y + goal.h);
      gGrad.addColorStop(0, '#7dd3fc');
      gGrad.addColorStop(0.65, '#bbf7d0');
      gGrad.addColorStop(1, '#22c55e');
      ctx.fillStyle = gGrad;
      ctx.fillRect(x, y, goal.w, goal.h);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, goal.w, goal.h);
      this.drawPixelBox(ctx, x + 5, y - 36 + bounce, goal.w - 10, 24, '#16a34a', '#4ade80', '#14532d', 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌿 JARDÍN', x + goal.w / 2, y - 20 + bounce);
    },

    drawPuppy(ctx, charId, x, y, w, h, facing, crouching, walkPhase, onGround, hurtFlash = false) {
      const isCat = charId === 'cat';
      const prefix = isCat ? 'milo' : 'toby';
      const playerObj = window.Game ? window.Game.player : null;
      const isMoving = walkPhase > 0.05 && Math.abs(playerObj ? playerObj.vx : 0) > 10;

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

    drawCollectible(ctx, item, camX, time, camY = 0) {
      if (item.collected) return;
      const x = Math.round(item.x - camX);
      const yBase = Math.round(item.y - camY);
      if (x < -30 || x > VIEW_W + 30 || yBase < -30 || yBase > VIEW_H + 30) return;
      const y = Math.round(yBase + Math.sin(time * 4 + item.bobOffset) * 4);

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

    drawEnemy(ctx, en, camX, time, camY = 0) {
      if (!en.alive) return;
      const x = Math.round(en.x - camX);
      const y = Math.round(en.y - camY);
      if (x + en.w < -40 || x > VIEW_W + 40 || y + en.h < -40 || y > VIEW_H + 40) return;

      const cx = x + en.w / 2;
      const bottom = Math.round(y + en.h);
      const isFlyer = en.type === 'bee' || en.type === 'pigeon' || en.type === 'xmas_elf';
      const speed = isFlyer ? 10 : 7;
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
          squirrel: 38,
          xmas_elf: 42
        };
        const targetH = heights[en.type] || 30;
        this.drawPngBottomCentered(ctx, img, cx, bottom + 2, targetH, en.vx < 0);
      }
    }
  };
})();