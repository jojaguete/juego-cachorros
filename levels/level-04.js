'use strict';

window.GAME_LEVELS = window.GAME_LEVELS || {};

window.GAME_LEVELS[4] = {
  id: 4,
  icon: '🏞️',
  shortName: 'Nivel 4: El Parque',
  name: 'Nivel 4: El Parque Central',

  build(charId, makeItemFn, FLOOR_Y) {
    const levelWidth = 5550;

    const platforms = [
      { x: 0, y: FLOOR_Y, w: levelWidth, h: 80, type: 'grass_floor', solid: true },

      // 1. Zona de juego infantil: escalones de tobogán
      { x: 360, y: 415, w: 80, h: 53, type: 'play_step', solid: true },
      { x: 495, y: 362, w: 90, h: 106, type: 'play_step', solid: true },
      { x: 645, y: 310, w: 120, h: 158, type: 'slide_top', solid: true },
      { x: 765, y: 390, w: 85, h: 78, type: 'play_step', solid: true },

      // 2. Túnel de arbustos del parque (agacharse)
      { x: 990, y: 368, w: 265, h: 67, type: 'hedge_tunnel', solid: true, label: '↓ Agáchate bajo el seto' },
      { x: 1040, y: 280, w: 165, h: 18, type: 'tree_branch', oneWay: true },

      // 3. Fuente del parque multinivel
      { x: 1410, y: 410, w: 230, h: 58, type: 'fountain_base', oneWay: true },
      { x: 1465, y: 335, w: 120, h: 20, type: 'fountain_tier', oneWay: true },

      // 4. Bosque de árboles conectados en altura
      { x: 1780, y: 375, w: 165, h: 20, type: 'tree_branch', oneWay: true },
      { x: 1920, y: 285, w: 185, h: 20, type: 'tree_branch', oneWay: true },
      { x: 2145, y: 210, w: 190, h: 20, type: 'tree_branch', oneWay: true },
      { x: 2380, y: 275, w: 175, h: 20, type: 'tree_branch', oneWay: true },
      { x: 2600, y: 365, w: 165, h: 20, type: 'tree_branch', oneWay: true },

      // 5. Doble túnel de pérgola de madera del parque
      { x: 2910, y: 396, w: 230, h: 39, type: 'wood_pergola', solid: true, label: '↓ Agáchate' },
      { x: 3250, y: 396, w: 230, h: 39, type: 'wood_pergola', solid: true, label: '↓ Sigue agachado' },
      { x: 3090, y: 300, w: 210, h: 18, type: 'garden_bench', oneWay: true },

      // 6. Segunda zona de toboganes y bancos antes de la estación
      { x: 3640, y: 414, w: 80, h: 54, type: 'play_step', solid: true },
      { x: 3775, y: 360, w: 95, h: 108, type: 'slide_top', solid: true },
      { x: 3870, y: 414, w: 80, h: 54, type: 'play_step', solid: true },

      { x: 4110, y: 375, w: 165, h: 20, type: 'tree_branch', oneWay: true },
      { x: 4250, y: 280, w: 185, h: 20, type: 'tree_branch', oneWay: true },
      { x: 4480, y: 355, w: 165, h: 20, type: 'tree_branch', oneWay: true },

      // 7. Último seto bajo antes de la estación
      { x: 4790, y: 370, w: 240, h: 65, type: 'hedge_tunnel', solid: true, label: '↓ Túnel final' }
    ];

    const collectibles = [
      makeItemFn(charId, 210, 432, false),
      makeItemFn(charId, 275, 432, false),
      makeItemFn(charId, 400, 378, false),
      makeItemFn(charId, 540, 325, false),
      makeItemFn(charId, 705, 270, true),
      makeItemFn(charId, 1060, 448, false),
      makeItemFn(charId, 1125, 448, true),
      makeItemFn(charId, 1190, 448, false),
      makeItemFn(charId, 1122, 242, true),
      makeItemFn(charId, 1525, 298, true),
      makeItemFn(charId, 1860, 338, false),
      makeItemFn(charId, 2010, 248, false),
      makeItemFn(charId, 2240, 172, true),
      makeItemFn(charId, 2465, 238, false),
      makeItemFn(charId, 2680, 328, false),
      makeItemFn(charId, 2980, 448, false),
      makeItemFn(charId, 3350, 448, false),
      makeItemFn(charId, 3195, 262, true),
      makeItemFn(charId, 3822, 322, true),
      makeItemFn(charId, 4342, 242, true),
      makeItemFn(charId, 4562, 318, false),
      makeItemFn(charId, 4870, 448, false),
      makeItemFn(charId, 4960, 448, true),
      makeItemFn(charId, 5110, 432, false)
    ];

    const enemies = [
      { type: 'squirrel', x: 300, y: FLOOR_Y - 24, w: 36, h: 24, minX: 200, maxX: 350, vx: 112, alive: true },
      { type: 'bee', x: 890, y: 295, w: 34, h: 24, minX: 820, maxX: 1050, vx: 115, baseY: 295, flyAmp: 18, alive: true },
      { type: 'snail', x: 1320, y: FLOOR_Y - 24, w: 36, h: 24, minX: 1265, maxX: 1690, vx: 75, alive: true },
      { type: 'squirrel', x: 2000, y: 285 - 24, w: 36, h: 24, minX: 1925, maxX: 2100, vx: 105, alive: true },
      { type: 'bee', x: 2220, y: 170, w: 34, h: 24, minX: 2080, maxX: 2460, vx: 122, baseY: 170, flyAmp: 16, alive: true },
      { type: 'squirrel', x: 2450, y: FLOOR_Y - 24, w: 36, h: 24, minX: 2150, maxX: 2850, vx: 128, alive: true },
      { type: 'beetle', x: 3180, y: FLOOR_Y - 22, w: 34, h: 22, minX: 3145, maxX: 3245, vx: 76, alive: true },
      { type: 'bee', x: 3550, y: 310, w: 34, h: 24, minX: 3490, maxX: 3750, vx: 118, baseY: 310, flyAmp: 20, alive: true },
      { type: 'squirrel', x: 4320, y: 280 - 24, w: 36, h: 24, minX: 4255, maxX: 4430, vx: 110, alive: true },
      { type: 'bee', x: 4680, y: 290, w: 34, h: 24, minX: 4550, maxX: 4850, vx: 125, baseY: 290, flyAmp: 16, alive: true },
      { type: 'squirrel', x: 5080, y: FLOOR_Y - 24, w: 36, h: 24, minX: 5040, maxX: 5175, vx: 115, alive: true }
    ];

    return {
      id: 4,
      theme: 'park',
      shortName: this.shortName,
      name: this.name,
      width: levelWidth,
      platforms,
      collectibles,
      enemies,
      goal: { x: 5200, y: FLOOR_Y - 140, w: 98, h: 140, type: 'station_entrance' }
    };
  },

  getDialogue(playedCharId) {
    if (playedCharId === 'cat') {
      return [
        { speaker: 'Toby', char: 'dog', text: '¡Guau, Milo! ¡Ni las ardillas más rápidas del parque pudieron seguirte el ritmo!' },
        { speaker: 'Milo', char: 'cat', text: '¡Miau! Desde la copa más alta vi la entrada de la estación de tren al otro lado del parque.' },
        { speaker: 'Toby', char: 'dog', text: '¡Nuestro dueño está ahí mismo esperando el tren! ¡Vamos a darle su gorra antes de que suba!' },
        { speaker: 'Milo', char: 'cat', text: '¡Última etapa, Toby! ¡A por el andén de la estación!' }
      ];
    }
    return [
      { speaker: 'Milo', char: 'cat', text: '¡Miau, Toby! ¡Cruzaste la fuente, los toboganes y todos los túneles sin frenar!' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! ¡Su rastro termina justo en la entrada de aquella estación de tren!' },
      { speaker: 'Milo', char: 'cat', text: '¡Todavía estamos a tiempo de alcanzarlo en el andén y entregarle su gorra!' },
      { speaker: 'Toby', char: 'dog', text: '¡Vamos juntos a por el gran final en la estación!' }
    ];
  }
};