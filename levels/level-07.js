'use strict';

window.GAME_LEVELS = window.GAME_LEVELS || {};

window.GAME_LEVELS[7] = {
  id: 7,
  icon: '🍊',
  shortName: 'Nivel 7: Sevilla Centro',
  name: 'Nivel 7: Persecución por Sevilla',

  build(charId, makeItemFn, FLOOR_Y) {
    const levelWidth = 7900;

    const platforms = [
      // =========================================================================
      // SUELOS DE SEVILLA (Con corte bajo la tirolina de La Giralda para caída)
      // =========================================================================
      { x: 0, y: FLOOR_Y, w: 3680, h: 80, type: 'seville_floor', solid: true },
      { x: 4460, y: FLOOR_Y, w: levelWidth - 4460, h: 80, type: 'seville_floor', solid: true },

      // =========================================================================
      // ACTO 1: SALIDA DE SANTA JUSTA Y PUZLE DE LOS AZULEJOS (x: 0 -> 960)
      // =========================================================================
      { x: 110, y: 365, w: 155, h: 18, type: 'station_bench', oneWay: true },
      { x: 345, y: 382, w: 220, h: 38, type: 'tapas_awning', solid: true, label: '↓ Agáchate (Azulejo 1)' },
      { x: 375, y: 275, w: 165, h: 18, type: 'seville_balcony', oneWay: true },
      { x: 605, y: 205, w: 160, h: 18, type: 'seville_balcony', oneWay: true },

      {
        x: 840, y: FLOOR_Y - 195, w: 96, h: 195,
        type: 'seville_gate', solid: true,
        puzzleGate: true,
        label: '🔒 🔵 → 🟡 → 🟠 (15s)'
      },

      // =========================================================================
      // ACTO 2A: RECORRIDO POR EL BARRIO DE SANTA CRUZ (x: 960 -> 3150)
      // =========================================================================
      { x: 1130, y: 396, w: 235, h: 39, type: 'wood_pergola', solid: true, label: '↓ Agáchate por el paseo' },
      { x: 1470, y: 350, w: 150, h: 118, type: 'orange_tree', oneWay: true },
      { x: 1695, y: 280, w: 150, h: 20, type: 'seville_balcony', oneWay: true },
      { x: 1920, y: 225, w: 195, h: 34, type: 'tapas_awning', oneWay: true },

      { x: 2220, y: 396, w: 225, h: 39, type: 'wood_pergola', solid: true, label: '↓ Pasa por debajo' },
      { x: 2515, y: 396, w: 225, h: 39, type: 'wood_pergola', solid: true, label: '↓ Sigue agachado' },
      { x: 2370, y: 295, w: 175, h: 30, type: 'tapas_awning', oneWay: true },
      { x: 2830, y: 340, w: 150, h: 128, type: 'orange_tree', oneWay: true },
      { x: 3045, y: 270, w: 145, h: 20, type: 'seville_balcony', oneWay: true },

      // =========================================================================
      // ACTO 2B: ESCALADA VERTICAL POR LA GIRALDA (x: 3175 -> 3700)
      // =========================================================================
      { x: 3250, y: 375, w: 195, h: 20, type: 'giralda_ledge', oneWay: true },
      { x: 3430, y: 280, w: 195, h: 20, type: 'giralda_ledge', oneWay: true },
      { x: 3240, y: 185, w: 200, h: 20, type: 'giralda_ledge', oneWay: true },
      { x: 3440, y: 90, w: 195, h: 20, type: 'giralda_ledge', oneWay: true },
      { x: 3245, y: -5, w: 200, h: 20, type: 'giralda_ledge', oneWay: true },
      { x: 3435, y: -100, w: 195, h: 20, type: 'giralda_ledge', oneWay: true },
      { x: 3240, y: -190, w: 200, h: 20, type: 'giralda_ledge', oneWay: true },
      { x: 3175, y: -275, w: 185, h: 20, type: 'giralda_ledge', oneWay: true },

      {
        x: 3395, y: -365, w: 295, h: 24,
        type: 'giralda_bell_balcony', solid: true
      },
      {
        x: 3475, y: -411, w: 130, h: 46,
        type: 'work_trampoline', solid: true, bounceVel: -775,
        label: '🎪 ¡Rebota a la tirolina!'
      },
      {
        x: 3620, y: -445, w: 56, h: 80,
        type: 'work_barrier_wall', solid: true
      },

      // Plataforma de recepción al aterrizar de la tirolina en el paseo del río
      { x: 4470, y: 345, w: 195, h: 22, type: 'seville_balcony', oneWay: true },

      // =========================================================================
      // ACTO 3A: TORRE DEL ORO (Paso bloqueado abajo + subida escalonada + lona)
      // =========================================================================
      // Verja cerrada en la base para obligar a escalar la Torre del Oro
      {
        x: 5025, y: FLOOR_Y - 195, w: 96, h: 195,
        type: 'seville_gate', solid: true
      },

      // Escalera alterna de cornisas (saltos de 86px, cómodos para Toby y Milo)
      { x: 4680, y: 382, w: 155, h: 20, type: 'torre_oro_ledge', oneWay: true },
      { x: 4855, y: 296, w: 155, h: 20, type: 'torre_oro_ledge', oneWay: true },
      { x: 4675, y: 210, w: 155, h: 20, type: 'torre_oro_ledge', oneWay: true },

      // Terraza amplia de impulso con lona elástica azul + valla de obra
      { x: 4760, y: 124, w: 235, h: 22, type: 'torre_oro_ledge', oneWay: true },
      {
        x: 4785, y: 78, w: 130, h: 46,
        type: 'work_trampoline', solid: true, bounceVel: -790,
        label: '🎪 ¡Salta a la cima!'
      },
      {
        x: 4935, y: 34, w: 50, h: 90,
        type: 'work_barrier_wall', solid: true
      },

      // Superficie en lo alto de la Torre del Oro a la que llegas tras rebotar
      {
        x: 5005, y: -35, w: 215, h: 22,
        type: 'torre_oro_top', solid: true,
        label: '🏰 Cima Torre del Oro'
      },

      // Cornisas de bajada por la derecha hacia el sprint de Plaza de España
      { x: 5215, y: 120, w: 165, h: 20, type: 'torre_oro_ledge', oneWay: true },
      { x: 5275, y: 275, w: 165, h: 20, type: 'torre_oro_ledge', oneWay: true },

      // =========================================================================
      // ACTO 3B: SPRINT FINAL POR LA PLAZA DE ESPAÑA (x: 5400 -> 7900)
      // =========================================================================
      { x: 5600, y: 375, w: 230, h: 22, type: 'plaza_bridge', oneWay: true },
      { x: 5940, y: 325, w: 240, h: 22, type: 'plaza_bridge', oneWay: true },
      { x: 6290, y: 375, w: 230, h: 22, type: 'plaza_bridge', oneWay: true },

      { x: 6650, y: 396, w: 245, h: 39, type: 'wood_pergola', solid: true, label: '↓ Agáchate en sprint' },
      { x: 6685, y: 295, w: 175, h: 20, type: 'plaza_bridge', oneWay: true },
      { x: 7020, y: 350, w: 230, h: 22, type: 'plaza_bridge', oneWay: true }
    ];

    // Puzle de los 3 azulejos en la salida de Santa Justa (Acto 1)
    const puzzle = {
      timeLimit: 15,
      sequence: ['blue', 'yellow', 'orange'],
      clueBoard: { x: 682, y: FLOOR_Y - 245 },
      switches: [
        { id: 'blue', color: 'blue', sprite: 'tile_switch_blue', x: 435, y: FLOOR_Y - 24, w: 48, h: 24, active: false },
        { id: 'yellow', color: 'yellow', sprite: 'tile_switch_yellow', x: 162, y: 365 - 24, w: 48, h: 24, active: false },
        { id: 'orange', color: 'orange', sprite: 'tile_switch_orange', x: 662, y: 205 - 24, w: 48, h: 24, active: false }
      ],
      penaltySpawns: [
        { type: 'pigeon', x: 310, y: 250, w: 34, h: 24, minX: 120, maxX: 680, vx: -135, baseY: 250, flyAmp: 16, alive: true },
        { type: 'mouse', x: 580, y: FLOOR_Y - 20, w: 36, h: 20, minX: 140, maxX: 790, vx: -145, alive: true }
      ]
    };

    // Tirolina de farolillos alineada con el rebote desde x = 3540 sobre la valla
    const ziplines = [
      {
        id: 'giralda_to_river',
        startX: 3665, startY: -560,
        endX: 4495, endY: 325,
        speed: 620,
        lanternColors: ['#ef4444', '#facc15', '#ffffff', '#22c55e']
      }
    ];

    // Monumentos completos
    const landmarks = [
      { sprite: 'giralda_tower', x: 3215, y: FLOOR_Y, w: 430, h: 980 },
      { sprite: 'torre_del_oro', x: 4875, y: FLOOR_Y, w: 390, h: 560 }
    ];

    const bgZones = [
      { fromX: 0, toX: 960, bg: 'station_santa_justa' },
      { fromX: 960, toX: 5400, bg: 'seville_street_bg' },
      { fromX: 5400, toX: levelWidth, bg: 'seville_plaza_bg' }
    ];

    const giraldaRespawn = { x: 3120, y: FLOOR_Y - 44 };

    const collectibles = [
      // Acto 1: Plaza de Santa Justa
      makeItemFn(charId, 185, 328, false),
      makeItemFn(charId, 410, 448, false),
      makeItemFn(charId, 505, 448, true),
      makeItemFn(charId, 455, 238, false),
      makeItemFn(charId, 685, 168, true),

      // Acto 2A: Barrio de Santa Cruz
      makeItemFn(charId, 1205, 448, false),
      makeItemFn(charId, 1295, 448, true),
      makeItemFn(charId, 1545, 310, true),
      makeItemFn(charId, 1770, 242, false),
      makeItemFn(charId, 2015, 188, true),
      makeItemFn(charId, 2320, 448, false),
      makeItemFn(charId, 2610, 448, false),
      makeItemFn(charId, 2450, 258, true),
      makeItemFn(charId, 2905, 302, true),

      // Acto 2B: Escalada a La Giralda y rastro en la tirolina
      makeItemFn(charId, 3345, 338, false),
      makeItemFn(charId, 3525, 242, false),
      makeItemFn(charId, 3340, 148, true),
      makeItemFn(charId, 3535, 52, false),
      makeItemFn(charId, 3345, -42, true),
      makeItemFn(charId, 3530, -138, false),
      makeItemFn(charId, 3265, -312, true),
      makeItemFn(charId, 3440, -402, false),
      makeItemFn(charId, 3820, -350, false),
      makeItemFn(charId, 4030, -140, true),
      makeItemFn(charId, 4240, 75, false),
      makeItemFn(charId, 4430, 260, true),

      // Acto 3: Torre del Oro (subida escalonada + salto a cima) y Sprint Plaza de España
      makeItemFn(charId, 4755, 345, false),
      makeItemFn(charId, 4930, 258, false),
      makeItemFn(charId, 4750, 172, true),
      makeItemFn(charId, 4950, -65, true),
      makeItemFn(charId, 5110, -72, true),
      makeItemFn(charId, 5295, 82, false),
      makeItemFn(charId, 5355, 238, false),
      makeItemFn(charId, 5715, 338, false),
      makeItemFn(charId, 6060, 288, true),
      makeItemFn(charId, 6405, 338, false),
      makeItemFn(charId, 6730, 448, false),
      makeItemFn(charId, 6825, 448, true),
      makeItemFn(charId, 6770, 258, true),
      makeItemFn(charId, 7135, 312, true)
    ];

    const enemies = [
      // Acto 1: Santa Justa
      { type: 'pigeon', x: 480, y: 215, w: 34, h: 24, minX: 280, maxX: 740, vx: 105, baseY: 215, flyAmp: 14, alive: true },

      // Acto 2A: Barrio de Santa Cruz
      { type: 'snail', x: 1050, y: FLOOR_Y - 24, w: 36, h: 24, minX: 980, maxX: 1120, vx: 65, alive: true },
      { type: 'bee', x: 1620, y: 240, w: 34, h: 24, minX: 1480, maxX: 1880, vx: 112, baseY: 240, flyAmp: 16, alive: true },
      { type: 'beetle', x: 2050, y: FLOOR_Y - 22, w: 34, h: 22, minX: 1880, maxX: 2200, vx: 90, alive: true },
      { type: 'pigeon', x: 2450, y: 245, w: 34, h: 24, minX: 2250, maxX: 2740, vx: 118, baseY: 245, flyAmp: 16, alive: true },
      { type: 'mouse', x: 2950, y: FLOOR_Y - 20, w: 36, h: 20, minX: 2750, maxX: 3150, vx: 128, alive: true },

      // Acto 2B: Escalada a La Giralda
      { type: 'pigeon', x: 3350, y: 140, w: 34, h: 24, minX: 3200, maxX: 3630, vx: 115, baseY: 140, flyAmp: 14, alive: true },
      { type: 'bee', x: 3420, y: -140, w: 34, h: 24, minX: 3210, maxX: 3630, vx: 120, baseY: -140, flyAmp: 15, alive: true },

      // Acto 3: Torre del Oro y Sprint largo en Plaza de España
      { type: 'pigeon', x: 5210, y: 75, w: 34, h: 24, minX: 5050, maxX: 5440, vx: 118, baseY: 75, flyAmp: 15, alive: true },
      { type: 'bee', x: 5780, y: 295, w: 34, h: 24, minX: 5580, maxX: 6180, vx: 132, baseY: 295, flyAmp: 18, alive: true },
      { type: 'snail', x: 5860, y: FLOOR_Y - 24, w: 36, h: 24, minX: 5520, maxX: 6220, vx: 82, alive: true },
      { type: 'pigeon', x: 6380, y: 310, w: 34, h: 24, minX: 6220, maxX: 6620, vx: 135, baseY: 310, flyAmp: 16, alive: true },
      { type: 'mouse', x: 6940, y: FLOOR_Y - 20, w: 36, h: 20, minX: 6905, maxX: 7240, vx: 142, alive: true },
      { type: 'bee', x: 7120, y: 290, w: 34, h: 24, minX: 6960, maxX: 7300, vx: 138, baseY: 290, flyAmp: 16, alive: true }
    ];

    return {
      id: 7,
      theme: 'seville_center',
      shortName: this.shortName,
      name: this.name,
      width: levelWidth,
      hasTrackPit: true,
      spawn: { x: 65, y: FLOOR_Y - 44 },
      giraldaRespawn,
      platforms,
      puzzle,
      ziplines,
      landmarks,
      bgZones,
      collectibles,
      enemies,
      goal: { x: 7420, y: FLOOR_Y - 125, w: 185, h: 125, type: 'seville_carriage' }
    };
  },

  getDialogue(playedCharId) {
    if (playedCharId === 'cat') {
      return [
        { speaker: 'Toby', char: 'dog', text: '¡Guau, Milo! ¡Menudo puzle de azulejos en la salida de Santa Justa y vaya escalada por La Giralda!' },
        { speaker: 'Milo', char: 'cat', text: '¡Miau! El rebote en la lona del campanario hasta la tirolina de farolillos fue espectacular.' },
        { speaker: 'Toby', char: 'dog', text: '¡Mira allí al fondo de la Plaza de España! Nuestro dueño acaba de subir a ese coche de caballos.' },
        { speaker: 'Milo', char: 'cat', text: '¡No lo perderemos! Ya hemos cruzado media Sevilla, sigamos su rastro en la próxima fase.' }
      ];
    }
    return [
      { speaker: 'Milo', char: 'cat', text: '¡Miau, Toby! ¡Abriste la verja de Santa Justa a tiempo y cruzaste toda Sevilla sin frenar!' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! Saltar hasta lo alto de la Torre del Oro y correr por los puentes de la Plaza de España ha sido una pasada.' },
      { speaker: 'Milo', char: 'cat', text: '¡Mira el coche de caballos! Nuestro dueño se aleja hacia el embarcadero del río Guadalquivir.' },
      { speaker: 'Toby', char: 'dog', text: '¡Cada vez estamos más cerca, hermano! En la siguiente fase lo alcanzaremos.' }
    ];
  }
};