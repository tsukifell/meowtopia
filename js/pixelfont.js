/* Meowtopia — tiny 5x7 bitmap font drawn on <canvas>. No external fonts. */
var PixelFont = (function () {
  'use strict';

  var RAW = {
    'A': '.###.|#...#|#...#|#####|#...#|#...#|#...#',
    'B': '####.|#...#|#...#|####.|#...#|#...#|####.',
    'C': '.###.|#...#|#....|#....|#....|#...#|.###.',
    'D': '####.|#...#|#...#|#...#|#...#|#...#|####.',
    'E': '#####|#....|#....|####.|#....|#....|#####',
    'F': '#####|#....|#....|####.|#....|#....|#....',
    'G': '.###.|#...#|#....|#.###|#...#|#...#|.####',
    'H': '#...#|#...#|#...#|#####|#...#|#...#|#...#',
    'I': '.###.|..#..|..#..|..#..|..#..|..#..|.###.',
    'J': '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
    'K': '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#',
    'L': '#....|#....|#....|#....|#....|#....|#####',
    'M': '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#',
    'N': '#...#|##..#|#.#.#|#..##|#...#|#...#|#...#',
    'O': '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
    'P': '####.|#...#|#...#|####.|#....|#....|#....',
    'Q': '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#',
    'R': '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
    'S': '.####|#....|#....|.###.|....#|....#|####.',
    'T': '#####|..#..|..#..|..#..|..#..|..#..|..#..',
    'U': '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
    'V': '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
    'W': '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.',
    'X': '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
    'Y': '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',
    'Z': '#####|....#|...#.|..#..|.#...|#....|#####',
    '0': '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.',
    '1': '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
    '2': '.###.|#...#|....#|...#.|..#..|.#...|#####',
    '3': '####.|....#|....#|.###.|....#|....#|####.',
    '4': '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
    '5': '#####|#....|####.|....#|....#|#...#|.###.',
    '6': '..##.|.#...|#....|####.|#...#|#...#|.###.',
    '7': '#####|....#|...#.|..#..|.#...|.#...|.#...',
    '8': '.###.|#...#|#...#|.###.|#...#|#...#|.###.',
    '9': '.###.|#...#|#...#|.####|....#|...#.|.##..',
    ' ': '.....|.....|.....|.....|.....|.....|.....',
    '.': '.....|.....|.....|.....|.....|.##..|.##..',
    ',': '.....|.....|.....|.....|.##..|..#..|.#...',
    '!': '..#..|..#..|..#..|..#..|..#..|.....|..#..',
    '?': '.###.|#...#|....#|...#.|..#..|.....|..#..',
    ':': '.....|.##..|.##..|.....|.##..|.##..|.....',
    '-': '.....|.....|.....|.###.|.....|.....|.....',
    '+': '.....|..#..|..#..|#####|..#..|..#..|.....',
    '/': '....#|....#|...#.|..#..|.#...|#....|#....',
    '%': '##..#|##..#|...#.|..#..|.#...|#..##|#..##',
    "'": '..#..|..#..|.#...|.....|.....|.....|.....',
    '(': '...#.|..#..|.#...|.#...|.#...|..#..|...#.',
    ')': '.#...|..#..|...#.|...#.|...#.|..#..|.#...',
    '<': '...#.|..#..|.#...|#....|.#...|..#..|...#.',
    '>': '.#...|..#..|...#.|....#|...#.|..#..|.#...',
    '#': '.#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.',
    '*': '.....|#.#.#|.###.|#####|.###.|#.#.#|.....',
    '_': '.....|.....|.....|.....|.....|.....|#####',
    '=': '.....|.....|#####|.....|#####|.....|.....',
    '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#',
    '♥': '.....|.#.#.|#####|#####|.###.|..#..|.....'
  };

  var GLYPH_H = 7;
  var LINE_H = 10;
  var SPACING = 1;
  var glyphs = {};

  Object.keys(RAW).forEach(function (ch) {
    var rows = RAW[ch].split('|');
    var min = 5, max = -1;
    rows.forEach(function (r) {
      for (var c = 0; c < 5; c++) {
        if (r[c] === '#') { if (c < min) min = c; if (c > max) max = c; }
      }
    });
    if (max < 0) { glyphs[ch] = { w: 3, px: [] }; return; }
    if (/[0-9]/.test(ch)) { min = 0; max = 4; } // tabular digits
    var px = [];
    rows.forEach(function (r, y) {
      for (var c = min; c <= max; c++) if (r[c] === '#') px.push([c - min, y]);
    });
    glyphs[ch] = { w: max - min + 1, px: px };
  });

  function glyph(ch) {
    return glyphs[ch] || glyphs[ch.toUpperCase()] || glyphs['?'];
  }

  function measure(line) {
    var w = 0;
    for (var i = 0; i < line.length; i++) w += glyph(line[i]).w + (i ? SPACING : 0);
    return w;
  }

  function wrap(text, maxW) {
    var out = [];
    String(text).split('\n').forEach(function (para) {
      var words = para.split(' ');
      var line = '';
      words.forEach(function (word) {
        var test = line ? line + ' ' + word : word;
        if (line && measure(test) > maxW) { out.push(line); line = word; }
        else line = test;
      });
      out.push(line);
    });
    return out;
  }

  /**
   * Render text to a canvas. Options:
   * scale (int), color, shadow (color or null), maxWidth (font px, wraps), align.
   */
  function render(text, o) {
    o = o || {};
    var s = Math.max(1, Math.round(o.scale || 2));
    var lines = o.maxWidth ? wrap(text, o.maxWidth) : String(text).split('\n');
    var widths = lines.map(measure);
    var w = Math.max(1, Math.max.apply(null, widths));
    var sh = o.shadow ? 1 : 0;
    var h = lines.length * LINE_H - (LINE_H - GLYPH_H);
    var cv = document.createElement('canvas');
    cv.className = 'px-canvas';
    cv.width = (w + sh) * s;
    cv.height = (h + sh) * s;
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');

    function draw(color, off) {
      ctx.fillStyle = color;
      lines.forEach(function (line, li) {
        var x = 0;
        if (o.align === 'center') x = Math.floor((w - widths[li]) / 2);
        else if (o.align === 'right') x = w - widths[li];
        var y = li * LINE_H;
        for (var i = 0; i < line.length; i++) {
          var g = glyph(line[i]);
          for (var p = 0; p < g.px.length; p++) {
            ctx.fillRect((x + g.px[p][0] + off) * s, (y + g.px[p][1] + off) * s, s, s);
          }
          x += g.w + SPACING;
        }
      });
    }
    if (sh) draw(o.shadow, 1);
    draw(o.color || '#3d2c5c', 0);
    return cv;
  }

  /** Put pixel text inside an element (keeps a screen-reader copy). Skips work if unchanged. */
  function set(el, text, o) {
    if (!el) return;
    text = String(text);
    o = o || {};
    var key = text + '|' + JSON.stringify(o);
    if (el._pxKey === key) return;
    el._pxKey = key;
    el.textContent = '';
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    el.appendChild(sr);
    el.appendChild(render(text, o));
  }

  return { render: render, set: set, measure: measure };
})();
