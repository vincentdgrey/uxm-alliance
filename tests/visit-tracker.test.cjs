const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const trackerSource = read("js/visit-tracker.js");
const sqlSource = read("db/supabase/visitors-api.sql");

const pageFiles = [
  { file: "index.html", src: "js/visit-tracker.js" },
  { file: "pages/rules.html", src: "../js/visit-tracker.js" },
  { file: "pages/daily-activities.html", src: "../js/visit-tracker.js" },
  { file: "pages/alliance.html", src: "../js/visit-tracker.js" },
  { file: "pages/strategy.html", src: "../js/visit-tracker.js" },
  { file: "pages/hero-upgrade.html", src: "../js/visit-tracker.js" },
  { file: "pages/tutorials.html", src: "../js/visit-tracker.js" },
  { file: "pages/kingdom.html", src: "../js/visit-tracker.js" },
  { file: "pages/contact.html", src: "../js/visit-tracker.js" },
  { file: "pages/chronometer.html", src: "../js/visit-tracker.js" }
];

function makeStorage(initial) {
  const map = new Map(Object.entries(initial || {}));
  return {
    map,
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); }
  };
}

const DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/* Arnes en vm sin DOM: captura listeners de load, callbacks idle y timers. */
function createHarness(options = {}) {
  const fetchCalls = [];
  const idleQueue = [];
  const loadListeners = [];
  const timers = [];
  const now = options.now || new Date(2027, 0, 1, 12, 0, 0);
  const storage = options.storage === undefined ? makeStorage() : options.storage;
  const fetchImpl = options.fetchImpl || (() => Promise.resolve({ ok: true, status: 204 }));

  const locationObj = options.location || {
    origin: "https://vincentdgrey.github.io",
    pathname: "/uxm-alliance/index.html",
    search: "?lang=es",
    href: "https://vincentdgrey.github.io/uxm-alliance/index.html?lang=es#top"
  };

  const navigatorObj = Object.assign({
    userAgent: DEFAULT_UA,
    language: "es-AR",
    maxTouchPoints: 0
  }, options.navigator || {});

  const documentObj = {
    readyState: options.readyState || "interactive",
    referrer: options.referrer !== undefined ? options.referrer : "https://www.google.com/"
  };

  const windowObj = {
    location: locationObj,
    navigator: navigatorObj,
    document: documentObj,
    AbortController,
    fetch(url, init) {
      fetchCalls.push({ url, init });
      return fetchImpl(url, init);
    },
    addEventListener(type, cb) {
      if (type === "load") loadListeners.push(cb);
    },
    removeEventListener(type, cb) {
      if (type !== "load") return;
      const index = loadListeners.indexOf(cb);
      if (index >= 0) loadListeners.splice(index, 1);
    },
    setTimeout(cb, ms) {
      timers.push({ cb, ms, cancelled: false });
      return timers.length;
    },
    clearTimeout(id) {
      if (timers[id - 1]) timers[id - 1].cancelled = true;
    }
  };

  if (options.storageGetterThrows) {
    Object.defineProperty(windowObj, "localStorage", {
      get() { throw new Error("localStorage bloqueado"); }
    });
  } else {
    windowObj.localStorage = storage;
  }

  if (!options.useTimeoutFallback) {
    windowObj.requestIdleCallback = function (cb) {
      idleQueue.push(cb);
      return idleQueue.length;
    };
  }

  function FixedDate(...args) {
    return args.length === 0 ? new Date(now.getTime()) : new Date(...args);
  }

  const context = {
    window: windowObj,
    document: documentObj,
    navigator: navigatorObj,
    Date: FixedDate,
    JSON,
    String,
    Number,
    Math,
    Promise
  };

  vm.createContext(context);
  vm.runInContext(trackerSource, context);

  function fireLoad() {
    for (const cb of loadListeners.splice(0)) cb();
  }

  function runIdle() {
    for (const cb of idleQueue.splice(0)) cb();
    /* Respaldo por setTimeout cuando no hay requestIdleCallback: solo timers de 1500 ms. */
    for (const timer of timers.slice()) {
      if (!timer.cancelled && timer.ms === 1500) {
        timer.cancelled = true;
        timer.cb();
      }
    }
  }

  return { windowObj, fetchCalls, timers, idleQueue, fireLoad, runIdle };
}

