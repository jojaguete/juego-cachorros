'use strict';

window.GAME_LEVELS = window.GAME_LEVELS || {};

window.GAME_LEVELS[1] = {
  id: 1,
  icon: '🏠',
  shortName: 'Nivel 1: El Salón',
  name: 'Nivel 1: El Salón de Casa',

  build(charId, makeItemFn, FLOOR_Y) {
    const levelWidth = 3420;

    const platforms = [
      { x: 0, y: FLOOR_Y, w: levelWidth, h: 80, type: 'floor', solid: true },
      { x: 430, y: 400, w: 52, h: 68, type: 'sofa_arm', oneWay: true },
      { x: 482, y: 410, w: 230, h: 58, type: 'sofa_seat', oneWay: true },
      { x: 712, y: 400, w: 52, h: 68, type: 'sofa_arm', oneWay: true },
      { x: 465, y: 334, w: 265, h: 24, type: 'sofa_back', oneWay: true },
      { x: 930, y: 398, w: 230, h: 37, type: 'coffee_table', solid: true, label: '↓ Agáchate' },
      { x: 1270, y: 240, w: 210, h: 195, type: 'tv_cabinet', solid: true, label: '↓ Pasa por debajo' },
      { x: 1620, y: 385, w: 170, h: 18, type: 'shelf', oneWay: true },
      { x: 1710, y: 300, w: 190, h: 18, type: 'shelf', oneWay: true },
      { x: 1610, y: 215, w: 210, h: 18, type: 'shelf', oneWay: true },
      { x: 1860, y: 245, w: 150, h: 18, type: 'shelf', oneWay: true },
      { x: 2075, y: 375, w: 110, h: 18, type: 'side_table', oneWay: true },
      { x: 2215, y: 270, w: 115, h: 22, type: 'lamp_shade', oneWay: true },
      { x: 2440, y: 398, w: 220, h: 37, type: 'bench', solid: true },
      { x: 2470, y: 305, w: 160, h: 18, type: 'shelf', oneWay: true }
    ];

    const collectibles = [
      makeItemFn(charId, 220, 430, false),
      makeItemFn(charId, 280, 430, false),
      makeItemFn(charId, 340, 385, true),
      makeItemFn(charId, 535, 375, false),
      makeItemFn(charId, 600, 375, false),
      makeItemFn(charId, 595, 295, true),
      makeItemFn(charId, 990, 448, false),
      makeItemFn(charId, 1045, 448, true),
      makeItemFn(charId, 1100, 448, false),
      makeItemFn(charId, 1045, 360, false),
      makeItemFn(charId, 1335, 448, false),
      makeItemFn(charId, 1395, 448, true),
      makeItemFn(charId, 1690, 350, false),
      makeItemFn(charId, 1800, 265, false),
      makeItemFn(charId, 1705, 175, true),
      makeItemFn(charId, 1930, 210, false),
      makeItemFn(charId, 2130, 340, false),
      makeItemFn(charId, 2272, 232, true),
      makeItemFn(charId, 2510, 448, false),
      makeItemFn(charId, 2580, 448, false),
      makeItemFn(charId, 2550, 268, true),
      makeItemFn(charId, 2770, 430, false)
    ];

    const enemies = [
      { type: 'beetle', x: 350, y: FLOOR_Y - 22, w: 34, h: 22, minX: 240, maxX: 420, vx: 68, alive: true },
      { type: 'spider', x: 560, y: 334 - 24, w: 34, h: 24, minX: 475, maxX: 720, vx: 82, alive: true },
      { type: 'beetle', x: 840, y: FLOOR_Y - 22, w: 34, h: 22, minX: 770, maxX: 915, vx: 75, alive: true },
      { type: 'beetle', x: 1030, y: 398 - 22, w: 34, h: 22, minX: 940, maxX: 1145, vx: 72, alive: true },
      { type: 'spider', x: 1540, y: FLOOR_Y - 24, w: 34, h: 24, minX: 1490, maxX: 1660, vx: 88, alive: true },
      { type: 'spider', x: 1750, y: 300 - 24, w: 34, h: 24, minX: 1715, maxX: 1890, vx: 78, alive: true },
      { type: 'beetle', x: 1960, y: FLOOR_Y - 22, w: 34, h: 22, minX: 1800, maxX: 2150, vx: 92, alive: true },
      { type: 'spider', x: 2330, y: FLOOR_Y - 24, w: 34, h: 24, minX: 2220, maxX: 2425, vx: 95, alive: true },
      { type: 'beetle', x: 2540, y: 398 - 22, w: 34, h: 22, minX: 2450, maxX: 2650, vx: 80, alive: true },
      { type: 'spider', x: 2740, y: FLOOR_Y - 24, w: 34, h: 24, minX: 2675, maxX: 2860, vx: 98, alive: true }
    ];

    return {
      id: 1,
      theme: 'living_room',
      shortName: this.shortName,
      name: this.name,
      width: levelWidth,
      platforms,
      collectibles,
      enemies,
      goal: { x: 2945, y: FLOOR_Y - 140, w: 95, h: 140, type: 'garden_door' }
    };
  },

  getDialogue(playedCharId) {
    if (playedCharId === 'cat') {
      return [
        { speaker: 'Toby', char: 'dog', text: '¡Guau, Milo! ¡Lo conseguiste! Te vi saltar por encima de toda la estantería.' },
        { speaker: 'Milo', char: 'cat', text: '¡Miau! El salón estaba lleno de escarabajos y arañas, pero ninguno pudo conmigo.' },
        { speaker: 'Toby', char: 'dog', text: 'He oído a nuestros dueños cerca de la puerta del jardín. ¡Mira, está entreabierta!' },
        { speaker: 'Milo', char: 'cat', text: '¡Genial! Vamos juntos hacia el jardín. La próxima fase será aún más emocionante.' }
      ];
    }
    return [
      { speaker: 'Milo', char: 'cat', text: '¡Miau, Toby! ¡Qué velocidad! Has cruzado todo el salón en un abrir y cerrar de ojos.' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! Me agaché por debajo de los muebles y aplasté a todos esos bichos molestos.' },
      { speaker: 'Milo', char: 'cat', text: '¡Mira la puerta de cristal! Da directamente al jardín y se huele el césped fresco.' },
      { speaker: 'Toby', char: 'dog', text: '¡En marcha, hermano! Vamos a explorar el jardín en la siguiente aventura.' }
    ];
  }
};