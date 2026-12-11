/* Meowtopia — LocalStorage persistence, validation and offline-time calculation.
 * (Named SaveStore to avoid clashing with the browser's built-in window.Storage.) */
var SaveStore = (function () {
  'use strict';

  var KEY = 'meowtopia.save.v1';
  var SETTINGS_KEY = 'meowtopia.settings.v1';
  // keys used before the game was renamed; read once, then migrated to the new keys
  var OLD_KEY = 'catPixel.save.v1';
  var OLD_SETTINGS_KEY = 'catPixel.settings.v1';
  var TRASH_KEY = 'meowtopia.lastReset.v1'; // copy of the cat from before the last reset
  var MAX_OFFLINE_MIN = 72 * 60; // never simulate more than 3 days away

  var available = (function () {
    try {
      var k = '__catpixel_test__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  })();

  function num(v, min, max, def, isInt) {
    v = Number(v);
    if (!isFinite(v)) return def;
    if (isInt) v = Math.floor(v);
    return Math.min(max, Math.max(min, v));
  }

  /** Turn untrusted parsed JSON into a valid game state, or null if unusable. */
  function sanitize(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
    var now = Date.now();
    var name = Cat.sanitizeName(typeof d.name === 'string' ? d.name : '').trim() || 'KITTY';
    var color = Sprite.COLORS.indexOf(d.color) >= 0 ? d.color : 'orange';
    var level = num(d.level, 1, Cat.MAX_LEVEL, 1, true);
    var owned = [];
    if (Array.isArray(d.keychains)) {
      d.keychains.forEach(function (id) {
        if (typeof id === 'string' && Cat.findKeychain(id) && owned.indexOf(id) < 0) owned.push(id);
      });
    }
    return {
      name: name,
      color: color,
      hunger: num(d.hunger, 0, 100, 50),
      happiness: num(d.happiness, 0, 100, 50),
      energy: num(d.energy, 0, 100, 50),
      cleanliness: num(d.cleanliness, 0, 100, 50),
      level: level,
      xp: num(d.xp, 0, Cat.xpToNext(level) - 1, 0, true),
      coins: num(d.coins, 0, 9999999, 0, true),
      food: num(d.food, 0, Cat.MAX_FOOD, 0, true),
      sleeping: d.sleeping === true,
      scene: Scenes.IDS.indexOf(d.scene) >= 0 ? d.scene : 'home',
      shell: Cat.SHELLS.indexOf(d.shell) >= 0 ? d.shell : 'lavender',
      keychains: owned,
      keychain: owned.indexOf(d.keychain) >= 0 ? d.keychain : '',
      lastSaved: num(d.lastSaved, 0, 8.64e15, now),
      lastDaily: (typeof d.lastDaily === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.lastDaily)) ? d.lastDaily : '',
      createdAt: num(d.createdAt, 0, 8.64e15, now)
    };
  }

  /** Plain object with only the fields we persist. */
  function serialize(s) {
    return {
      version: 1,
      name: s.name, color: s.color,
      hunger: s.hunger, happiness: s.happiness, energy: s.energy, cleanliness: s.cleanliness,
      level: s.level, xp: s.xp, coins: s.coins, food: s.food,
      sleeping: s.sleeping, scene: s.scene, shell: s.shell,
      keychains: s.keychains.slice(), keychain: s.keychain,
      lastSaved: s.lastSaved, lastDaily: s.lastDaily, createdAt: s.createdAt
    };
  }

  function save(s) {
    if (!available || !s) return false;
    try {
      s.lastSaved = Date.now();
      window.localStorage.setItem(KEY, JSON.stringify(serialize(s)));
      window.localStorage.removeItem(OLD_KEY);
      return true;
    } catch (e) {
      return false;
    }
  }

  function load() {
    if (!available) return null;
    try {
      var raw = window.localStorage.getItem(KEY) || window.localStorage.getItem(OLD_KEY);
      if (!raw) return null;
      return sanitize(JSON.parse(raw));
    } catch (e) {
      return null; // corrupted save -> start fresh
    }
  }

  /** Remove the save. With keepCopy, the old cat is stashed so a reset can be undone. */
  function clear(keepCopy) {
    if (!available) return;
    try {
      var raw = window.localStorage.getItem(KEY) || window.localStorage.getItem(OLD_KEY);
      if (keepCopy && raw) window.localStorage.setItem(TRASH_KEY, raw);
      window.localStorage.removeItem(KEY);
      window.localStorage.removeItem(OLD_KEY);
    } catch (e) { /* ignore */ }
  }

  function loadTrash() {
    if (!available) return null;
    try {
      var raw = window.localStorage.getItem(TRASH_KEY);
      return raw ? sanitize(JSON.parse(raw)) : null;
    } catch (e) {
      return null;
    }
  }

  function clearTrash() {
    if (!available) return;
    try { window.localStorage.removeItem(TRASH_KEY); } catch (e) { /* ignore */ }
  }

  /* ---------- backup files (.json) ---------- */
  var MAX_BACKUP_BYTES = 200000;

  function exportData(s) {
    return {
      app: 'meowtopia',
      format: 1,
      exportedAt: new Date().toISOString(),
      save: serialize(s)
    };
  }

  /** Parse an uploaded backup. Returns { state, exportedAt } or { error }. Never trusts the file. */
  function importData(text) {
    if (typeof text !== 'string' || !text.trim()) return { error: 'THE FILE IS EMPTY' };
    if (text.length > MAX_BACKUP_BYTES) return { error: 'THE FILE IS TOO BIG TO BE A BACKUP' };
    var d;
    try { d = JSON.parse(text); } catch (e) { return { error: 'THIS IS NOT A VALID .JSON FILE' }; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return { error: 'NOT A MEOWTOPIA BACKUP' };
    var raw = null, exportedAt = '';
    if (d.app === 'meowtopia' && d.save && typeof d.save === 'object') {
      raw = d.save;
      exportedAt = typeof d.exportedAt === 'string' ? d.exportedAt.slice(0, 40) : '';
    } else if (typeof d.name === 'string' && 'hunger' in d && 'color' in d) {
      raw = d; // a raw save object
    }
    if (!raw || typeof raw.name !== 'string') return { error: 'NOT A MEOWTOPIA BACKUP' };
    var st = sanitize(raw);
    if (!st) return { error: 'THE BACKUP IS DAMAGED' };
    return { state: st, exportedAt: exportedAt };
  }

  /** Minutes since the last save, clamped to [0, 72h]. A clock set backwards counts as 0. */
  function elapsedMinutes(s) {
    var diff = Date.now() - Number(s.lastSaved);
    if (!isFinite(diff) || diff <= 0) return 0;
    return Math.min(diff / 60000, MAX_OFFLINE_MIN);
  }

  function loadSettings() {
    var def = { sound: true, lastBackup: 0, notify: false };
    if (!available) return def;
    try {
      var d = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) || window.localStorage.getItem(OLD_SETTINGS_KEY) || '{}');
      return {
        sound: typeof d.sound === 'boolean' ? d.sound : true,
        lastBackup: num(d.lastBackup, 0, 8.64e15, 0),
        notify: d.notify === true
      };
    } catch (e) {
      return def;
    }
  }

  function saveSettings(st) {
    if (!available) return;
    try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: !!st.sound, lastBackup: Number(st.lastBackup) || 0, notify: !!st.notify })); } catch (e) { /* ignore */ }
  }

  return {
    available: available, MAX_OFFLINE_MIN: MAX_OFFLINE_MIN,
    save: save, load: load, clear: clear, sanitize: sanitize,
    loadTrash: loadTrash, clearTrash: clearTrash, exportData: exportData, importData: importData,
    elapsedMinutes: elapsedMinutes, loadSettings: loadSettings, saveSettings: saveSettings
  };
})();
