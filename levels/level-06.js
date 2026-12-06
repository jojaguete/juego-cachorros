'use strict';

window.GAME_LEVELS = window.GAME_LEVELS || {};

window.GAME_LEVELS[6] = {
  id: 6,
  icon: '🚄',
  shortName: 'Nivel 6: Persecución AVE',
  name: 'Nivel 6: Sobre los Trenes hacia Sevilla',

  build(charId, makeItemFn, FLOOR_Y) {
    const levelWidth = 7850;

    // Altura uniforme de techo para AVE e Iryo (y = 340, altura 128px)
    // Andén elevado de Sevilla-Santa Justa: y = 428
    const ROOF_Y = 340;
    const SANTA_JUSTA_PLATFORM_Y = 428;

    const platforms = [
      // === TRAMO 1: SALIDA DE MADRID-ATOCHA Y CAMPOS DE CASTILLA (0 - 2700) ===
      // Convoy 1: AVE de salida (vagón + cabina delantera)
      { x: 40, y: ROOF_Y, w: 320, h: 128, type: 'train_ave_vagon', solid: true },
      { x: 360, y: ROOF_Y, w: 310, h: 128, type: 'train_ave_pilot', solid: true },

      // Salto a Convoy 2: Iryo largo (cabina trasera + 2 vagones + cabina delantera)
      { x: 800, y: ROOF_Y, w: 310, h: 128, type: 'train_iryo_pilot', solid: true, flipX: true },
      { x: 1110, y: ROOF_Y, w: 320, h: 128, type: 'train_iryo_vagon', solid: true },
      { x: 1430, y: ROOF_Y, w: 320, h: 128, type: 'train_iryo_vagon', solid: true },
      { x: 1750, y: ROOF_Y, w: 310, h: 128, type: 'train_iryo_pilot', solid: true },
      { x: 1210, y: ROOF_Y - 34, w: 46, h: 34, type: 'railway_barrier', solid: true },
      { x: 1500, y: ROOF_Y - 86, w: 200, h: 52, type: 'railway_overhead', solid: true, label: '↓ Agáchate (Catenaria)' },

      // Salto a Convoy 3: Expreso AVE completo (cabina trasera + 2 vagones + cabina delantera)
      { x: 2210, y: ROOF_Y, w: 310, h: 128, type: 'train_ave_pilot', solid: true, flipX: true },
      { x: 2520, y: ROOF_Y, w: 320, h: 128, type: 'train_ave_vagon', solid: true },
      { x: 2840, y: ROOF_Y, w: 320, h: 128, type: 'train_ave_vagon', solid: true },
      { x: 3160, y: ROOF_Y, w: 310, h: 128, type: 'train_ave_pilot', solid: true },
      { x: 2610, y: ROOF_Y - 34, w: 46, h: 34, type: 'railway_barrier', solid: true },

      // === TRAMO 2: DESFILADERO DE DESPEÑAPERROS (2700 - 4650) ===
      { x: 2910, y: ROOF_Y - 86, w: 195, h: 52, type: 'railway_overhead', solid: true, label: '↓ ¡Túnel y catenaria!' },

      // Convoy 4: Tren Iryo completo de 4 piezas en Despeñaperros
      { x: 3610, y: ROOF_Y, w: 310, h: 128, type: 'train_iryo_pilot', solid: true, flipX: true },
      { x: 3920, y: ROOF_Y, w: 320, h: 128, type: 'train_iryo_vagon', solid: true },
      { x: 4240, y: ROOF_Y, w: 320, h: 128, type: 'train_iryo_vagon', solid: true },
      { x: 4560, y: ROOF_Y, w: 310, h: 128, type: 'train_iryo_pilot', solid: true },
      { x: 3980, y: ROOF_Y - 86, w: 205, h: 52, type: 'railway_overhead', solid: true, label: '↓ Agáchate rápido' },
      { x: 4360, y: ROOF_Y - 34, w: 46, h: 34, type: 'railway_barrier', solid: true },

      // === TRAMO 3: PUENTE SOBRE EL RÍO GUADALQUIVIR (4650 - 6550) ===
      // Convoy 5: AVE completo cruzando el puente del Guadalquivir
      { x: 5010, y: ROOF_Y, w: 310, h: 128, type: 'train_ave_pilot', solid: true, flipX: true },
      { x: 5320, y: ROOF_Y, w: 320, h: 128, type: 'train_ave_vagon', solid: true },
      { x: 5640, y: ROOF_Y, w: 310, h: 128, type: 'train_ave_pilot', solid: true },
      { x: 5420, y: ROOF_Y - 34, w: 46, h: 34, type: 'railway_barrier', solid: true },

      // Convoy 6: Expreso AVE final entrando a Sevilla
      { x: 6080, y: ROOF_Y, w: 310, h: 128, type: 'train_ave_pilot', solid: true, flipX: true },
      { x: 6390, y: ROOF_Y, w: 320, h: 128, type: 'train_ave_vagon', solid: true },
      { x: 6710, y: ROOF_Y, w: 310, h: 128, type: 'train_ave_pilot', solid: true },
      { x: 6460, y: ROOF_Y - 86, w: 195, h: 52, type: 'railway_overhead', solid: true, label: '↓ Última catenaria' },

      // === TRAMO 4: LLEGADA Y ANDÉN DE SEVILLA-SANTA JUSTA (7050 - 7850) ===
      { x: 7070, y: SANTA_JUSTA_PLATFORM_Y, w: 780, h: 112, type: 'santa_justa_platform', solid: true }
    ];

    const collectibles = [
      // Convoy 1 (Atocha)
      makeItemFn(charId, 210, ROOF_Y - 34, false),
      makeItemFn(charId, 450, ROOF_Y - 34, false),
      makeItemFn(charId, 735, ROOF_Y - 75, true),

      // Convoy 2 (Campos)
      makeItemFn(charId, 1020, ROOF_Y - 34, false),
      makeItemFn(charId, 1233, ROOF_Y - 78, true),
      makeItemFn(charId, 1560, ROOF_Y - 20, false),
      makeItemFn(charId, 1640, ROOF_Y - 20, true),
      makeItemFn(charId, 1880, ROOF_Y - 34, false),

      // Convoy 3 (AVE -> Despeñaperros)
      makeItemFn(charId, 2633, ROOF_Y - 78, true),
      makeItemFn(charId, 2970, ROOF_Y - 20, false),
      makeItemFn(charId, 3050, ROOF_Y - 20, true),
      makeItemFn(charId, 3290, ROOF_Y - 34, false),

      // Convoy 4 (Iryo Despeñaperros)
      makeItemFn(charId, 3540, ROOF_Y - 75, true),
      makeItemFn(charId, 4040, ROOF_Y - 20, false),
      makeItemFn(charId, 4120, ROOF_Y - 20, true),
      makeItemFn(charId, 4383, ROOF_Y - 78, false),
      makeItemFn(charId, 4690, ROOF_Y - 34, true),

      // Convoy 5 (Puente Guadalquivir)
      makeItemFn(charId, 5443, ROOF_Y - 78, true),
      makeItemFn(charId, 5770, ROOF_Y - 34, false),

      // Convoy 6 (Entrada Sevilla)
      makeItemFn(charId, 6010, ROOF_Y - 75, true),
      makeItemFn(charId, 6520, ROOF_Y - 20, false),
      makeItemFn(charId, 6600, ROOF_Y - 20, true),
      makeItemFn(charId, 6840, ROOF_Y - 34, false),

      // Aterrizaje en Sevilla-Santa Justa
      makeItemFn(charId, 7180, SANTA_JUSTA_PLATFORM_Y - 34, false),
      makeItemFn(charId, 7260, SANTA_JUSTA_PLATFORM_Y - 34, true)
    ];

    const enemies = [
      // Voladores (pigeon, bee) en cabinas inclinadas y saltos; terrestres (mouse, squirrel) solo en vagones planos
      { type: 'pigeon', x: 920, y: ROOF_Y - 62, w: 36, h: 24, minX: 760, maxX: 1110, vx: 135, baseY: ROOF_Y - 62, flyAmp: 16, alive: true },
      { type: 'bee', x: 1880, y: ROOF_Y - 64, w: 34, h: 24, minX: 1750, maxX: 2080, vx: 140, baseY: ROOF_Y - 64, flyAmp: 18, alive: true },
      { type: 'pigeon', x: 2350, y: ROOF_Y - 64, w: 36, h: 24, minX: 2180, maxX: 2520, vx: 142, baseY: ROOF_Y - 64, flyAmp: 16, alive: true },
      { type: 'squirrel', x: 2740, y: ROOF_Y - 24, w: 36, h: 24, minX: 2675, maxX: 2880, vx: 155, alive: true },
      { type: 'bee', x: 3320, y: ROOF_Y - 64, w: 34, h: 24, minX: 3160, maxX: 3500, vx: 145, baseY: ROOF_Y - 64, flyAmp: 18, alive: true },

      { type: 'pigeon', x: 3740, y: ROOF_Y - 66, w: 36, h: 24, minX: 3580, maxX: 3920, vx: 145, baseY: ROOF_Y - 66, flyAmp: 18, alive: true },
      { type: 'mouse', x: 4250, y: ROOF_Y - 20, w: 36, h: 20, minX: 4200, maxX: 4345, vx: 158, alive: true },
      { type: 'bee', x: 4720, y: ROOF_Y - 64, w: 34, h: 24, minX: 4560, maxX: 4920, vx: 150, baseY: ROOF_Y - 64, flyAmp: 18, alive: true },

      { type: 'pigeon', x: 5150, y: ROOF_Y - 66, w: 36, h: 24, minX: 4990, maxX: 5320, vx: 148, baseY: ROOF_Y - 66, flyAmp: 16, alive: true },
      { type: 'bee', x: 5790, y: ROOF_Y - 64, w: 34, h: 24, minX: 5640, maxX: 5980, vx: 152, baseY: ROOF_Y - 64, flyAmp: 18, alive: true },
      { type: 'pigeon', x: 6220, y: ROOF_Y - 66, w: 36, h: 24, minX: 6060, maxX: 6390, vx: 150, baseY: ROOF_Y - 66, flyAmp: 16, alive: true },
      { type: 'bee', x: 6850, y: ROOF_Y - 64, w: 34, h: 24, minX: 6710, maxX: 7020, vx: 155, baseY: ROOF_Y - 64, flyAmp: 18, alive: true }
    ];

    return {
      id: 6,
      theme: 'trains_sevilla',
      shortName: this.shortName,
      name: this.name,
      width: levelWidth,
      floorY: SANTA_JUSTA_PLATFORM_Y,
      hasTrackPit: true,
      platforms,
      collectibles,
      enemies,
      goal: {
        x: 7360,
        y: SANTA_JUSTA_PLATFORM_Y - 140,
        w: 130,
        h: 140,
        floorY: SANTA_JUSTA_PLATFORM_Y,
        type: 'santa_justa_escape'
      }
    };
  },

  getDialogue(playedCharId) {
    const heroName = playedCharId === 'cat' ? 'Milo' : 'Toby';
    const partnerName = playedCharId === 'cat' ? 'Toby' : 'Milo';
    const partnerChar = playedCharId === 'cat' ? 'dog' : 'cat';

    return [
      { speaker: partnerName, char: partnerChar, text: `¡Por fin frenamos en Sevilla-Santa Justa, ${heroName}! ¡Vaya travesía por Despeñaperros y el puente!` },
      { speaker: 'Dueño', char: 'owner', text: '¡Ya estoy en Sevilla! Ahora directo a coger un taxi hacia el centro antes de que se haga tarde.' },
      { speaker: 'Milo', char: 'cat', text: '¡Miau! ¡Mira hacia las puertas de cristal de la estación! Nuestro dueño acaba de salir por la puerta.' },
      { speaker: 'Toby', char: 'dog', text: '¡Guau! ¡Se nos ha escapado por unos segundos, pero ya estamos en Sevilla! ¡Salgamos tras él!' }
    ];
  }
};