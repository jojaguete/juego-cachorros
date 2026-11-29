'use strict';

window.GAME_LEVELS = window.GAME_LEVELS || {};

window.GAME_LEVELS[2] = {
  id: 2,
  icon: '🌿',
  shortName: 'Nivel 2: El Jardín',
  name: 'Nivel 2: El Jardín Soleado',

  build(charId, makeItemFn, FLOOR_Y) {
    // Jardín ampliado con doble zona (Jardín delantero + Huerto trasero) y alturas accesibles para Toby y Milo
    const levelWidth = 5100;

    const platforms = [
      { x: 0, y: FLOOR_Y, w: levelWidth, h: 80, type: 'grass_floor', solid: true },

      // --- TRAMO 1: MACETAS ESCALONADAS (escalones de 50-55px: Toby sube y baja sin encerrarse) ---
      { x: 370, y: 416, w: 82, h: 52, type: 'pot', solid: true },
      { x: 515, y: 365, w: 88, h: 103, type: 'pot', solid: true },
      { x: 665, y: 315, w: 95, h: 153, type: 'pot', solid: true },

      // --- TRAMO 2: SETO BAJO PARA PASAR AGACHADO ---
      { x: 890, y: 368, w: 250, h: 67, type: 'hedge_tunnel', solid: true, label: '↓ Agáchate bajo el seto' },

      // --- TRAMO 3: CASETA DE TOBY CON ESCALONES A AMBOS LADOS (nunca te quedas atrapado) ---
      { x: 1265, y: 404, w: 66, h: 64, type: 'wood_crate', solid: true },
      { x: 1331, y: 342, w: 175, h: 126, type: 'doghouse', solid: true },
      { x: 1506, y: 404, w: 66, h: 64, type: 'wood_crate', solid: true },

      // --- TRAMO 4: GRAN ÁRBOL DE RAMAS ATRAVESABLES (oneWay: true) ---
      { x: 1680, y: 375, w: 165, h: 20, type: 'tree_branch', oneWay: true },
      { x: 1790, y: 285, w: 190, h: 20, type: 'tree_branch', oneWay: true },
      { x: 1675, y: 198, w: 185, h: 20, type: 'tree_branch', oneWay: true },
      { x: 2000, y: 240, w: 175, h: 20, type: 'tree_branch', oneWay: true },

      // --- TRAMO 5: BANCOS SOBRE EL ESTANQUE ---
      { x: 2270, y: 412, w: 135, h: 18, type: 'garden_bench', oneWay: true },
      { x: 2455, y: 360, w: 140, h: 18, type: 'garden_bench', oneWay: true },
      { x: 2645, y: 412, w: 135, h: 18, type: 'garden_bench', oneWay: true },

      // --- TRAMO 6: ZONA DEL HUERTO Y SEGUNDO TÚNEL DE PÉRGOLA ---
      { x: 2910, y: 396, w: 240, h: 39, type: 'wood_pergola', solid: true, label: '↓ Agáchate' },
      { x: 2945, y: 305, w: 170, h: 18, type: 'tree_branch', oneWay: true },

      // --- TRAMO 7: CAJAS DEL HUERTO Y SEGUNDO ÁRBOL ANTES DE LA VERJA ---
      { x: 3290, y: 414, w: 74, h: 54, type: 'wood_crate', solid: true },
      { x: 3425, y: 362, w: 80, h: 106, type: 'wood_crate', solid: true },
      { x: 3565, y: 414, w: 74, h: 54, type: 'wood_crate', solid: true },

      { x: 3760, y: 375, w: 165, h: 20, type: 'tree_branch', oneWay: true },
      { x: 3890, y: 280, w: 185, h: 20, type: 'tree_branch', oneWay: true },
      { x: 3770, y: 190, w: 175, h: 20, type: 'tree_branch', oneWay: true },

      // --- TRAMO 8: ÚLTIMO SETO BAJO ANTES DE LA VERJA DE LA CALLE ---
      { x: 4190, y: 372, w: 235, h: 63, type: 'hedge_tunnel', solid: true, label: '↓ Último túnel' },
      { x: 4230, y: 285, w: 155, h: 18, type: 'garden_bench', oneWay: true }
    ];

    const collectibles = [
      // Inicio
      makeItemFn(charId, 210, 432, false),
      makeItemFn(charId, 275, 432, false),
      // Macetas
      makeItemFn(charId, 411, 380, false),
      makeItemFn(charId, 559, 328, false),
      makeItemFn(charId, 712, 275, true),
      // Seto 1
      makeItemFn(charId, 955, 448, false),
      makeItemFn(charId, 1015, 448, true),
      makeItemFn(charId, 1075, 448, false),
      makeItemFn(charId, 1015, 330, false),
      // Caseta
      makeItemFn(charId, 1418, 304, true),
      // Árbol 1
      makeItemFn(charId, 1760, 338, false),
      makeItemFn(charId, 1885, 248, false),
      makeItemFn(charId, 1765, 158, true),
      makeItemFn(charId, 2085, 202, true),
      // Estanque
      makeItemFn(charId, 2337, 375, false),
      makeItemFn(charId, 2525, 322, true),
      makeItemFn(charId, 2712, 375, false),
      // Pérgola
      makeItemFn(charId, 2980, 448, false),
      makeItemFn(charId, 3075, 448, false),
      makeItemFn(charId, 3030, 268, true),
      // Huerto y Árbol 2
      makeItemFn(charId, 3465, 324, true),
      makeItemFn(charId, 3840, 338, false),
      makeItemFn(charId, 3980, 242, false),
      makeItemFn(charId, 3855, 152, true),
      // Recta final
      makeItemFn(charId, 4265, 448, false),
      makeItemFn(charId, 4355, 448, true),
      makeItemFn(charId, 4305, 248, true),
      makeItemFn(charId, 4500, 432, false)
    ];

    const enemies = [
      { type: 'snail', x: 300, y: FLOOR_Y - 24, w: 36, h: 24, minX: 200, maxX: 360, vx: 58, alive: true },
      { type: 'bee', x: 600, y: 255, w: 34, h: 24, minX: 480, maxX: 760, vx: 95, baseY: 255, flyAmp: 15, alive: true },
      { type: 'beetle', x: 1000, y: 368 - 22, w: 34, h: 22, minX: 900, maxX: 1130, vx: 78, alive: true },
      { type: 'snail', x: 1190, y: FLOOR_Y - 24, w: 36, h: 24, minX: 1150, maxX: 1255, vx: 62, alive: true },
      { type: 'bee', x: 1740, y: 315, w: 34, h: 24, minX: 1640, maxX: 1920, vx: 105, baseY: 315, flyAmp: 18, alive: true },
      { type: 'spider', x: 1920, y: FLOOR_Y - 24, w: 34, h: 24, minX: 1700, maxX: 2120, vx: 96, alive: true },
      { type: 'bee', x: 2420, y: 300, w: 34, h: 24, minX: 2280, maxX: 2730, vx: 112, baseY: 300, flyAmp: 20, alive: true },
      { type: 'snail', x: 2520, y: FLOOR_Y - 24, w: 36, h: 24, minX: 2290, maxX: 2770, vx: 70, alive: true },
      { type: 'beetle', x: 3010, y: 396 - 22, w: 34, h: 22, minX: 2920, maxX: 3135, vx: 86, alive: true },
      { type: 'snail', x: 3680, y: FLOOR_Y - 24, w: 36, h: 24, minX: 3645, maxX: 3860, vx: 68, alive: true },
      { type: 'bee', x: 3860, y: 310, w: 34, h: 24, minX: 3740, maxX: 4060, vx: 110, baseY: 310, flyAmp: 18, alive: true },
      { type: 'spider', x: 4040, y: FLOOR_Y - 24, w: 34, h: 24, minX: 3920, maxX: 4175, vx: 102, alive: true },
      { type: 'beetle', x: 4290, y: 372 - 22, w: 34, h: 22, minX: 4200, maxX: 4415, vx: 88, alive: true }
    ];

    return {
      id: 2,
      theme: 'garden',
      shortName: this.shortName,
      name: this.name,
      width: levelWidth,
      platforms,
      collectibles,
      enemies,
      goal: { x: 4620, y: FLOOR_Y - 140, w: 98, h: 140, type: 'street_gate' }
    };
  },

  getDialogue(playedCharId) {
    if (playedCharId === 'cat') {
      return [
        { speaker: 'Toby', char: 'dog', text: '¡Increíble, Milo! ¡Has cruzado todo el jardín y el huerto esquivando todas esas abejas!' },
        { speaker: 'Milo', char: 'cat', text: '¡Miau! Desde la copa del árbol vi la verja del jardín. ¡Nuestro dueño acaba de salir hacia la calle!' },
        { speaker: 'Toby', char: 'dog', text: '¡Sigue su rastro con mi olfato! Todavía está muy cerca de la acera.' },
        { speaker: 'Milo', char: 'cat', text: '¡Vamos allá! La calle nos espera en el siguiente capítulo de nuestra aventura.' }
      ];
    }
    return [
      { speaker: 'Milo', char: 'cat', text: '¡Miau, Toby! ¡Cómo has corrido por el césped, el estanque y el huerto sin detenerte!' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! Ni los caracoles ni las abejas pudieron frenarme. ¡Y ya huelo la pista de nuestro dueño!' },
      { speaker: 'Milo', char: 'cat', text: '¡Mira la verja de madera que da a la calle! Está abierta de par en par.' },
      { speaker: 'Toby', char: 'dog', text: '¡No perdamos ni un segundo, Milo! Vamos juntos hacia la calle.' }
    ];
  }
};