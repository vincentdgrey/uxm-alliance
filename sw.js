/* Service Worker minimo para Chronometer: solo notificaciones nativas y foco al pulsarlas.
   No intercepta fetch, no cachea recursos y no hace peticiones externas. */
(function () {
  "use strict";

  self.addEventListener("install", function (event) {
    event.waitUntil(self.skipWaiting());
  });

  self.addEventListener("activate", function (event) {
    event.waitUntil(self.clients.claim());
  });

  function resolveTargetUrl(notification) {
    var fallbackUrl = new URL("pages/chronometer.html", self.registration.scope).href;
    var rawUrl = notification && notification.data ? notification.data.url : "";
    var target = fallbackUrl;
    try {
      var candidate = new URL(String(rawUrl || fallbackUrl), self.registration.scope);
      if (candidate.origin === self.location.origin) target = candidate.href;
    } catch (error) {
      target = fallbackUrl;
    }
    return target;
  }

  self.addEventListener("notificationclick", function (event) {
    event.notification.close();
    var targetUrl = resolveTargetUrl(event.notification);

    event.waitUntil(
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
        var scopePrefix = self.registration.scope;
        for (var i = 0; i < clientList.length; i++) {
          var client = clientList[i];
          if (client && client.url && client.url.indexOf(scopePrefix) === 0 && typeof client.focus === "function") {
            return client.focus();
          }
        }
        for (var j = 0; j < clientList.length; j++) {
          var fallbackClient = clientList[j];
          if (fallbackClient && typeof fallbackClient.focus === "function") {
            return fallbackClient.focus();
          }
        }
        if (typeof self.clients.openWindow === "function") {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
    );
  });
})();
