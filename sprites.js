(() => {
  'use strict';

  const PALETTE = {
    k: '#1a0b05', // Contorno oscuro 16-bit
    w: '#ffffff', // Blanco brillo / pecho Toby
    c: '#fef3c7', // Crema / hueso / barriga Milo
    s: '#cbd5e1', // Gris claro / sombra hueso
    g: '#64748b', // Gris medio (rata / paloma)
    d: '#334155', // Gris oscuro
    b: '#7c2d12', // Marrón oscuro / rayas Milo / pelo dueño
    m: '#b45309', // Marrón medio / caparazón
    o: '#f97316', // Naranja Milo / ardilla
    f: '#ea580c', // Naranja fuego (Toby cejas/mejillas, sombra Milo)
    y: '#facc15', // Amarillo avispa / oro
    l: '#fef08a', // Amarillo brillo
    r: '#ef4444', // Rojo collar Toby / ojos araña
    p: '#f472b6', // Rosa nariz/orejas Milo / rata
    v: '#ec4899', // Magenta ovillo
    t: '#fbcfe8', // Rosa claro brillo ovillo
    a: '#38bdf8', // Azul pez / ala
    u: '#0284c7', // Azul oscuro aleta / pantalón dueño
    e: '#10b981', // Verde camiseta dueño / cuello paloma
    j: '#047857', // Verde oscuro sombra camiseta
    n: '#18181b', // Negro Toby / araña / rayas avispa
    h: '#4b5563', // Brillo pelaje negro Toby / araña
    z: '#d99b66'  // Piel cálida dueño
  };

  const RAW_SPRITES = {
    /* ==================== MILO (GATO ATIGRADO) ==================== */
    cat_idle: [
      [
        '......kk....kk....',
        '.....kopk..kopk...',
        '....koobokkobook..',
        '....koooooooooook.',
        '...koooboooooook..',
        '...koooooookwook..',
        '...koooooookkook..',
        '.kk.kocccccoopk...',
        'kook.kkkkkkkkk....',
        'kork..koobooook...',
        '.kok.koooboooook..',
        '..kk.koooooooook..',
        '....kkoocccccook..',
        '....k.kccccccck...',
        '....k.kkcckkcck...',
        '......kcck..kcck..',
        '......kkkk..kkkk..'
      ]
    ],
    cat_walk: [
      [
        '......kk....kk....',
        '.....kopk..kopk...',
        '....koobokkobook..',
        '....koooooooooook.',
        '...koooboooooook..',
        '...koooooookwook..',
        '...koooooookkook..',
        '.kk.kocccccoopk...',
        'kook.kkkkkkkkk....',
        'kork..koobooook...',
        '.kok.koooboooook..',
        '..kk.koooooooook..',
        '....kkoocccccook..',
        '.....kkcccccck....',
        '....kcck....kcck..',
        '...kcck......kcck.',
        '...kkk........kkk.'
      ],
      [
        '......kk....kk....',
        '.....kopk..kopk...',
        '....koobokkobook..',
        '....koooooooooook.',
        '...koooboooooook..',
        '...koooooookwook..',
        '...koooooookkook..',
        '....kocccccoopk...',
        '.kk..kkkkkkkkk....',
        'kook..koobooook...',
        '.korkkoooboooook..',
        '..kk.koooooooook..',
        '....kkoocccccook..',
        '.....kkcccccck....',
        '......kcckkcck....',
        '.......kcckcck....',
        '.......kkkkkk.....'
      ]
    ],
    cat_jump: [
      [
        '......kk....kk....',
        '.....kopk..kopk...',
        '....koobokkobook..',
        '....koooooooooook.',
        '...koooboooooook..',
        '...koooooookwook..',
        '...koooooookkook..',
        '....kocccccoopk...',
        'kk...kkkkkkkkk....',
        'kook..koobooook...',
        '.kok.koooboooook..',
        '..kk.koooooooook..',
        '....kkoocccccookk.',
        '...kcckcccccckcck.',
        '..kcck..kkkk..kkk.',
        '..kkk.............',
        '..................'
      ]
    ],
    cat_crouch: [
      [
        '...........kk...kk..',
        '..........kopk.kopk.',
        '.........koobokbook.',
        '.kkkk...kooooooooook',
        'koobok.koooooookwook',
        '.kkoookkoooooookkook',
        '...kkookoocccccoopk.',
        '...koobooooooooook..',
        '..kooooccccccccoook.',
        '..kcckcccccccckcck..',
        '..kkkkkkkkkkkkkkkk..'
      ]
    ],

    /* ==================== TOBY (COCKER TRICOLOR) ==================== */
    dog_idle: [
      [
        '.......kkkkkk.....',
        '.....kknnnnnnkk...',
        '....knhnnnnfnnnk..',
        '...knhnnnnnnnnnnk.',
        '...knhnnnnnkwknnk.',
        '...knhnnnnnkkknnk.',
        '...knhnnffnwwwwnk.',
        '...knhnnffnwnwwkk.',
        '.kk.knhnkkkkkkkk..',
        'knnk.knhnrrrwwk...',
        '.knk.knnnnnnwwwk..',
        '..kk.knfnnnnwwwk..',
        '....kknffnnnwwwk..',
        '....k.knnnnwwwwk..',
        '....k.kknnkknwwk..',
        '......kwwk..kwwk..',
        '......kkkk..kkkk..'
      ]
    ],
    dog_walk: [
      [
        '.......kkkkkk.....',
        '.....kknnnnnnkk...',
        '....knhnnnnfnnnk..',
        '...knhnnnnnnnnnnk.',
        '...knhnnnnnkwknnk.',
        '...knhnnnnnkkknnk.',
        '...knhnnffnwwwwnk.',
        '...knhnnffnwnwwkk.',
        '.kk.knhnkkkkkkkk..',
        'knnk.knhnrrrwwk...',
        '.knk.knnnnnnwwwk..',
        '..kk.knfnnnnwwwk..',
        '....kknffnnnwwwk..',
        '.....kknnnnwwwwk..',
        '....kwwk....kwwk..',
        '...kwwk......kwwk.',
        '...kkk........kkk.'
      ],
      [
        '.......kkkkkk.....',
        '.....kknnnnnnkk...',
        '....knhnnnnfnnnk..',
        '...knhnnnnnnnnnnk.',
        '...knhnnnnnkwknnk.',
        '...knhnnnnnkkknnk.',
        '...knhnnffnwwwwnk.',
        '...knhnnffnwnwwkk.',
        '....knhnkkkkkkkk..',
        '.kk..knhnrrrwwk...',
        'knnk.knnnnnnwwwk..',
        '.knk.knfnnnnwwwk..',
        '..kkkknffnnnwwwk..',
        '.....kknnnnwwwwk..',
        '......kwwkkwwk....',
        '.......kwwkwwk....',
        '.......kkkkkk.....'
      ]
    ],
    dog_jump: [
      [
        '.......kkkkkk.....',
        '.....kknnnnnnkk...',
        '....knhnnnnfnnnk..',
        '...knhnnnnnnnnnnk.',
        '...knhnnnnnkwknnk.',
        '...knhnnnnnkkknnk.',
        '...knhnnffnwwwwnk.',
        '...knhnnffnwnwwkk.',
        'kk..knhnkkkkkkkk..',
        'knnk.knhnrrrwwk...',
        '.knk.knnnnnnwwwk..',
        '..kk.knfnnnnwwwk..',
        '....kknffnnnwwwkk.',
        '...kwwknnnnwwwwwwk',
        '..kwwk..kkkk..kkk.',
        '..kkk.............',
        '..................'
      ]
    ],
    dog_crouch: [
      [
        '...........kkkkkk...',
        '.........kknnnnnnkk.',
        '........knhnnnnfnnnk',
        '.kkk...knhnnnnnkwknk',
        'knnnk..knhnnnnnkkknk',
        '.kknnnkknhnnffnwwwnk',
        '...kknnknhnnffnwnwkk',
        '...knfnnnnnrrrwwwk..',
        '..knnffnnnnnnwwwwk..',
        '..kwwknnnnnnnkwwwk..',
        '..kkkkkkkkkkkkkkkk..'
      ]
    ],

    /* ==================== EL DUEÑO ==================== */
    owner_idle: [
      [
        '....kkkkkk....',
        '...kbbbbbbk...',
        '..kbbbbbbbbk..',
        '..kbzzzzzzbk..',
        '..kzzzzkwzzk..',
        '..kzzzzkkzzk..',
        '..kzzzzzzzzk..',
        '...kzzzzzrk...',
        '....kkkkkk....',
        '...keeeeeeek..',
        '..kejejeeejek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..kjjjjjjjjjk.',
        '...kkkkkkkkk..',
        '...kuuukuuuk..',
        '...kuuukuuuk..',
        '...kuuukuuuk..',
        '...kuuukuuuk..',
        '...kuuukuuuk..',
        '...kuuukuuuk..',
        '..kbbbbkbbbbk.',
        '..kkkkkkkkkkk.'
      ]
    ],
    owner_walk: [
      [
        '....kkkkkk....',
        '...kbbbbbbk...',
        '..kbbbbbbbbk..',
        '..kbzzzzzzbk..',
        '..kzzzzkwzzk..',
        '..kzzzzkkzzk..',
        '..kzzzzzzzzk..',
        '...kzzzzzrk...',
        '....kkkkkk....',
        '...keeeeeeek..',
        '..kejejeeejek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..kjjjjjjjjjk.',
        '...kkkkkkkkk..',
        '...kuuukuuuk..',
        '..kuuuk.kuuuk.',
        '..kuuuk.kuuuk.',
        '.kuuuk...kuuuk',
        '.kuuuk...kuuuk',
        '.kbbbk...kbbbk',
        '.kkkkk...kkkkk',
        '..............'
      ],
      [
        '....kkkkkk....',
        '...kbbbbbbk...',
        '..kbbbbbbbbk..',
        '..kbzzzzzzbk..',
        '..kzzzzkwzzk..',
        '..kzzzzkkzzk..',
        '..kzzzzzzzzk..',
        '...kzzzzzrk...',
        '....kkkkkk....',
        '...keeeeeeek..',
        '..kejejeeejek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..keeeeeeeeek.',
        '..kjjjjjjjjjk.',
        '...kkkkkkkkk..',
        '....kuuuuuk...',
        '....kuuuuuk...',
        '....kuuukuk...',
        '....kuuukuk...',
        '....kuuukuk...',
        '...kbbbbbbk...',
        '...kkkkkkkk...',
        '..............'
      ]
    ],

    /* ==================== ENEMIGOS ==================== */
    beetle: [
      [
        '..............k.',
        '.............k..',
        '....kkkkkk..k...',
        '..kkbbmmbbkk....',
        '.kbmbbbbbbmbk...',
        '.kbbbbkbbbbwk...',
        'kbbbbbkbkbbbyk..',
        'kdddddkdkddddk..',
        '.kkkkkkkkkkkk...',
        '..k..k..k..k....',
        '.k..k....k..k...'
      ],
      [
        '.............k..',
        '..............k.',
        '....kkkkkk...k..',
        '..kkbbmmbbkk....',
        '.kbmbbbbbbmbk...',
        '.kbbbbkbbbbwk...',
        'kbbbbbkbkbbbyk..',
        'kdddddkdkddddk..',
        '.kkkkkkkkkkkk...',
        '...k..k..k..k...',
        '..k....k..k..k..'
      ]
    ],

    spider: [
      [
        '..................',
        '.....kkkkk........',
        '...kknhhhnkk......',
        '..knnnnnnnnnk.....',
        '.k.knnnnnnnnk.k...',
        'k..knnnnnnnnnk..k.',
        'k.k.kknnnnkk.k...k',
        '.k..knnrnrnk..k..k',
        'k..k.kkkkkk..k..k.',
        'k.k..k....k...k...',
        '.k..k......k...k..',
        '....k......k......'
      ],
      [
        '..................',
        '.....kkkkk........',
        '...kknhhhnkk......',
        '..knnnnnnnnnk.....',
        'k..knnnnnnnnk..k..',
        'k.k.knnnnnnnnk.k..',
        '.k..kknnnnkk..k.k.',
        'k..k.nnrnrnk.k...k',
        '.k.k.kkkkkk..k..k.',
        '..k..k....k...k...',
        '.k...k....k....k..',
        '.....k....k.......'
      ]
    ],

    snail: [
      [
        '.............k.k..',
        '....kkkkk.....k.k.',
        '..kkmmmmmkk...y.y.',
        '.kmmllllmmmkk.y.y.',
        '.kmlmkkmmllmk.y.y.',
        'kmmmkmmkmmmmk.y.y.',
        'kmmmkmmkmmmmkkkyk.',
        'kmmmmkkmmmmmyyyyk.',
        '.kkkkkkkkkkkyyywk.',
        '.kyyyyyyyyyyyyyyk.',
        'klyyyyyyyyyyyyyylk',
        '.kkkkkkkkkkkkkkkk.'
      ],
      [
        '..............k.k.',
        '....kkkkk....k.k..',
        '..kkmmmmmkk..y.y..',
        '.kmmllllmmmkk.y.y.',
        '.kmlmkkmmllmk.y.y.',
        'kmmmkmmkmmmmk.y.y.',
        'kmmmkmmkmmmmkkkyk.',
        'kmmmmkkmmmmmyyyyk.',
        '.kkkkkkkkkkkyyywk.',
        'kyyyyyyyyyyyyyyyk.',
        '.klyyyyyyyyyyyyylk',
        '..kkkkkkkkkkkkkkk.'
      ]
    ],

    bee: [
      [
        '......kkkk........',
        '.....kawwak.......',
        '....kawwwwak..k...',
        '.....kawwak..k....',
        '....kkkkkkkkk.....',
        '..kkyynnyynnykk...',
        '.kkyynnyynnyyyyk..',
        'kknyynnyynnyywkk..',
        '.kkyynnyynnyyyyk..',
        '..kkyynnyynnykk...',
        '....kkkkkkkkk.....',
        '..................',
        '..................'
      ],
      [
        '..................',
        '..................',
        '..............k...',
        '.............k....',
        '....kkkkkkkkk.....',
        '..kkyynnyynnykk...',
        '.kkyynnyynnyyyyk..',
        'kknyynnyynnyywkk..',
        '.kkyynnyynnyyyyk..',
        '..kkyynnyynnykk...',
        '....kkkawwakk.....',
        '.....kawwwwak.....',
        '......kkkkkk......'
      ]
    ],

    mouse: [
      [
        '..........kkk.....',
        '.........kpppk....',
        '.kk....kkppggk....',
        'kppk..kggggggkk...',
        'kp.k.kggsggggggk..',
        '.kpk.kgggggggwkk..',
        '..kk.kggggggggggk.',
        '....kkggggggggggpk',
        '.....kddddgggggkk.',
        '......kkpkkkpkk...',
        '.......k...k......'
      ],
      [
        '..........kkk.....',
        '.........kpppk....',
        '..kk...kkppggk....',
        '.kppk.kggggggkk...',
        '.k.pk.kggsgggggk..',
        '..kpk.kggggggwkk..',
        '..kk.kggggggggggk.',
        '....kkggggggggggpk',
        '.....kddddgggggkk.',
        '.....kkpkkkpkk....',
        '......k.....k.....'
      ]
    ],

    pigeon: [
      [
        '......kkkk........',
        '.....kssssk.......',
        '....kssggssk.kkk..',
        '.....kssssk.kgggk.',
        '.....kkkkkk.kggwko',
        '..kkggggggggkeekoo',
        '.kddggggggggkeekk.',
        'kdddggggggggggk...',
        '.kkkgggggggggk....',
        '....kkkkkkkkk.....',
        '.......o..o.......',
        '......oo..oo......',
        '..................'
      ],
      [
        '..................',
        '..................',
        '.............kkk..',
        '............kgggk.',
        '.....kkkkkk.kggwko',
        '..kkggggggggkeekoo',
        '.kddggggggggkeekk.',
        'kdddggksssskggk...',
        '.kkkggkssggskk....',
        '....kkksssskk.....',
        '.......oooo.......',
        '.......o..o.......',
        '..................'
      ]
    ],

    squirrel: [
      [
        '..kkkk............',
        '.koooook....kk....',
        'koobboook..kook...',
        'kobbbboook.koook..',
        'kobboooookkoowok..',
        '.kobboookkoooook..',
        '..kbbbookkoooook..',
        '..kbooookkoccok...',
        '...kboooooccck....',
        '....koooooccck....',
        '....kbbbboook.....',
        '.....kkbkkbkk.....',
        '......k...k.......',
        '..................'
      ],
      [
        '...kkkk...........',
        '..koooook...kk....',
        '.koobboook.kook...',
        '.kobbbboookkoook..',
        '.kobboooookoowok..',
        '..kobboookoooook..',
        '..kbbbookkoooook..',
        '..kbooookkoccok...',
        '...kboooooccck....',
        '....koooooccck....',
        '....kbbbboook.....',
        '....kkbkk.kkbk....',
        '.....k.....k......',
        '..................'
      ]
    ],

    /* ==================== COLECCIONABLES ==================== */
    /* ==================== COLECCIONABLES ==================== */
    fish: [
      [
        '......kkkk......',
        '.....kffffk.....',
        '.kk..koooookk...',
        'kffkkoowwoooak..',
        'kffkkoooooowkk..',
        'kfffkoooooookk..',
        'kffkkooooyook...',
        '.kk..kyyyykk....',
        '......kkkk......',
        '................'
      ]
    ],

    yarn: [
      [
        '....kkkkkk....',
        '..kkvvvvvvkk..',
        '.kvvttvvppvvk.',
        '.kvtvvvvvpvvk.',
        'kvvvvttvvvpvvk',
        'kvppvvvttvvvvk',
        'kvvvppvvvvppvk',
        'kvvvvvvvppvvvk',
        '.kvvttvvvvvvk.',
        '.kvvvvttvvvvk.',
        '..kkvvvvvvkk..',
        '....kkkkkk.kk.',
        '............vk',
        '...........vk.'
      ]
    ],

    bone: [
      [
        '.kkk........kkk.',
        'kccck......kccck',
        'kcwcckkkkkkccwck',
        '.kcccccccccccck.',
        '.kccsssssssscck.',
        'kccsskkkkkksscck',
        'kccck......kccck',
        '.kkk........kkk.',
        '................'
      ]
    ],

    steak: [
      [
        '....kkkkkk......',
        '..kkcccccckk....',
        '.kccppprrrcck...',
        'kcpprrrrrrrrkkkk',
        'kcrrrrrwwwrrwwww',
        'kcrrrrrwwwrrcccc',
        'kbrrrrrrrrrrkkkk',
        '.kbbbrrrrrcck...',
        '..kkbbbbcckk....',
        '....kkkkkk......'
      ]
    ],

    gold_bone: [
      [
        '.kkk........kkk.',
        'kyyyk......kyyyk',
        'kylyykkkkkkyylyk',
        '.kyyyyyyyyyyyyk.',
        '.kyymmmmmmmmyyk.',
        'kyymmkkkkkkmmyyk',
        'kyyyk......kyyyk',
        '.kkk........kkk.',
        '................'
      ]
    ]
  };

  const CACHE = {};

  function buildCanvas(rows) {
    const h = rows.length;
    const w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch !== '.' && PALETTE[ch]) {
          g.fillStyle = PALETTE[ch];
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    return c;
  }

  Object.keys(RAW_SPRITES).forEach((key) => {
    CACHE[key] = RAW_SPRITES[key].map(buildCanvas);
  });

  window.PixelSprites = {
    draw(ctx, name, cx, bottomY, scale = 2, flipX = false, frameIdx = 0) {
      const frames = CACHE[name];
      if (!frames || !frames.length) return false;
      const sprite = frames[frameIdx % frames.length];
      const dw = Math.round(sprite.width * scale);
      const dh = Math.round(sprite.height * scale);

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(cx), Math.round(bottomY));
      if (flipX) ctx.scale(-1, 1);
      ctx.drawImage(sprite, -Math.round(dw / 2), -dh, dw, dh);
      ctx.restore();
      return true;
    },

    drawCentered(ctx, name, cx, cy, scale = 2) {
      const frames = CACHE[name];
      if (!frames || !frames.length) return false;
      const sprite = frames[0];
      const dw = Math.round(sprite.width * scale);
      const dh = Math.round(sprite.height * scale);

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprite, Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh);
      ctx.restore();
      return true;
    }
  };
})();