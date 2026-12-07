(() => {
  'use strict';

  window.GAME_EVENTS = window.GAME_EVENTS || {};

  // =========================================================================
  // CONFIGURACIÓN DE FECHAS DE DESBLOQUEO DE LAS 4 FASES NAVIDEÑAS
  // (Actualmente configurado para tus pruebas de hoy: 20:25, 20:30, 20:35, 20:40)
  // Cuando termines de probar, cambia estas 4 fechas a las de lanzamiento real
  // (por ejemplo: 21, 22, 23 y 25 de diciembre de 2026).
  // =========================================================================
  const XMAS_UNLOCK_DATES = {
    1: '2026-12-07T20:25:00', // Fase 1: La Base de Regalos
    2: '2026-12-07T20:30:00', // Fase 2: Las Ramas Bajas
    3: '2026-12-07T20:35:00', // Fase 3: Campanas y Ventisca
    4: '2026-12-07T20:40:00'  // Fase 4: La Cima y el Villano Verde (25 Dic en producción)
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

  // Registro automático de sprites en images/sprites/xmas2026/
  if (window.SpriteLoader && window.SpriteLoader.registerSprites) {
    window.SpriteLoader.registerSprites({
      grinch_idle: 'images/sprites/xmas2026/grinch_idle.png',
      grinch_throw: 'images/sprites/xmas2026/grinch_throw.png',
      grinch_ko_1: 'images/sprites/xmas2026/grinch_ko_1.png',
      grinch_ko_2: 'images/sprites/xmas2026/grinch_ko_2.png',
      xmas_ornament_red: 'images/sprites/xmas2026/xmas_ornament_red.png',
      xmas_ornament_blue: 'images/sprites/xmas2026/xmas_ornament_blue.png',
      xmas_counter_gift: 'images/sprites/xmas2026/xmas_counter_gift.png',
      star_east: 'images/sprites/xmas2026/star_east.png',
      xmas_pine_branch: 'images/sprites/xmas2026/xmas_pine_branch.png',
      xmas_gift_block: 'images/sprites/xmas2026/xmas_gift_block.png',
      xmas_tree_full: 'images/sprites/xmas2026/xmas_tree_full.png'
    });
  }

  // Helper para generar zig-zag vertical largo y jugable sin saltos imposibles
  function buildZigZagTower(levelH, stepY, includeGiftsAtBottom = true) {
    const platforms = [];
    // Suelo nevado de base
    platforms.push({ x: 0, y: levelH - 72, w: 960, h: 72, type: 'xmas_snow_floor', solid: true });

    let y = levelH - 165;
    let row = 0;
    while (y > 230) {
      const isBottomZone = includeGiftsAtBottom && (levelH - y < 780);
      const platType = isBottomZone ? 'xmas_gift_block' : 'xmas_pine_branch';
      const platH = isBottomZone ? 34 : 26;

      if (row % 2 === 0) {
        // Dos plataformas laterales con hueco central
        platforms.push({ x: 65, y, w: 320, h: platH, type: platType, oneWay: true });
        platforms.push({ x: 575, y: y - 18, w: 320, h: platH, type: platType, oneWay: true });
      } else {
        // Plataforma central amplia + escalón lateral
        platforms.push({ x: 290, y, w: 380, h: platH, type: platType, oneWay: true });
        const sideX = (row % 4 === 1) ? 55 : 715;
        platforms.push({ x: sideX, y: y - 22, w: 190, h: platH, type: 'xmas_pine_branch', oneWay: true });
      }
      y -= stepY;
      row++;
    }

    // Plataforma ancha superior donde espera el villano verde
    platforms.push({ x: 150, y: 155, w: 660, h: 28, type: 'xmas_pine_branch', oneWay: true });
    return platforms;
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
         FASE NAVIDEÑA 1: LA BASE DE REGALOS (Larga, escalada inicial)
      ================================================================= */
      1: {
        id: 1,
        icon: '🎁',
        shortName: 'Navidad 1: Base de Regalos',
        name: 'Navidad 1: La Torre de Regalos',
        isUnlocked: () => isStageUnlockedByDate(1),
        unlockLabel: () => formatUnlockLabel(1),

        build(charId, makeItemFn) {
          const levelH = 3400;
          const platforms = buildZigZagTower(levelH, 108, true);

          const collectibles = [];
          for (let i = 1; i < platforms.length - 1; i += 2) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 4 === 1));
          }

          const enemies = [
            { type: 'spider', x: 140, y: levelH - 273 - 24, w: 34, h: 24, minX: 75, maxX: 375, vx: 80, alive: true },
            { type: 'bee', x: 450, y: levelH - 720, w: 34, h: 24, minX: 220, maxX: 720, vx: 105, baseY: levelH - 720, flyAmp: 18, alive: true },
            { type: 'squirrel', x: 340, y: levelH - 1137 - 24, w: 36, h: 24, minX: 300, maxX: 650, vx: 95, alive: true },
            { type: 'pigeon', x: 520, y: levelH - 1680, w: 36, h: 24, minX: 180, maxX: 780, vx: 112, baseY: levelH - 1680, flyAmp: 20, alive: true },
            { type: 'spider', x: 610, y: levelH - 2235 - 24, w: 34, h: 24, minX: 585, maxX: 880, vx: 92, alive: true },
            { type: 'bee', x: 350, y: levelH - 2750, w: 34, h: 24, minX: 140, maxX: 800, vx: 118, baseY: levelH - 2750, flyAmp: 16, alive: true }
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
              y: 155,
              hp: 0, // En fases 1-3 solo lanza adornos y huye más arriba al llegar
              maxHp: 0,
              throwInterval: 2.35,
              projectiles: ['red'],
              isFinalBoss: false
            },
            goal: { x: 430, y: 75, w: 100, h: 80, type: 'xmas_stage_checkpoint' }
          };
        },

        getDialogue(charId) {
          const hero = charId === 'cat' ? 'Milo' : 'Toby';
          return [
            { speaker: 'Grinch', char: 'grinch', text: '¡Grrr! ¡Habéis subido muy rápido por los regalos, pero esto acaba de empezar!' },
            { speaker: hero, char: charId, text: '¡No escaparás! Seguimos subiendo hacia las ramas iluminadas.' }
          ];
        }
      },

      /* =================================================================
         FASE NAVIDEÑA 2: LAS RAMAS BAJAS Y LUCES (Más alta + bolas azules)
      ================================================================= */
      2: {
        id: 2,
        icon: '🎄',
        shortName: 'Navidad 2: Ramas Iluminadas',
        name: 'Navidad 2: Entre Luces y Piñas',
        isUnlocked: () => isStageUnlockedByDate(2),
        unlockLabel: () => formatUnlockLabel(2),

        build(charId, makeItemFn) {
          const levelH = 3900;
          const platforms = buildZigZagTower(levelH, 112, false);

          const collectibles = [];
          for (let i = 1; i < platforms.length - 1; i += 2) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 3 === 0));
          }

          const enemies = [
            { type: 'squirrel', x: 320, y: levelH - 277 - 24, w: 36, h: 24, minX: 300, maxX: 650, vx: 112, alive: true },
            { type: 'bee', x: 260, y: levelH - 680, w: 34, h: 24, minX: 120, maxX: 820, vx: 125, baseY: levelH - 680, flyAmp: 20, alive: true },
            { type: 'spider', x: 120, y: levelH - 1061 - 24, w: 34, h: 24, minX: 75, maxX: 375, vx: 105, alive: true },
            { type: 'pigeon', x: 640, y: levelH - 1520, w: 36, h: 24, minX: 160, maxX: 800, vx: 132, baseY: levelH - 1520, flyAmp: 22, alive: true },
            { type: 'squirrel', x: 360, y: levelH - 2069 - 24, w: 36, h: 24, minX: 300, maxX: 655, vx: 124, alive: true },
            { type: 'bee', x: 480, y: levelH - 2550, w: 34, h: 24, minX: 140, maxX: 820, vx: 135, baseY: levelH - 2550, flyAmp: 18, alive: true },
            { type: 'pigeon', x: 310, y: levelH - 3100, w: 36, h: 24, minX: 150, maxX: 790, vx: 138, baseY: levelH - 3100, flyAmp: 20, alive: true }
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
              y: 155,
              hp: 0,
              maxHp: 0,
              throwInterval: 1.95,
              projectiles: ['red', 'blue'],
              isFinalBoss: false
            },
            goal: { x: 430, y: 75, w: 100, h: 80, type: 'xmas_stage_checkpoint' }
          };
        },

        getDialogue(charId) {
          const partner = charId === 'cat' ? 'Toby' : 'Milo';
          const partnerChar = charId === 'cat' ? 'dog' : 'cat';
          return [
            { speaker: 'Grinch', char: 'grinch', text: '¡Bah! ¡Mis bolas heladas deberían haberos congelado las patas!' },
            { speaker: partner, char: partnerChar, text: '¡Cada vez estamos más alto! ¡Arriba espera el tramo más difícil!' }
          ];
        }
      },

      /* =================================================================
         FASE NAVIDEÑA 3: CAMPANAS Y VENTISCA (Muy larga y exigente)
      ================================================================= */
      3: {
        id: 3,
        icon: '❄️',
        shortName: 'Navidad 3: Tramo Nevado',
        name: 'Navidad 3: Las Ramas Altas de Nieve',
        isUnlocked: () => isStageUnlockedByDate(3),
        unlockLabel: () => formatUnlockLabel(3),

        build(charId, makeItemFn) {
          const levelH = 4450;
          const platforms = buildZigZagTower(levelH, 116, false);

          const collectibles = [];
          for (let i = 1; i < platforms.length - 1; i += 2) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 3 === 1));
          }

          const enemies = [
            { type: 'bee', x: 220, y: levelH - 420, w: 34, h: 24, minX: 100, maxX: 840, vx: 138, baseY: levelH - 420, flyAmp: 20, alive: true },
            { type: 'squirrel', x: 350, y: levelH - 769 - 24, w: 36, h: 24, minX: 300, maxX: 660, vx: 132, alive: true },
            { type: 'pigeon', x: 650, y: levelH - 1260, w: 36, h: 24, minX: 130, maxX: 820, vx: 144, baseY: levelH - 1260, flyAmp: 22, alive: true },
            { type: 'spider', x: 610, y: levelH - 1697 - 24, w: 34, h: 24, minX: 585, maxX: 885, vx: 120, alive: true },
            { type: 'bee', x: 320, y: levelH - 2200, w: 34, h: 24, minX: 110, maxX: 830, vx: 148, baseY: levelH - 2200, flyAmp: 22, alive: true },
            { type: 'squirrel', x: 340, y: levelH - 2625 - 24, w: 36, h: 24, minX: 300, maxX: 660, vx: 138, alive: true },
            { type: 'pigeon', x: 540, y: levelH - 3150, w: 36, h: 24, minX: 120, maxX: 830, vx: 150, baseY: levelH - 3150, flyAmp: 20, alive: true },
            { type: 'bee', x: 280, y: levelH - 3750, w: 34, h: 24, minX: 120, maxX: 820, vx: 155, baseY: levelH - 3750, flyAmp: 18, alive: true }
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
              throwInterval: 1.62,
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
      ================================================================= */
      4: {
        id: 4,
        icon: '⭐',
        shortName: 'Navidad 4: La Cima Final',
        name: 'Navidad 4: Duelo por la Estrella',
        isUnlocked: () => isStageUnlockedByDate(4),
        unlockLabel: () => formatUnlockLabel(4),

        build(charId, makeItemFn) {
          const levelH = 3200;
          const platforms = buildZigZagTower(levelH, 114, false);

          // Añadimos dos ramas de apoyo en la arena del jefe final (y = 285) para facilitar el salto sobre regalos
          platforms.push({ x: 120, y: 285, w: 220, h: 24, type: 'xmas_pine_branch', oneWay: true });
          platforms.push({ x: 620, y: 285, w: 220, h: 24, type: 'xmas_pine_branch', oneWay: true });

          const collectibles = [];
          for (let i = 1; i < platforms.length - 3; i += 2) {
            const p = platforms[i];
            collectibles.push(makeItemFn(charId, p.x + p.w / 2, p.y - 26, i % 3 === 0));
          }

          const enemies = [
            { type: 'bee', x: 300, y: levelH - 520, w: 34, h: 24, minX: 120, maxX: 820, vx: 145, baseY: levelH - 520, flyAmp: 20, alive: true },
            { type: 'squirrel', x: 340, y: levelH - 993 - 24, w: 36, h: 24, minX: 300, maxX: 660, vx: 138, alive: true },
            { type: 'pigeon', x: 540, y: levelH - 1520, w: 36, h: 24, minX: 130, maxX: 820, vx: 148, baseY: levelH - 1520, flyAmp: 20, alive: true },
            { type: 'bee', x: 420, y: levelH - 2100, w: 34, h: 24, minX: 140, maxX: 800, vx: 152, baseY: levelH - 2100, flyAmp: 18, alive: true }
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
              y: 155,
              hp: 3,
              maxHp: 3,
              throwInterval: 1.75,
              // Lanza bolas rojas/azules y cada 3 lanzamientos suelta un regalo dorado devolvible
              projectiles: ['red', 'blue', 'counter_gift'],
              isFinalBoss: true
            },
            goal: { x: 430, y: 65, w: 100, h: 90, type: 'christmas_tree_star' }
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
