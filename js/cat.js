/* Meowtopia — cat attributes, needs, actions, progression and status rules. No DOM access. */
var Cat = (function () {
  'use strict';

  var STATS = ['hunger', 'happiness', 'energy', 'cleanliness'];

  // Decay per real minute while awake and the page is open.
  var DECAY = { hunger: 1.2, happiness: 0.9, energy: 0.7, cleanliness: 0.6 };
  var SLEEP_ENERGY_GAIN = 12;  // energy restored per minute while sleeping
  var SLEEP_DECAY_MUL = 0.35;  // needs drop slower during sleep
  var OFFLINE_FACTOR = 0.5;    // needs drop at half speed while the game is closed

  var COOLDOWN = { feed: 2600, play: 3200, clean: 2800, pet: 1400, sleep: 800 };

  var SHOP = [
    { id: 'food1', label: 'FOOD X1', qty: 1, price: 8 },
    { id: 'food5', label: 'FOOD X5', qty: 5, price: 35 },
    { id: 'food12', label: 'FOOD X12', qty: 12, price: 80 }
  ];
  var KEYCHAINS = [
    { id: 'heart', label: 'HEART', price: 30 },
    { id: 'star', label: 'STAR', price: 40 },
    { id: 'paw', label: 'PAW', price: 50 },
    { id: 'berry', label: 'BERRY', price: 60 },
    { id: 'fish', label: 'FISH', price: 75 },
    { id: 'bell', label: 'GOLD BELL', price: 90 },
    { id: 'minicat', label: 'MINI ME', price: 150 }
  ];
  var SHELLS = ['lavender', 'sakura', 'mint', 'sky', 'lemon', 'peach', 'midnight'];
  var MAX_FOOD = 99;
  var MAX_LEVEL = 99;

  var NAMES = ['MOCHI', 'TOFU', 'MILO', 'LUNA', 'KIKO', 'NORI', 'PUDDING', 'BEAN', 'MOMO', 'SUSHI', 'BISCUIT', 'PIXEL'];

  function clamp(v) {
    v = Number(v);
    if (!isFinite(v)) return 0;
    return Math.min(100, Math.max(0, v));
  }

  function sanitizeName(raw) {
    return String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9 \-']/g, '')
      .replace(/\s+/g, ' ')
      .slice(0, 10);
  }

  function randomName() { return NAMES[Math.floor(Math.random() * NAMES.length)]; }

  function create(name, color) {
    var now = Date.now();
    return {
      name: sanitizeName(name).trim() || 'KITTY',
      color: color,
      hunger: 80, happiness: 80, energy: 85, cleanliness: 90,
      level: 1, xp: 0, coins: 30, food: 5,
      sleeping: false,
      scene: 'home', shell: 'lavender', keychains: [], keychain: '',
      createdAt: now, lastSaved: now, lastDaily: ''
    };
  }

  function xpToNext(level) { return 20 + (level - 1) * 15; }

  function average(s) {
    return (s.hunger + s.happiness + s.energy + s.cleanliness) / 4;
  }

  /* ---------- Time simulation ---------- */
  function step(s, minutes, factor) {
    var mul = s.sleeping ? SLEEP_DECAY_MUL : 1;
    var happyRate = DECAY.happiness * mul;
    if (s.hunger <= 0) happyRate += 1.0;        // starving makes the cat miserable
    if (s.cleanliness <= 10) happyRate += 0.4;  // so does being very dirty
    s.hunger = clamp(s.hunger - DECAY.hunger * mul * minutes * factor);
    s.happiness = clamp(s.happiness - happyRate * minutes * factor);
    s.cleanliness = clamp(s.cleanliness - DECAY.cleanliness * mul * minutes * factor);
    if (s.sleeping) {
      s.energy = clamp(s.energy + SLEEP_ENERGY_GAIN * minutes);
    } else {
      var er = DECAY.energy + (s.hunger <= 0 ? 0.5 : 0);
      s.energy = clamp(s.energy - er * minutes * factor);
    }
  }

  /** Advance the cat by `minutes`. factor < 1 slows decay (offline). Returns {woke}. */
  function simulate(s, minutes, factor) {
    var woke = false;
    var rem = Math.max(0, Number(minutes) || 0);
    factor = factor == null ? 1 : factor;
    while (rem > 0) {
      var m = Math.min(1, rem);
      step(s, m, factor);
      rem -= m;
      if (s.sleeping && s.energy >= 100) { s.sleeping = false; woke = true; }
    }
    return { woke: woke };
  }

  /* ---------- Progression ---------- */
  function addXp(s, amount) {
    var ups = [];
    s.xp += amount;
    while (s.level < MAX_LEVEL && s.xp >= xpToNext(s.level)) {
      s.xp -= xpToNext(s.level);
      s.level += 1;
      var bonus = 10 + s.level * 5;
      s.coins += bonus;
      ups.push({ level: s.level, bonus: bonus });
    }
    if (s.level >= MAX_LEVEL) s.xp = Math.min(s.xp, xpToNext(s.level) - 1);
    return ups;
  }

  /* ---------- Actions ---------- */
  function yes() { return { ok: true }; }
  function no(reason, hard) { return { ok: false, reason: reason, hard: !!hard }; }

  /** hard = action is blocked by a rule (shown as locked button); soft = just not needed now. */
  function canDo(s, action) {
    switch (action) {
      case 'feed':
        if (s.sleeping) return no('SHH! ' + s.name + ' IS SLEEPING', true);
        if (s.food <= 0) return no('NO FOOD LEFT! VISIT THE SHOP', true);
        if (s.hunger >= 95) return no(s.name + ' IS FULL', false);
        return yes();
      case 'play':
        if (s.sleeping) return no('SHH! ' + s.name + ' IS SLEEPING', true);
        if (s.energy < 15) return no('TOO TIRED TO PLAY. SLEEP FIRST!', true);
        if (s.hunger < 10) return no('TOO HUNGRY TO PLAY. FEED FIRST!', true);
        return yes();
      case 'clean':
        if (s.sleeping) return no('SHH! ' + s.name + ' IS SLEEPING', true);
        if (s.cleanliness >= 95) return no('ALREADY SPARKLING CLEAN', false);
        return yes();
      case 'sleep':
        if (!s.sleeping && s.energy >= 90) return no(s.name + ' IS NOT SLEEPY', false);
        return yes();
      case 'pet':
        return yes();
    }
    return no('UNKNOWN ACTION', true);
  }

  function reward(s, r, xp, coins) {
    s.coins += coins;
    r.coins = coins;
    r.xp = xp;
    r.ups = addXp(s, xp);
  }

  function perform(s, action) {
    var c = canDo(s, action);
    if (!c.ok) return { ok: false, msg: c.reason, type: c.hard ? 'error' : 'warn', ups: [] };
    var r = { ok: true, type: 'success', ups: [], coins: 0, xp: 0 };
    switch (action) {
      case 'feed':
        s.food -= 1;
        s.hunger = clamp(s.hunger + 30);
        s.happiness = clamp(s.happiness + 3);
        r.msg = 'YUM! ' + s.name + ' ATE';
        reward(s, r, 4, 2);
        break;
      case 'play':
        s.happiness = clamp(s.happiness + 18);
        s.energy = clamp(s.energy - 12);
        s.hunger = clamp(s.hunger - 6);
        s.cleanliness = clamp(s.cleanliness - 6);
        r.msg = 'WHEE! PLAYTIME!';
        reward(s, r, 6, 5);
        break;
      case 'sleep':
        if (s.sleeping) {
          s.sleeping = false;
          r.msg = s.name + ' WOKE UP';
          if (s.energy < 40) {
            s.happiness = clamp(s.happiness - 5);
            r.msg += ' (GRUMPY)';
            r.type = 'warn';
          }
        } else {
          s.sleeping = true;
          r.msg = 'GOOD NIGHT, ' + s.name;
          reward(s, r, 1, 0);
        }
        break;
      case 'clean':
        s.cleanliness = clamp(s.cleanliness + 40);
        s.happiness = clamp(s.happiness + 2);
        r.msg = 'SQUEAKY CLEAN!';
        reward(s, r, 4, 3);
        break;
      case 'pet':
        if (s.sleeping) {
          s.happiness = clamp(s.happiness + 3);
          r.msg = 'PURR... (STILL ASLEEP)';
          reward(s, r, 1, 0);
        } else {
          s.happiness = clamp(s.happiness + 7);
          r.msg = 'PURRRR ♥';
          reward(s, r, 2, 0);
        }
        break;
    }
    return r;
  }

  function buy(s, id) {
    var item = null;
    for (var i = 0; i < SHOP.length; i++) if (SHOP[i].id === id) item = SHOP[i];
    if (!item) return { ok: false, msg: 'ITEM NOT FOUND', type: 'error' };
    if (s.coins < item.price) return { ok: false, msg: 'NOT ENOUGH COINS', type: 'error' };
    if (s.food + item.qty > MAX_FOOD) return { ok: false, msg: 'PANTRY IS FULL (MAX ' + MAX_FOOD + ')', type: 'warn' };
    s.coins -= item.price;
    s.food += item.qty;
    return { ok: true, msg: 'BOUGHT ' + item.label + '!', type: 'success' };
  }

  /* ---------- Keychains ---------- */
  function findKeychain(id) {
    for (var i = 0; i < KEYCHAINS.length; i++) if (KEYCHAINS[i].id === id) return KEYCHAINS[i];
    return null;
  }

  function buyKeychain(s, id) {
    var k = findKeychain(id);
    if (!k) return { ok: false, msg: 'ITEM NOT FOUND', type: 'error' };
    if (s.keychains.indexOf(id) >= 0) return { ok: false, msg: 'YOU ALREADY OWN THIS', type: 'warn' };
    if (s.coins < k.price) return { ok: false, msg: 'NOT ENOUGH COINS', type: 'error' };
    s.coins -= k.price;
    s.keychains.push(id);
    s.keychain = id;
    return { ok: true, msg: k.label + ' KEYCHAIN ON!', type: 'success' };
  }

  /** Equip an owned keychain; equipping the one already worn takes it off. */
  function equipKeychain(s, id) {
    var k = findKeychain(id);
    if (!k || s.keychains.indexOf(id) < 0) return { ok: false, msg: 'BUY IT FIRST', type: 'error' };
    if (s.keychain === id) { s.keychain = ''; return { ok: true, msg: 'KEYCHAIN REMOVED', type: 'success' }; }
    s.keychain = id;
    return { ok: true, msg: k.label + ' KEYCHAIN ON!', type: 'success' };
  }

  /* ---------- Mood & status ---------- */
  function mood(s) {
    if (s.sleeping) return 'sleeping';
    if (s.hunger < 25) return 'hungry';
    if (s.energy < 20) return 'sleepy';
    if (s.happiness < 25) return 'sad';
    if (s.cleanliness < 25) return 'dirty';
    if (average(s) >= 75 && s.happiness >= 70) return 'happy';
    return 'okay';
  }

  var MOOD_TEXT = {
    sleeping: ['SLEEPING... ZZZ', 'calm'],
    hungry: ["I'M SO HUNGRY!", 'bad'],
    sleepy: ['SO SLEEPY...', 'warn'],
    sad: ['FEELING SAD...', 'bad'],
    dirty: ['FEELING DIRTY', 'warn'],
    happy: ['VERY HAPPY!', 'good'],
    okay: ['FEELING OKAY', 'calm']
  };

  function statusInfo(s) {
    var m = mood(s);
    return { mood: m, text: MOOD_TEXT[m][0], tone: MOOD_TEXT[m][1], adj: MOOD_ADJ[m] };
  }

  var MOOD_ADJ = {
    sleeping: 'SLEEPING', hungry: 'HUNGRY', sleepy: 'SLEEPY', sad: 'SAD',
    dirty: 'DIRTY', happy: 'VERY HAPPY', okay: 'DOING OKAY'
  };

  // Thresholds for "needs attention" warnings
  var WARN = {
    hunger: ['IS HUNGRY!', 25],
    happiness: ['IS FEELING SAD', 25],
    energy: ['IS VERY TIRED', 20],
    cleanliness: ['NEEDS A BATH', 25]
  };

  return {
    STATS: STATS, COOLDOWN: COOLDOWN, SHOP: SHOP, WARN: WARN, KEYCHAINS: KEYCHAINS, SHELLS: SHELLS,
    findKeychain: findKeychain, buyKeychain: buyKeychain, equipKeychain: equipKeychain,
    OFFLINE_FACTOR: OFFLINE_FACTOR, MAX_FOOD: MAX_FOOD, MAX_LEVEL: MAX_LEVEL,
    clamp: clamp, sanitizeName: sanitizeName, randomName: randomName,
    create: create, xpToNext: xpToNext, average: average,
    simulate: simulate, addXp: addXp, canDo: canDo, perform: perform, buy: buy,
    mood: mood, statusInfo: statusInfo
  };
})();
