const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));

function loadPureCore() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read("js/chronometer.js"), context);
  assert.ok(context.window.UxmChronometer, "chronometer.js debe exponer window.UxmChronometer sin tocar document");
  return context.window.UxmChronometer;
}

/* Normaliza objetos creados en el contexto vm para compararlos con deepStrictEqual. */
function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function parts(hours, minutes, seconds) {
  return { hours, minutes, seconds };
}

const LANGUAGES = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

function loadChronometerI18n() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read("js/i18n.js"), context);
  const coreNames = {};
  LANGUAGES.forEach((lang) => {
    coreNames[lang] = context.window.I18N[lang].name;
  });
  vm.runInContext(read("js/i18n/chronometer/i18n.js"), context);
  return { I18N: context.window.I18N, coreNames };
}

function collectStrings(value, output = []) {
  if (typeof value === "string") output.push(value);
  else if (value && typeof value === "object") Object.keys(value).forEach((key) => collectStrings(value[key], output));
  return output;
}

/* ---------- Funciones puras: limites, acarreo y rueda ---------- */

test("constantes y catalogos de Chronometer coinciden con el contrato", () => {
  const C = loadPureCore();
  assert.equal(C.MAX_HOURS, 100);
  assert.equal(C.MAX_MINUTE_SECOND, 59);
  assert.equal(C.ALERT_THRESHOLD_SECONDS, 600);
  assert.equal(C.BANNER_HEIGHT_PX, 32);
  assert.equal(C.STORAGE_KEY, "uxmChronometerStateV1");
  assert.deepEqual(plain(C.TIMER_REASON_KEYS), ["opsSecPersonal", "opsSecAllianceHelp", "caravanRegular", "caravanCommercial"]);
  assert.deepEqual(plain(C.ALARM_REASON_KEYS), ["bonus50Construction", "bonus50Research", "bonus25Soldiers", "bonus100Production", "bonus60Multiple"]);
  assert.equal(C.SLOT_DEFS.filter((s) => s.kind === "alarm").length, 2);
  assert.equal(C.SLOT_DEFS.filter((s) => s.kind === "timer").length, 3);
});

test("segundo sobre 59 pasa a 0 y suma 1 al minuto (con doble acarreo)", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(2, 14, 59), "seconds", 1)), parts(2, 15, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 59, 59), "seconds", 1)), parts(1, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(3, 0, 59), "seconds", 1)), parts(3, 1, 0));
});

test("minuto sobre 59 pasa a 0 y suma 1 a la hora", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(2, 59, 20), "minutes", 1)), parts(3, 0, 20));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 59, 0), "minutes", 1)), parts(1, 0, 0));
});

test("limites minimo 0 y maximo hora 100 sin desbordes", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 0, 0), "seconds", -1)), parts(0, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 0, 0), "minutes", -1)), parts(0, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 0, 0), "hours", -1)), parts(0, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(100, 0, 0), "hours", 1)), parts(100, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(100, 59, 59), "seconds", 1)), parts(100, 59, 59));
  assert.deepEqual(plain(C.stepTimeParts(parts(100, 59, 0), "minutes", 1)), parts(100, 59, 0));
});

test("la rueda hacia abajo toma prestado de la unidad superior y delta 0 no cambia", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 1, 0), "seconds", -1)), parts(0, 0, 59));
  assert.deepEqual(plain(C.stepTimeParts(parts(1, 0, 0), "minutes", -1)), parts(0, 59, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(5, 20, 30), "hours", -1)), parts(4, 20, 30));
  assert.deepEqual(plain(C.stepTimeParts(parts(1, 2, 3), "seconds", 0)), parts(1, 2, 3));
});

test("normalizeTimeParts acarrea escritura manual y limpia valores invalidos", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: 0, minutes: 0, seconds: 75 })), parts(0, 1, 15));
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: 0, minutes: 60, seconds: 60 })), parts(1, 1, 0));
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: 120, minutes: 0, seconds: 0 })), parts(100, 59, 59));
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: -3, minutes: "abc", seconds: null })), parts(0, 0, 0));
  assert.deepEqual(plain(C.normalizeTimeParts(null)), parts(0, 0, 0));
  assert.equal(C.partsToSeconds(parts(1, 1, 1)), 3661);
  assert.deepEqual(plain(C.secondsToParts(3661)), parts(1, 1, 1));
});

