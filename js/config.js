(() => {
  'use strict';

  window.GAME_LEVELS = window.GAME_LEVELS || {};
  window.GAME_EVENTS = window.GAME_EVENTS || {};

  const SHARED_PUPPY_STATS = {
    speed: 325,
    accel: 2300,
    airAccel: 1750,
    jumpVel: -640,
    gravity: 1420,
    crouchSpeed: 165
  };

  window.GameConfig = {
    VIEW_W: 960,
    VIEW_H: 540,
    FLOOR_Y: 468,
    STORAGE_KEY: 'aventuras_cachorros_saves_v1',
    OUTLINE: '#1a0b05',
    VISIBLE_SLOTS: 2,

    LOADING_TIPS: [
      'Consejo: Milo y Toby tienen la máxima velocidad, agilidad y salto para explorar cada rincón.',
      'Consejo: Recoge los ovillos y los filetes T-Bone para sumar 150 puntos extra.',
      'Consejo: Salta encima de insectos, ratones, palomas y ardillas para derrotarlos.',
      'Consejo: En Navidad, salta sobre los regalos dorados brillantes para devolvérselos al villano.'
    ],

    INTRO_STORY_LINES: [
      { speaker: 'Toby', char: 'dog', text: '¡Guau, Milo! Nuestro dueño acaba de salir por la puerta con mucha prisa y ha tirado su gorra del perchero.' },
      { speaker: 'Milo', char: 'cat', text: '¡Miau! Además, la puerta del jardín ha quedado entreabierta y han entrado un montón de bichos.' },
      { speaker: 'Toby', char: 'dog', text: '¡Tenemos que cruzar el salón, el jardín, la calle y el parque hasta la estación de tren!' },
      { speaker: 'Milo', char: 'cat', text: '¡Equipo de hermanos listo! Elige quién va primero en cada fase y sigamos su rastro.' }
    ],

    CHARACTERS: {
      cat: {
        id: 'cat',
        name: 'Milo',
        species: 'Gato',
        emoji: '🐱',
        ...SHARED_PUPPY_STATS,
        badgeColor: '#ff9f1c'
      },
      dog: {
        id: 'dog',
        name: 'Toby',
        species: 'Perro',
        emoji: '🐶',
        ...SHARED_PUPPY_STATS,
        badgeColor: '#d97706'
      },
      owner: {
        id: 'owner',
        name: 'Dueño',
        species: 'Humano',
        emoji: '🧢',
        badgeColor: '#38bdf8'
      },
      grinch: {
        id: 'grinch',
        name: 'Duende Verde',
        species: 'Villano',
        emoji: '👹',
        badgeColor: '#22c55e'
      }
    },

    makeItemForChar(charId, x, y, special = false) {
      let kind, points;
      if (charId === 'cat') {
        kind = special ? 'yarn' : 'fish';
        points = special ? 150 : 100;
      } else {
        kind = special ? 'steak' : 'bone';
        points = special ? 150 : 100;
      }
      return { x, y, r: 15, kind, points, collected: false, bobOffset: Math.random() * Math.PI * 2 };
    },

    getAvailableLevelIds() {
      return Object.keys(window.GAME_LEVELS).map(Number).sort((a, b) => a - b);
    },

    getMaxAvailableLevel() {
      const ids = this.getAvailableLevelIds();
      return ids.length ? Math.max(...ids) : 1;
    },

    isFinalLevel(id) {
      return id >= this.getMaxAvailableLevel();
    }
  };
})();
