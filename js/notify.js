/* Meowtopia — system notifications (Notification API).
 *
 * Without a push server a web page can only notify while it is still running:
 * an open tab (even in the background) or a minimised / backgrounded app window.
 * Once the tab or app is fully closed, nothing can fire. The game tells the player this.
 */
var Notify = (function () {
  'use strict';

  function supported() {
    return 'Notification' in window && window.isSecureContext !== false;
  }

  /** 'granted' | 'denied' | 'default' | 'unsupported' */
  function permission() {
    return supported() ? Notification.permission : 'unsupported';
  }

  /** Ask the browser for permission. Resolves to the resulting permission string. */
  function request() {
    if (!supported()) return Promise.resolve('unsupported');
    if (Notification.permission !== 'default') return Promise.resolve(Notification.permission);
    try {
      var r = Notification.requestPermission(function () {}); // old Safari uses the callback form
      if (r && r.then) return r.then(function () { return Notification.permission; });
    } catch (e) { /* fall through */ }
    return Promise.resolve(Notification.permission);
  }

  /**
   * Show a notification. Uses the service worker when there is one
   * (required on Android), otherwise the plain Notification constructor.
   * Resolves to true when the browser accepted it.
   */
  function send(title, body, tag) {
    if (permission() !== 'granted') return Promise.resolve(false);
    var opts = {
      body: body,
      tag: tag || 'meowtopia',
      renotify: true,
      icon: 'assets/icons/icon-192.png',
      badge: 'assets/icons/icon-192.png',
      lang: 'en'
    };
    function direct() {
      try {
        var n = new Notification(title, opts);
        n.onclick = function () { window.focus(); n.close(); };
        return true;
      } catch (e) {
        return false;
      }
    }
    if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
      return navigator.serviceWorker.getRegistration().then(function (reg) {
        if (reg && reg.showNotification) return reg.showNotification(title, opts).then(function () { return true; });
        return direct();
      }).catch(function () { return direct(); });
    }
    return Promise.resolve(direct());
  }

  return { supported: supported, permission: permission, request: request, send: send };
})();