/* ---------- Funciones puras: formato, tiempo restante y banner ---------- */

test("formatCountdown usa el formato T-HH:MM:SS sin espacio tras T-", () => {
  const C = loadPureCore();
  assert.equal(C.formatCountdown(0), "T-00:00:00");
  assert.equal(C.formatCountdown(600), "T-00:10:00");
  assert.equal(C.formatCountdown(599), "T-00:09:59");
  assert.equal(C.formatCountdown(3661), "T-01:01:01");
  assert.equal(C.formatCountdown(363599), "T-100:59:59");
  assert.equal(C.formatHms(9), "00:00:09");
});

test("remainingSeconds redondea al segundo siguiente y se detiene en 0", () => {
  const C = loadPureCore();
  assert.equal(C.remainingSeconds(1000600000, 1000000000), 600);
  assert.equal(C.remainingSeconds(1000600000, 1000000001), 600, "1 ms transcurrido sigue mostrando 10:00");
  assert.equal(C.remainingSeconds(1000600000, 1000001000), 599);
  assert.equal(C.remainingSeconds(500, 1000), 0);
  assert.equal(C.remainingSeconds(NaN, 1000), 0);
});

test("isAlertWindow activa la ventana de alerta solo con cuenta activa en <= 10 min", () => {
  const C = loadPureCore();
  assert.equal(C.isAlertWindow(601), false);
  assert.equal(C.isAlertWindow(600), true);
  assert.equal(C.isAlertWindow(1), true);
  assert.equal(C.isAlertWindow(0), false);
  assert.equal(C.isAlertWindow(-1), false);
});

test("formatDetailLine usa Player <nombre>: <motivo> en temporizadores y solo motivo en alarmas", () => {
  const C = loadPureCore();
  assert.equal(C.formatDetailLine("timer", "  Ana  ", "OpsSec Personal"), "Player Ana: OpsSec Personal");
  assert.equal(C.formatDetailLine("timer", "   ", "Caravana Regular"), "Player -: Caravana Regular");
  assert.equal(C.formatDetailLine("timer", null, "Caravana Comercial"), "Player -: Caravana Comercial");
  assert.equal(C.formatDetailLine("alarm", "Ana", "Bono 50% Construcción"), "Bono 50% Construcción");
  assert.equal(C.formatBannerText("T-00:09:59", "Bono 50% Construcción"), "T-00:09:59 · Bono 50% Construcción");
});

test("sanitizeStoredState filtra entradas invalidas y claves de motivo desconocidas", () => {
  const C = loadPureCore();
  const now = 2000000000000;
  const clean = plain(C.sanitizeStoredState({
    playerName: "X".repeat(80),
    slots: {
      "timer-0": { endAtMs: now + 60000, reasonKey: "noExiste", playerName: "Ana", configuredSeconds: 120 },
      "alarm-1": { endAtMs: now + 30000, reasonKey: "bonus25Soldiers", playerName: 99 },
      "timer-1": { endAtMs: -50, reasonKey: "opsSecPersonal" },
      "timer-2": { endAtMs: now - 86400001, reasonKey: "opsSecPersonal" },
      "otro-id": { endAtMs: now + 1000, reasonKey: "opsSecPersonal" }
    }
  }, now));

  assert.equal(clean.playerName.length, C.PLAYER_NAME_MAX_LENGTH);
  assert.deepEqual(Object.keys(clean.slots).sort(), ["alarm-1", "timer-0"]);
  assert.equal(clean.slots["timer-0"].reasonKey, "opsSecPersonal");
  assert.equal(clean.slots["timer-0"].playerName, "Ana");
  assert.equal(clean.slots["timer-0"].configuredSeconds, 120);
  assert.equal(clean.slots["alarm-1"].reasonKey, "bonus25Soldiers");

  assert.deepEqual(plain(C.sanitizeStoredState(null, now)), { playerName: "", slots: {} });
  assert.deepEqual(plain(C.sanitizeStoredState("corrupto", now)), { playerName: "", slots: {} });
});

/* ---------- Contrato HTML y alcance aislado ---------- */

