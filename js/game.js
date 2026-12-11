/* Meowtopia — main game: initialization, game loop, cat behaviour/animation and rendering. */
(function () {
  'use strict';

  var W = 96, H = 64;
  var GROUND_Y = 28;          // sprite top when standing on the floor
  var SAVE_EVERY = 10000;     // ms
  var CARE_BONUS_EVERY = 60000;

  var state = null;
  var settings = SaveStore.loadSettings();
  var mode = 'setup';
  var busyUntil = 0;
  var lastTick = Date.now();
  var lastSave = Date.now();
  var careAcc = 0;
  var warned = {};
  var particles = [];
  var spawnTimers = {};
  var textCache = {};
  var lastFrame = 0;
  var sessionStart = Date.now();
  var trans = null;           // scene transition { start, to, switched }
  var TRANS_MS = 700;

  var anim = freshAnim();
  var scene, sctx, preview, pctx;

  function freshAnim() {
    return {
      action: null, start: 0, end: 0,
      x: 32, target: 32, dir: 1, walking: false,
      nextDecision: 0, nextBlink: 0, blinkEnd: 0,
      hopStart: -1, nextHop: 0
    };
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function isNight() { var h = new Date().getHours(); return h < 6 || h >= 19; }

  /* ---------- boot ---------- */
  function start() {
    scene = document.getElementById('scene');
    sctx = scene.getContext('2d');
    preview = document.getElementById('preview');
    pctx = preview.getContext('2d');

    Sfx.setEnabled(settings.sound);
    UI.init({
      onAdopt: onAdopt, onAction: onAction, onBuy: onBuy,
      onReset: onReset, onToggleSound: onToggleSound,
      onTravel: onTravel, onOpenMap: onOpenMap, onOpenStyle: onOpenStyle, onOpenShop: onOpenShop,
      onShell: onShell, onBuyKeychain: onBuyKeychain, onEquipKeychain: onEquipKeychain,
      onJingle: function () { Sfx.play('jingle'); },
      onOpenData: onOpenData, onExport: onExport, onImportFile: onImportFile,
      onUndoReset: onUndoReset, onInstall: onInstall,
      onOpenAlerts: onOpenAlerts, onToggleNotify: onToggleNotify, onTestNotify: onTestNotify
    });
    UI.setSound(settings.sound);

    var saved = SaveStore.load();
    if (saved) {
      state = saved;
      resume();
    } else {
      mode = 'setup';
      UI.showSetup(SaveStore.loadTrash());
    }
    if (!SaveStore.available) {
      setTimeout(function () { UI.toast('SAVING IS DISABLED IN THIS BROWSER', 'warn'); }, 600);
    }

    setInterval(tick, 1000);
    requestAnimationFrame(frame);

    window.addEventListener('pagehide', saveNow);
    window.addEventListener('beforeunload', saveNow);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) saveNow();
      else tick();
    });
  }

  /** Restore a saved game and apply the time spent away. */
  function resume() {
    var minutes = SaveStore.elapsedMinutes(state);
    var res = Cat.simulate(state, minutes, Cat.OFFLINE_FACTOR);
    mode = 'game';
    anim = freshAnim();
    lastTick = Date.now();
    applyLook();
    UI.showGame();
    UI.update(state, false);
    if (minutes >= 1) UI.welcomeBack(state, minutes, res.woke);
    checkDaily();
    saveNow();
  }

  function saveNow() {
    if (mode !== 'game' || !state) return;
    SaveStore.save(state);
    lastSave = Date.now();
  }

  /* ---------- game tick (1s) ---------- */
  function tick() {
    var now = Date.now();
    var dt = now - lastTick;
    lastTick = now;
    if (mode !== 'game' || !state || dt <= 0) return;

    var minutes = Math.min(dt / 60000, SaveStore.MAX_OFFLINE_MIN);
    var away = dt > 5000; // tab was hidden / computer slept
    var res = Cat.simulate(state, minutes, away ? Cat.OFFLINE_FACTOR : 1);
    if (res.woke) {
      UI.toast(state.name + ' WOKE UP REFRESHED!', 'success');
      Sfx.play('wake');
      notifyEvent('wake', petName() + ' woke up fully rested! Time to play.');
    }

    if (!state.sleeping && !away) {
      careAcc += dt;
      if (careAcc >= CARE_BONUS_EVERY) {
        careAcc = 0;
        if (Cat.average(state) >= 60) {
          state.coins += 2;
          var ups = Cat.addXp(state, 1);
          UI.toast('GOOD CARE BONUS +2 COINS', 'coin');
          floatText('+2', '#b07a00');
          handleUps(ups);
        }
      }
    }

    checkWarnings();
    checkDaily();
    if (now - sessionStart > 20000) maybeRemindBackup();
    UI.update(state, performance.now() < busyUntil);
    if (now - lastSave >= SAVE_EVERY) saveNow();
  }

  function checkWarnings() {
    Cat.STATS.forEach(function (stat) {
      var w = Cat.WARN[stat];
      var v = state[stat];
      if (v < w[1] && !warned[stat]) {
        if (stat === 'energy' && state.sleeping) return;
        warned[stat] = true;
        UI.toast(state.name + ' ' + w[0], 'warn');
        Sfx.play('alert');
        notifyEvent(stat, NOTIFY_TEXT[stat].replace('{name}', petName()));
      } else if (v >= w[1] + 10) {
        warned[stat] = false;
      }
    });
  }

  /* ---------- system notifications ---------- */
  var NOTIFY_TEXT = {
    hunger: '{name} is hungry! Come and fill the food bowl.',
    happiness: '{name} is feeling lonely. Come and play!',
    energy: '{name} is very tired and needs a nap.',
    cleanliness: '{name} needs a bath!'
  };

  function petName() {
    var n = state ? state.name.toLowerCase() : 'your cat';
    return n.replace(/(^|[\s\-'])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }

  /** Only notify when the player is not looking at the game: the in-game toast covers the rest. */
  function notifyEvent(tag, body) {
    if (!settings.notify || !document.hidden) return;
    Notify.send('Meowtopia', body, 'meowtopia-' + tag);
  }

  function alertsInfo() {
    var p = Notify.permission();
    return { on: settings.notify && p === 'granted', permission: p, secure: Pwa.secure };
  }

  function onOpenAlerts() {
    if (!state) return;
    Sfx.play('click');
    UI.openAlerts(alertsInfo());
  }

  function onToggleNotify() {
    if (settings.notify && Notify.permission() === 'granted') {
      settings.notify = false;
      SaveStore.saveSettings(settings);
      UI.openAlerts(alertsInfo());
      return;
    }
    Notify.request().then(function (p) {
      settings.notify = p === 'granted';
      SaveStore.saveSettings(settings);
      if (settings.notify) {
        Notify.send('Meowtopia', 'Notifications are on! You will hear from ' + petName() + '.', 'meowtopia-hello');
        Sfx.play('coin');
      } else {
        Sfx.play('error');
      }
      UI.openAlerts(alertsInfo());
    });
  }

  var testTimer = null;
  /** Fire a sample notification now, or after a delay so the player can switch away first. */
  function onTestNotify(delaySec) {
    var p = Notify.permission();
    if (p !== 'granted') {
      Sfx.play('error');
      UI.alertBox('CAN NOT TEST', p === 'unsupported'
        ? 'NOTIFICATIONS ARE NOT AVAILABLE HERE. OPEN THE GAME FROM HTTPS OR LOCALHOST.'
        : 'TURN NOTIFICATIONS ON FIRST AND ALLOW THEM IN THE BROWSER.');
      return;
    }
    var samples = [
      petName() + ' woke up fully rested! Time to play.',
      NOTIFY_TEXT.hunger.replace('{name}', petName())
    ];
    var fire = function () {
      Notify.send('Meowtopia (test)', samples[Math.floor(Math.random() * samples.length)], 'meowtopia-test')
        .then(function (ok) { if (!ok) UI.toast('THE BROWSER DID NOT SHOW IT', 'error'); });
    };
    clearTimeout(testTimer);
    if (!delaySec) {
      fire();
      Sfx.play('click');
      return;
    }
    UI.toast('TEST IN ' + delaySec + ' SEC - SWITCH TABS NOW!', 'info');
    testTimer = setTimeout(fire, delaySec * 1000);
  }

  function checkDaily() {
    var td = todayStr();
    if (state.lastDaily === td) return;
    var first = !state.lastDaily;
    state.lastDaily = td;
    if (!first) {
      var bonus = 20 + state.level * 5;
      state.coins += bonus;
      UI.toast('DAILY BONUS! +' + bonus + ' COINS', 'coin');
      Sfx.play('coin');
    }
    saveNow();
  }

  /* ---------- handlers ---------- */
  function onAdopt(name, color) {
    state = Cat.create(name, color);
    state.lastDaily = todayStr();
    anim = freshAnim();
    particles = [];
    warned = {};
    careAcc = 0;
    busyUntil = 0;
    mode = 'game';
    lastTick = Date.now();
    applyLook();
    UI.showGame();
    UI.update(state, false);
    UI.toast('WELCOME HOME, ' + state.name + '!', 'success');
    Sfx.play('levelup');
    burst('heart', 6);
    saveNow();
  }

  var SOUND_FOR = { feed: 'eat', play: 'play', clean: 'clean', pet: 'pet' };

  function onAction(a) {
    if (mode !== 'game' || !state || UI.isModalOpen()) return;
    if (a === 'shop') {
      Sfx.play('click');
      UI.openShop(state);
      return;
    }
    var now = performance.now();
    if (trans) return;
    if (now < busyUntil && a !== 'sleep') {
      UI.toast('ONE THING AT A TIME!', 'warn');
      UI.shake(a);
      return;
    }
    var r = Cat.perform(state, a);
    if (!r.ok) {
      UI.toast(r.msg, r.type);
      UI.shake(a);
      Sfx.play(r.type === 'error' ? 'error' : 'click');
      return;
    }

    var dur = Cat.COOLDOWN[a];
    if (a === 'sleep') {
      anim.action = null;
      anim.walking = false;
      Sfx.play(state.sleeping ? 'sleep' : 'wake');
      if (state.sleeping) warned.energy = false;
    } else {
      busyUntil = now + dur;
      anim.action = a;
      anim.start = now;
      anim.end = now + dur;
      anim.walking = false;
      Sfx.play(SOUND_FOR[a]);
      if (a === 'pet' && !state.sleeping) setTimeout(function () { Sfx.play('meow'); }, 450);
    }
    UI.cooldown(a, dur);
    UI.toast(r.msg, r.type);
    if (r.coins) floatText('+' + r.coins, '#b07a00');
    handleUps(r.ups);
    UI.update(state, a !== 'sleep');
    setTimeout(function () { if (state) UI.update(state, false); }, dur + 20);
    saveNow();
  }

  function handleUps(ups) {
    (ups || []).forEach(function (u, i) {
      setTimeout(function () {
        UI.levelUp(u.level, u.bonus);
        Sfx.play('levelup');
        burst('star', 14);
      }, 500 + i * 2700);
    });
  }

  function onBuy(id) {
    if (!state) return;
    var r = Cat.buy(state, id);
    Sfx.play(r.ok ? 'coin' : 'error');
    UI.refreshShop(state, r);
    UI.update(state, performance.now() < busyUntil);
    if (r.ok) saveNow();
  }

  /* ---------- customisation ---------- */
  function applyLook() {
    UI.applyShell(state.shell);
    UI.setKeychain(state.keychain, state.color);
  }

  function onOpenStyle() {
    if (!state) return;
    Sfx.play('click');
    UI.openStyle(state);
  }

  function onOpenShop(tab) {
    if (!state) return;
    UI.openShop(state, tab);
  }

  function onShell(id) {
    if (!state || Cat.SHELLS.indexOf(id) < 0) return;
    state.shell = id;
    UI.applyShell(id);
    UI.refreshStyle(state);
    Sfx.play('click');
    saveNow();
  }

  function onBuyKeychain(id) {
    if (!state) return;
    var r = Cat.buyKeychain(state, id);
    Sfx.play(r.ok ? 'coin' : 'error');
    if (r.ok) {
      UI.setKeychain(state.keychain, state.color);
      UI.jingle();
      setTimeout(function () { Sfx.play('jingle'); }, 180);
    }
    UI.refreshShop(state, r, r.ok);
    UI.update(state, performance.now() < busyUntil);
    if (r.ok) saveNow();
  }

  function onEquipKeychain(id) {
    if (!state) return;
    var r = Cat.equipKeychain(state, id);
    if (r.ok) {
      UI.setKeychain(state.keychain, state.color);
      if (state.keychain) { UI.jingle(); Sfx.play('jingle'); } else Sfx.play('click');
      saveNow();
    } else {
      Sfx.play('error');
    }
    UI.refreshShop(state, r, true);
  }

  /* ---------- travelling between scenes ---------- */
  function onOpenMap() {
    if (!state) return;
    Sfx.play('click');
    UI.openMap(state, isNight());
  }

  /** target: a scene id, or +1/-1 to step through the list. */
  function onTravel(target) {
    if (mode !== 'game' || !state || trans || UI.isModalOpen()) return;
    var ids = Scenes.IDS;
    var to = typeof target === 'number'
      ? ids[(ids.indexOf(state.scene) + target + ids.length) % ids.length]
      : target;
    if (ids.indexOf(to) < 0 || to === state.scene) return;
    if (state.sleeping) {
      UI.toast('SHH! ' + state.name + ' IS SLEEPING', 'error');
      Sfx.play('error');
      return;
    }
    if (performance.now() < busyUntil) {
      UI.toast('ONE THING AT A TIME!', 'warn');
      return;
    }
    trans = { start: performance.now(), to: to, dir: typeof target === 'number' ? target : 1, switched: false };
    anim.action = null;
    anim.walking = false;
    Sfx.play('travel');
  }

  function updateTransition(t) {
    if (!trans) return;
    var p = (t - trans.start) / TRANS_MS;
    if (p >= 0.5 && !trans.switched) {
      trans.switched = true;
      state.scene = trans.to;
      particles = [];
      spawnTimers = {};
      // the cat walks in from the side it was heading to
      anim.x = trans.dir < 0 ? W - 32 : 0;
      anim.target = 32;
      anim.dir = trans.dir < 0 ? -1 : 1;
      anim.walking = true;
      UI.update(state, false);
      UI.toast('WELCOME TO ' + Scenes.get(state.scene).label + '!', 'success');
      saveNow();
    }
    if (p >= 1) trans = null;
  }

  function drawTransition(t) {
    if (!trans) return;
    var p = Math.min(1, (t - trans.start) / TRANS_MS);
    var c = p < 0.5 ? p * 2 : (1 - p) * 2;
    sctx.fillStyle = '#3d2c5c';
    for (var row = 0; row < 8; row++) {
      var w = Math.ceil(Math.min(1, c * 1.15 + (row % 2) * 0.05) * W / 4) * 4;
      if (row % 2) sctx.fillRect(W - w, row * 8, w, 8);
      else sctx.fillRect(0, row * 8, w, 8);
    }
  }

  function onReset() {
    SaveStore.clear(true); // keeps a copy so the reset can be undone
    state = null;
    particles = [];
    warned = {};
    anim = freshAnim();
    trans = null;
    mode = 'setup';
    UI.applyShell('lavender');
    UI.setKeychain('');
    UI.showSetup(SaveStore.loadTrash());
  }

  /* ---------- save data: backup / restore / install ---------- */
  function dataInfo() {
    return {
      lastBackup: settings.lastBackup,
      canInstall: Pwa.canInstall(),
      iosHint: Pwa.secure && Pwa.isIOS() && !Pwa.isStandalone()
    };
  }

  function onOpenData() {
    if (!state) return;
    Sfx.play('click');
    UI.openData(dataInfo());
  }

  function onExport() {
    if (!state) return;
    saveNow();
    try {
      var json = JSON.stringify(SaveStore.exportData(state), null, 2);
      var blob = new Blob([json], { type: 'application/json' });
      var safeName = state.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cat';
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'meowtopia-' + safeName + '-' + todayStr() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      settings.lastBackup = Date.now();
      SaveStore.saveSettings(settings);
      Sfx.play('coin');
      UI.toast('BACKUP DOWNLOADED!', 'success');
      if (UI.isModalOpen()) UI.openData(dataInfo());
    } catch (e) {
      UI.alertBox('BACKUP FAILED', 'YOUR BROWSER BLOCKED THE DOWNLOAD');
    }
  }

  function onImportFile(text) {
    var r = SaveStore.importData(text);
    if (r.error) {
      Sfx.play('error');
      UI.alertBox('CAN NOT RESTORE', r.error);
      return;
    }
    UI.confirmRestore(r.state, r.exportedAt, state, function () { restore(r.state, 'RESTORED ' + r.state.name + '!'); });
  }

  function onUndoReset() {
    var t = SaveStore.loadTrash();
    if (!t) { UI.showSetup(null); return; }
    Sfx.play('click');
    restore(t, 'WELCOME BACK, ' + t.name + '!');
    SaveStore.clearTrash();
  }

  /** Replace the current game with a restored cat (from a file or an undone reset). */
  function restore(s, msg) {
    s.lastSaved = Date.now();   // no offline decay for the time the backup sat in a folder
    s.lastDaily = todayStr();   // a restore never grants an extra daily bonus
    state = s;
    anim = freshAnim();
    particles = [];
    warned = {};
    careAcc = 0;
    busyUntil = 0;
    trans = null;
    mode = 'game';
    lastTick = Date.now();
    applyLook();
    UI.showGame();
    UI.update(state, false);
    UI.toast(msg, 'success');
    Sfx.play('levelup');
    burst('heart', 8);
    saveNow();
  }

  function onInstall() {
    Pwa.install().then(function (ok) {
      if (ok && state) UI.toast('MEOWTOPIA INSTALLED!', 'success');
    });
  }

  /** A gentle reminder when the last backup is old (once per session). */
  var remindedBackup = false;
  function maybeRemindBackup() {
    if (remindedBackup || !state || state.level < 2) return;
    var week = 7 * 24 * 3600 * 1000;
    if (Date.now() - (settings.lastBackup || 0) < week) return;
    remindedBackup = true;
    UI.toast('TIP: BACKUP YOUR CAT IN DATA', 'info');
  }

  function onToggleSound() {
    settings.sound = !settings.sound;
    SaveStore.saveSettings(settings);
    Sfx.setEnabled(settings.sound);
    UI.setSound(settings.sound);
    if (settings.sound) Sfx.play('coin');
  }

  /* ---------- particles ---------- */
  function spawn(type, x, y, vx, vy, life, extra) {
    if (particles.length > 90) particles.shift();
    var p = { type: type, x: x, y: y, vx: vx, vy: vy, life: life, max: life, g: 0 };
    if (extra) for (var k in extra) p[k] = extra[k];
    particles.push(p);
  }

  function catCenter() { return Math.round(anim.x) + 16; }

  function burst(type, n) {
    var cx = catCenter();
    for (var i = 0; i < n; i++) {
      var ang = (i / n) * Math.PI * 2;
      spawn(type, cx + Math.cos(ang) * 6, GROUND_Y + 14 + Math.sin(ang) * 4,
        Math.cos(ang) * rand(10, 22), Math.sin(ang) * rand(10, 18) - 10, rand(0.9, 1.4));
    }
  }

  function floatText(text, color) {
    var key = text + color;
    if (!textCache[key]) textCache[key] = PixelFont.render(text, { scale: 1, color: color, shadow: '#fffaf0' });
    spawn('text', catCenter() + 10, GROUND_Y + 2, 0, -9, 1.3, { img: textCache[key] });
  }

  function every(name, ms, t) {
    if (!spawnTimers[name] || t - spawnTimers[name] >= ms) { spawnTimers[name] = t; return true; }
    return false;
  }

  function updateParticles(dt, t, look) {
    var cx = Math.round(anim.x);
    var acting = anim.action && t < anim.end;
    var flip = look.flip;

    if (acting) {
      switch (anim.action) {
        case 'feed':
          if (every('crumb', 230, t)) spawn('crumb', cx + 16 + rand(-3, 3), 54, rand(-8, 8), -14, 0.6, { g: 50 });
          break;
        case 'play':
          if (every('star', 260, t)) spawn('star', cx + rand(4, 28), GROUND_Y + rand(0, 14), rand(-6, 6), -12, 0.8);
          break;
        case 'clean':
          if (every('bubble', 110, t)) spawn('bubble', cx + rand(7, 26), GROUND_Y + rand(6, 28), rand(-4, 4), -10, rand(0.8, 1.3));
          break;
        case 'pet':
          if (every('heart', 330, t)) spawn('heart', cx + 16 + rand(-6, 6), GROUND_Y + 4, rand(-4, 4), -14, 1.1);
          break;
      }
    } else if (state.sleeping) {
      if (every('z', 1100, t)) {
        var hx = flip ? cx + 21 : cx + 12;
        spawn('z', hx + (flip ? -2 : 2), GROUND_Y + 10, flip ? -5 : 5, -6, 2.2);
      }
    } else {
      if (state.cleanliness < 25 && every('stink', 650, t)) {
        spawn('stink', cx + rand(9, 22), GROUND_Y + 16, 0, -6, 1.4);
      }
      if (state.happiness < 12 && every('drop', 900, t)) {
        spawn('drop', cx + (Math.random() < 0.5 ? 11 : 21), GROUND_Y + 15 + (look.look.headDy || 0), 0, 10, 0.9);
      }
    }

    ambient(t);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'bubble' || p.type === 'z') p.x += Math.sin((p.max - p.life) * 6) * 0.15;
      if (p.type === 'butterfly') p.y += Math.sin((p.max - p.life) * 5 + (p.wave || 0)) * 0.35;
      if (p.type === 'snow') p.x += Math.sin((p.max - p.life) * 3 + p.y) * 0.08;
      if ((p.type === 'snow' && p.y > 63) || p.x < -6 || p.x > 102) { particles.splice(i, 1); continue; }
    }
  }

  /** Little bits of life for each place. */
  function ambient(t) {
    var night = isNight();
    switch (state.scene) {
      case 'park':
        if (night) {
          if (every('amb', 900, t)) spawn('firefly', rand(4, 92), rand(30, 50), rand(-3, 3), rand(-2, 2), 2.5);
        } else if (every('amb', 2600, t)) {
          var fromLeft = Math.random() < 0.5;
          spawn('butterfly', fromLeft ? -2 : 98, rand(26, 44), fromLeft ? rand(8, 14) : -rand(8, 14), 0, 9,
            { color: ['#ff9fbc', '#ffd166', '#c4e4ff'][Math.floor(rand(0, 3))], wave: rand(0, 6) });
        }
        break;
      case 'beach':
        if (every('amb', 700, t)) spawn('glint', rand(2, 92), rand(28, 42), 0, 0, 0.5);
        break;
      case 'cafe':
        if (every('amb', 420, t)) spawn('steam', 75 + rand(0, 2), 25, rand(-1, 1), -5, 1.6);
        break;
      case 'forest':
        if (every('amb', 260, t)) spawn('ember', 76 + rand(-2, 2), 45, rand(-2, 2), -10, 1.2);
        if (night && every('amb2', 800, t)) spawn('firefly', rand(4, 92), rand(26, 50), rand(-3, 3), rand(-2, 2), 2.5);
        break;
      case 'snow':
        if (every('amb', 110, t)) spawn('snow', rand(-4, 96), -1, rand(-2, 4), rand(8, 14), 7);
        break;
    }
  }

  /* ---------- behaviour (idle / walking) ---------- */
  function updateBehavior(t, dt) {
    var acting = anim.action && t < anim.end;
    if (!acting && anim.action) anim.action = null;
    if (trans && !trans.switched) { anim.walking = false; return; }
    if (state.sleeping || acting) { anim.walking = false; return; }

    var m = Cat.mood(state);
    var slow = m === 'sleepy' || m === 'sad' || m === 'hungry';

    if (anim.walking) {
      var speed = slow ? 6 : (m === 'happy' ? 14 : 10);
      var d = anim.target - anim.x;
      var stepv = speed * dt;
      if (Math.abs(d) <= stepv) {
        anim.x = anim.target;
        anim.walking = false;
        anim.nextDecision = t + rand(2000, 5000);
      } else {
        anim.x += (d > 0 ? 1 : -1) * stepv;
        anim.dir = d > 0 ? 1 : -1;
      }
    } else if (t >= anim.nextDecision) {
      if (Math.random() < (slow ? 0.25 : 0.6)) {
        anim.target = Math.round(rand(0, W - 34));
        if (Math.abs(anim.target - anim.x) > 6) anim.walking = true;
        else anim.nextDecision = t + 2000;
      } else {
        anim.nextDecision = t + rand(2500, 5000);
      }
    }

    if (m === 'happy' && !anim.walking && t >= anim.nextHop) {
      anim.hopStart = t;
      anim.nextHop = t + rand(3500, 6500);
    }
    if (t >= anim.nextBlink) {
      anim.blinkEnd = t + 140;
      anim.nextBlink = t + rand(2200, 4800);
    }
  }

  /** Decide the cat's pose/expression for this frame from its state and current action. */
  function computeLook(t) {
    var m = Cat.mood(state);
    var tailSpeed = m === 'happy' ? 300 : (m === 'sad' || m === 'sleepy') ? 900 : 450;
    var seq = [0, 1, 0, 2];
    var L = {
      pose: 'sit', eyes: 'open', mouth: 'w',
      tail: seq[Math.floor(t / tailSpeed) % 4],
      dirty: state.cleanliness < 40
    };
    var yOff = 0;
    var flip = anim.dir < 0;
    var acting = anim.action && t < anim.end;
    var p = acting ? t - anim.start : 0;

    if (acting && anim.action === 'feed') {
      var chew = Math.floor(p / 220) % 2;
      L.headDy = chew ? 3 : 2;
      L.eyes = 'happy';
      L.mouth = chew ? 'open' : 'w';
    } else if (acting && anim.action === 'play') {
      L.pose = 'jump';
      L.eyes = 'happy';
      L.mouth = 'open';
      yOff = -Math.round(Math.abs(Math.sin(p / 1000 * Math.PI * 2.2)) * 9);
      flip = Math.sin(p / 350) < 0;
    } else if (acting && anim.action === 'clean') {
      L.eyes = 'closed';
      L.mouth = Math.floor(p / 300) % 2 ? 'w' : 'flat';
      L.blush = true;
      L.dirty = p < (anim.end - anim.start) / 2 && state.cleanliness < 80;
      yOff = Math.floor(p / 120) % 2 ? 0 : -1;
    } else if (acting && anim.action === 'pet') {
      L.eyes = 'happy';
      L.mouth = 'w';
      L.blush = true;
      L.headDy = Math.floor(p / 250) % 2;
      if (state.sleeping) { L.pose = 'sleep'; L.eyes = 'closed'; L.breath = 0; }
    } else if (state.sleeping) {
      L.pose = 'sleep';
      L.eyes = 'closed';
      L.mouth = 'w';
      L.breath = Math.floor(t / 900) % 2;
      L.tail = Math.floor(t / 1400) % 2;
    } else {
      switch (m) {
        case 'hungry': L.eyes = 'wide'; L.mouth = Math.floor(t / 700) % 3 === 0 ? 'open' : 'sad'; break;
        case 'sleepy': L.eyes = 'sleepy'; L.mouth = 'flat'; L.headDy = Math.floor(t / 1500) % 2; break;
        case 'sad': L.eyes = 'sad'; L.mouth = 'sad'; L.ears = 2; L.headDy = 1; L.tear = state.happiness < 12; break;
        case 'dirty': L.eyes = 'open'; L.mouth = 'flat'; break;
        case 'happy': L.eyes = Math.floor(t / 2600) % 3 === 2 ? 'happy' : 'open'; L.mouth = 'w'; L.blush = true; break;
        default: L.eyes = 'open'; L.mouth = 'w';
      }
      if (anim.walking) {
        var wf = Math.floor(t / 180) % 2;
        L.legs = wf ? 'walkA' : 'walkB';
        yOff = wf ? -1 : 0;
      }
      if (anim.hopStart >= 0 && t - anim.hopStart < 500) {
        yOff = -Math.round(Math.sin((t - anim.hopStart) / 500 * Math.PI) * 5);
        L.eyes = 'happy';
        L.mouth = 'open';
      }
      if (t < anim.blinkEnd && (L.eyes === 'open' || L.eyes === 'wide' || L.eyes === 'sad')) L.eyes = 'blink';
    }
    return { look: L, yOff: yOff, flip: flip, mood: m, acting: acting };
  }

  var THOUGHT_FOR = { hungry: 'fish', sleepy: 'moon', dirty: 'drop', sad: 'heart' };

  /* ---------- rendering ---------- */
  function drawScene(t, r) {
    var night = isNight();
    Scenes.draw(sctx, state.scene, { night: night, t: t });

    var cx = Math.round(anim.x);
    var cy = GROUND_Y + r.yOff;
    var sleeping = r.look.pose === 'sleep';

    if (sleeping) Sprite.drawCushion(sctx, cx + 17, 58);
    Sprite.drawShadow(sctx, cx + (sleeping ? 17 : 16), 59, (sleeping ? 12 : 8) + Math.round(r.yOff / 3));
    Sprite.drawCat(sctx, Sprite.getCat(r.look), cx, cy, state.color, r.flip);

    if (r.acting && anim.action === 'feed') {
      var prog = (t - anim.start) / (anim.end - anim.start);
      Sprite.drawBowl(sctx, cx + 10, 54, 1 - prog);
    }
    if (r.acting && anim.action === 'play') {
      var p = (t - anim.start) / 1000;
      Sprite.drawYarn(sctx, cx + 16 + Math.sin(p * 4) * 20, 55 - Math.abs(Math.sin(p * 7)) * 8);
    }

    if (state.sleeping) Sprite.dim(sctx, W, H);

    if (!r.acting && !state.sleeping && THOUGHT_FOR[r.mood] && Math.floor(t / 1600) % 2 === 0) {
      var tx = Math.min(W - 12, cx + 24);
      Sprite.drawThought(sctx, tx, Math.max(1, cy + 1), THOUGHT_FOR[r.mood]);
    }

    for (var i = 0; i < particles.length; i++) Sprite.drawParticle(sctx, particles[i]);
    drawTransition(t);
  }

  function drawPreview(t) {
    var blink = Math.floor(t / 160) % 22 === 0;
    var look = {
      pose: 'sit', eyes: blink ? 'blink' : 'open', mouth: 'w',
      tail: [0, 1, 0, 2][Math.floor(t / 450) % 4], blush: true
    };
    pctx.clearRect(0, 0, preview.width, preview.height);
    Sprite.drawCat(pctx, Sprite.getCat(look), 0, 0, UI.getSelectedColor(), false, 4);
  }

  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.1, Math.max(0, (t - (lastFrame || t)) / 1000));
    lastFrame = t;
    if (mode === 'setup') { drawPreview(t); return; }
    if (!state) return;
    updateTransition(t);
    updateBehavior(t, dt);
    var r = computeLook(t);
    updateParticles(dt, t, r);
    drawScene(t, r);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
