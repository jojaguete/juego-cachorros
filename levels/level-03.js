'use strict';

window.GAME_LEVELS = window.GAME_LEVELS || {};

window.GAME_LEVELS[3] = {
  id: 3,
  icon: '🏙️',
  shortName: 'Nivel 3: La Calle',
  name: 'Nivel 3: La Avenida de la Ciudad',

  build(charId, makeItemFn, FLOOR_Y) {
    const levelWidth = 5300;

    const platforms = [
      { x: 0, y: FLOOR_Y, w: levelWidth, h: 80, type: 'street_floor', solid: true },

      // 1. Boca de incendios y banco urbano
      { x: 360, y: 418, w: 46, h: 50, type: 'hydrant', solid: true },
      { x: 495, y: 398, w: 155, h: 18, type: 'street_bench', oneWay: true },

      // 2. Coche aparcado (hueco de 33px debajo -> agacharse bajo los bajos del coche)
      { x: 790, y: 360, w: 265, h: 75, type: 'parked_car', solid: true, label: '↓ Agáchate bajo el coche' },

      // 3. Kiosco y toldos de tiendas en altura (ideal para Milo)
      { x: 1185, y: 392, w: 145, h: 18, type: 'awning', oneWay: true },
      { x: 1385, y: 300, w: 165, h: 18, type: 'awning', oneWay: true },
      { x: 1210, y: 210, w: 155, h: 18, type: 'awning', oneWay: true },
      { x: 1605, y: 255, w: 150, h: 18, type: 'awning', oneWay: true },

      // 4. Cajas de reparto escalonadas (altura accesible para Toby y Milo)
      { x: 1890, y: 414, w: 72, h: 54, type: 'wood_crate', solid: true },
      { x: 2025, y: 360, w: 82, h: 108, type: 'wood_crate', solid: true },
      { x: 2170, y: 414, w: 72, h: 54, type: 'wood_crate', solid: true },

      // 5. Furgoneta de reparto (túnel bajo largo para agacharse)
      { x: 2390, y: 335, w: 290, h: 100, type: 'delivery_van', solid: true, label: '↓ Pasa por debajo' },
      { x: 2450, y: 245, w: 170, h: 18, type: 'awning', oneWay: true },

      // 6. Tramo de bancos y farolas hasta la entrada del parque
      { x: 2840, y: 398, w: 150, h: 18, type: 'street_bench', oneWay: true },
      { x: 3060, y: 315, w: 165, h: 18, type: 'awning', oneWay: true },
      { x: 3295, y: 398, w: 150, h: 18, type: 'street_bench', oneWay: true },

      // 7. Segundo coche aparcado y escalón final
      { x: 3610, y: 360, w: 255, h: 75, type: 'parked_car', solid: true, label: '↓ Agáchate' },
      { x: 3990, y: 414, w: 74, h: 54, type: 'wood_crate', solid: true },
      { x: 4130, y: 362, w: 80, h: 106, type: 'wood_crate', solid: true },
      { x: 4275, y: 414, w: 74, h: 54, type: 'wood_crate', solid: true },
      { x: 4460, y: 330, w: 165, h: 18, type: 'awning', oneWay: true }
    ];

    const collectibles = [
      makeItemFn(charId, 210, 432, false),
      makeItemFn(charId, 275, 432, false),
      makeItemFn(charId, 572, 360, false),
      makeItemFn(charId, 860, 448, false),
      makeItemFn(charId, 925, 448, true),
      makeItemFn(charId, 990, 448, false),
      makeItemFn(charId, 925, 320, false),
      makeItemFn(charId, 1255, 355, false),
      makeItemFn(charId, 1465, 262, false),
      makeItemFn(charId, 1285, 172, true),
      makeItemFn(charId, 1680, 218, true),
      makeItemFn(charId, 2065, 322, true),
      makeItemFn(charId, 2460, 448, false),
      makeItemFn(charId, 2535, 448, true),
      makeItemFn(charId, 2610, 448, false),
      makeItemFn(charId, 2535, 208, true),
      makeItemFn(charId, 2915, 360, false),
      makeItemFn(charId, 3142, 278, true),
      makeItemFn(charId, 3370, 360, false),
      makeItemFn(charId, 3680, 448, false),
      makeItemFn(charId, 3780, 448, true),
      makeItemFn(charId, 4170, 324, true),
      makeItemFn(charId, 4542, 292, true),
      makeItemFn(charId, 4710, 432, false)
    ];

    const enemies = [
      { type: 'mouse', x: 480, y: FLOOR_Y - 20, w: 36, h: 20, minX: 415, maxX: 765, vx: 118, alive: true },
      { type: 'pigeon', x: 880, y: 285, w: 36, h: 24, minX: 780, maxX: 1080, vx: 98, baseY: 285, flyAmp: 16, alive: true },
      { type: 'beetle', x: 1320, y: FLOOR_Y - 22, w: 34, h: 22, minX: 1120, maxX: 1580, vx: 86, alive: true },
      { type: 'pigeon', x: 1520, y: 195, w: 36, h: 24, minX: 1390, maxX: 1750, vx: 112, baseY: 195, flyAmp: 18, alive: true },
      { type: 'mouse', x: 1740, y: FLOOR_Y - 20, w: 36, h: 20, minX: 1600, maxX: 1875, vx: 125, alive: true },
      { type: 'pigeon', x: 2510, y: 205, w: 36, h: 24, minX: 2380, maxX: 2700, vx: 115, baseY: 205, flyAmp: 16, alive: true },
      { type: 'mouse', x: 2950, y: FLOOR_Y - 20, w: 36, h: 20, minX: 2730, maxX: 3250, vx: 130, alive: true },
      { type: 'pigeon', x: 3220, y: 265, w: 36, h: 24, minX: 3050, maxX: 3480, vx: 108, baseY: 265, flyAmp: 20, alive: true },
      { type: 'beetle', x: 3720, y: FLOOR_Y - 22, w: 34, h: 22, minX: 3500, maxX: 3965, vx: 95, alive: true },
      { type: 'mouse', x: 4460, y: FLOOR_Y - 20, w: 36, h: 20, minX: 4360, maxX: 4740, vx: 132, alive: true }
    ];

    return {
      id: 3,
      theme: 'street',
      shortName: this.shortName,
      name: this.name,
      width: levelWidth,
      platforms,
      collectibles,
      enemies,
      goal: { x: 4820, y: FLOOR_Y - 140, w: 98, h: 140, type: 'park_arch' }
    };
  },

  getDialogue(playedCharId) {
    if (playedCharId === 'cat') {
      return [
        { speaker: 'Toby', char: 'dog', text: '¡Guau, Milo! ¡Saltaste de toldo en toldo como un auténtico acróbata urbano!' },
        { speaker: 'Milo', char: 'cat', text: '¡Miau! Esos ratones corrían muchísimo, pero ninguno pudo escaparse.' },
        { speaker: 'Toby', char: 'dog', text: '¡Olfatea el aire! El rastro de nuestro dueño entra directo por aquel arco hacia el parque.' },
        { speaker: 'Milo', char: 'cat', text: '¡Vamos hacia el parque! Seguro que ha cruzado por la zona de juegos.' }
      ];
    }
    return [
      { speaker: 'Milo', char: 'cat', text: '¡Miau, Toby! ¡Has corrido por toda la avenida más rápido que los coches aparcados!' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! Me deslicé por debajo de la furgoneta y no perdí su rastro ni un segundo.' },
      { speaker: 'Milo', char: 'cat', text: '¡Mira ese arco verde al final de la acera! Lleva directo al parque central.' },
      { speaker: 'Toby', char: 'dog', text: '¡En marcha, hermano! Ya casi lo alcanzamos en el parque.' }
    ];
  }
};