test("chronometer.html conserva las ediciones manuales, carga sus assets en orden y existen en disco", () => {
  const html = read("pages/chronometer.html");

  const stylePos = html.indexOf('href="../css/style.css"');
  const pageCssPos = html.indexOf('href="../css/chronometer.css"');
  assert.ok(stylePos >= 0 && pageCssPos > stylePos, "chronometer.css debe cargar despues de style.css");

  const corePos = html.indexOf('src="../js/i18n.js"');
  const i18nPos = html.indexOf('src="../js/i18n/chronometer/i18n.js"');
  const appPos = html.indexOf('src="../js/app.js"');
  const ownPos = html.indexOf('src="../js/chronometer.js"');
  assert.ok(corePos >= 0 && i18nPos > corePos && appPos > i18nPos && ownPos > appPos, "orden i18n -> app.js -> chronometer.js");

  const refs = [];
  for (const match of html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)) refs.push(match[1]);
  for (const match of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) refs.push(match[1]);
  for (const ref of refs) {
    if (/^https?:\/\//.test(ref)) continue;
    const resolved = path.posix.normalize("pages/" + ref.split("#")[0].split("?")[0]);
    assert.ok(exists(resolved), "recurso local inexistente: " + resolved);
  }

  assert.match(html, /class="toolsTime-display"/);
  assert.match(html, /class="toolsTime-section"/);
  for (const id of [
    "toolsTimeDisplay", "toolsTimeSection", "chronometerDisplayGrid",
    "chronometerAlarmsTitle", "chronometerAlarmsList",
    "chronometerTimersTitle", "chronometerPlayerName", "chronometerTimersList",
    "chronometerBanners"
  ]) {
    assert.ok(html.includes('id="' + id + '"'), "falta id " + id);
  }

  assert.ok(html.indexOf("chronometer-column-alarms") < html.indexOf("chronometer-column-timers"), "Alarmas a la izquierda y Temporizadores a la derecha");
  assert.ok(html.indexOf('id="chronometerBanners"') > html.indexOf("</main>"), "el contenedor de banners vive fuera de #content (overflow hidden) y de main");

  assert.ok(html.includes('id="toolsTimeBuildTitle" data-i18n="toolsTimeBuildTitle">Herramientas<'));
  assert.ok(html.includes('data-i18n-text="toolsTimeBuildMessage">Selecciona los tiempos programados que te asignaron por ministerio, para contar con una alerta visual mejorada y no pierdas tus valiosos 5 minutos de bono de aceleración<'));
  assert.ok(html.includes('id="visitCounter"'));
  assert.ok(!html.includes("visit-tracker.js"), "chronometer.html no debe cargar visit-tracker.js");
});

test("chronometer.html permanece fuera de PAGES en app.js segun la regla del proyecto", () => {
  const app = read("js/app.js");
  assert.ok(!app.includes("chronometer.html"), "PAGES de app.js no debe incluir chronometer.html");
});

/* ---------- Contrato CSS aislado ---------- */

