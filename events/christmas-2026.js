(() => {
  'use strict';

  window.GAME_EVENTS = window.GAME_EVENTS || {};

  // =========================================================================
  // CONFIGURACIÓN DE FECHAS DE DESBLOQUEO DE LAS 4 FASES NAVIDEÑAS
  // (Actualmente abiertas para tus pruebas; cámbialas antes de subir a GitHub)
  // =========================================================================
  const XMAS_UNLOCK_DATES = {
    1: '2026-12-21T09:00:00', // Lunes 21 de diciembre
    2: '2026-12-22T09:00:00', // Martes 22 de diciembre
    3: '2026-12-23T09:00:00', // Miércoles 23 de diciembre
    4: '2026-12-25T09:00:00'  // Viernes 25 de diciembre (Navidad)
  };

  function isStageUnlockedByDate(stageId) {
    const iso = XMAS_UNLOCK_DATES[stageId];
    if (!iso) return true;
    return Date.now() >= new Date(iso).getTime();
  }

  function formatUnlockLabel(stageId) {
    const iso = XMAS_UNLOCK_DATES[stageId];
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} a las ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // Registro de sprites navideños en images/sprites/xmas2026/
  if (window.SpriteLoader && window.SpriteLoader.registerSprites) {
    window.SpriteLoader.registerSprites({
      grinch_idle: 'images/sprites/xmas2026/grinch_idle.png',
      grinch_throw: 'images/sprites/xmas2026/grinch_throw.png',
      grinch_ko_1: 'images/sprites/xmas2026/grinch_ko_1.png',
      grinch_ko_2: 'images/sprites/xmas2026/grinch_ko_2.png',
      xmas_elf_1: 'images/sprites/xmas2026/xmas_elf_1.png',
      xmas_elf_2: 'images/sprites/xmas2026/xmas_elf_2.png',
      xmas_ornament_red: 'images/sprites/xmas2026/xmas_ornament_red.png',
      xmas_ornament_blue: 'images/sprites/xmas2026/xmas_ornament_blue.png',
      xmas_counter_gift: 'images/sprites/xmas2026/xmas_counter_gift.png',
      star_east: 'images/sprites/xmas2026/star_east.png',
      xmas_pine_branch: 'images/sprites/xmas2026/xmas_pine_branch.png',
      xmas_gift_block: 'images/sprites/xmas2026/xmas_gift_block.png',
      xmas_tree_full: 'images/sprites/xmas2026/xmas_tree_full.png'
    });
  }

  window.GAME_EVENTS['christmas_2026'] = {
    id: 'christmas_2026',
    icon: '🎄',
    badge: 'Especial Navidad 2026',
    shortName: 'Misión Estrella de Oriente',
    name: 'Especial Navidad: El Robo de la Estrella',
    totalStages: 4,

    introDialogue: [
      { speaker: 'Milo', char: 'cat', text: '¡Miau! ¡Toby, mira por la ventana! Un duende verde peludo acaba de colarse en el salón.' },
      { speaker: 'Grinch', char: 'grinch', text: '¡Jajaja! ¡Sin vuestra preciada Estrella de Oriente no habrá luces ni Navidad este año!' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! ¡Se la ha llevado hacia ese gigante nevado en el jardín y nos está lanzando adornos!' },
      { speaker: 'Milo', char: 'cat', text: '¡Subamos tramo a tramo esquivando sus trampas hasta recuperar la Estrella de Oriente!' }
    ],

    stages: {
      /* =================================================================
         FASE NAVIDEÑA 1: LA TORRE DE REGALOS (Base ancha piramidal)
         Sin solapamientos: alterna bloques de regalo anchos y escalones
      ================================================================= */
      1: {
        id: 1,
        icon: '🎁',
        shortName: 'Navidad 1: Torre de Regalos',
        name: 'Navidad 1: La Base de Regalos',
        isUnlocked: () => isStageUnlockedByDate(1),
        unlockLabel: () => formatUnlockLabel(1),

        build(charId, makeItemFn) {
          const levelH = 2600;
          const platforms = [
            { x: 0, y: levelH - 72, w: 960, h: 72, type: 'xmas_snow_floor', solid: true }
          ];

          // Tramo A: Pirámide de cajas de regalo apiladas (escalones de 92px sin solape)
          const giftSteps = [
            { x: 80,  y: levelH - 164, w: 340 },
            { x: 540, y: levelH - 164, w: 340 },
            { x: 260, y: levelH - 256, w: 440 },
            { x: 60,  y: levelH - 348, w: 280 },
            { x: 620, y: levelH - 348, w: 280 },
            { x: 310, y: levelH - 440, w: 340 },
            { x: 110, y: levelH - 532, w: 260 },
            { x: 590, y: levelH - 532, w: 260 },
            { x: 280, y: levelH - 624, w: 400 }
          ];
          giftSteps.forEach(s => {
            platforms.push({ x: s.x, y: s.y, w: s.w, h: 34, type: 'xmas_gift_block', oneWay: true });
          });

          // Tramo B: Primeras ramas bajas de abeto bien separadas (cada salto <= 94px)
          const branchSteps = [
            { x: 70,  y: levelH - 716,  w: 300 },
            { x: 590, y: levelH - 716,  w: 300 },
            { x: 320, y: levelH - 810,  w: 320 },
            { x: 90,  y: levelH - 904,  w: 270 },
            { x: 600, y: levelH - 998,  w: 270 },
            { x: 290, y: levelH - 1092, w: 380 },
            { x: 60,  y: levelH - 1186, w: 290 },
            { x: 610, y: levelH - 1186, w: 290 },
            { x: 310, y: levelH - 1280, w: 340 },
            { x: 110, y: levelH - 1374, w: 270 },
            { x: 580, y: levelH - 1468, w: 270 },
            { x: 270, y: levelH - 1562, w: 420 },
            { x: 70,  y: levelH - 1656, w: 300 },
            { x: 590, y: levelH - 1750, w: 300 },
            { x: 310, y: levelH - 1844, w: 340 },
            { x: 90,  y: levelH - 1938, w: 280 },
            { x: 590, y: levelH - 2032, w: 280 },
            { x: 300, y: levelH - 2126, w: 360 },
            { x: 120, y: levelH - 2220, w: 250 },
            { x: 590, y: levelH - 2220, w: 250 },
            { x: 330, y: levelH - 2314, w: 300 }
          ];
          branchSteps.forEach(s => {
            platforms.push({ x: s.x, y: s.y, w: s.w, h: 26, type: 'xmas_pine_branch', oneWay: true });
          });

          // Plataforma superior del villano (y = 190 -> salto desde y = 286 es solo 96px)
          platforms.push({ x: 160, y: 190, w: 640, h: 28, type: 'xmas_pine_branch', oneWay: true });

          const collectibles = [];
          for (let i = 1; i < platforms.length - 1; i += 2) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 4 === 1));
          }

          // Elfos navideños voladores patrullando sin chocar con plataformas
          const enemies = [
            { type: 'xmas_elf', x: 360, y: levelH - 495, w: 36, h: 32, minX: 140, maxX: 800, vx: 105, baseY: levelH - 495, flyAmp: 16, alive: true },
            { type: 'xmas_elf', x: 460, y: levelH - 960, w: 36, h: 32, minX: 160, maxX: 780, vx: -112, baseY: levelH - 960, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 320, y: levelH - 1430, w: 36, h: 32, minX: 140, maxX: 810, vx: 118, baseY: levelH - 1430, flyAmp: 16, alive: true },
            { type: 'xmas_elf', x: 520, y: levelH - 1900, w: 36, h: 32, minX: 150, maxX: 800, vx: -120, baseY: levelH - 1900, flyAmp: 18, alive: true }
          ];

          return {
            id: 1,
            mode: 'vertical_climb',
            theme: 'christmas_climb',
            shortName: this.shortName,
            name: this.name,
            width: 960,
            height: levelH,
            spawn: { x: 140, y: levelH - 116 },
            platforms,
            collectibles,
            enemies,
            boss: {
              x: 480,
              y: 190,
              hp: 0,
              maxHp: 0,
              throwInterval: 2.35,
              projectiles: ['red'],
              isFinalBoss: false
            },
            goal: { x: 430, y: 110, w: 100, h: 80, type: 'xmas_stage_checkpoint' }
          };
        },

        getDialogue(charId) {
          const hero = charId === 'cat' ? 'Milo' : 'Toby';
          return [
            { speaker: 'Grinch', char: 'grinch', text: '¡Grrr! ¡Habéis subido muy rápido por los regalos, pero esto acaba de empezar!' },
            { speaker: hero, char: charId, text: '¡No escaparás! Seguimos subiendo hacia el laberinto de guirnaldas.' }
          ];
        }
      },

      /* =================================================================
         FASE NAVIDEÑA 2: EL LABERINTO DE GUIRNALDAS (Puentes y balcones)
         Diseño distinto: tramos largos centrales alternados con 3 islas
      ================================================================= */
      2: {
        id: 2,
        icon: '🎄',
        shortName: 'Navidad 2: Ramas Iluminadas',
        name: 'Navidad 2: Laberinto de Guirnaldas',
        isUnlocked: () => isStageUnlockedByDate(2),
        unlockLabel: () => formatUnlockLabel(2),

        build(charId, makeItemFn) {
          const levelH = 3000;
          const platforms = [
            { x: 0, y: levelH - 72, w: 960, h: 72, type: 'xmas_snow_floor', solid: true }
          ];

          // Patrón alterno de 3 islas pequeñas y puentes largos (separación 94px, cero solape)
          const patternRows = [
            [{ x: 60, y: levelH - 166, w: 220 }, { x: 370, y: levelH - 166, w: 220 }, { x: 680, y: levelH - 166, w: 220 }],
            [{ x: 180, y: levelH - 260, w: 600 }],
            [{ x: 50, y: levelH - 354, w: 240 }, { x: 670, y: levelH - 354, w: 240 }],
            [{ x: 240, y: levelH - 448, w: 480 }],
            [{ x: 70, y: levelH - 542, w: 210 }, { x: 375, y: levelH - 542, w: 210 }, { x: 680, y: levelH - 542, w: 210 }],
            [{ x: 160, y: levelH - 636, w: 640 }],
            [{ x: 60, y: levelH - 730, w: 250 }, { x: 650, y: levelH - 730, w: 250 }],
            [{ x: 270, y: levelH - 824, w: 420 }],
            [{ x: 80, y: levelH - 918, w: 210 }, { x: 375, y: levelH - 918, w: 210 }, { x: 670, y: levelH - 918, w: 210 }],
            [{ x: 190, y: levelH - 1012, w: 580 }],
            [{ x: 60, y: levelH - 1106, w: 240 }, { x: 660, y: levelH - 1106, w: 240 }],
            [{ x: 250, y: levelH - 1200, w: 460 }],
            [{ x: 70, y: levelH - 1294, w: 210 }, { x: 375, y: levelH - 1294, w: 210 }, { x: 680, y: levelH - 1294, w: 210 }],
            [{ x: 170, y: levelH - 1388, w: 620 }],
            [{ x: 60, y: levelH - 1482, w: 250 }, { x: 650, y: levelH - 1482, w: 250 }],
            [{ x: 260, y: levelH - 1576, w: 440 }],
            [{ x: 80, y: levelH - 1670, w: 210 }, { x: 375, y: levelH - 1670, w: 210 }, { x: 670, y: levelH - 1670, w: 210 }],
            [{ x: 180, y: levelH - 1764, w: 600 }],
            [{ x: 60, y: levelH - 1858, w: 240 }, { x: 660, y: levelH - 1858, w: 240 }],
            [{ x: 250, y: levelH - 1952, w: 460 }],
            [{ x: 70, y: levelH - 2046, w: 210 }, { x: 375, y: levelH - 2046, w: 210 }, { x: 680, y: levelH - 2046, w: 210 }],
            [{ x: 190, y: levelH - 2140, w: 580 }],
            [{ x: 60, y: levelH - 2234, w: 250 }, { x: 650, y: levelH - 2234, w: 250 }],
            [{ x: 270, y: levelH - 2328, w: 420 }],
            [{ x: 90, y: levelH - 2422, w: 210 }, { x: 375, y: levelH - 2422, w: 210 }, { x: 660, y: levelH - 2422, w: 210 }],
            [{ x: 200, y: levelH - 2516, w: 560 }],
            [{ x: 80, y: levelH - 2610, w: 250 }, { x: 630, y: levelH - 2610, w: 250 }],
            [{ x: 310, y: levelH - 2704, w: 340 }]
          ];

          patternRows.forEach(row => {
            row.forEach(s => {
              platforms.push({ x: s.x, y: s.y, w: s.w, h: 26, type: 'xmas_pine_branch', oneWay: true });
            });
          });

          // Plataforma superior del villano (y = 200 -> salto desde y = 296 es solo 96px)
          platforms.push({ x: 160, y: 200, w: 640, h: 28, type: 'xmas_pine_branch', oneWay: true });

          const collectibles = [];
          for (let i = 1; i < platforms.length - 1; i += 3) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 2 === 0));
          }

          const enemies = [
            { type: 'xmas_elf', x: 240, y: levelH - 400, w: 36, h: 32, minX: 100, maxX: 840, vx: 125, baseY: levelH - 400, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 620, y: levelH - 780, w: 36, h: 32, minX: 120, maxX: 820, vx: -130, baseY: levelH - 780, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 310, y: levelH - 1160, w: 36, h: 32, minX: 110, maxX: 830, vx: 132, baseY: levelH - 1160, flyAmp: 20, alive: true },
            { type: 'xmas_elf', x: 540, y: levelH - 1540, w: 36, h: 32, minX: 120, maxX: 820, vx: -135, baseY: levelH - 1540, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 290, y: levelH - 1910, w: 36, h: 32, minX: 100, maxX: 840, vx: 138, baseY: levelH - 1910, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 480, y: levelH - 2290, w: 36, h: 32, minX: 120, maxX: 820, vx: -140, baseY: levelH - 2290, flyAmp: 18, alive: true }
          ];

          return {
            id: 2,
            mode: 'vertical_climb',
            theme: 'christmas_climb',
            shortName: this.shortName,
            name: this.name,
            width: 960,
            height: levelH,
            spawn: { x: 140, y: levelH - 116 },
            platforms,
            collectibles,
            enemies,
            boss: {
              x: 480,
              y: 200,
              hp: 0,
              maxHp: 0,
              throwInterval: 1.95,
              projectiles: ['red', 'blue'],
              isFinalBoss: false
            },
            goal: { x: 430, y: 120, w: 100, h: 80, type: 'xmas_stage_checkpoint' }
          };
        },

        getDialogue(charId) {
          const partner = charId === 'cat' ? 'Toby' : 'Milo';
          const partnerChar = charId === 'cat' ? 'dog' : 'cat';
          return [
            { speaker: 'Grinch', char: 'grinch', text: '¡Bah! ¡Mis bolas heladas deberían haberos congelado las patas!' },
            { speaker: partner, char: partnerChar, text: '¡Cada vez estamos más alto! ¡Arriba espera la Espiral Nevada!' }
          ];
        }
      },

      /* =================================================================
         FASE NAVIDEÑA 3: LA ESPIRAL NEVADA (Subida en espiral + salto final ARREGLADO)
      ================================================================= */
      3: {
        id: 3,
        icon: '❄️',
        shortName: 'Navidad 3: Espiral Nevada',
        name: 'Navidad 3: Las Ramas Altas de Nieve',
        isUnlocked: () => isStageUnlockedByDate(3),
        unlockLabel: () => formatUnlockLabel(3),

        build(charId, makeItemFn) {
          const levelH = 3300;
          const platforms = [
            { x: 0, y: levelH - 72, w: 960, h: 72, type: 'xmas_snow_floor', solid: true }
          ];

          // Espiral fluida de izquierda -> centro -> derecha -> centro (cada escalón sube 92px exactos)
          const spiralX = [80, 350, 620, 350];
          let y = levelH - 164;
          let step = 0;
          while (y >= 340) {
            const x = spiralX[step % spiralX.length];
            platforms.push({ x, y, w: 260, h: 26, type: 'xmas_pine_branch', oneWay: true });
            // Plataforma de apoyo opuesta cada 3 escalones para dar rutas alternativas sin solapar
            if (step % 3 === 0 && x !== 350) {
              const altX = x < 300 ? 630 : 70;
              platforms.push({ x: altX, y, w: 230, h: 26, type: 'xmas_pine_branch', oneWay: true });
            }
            y -= 92;
            step++;
          }

          // ESCALÓN INTERMEDIO DE ACCESO DIRECTO AL VILLANO (y = 248 -> salto de solo 93px hasta y = 155)
          platforms.push({ x: 180, y: 248, w: 220, h: 26, type: 'xmas_pine_branch', oneWay: true });
          platforms.push({ x: 560, y: 248, w: 220, h: 26, type: 'xmas_pine_branch', oneWay: true });

          // Plataforma superior del villano (y = 155, totalmente alcanzable desde y = 248)
          platforms.push({ x: 160, y: 155, w: 640, h: 28, type: 'xmas_pine_branch', oneWay: true });

          const collectibles = [];
          for (let i = 1; i < platforms.length - 1; i += 2) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 3 === 1));
          }

          const enemies = [
            { type: 'xmas_elf', x: 220, y: levelH - 390, w: 36, h: 32, minX: 90, maxX: 850, vx: 138, baseY: levelH - 390, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 640, y: levelH - 820, w: 36, h: 32, minX: 90, maxX: 850, vx: -142, baseY: levelH - 820, flyAmp: 20, alive: true },
            { type: 'xmas_elf', x: 310, y: levelH - 1280, w: 36, h: 32, minX: 90, maxX: 850, vx: 145, baseY: levelH - 1280, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 560, y: levelH - 1740, w: 36, h: 32, minX: 90, maxX: 850, vx: -148, baseY: levelH - 1740, flyAmp: 20, alive: true },
            { type: 'xmas_elf', x: 280, y: levelH - 2200, w: 36, h: 32, minX: 90, maxX: 850, vx: 150, baseY: levelH - 2200, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 520, y: levelH - 2660, w: 36, h: 32, minX: 90, maxX: 850, vx: -152, baseY: levelH - 2660, flyAmp: 18, alive: true }
          ];

          return {
            id: 3,
            mode: 'vertical_climb',
            theme: 'christmas_climb',
            shortName: this.shortName,
            name: this.name,
            width: 960,
            height: levelH,
            spawn: { x: 140, y: levelH - 116 },
            platforms,
            collectibles,
            enemies,
            boss: {
              x: 480,
              y: 155,
              hp: 0,
              maxHp: 0,
              throwInterval: 1.65,
              projectiles: ['red', 'blue', 'blue'],
              isFinalBoss: false
            },
            goal: { x: 430, y: 75, w: 100, h: 80, type: 'xmas_stage_checkpoint' }
          };
        },

        getDialogue(charId) {
          const hero = charId === 'cat' ? 'Milo' : 'Toby';
          return [
            { speaker: 'Grinch', char: 'grinch', text: '¡Maldición! ¡Ya casi tocáis la cima! ¡En el último tramo no tendré piedad!' },
            { speaker: hero, char: charId, text: '¡La Estrella de Oriente está justo arriba! ¡Preparémonos para el duelo final!' }
          ];
        }
      },

      /* =================================================================
         FASE NAVIDEÑA 4: LA CIMA Y EL COMBATE FINAL + ZOOM OUT
         Subida directa + Arena de combate multinivel con suelo de seguridad
      ================================================================= */
      4: {
        id: 4,
        icon: '⭐',
        shortName: 'Navidad 4: La Cima Final',
        name: 'Navidad 4: Duelo por la Estrella',
        isUnlocked: () => isStageUnlockedByDate(4),
        unlockLabel: () => formatUnlockLabel(4),

        build(charId, makeItemFn) {
          const levelH = 2200;
          const platforms = [
            { x: 0, y: levelH - 72, w: 960, h: 72, type: 'xmas_snow_floor', solid: true }
          ];

          // Subida rápida y limpia (16 escalones bien separados de 92px)
          let y = levelH - 164;
          let row = 0;
          while (y >= 460) {
            if (row % 2 === 0) {
              platforms.push({ x: 90,  y, w: 300, h: 26, type: 'xmas_pine_branch', oneWay: true });
              platforms.push({ x: 570, y, w: 300, h: 26, type: 'xmas_pine_branch', oneWay: true });
            } else {
              platforms.push({ x: 300, y, w: 360, h: 26, type: 'xmas_pine_branch', oneWay: true });
            }
            y -= 92;
            row++;
          }

          // ARENA DE COMBATE FINAL (3 niveles bien espaciados, sin solaparse, con suelo ancho abajo)
          // Nivel inferior de seguridad de la arena (y = 370)
          platforms.push({ x: 60, y: 370, w: 840, h: 30, type: 'xmas_gift_block', oneWay: true });
          // Nivel medio de la arena para saltar sobre los regalos dorados (y = 272)
          platforms.push({ x: 110, y: 272, w: 250, h: 26, type: 'xmas_pine_branch', oneWay: true });
          platforms.push({ x: 600, y: 272, w: 250, h: 26, type: 'xmas_pine_branch', oneWay: true });
          // Plataforma superior donde está el villano verde y la Estrella (y = 175)
          platforms.push({ x: 180, y: 175, w: 600, h: 28, type: 'xmas_pine_branch', oneWay: true });

          const collectibles = [];
          for (let i = 1; i < platforms.length - 4; i += 2) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 3 === 0));
          }

          const enemies = [
            { type: 'xmas_elf', x: 300, y: levelH - 480, w: 36, h: 32, minX: 110, maxX: 830, vx: 140, baseY: levelH - 480, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 580, y: levelH - 960, w: 36, h: 32, minX: 110, maxX: 830, vx: -145, baseY: levelH - 960, flyAmp: 18, alive: true },
            { type: 'xmas_elf', x: 360, y: levelH - 1440, w: 36, h: 32, minX: 110, maxX: 830, vx: 150, baseY: levelH - 1440, flyAmp: 18, alive: true }
          ];

          return {
            id: 4,
            mode: 'vertical_climb',
            theme: 'christmas_climb',
            shortName: this.shortName,
            name: this.name,
            width: 960,
            height: levelH,
            spawn: { x: 140, y: levelH - 116 },
            platforms,
            collectibles,
            enemies,
            boss: {
              x: 480,
              y: 175,
              hp: 3,
              maxHp: 3,
              throwInterval: 1.75,
              projectiles: ['red', 'blue', 'counter_gift'],
              isFinalBoss: true
            },
            goal: { x: 430, y: 85, w: 100, h: 90, type: 'christmas_tree_star' }
          };
        },

        getDialogue(charId) {
          const hero = charId === 'cat' ? 'Milo' : 'Toby';
          const partner = charId === 'cat' ? 'Toby' : 'Milo';
          const partnerChar = charId === 'cat' ? 'dog' : 'cat';
          return [
            { speaker: 'Grinch', char: 'grinch', text: '¡Ay, ay, ay! ¡Me rindo! ¡Esos regalos dorados sí que pican!' },
            { speaker: partner, char: partnerChar, text: `¡Lo has logrado, ${hero}! ¡El villano está noqueado y hemos recuperado la Estrella de Oriente!` },
            { speaker: hero, char: charId, text: '¡Coloquemos la estrella en lo más alto para iluminar toda la Navidad!' }
          ];
        }
      }
    }
  };
})();
