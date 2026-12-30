const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const pageIds = [
  "index",
  "actividades-diarias",
  "reino",
  "alliance",
  "hero-upgrade",
  "normas-uxm",
  "video-tutoriales",
  "estrategia",
  "contact"
];

function loadCore() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read("js/i18n.js"), context);
  return context.window.I18N;
}

function loadPage(pageId, withCore = true) {
  const context = { window: { I18N: {} } };
  vm.createContext(context);
  if (withCore) vm.runInContext(read("js/i18n.js"), context);
  vm.runInContext(read(`js/i18n/${pageId}/i18n.js`), context);
  return context.window.I18N;
}

function collectStrings(value, output = []) {
  if (typeof value === "string") { output.push(value); return output; }
  if (Array.isArray(value)) { value.forEach((item) => collectStrings(item, output)); return output; }
  if (value && typeof value === "object") {
    Object.keys(value).forEach((key) => collectStrings(value[key], output));
  }
  return output;
}

function placeholders(value) {
  return (value.match(/\{[a-zA-Z-]+\}/g) || []).sort();
}

/* ---------- Nucleo comun ---------- */

test("el nucleo comun declara el ucraniano con su nombre propio", () => {
  const i18n = loadCore();
  assert.equal(i18n.uk.name, "Українська");
  for (const key of ["now", "shard", "rules", "activities", "navHome", "navDaily", "navStrategy", "tableScrollHint"]) {
    assert.equal(typeof i18n.uk[key], "string", `uk/${key} debe ser texto`);
    assert.ok(i18n.uk[key].trim().length > 0, `uk/${key} no puede estar vacio`);
  }
  assert.ok(i18n.uk.visitCounter.includes("{n}"));
  assert.deepEqual(Object.keys(i18n.uk).sort(), Object.keys(i18n.es).sort());
});

test("el bloque ucraniano propio de cada pagina declara todas las claves de es sin heredarlas", () => {
  for (const pageId of pageIds) {
    const own = loadPage(pageId, false);
    assert.deepEqual(Object.keys(own.uk).sort(), Object.keys(own.es).sort(), pageId + ": claves propias de uk");
    const full = loadPage(pageId, true);
    assert.deepEqual(Object.keys(full.uk).sort(), Object.keys(full.es).sort(), pageId + ": claves completas de uk");
  }
});

/* ---------- Actividades diarias ---------- */

test("el ucraniano mantiene el orden canonico de actividades, eventos, fases y encabezados", () => {
  const i18n = loadPage("actividades-diarias");
  assert.deepEqual(Object.keys(i18n.uk.adActivities), Object.keys(i18n.es.adActivities));
  assert.deepEqual(Object.keys(i18n.uk.adEvents), Object.keys(i18n.es.adEvents));
  assert.deepEqual(Object.keys(i18n.uk.adPhases), Object.keys(i18n.es.adPhases));
  assert.deepEqual(Object.keys(i18n.uk.bsEvents), Object.keys(i18n.es.bsEvents));
  assert.deepEqual(Object.keys(i18n.uk.bsEvents), ["BUILD", "HEROE", "RAVEN", "SOLDIER", "TECH", "STANDBY"]);
  assert.deepEqual(Object.keys(i18n.uk.adPhases), ["P00", "P01", "P02", "P03", "P04", "P05", "P06"]);

  assert.equal(i18n.uk.adHeaders.length, 5);
  assert.equal(i18n.uk.adHeaders[1], "");
  assert.equal(i18n.uk.bsHeaders.length, 5);

  for (const code of Object.keys(i18n.es.adActivities)) {
    const esAct = i18n.es.adActivities[code];
    const ukAct = i18n.uk.adActivities[code];
    assert.equal(typeof ukAct.objective, "string", `uk/${code}.objective`);
    assert.ok(ukAct.objective.length > 0, `uk/${code}.objective no vacio`);
    assert.equal(typeof ukAct.resource, "string", `uk/${code}.resource`);
    if (esAct.resource === "") assert.equal(ukAct.resource, "", `uk/${code}.resource vacio como es`);
    else assert.ok(ukAct.resource.length > 0, `uk/${code}.resource no vacio`);
    assert.notEqual(ukAct.objective, esAct.objective, `uk/${code}.objective debe estar traducido`);
  }

  const ds = i18n.uk.adActivities.DYSOLDIER;
  assert.ok(ds.objective.startsWith("{train-time}"));
  assert.ok(ds.objective.includes("{countdown-end}"));
  assert.ok(ds.staticObjective.length > 0);
  assert.ok(!ds.staticObjective.includes("{train-time}"));
  assert.ok(!ds.staticObjective.includes("{countdown-end}"));
});

