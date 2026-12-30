const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));

test("la subpagina de actividades diarias vive en daily-activities.html con sus assets nuevos", () => {
  assert.ok(exists("pages/daily-activities.html"));
  const html = read("pages/daily-activities.html");

  assert.ok(html.includes('href="../css/daily-activities.css"'));
  assert.ok(html.includes('src="../js/i18n/daily-activities/i18n.js"'));
  assert.ok(html.includes('src="../js/daily-activities.js"'));
  assert.ok(!html.includes("activities-daily"), "no debe conservar el nombre activities-daily en los assets");
  assert.ok(!html.includes("actividades-diarias"), "no debe conservar el slug actividades-diarias");
});

test("la URL antigua de actividades diarias es un stub de redireccion ligero", () => {
  assert.ok(exists("pages/actividades-diarias.html"), "debe existir el stub en la URL antigua");
  const stub = read("pages/actividades-diarias.html");

  assert.match(stub, /<meta name="robots" content="noindex,follow">/);
  assert.match(stub, /<meta http-equiv="refresh" content="0; url=daily-activities\.html">/);
  assert.match(stub, /<link rel="canonical" href="https:\/\/vincentdgrey\.github\.io\/uxm-alliance\/pages\/daily-activities\.html">/);
  assert.match(stub, /<a href="daily-activities\.html">/);

  /* Conserva query (lang, etc.) y hash, y no deja la URL vieja en el historial. */
  assert.ok(stub.includes('window.location.replace("daily-activities.html" + window.location.search + window.location.hash);'));

  /* Un stub no ejecuta la aplicacion ni cuenta visitas. */
  assert.ok(!stub.includes("app.js"), "el stub no debe cargar app.js");
  assert.ok(!stub.includes("i18n.js"), "el stub no debe cargar i18n.js");
  assert.ok(!stub.includes('id="visitCounter"'), "el stub no debe tener contador de visitas");
});

test("los enlaces activos a actividades apuntan a la URL nueva", () => {
  const app = read("js/app.js");
  assert.ok(app.includes("daily-activities.html"));
  assert.ok(!app.includes("actividades-diarias.html"));

  for (const file of ["db/library/rookie/rules.json", "db/library/rookie/onboarding.json"]) {
    const raw = read(file);
    JSON.parse(raw);
    assert.ok(!raw.includes("pages/actividades-diarias.html"), file + " no debe enlazar a la URL antigua");
    assert.ok(raw.includes("pages/daily-activities.html"), file + " debe enlazar a la URL nueva");
  }
});

const canonicalPages = [
  { slug: "contact", file: "contact.html" },
  { slug: "daily-activities", file: "daily-activities.html" },
  { slug: "strategy", file: "strategy.html" },
  { slug: "rules", file: "rules.html" },
  { slug: "kingdom", file: "kingdom.html" },
  { slug: "tutorials", file: "tutorials.html" }
];

test("las seis subpaginas canonicas cargan su i18n en orden y sus assets locales existen", () => {
  for (const page of canonicalPages) {
    const htmlPath = "pages/" + page.file;
    assert.ok(exists(htmlPath), htmlPath + " debe existir");
    const html = read(htmlPath);

    const corePos = html.indexOf('src="../js/i18n.js"');
    const pagePos = html.indexOf('src="../js/i18n/' + page.slug + '/i18n.js"');
    const appPos = html.indexOf('src="../js/app.js"');
    assert.ok(corePos >= 0 && pagePos > corePos && appPos > pagePos, htmlPath + " debe respetar el orden i18n -> app.js");

    const refs = [];
    for (const match of html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)) refs.push(match[1]);
    for (const match of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) refs.push(match[1]);

    for (const ref of refs) {
      if (/^https?:\/\//.test(ref)) continue;
      const clean = ref.split("#")[0].split("?")[0];
      const resolved = path.posix.normalize("pages/" + clean);
      assert.ok(fs.existsSync(path.join(root, resolved)), htmlPath + " referencia un recurso inexistente: " + resolved);
    }
  }
});

test("los cinco HTML antiguos sin redireccion y los recursos antiguos ya no existen", () => {
  const removedHtml = [
    "pages/contacto.html",
    "pages/estrategia.html",
    "pages/normas-uxm.html",
    "pages/reino.html",
    "pages/video-tutoriales.html"
  ];
  for (const file of removedHtml) {
    assert.equal(exists(file), false, file + " no debe seguir existiendo (solo actividades-diarias tiene redireccion)");
  }

  const oldDirs = [
    "js/i18n/contacto",
    "js/i18n/actividades-diarias",
    "js/i18n/estrategia",
    "js/i18n/normas-uxm",
    "js/i18n/reino",
    "js/i18n/video-tutoriales"
  ];
  for (const dir of oldDirs) {
    assert.equal(exists(dir), false, dir + " no debe existir");
  }

  const oldAssets = [
    "css/activities-daily.css",
    "css/estrategia.css",
    "css/reino.css",
    "js/activities-daily.js",
    "js/strategy-library.js",
    "js/reino.js",
    "js/reino-castle.js",
    "js/video-cards.js"
  ];
  for (const asset of oldAssets) {
    assert.equal(exists(asset), false, asset + " no debe existir");
  }
});

test("el menu PAGES de app.js solo apunta a paginas existentes y sin duplicados", () => {
  const app = read("js/app.js");
  const files = [...app.matchAll(/\{\s*file:\s*"([^"]+\.html)"/g)].map((m) => m[1]);

  assert.ok(files.length > 0, "PAGES debe declarar entradas file");
  assert.equal(new Set(files).size, files.length, "PAGES no debe tener archivos duplicados");

  for (const file of files) {
    assert.ok(exists("pages/" + file), "PAGES apunta a pages/" + file + " que debe existir");
  }

  for (const page of canonicalPages) {
    assert.ok(files.includes(page.file), "PAGES debe incluir " + page.file);
  }
});