function flushPromises() {
  return new Promise((resolve) => setImmediate(resolve));
}

/* Ejecuta el flujo completo de una carga de pagina: carga -> load -> idle -> red. */
async function runFullPage(options = {}) {
  const harness = createHarness(options);
  harness.fireLoad();
  harness.runIdle();
  await flushPromises();
  return harness;
}

/* ---------- Inclusion en HTML ---------- */

test("las diez paginas del sitio cargan visit-tracker.js con defer en el head", () => {
  for (const item of pageFiles) {
    const html = read(item.file);
    const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
    const tag = `<script src="${item.src}" defer></script>`;
    assert.ok(head.includes(tag), `${item.file} debe incluir ${tag} en <head>`);

    const resolved = path.posix.normalize(
      (item.file.startsWith("pages/") ? "pages/" : "") + item.src
    );
    assert.equal(resolved, "js/visit-tracker.js", item.file);
    assert.ok(fs.existsSync(path.join(root, resolved)), "js/visit-tracker.js debe existir");
  }
});

test("el stub de redireccion no carga el tracker ni hace peticiones externas", () => {
  const stub = read("pages/actividades-diarias.html");
  assert.doesNotMatch(stub, /visit-tracker\.js/);
});

test("el tracker no depende de app.js ni de i18n y no usa librerias externas", () => {
  assert.doesNotMatch(trackerSource, /XMLHttpRequest|sendBeacon|supabase-js|jsdelivr|unpkg/);
  assert.doesNotMatch(trackerSource, /console\.(error|log)/);
  assert.doesNotMatch(trackerSource, /sb_secret_/);
  assert.doesNotMatch(trackerSource, /window\.I18N|\bbyId\b/);
});

/* ---------- Planificacion no bloqueante ---------- */

test("no hay peticiones de red durante la carga ni antes del tiempo idle", async () => {
  const harness = createHarness();
  assert.equal(harness.fetchCalls.length, 0, "al evaluar el script no debe llamar a fetch");

  harness.fireLoad();
  assert.equal(harness.fetchCalls.length, 0, "en el evento load aun no debe llamar a fetch");

  harness.runIdle();
  assert.equal(harness.fetchCalls.length, 1, "tras el callback idle si se envia la visita");
  await flushPromises();
});

test("si falta requestIdleCallback usa un temporizador diferido", async () => {
  const harness = createHarness({ useTimeoutFallback: true });
  harness.fireLoad();
  assert.equal(harness.fetchCalls.length, 0, "no debe enviarse sincronicamente en load");
  assert.ok(harness.timers.some((t) => t.ms === 1500), "debe programarse un timer de 1500 ms");

  harness.runIdle();
  assert.equal(harness.fetchCalls.length, 1);
  await flushPromises();
});

test("si el script se carga con readyState complete no espera otro evento load", async () => {
  const harness = createHarness({ readyState: "complete" });
  harness.runIdle();
  assert.equal(harness.fetchCalls.length, 1);
  await flushPromises();
});

/* ---------- Peticion y seguridad ---------- */

test("la peticion va a la RPC de Supabase con apikey y opciones seguras", async () => {
  const { fetchCalls } = await runFullPage();
  assert.equal(fetchCalls.length, 1);

  const { url, init } = fetchCalls[0];
  assert.equal(url, "https://tcieolcwgisuftkyzuji.supabase.co/rest/v1/rpc/register_uxm_visit");
  assert.equal(init.method, "POST");
  assert.match(init.headers.apikey, /^sb_publishable_/);
  assert.equal(init.headers["Content-Type"], "application/json");
  assert.equal(init.credentials, "omit");
  assert.equal(init.referrerPolicy, "no-referrer");
  assert.equal(init.cache, "no-store");
  assert.equal(init.redirect, "error");
  assert.equal(init.keepalive, true);
  assert.ok(init.signal instanceof AbortSignal);
  assert.equal(init.signal.aborted, false);
});