test("el ucraniano conserva los marcadores dinamicos en todas las paginas", () => {
  for (const pageId of pageIds) {
    const i18n = loadPage(pageId, false);
    function walk(esVal, ukVal, keyPath) {
      if (typeof esVal === "string") {
        assert.deepEqual(placeholders(ukVal), placeholders(esVal), `${pageId}/${keyPath}`);
        return;
      }
      if (Array.isArray(esVal)) {
        esVal.forEach((item, i) => walk(item, ukVal[i], `${keyPath}[${i}]`));
        return;
      }
      Object.keys(esVal).forEach((k) => walk(esVal[k], ukVal[k], keyPath ? `${keyPath}.${k}` : k));
    }
    walk(i18n.es, i18n.uk, "");
  }
});

/* ---------- Normas con enlaces ---------- */

test("las reglas en ucraniano conservan los enlaces y su formato permitido", () => {
  const uk = loadPage("normas-uxm", false).uk;
  assert.ok(uk.rulesAllianceA4.includes("href='https://youtube.com/shorts/gq-YtFJryok'"));
  assert.ok(uk.rulesAllianceA5.includes("href='https://www.youtube.com/shorts/0InXLpMJIvg'"));
  assert.ok(uk.rulesAllianceA6.includes("href='https://www.youtube.com/watch?v=wWOcYrf1R9c'"));
  assert.ok(uk.rulesAllianceA6.includes("href='https://www.youtube.com/watch?v=dSniK89OYKk'"));
  assert.ok(uk.rulesAllianceA9.includes("href='video-tutoriales.html'"));
  for (const key of ["rulesAllianceA4", "rulesAllianceA5", "rulesAllianceA6", "rulesAllianceA9"]) {
    assert.ok(uk[key].includes("class='link-info'"), key + " conserva la clase del enlace");
    assert.doesNotMatch(uk[key], /<script|<img|onclick=/i);
  }
});

/* ---------- Deteccion y selector ---------- */

test("resolveLang detecta ucraniano por parametro URL y por idioma del navegador", () => {
  const app = read("js/app.js");
  const fnMatch = app.match(/function resolveLang\(\) \{[\s\S]*?\n  \}/);
  assert.ok(fnMatch, "debe existir resolveLang");
  const i18n = loadPage("index", true);

  function runResolve(search, browserLang) {
    const context = {
      window: { location: { search }, I18N: i18n },
      navigator: { language: browserLang, userLanguage: browserLang }
    };
    vm.createContext(context);
    return vm.runInContext(`var DEFAULT_LANG = "en";\n${fnMatch[0]}\nresolveLang();`, context);
  }

  assert.equal(runResolve("?lang=uk", "es-ES"), "uk");
  assert.equal(runResolve("?lang=UK", "en-US"), "uk");
  assert.equal(runResolve("", "uk-UA"), "uk");
  assert.equal(runResolve("", "uk"), "uk");
  assert.equal(runResolve("?lang=uk", "uk-UA"), "uk");
  /* El aleman del resumen de idiomas tambien se detecta igual. */
  assert.equal(runResolve("", "de-DE"), "de");
  assert.equal(runResolve("?lang=de", "uk-UA"), "de");
  /* Cualquier idioma desconocido sigue cayendo al ingles. */
  assert.equal(runResolve("", "xx-XX"), "en");
});

test("el selector de idiomas enumera el ucraniano automaticamente desde window.I18N", () => {
  const app = read("js/app.js");
  assert.match(app, /Object\.keys\(window\.I18N\)\.forEach/);
  assert.match(app, /item\.textContent = window\.I18N\[code\]\.name/);
});

/* ---------- Unicode ---------- */

test("el ucraniano usa cirilico ucraniano y no contiene caracteres CJK, corruptos ni letras exclusivas del ruso", () => {
  const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  const cyrillic = /\p{Script=Cyrillic}/u;
  const russianOnlyLetters = /[ыЫэЭёЁъЪ]/;

  for (const pageId of pageIds) {
    const i18n = loadPage(pageId);
    const uk = i18n.uk;
    const strings = collectStrings(uk);
    for (const value of strings) {
      assert.doesNotMatch(value, cjk, `uk/${pageId} no debe contener CJK`);
      assert.doesNotMatch(value, russianOnlyLetters, `uk/${pageId} contiene una letra que no existe en ucraniano: ${value}`);
      assert.ok(!value.includes("\uFFFD"), `uk/${pageId} no debe contener U+FFFD`);
    }
    const cyrillicCount = strings.filter((v) => cyrillic.test(v)).length;
    assert.ok(cyrillicCount > 5, `uk/${pageId} debe contener textos en cirilico`);
  }

  /* Las traducciones largas deben diferenciarse del ruso, no solo del espanol. */
  const coreAndPages = loadPage("index", true);
  assert.notEqual(coreAndPages.uk.warCryMessage, coreAndPages.ru.warCryMessage);
  const alliance = loadPage("alliance");
  assert.notEqual(alliance.uk.pageAllianceLead, alliance.ru.pageAllianceLead);
  const daily = loadPage("actividades-diarias");
  assert.notEqual(daily.uk.survivalMessage, daily.ru.survivalMessage);
});

