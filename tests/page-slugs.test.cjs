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