test("el payload solo envia los siete campos de entrada, sin pais ni uuid ni timestamps", async () => {
  const { fetchCalls } = await runFullPage();
  const body = JSON.parse(fetchCalls[0].init.body);

  assert.deepEqual(Object.keys(body).sort(), [
    "p_browser", "p_device", "p_language", "p_os", "p_page_url", "p_path", "p_referrer"
  ]);
  assert.equal(body.p_page_url, "https://vincentdgrey.github.io/uxm-alliance/index.html?lang=es");
  assert.equal(body.p_path, "/uxm-alliance/index.html");
  assert.equal(body.p_referrer, "https://www.google.com/");
  assert.equal(body.p_language, "es-AR");
  assert.equal(body.p_browser, "Chrome 131");
  assert.equal(body.p_device, "desktop");
  assert.equal(body.p_os, "Windows");
});

test("el pais nunca se toma de parametros del cliente ni de navigator.language", async () => {
  const { fetchCalls } = await runFullPage({ navigator: { language: "es-MX", userAgent: DEFAULT_UA } });
  const body = JSON.parse(fetchCalls[0].init.body);
  assert.equal("country" in body, false);
  assert.equal("p_country" in body, false);
  assert.equal(body.p_language, "es-MX", "el idioma del navegador se conserva tal cual en language");
});

/* ---------- Deteccion de navegador, dispositivo y SO ---------- */

const uaCases = [
  {
    name: "Chrome en Windows",
    ua: DEFAULT_UA,
    touch: 0,
    expected: ["Chrome 131", "desktop", "Windows"]
  },
  {
    name: "Edge sobre Chromium no se confunde con Chrome",
    ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86",
    touch: 0,
    expected: ["Edge 131", "desktop", "Windows"]
  },
  {
    name: "Firefox en Linux",
    ua: "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
    touch: 0,
    expected: ["Firefox 133", "desktop", "Linux"]
  },
  {
    name: "Safari en macOS",
    ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15",
    touch: 0,
    expected: ["Safari 18", "desktop", "macOS"]
  },
  {
    name: "Safari en iPhone es iOS y mobile, no macOS",
    ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1",
    touch: 5,
    expected: ["Safari 18", "mobile", "iOS"]
  },
  {
    name: "Chrome en Android telefono",
    ua: "Mozilla/5.0 (Linux; Android 15; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    touch: 5,
    expected: ["Chrome 131", "mobile", "Android"]
  },
  {
    name: "Android tablet sin Mobile se detecta como tablet",
    ua: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    touch: 5,
    expected: ["Chrome 131", "tablet", "Android"]
  },
  {
    name: "Samsung Internet en tablet",
    ua: "Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Safari/537.36",
    touch: 5,
    expected: ["Samsung Internet 27", "tablet", "Android"]
  },
  {
    name: "iPad con UA de Macintosh y pantalla tactil es iOS tablet",
    ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
    touch: 5,
    expected: ["Safari 17", "tablet", "iOS"]
  },
  {
    name: "Chrome OS no se clasifica como Linux",
    ua: "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    touch: 0,
    expected: ["Chrome 131", "desktop", "Chrome OS"]
  },
  {
    name: "User-Agent vacio usa respaldos",
    ua: "",
    touch: 0,
    expected: ["Other", "desktop", "Unknown"]
  }
];

for (const item of uaCases) {
  test("deteccion: " + item.name, async () => {
    const { fetchCalls } = await runFullPage({
      navigator: { userAgent: item.ua, language: "en-US", maxTouchPoints: item.touch }
    });
    const body = JSON.parse(fetchCalls[0].init.body);
    assert.deepEqual(
      [body.p_browser, body.p_device, body.p_os],
      item.expected
    );
  });
}

test("referrer vacio y language ausente se guardan como null, no como cadena vacia", async () => {
  const { fetchCalls } = await runFullPage({
    referrer: "",
    navigator: { userAgent: DEFAULT_UA, language: "" }
  });
  const body = JSON.parse(fetchCalls[0].init.body);
  assert.equal(body.p_referrer, null);
  assert.equal(body.p_language, null);
});

/* ---------- Deduplicacion diaria por navegador ---------- */