test("chronometer.css es encapsulado, kebab-case, sin 100vw y con los estados y banners pedidos", () => {
  const css = read("css/chronometer.css");
  assert.doesNotMatch(css, /100vw/, "no debe usar width: 100vw");
  assert.doesNotMatch(css, /:root\s*\{/, "no debe declarar tokens globales en :root");

  const selectors = css.match(/\.[_a-zA-Z][_a-zA-Z0-9-]*/g) || [];
  for (const selector of selectors) {
    assert.match(selector.slice(1), /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, "clase fuera de kebab-case: " + selector);
  }

  const bannerRule = css.match(/\.chronometer-banner-item\s*\{([^}]*)\}/);
  assert.ok(bannerRule, "debe existir .chronometer-banner-item");
  assert.match(bannerRule[1], /position:\s*fixed/);
  assert.match(bannerRule[1], /height:\s*32px/);
  assert.match(bannerRule[1], /left:\s*0/);
  assert.match(css, /\.chronometer-banner-item\[hidden\]\s*\{[^}]*display:\s*none/);

  assert.match(css, /--chronometer-sky:\s*#[0-9a-fA-F]{6}/);
  assert.match(css, /--chronometer-royal-yellow:\s*#ffd700/);
  assert.match(css, /--chronometer-alert-red:\s*#d40000/);
  assert.match(css, /\.chronometer-display-item\s*\{[^}]*background-color:\s*var\(--chronometer-sky\)[^}]*color:\s*#fff/s);
  assert.match(css, /\.chronometer-display-item\.is-alert\s*\{[^}]*background-color:\s*var\(--chronometer-royal-yellow\)[^}]*color:\s*var\(--chronometer-alert-red\)/s);
  assert.match(css, /\.chronometer-banner-item\s*\{[^}]*background-color:\s*var\(--chronometer-sky\)[^}]*color:\s*#fff/s);
  assert.match(css, /\.chronometer-banner-item\.is-alert\s*\{[^}]*background-color:\s*var\(--chronometer-royal-yellow\)[^}]*color:\s*var\(--chronometer-alert-red\)/s);

  assert.match(css, /@media \(max-width: 768px\)/);
  const mobile = css.slice(css.indexOf("@media (max-width: 640px)"));
  assert.match(mobile, /min-height:\s*var\(--touch-target\)/);
  assert.match(mobile, /font-size:\s*16px/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*transition:\s*none/s);
});

test("chronometer.js no hace peticiones de red ni contiene secretos y usa rueda no pasiva", () => {
  const js = read("js/chronometer.js");
  assert.doesNotMatch(js, /\bfetch\s*\(/);
  assert.doesNotMatch(js, /XMLHttpRequest/);
  assert.doesNotMatch(js, /sb_secret_/);
  assert.match(js, /addEventListener\("wheel"/);
  assert.match(js, /document\.activeElement !== input/, "la rueda solo ajusta cuando el campo tiene foco");
  assert.match(js, /evt\.preventDefault\(\)/);
  assert.match(js, /passive:\s*false/);
});

/* ---------- Contrato i18n y unicode ---------- */

test("i18n de Chronometer cubre los 12 idiomas sin alterar name ni el nucleo", () => {
  const { I18N, coreNames } = loadChronometerI18n();
  assert.deepEqual(Object.keys(I18N).sort(), [...LANGUAGES].sort());

  const esKeys = Object.keys(I18N.es).sort();
  const isOwnKey = (k) =>
    ["pageChronometerLead", "toolsTimeBuildTitle", "toolsTimeBuildMessage", "chronometerAlarmsTitle", "chronometerTimersTitle",
      "chronometerPlayerLabel", "chronometerPlayerPlaceholder", "chronometerHoursLabel", "chronometerMinutesLabel",
      "chronometerSecondsLabel", "chronometerReasonLabel", "chronometerStart", "chronometerTimerReasons", "chronometerAlarmReasons"].includes(k);
  const ownKeys = esKeys.filter(isOwnKey);
  assert.ok(ownKeys.length >= 14, "el bloque es declara todas sus claves propias");

  for (const lang of LANGUAGES) {
    assert.equal(I18N[lang].name, coreNames[lang], `${lang} conserva su name del nucleo`);
    assert.deepEqual(Object.keys(I18N[lang]).filter(isOwnKey).sort(), ownKeys, `${lang} tiene exactamente las mismas claves propias que es`);
    for (const key of ownKeys) {
      if (typeof I18N.es[key] === "string") {
        assert.equal(typeof I18N[lang][key], "string", `${lang}/${key}`);
        assert.ok(I18N[lang][key].length > 0, `${lang}/${key} no vacio`);
      }
    }
    assert.deepEqual(Object.keys(I18N[lang].chronometerTimerReasons), Object.keys(I18N.es.chronometerTimerReasons));
    assert.deepEqual(Object.keys(I18N[lang].chronometerAlarmReasons), Object.keys(I18N.es.chronometerAlarmReasons));
  }
});

test("los textos manuales espanoles y los motivos exactos se conservan literalmente", () => {
  const { I18N } = loadChronometerI18n();
  const es = I18N.es;
  assert.equal(es.toolsTimeBuildTitle, "Herramientas");
  assert.equal(es.toolsTimeBuildMessage, "Selecciona los tiempos programados que te asignaron por ministerio, para contar con una alerta visual mejorada y no pierdas tus valiosos 5 minutos de bono de aceleración");
  assert.deepEqual(plain(es.chronometerTimerReasons), {
    opsSecPersonal: "OpsSec Personal",
    opsSecAllianceHelp: "Ayuda OpsSec Alianza",
    caravanRegular: "Caravana Regular",
    caravanCommercial: "Caravana Comercial"
  });
  assert.deepEqual(plain(es.chronometerAlarmReasons), {
    bonus50Construction: "Bono 50% Construcción",
    bonus50Research: "Bono 50% Investigación",
    bonus25Soldiers: "Bono 25% Soldados",
    bonus100Production: "Bono 100% Producción",
    bonus60Multiple: "Bono 60% Multiple"
  });
  assert.equal(new Set(Object.values(es.chronometerAlarmReasons)).size, 5, "los 5 motivos de alarma son distintos");
});

test("todos los idiomas conservan marcadores de cantidad y porcentajes de los motivos", () => {
  const { I18N } = loadChronometerI18n();
  const percentByKey = {
    bonus50Construction: "50%",
    bonus50Research: "50%",
    bonus25Soldiers: "25%",
    bonus100Production: "100%",
    bonus60Multiple: "60%"
  };

  for (const lang of LANGUAGES) {
    assert.ok(I18N[lang].chronometerAlarmsTitle.includes("2"), `${lang} título de Alarmas indica (2)`);
    assert.ok(I18N[lang].chronometerTimersTitle.includes("3"), `${lang} título de Temporizadores indica (3)`);
    for (const [key, token] of Object.entries(percentByKey)) {
      assert.ok(I18N[lang].chronometerAlarmReasons[key].includes(token), `${lang}/${key} conserva ${token}`);
    }
  }
});

test("el archivo i18n de Chronometer respeta UTF-8 y las reglas de alfabetos por idioma", () => {
  const file = path.join(root, "js/i18n/chronometer/i18n.js");
  const raw = fs.readFileSync(file);
  const text = raw.toString("utf8");
  assert.ok(Buffer.from(text, "utf8").equals(raw), "UTF-8 canonico");
  assert.ok(!text.includes("\uFFFD"));
  assert.doesNotMatch(text, /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/);
  for (const mojibake of ["â€", "Ã©", "Ã¡", "Ã³", "Ãº", "Â "]) assert.ok(!text.includes(mojibake), mojibake);

  const { I18N } = loadChronometerI18n();
  const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  const kana = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
  const cyrillic = /\p{Script=Cyrillic}/u;

  for (const lang of LANGUAGES) {
    const strings = collectStrings({
      pageChronometerLead: I18N[lang].pageChronometerLead,
      toolsTimeBuildTitle: I18N[lang].toolsTimeBuildTitle,
      toolsTimeBuildMessage: I18N[lang].toolsTimeBuildMessage,
      chronometerAlarmsTitle: I18N[lang].chronometerAlarmsTitle,
      chronometerTimersTitle: I18N[lang].chronometerTimersTitle,
      chronometerPlayerLabel: I18N[lang].chronometerPlayerLabel,
      chronometerPlayerPlaceholder: I18N[lang].chronometerPlayerPlaceholder,
      chronometerHoursLabel: I18N[lang].chronometerHoursLabel,
      chronometerMinutesLabel: I18N[lang].chronometerMinutesLabel,
      chronometerSecondsLabel: I18N[lang].chronometerSecondsLabel,
      chronometerReasonLabel: I18N[lang].chronometerReasonLabel,
      chronometerStart: I18N[lang].chronometerStart,
      chronometerTimerReasons: I18N[lang].chronometerTimerReasons,
      chronometerAlarmReasons: I18N[lang].chronometerAlarmReasons
    });

    for (const value of strings) {
      if (lang !== "ja" && lang !== "zh") assert.doesNotMatch(value, cjk, `${lang} sin CJK: ${value}`);
      if (lang !== "ru" && lang !== "uk") assert.doesNotMatch(value, cyrillic, `${lang} sin cirilico: ${value}`);
      if (lang === "zh") assert.doesNotMatch(value, kana, `zh sin kana: ${value}`);
      if (lang === "ru" || lang === "uk") {
        assert.doesNotMatch(value, /[A-Za-z]{3,}/, `${lang} textos en cirilico sin palabras latinas: ${value}`);
        assert.match(value, cyrillic, `${lang} contiene cirilico: ${value}`);
      }
    }
  }

  assert.ok(I18N.ja.pageChronometerLead && kana.test(I18N.ja.pageChronometerLead));
  assert.notEqual(I18N.uk.toolsTimeBuildMessage, I18N.ru.toolsTimeBuildMessage);
  assert.notEqual(I18N.uk.chronometerTimerReasons.opsSecPersonal, I18N.ru.chronometerTimerReasons.opsSecPersonal);
});
