'use strict';

window.GAME_LEVELS = window.GAME_LEVELS || {};

window.GAME_LEVELS[5] = {
  id: 5,
  icon: '🚂',
  shortName: 'Nivel 5: La Estación',
  name: 'Nivel 5: El Andén de Madrid-Atocha',

  build(charId, makeItemFn, FLOOR_Y) {
    const levelWidth = 5800;

    const platforms = [
      { x: 0, y: FLOOR_Y, w: levelWidth, h: 80, type: 'station_floor', solid: true },

      // 1. Torres de maletas escalonadas (altura accesible)
      { x: 360, y: 416, w: 78, h: 52, type: 'suitcase', solid: true },
      { x: 500, y: 364, w: 86, h: 104, type: 'suitcase', solid: true },
      { x: 650, y: 312, w: 94, h: 156, type: 'suitcase', solid: true },
      { x: 805, y: 364, w: 86, h: 104, type: 'suitcase', solid: true },
      { x: 950, y: 416, w: 78, h: 52, type: 'suitcase', solid: true },

      // 2. Carro de equipaje largo para pasar agachado
      { x: 1170, y: 375, w: 270, h: 60, type: 'luggage_cart', solid: true, label: '↓ Agáchate bajo el carro' },

      // 3. Bancos de espera y paneles informativos en altura
      { x: 1580, y: 398, w: 165, h: 18, type: 'station_bench', oneWay: true },
      { x: 1800, y: 305, w: 180, h: 18, type: 'station_sign', oneWay: true },
      { x: 1615, y: 215, w: 165, h: 18, type: 'station_sign', oneWay: true },
      { x: 2040, y: 245, w: 180, h: 18, type: 'station_sign', oneWay: true },

      // 4. Doble carro de equipaje (túnel largo)
      { x: 2370, y: 375, w: 240, h: 60, type: 'luggage_cart', solid: true, label: '↓ Agáchate' },
      { x: 2710, y: 375, w: 240, h: 60, type: 'luggage_cart', solid: true, label: '↓ Sigue agachado' },
      { x: 2540, y: 280, w: 240, h: 18, type: 'station_sign', oneWay: true },

      // 5. Pirámide de maletas de primera clase
      { x: 3110, y: 416, w: 80, h: 52, type: 'suitcase', solid: true },
      { x: 3255, y: 362, w: 88, h: 106, type: 'suitcase', solid: true },
      { x: 3410, y: 310, w: 96, h: 158, type: 'suitcase', solid: true },
      { x: 3570, y: 362, w: 88, h: 106, type: 'suitcase', solid: true },
      { x: 3720, y: 416, w: 80, h: 52, type: 'suitcase', solid: true },

      // 6. Última pasarela elevada y túnel antes del tren
      { x: 3960, y: 398, w: 165, h: 18, type: 'station_bench', oneWay: true },
      { x: 4190, y: 305, w: 185, h: 18, type: 'station_sign', oneWay: true },
      { x: 4440, y: 220, w: 185, h: 18, type: 'station_sign', oneWay: true },
      { x: 4720, y: 375, w: 275, h: 60, type: 'luggage_cart', solid: true, label: '↓ Último obstáculo' },
      { x: 4770, y: 285, w: 175, h: 18, type: 'station_sign', oneWay: true }
    ];

    const collectibles = [
      makeItemFn(charId, 210, 432, false),
      makeItemFn(charId, 275, 432, false),
      makeItemFn(charId, 399, 378, false),
      makeItemFn(charId, 543, 326, false),
      makeItemFn(charId, 697, 272, true),
      makeItemFn(charId, 1240, 448, false),
      makeItemFn(charId, 1310, 448, true),
      makeItemFn(charId, 1380, 448, false),
      makeItemFn(charId, 1662, 360, false),
      makeItemFn(charId, 1890, 268, false),
      makeItemFn(charId, 1697, 178, true),
      makeItemFn(charId, 2130, 208, true),
      makeItemFn(charId, 2450, 448, false),
      makeItemFn(charId, 2830, 448, false),
      makeItemFn(charId, 2660, 242, true),
      makeItemFn(charId, 3458, 270, true),
      makeItemFn(charId, 4042, 360, false),
      makeItemFn(charId, 4282, 268, false),
      makeItemFn(charId, 4532, 182, true),
      makeItemFn(charId, 4800, 448, false),
      makeItemFn(charId, 4920, 448, true),
      makeItemFn(charId, 4857, 248, true),
      makeItemFn(charId, 5130, 432, false),
      makeItemFn(charId, 5200, 432, true)
    ];

    const enemies = [
      { type: 'mouse', x: 290, y: FLOOR_Y - 20, w: 36, h: 20, minX: 200, maxX: 350, vx: 126, alive: true },
      { type: 'pigeon', x: 750, y: 245, w: 36, h: 24, minX: 600, maxX: 980, vx: 118, baseY: 245, flyAmp: 16, alive: true },
      { type: 'beetle', x: 1090, y: FLOOR_Y - 22, w: 34, h: 22, minX: 1035, maxX: 1160, vx: 88, alive: true },
      { type: 'pigeon', x: 1750, y: 240, w: 36, h: 24, minX: 1580, maxX: 2050, vx: 124, baseY: 240, flyAmp: 18, alive: true },
      { type: 'mouse', x: 2150, y: FLOOR_Y - 20, w: 36, h: 20, minX: 1850, maxX: 2350, vx: 136, alive: true },
      { type: 'beetle', x: 2640, y: FLOOR_Y - 22, w: 34, h: 22, minX: 2615, maxX: 2705, vx: 78, alive: true },
      { type: 'pigeon', x: 3350, y: 235, w: 36, h: 24, minX: 3150, maxX: 3680, vx: 128, baseY: 235, flyAmp: 18, alive: true },
      { type: 'mouse', x: 4050, y: FLOOR_Y - 20, w: 36, h: 20, minX: 3820, maxX: 4400, vx: 140, alive: true },
      { type: 'pigeon', x: 4520, y: 165, w: 36, h: 24, minX: 4320, maxX: 4760, vx: 130, baseY: 165, flyAmp: 15, alive: true },
      { type: 'mouse', x: 5060, y: FLOOR_Y - 20, w: 36, h: 20, minX: 5005, maxX: 5240, vx: 135, alive: true }
    ];

    return {
      id: 5,
      theme: 'station',
      shortName: this.shortName,
      name: this.name,
      width: levelWidth,
      platforms,
      collectibles,
      enemies,
      goal: { x: 5300, y: FLOOR_Y - 140, w: 125, h: 140, type: 'atocha_departure' }
    };
  },

  getDialogue(playedCharId) {
    const heroName = playedCharId === 'cat' ? 'Milo' : 'Toby';
    const partnerName = playedCharId === 'cat' ? 'Toby' : 'Milo';
    const partnerChar = playedCharId === 'cat' ? 'dog' : 'cat';

    return [
      { speaker: partnerName, char: partnerChar, text: `¡Corre, ${heroName}! ¡Estamos en Madrid-Puerta de Atocha, pero nuestro dueño acaba de subir al tren!` },
      { speaker: 'Dueño', char: 'owner', text: '¡Con el tiempo justo para coger el AVE rumbo a Sevilla-Santa Justa! ¡Qué viaje me espera!' },
      { speaker: 'Milo', char: 'cat', text: '¡Miau! No nos ha visto y el tren ya está arrancando. ¡Se va hacia Sevilla con todas sus maletas!' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! ¡No podemos dejarlo ir solo! Saltemos por los techos de los trenes hasta alcanzarlo en Sevilla.' }
    ];
  }
};