test("solo se inserta una fila por dia calendario por navegador", async () => {
  const storage = makeStorage();

  /* Primera visita del dia. */
  const first = await runFullPage({ storage, now: new Date(2027, 0, 1, 9, 0, 0) });
  assert.equal(first.fetchCalls.length, 1);
  assert.equal(storage.map.get("uxmVisitTrackedDay"), "2027-01-01");

  /* Segunda carga el mismo dia (otra pagina o recarga): cero peticiones. */
  const second = await runFullPage({
    storage,
    now: new Date(2027, 0, 1, 23, 59, 0),
    location: {
      origin: "https://vincentdgrey.github.io",
      pathname: "/uxm-alliance/pages/strategy.html",
      search: "",
      href: "https://vincentdgrey.github.io/uxm-alliance/pages/strategy.html"
    }
  });
  assert.equal(second.fetchCalls.length, 0, "no debe volver a insertar el mismo dia");

  /* Dia siguiente: vuelve a registrar una vez y actualiza la marca. */
  const nextDay = await runFullPage({ storage, now: new Date(2027, 0, 2, 0, 5, 0) });
  assert.equal(nextDay.fetchCalls.length, 1, "el dia siguiente si registra de nuevo");
  assert.equal(storage.map.get("uxmVisitTrackedDay"), "2027-01-02");

  /* El contador local del footer usa otras claves y no se toca. */
  assert.equal(storage.map.has("uxmVisitCount"), false);
  assert.equal(storage.map.has("uxmVisitSession"), false);
});

/* ---------- Resiliencia ante fallos ---------- */

test("un HTTP no exitoso (p. ej. RPC aun no desplegada) no marca el dia y permite reintentar", async () => {
  const storage = makeStorage();
  const failing = await runFullPage({
    storage,
    fetchImpl: () => Promise.resolve({ ok: false, status: 404 })
  });
  assert.equal(failing.fetchCalls.length, 1);
  assert.equal(storage.map.has("uxmVisitTrackedDay"), false);

  const retry = await runFullPage({ storage });
  assert.equal(retry.fetchCalls.length, 1, "al recuperarse el servicio registra la visita del dia");
  assert.equal(storage.map.get("uxmVisitTrackedDay"), "2027-01-01");
});

test("un rechazo de red o una excepcion sincronica de fetch no rompen ni lanzan", async () => {
  const storage = makeStorage();
  const rejected = await runFullPage({
    storage,
    fetchImpl: () => Promise.reject(new Error("sin conexion"))
  });
  assert.equal(rejected.fetchCalls.length, 1);
  assert.equal(storage.map.has("uxmVisitTrackedDay"), false);

  const throwing = await runFullPage({
    fetchImpl: () => { throw new Error("fetch bloqueado"); }
  });
  assert.equal(throwing.fetchCalls.length, 1);
});

test("el timeout aborta la peticion a los 8 segundos y limpia el temporizador", async () => {
  const storage = makeStorage();
  let abortedBySignal = false;

  const harness = createHarness({
    storage,
    fetchImpl: (url, init) => new Promise((resolve, reject) => {
      init.signal.addEventListener("abort", () => {
        abortedBySignal = true;
        reject(new Error("aborted"));
      });
    })
  });

  harness.fireLoad();
  harness.runIdle();
  assert.equal(harness.fetchCalls.length, 1);

  const timeoutTimer = harness.timers.find((t) => t.ms === 8000);
  assert.ok(timeoutTimer, "debe existir un temporizador de timeout de 8000 ms");
  timeoutTimer.cb();

  await flushPromises();
  assert.equal(abortedBySignal, true, "el AbortController debe haberse abortado");
  assert.equal(timeoutTimer.cancelled, true, "el timer se limpia al fallar la peticion");
  assert.equal(storage.map.has("uxmVisitTrackedDay"), false);
});

test("con localStorage bloqueado no lanza errores y el guard en memoria evita duplicados", async () => {
  const blockedStorage = {
    getItem() { throw new Error("bloqueado"); },
    setItem() { throw new Error("bloqueado"); }
  };

  for (const options of [
    { storage: blockedStorage },
    { storageGetterThrows: true }
  ]) {
    const harness = createHarness(options);
    harness.fireLoad();

    /* Reutilizamos el callback idle para simular dos disparos en la misma carga. */
    const idleCallback = harness.idleQueue[0];
    assert.equal(typeof idleCallback, "function");
    idleCallback();
    await flushPromises();
    idleCallback();
    await flushPromises();

    assert.equal(harness.fetchCalls.length, 1, "el guard en memoria evita envios repetidos en la misma carga");
  }
});

/* ---------- Contrato del script SQL y seguridad en base de datos ---------- */