/* ---------- Biblioteca estrategica ---------- */

const libraryRoot = path.join(root, "db/library");

function walkLibraryJson(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) out.push(...walkLibraryJson(full));
    else if (name.endsWith(".json") && name !== "index.json") out.push(full);
  }
  return out;
}

test("todos los grupos y temas de la biblioteca declaran ucraniano completo", () => {
  const files = walkLibraryJson(libraryRoot);
  assert.ok(files.length > 0, "la biblioteca debe tener archivos de grupo o tema");

  for (const file of files) {
    const rel = path.relative(libraryRoot, file);
    const raw = fs.readFileSync(file, "utf8");
    assert.ok(!raw.startsWith("\uFEFF"), `${rel} no debe guardarse con BOM`);
    const json = JSON.parse(raw);

    assert.ok(json.title && typeof json.title.uk === "string" && json.title.uk.trim().length > 0, `${rel} necesita title.uk`);
    assert.notEqual(json.title.uk, json.title.es, `${rel} title.uk no debe quedar en espanol`);

    if (json.summary) {
      assert.equal(typeof json.summary.uk, "string", `${rel} necesita summary.uk`);
      if (json.summary.es) assert.ok(json.summary.uk.length > 0, `${rel} summary.uk no puede estar vacio`);
      else assert.equal(json.summary.uk, "", `${rel} summary.uk debe quedar vacio como es`);
    }
    if (json.keywords) {
      assert.ok(Array.isArray(json.keywords.uk), `${rel} necesita keywords.uk en lista`);
      assert.equal(json.keywords.uk.length, json.keywords.es.length, `${rel} keywords.uk debe tener la longitud canonica de es`);
    }
    for (const [i, section] of (json.sections || []).entries()) {
      assert.ok(section.title && typeof section.title.uk === "string" && section.title.uk.length > 0, `${rel} seccion ${i} necesita title.uk`);
      for (const field of ["paragraphs", "items"]) {
        if (!section[field]) continue;
        assert.ok(Array.isArray(section[field].uk), `${rel}/${field} seccion ${i} necesita lista uk`);
        assert.equal(section[field].uk.length, section[field].es.length, `${rel}/${field} seccion ${i} debe tener la longitud de es`);
      }
    }
  }
});

test("el contenido en ucraniano de la biblioteca conserva URLs, etiquetas <a> y no usa CJK ni letras rusas", () => {
  const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  const cyrillic = /\p{Script=Cyrillic}/u;
  const russianOnlyLetters = /[ыЫэЭёЁъЪ]/;

  for (const file of walkLibraryJson(libraryRoot)) {
    const json = JSON.parse(fs.readFileSync(file, "utf8"));
    const pairs = [];
    if (json.title) pairs.push([json.title.es, json.title.uk]);
    if (json.summary && json.summary.es) pairs.push([json.summary.es, json.summary.uk]);
    for (const section of json.sections || []) {
      pairs.push([section.title.es, section.title.uk]);
      for (const field of ["paragraphs", "items"]) {
        if (!section[field]) continue;
        section[field].es.forEach((esText, i) => pairs.push([esText, section[field].uk[i]]));
      }
    }

    for (const [esText, ukText] of pairs) {
      assert.doesNotMatch(ukText, cjk, "el ucraniano de la biblioteca no debe contener CJK");
      assert.doesNotMatch(ukText, russianOnlyLetters, "el ucraniano de la biblioteca no admite letras exclusivas del ruso: " + ukText);
      const esUrls = esText.match(/https?:\/\/[^\s"'<>]+/g) || [];
      for (const url of esUrls) assert.ok(ukText.includes(url), `debe conservar la URL ${url}`);
      const esAnchors = (esText.match(/<\/?a\b[^>]*>/g) || []).join("|");
      const ukAnchors = (ukText.match(/<\/?a\b[^>]*>/g) || []).join("|");
      assert.equal(ukAnchors, esAnchors, "debe conservar las mismas etiquetas <a> de apertura y cierre");
      if (!esUrls.length && !ukText.includes("<a")) assert.ok(cyrillic.test(ukText), "el texto traducido debe estar en cirilico: " + ukText);
    }
  }
});
