/* Meowtopia — procedural pixel-art: the cat sprite (32x32 grid), props, particles and drawing helpers. */
var Sprite = (function () {
  'use strict';

  var SIZE = 32;
  var COLORS = ['orange', 'white', 'black', 'gray', 'cream', 'brown', 'pink'];
  var LABELS = {
    orange: 'ORANGE', white: 'WHITE', black: 'BLACK', gray: 'GRAY',
    cream: 'CREAM', brown: 'BROWN', pink: 'PINK'
  };

  // Palette keys: o outline, b body, s shade/stripes, l light (muzzle/belly/paws),
  // p pink (inner ear/blush), n nose, e eye, w eye shine, m mouth, t tear, d dirt
  var BASE = { e: '#2b2238', w: '#ffffff', n: '#f48fb1', p: '#f9a8c4', m: '#d9536f', t: '#7cc8ff', d: '#8b7355' };
  var PALETTES = {
    orange: { o: '#5a3420', b: '#f5a55a', s: '#d97f36', l: '#fde4c4' },
    white:  { o: '#5c5466', b: '#fbf8f2', s: '#dcd6ca', l: '#ffffff', p: '#ffb3c9' },
    black:  { o: '#15131c', b: '#3a3846', s: '#2a2833', l: '#5c5a6a', e: '#f4d35e', w: '#fffbe0', n: '#e58fb0', d: '#8c8070' },
    gray:   { o: '#43424f', b: '#a7a8ba', s: '#87889c', l: '#dedfea' },
    cream:  { o: '#6a5440', b: '#f4e0b5', s: '#dcc28c', l: '#fff6e0' },
    brown:  { o: '#3a2416', b: '#9a6a47', s: '#7a4f32', l: '#d9b494', d: '#4a3020' },
    pink:   { o: '#6d3a52', b: '#f8bcd2', s: '#ec97b6', l: '#fde6ef', n: '#e86a98', p: '#ff8fb8' }
  };
  var paletteCache = {};

  function palette(color) {
    if (paletteCache[color]) return paletteCache[color];
    var p = PALETTES[color] || PALETTES.orange, out = {}, k;
    for (k in BASE) out[k] = BASE[k];
    for (k in p) out[k] = p[k];
    paletteCache[color] = out;
    return out;
  }

  /* ---------- Grid helpers ---------- */
  function Grid() {
    this.c = [];
    for (var y = 0; y < SIZE; y++) this.c.push(new Array(SIZE).fill(0));
  }
  Grid.prototype.set = function (x, y, k) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) this.c[y][x] = k;
  };
  Grid.prototype.get = function (x, y) {
    return (x >= 0 && y >= 0 && x < SIZE && y < SIZE) ? this.c[y][x] : 0;
  };
  // paint only over already-filled, non-outline cells
  Grid.prototype.paint = function (x, y, k) {
    var v = this.get(x, y);
    if (v && v !== 'o') this.set(x, y, k);
  };
  Grid.prototype.ellipse = function (cx, cy, rx, ry, k) {
    var ax = rx + 0.5, ay = ry + 0.5;
    for (var y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (var x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        var dx = (x - cx) / ax, dy = (y - cy) / ay;
        if (dx * dx + dy * dy <= 1) this.set(x, y, k);
      }
    }
  };
  Grid.prototype.tri = function (a, b, c, k) {
    function sgn(p, q, r) { return (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]); }
    var minX = Math.min(a[0], b[0], c[0]), maxX = Math.max(a[0], b[0], c[0]);
    var minY = Math.min(a[1], b[1], c[1]), maxY = Math.max(a[1], b[1], c[1]);
    for (var y = minY; y <= maxY; y++) {
      for (var x = minX; x <= maxX; x++) {
        var pt = [x, y];
        var d1 = sgn(pt, a, b), d2 = sgn(pt, b, c), d3 = sgn(pt, c, a);
        var neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
        if (!(neg && pos)) this.set(x, y, k);
      }
    }
  };
  Grid.prototype.rect = function (x, y, w, h, k) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, k);
  };
  Grid.prototype.outline = function () {
    var src = this.c.map(function (r) { return r.slice(); });
    var D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        if (src[y][x]) continue;
        for (var i = 0; i < 4; i++) {
          var row = src[y + D[i][1]];
          var v = row ? row[x + D[i][0]] : 0;
          if (v && v !== 'o') { this.c[y][x] = 'o'; break; }
        }
      }
    }
  };

  /* ---------- Cat parts ---------- */
  var TAILS = {
    sit: [
      [[23, 27], [25, 26], [26, 24], [27, 22], [27, 20], [26, 18]],
      [[23, 27], [25, 26], [26, 24], [26, 22], [25, 20], [24, 18]],
      [[23, 27], [25, 26], [26, 24], [27, 22], [28, 20], [28, 18]]
    ],
    sleep: [
      [[25, 27], [27, 26], [28, 24], [28, 22]],
      [[25, 27], [27, 26], [28, 25], [29, 23]]
    ]
  };

  function tail(g, frame, kind) {
    var pts = TAILS[kind][(frame || 0) % TAILS[kind].length];
    pts.forEach(function (p, i) {
      var k = i === pts.length - 1 ? 's' : 'b';
      g.rect(p[0], p[1], 2, 2, k);
    });
  }

  function head(g, dx, dy, ears) {
    var e = ears || 0;
    g.ellipse(16 + dx, 13 + dy, 8, 6, 'b');
    g.tri([8 + dx, 11 + dy], [9 + dx, 3 + dy + e], [14 + dx, 8 + dy], 'b');
    g.tri([24 + dx, 11 + dy], [23 + dx, 3 + dy + e], [18 + dx, 8 + dy], 'b');
    [[10, 6], [10, 7], [11, 7], [10, 8], [11, 8]].forEach(function (p) {
      g.set(p[0] + dx, p[1] + dy, 'p');
      g.set(32 - p[0] + dx, p[1] + dy, 'p');
    });
    [[14, 8], [16, 8], [16, 9], [18, 8]].forEach(function (p) { g.set(p[0] + dx, p[1] + dy, 's'); });
    g.ellipse(16 + dx, 16 + dy, 3, 2, 'l');
  }

  function bodySit(g, L) {
    tail(g, L.tail, 'sit');
    g.ellipse(16, 24, 7, 5, 'b');
    g.ellipse(16, 25, 4, 3, 'l');
    var lf = L.legs === 'walkA' ? -1 : 0;
    var rf = L.legs === 'walkB' ? -1 : 0;
    g.rect(10, 28 + lf, 4, 2, 'l');
    g.rect(19, 28 + rf, 4, 2, 'l');
    if (L.pose === 'jump') {
      g.rect(9, 20, 2, 4, 'b');
      g.rect(22, 20, 2, 4, 'b');
      g.rect(8, 18, 3, 2, 'l');
      g.rect(22, 18, 3, 2, 'l');
    }
  }

  function bodySleep(g, L) {
    tail(g, L.tail, 'sleep');
    var br = L.breath ? 0.5 : 0;
    g.ellipse(18, 25 - br, 10, 4 + br, 'b');
    [[21, 22], [21, 23], [24, 22], [24, 23]].forEach(function (p) { g.paint(p[0], p[1], 's'); });
    head(g, -6, 9, 0);
    g.rect(16, 27, 4, 2, 'l');
  }

  function eyes(g, kind, dx, dy) {
    function M(x, y, k) { g.set(x + dx, y + dy, k); g.set(32 - x + dx, y + dy, k); }
    switch (kind) {
      case 'wide':
        M(11, 11, 'w'); M(12, 11, 'e'); M(11, 12, 'e'); M(12, 12, 'e'); M(11, 13, 'e'); M(12, 13, 'e');
        break;
      case 'blink':
        M(11, 13, 'e'); M(12, 13, 'e');
        break;
      case 'sleepy':
        M(10, 12, 'o'); M(11, 12, 'o'); M(12, 12, 'o'); M(13, 12, 'o'); M(11, 13, 'e'); M(12, 13, 'e');
        break;
      case 'happy':
        M(10, 13, 'e'); M(11, 12, 'e'); M(12, 12, 'e'); M(13, 13, 'e');
        break;
      case 'closed':
        M(10, 12, 'e'); M(11, 13, 'e'); M(12, 13, 'e'); M(13, 12, 'e');
        break;
      case 'sad':
        M(11, 12, 'e'); M(12, 12, 'e'); M(11, 13, 'e'); M(12, 13, 'w'); M(11, 11, 'o'); M(12, 10, 'o');
        break;
      default: // open
        M(11, 12, 'w'); M(12, 12, 'e'); M(11, 13, 'e'); M(12, 13, 'e');
    }
  }

  function mouth(g, kind, dx, dy) {
    function S(x, y, k) { g.set(x + dx, y + dy, k); }
    S(16, 15, 'n');
    switch (kind) {
      case 'open':
        S(15, 16, 'o'); S(16, 16, 'o'); S(17, 16, 'o');
        S(14, 17, 'o'); S(15, 17, 'm'); S(16, 17, 'm'); S(17, 17, 'm'); S(18, 17, 'o');
        S(15, 18, 'o'); S(16, 18, 'o'); S(17, 18, 'o');
        break;
      case 'sad':
        S(15, 17, 'o'); S(16, 16, 'o'); S(17, 17, 'o');
        break;
      case 'flat':
        S(15, 17, 'o'); S(16, 17, 'o'); S(17, 17, 'o');
        break;
      default: // 'w' — cute cat mouth
        S(14, 16, 'o'); S(15, 17, 'o'); S(16, 16, 'o'); S(17, 17, 'o'); S(18, 16, 'o');
    }
  }

  function dirt(g, pose) {
    var spots = pose === 'sleep'
      ? [[20, 24], [21, 24], [25, 26], [12, 19], [13, 19], [7, 25]]
      : [[11, 23], [12, 23], [21, 22], [20, 26], [21, 26], [19, 10], [20, 10], [13, 27]];
    spots.forEach(function (p) { g.paint(p[0], p[1], 'd'); });
  }

  /**
   * look: { pose: sit|jump|sleep, eyes, mouth, tail, legs, headDy, ears, blush, tear, dirty, breath }
   */
  function build(L) {
    var g = new Grid();
    var hx = 0, hy = L.headDy || 0;
    if (L.pose === 'sleep') {
      bodySleep(g, L);
      hx = -6; hy = 9;
    } else {
      bodySit(g, L);
      head(g, 0, hy, L.ears || 0);
    }
    if (L.dirty) dirt(g, L.pose);
    g.outline();
    if (L.pose !== 'sleep') {
      g.set(14, 28, 'o'); g.set(14, 29, 'o'); g.set(18, 28, 'o'); g.set(18, 29, 'o');
    }
    eyes(g, L.eyes || 'open', hx, hy);
    mouth(g, L.mouth || 'w', hx, hy);
    if (L.blush) {
      [[9, 15], [10, 15], [22, 15], [23, 15]].forEach(function (p) { g.set(p[0] + hx, p[1] + hy, 'p'); });
    }
    if (L.tear) {
      [[11, 14], [11, 15], [21, 14], [21, 15]].forEach(function (p) { g.set(p[0] + hx, p[1] + hy, 't'); });
    }
    return g;
  }

  var cache = new Map();
  function getCat(look) {
    var key = JSON.stringify(look);
    var g = cache.get(key);
    if (!g) {
      if (cache.size > 300) cache.clear();
      g = build(look);
      cache.set(key, g);
    }
    return g;
  }

  function drawCat(ctx, grid, x, y, color, flip, scale) {
    var pal = palette(color);
    var s = scale || 1;
    x = Math.round(x); y = Math.round(y);
    for (var gy = 0; gy < SIZE; gy++) {
      var row = grid.c[gy];
      for (var gx = 0; gx < SIZE; gx++) {
        var k = row[gx];
        if (!k) continue;
        ctx.fillStyle = pal[k] || '#ff00ff';
        var dx = flip ? SIZE - 1 - gx : gx;
        ctx.fillRect(x + dx * s, y + gy * s, s, s);
      }
    }
  }

  /* ---------- Scene drawing ---------- */
  function R(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

  function fillEllipse(ctx, cx, cy, rx, ry, c) {
    ctx.fillStyle = c;
    for (var y = -ry; y <= ry; y++) {
      var t = y / (ry + 0.5);
      var half = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
      ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
    }
  }

  function drawMap(ctx, rows, x, y, colors) {
    for (var j = 0; j < rows.length; j++) {
      for (var i = 0; i < rows[j].length; i++) {
        var ch = rows[j][i];
        if (ch === '.') continue;
        ctx.fillStyle = typeof colors === 'string' ? colors : (colors[ch] || '#ff00ff');
        ctx.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
      }
    }
  }

  var HEART = ['.#.#.', '#####', '.###.', '..#..'];
  var STAR = ['.#.', '###', '.#.'];
  var BUBBLE = ['.##.', '#w.#', '#..#', '.##.'];
  var ZED = ['####', '..#.', '.#..', '####'];
  var STINK = ['#.', '.#', '#.', '.#'];
  var THOUGHT = {
    fish: { rows: ['.###..#', '#.#####', '#######', '.###..#'], color: '#5fa8d3' },
    moon: { rows: ['.###.', '##...', '##...', '##...', '.###.'], color: '#e0aa2e' },
    drop: { rows: ['..#..', '.###.', '#####', '#####', '.###.'], color: '#5fa8d3' },
    heart: { rows: ['.##.##.', '#######', '.#####.', '..###..', '...#...'], color: '#e0567f' }
  };

  function drawShadow(ctx, cx, y, rx) {
    fillEllipse(ctx, Math.round(cx), y, Math.max(3, rx), 1, 'rgba(61,44,92,0.18)');
  }

  function drawCushion(ctx, cx, y) {
    cx = Math.round(cx);
    fillEllipse(ctx, cx, y, 16, 3, '#9b84c9');
    fillEllipse(ctx, cx, y - 1, 15, 2, '#c9b3ec');
    R(ctx, cx - 10, y - 2, 6, 1, '#e0d2fa');
  }

  function drawBowl(ctx, x, y, fill) {
    x = Math.round(x); y = Math.round(y);
    if (fill > 0) {
      R(ctx, x + 3, y - 1, 6, 1, '#c27c4a');
      if (fill > 0.45) R(ctx, x + 4, y - 2, 4, 1, '#d8925c');
    }
    R(ctx, x + 1, y, 10, 1, '#5a3d5c');
    R(ctx, x, y + 1, 12, 1, '#e85d75');
    R(ctx, x, y + 2, 12, 1, '#ff8fab');
    R(ctx, x + 1, y + 3, 10, 1, '#ff8fab');
    R(ctx, x + 2, y + 4, 8, 1, '#e85d75');
    R(ctx, x + 2, y + 2, 2, 1, '#ffd1dc');
  }

  function drawYarn(ctx, x, y) {
    x = Math.round(x); y = Math.round(y);
    fillEllipse(ctx, x, y, 3, 3, '#8ecae6');
    R(ctx, x - 2, y - 1, 4, 1, '#5fa8d3');
    R(ctx, x - 1, y + 1, 4, 1, '#5fa8d3');
    R(ctx, x - 1, y - 2, 1, 1, '#d7f0fb');
    R(ctx, x + 3, y + 2, 2, 1, '#5fa8d3');
    R(ctx, x + 5, y + 3, 2, 1, '#5fa8d3');
  }

  function drawThought(ctx, x, y, kind) {
    var t = THOUGHT[kind];
    if (!t) return;
    x = Math.round(x); y = Math.round(y);
    // trailing dots
    R(ctx, x - 3, y + 11, 2, 2, '#fffaf0');
    R(ctx, x - 1, y + 9, 2, 1, '#fffaf0');
    // bubble
    R(ctx, x, y + 1, 11, 7, '#3d2c5c');
    R(ctx, x + 1, y, 9, 9, '#3d2c5c');
    R(ctx, x + 1, y + 1, 9, 7, '#fffaf0');
    var iw = t.rows[0].length, ih = t.rows.length;
    drawMap(ctx, t.rows, x + Math.floor((11 - iw) / 2), y + Math.floor((9 - ih) / 2), t.color);
  }

  function drawParticle(ctx, p) {
    var a = p.life / p.max;
    switch (p.type) {
      case 'heart': drawMap(ctx, HEART, p.x - 2, p.y - 2, a > 0.25 ? '#ff6b8b' : '#ffb3c4'); break;
      case 'star': drawMap(ctx, STAR, p.x - 1, p.y - 1, Math.floor(p.life * 10) % 2 ? '#ffd166' : '#fff3c4'); break;
      case 'bubble': drawMap(ctx, BUBBLE, p.x - 2, p.y - 2, { '#': '#7cc8ff', w: '#ffffff' }); break;
      case 'z': drawMap(ctx, ZED, p.x, p.y, '#7a6ff0'); break;
      case 'stink': drawMap(ctx, STINK, p.x, p.y, '#9bc53d'); break;
      case 'crumb': R(ctx, Math.round(p.x), Math.round(p.y), 1, 1, '#c27c4a'); break;
      case 'drop': R(ctx, Math.round(p.x), Math.round(p.y), 1, 2, '#7cc8ff'); break;
      case 'butterfly':
        drawMap(ctx, Math.floor(p.life * 8) % 2 ? ['#.#', '.#.'] : ['...', '###'], p.x - 1, p.y, p.color || '#ff9fbc');
        break;
      case 'snow': R(ctx, Math.round(p.x), Math.round(p.y), 1, 1, '#ffffff'); break;
      case 'ember': R(ctx, Math.round(p.x), Math.round(p.y), 1, 1, a > 0.5 ? '#ffb347' : '#ff6b5d'); break;
      case 'steam': R(ctx, Math.round(p.x), Math.round(p.y), 1, 1, a > 0.5 ? '#ffffff' : '#efe6f5'); break;
      case 'firefly': if (Math.floor(p.life * 5) % 2) R(ctx, Math.round(p.x), Math.round(p.y), 1, 1, '#fff59a'); break;
      case 'glint': R(ctx, Math.round(p.x), Math.round(p.y), 2, 1, '#ffffff'); break;
      case 'text':
        if (p.img) ctx.drawImage(p.img, Math.round(p.x - p.img.width / 2), Math.round(p.y));
        break;
    }
  }

  function dim(ctx, w, h) {
    ctx.fillStyle = 'rgba(38,30,86,0.42)';
    ctx.fillRect(0, 0, w, h);
  }

  return {
    SIZE: SIZE, COLORS: COLORS, LABELS: LABELS,
    palette: palette, getCat: getCat, drawCat: drawCat,
    R: R, fillEllipse: fillEllipse, drawMap: drawMap, drawShadow: drawShadow, drawCushion: drawCushion,
    drawBowl: drawBowl, drawYarn: drawYarn, drawThought: drawThought,
    drawParticle: drawParticle, dim: dim
  };
})();