test("el SQL mantiene RLS y acceso directo revocado en public.visitors", () => {
  assert.match(sqlSource, /alter table public\.visitors enable row level security/);
  assert.match(sqlSource, /revoke all on table public\.visitors from anon, authenticated/);
  assert.doesNotMatch(sqlSource, /grant\s+(all|select|update|delete)[^;]*on\s+(table\s+)?public\.visitors/i);
  assert.doesNotMatch(sqlSource, /grant\s+[^;]*on\s+(table\s+)?public\.visitors\s+to\s+(anon|authenticated|public)\b/i);
  assert.doesNotMatch(sqlSource, /create policy [^\n]*for\s+(select|update|delete|all)/i);
});

test("uxm_rpc_owner solo tiene INSERT por columnas y su politica RLS de insercion", () => {
  assert.match(
    sqlSource,
    /grant insert \(page_url, referrer, language, country, browser, device, os, path\)\s+on table public\.visitors to uxm_rpc_owner;/
  );
  assert.match(sqlSource, /create policy uxm_rpc_insert_visitors on public\.visitors\s+for insert to uxm_rpc_owner\s+with check \(true\)/);
  assert.match(sqlSource, /create role uxm_rpc_owner nologin noinherit nobypassrls/);

  /* Grants y politicas sobre la tabla deben crearse como postgres antes del SET ROLE. */
  const setRoleIndex = sqlSource.indexOf("set role uxm_rpc_owner;");
  const grantInsertIndex = sqlSource.indexOf("grant insert (page_url");
  const policyIndex = sqlSource.indexOf("create policy uxm_rpc_insert_visitors");
  assert.ok(setRoleIndex >= 0 && grantInsertIndex > -1 && grantInsertIndex < setRoleIndex);
  assert.ok(policyIndex > -1 && policyIndex < setRoleIndex);
});

test("la RPC es security definer con search_path fijo, timeout y devuelve void", () => {
  assert.match(sqlSource, /create or replace function public\.register_uxm_visit\(/);
  assert.match(sqlSource, /returns void/);
  assert.match(sqlSource, /security definer/);
  assert.match(sqlSource, /set search_path = ''/);
  assert.match(sqlSource, /set statement_timeout = '5s'/);

  const setRoleIndex = sqlSource.indexOf("set role uxm_rpc_owner;");
  const createIndex = sqlSource.indexOf("create or replace function public.register_uxm_visit(");
  const resetIndex = sqlSource.indexOf("reset role;");
  assert.ok(setRoleIndex < createIndex && createIndex < resetIndex);
  assert.doesNotMatch(sqlSource.slice(createIndex, resetIndex), /alter function .* owner to/);
});

test("country se obtiene solo de cf-ipcountry del servidor y nunca de un parametro", () => {
  assert.match(sqlSource, /cf-ipcountry/);
  assert.match(sqlSource, /nullif\(current_setting\('request\.headers', true\), ''\)::jsonb/);
  assert.doesNotMatch(sqlSource, /p_country/);
});

test("EXECUTE queda limitado a anon, limpia permisos temporales y recarga PostgREST", () => {
  assert.match(sqlSource, /revoke all on function public\.register_uxm_visit\(text,text,text,text,text,text,text\) from public;/);
  assert.match(sqlSource, /revoke all on function public\.register_uxm_visit\(text,text,text,text,text,text,text\) from anon, authenticated;/);
  assert.match(sqlSource, /grant execute on function public\.register_uxm_visit\(text,text,text,text,text,text,text\) to anon;/);

  const grantIndex = sqlSource.indexOf("grant uxm_rpc_owner to postgres with set true, inherit true;");
  const setRoleIndex = sqlSource.indexOf("set role uxm_rpc_owner;");
  const resetIndex = sqlSource.indexOf("reset role;");
  const revokeMemberIndex = sqlSource.indexOf("revoke uxm_rpc_owner from postgres;");
  const notifyIndex = sqlSource.indexOf("notify pgrst, 'reload schema';");

  assert.ok(grantIndex > -1 && grantIndex < setRoleIndex);
  assert.ok(resetIndex < revokeMemberIndex && revokeMemberIndex < notifyIndex);
  assert.doesNotMatch(sqlSource, /sb_secret_|service_role/);
});
