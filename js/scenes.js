/* Meowtopia — places the cat can visit. Every scene is drawn procedurally on a 96x64 canvas.
 * The floor is around y 44-64; the cat stands with its feet at y ~58. */
var Scenes = (function () {
  'use strict';

  var LIST = [
    { id: 'home', label: 'HOME', outdoor: false },
    { id: 'park', label: 'PARK', outdoor: true },
    { id: 'beach', label: 'BEACH', outdoor: true },
    { id: 'cafe', label: 'CAT CAFE', outdoor: false },
    { id: 'forest', label: 'FOREST CAMP', outdoor: true },
    { id: 'snow', label: 'SNOWY HILL', outdoor: true }
  ];
  var IDS = LIST.map(function (s) { return s.id; });

  var R = Sprite.R, E = Sprite.fillEllipse, MAP = Sprite.drawMap;

  function get(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return LIST[0];
  }

  /* ---------- shared helpers ---------- */
  var STARS = [[6, 5], [18, 12], [30, 4], [44, 9], [57, 3], [66, 13], [90, 18], [12, 20], [50, 17], [38, 22], [74, 5]];

  function sky(ctx, o, h, day, night) {
    R(ctx, 0, 0, 96, h, o.night ? night : day);
    if (!o.night) {
      E(ctx, 82, 9, 4, 4, '#ffe28a');
      R(ctx, 80, 7, 2, 1, '#fff3c4');
      cloud(ctx, ((o.t / 260) % 130) - 20, 7);
      cloud(ctx, ((o.t / 340 + 70) % 130) - 20, 15);
    }
  }

  function nightSky(ctx, o, h) {
    if (!o.night) return;
    MAP(ctx, ['.###', '##..', '#...', '#...', '##..', '.###'], 79, 4, '#fff2b3');
    var tw = Math.floor(o.t / 600) % 2;
    STARS.forEach(function (s, i) {
      if (s[1] < h - 2) R(ctx, s[0], s[1], 1, 1, (i + tw) % 3 ? '#ffffff' : '#9aa3e0');
    });
  }

  function cloud(ctx, x, y) {
    x = Math.round(x);
    R(ctx, x, y + 1, 12, 3, '#ffffff');
    R(ctx, x + 2, y, 6, 1, '#ffffff');
    R(ctx, x + 7, y - 1, 3, 2, '#ffffff');
    R(ctx, x + 1, y + 4, 10, 1, '#e6f3ff');
  }

  function tint(ctx, o) {
    if (o.night) { ctx.fillStyle = 'rgba(35,30,90,0.30)'; ctx.fillRect(0, 0, 96, 64); }
  }

  function mountain(ctx, x, peak, base, half, color, cap) {
    for (var y = peak; y <= base; y++) {
      var w = Math.round((y - peak) / (base - peak) * half);
      R(ctx, x - w, y, w * 2 + 1, 1, color);
      if (cap && y - peak < 4) R(ctx, x - w, y, w * 2 + 1, 1, cap);
    }
  }

  function pine(ctx, x, base, h, color, snow) {
    R(ctx, x - 1, base - 3, 3, 3, '#6b4a33');
    for (var r = 0; r < h; r++) {
      var w = Math.floor((r % 5) * 0.8 + Math.floor(r / 5) * 1.5);
      var y = base - 3 - h + r;
      R(ctx, x - w, y, w * 2 + 1, 1, color);
      if (snow && r % 5 === 0) R(ctx, x - w, y, w * 2 + 1, 1, '#ffffff');
    }
  }

  function tree(ctx, x, base) {
    R(ctx, x - 1, base - 14, 3, 14, '#8a5a3c');
    R(ctx, x, base - 14, 1, 14, '#a06c48');
    E(ctx, x, base - 21, 9, 8, '#5fb072');
    E(ctx, x - 2, base - 23, 6, 5, '#7cc58a');
    E(ctx, x - 4, base - 25, 2, 2, '#a6dba0');
    R(ctx, x + 4, base - 18, 2, 2, '#ff8fab');
    R(ctx, x - 5, base - 17, 2, 2, '#ff8fab');
  }

  /* ---------- HOME ---------- */
  function home(ctx, o) {
    R(ctx, 0, 0, 96, 44, '#fbe8f0');
    for (var y = 5, row = 0; y < 42; y += 8, row++) {
      for (var x = (row % 2 ? 8 : 4); x < 96; x += 8) {
        R(ctx, x - 1, y, 3, 1, '#f5d3e2');
        R(ctx, x, y - 1, 1, 3, '#f5d3e2');
      }
    }
    var wx = 10, wy = 7, ww = 24, wh = 17;
    R(ctx, wx - 2, wy - 2, ww + 4, wh + 4, '#a58fd6');
    R(ctx, wx, wy, ww, wh, o.night ? '#3b4380' : '#bfe7ff');
    if (o.night) {
      E(ctx, wx + 18, wy + 4, 2, 2, '#fff2b3');
      R(ctx, wx + 17, wy + 3, 1, 1, '#3b4380');
      var tw = Math.floor(o.t / 600) % 2;
      R(ctx, wx + 3, wy + 3, 1, 1, '#ffffff');
      R(ctx, wx + 8, wy + 12, 1, 1, tw ? '#ffffff' : '#9aa3e0');
      R(ctx, wx + 20, wy + 13, 1, 1, tw ? '#9aa3e0' : '#ffffff');
      R(ctx, wx + 5, wy + 10, 1, 1, '#c7ccf5');
    } else {
      R(ctx, wx + 18, wy + 2, 3, 3, '#ffe28a');
      var cs = Math.floor(o.t / 4000) % 3;
      R(ctx, wx + 2 + cs, wy + 5, 7, 2, '#ffffff');
      R(ctx, wx + 4 + cs, wy + 4, 3, 1, '#ffffff');
      R(ctx, wx + 13 - cs, wy + 11, 7, 2, '#ffffff');
      R(ctx, wx + 15 - cs, wy + 10, 3, 1, '#ffffff');
    }
    R(ctx, wx + ww / 2, wy, 1, wh, '#a58fd6');
    R(ctx, wx, wy + 8, ww, 1, '#a58fd6');
    R(ctx, wx - 4, wy + wh + 2, ww + 8, 2, '#8f78c7');
    R(ctx, wx - 8, wy - 5, ww + 16, 1, '#8f78c7');
    R(ctx, wx - 6, wy - 4, 5, wh + 8, '#ffb5c9');
    R(ctx, wx + ww + 1, wy - 4, 5, wh + 8, '#ffb5c9');
    R(ctx, wx - 4, wy - 4, 1, wh + 8, '#f497b2');
    R(ctx, wx + ww + 3, wy - 4, 1, wh + 8, '#f497b2');

    R(ctx, 60, 15, 30, 2, '#c99a6e');
    R(ctx, 63, 17, 1, 2, '#a87a50');
    R(ctx, 86, 17, 1, 2, '#a87a50');
    R(ctx, 63, 10, 6, 5, '#ee8f6f');
    R(ctx, 62, 9, 8, 1, '#d9765a');
    R(ctx, 64, 5, 1, 4, '#6fbf7f'); R(ctx, 66, 3, 1, 6, '#6fbf7f'); R(ctx, 68, 5, 1, 4, '#6fbf7f');
    R(ctx, 63, 5, 1, 1, '#8fd6a0'); R(ctx, 65, 3, 1, 1, '#8fd6a0'); R(ctx, 67, 3, 1, 1, '#8fd6a0'); R(ctx, 69, 4, 1, 1, '#8fd6a0');
    R(ctx, 73, 8, 3, 7, '#8ec5ff'); R(ctx, 76, 10, 3, 5, '#ffd27a'); R(ctx, 79, 9, 3, 6, '#a6dba0');
    R(ctx, 82, 12, 6, 3, '#f7a8c4'); R(ctx, 82, 12, 6, 1, '#e88aab');

    R(ctx, 66, 23, 16, 12, '#c99a6e');
    R(ctx, 67, 24, 14, 10, '#e6f6ea');
    MAP(ctx, ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], 70, 26, '#ff8fab');

    R(ctx, 0, 43, 96, 2, '#d8c6f3');
    R(ctx, 0, 45, 96, 1, '#b9a4e6');
    R(ctx, 0, 46, 96, 18, '#f1dcc0');
    R(ctx, 0, 51, 96, 1, '#e4c9a6');
    R(ctx, 0, 57, 96, 1, '#e4c9a6');
    R(ctx, 0, 63, 96, 1, '#e4c9a6');
    [20, 52, 84].forEach(function (x) { R(ctx, x, 46, 1, 5, '#e4c9a6'); });
    [6, 38, 70].forEach(function (x) { R(ctx, x, 52, 1, 5, '#e4c9a6'); });
    [24, 56, 88].forEach(function (x) { R(ctx, x, 58, 1, 5, '#e4c9a6'); });

    E(ctx, 48, 57, 30, 5, '#cdeedb');
    E(ctx, 48, 57, 27, 4, '#b5e3c6');
    E(ctx, 48, 57, 25, 3, '#cdeedb');
  }

  /* ---------- PARK ---------- */
  function park(ctx, o) {
    sky(ctx, o, 46, '#bfe7ff', '#2f3870');
    E(ctx, 20, 46, 34, 10, '#a8dba0');
    E(ctx, 76, 46, 30, 8, '#94cf8c');
    tree(ctx, 10, 47);
    tree(ctx, 86, 47);
    // lamp post
    R(ctx, 55, 20, 2, 26, '#5b4a86');
    R(ctx, 53, 17, 6, 4, '#5b4a86');
    R(ctx, 54, 18, 4, 2, o.night ? '#fff2b3' : '#f5f0d8');
    // bench
    R(ctx, 63, 37, 20, 2, '#c98a5a');
    R(ctx, 63, 40, 20, 2, '#c98a5a');
    R(ctx, 63, 43, 20, 1, '#a06c48');
    R(ctx, 65, 44, 2, 4, '#7a5236');
    R(ctx, 79, 44, 2, 4, '#7a5236');
    // grass
    R(ctx, 0, 46, 96, 18, '#9ad48a');
    for (var i = 0; i < 24; i++) {
      var gx = (i * 37) % 96, gy = 47 + (i * 13) % 16;
      R(ctx, gx, gy, 1, 2, '#7fc070');
      R(ctx, gx + 1, gy + 1, 1, 1, '#7fc070');
    }
    E(ctx, 48, 58, 42, 4, '#ecdcbc');
    E(ctx, 48, 58, 40, 3, '#f5e8cf');
    [[6, 50, '#ff8fab'], [22, 48, '#ffd166'], [72, 49, '#c9b3ec'], [90, 52, '#ff8fab'], [38, 48, '#ffffff']].forEach(function (f) {
      R(ctx, f[0], f[1], 3, 1, f[2]); R(ctx, f[0] + 1, f[1] - 1, 1, 3, f[2]); R(ctx, f[0] + 1, f[1], 1, 1, '#ffe28a');
    });
    tint(ctx, o);
    nightSky(ctx, o, 36);
    if (o.night) {
      ctx.fillStyle = 'rgba(255,242,179,0.18)';
      E(ctx, 56, 30, 7, 12, 'rgba(255,242,179,0.16)');
      R(ctx, 54, 18, 4, 2, '#fff2b3');
    }
  }

  /* ---------- BEACH ---------- */
  function beach(ctx, o) {
    sky(ctx, o, 27, '#bfe7ff', '#2f3870');
    R(ctx, 0, 26, 96, 18, '#6cc3e6');
    R(ctx, 0, 26, 96, 2, '#8fd3f0');
    [31, 36, 41].forEach(function (y, row) {
      var off = Math.floor(o.t / 220 + row * 5) % 16;
      for (var x = -16 + off; x < 96; x += 16) R(ctx, x, y, 4, 1, '#d8f3ff');
    });
    R(ctx, 0, 44, 96, 20, '#f6dea6');
    R(ctx, 0, 44, 96, 2, '#e9c98a');
    var foam = Math.floor(o.t / 400) % 2;
    for (var fx = foam * 3; fx < 96; fx += 6) R(ctx, fx, 43, 4, 1, '#ffffff');
    for (var i = 0; i < 18; i++) R(ctx, (i * 29) % 96, 48 + (i * 7) % 15, 1, 1, '#e6c483');
    // palm tree
    var trunk = [[8, 46], [8, 43], [9, 40], [9, 37], [10, 34], [11, 31], [12, 28], [13, 25], [14, 22]];
    trunk.forEach(function (p, k) { R(ctx, p[0], p[1], 3, 3, k % 2 ? '#b07d4f' : '#c99a6e'); });
    [[-9, 2], [-6, -1], [0, -2], [5, -1], [9, 2]].forEach(function (d) {
      for (var s = 0; s <= 8; s++) {
        var lx = 15 + Math.round(d[0] * s / 8), ly = 21 + Math.round(d[1] * s / 8 + (s * s) / 22);
        R(ctx, lx, ly, 2, 2, s % 3 ? '#5fb072' : '#7cc58a');
      }
    });
    R(ctx, 13, 22, 2, 2, '#8a5a3c'); R(ctx, 16, 23, 2, 2, '#8a5a3c');
    // umbrella + towel
    R(ctx, 80, 24, 1, 24, '#8a5a3c');
    for (var r = 0; r < 6; r++) {
      var w = 2 + r * 2;
      for (var ux = 80 - w; ux <= 80 + w; ux++) R(ctx, ux, 22 + r, 1, 1, Math.floor((ux + 100) / 3) % 2 ? '#ff6b8b' : '#ffffff');
    }
    R(ctx, 62, 50, 16, 6, '#ff9fbc');
    R(ctx, 62, 52, 16, 1, '#ffffff');
    R(ctx, 62, 54, 16, 1, '#ffffff');
    // starfish & shell
    MAP(ctx, ['..#..', '#####', '.###.', '.#.#.'], 30, 57, '#ff9a5c');
    MAP(ctx, ['.##.', '####', '#..#'], 88, 59, '#ffd1dc');
    tint(ctx, o);
    nightSky(ctx, o, 25);
  }

  /* ---------- CAT CAFE ---------- */
  var menuImg = null;
  function cafe(ctx, o) {
    R(ctx, 0, 0, 96, 30, '#f7e6cf');
    for (var x = 0; x < 96; x += 6) R(ctx, x, 0, 3, 30, '#f3dcc0');
    // bunting
    R(ctx, 0, 2, 96, 1, '#c98a5a');
    for (var b = 0; b < 12; b++) {
      var c = ['#ff9fbc', '#c4e4ff', '#fff1a8', '#c4f0cf'][b % 4];
      MAP(ctx, ['#####', '.###.', '..#..'], 2 + b * 8, 3, c);
    }
    // chalkboard menu
    R(ctx, 34, 8, 28, 18, '#c98a5a');
    R(ctx, 35, 9, 26, 16, '#3c4a46');
    if (!menuImg) menuImg = PixelFont.render('MENU', { scale: 1, color: '#f4f1e6' });
    ctx.drawImage(menuImg, 48 - Math.floor(menuImg.width / 2), 11);
    R(ctx, 38, 20, 9, 1, '#cfe0d8'); R(ctx, 52, 20, 6, 1, '#ffd1dc');
    R(ctx, 38, 22, 7, 1, '#cfe0d8'); R(ctx, 52, 22, 6, 1, '#ffd1dc');
    // hanging lamps
    [14, 82].forEach(function (lx) {
      R(ctx, lx, 3, 1, 9, '#5b4a86');
      MAP(ctx, ['..###..', '.#####.', '#######'], lx - 3, 12, '#ffd166');
      R(ctx, lx - 1, 15, 3, 1, o.night ? '#fffbe0' : '#fff3c4');
    });
    // counter
    R(ctx, 0, 30, 96, 2, '#8a5a3c');
    R(ctx, 0, 32, 96, 12, '#e8b07a');
    for (var p = 4; p < 96; p += 16) R(ctx, p, 34, 12, 8, '#dc9f68');
    // cake display + coffee machine
    E(ctx, 16, 26, 8, 4, '#d8f0ff');
    R(ctx, 8, 27, 17, 3, '#d8f0ff');
    R(ctx, 11, 26, 5, 3, '#ffb3c9'); R(ctx, 11, 26, 5, 1, '#ffffff'); R(ctx, 13, 25, 1, 1, '#ff5d73');
    R(ctx, 18, 26, 5, 3, '#c98a5a'); R(ctx, 18, 26, 5, 1, '#fff6e0');
    R(ctx, 70, 16, 12, 14, '#9aa0b5');
    R(ctx, 71, 17, 10, 4, '#7b8199');
    R(ctx, 73, 22, 6, 1, '#5b6075');
    R(ctx, 74, 26, 4, 4, '#ffffff');
    R(ctx, 78, 27, 1, 2, '#ffffff');
    R(ctx, 87, 24, 6, 6, '#7cc58a'); R(ctx, 88, 22, 1, 2, '#5fb072'); R(ctx, 91, 21, 1, 3, '#5fb072');
    // checker floor
    for (var ty = 44; ty < 64; ty += 5) {
      for (var tx = 0; tx < 96; tx += 6) {
        R(ctx, tx, ty, 6, 5, ((tx / 6) + (ty - 44) / 5) % 2 ? '#e8c9a8' : '#fff1dc');
      }
    }
    R(ctx, 0, 44, 96, 1, '#c98a5a');
    if (o.night) { ctx.fillStyle = 'rgba(60,40,90,0.12)'; ctx.fillRect(0, 0, 96, 64); }
  }

  /* ---------- FOREST CAMP ---------- */
  function forest(ctx, o) {
    sky(ctx, o, 40, '#c8ecdd', '#26305e');
    for (var x = -2; x < 100; x += 9) pine(ctx, x, 44, 16 + (x * 7) % 6, '#5e9a77', false);
    pine(ctx, 4, 47, 26, '#3f7a55', false);
    pine(ctx, 92, 47, 28, '#3f7a55', false);
    R(ctx, 0, 44, 96, 20, '#86b968');
    for (var i = 0; i < 20; i++) R(ctx, (i * 41) % 96, 46 + (i * 11) % 17, 2, 1, '#73a858');
    E(ctx, 48, 58, 44, 4, '#c9a06c');
    E(ctx, 48, 58, 42, 3, '#d6b07e');
    // tent
    for (var r = 0; r < 18; r++) {
      var w = Math.floor(r * 0.8);
      R(ctx, 22 - w, 29 + r, w * 2 + 1, 1, '#ff9a76');
      R(ctx, 22, 29 + r, 1, 1, '#c25e45');
      if (r > 8) R(ctx, 22 - Math.floor((r - 8) * 0.5), 29 + r, Math.floor((r - 8) * 0.5) * 2 + 1, 1, '#7a3b2e');
    }
    R(ctx, 22, 27, 1, 2, '#8a5a3c');
    // mushrooms
    [[50, 47], [88, 51]].forEach(function (m) {
      MAP(ctx, ['.###.', '#w#w#', '..#..'], m[0], m[1], { '#': '#ff5d73', w: '#ffffff' });
      R(ctx, m[0] + 2, m[1] + 2, 1, 2, '#fff6e0');
    });
    // campfire
    var fx = 76, fy = 50;
    E(ctx, fx, fy + 3, 7, 2, '#a7a8ba');
    R(ctx, fx - 5, fy + 1, 11, 2, '#8a5a3c');
    R(ctx, fx - 3, fy, 7, 1, '#6b4a33');
    var f = Math.floor(o.t / 120) % 3;
    var flames = [
      ['..#..', '.#o#.', '#oyo#', '#oyo#', '.###.'],
      ['.#...', '.##..', '#oo#.', '#oyo#', '.###.'],
      ['...#.', '..##.', '.#oo#', '#oyo#', '.###.']
    ][f];
    MAP(ctx, flames, fx - 2, fy - 5, { '#': '#ff5d5d', o: '#ff8a4c', y: '#ffd166' });
    tint(ctx, o);
    nightSky(ctx, o, 28);
    if (o.night) {
      E(ctx, fx, fy - 2, 12, 8, 'rgba(255,170,80,0.18)');
      MAP(ctx, flames, fx - 2, fy - 5, { '#': '#ff5d5d', o: '#ff8a4c', y: '#ffd166' });
    }
  }

  /* ---------- SNOWY HILL ---------- */
  function snow(ctx, o) {
    sky(ctx, o, 44, '#d6ecff', '#2b3466');
    mountain(ctx, 22, 14, 44, 30, '#b8c7e6', '#ffffff');
    mountain(ctx, 70, 8, 44, 34, '#a9badf', '#ffffff');
    mountain(ctx, 46, 22, 44, 20, '#c7d4ee', '#ffffff');
    pine(ctx, 6, 47, 22, '#4f8a73', true);
    pine(ctx, 16, 45, 14, '#5e9a82', true);
    R(ctx, 0, 44, 96, 20, '#f4f8ff');
    E(ctx, 20, 45, 26, 3, '#ffffff');
    E(ctx, 72, 46, 30, 3, '#ffffff');
    for (var i = 0; i < 12; i++) R(ctx, (i * 31) % 96, 50 + (i * 9) % 13, 3, 1, '#dbe6f7');
    // snowman
    var sx = 84;
    E(ctx, sx, 52, 6, 5, '#ffffff');
    R(ctx, sx - 6, 54, 13, 1, '#dbe6f7');
    E(ctx, sx, 42, 4, 4, '#ffffff');
    R(ctx, sx - 2, 41, 1, 1, '#3d2c5c'); R(ctx, sx + 1, 41, 1, 1, '#3d2c5c');
    R(ctx, sx - 1, 43, 3, 1, '#ff9a3c');
    R(ctx, sx - 4, 46, 9, 2, '#ff6b8b'); R(ctx, sx + 2, 48, 2, 3, '#ff6b8b');
    R(ctx, sx - 3, 37, 7, 1, '#3d2c5c'); R(ctx, sx - 2, 34, 5, 3, '#3d2c5c');
    R(ctx, sx, 50, 1, 1, '#3d2c5c'); R(ctx, sx, 53, 1, 1, '#3d2c5c');
    R(ctx, sx - 10, 47, 4, 1, '#8a5a3c'); R(ctx, sx + 7, 47, 4, 1, '#8a5a3c');
    tint(ctx, o);
    nightSky(ctx, o, 14);
  }

  var DRAW = { home: home, park: park, beach: beach, cafe: cafe, forest: forest, snow: snow };

  function draw(ctx, id, o) {
    (DRAW[id] || home)(ctx, o);
  }

  return { LIST: LIST, IDS: IDS, get: get, draw: draw };
})();
