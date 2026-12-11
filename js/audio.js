/* Meowtopia — retro sound effects with the Web Audio API (no audio files).
 * The AudioContext is only created after a user gesture (autoplay policy). */
var Sfx = (function () {
  'use strict';

  var ctx = null, master = null, enabled = true;

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch (e) {
      ctx = null;
    }
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    var t0 = ctx.currentTime + start;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }

  var SOUNDS = {
    click: function () { tone(660, 0, 0.05, 'square', 0.04); },
    eat: function () {
      tone(300, 0, 0.07, 'square', 0.06, 200);
      tone(330, 0.15, 0.07, 'square', 0.06, 220);
      tone(300, 0.3, 0.07, 'square', 0.06, 200);
    },
    play: function () {
      [523, 659, 784, 659, 880].forEach(function (f, i) { tone(f, i * 0.07, 0.08, 'square', 0.05); });
    },
    pet: function () {
      tone(880, 0, 0.12, 'triangle', 0.08, 1175);
      tone(1175, 0.12, 0.16, 'triangle', 0.07);
    },
    clean: function () {
      for (var i = 0; i < 5; i++) tone(900 + i * 140, i * 0.06, 0.06, 'sine', 0.07, 1500 + i * 100);
    },
    sleep: function () {
      tone(523, 0, 0.18, 'triangle', 0.07, 392);
      tone(392, 0.2, 0.32, 'triangle', 0.06, 262);
    },
    wake: function () {
      tone(392, 0, 0.1, 'triangle', 0.07);
      tone(523, 0.1, 0.1, 'triangle', 0.07);
      tone(659, 0.2, 0.16, 'triangle', 0.07);
    },
    levelup: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.1, 0.12, 'square', 0.05); });
      tone(1047, 0.42, 0.3, 'triangle', 0.07);
    },
    coin: function () {
      tone(988, 0, 0.06, 'square', 0.05);
      tone(1319, 0.06, 0.14, 'square', 0.05);
    },
    error: function () {
      tone(200, 0, 0.1, 'square', 0.06, 150);
      tone(150, 0.12, 0.15, 'square', 0.06, 110);
    },
    alert: function () {
      tone(740, 0, 0.08, 'square', 0.04);
      tone(740, 0.14, 0.08, 'square', 0.04);
    },
    travel: function () {
      tone(330, 0, 0.25, 'square', 0.04, 880);
      tone(523, 0.3, 0.08, 'square', 0.05);
      tone(784, 0.38, 0.12, 'square', 0.05);
    },
    jingle: function () {
      [1568, 2093, 1760, 2349].forEach(function (f, i) { tone(f, i * 0.05, 0.12, 'triangle', 0.05); });
    },
    meow: function () { tone(720, 0, 0.28, 'sawtooth', 0.035, 460); }
  };

  /** Plays only if sound is on and the context was unlocked by a user gesture. */
  function play(name) {
    if (!enabled || !ctx || ctx.state === 'closed' || !SOUNDS[name]) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      SOUNDS[name]();
    } catch (e) { /* ignore audio errors */ }
  }

  function setEnabled(on) { enabled = !!on; }
  function isEnabled() { return enabled; }

  return { unlock: unlock, play: play, setEnabled: setEnabled, isEnabled: isEnabled };
})();
