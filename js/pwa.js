/* Meowtopia — Progressive Web App support: manifest, service worker, install prompt.
 * Service workers only run on https:// or localhost. When the game is opened straight
 * from a file (file://) all of this is skipped and the game works exactly as before. */
var Pwa = (function () {
  'use strict';

  var deferredPrompt = null;
  var listeners = [];

  var secure = location.protocol === 'https:' ||
    location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '[::1]';

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function notify() { listeners.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } }); }

  function askPersistentStorage() {
    // makes the browser less likely to evict the save when space runs low
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist(); }).catch(function () {});
    }
  }

  if (secure) {
    // manifest is added only here: on file:// the browser cannot load it anyway
    var link = document.createElement('link');
    link.rel = 'manifest';
    link.href = 'manifest.webmanifest';
    document.head.appendChild(link);

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache unavailable */ });
      });
    }

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      notify();
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      askPersistentStorage();
      notify();
    });
    if (isStandalone()) askPersistentStorage();
  }

  function canInstall() { return !!deferredPrompt; }

  function install() {
    if (!deferredPrompt) return Promise.resolve(false);
    var p = deferredPrompt;
    deferredPrompt = null;
    p.prompt();
    return p.userChoice.then(function (c) { notify(); return c && c.outcome === 'accepted'; })
      .catch(function () { return false; });
  }

  function onChange(fn) { listeners.push(fn); }

  return {
    secure: secure, isStandalone: isStandalone, isIOS: isIOS,
    canInstall: canInstall, install: install, onChange: onChange
  };
})();
