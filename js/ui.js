/* Meowtopia — DOM updates, buttons, notifications, modals, console styling and the adoption screen. */
var UI = (function () {
  'use strict';

  var INK = '#3d2c5c';
  var TONE = { good: '#2f8f55', warn: '#a8740c', bad: '#c0405a', calm: '#5b4a86' };

  var ICON_COLORS = {
    k: '#3d2c5c', b: '#7ec8e3', p: '#ff9fbc', r: '#e0567f', y: '#ffd166', o: '#e0a100',
    c: '#a8dcff', w: '#ffffff', g: '#a6dba0', h: '#ff6b8b'
  };
  var ICONS = {
    fish: ['..kkkk...k', '.kbbbbk.kk', 'kbkbbbbkbk', 'kbbbbbbbbk', '.kbbbbk.kk', '..kkkk...k'],
    ball: ['..kkkk..', '.kppppk.', 'kpprpppk', 'kprpprpk', 'kpprpprk', 'kppprppk', '.kppppk.', '..kkkk..'],
    moon: ['..kkkk..', '.kyyk...', 'kyyk....', 'kyyk....', 'kyyk....', 'kyyyk...', '.kyyykkk', '..kkkkk.'],
    bubble: ['..kkkk..', '.kwwcck.', 'kwccccck', 'kwccccck', 'kcccccck', 'kcccccck', '.kcccck.', '..kkkk..'],
    heart: ['.kk..kk.', 'khhkkhhk', 'khwhhhhk', 'khhhhhhk', '.khhhhk.', '..khhk..', '...kk...'],
    bag: ['..kkkk..', '.k....k.', 'kkkkkkkk', 'kggggggk', 'kggyyggk', 'kggyyggk', 'kggggggk', 'kkkkkkkk'],
    coin: ['..kkk..', '.kyyyk.', 'kyyoyyk', 'kyyoyyk', 'kyyoyyk', '.kyyyk.', '..kkk..'],
    bolt: ['..kkkk', '.kyyk.', '.kyk..', 'kyyyyk', 'kkkyk.', '.kyk..', '.kk...'],
    soundOn: ['...k....', '..kk..k.', 'kkyk.k.k', 'kyyk.k.k', 'kkyk.k.k', '..kk..k.', '...k....'],
    soundOff: ['...k....', '..kk....', 'kkyk.k.k', 'kyyk..k.', 'kkyk.k.k', '..kk....', '...k....'],
    pin: ['.kkk.', 'khhhk', 'khwhk', 'khhhk', '.khk.', '..k..'],
    folder: ['kkk.....', 'kyyk....', 'kkkkkkkk', 'kyyyyyyk', 'kyyyyyyk', 'kyyyyyyk', 'kkkkkkkk'],
    floppy: ['kkkkkkk.', 'kbwwwbbk', 'kbwwwbbk', 'kbbbbbbk', 'kbkkkkbk', 'kbkwwkbk', 'kbkwwkbk', 'kkkkkkkk'],
    bell: ['..kk..', '.kyyk.', 'kyyyyk', 'kyyyyk', 'kyyyyk', 'kkkkkk', '..kk..'],
    brush: ['....kk', '...kpk', '..kpk.', '.kkk..', 'kyyk..', 'kyk...', 'kk....']
  };

  // Console shell colour themes (the CSS has matching [data-shell] blocks)
  var THEMES = {
    lavender: { label: 'LAVENDER', shell: '#bba8ee', bezel: '#4e4278', text: '#3d2c5c', sub: '#5b4a86', shadow: '#fffaf0' },
    sakura:   { label: 'SAKURA',   shell: '#ffb8cf', bezel: '#6e3b55', text: '#5a2a43', sub: '#8c4a6a', shadow: '#fff0f5' },
    mint:     { label: 'MINT',     shell: '#a8e6c1', bezel: '#2f5e4c', text: '#234a3b', sub: '#3c6e5a', shadow: '#f2fff7' },
    sky:      { label: 'SKY',      shell: '#a9d4f5', bezel: '#344d77', text: '#26395c', sub: '#3f5a85', shadow: '#f2f9ff' },
    lemon:    { label: 'LEMON',    shell: '#fbe48f', bezel: '#6b5a2a', text: '#4d4019', sub: '#7a6630', shadow: '#fffbe8' },
    peach:    { label: 'PEACH',    shell: '#ffc7a3', bezel: '#6e4232', text: '#55301f', sub: '#86533e', shadow: '#fff5ee' },
    midnight: { label: 'MIDNIGHT', shell: '#4a4470', bezel: '#1f1b36', text: '#f3ecff', sub: '#c9bfee', shadow: '#1f1b36' }
  };

  // Keychain charms (k = outline). Drawn under a small metal ring + chain.
  var KEY_COLORS = {
    k: '#3d2c5c', r: '#ff6b8b', w: '#ffffff', y: '#ffd166', o: '#e0a100', p: '#ff9fbc',
    g: '#7cc58a', s: '#ff5d73', b: '#7ec8e3', m: '#b9bdd1', n: '#8a8fa8'
  };
  var CHARMS = {
    heart: ['.kk...kk.', 'krrk.krrk', 'krwrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'],
    star: ['....k....', '...kyk...', 'kkkyyykkk', 'kyyyyyyyk', '.kyyyyyk.', '..kyyyk..', '.kyykyyk.', '.kyk.kyk.', '.kk...kk.'],
    paw: ['.kk.kk.kk.', 'kppkppkppk', '.kk.kk.kk.', '..kkkkkk..', '.kppppppk.', 'kppppppppk', 'kppppppppk', '.kppppppk.', '..kkkkkk..'],
    berry: ['...kgk...', '.kgggggk.', 'kskgkgksk', 'ksssssssk', 'ksyssysk.', 'ksssssssk', '.kssyssk.', '.ksssssk.', '..ksssk..', '...kkk...'],
    fish: ['...kkkk....k', '..kbbbbk..kk', '.kbkbbbbkkbk', 'kbbbbbbbbbbk', '.kbbbbbbkkbk', '..kbbbbk..kk', '...kkkk....k'],
    bell: ['...kkk...', '..kyyyk..', '.kywyyyk.', '.kywyyyk.', 'kyyyyyyyk', 'kyyyyyyyk', 'kkkkkkkkk', 'kyyyoyyyk', '.kkkkkkk.', '...kok...']
  };
  var CHAIN = ['.mmm.', 'm...m', 'm...m', '.mmm.', '..n..', '.n.n.', '.n.n.', '..n..', '..n..', '.n.n.', '.n.n.', '..n..', '..n..'];

  var els = {};
  var handlers = {};
  var selectedColor = 'orange';
  var shop = null;
  var style = null;
  var lastFocus = null;
  var stage = { maxText: 140 };

  function $(sel) { return document.querySelector(sel); }

  function px(el, text, o) {
    PixelFont.set(el, text, o || { scale: 2, color: INK });
  }

  function icon(name, scale) {
    var rows = ICONS[name];
    var s = scale || 3;
    var cv = document.createElement('canvas');
    cv.className = 'px-canvas icon';
    cv.width = rows[0].length * s;
    cv.height = rows.length * s;
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');
    for (var y = 0; y < rows.length; y++) {
      for (var x = 0; x < rows[y].length; x++) {
        var ch = rows[y][x];
        if (ch === '.') continue;
        ctx.fillStyle = ICON_COLORS[ch];
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
    return cv;
  }

  function fillIcon(el, name, scale) {
    el.textContent = '';
    el.appendChild(icon(name, scale));
  }

  function drawRows(ctx, rows, ox, oy, s, colors) {
    for (var y = 0; y < rows.length; y++) {
      for (var x = 0; x < rows[y].length; x++) {
        var ch = rows[y][x];
        if (ch === '.') continue;
        ctx.fillStyle = colors[ch];
        ctx.fillRect(ox + x * s, oy + y * s, s, s);
      }
    }
  }

  /** A keychain charm (optionally with ring + chain) as one canvas. */
  function keychainCanvas(id, catColor, withChain, scale) {
    var S = scale || 3, C = 2;
    var charmW, charmH, rows = CHARMS[id];
    if (id === 'minicat') { charmW = 19 * 2; charmH = 19 * 2; }
    else { charmW = Math.max.apply(null, rows.map(function (r) { return r.length; })) * S; charmH = rows.length * S; }
    var chainH = withChain ? CHAIN.length * C : 0;
    var W = Math.max(charmW, 5 * C);
    var cv = document.createElement('canvas');
    cv.className = 'px-canvas';
    cv.width = W;
    cv.height = chainH + charmH;
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');
    if (withChain) drawRows(ctx, CHAIN, Math.floor((W - 5 * C) / 2), 0, C, KEY_COLORS);
    var cx = Math.floor((W - charmW) / 2);
    if (id === 'minicat') {
      var look = { pose: 'sit', eyes: 'happy', mouth: 'w', blush: true, tail: 0 };
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx, chainH, charmW, charmH);
      ctx.clip();
      Sprite.drawCat(ctx, Sprite.getCat(look), cx - 7 * 2, chainH - 2 * 2, catColor || 'orange', false, 2);
      ctx.restore();
    } else {
      drawRows(ctx, rows, cx, chainH, S, KEY_COLORS);
    }
    return cv;
  }

  /* ---------- init ---------- */
  function init(h) {
    handlers = h;
    els = {
      body: document.body,
      setup: $('#setup'), game: $('#game'),
      preview: $('#preview'), swatches: $('#swatches'), colorName: $('#colorName'),
      nameInput: $('#nameInput'), randomName: $('#randomName'), adopt: $('#adoptBtn'), setupMsg: $('#setupMsg'),
      level: $('#hudLevel'), xpFill: $('#xpFill'), xpBar: $('#xpBar'),
      coins: $('#hudCoins'), food: $('#hudFood'), foodChip: $('#foodChip'),
      stage: $('#stage'), toasts: $('#toasts'),
      levelUp: $('#levelUp'), levelUpTitle: $('#levelUpTitle'), levelUpSub: $('#levelUpSub'),
      catName: $('#catName'), catStatus: $('#catStatus'), hint: $('#hint'),
      modal: $('#modal'), modalTitle: $('#modalTitle'), modalBody: $('#modalBody'), modalActions: $('#modalActions'),
      soundBtn: $('#soundBtn'), dataBtn: $('#dataBtn'), alertsBtn: $('#alertsBtn'), styleBtn: $('#styleBtn'),
      undoResetBtn: $('#undoResetBtn'), restoreSetupBtn: $('#restoreSetupBtn'), importFile: $('#importFile'),
      brand: $('#brand'), tagline: $('#tagline'), version: $('#version'), keychain: $('#keychain'),
      scenePrev: $('#scenePrev'), sceneNext: $('#sceneNext'), sceneBtn: $('#sceneBtn'), sceneLabel: $('#sceneLabel'),
      actions: Array.prototype.slice.call(document.querySelectorAll('[data-action]')),
      meters: {}
    };

    // static pixel text
    Array.prototype.forEach.call(document.querySelectorAll('[data-px]'), function (el) {
      px(el, el.getAttribute('data-px'), {
        scale: +(el.getAttribute('data-scale') || 2),
        color: el.getAttribute('data-color') || INK,
        shadow: el.getAttribute('data-shadow') || null,
        align: 'center'
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-icon]'), function (el) {
      fillIcon(el, el.getAttribute('data-icon'), +(el.getAttribute('data-scale') || 3));
    });

    // meters
    Array.prototype.forEach.call(document.querySelectorAll('.meter'), function (m) {
      var bar = m.querySelector('.bar');
      var segs = [];
      for (var i = 0; i < 10; i++) {
        var seg = document.createElement('span');
        seg.className = 'seg';
        bar.appendChild(seg);
        segs.push(seg);
      }
      els.meters[m.getAttribute('data-stat')] = { root: m, bar: bar, segs: segs, val: m.querySelector('.val') };
    });

    buildSwatches();

    // unlock audio on the first real interaction
    var unlock = function () { Sfx.unlock(); };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock);

    els.actions.forEach(function (btn) {
      btn.addEventListener('click', function () {
        press(btn);
        handlers.onAction(btn.getAttribute('data-action'));
      });
    });

    els.nameInput.addEventListener('input', function () {
      var clean = Cat.sanitizeName(els.nameInput.value);
      if (clean !== els.nameInput.value) els.nameInput.value = clean;
      setupMessage('');
    });
    els.nameInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tryAdopt(); }
    });
    els.randomName.addEventListener('click', function () {
      els.nameInput.value = Cat.randomName();
      Sfx.play('click');
      setupMessage('');
    });
    els.adopt.addEventListener('click', tryAdopt);

    els.soundBtn.addEventListener('click', function () { handlers.onToggleSound(); });
    els.dataBtn.addEventListener('click', function () { handlers.onOpenData(); });
    els.alertsBtn.addEventListener('click', function () { handlers.onOpenAlerts(); });
    els.restoreSetupBtn.addEventListener('click', function () { Sfx.play('click'); pickFile(); });
    els.undoResetBtn.addEventListener('click', function () { handlers.onUndoReset(); });
    els.importFile.addEventListener('change', function () {
      var file = els.importFile.files && els.importFile.files[0];
      els.importFile.value = '';
      if (!file) return;
      if (file.size > 200000) { alertBox('CAN NOT RESTORE', 'THE FILE IS TOO BIG TO BE A BACKUP'); return; }
      var reader = new FileReader();
      reader.onload = function () { handlers.onImportFile(String(reader.result || '')); };
      reader.onerror = function () { alertBox('CAN NOT RESTORE', 'THE FILE COULD NOT BE READ'); };
      reader.readAsText(file);
    });
    els.styleBtn.addEventListener('click', function () { handlers.onOpenStyle(); });
    els.scenePrev.addEventListener('click', function () { press(els.scenePrev); handlers.onTravel(-1); });
    els.sceneNext.addEventListener('click', function () { press(els.sceneNext); handlers.onTravel(1); });
    els.sceneBtn.addEventListener('click', function () { handlers.onOpenMap(); });
    els.keychain.addEventListener('click', function () { jingle(); handlers.onJingle(); });

    px(els.scenePrev, '<', { scale: 2, color: INK });
    px(els.sceneNext, '>', { scale: 2, color: INK });
    applyShell('lavender');

    els.modal.addEventListener('click', function (e) { if (e.target === els.modal) closeModal(); });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', measureStage);
  }

  function onKey(e) {
    if (!els.modal.hidden) {
      if (e.key === 'Escape') closeModal();
      return;
    }
    if (els.game.hidden || e.target === els.nameInput || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (e.target && e.target.classList && e.target.classList.contains('swatch')) return;
      handlers.onTravel(e.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    var map = { '1': 'feed', '2': 'play', '3': 'sleep', '4': 'clean', '5': 'pet', '6': 'shop' };
    var a = map[e.key];
    if (a) {
      var btn = document.querySelector('[data-action="' + a + '"]');
      if (btn) press(btn);
      handlers.onAction(a);
    }
  }

  function press(btn) {
    btn.classList.remove('pressed');
    void btn.offsetWidth;
    btn.classList.add('pressed');
    setTimeout(function () { btn.classList.remove('pressed'); }, 140);
  }

  /* ---------- setup screen ---------- */
  function buildSwatches() {
    var look = { pose: 'sit', eyes: 'open', mouth: 'w', tail: 0 };
    Sprite.COLORS.forEach(function (color) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', Sprite.LABELS[color] + ' cat');
      b.setAttribute('data-color', color);
      var cv = document.createElement('canvas');
      cv.width = 48; cv.height = 44;
      cv.setAttribute('aria-hidden', 'true');
      Sprite.drawCat(cv.getContext('2d'), Sprite.getCat(look), -8, -4, color, false, 2);
      b.appendChild(cv);
      b.addEventListener('click', function () { selectColor(color, true); });
      b.addEventListener('keydown', function (e) {
        var i = Sprite.COLORS.indexOf(color);
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); focusSwatch(i + 1); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); focusSwatch(i - 1); }
      });
      els.swatches.appendChild(b);
    });
  }

  function focusSwatch(i) {
    var n = Sprite.COLORS.length;
    var color = Sprite.COLORS[(i + n) % n];
    selectColor(color, true);
    var b = els.swatches.querySelector('[data-color="' + color + '"]');
    if (b) b.focus();
  }

  function selectColor(color, sound) {
    selectedColor = color;
    Array.prototype.forEach.call(els.swatches.children, function (b) {
      var on = b.getAttribute('data-color') === color;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    px(els.colorName, Sprite.LABELS[color] + ' CAT', { scale: 2, color: TONE.calm, align: 'center' });
    if (sound) Sfx.play('click');
  }

  function setupMessage(msg) {
    if (!msg) { els.setupMsg.textContent = ''; els.setupMsg._pxKey = ''; return; }
    px(els.setupMsg, msg, { scale: 2, color: TONE.bad, align: 'center' });
  }

  function tryAdopt() {
    var name = Cat.sanitizeName(els.nameInput.value).trim();
    if (!name) {
      setupMessage('PLEASE NAME YOUR CAT!');
      Sfx.play('error');
      els.nameInput.focus();
      shake(els.nameInput);
      return;
    }
    handlers.onAdopt(name, selectedColor);
  }

  function showSetup(trash) {
    if (trash) {
      els.undoResetBtn.hidden = false;
      px(els.undoResetBtn, '♥ BRING BACK ' + trash.name + ' (LV ' + trash.level + ')', { scale: 2, color: INK, align: 'center' });
      els.undoResetBtn.setAttribute('aria-label', 'Undo reset and bring back ' + trash.name);
    } else {
      els.undoResetBtn.hidden = true;
    }
    els.body.classList.remove('mode-game');
    els.body.classList.add('mode-setup');
    els.game.hidden = true;
    els.setup.hidden = false;
    els.nameInput.value = '';
    setupMessage('');
    selectColor('orange', false);
    els.toasts.textContent = '';
  }

  function showGame() {
    els.body.classList.remove('mode-setup');
    els.body.classList.add('mode-game');
    els.setup.hidden = true;
    els.game.hidden = false;
    measureStage();
  }

  function measureStage() {
    var w = els.stage ? els.stage.clientWidth : 0;
    stage.maxText = Math.max(60, Math.floor((w - 36) / 2));
  }

  function getSelectedColor() { return selectedColor; }

  /* ---------- game HUD ---------- */
  function meterTone(v) { return v >= 60 ? 'good' : v >= 30 ? 'mid' : 'bad'; }

  function update(s, busy) {
    px(els.level, 'LV ' + s.level, { scale: 2, color: INK });
    var need = Cat.xpToNext(s.level);
    var pct = Math.max(0, Math.min(100, (s.xp / need) * 100));
    els.xpFill.style.width = pct + '%';
    els.xpBar.setAttribute('aria-valuenow', String(Math.round(pct)));
    els.xpBar.title = 'XP ' + s.xp + ' / ' + need;
    px(els.coins, String(s.coins), { scale: 2, color: INK });
    px(els.food, String(s.food), { scale: 2, color: s.food > 0 ? INK : TONE.bad });
    els.foodChip.classList.toggle('empty', s.food <= 0);

    px(els.catName, s.name, { scale: 3, color: INK, align: 'center' });
    px(els.sceneLabel, Scenes.get(s.scene).label, { scale: 2, color: INK, align: 'center' });
    els.sceneBtn.setAttribute('aria-label', 'Map - now at ' + Scenes.get(s.scene).label.toLowerCase());
    var travelLocked = s.sleeping;
    els.scenePrev.classList.toggle('locked', travelLocked);
    els.sceneNext.classList.toggle('locked', travelLocked);
    var st = Cat.statusInfo(s);
    px(els.catStatus, st.text, { scale: 2, color: TONE[st.tone], align: 'center' });

    Cat.STATS.forEach(function (stat) {
      var m = els.meters[stat];
      var v = Math.round(s[stat]);
      var filled = Math.ceil(v / 10);
      var tone = meterTone(v);
      for (var i = 0; i < 10; i++) m.segs[i].className = 'seg' + (i < filled ? ' on ' + tone : '');
      m.root.classList.toggle('low', v < 25);
      m.bar.setAttribute('aria-valuenow', String(v));
      px(m.val, v + '%', { scale: 2, color: tone === 'bad' ? TONE.bad : INK, align: 'right' });
    });

    var hint = '';
    els.actions.forEach(function (btn) {
      var a = btn.getAttribute('data-action');
      if (a === 'shop') return;
      var c = Cat.canDo(s, a);
      var locked = !c.ok && c.hard;
      btn.classList.toggle('locked', locked);
      btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
      btn.title = locked ? c.reason : '';
      btn.classList.toggle('busy', !!busy && a !== 'sleep');
    });
    var sleepLbl = document.getElementById('sleepLabel');
    px(sleepLbl, s.sleeping ? 'WAKE' : 'SLEEP', { scale: 2, color: INK, align: 'center' });
    document.querySelector('[data-action="sleep"]').setAttribute('aria-label', s.sleeping ? 'Wake up' : 'Sleep');

    if (s.sleeping) hint = 'TAP WAKE OR LET ' + s.name + ' REST';
    else if (s.food <= 0) hint = 'OUT OF FOOD! BUY SOME IN THE SHOP';
    else if (s.energy < 15) hint = 'TOO TIRED TO PLAY - TIME FOR A NAP';
    if (hint) px(els.hint, hint, { scale: 2, color: TONE.calm, align: 'center', maxWidth: stage.maxText });
    else { els.hint.textContent = ''; els.hint._pxKey = ''; }
  }

  function cooldown(action, ms) {
    var btn = document.querySelector('[data-action="' + action + '"]');
    if (!btn) return;
    var cd = btn.querySelector('.cd');
    btn.style.setProperty('--cd', ms + 'ms');
    btn.classList.remove('cooling');
    void btn.offsetWidth;
    btn.classList.add('cooling');
    clearTimeout(btn._cdTimer);
    btn._cdTimer = setTimeout(function () { btn.classList.remove('cooling'); }, ms);
    if (cd) cd.setAttribute('aria-hidden', 'true');
  }

  function shake(el) {
    if (typeof el === 'string') el = document.querySelector('[data-action="' + el + '"]');
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  /* ---------- notifications ---------- */
  function toast(msg, type) {
    var t = document.createElement('div');
    t.className = 'toast toast-' + (type || 'info');
    t.setAttribute('role', type === 'error' || type === 'warn' ? 'alert' : 'status');
    px(t, msg, { scale: 2, color: INK, align: 'center', maxWidth: stage.maxText });
    els.toasts.appendChild(t);
    while (els.toasts.children.length > 3) els.toasts.removeChild(els.toasts.firstChild);
    setTimeout(function () { t.classList.add('out'); }, 2400);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
  }

  var levelTimer = null;
  function levelUp(level, bonus) {
    px(els.levelUpTitle, 'LEVEL UP!', { scale: 4, color: '#ffd166', shadow: INK, align: 'center' });
    px(els.levelUpSub, 'LV ' + level + '  +' + bonus + ' COINS', { scale: 2, color: INK, shadow: '#fffaf0', align: 'center' });
    els.levelUp.classList.remove('show');
    void els.levelUp.offsetWidth;
    els.levelUp.classList.add('show');
    clearTimeout(levelTimer);
    levelTimer = setTimeout(function () { els.levelUp.classList.remove('show'); }, 2600);
  }

  function setSound(on) {
    els.soundBtn.textContent = '';
    els.soundBtn._pxKey = '';
    els.soundBtn.appendChild(icon(on ? 'soundOn' : 'soundOff', 2));
    var lbl = document.createElement('span');
    px(lbl, on ? 'SOUND ON' : 'SOUND OFF', { scale: 2, color: INK });
    els.soundBtn.appendChild(lbl);
    els.soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  /* ---------- modals ---------- */
  function modalTextWidth() {
    return Math.max(80, Math.floor((Math.min(360, window.innerWidth * 0.92) - 56) / 2));
  }

  function textBlock(text, color) {
    var d = document.createElement('div');
    d.className = 'modal-text';
    px(d, text, { scale: 2, color: color || INK, align: 'center', maxWidth: modalTextWidth() });
    return d;
  }

  function openModal(title, content, buttons) {
    lastFocus = document.activeElement;
    px(els.modalTitle, title, { scale: 3, color: INK, align: 'center', maxWidth: Math.floor(modalTextWidth() * 2 / 3) });
    els.modalBody.textContent = '';
    (Array.isArray(content) ? content : [content]).forEach(function (n) { if (n) els.modalBody.appendChild(n); });
    els.modalActions.textContent = '';
    buttons.forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-pixel ' + (b.variant || '');
      px(btn, b.label, { scale: 2, color: INK, align: 'center' });
      btn.addEventListener('click', function () {
        Sfx.play('click');
        if (b.close !== false) closeModal();
        if (b.onClick) b.onClick();
      });
      els.modalActions.appendChild(btn);
    });
    els.modal.hidden = false;
    var first = els.modalActions.querySelector('button');
    if (first) first.focus();
  }

  function closeModal() {
    if (els.modal.hidden) return;
    els.modal.hidden = true;
    shop = null;
    style = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function confirmReset() {
    openModal('RESET GAME?', [
      textBlock('THIS WILL ERASE YOUR CAT AND ALL PROGRESS.'),
      textBlock('TIP: DOWNLOAD A BACKUP FIRST. YOU CAN ALSO UNDO THE RESET ON THE ADOPT SCREEN.', TONE.calm),
      textBlock('ARE YOU SURE?', TONE.bad)
    ], [
      { label: 'CANCEL' },
      { label: 'BACKUP', onClick: function () { handlers.onExport(); } },
      { label: 'YES, RESET', variant: 'danger', onClick: function () { handlers.onReset(); } }
    ]);
  }

  function welcomeBack(s, minutes, woke) {
    var h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
    var away = h > 0 ? h + 'H ' + m + 'M' : Math.max(1, m) + ' MIN';
    var lines = [textBlock('YOU WERE AWAY FOR ' + away + '.')];
    var st = Cat.statusInfo(s);
    if (woke) lines.push(textBlock(s.name + ' TOOK A NAP AND WOKE UP.', TONE.calm));
    lines.push(textBlock(s.name + ' IS ' + st.adj + '.', TONE[st.tone]));
    if (minutes >= SaveStore.MAX_OFFLINE_MIN) lines.push(textBlock('(TIME AWAY IS CAPPED AT 3 DAYS)', TONE.calm));
    openModal('WELCOME BACK!', lines, [{ label: 'OK!' }]);
  }

  /* ---------- shop: food + keychains ---------- */
  function chipWith(iconName) {
    var box = document.createElement('span');
    box.className = 'chip';
    box.appendChild(icon(iconName, 2));
    var val = document.createElement('span');
    box.appendChild(val);
    return { box: box, val: val };
  }

  function priceTag(n) {
    var price = document.createElement('span');
    price.className = 'price';
    price.appendChild(icon('coin', 2));
    var pv = document.createElement('span');
    px(pv, String(n), { scale: 2, color: INK });
    price.appendChild(pv);
    return price;
  }

  function smallBtn(label, aria, onClick, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-buy' + (cls ? ' ' + cls : '');
    b.setAttribute('aria-label', aria);
    px(b, label, { scale: 2, color: INK, align: 'center' });
    b.addEventListener('click', function () { press(b); onClick(); });
    return b;
  }

  function shopRow(iconEl, label, right) {
    var row = document.createElement('div');
    row.className = 'shop-row';
    var ic = document.createElement('span');
    ic.className = 'shop-ic';
    ic.appendChild(iconEl);
    var name = document.createElement('span');
    name.className = 'shop-name';
    px(name, label, { scale: 2, color: INK });
    row.appendChild(ic);
    row.appendChild(name);
    right.forEach(function (el) { row.appendChild(el); });
    return row;
  }

  function openShop(s, tab) {
    var wrap = document.createElement('div');
    wrap.className = 'shop';
    var bal = document.createElement('div');
    bal.className = 'shop-balance';
    var coin = chipWith('coin'), food = chipWith('fish');
    bal.appendChild(coin.box);
    bal.appendChild(food.box);
    wrap.appendChild(bal);

    var tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.setAttribute('role', 'tablist');
    var tabBtns = {};
    [['food', 'FOOD'], ['keys', 'KEYCHAINS']].forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab';
      b.setAttribute('role', 'tab');
      px(b, t[1], { scale: 2, color: INK, align: 'center' });
      b.addEventListener('click', function () {
        if (!shop || shop.tab === t[0]) return;
        Sfx.play('click');
        shop.tab = t[0];
        renderShopList();
      });
      tabs.appendChild(b);
      tabBtns[t[0]] = b;
    });
    wrap.appendChild(tabs);

    var list = document.createElement('div');
    list.className = 'shop-list';
    wrap.appendChild(list);

    var msg = document.createElement('div');
    msg.className = 'shop-msg';
    msg.setAttribute('role', 'status');
    wrap.appendChild(msg);

    var note = document.createElement('div');
    note.className = 'modal-text';
    wrap.appendChild(note);

    openModal('PET SHOP', [wrap], [{ label: 'CLOSE' }]);
    shop = {
      tab: tab === 'keys' ? 'keys' : 'food', state: s, rows: [],
      coinVal: coin.val, foodVal: food.val, list: list, msg: msg, note: note, tabBtns: tabBtns
    };
    renderShopList();
  }

  function renderShopList() {
    var s = shop.state;
    Object.keys(shop.tabBtns).forEach(function (k) {
      var on = k === shop.tab;
      shop.tabBtns[k].setAttribute('aria-selected', on ? 'true' : 'false');
      shop.tabBtns[k].classList.toggle('on', on);
    });
    shop.list.textContent = '';
    shop.list.className = 'shop-list ' + shop.tab;
    shop.rows = [];
    var note;
    if (shop.tab === 'food') {
      Cat.SHOP.forEach(function (item) {
        var buy = smallBtn('BUY', 'Buy ' + item.label + ' for ' + item.price + ' coins', function () { handlers.onBuy(item.id); });
        shop.list.appendChild(shopRow(icon('fish', 2), item.label, [priceTag(item.price), buy]));
        shop.rows.push({ price: item.price, btn: buy });
      });
      note = '1 FOOD = +30 HUNGER';
    } else {
      Cat.KEYCHAINS.forEach(function (k) {
        var owned = s.keychains.indexOf(k.id) >= 0;
        var worn = s.keychain === k.id;
        var right = [];
        if (owned) {
          right.push(smallBtn(worn ? 'REMOVE' : 'WEAR', (worn ? 'Remove ' : 'Wear ') + k.label + ' keychain',
            function () { handlers.onEquipKeychain(k.id); }, worn ? 'worn' : ''));
        } else {
          var b = smallBtn('BUY', 'Buy ' + k.label + ' keychain for ' + k.price + ' coins', function () { handlers.onBuyKeychain(k.id); });
          right.push(priceTag(k.price), b);
          shop.rows.push({ price: k.price, btn: b });
        }
        var row = shopRow(keychainCanvas(k.id, s.color, false, 2), k.label, right);
        if (worn) row.classList.add('worn');
        shop.list.appendChild(row);
      });
      note = 'KEYCHAINS HANG ON YOUR CONSOLE. TAP THEM TO JINGLE!';
    }
    px(shop.note, note, { scale: 2, color: TONE.calm, align: 'center', maxWidth: modalTextWidth() });
    refreshShop(s);
  }

  /** Update balances and buttons; rerender=true rebuilds the list (after a keychain purchase). */
  function refreshShop(s, result, rerender) {
    if (!shop) return;
    shop.state = s;
    if (rerender) { renderShopList(); }
    px(shop.coinVal, String(s.coins), { scale: 2, color: INK });
    px(shop.foodVal, String(s.food), { scale: 2, color: INK });
    shop.rows.forEach(function (r) {
      var locked = s.coins < r.price;
      r.btn.classList.toggle('locked', locked);
      r.btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
    });
    if (result) {
      px(shop.msg, result.msg, { scale: 2, color: result.ok ? TONE.good : TONE.bad, align: 'center', maxWidth: modalTextWidth() });
      if (!result.ok) shake(shop.msg);
    }
  }

  /* ---------- console style ---------- */
  function openStyle(s) {
    var grid = document.createElement('div');
    grid.className = 'shell-grid';
    grid.setAttribute('role', 'radiogroup');
    grid.setAttribute('aria-label', 'Console color');
    Cat.SHELLS.forEach(function (id) {
      var th = THEMES[id];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'shell-swatch';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', th.label.toLowerCase() + ' console');
      b.setAttribute('data-shell', id);
      b.style.setProperty('--sw-shell', th.shell);
      b.style.setProperty('--sw-bezel', th.bezel);
      var scr = document.createElement('span');
      scr.className = 'sw-screen';
      b.appendChild(scr);
      b.addEventListener('click', function () { handlers.onShell(id); });
      grid.appendChild(b);
    });
    var label = document.createElement('div');
    label.className = 'modal-text';
    var kc = s.keychain ? Cat.findKeychain(s.keychain).label + ' KEYCHAIN ON' : 'NO KEYCHAIN ON YET';
    openModal('CONSOLE STYLE', [grid, label, textBlock(kc, TONE.calm)], [
      { label: 'KEYCHAINS', onClick: function () { handlers.onOpenShop('keys'); } },
      { label: 'DONE' }
    ]);
    style = { grid: grid, label: label };
    refreshStyle(s);
  }

  function refreshStyle(s) {
    if (!style) return;
    Array.prototype.forEach.call(style.grid.children, function (b) {
      var on = b.getAttribute('data-shell') === s.shell;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    px(style.label, (THEMES[s.shell] || THEMES.lavender).label, { scale: 2, color: INK, align: 'center' });
  }

  function applyShell(id) {
    var key = THEMES[id] ? id : 'lavender';
    var th = THEMES[key];
    document.body.setAttribute('data-shell', key);
    els.brand.textContent = '';
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = 'Meowtopia';
    var lg = PixelFont.render('MEOWTOPIA', { scale: 4, color: th.text, shadow: th.shadow });
    lg.classList.add('brand-lg');
    var sm = PixelFont.render('MEOWTOPIA', { scale: 3, color: th.text, shadow: th.shadow });
    sm.classList.add('brand-sm');
    els.brand.appendChild(sr);
    els.brand.appendChild(lg);
    els.brand.appendChild(sm);
    px(els.tagline, 'MY VIRTUAL PET', { scale: 2, color: th.sub, align: 'center' });
    px(els.version, 'MEOWTOPIA V1.1', { scale: 2, color: th.sub, align: 'center' });
  }

  /* ---------- keychain on the console ---------- */
  function setKeychain(id, catColor) {
    els.keychain.textContent = '';
    if (!id || !Cat.findKeychain(id)) { els.keychain.hidden = true; return; }
    els.keychain.appendChild(keychainCanvas(id, catColor, true));
    var label = Cat.findKeychain(id).label.toLowerCase();
    els.keychain.setAttribute('aria-label', label + ' keychain - tap to jingle');
    els.keychain.title = Cat.findKeychain(id).label + ' KEYCHAIN';
    els.keychain.hidden = false;
  }

  function jingle() {
    els.keychain.classList.remove('jingle');
    void els.keychain.offsetWidth;
    els.keychain.classList.add('jingle');
  }

  /* ---------- map ---------- */
  function openMap(s, night) {
    var grid = document.createElement('div');
    grid.className = 'map-grid';
    Scenes.LIST.forEach(function (sc) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-card';
      if (s.scene === sc.id) { b.classList.add('here'); b.setAttribute('aria-current', 'true'); }
      b.setAttribute('aria-label', 'Go to ' + sc.label.toLowerCase());
      var cv = document.createElement('canvas');
      cv.width = 96; cv.height = 64;
      cv.setAttribute('aria-hidden', 'true');
      Scenes.draw(cv.getContext('2d'), sc.id, { night: night, t: 0 });
      var lbl = document.createElement('span');
      lbl.className = 'map-label';
      px(lbl, (s.scene === sc.id ? '♥ ' : '') + sc.label, { scale: 2, color: INK, align: 'center' });
      b.appendChild(cv);
      b.appendChild(lbl);
      b.addEventListener('click', function () {
        closeModal();
        handlers.onTravel(sc.id);
      });
      grid.appendChild(b);
    });
    openModal('WHERE TO?', [grid], [{ label: 'STAY HERE' }]);
  }

  /* ---------- save data: backup / restore / install ---------- */
  function pickFile() {
    els.importFile.click();
  }

  function alertBox(title, msg) {
    openModal(title, [textBlock(msg, TONE.bad)], [{ label: 'OK' }]);
  }

  function ago(ms) {
    if (!ms) return 'NEVER';
    var min = Math.floor((Date.now() - ms) / 60000);
    if (min < 1) return 'JUST NOW';
    if (min < 60) return min + ' MIN AGO';
    var h = Math.floor(min / 60);
    if (h < 24) return h + 'H AGO';
    var d = Math.floor(h / 24);
    return d + (d === 1 ? ' DAY AGO' : ' DAYS AGO');
  }

  function menuButton(label, iconName, onClick, variant) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-pixel menu-btn ' + (variant || '');
    if (iconName) b.appendChild(icon(iconName, 2));
    var l = document.createElement('span');
    px(l, label, { scale: 2, color: INK, align: 'center' });
    b.appendChild(l);
    b.setAttribute('aria-label', label.toLowerCase());
    b.addEventListener('click', function () { Sfx.play('click'); onClick(); });
    return b;
  }

  /** info: { lastBackup, canInstall, installed, iosHint, secure } */
  function openData(info) {
    var list = document.createElement('div');
    list.className = 'menu-list';
    list.appendChild(textBlock('LAST BACKUP: ' + ago(info.lastBackup), info.lastBackup ? TONE.calm : TONE.warn));
    list.appendChild(menuButton('DOWNLOAD BACKUP', 'floppy', function () { handlers.onExport(); }));
    list.appendChild(menuButton('RESTORE FROM FILE', 'folder', function () { closeModal(); pickFile(); }));
    if (info.canInstall) {
      list.appendChild(menuButton('INSTALL APP', 'heart', function () { closeModal(); handlers.onInstall(); }));
    } else if (info.iosHint) {
      list.appendChild(textBlock('TO INSTALL: TAP SHARE, THEN ADD TO HOME SCREEN', TONE.calm));
    }
    list.appendChild(menuButton('RESET GAME', null, function () { confirmReset(); }, 'danger'));
    list.appendChild(textBlock('YOUR CAT IS SAVED IN THIS BROWSER. KEEP A BACKUP FILE IN CASE BROWSER DATA GETS CLEARED.', TONE.calm));
    openModal('SAVE DATA', [list], [{ label: 'CLOSE' }]);
  }

  /** info: { on, permission, secure } */
  function openAlerts(info) {
    var list = document.createElement('div');
    list.className = 'menu-list';
    var on = info.on;
    list.appendChild(textBlock('NOTIFICATIONS: ' + (on ? 'ON' : 'OFF'), on ? TONE.good : TONE.warn));
    if (info.permission === 'unsupported') {
      list.appendChild(textBlock('NOTIFICATIONS ARE NOT AVAILABLE HERE. OPEN THE GAME FROM HTTPS OR LOCALHOST IN A MODERN BROWSER.', TONE.bad));
    } else if (info.permission === 'denied') {
      list.appendChild(textBlock('NOTIFICATIONS ARE BLOCKED. ALLOW THEM IN YOUR BROWSER SITE SETTINGS, THEN TRY AGAIN.', TONE.bad));
    }
    list.appendChild(menuButton(on ? 'TURN OFF' : 'TURN ON', 'bell', function () { handlers.onToggleNotify(); }));
    list.appendChild(menuButton('SEND TEST NOW', null, function () { handlers.onTestNotify(0); }));
    list.appendChild(menuButton('TEST IN 10 SEC', null, function () { closeModal(); handlers.onTestNotify(10); }));
    list.appendChild(textBlock('GET AN ALERT WHEN YOUR CAT WAKES UP FULLY RESTED, OR GETS HUNGRY, SAD, TIRED OR DIRTY.', TONE.calm));
    list.appendChild(textBlock('ALERTS ONLY ARRIVE WHILE THE GAME IS STILL RUNNING (E.G. IN ANOTHER TAB OR MINIMISED), NOT AFTER IT IS CLOSED.', TONE.calm));
    openModal('ALERTS', [list], [{ label: 'CLOSE' }]);
  }

  /** Show what is inside a backup before replacing anything. */
  function confirmRestore(st, exportedAt, current, onYes) {
    var when = '';
    var d = exportedAt ? new Date(exportedAt) : null;
    if (d && !isNaN(d.getTime())) {
      when = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) +
        ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    var preview = document.createElement('canvas');
    preview.width = 64; preview.height = 64;
    preview.className = 'restore-preview';
    preview.setAttribute('aria-hidden', 'true');
    Sprite.drawCat(preview.getContext('2d'), Sprite.getCat({ pose: 'sit', eyes: 'happy', mouth: 'w', blush: true, tail: 0 }), 0, 0, st.color, false, 2);
    var lines = [
      preview,
      textBlock(st.name + ' - LV ' + st.level, INK),
      textBlock(st.coins + ' COINS, ' + st.food + ' FOOD, ' + st.keychains.length + ' KEYCHAINS', TONE.calm)
    ];
    if (when) lines.push(textBlock('BACKUP FROM ' + when, TONE.calm));
    if (current) lines.push(textBlock('THIS REPLACES ' + current.name + ' (LV ' + current.level + ').', TONE.bad));
    openModal('RESTORE CAT?', lines, [
      { label: 'CANCEL' },
      { label: 'RESTORE', onClick: onYes }
    ]);
  }

  function isModalOpen() { return !els.modal.hidden; }

  return {
    init: init, showSetup: showSetup, showGame: showGame, getSelectedColor: getSelectedColor,
    update: update, cooldown: cooldown, shake: shake, toast: toast, levelUp: levelUp,
    setSound: setSound, openShop: openShop, refreshShop: refreshShop, welcomeBack: welcomeBack,
    closeModal: closeModal, isModalOpen: isModalOpen, measureStage: measureStage,
    openStyle: openStyle, refreshStyle: refreshStyle, openMap: openMap,
    applyShell: applyShell, setKeychain: setKeychain, jingle: jingle,
    openData: openData, openAlerts: openAlerts, confirmRestore: confirmRestore, alertBox: alertBox, confirmReset: confirmReset
  };
})();
