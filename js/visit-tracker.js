/* Registro de visitas diarias en Supabase (tabla public.visitors via RPC).
   Script independiente: no depende de app.js ni de i18n.js y nunca bloquea
   el renderizado. Solo envia la peticion tras window.load y en tiempo idle,
   como maximo una vez por dia calendario local del navegador.

   Seguridad:
   - Usa unicamente la Publishable Key (publica por diseno), en la cabecera apikey.
   - No llama a la tabla directamente: invoca public.register_uxm_visit, que
     sanea longitudes y obtiene country desde cf-ipcountry en el servidor.
   - Cualquier fallo de red, CORS, timeout o almacenamiento se ignora en silencio. */
(function () {
  "use strict";

  var SUPABASE_URL = "https://tcieolcwgisuftkyzuji.supabase.co";
  var SUPABASE_PUBLISHABLE_KEY = "sb_publishable_drysWpOq7Hh40B-gEQTRLA_wUf5iu41";
  var VISIT_API_PATH = "/rest/v1/rpc/register_uxm_visit";
  var VISIT_TRACKED_DAY_KEY = "uxmVisitTrackedDay";
  var VISIT_TIMEOUT = 8000;
  var IDLE_FALLBACK_DELAY = 1500;

  /* Ultimo dia enviado en esta carga de pagina (respaldo si localStorage falla). */
  var inMemorySentDay = null;

  /* ---------- Funciones puras de deteccion ---------- */

  function cleanText(value, maxLength) {
    if (value === null || value === undefined) return null;
    var text = String(value).replace(/^\s+|\s+$/g, "").slice(0, maxLength);
    return text || null;
  }

  function parseBrowser(userAgent) {
    var ua = String(userAgent || "");
    var match;

    match = /Edg(?:e|A|iOS)?\/(\d+)/.exec(ua);
    if (match) return "Edge " + match[1];

    match = /(?:OPR|Opera)\/(\d+)/.exec(ua);
    if (match) return "Opera " + match[1];

    match = /SamsungBrowser\/(\d+)/.exec(ua);
    if (match) return "Samsung Internet " + match[1];

    match = /(?:Firefox|FxiOS)\/(\d+)/.exec(ua);
    if (match) return "Firefox " + match[1];

    match = /(?:Chrome|CriOS)\/(\d+)/.exec(ua);
    if (match) return "Chrome " + match[1];

    match = /Version\/(\d+).*Safari\//.exec(ua);
    if (match) return "Safari " + match[1];

    return "Other";
  }

  function parseOs(userAgent, maxTouchPoints) {
    var ua = String(userAgent || "");
    var touch = Number(maxTouchPoints) || 0;

    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touch > 1)) return "iOS";
    if (/CrOS/.test(ua)) return "Chrome OS";
    if (/Android/i.test(ua)) return "Android";
    if (/Windows/i.test(ua)) return "Windows";
    if (/Mac OS X|Macintosh/i.test(ua)) return "macOS";
    if (/Linux/i.test(ua)) return "Linux";
    return "Unknown";
  }

  function parseDevice(userAgent, maxTouchPoints) {
    var ua = String(userAgent || "");
    var touch = Number(maxTouchPoints) || 0;

    if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && touch > 1)) return "tablet";
    if (/tablet|playbook|silk/i.test(ua)) return "tablet";
    if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return "tablet";
    if (/Mobile|iPhone|iPod|Android/i.test(ua)) return "mobile";
    return "desktop";
  }

  /* Dia calendario local del navegador en formato YYYY-MM-DD. */
  function formatLocalDay(date) {
    var year = date.getFullYear();
    var month = date.getMonth() + 1;
    var day = date.getDate();
    return String(year) + "-" + (month < 10 ? "0" : "") + month + "-" + (day < 10 ? "0" : "") + day;
  }

  function buildPageUrl(loc) {
    var pathname = cleanText(loc && loc.pathname, 300) || "/";
    var search = loc && typeof loc.search === "string" ? loc.search : "";
    var origin = loc && typeof loc.origin === "string" ? loc.origin : "";

    if (origin && origin !== "null") return origin + pathname + search;
    if (loc && loc.href) return String(loc.href);
    return pathname + search;
  }

  function buildPayload(win, nav, doc) {
    var ua = nav.userAgent || "";
    var touch = typeof nav.maxTouchPoints === "number" ? nav.maxTouchPoints : 0;

    return {
      p_page_url: cleanText(buildPageUrl(win.location || {}), 500),
      p_referrer: cleanText(doc.referrer || null, 500),
      p_language: cleanText(nav.language || null, 35),
      p_path: cleanText((win.location && win.location.pathname) || "/", 300),
      p_browser: parseBrowser(ua),
      p_device: parseDevice(ua, touch),
      p_os: parseOs(ua, touch)
    };
  }

  /* ---------- Almacenamiento seguro (nunca lanza) ---------- */

  function readTrackedDay() {
    try {
      if (!window.localStorage) return null;
      return window.localStorage.getItem(VISIT_TRACKED_DAY_KEY);
    } catch (e) {
      return null;
    }
  }

  function writeTrackedDay(day) {
    try {
      if (!window.localStorage) return false;
      window.localStorage.setItem(VISIT_TRACKED_DAY_KEY, day);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- Envio diferido ---------- */

  function trackVisit() {
    try {
      if (typeof window.fetch !== "function") return;

      var today = formatLocalDay(new Date());
      if (inMemorySentDay === today) return;
      if (readTrackedDay() === today) return;

      var payload = buildPayload(window, window.navigator || {}, window.document || {});
      if (!payload.p_path || payload.p_path.charAt(0) !== "/") return;

      var controller = typeof window.AbortController === "function" ? new window.AbortController() : null;
      var timer = null;

      var options = {
        method: "POST",
        headers: {
          "apikey": SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        redirect: "error",
        keepalive: true
      };

      if (controller) {
        options.signal = controller.signal;
        timer = window.setTimeout(function () {
          try { controller.abort(); } catch (e) {}
        }, VISIT_TIMEOUT);
      }

      function clearTimer() {
        if (timer !== null && typeof window.clearTimeout === "function") {
          window.clearTimeout(timer);
          timer = null;
        }
      }

      window.fetch(SUPABASE_URL + VISIT_API_PATH, options).then(function (response) {
        clearTimer();
        /* Solo se marca el dia si la RPC acepto el registro (2xx). */
        if (response && response.ok) {
          inMemorySentDay = today;
          writeTrackedDay(today);
        }
      }, function () {
        /* Fallo de red, timeout o cancelacion: silencio total y reintento en otra carga. */
        clearTimer();
      });
    } catch (e) {
      /* Ningun fallo del tracker puede afectar a la pagina. */
    }
  }

  function scheduleOnIdle() {
    try {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(function () { trackVisit(); }, { timeout: 3000 });
      } else if (typeof window.setTimeout === "function") {
        window.setTimeout(function () { trackVisit(); }, IDLE_FALLBACK_DELAY);
      } else {
        trackVisit();
      }
    } catch (e) {}
  }

  function initTracker() {
    try {
      if (typeof window.addEventListener !== "function") return;

      if (window.document && window.document.readyState === "complete") {
        scheduleOnIdle();
      } else {
        window.addEventListener("load", function onLoad() {
          try { window.removeEventListener("load", onLoad); } catch (e) {}
          scheduleOnIdle();
        });
      }
    } catch (e) {}
  }

  initTracker();
})();
