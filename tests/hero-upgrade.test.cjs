const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  read,
  runScenario,
  makeResearch,
  makeTechnology,
  makeLevel
} = require("./helpers/hero-upgrade-dom-harness.cjs");

const root = path.resolve(__dirname, "..");
const readFile = (file) => fs.readFileSync(path.join(root, file), "utf8");

/* ---------- Indices de datos ---------- */

test("los indices enumeran todos los archivos presentes en su carpeta", () => {
  for (const folder of ["db/buildings", "db/research"]) {
    const files = fs.readdirSync(path.join(root, folder))
      .filter((file) => file.endsWith(".json") && file !== "index.json")
      .sort();

    const index = JSON.parse(readFile(folder + "/index.json"));
    const indexed = index.files.slice().sort();

    assert.deepEqual(indexed, files, folder + " debe indexar todos sus archivos");
  }

  assert.ok(
    JSON.parse(readFile("db/research/index.json")).files.includes("caravan-transport.json"),
    "el indice de research debe incluir caravan-transport.json"
  );
});

test("el indice de edificios cubre los 31 edificios y el de researching los 18 grupos", () => {
  const buildings = JSON.parse(readFile("db/buildings/index.json"));
  const research = JSON.parse(readFile("db/research/index.json"));

  assert.equal(buildings.files.length, 31);
  assert.equal(research.files.length, 18);
});

/* ---------- Integracion de la pagina ---------- */

test("la subpagina carga el nucleo i18n, su i18n, app.js y su script propio en orden", () => {
  const html = readFile("pages/hero-upgrade.html");

  const corePos = html.indexOf('src="../js/i18n.js"');
  const pagePos = html.indexOf('src="../js/i18n/hero-upgrade/i18n.js"');
  const appPos = html.indexOf('src="../js/app.js"');
  const scriptPos = html.indexOf('src="../js/hero-upgrade.js"');

  assert.ok(corePos >= 0 && pagePos >= 0 && appPos >= 0 && scriptPos >= 0);
  assert.ok(corePos < pagePos && pagePos < appPos && appPos < scriptPos);
  assert.ok(fs.existsSync(path.join(root, "js/hero-upgrade.js")));
  assert.ok(fs.existsSync(path.join(root, "css/hero-upgrade.css")));
});

test("la subpagina usa el estandar de portada del sitio", () => {
  const html = readFile("pages/hero-upgrade.html");

  assert.match(html, /<section class="subpage-content subpage-hero-upgrade" id="content">/);
  assert.match(html, /<div class="subpage">/);
  assert.match(html, /<h1 id="heroTitle" class="subpage-title">/);
  assert.match(html, /<span class="subpage-title-word">/);
  assert.match(html, /<span class="subpage-title-initial subpage-title-accent">H<\/span>/);
});

test("la subpagina declara los tres subtitulos solicitados", () => {
  const html = readFile("pages/hero-upgrade.html");

  assert.match(html, /data-i18n="heroUpgradeBuildTitle"[^>]*>Construcción del Heroe/);
  assert.match(html, /data-i18n="heroUpgradeResearchTitle"[^>]*>Ruta Investigación/);
  assert.match(html, /data-i18n="heroUpgradeConstructionTitle"[^>]*>Ruta Construcción/);
});

test("la tabla declara las cinco columnas pedidas y no muestra TimeSeconds", () => {
  const html = readFile("pages/hero-upgrade.html");

  assert.match(html, /data-i18n-text="heroUpgradeColumnGroup"/);
  assert.match(html, /data-i18n-text="heroUpgradeColumnTime"/);
  assert.match(html, /data-i18n-text="heroUpgradeColumnTechnology"/);
  assert.match(html, /data-i18n-text="heroUpgradeColumnLevel"/);
  assert.match(html, /data-i18n-text="heroUpgradeColumnRequires"/);

  assert.doesNotMatch(html, /TimeSeconds/);
  assert.doesNotMatch(html, /heroUpgradeColumnTimeSeconds/);
});

test("la pagina esta registrada en el menu y su tema tiene fondo", () => {
  const js = readFile("js/app.js");
  const css = readFile("css/style.css");

  assert.match(js, /file:\s*"hero-upgrade\.html"/);
  assert.match(js, /key:\s*"navHeroUpgrade"/);
  assert.match(js, /titleKey:\s*"pageHeroUpgradeTitle"/);
  assert.match(css, /\.subpage-hero-upgrade\s*\{[^}]*background-image:\s*url\("\.\.\/media\/subpages\/reino\.svg"\)/s);
});

test("el menu declara la entrada HERO UPGRADE en los doce idiomas", () => {
  const i18n = readFile("js/i18n.js");
  const matches = i18n.match(/navHeroUpgrade:\s*"[^"]+"/g) || [];
  assert.equal(matches.length, 12);
});

test("los textos propios de la pagina existen en los doce idiomas", () => {
  const source = readFile("js/i18n/hero-upgrade/i18n.js");
  const keys = [
    "pageHeroUpgradeTitle", "pageHeroUpgradeLead",
    "heroUpgradeBuildTitle", "heroUpgradeResearchTitle", "heroUpgradeConstructionTitle",
    "heroUpgradeColumnGroup", "heroUpgradeColumnTime", "heroUpgradeColumnTechnology",
    "heroUpgradeColumnLevel", "heroUpgradeColumnRequires",
    "heroUpgradeSummary", "heroUpgradeEmpty", "heroUpgradeError"
  ];

  for (const key of keys) {
    const found = source.match(new RegExp(`${key}:"[^"]+"`, "g")) || [];
    assert.equal(found.length, 12, key + " debe existir en los 12 idiomas");
  }
});

/* ---------- Calculo del siguiente nivel ---------- */

test("una tecnologia en Lv.3 muestra unicamente su nivel siguiente Lv.4", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [
        makeLevel(1, "2d 00:20:00", 174000),
        makeLevel(2, "2d 00:20:00", 174000),
        makeLevel(3, "2d 00:20:00", 174000),
        makeLevel(4, "2d 00:53:20", 176000, [{ Lv: "15", Tech: "Research Lab" }]),
        makeLevel(5, "2d 00:53:20", 176000)
      ])
    ])
  };

  const scenario = await runScenario({
    researchFiles: files,
    playerLevels: { levels: { n10001: 3 } }
  });

  assert.equal(scenario.rows.length, 1);

  const cells = scenario.rows[0].children;
  assert.equal(cells[0].textContent, "Caravan Transport");
  assert.equal(cells[1].textContent, "2d 00:53:20");
  assert.equal(cells[2].textContent, "Caravan Expansion");
  assert.equal(cells[3].textContent, "4");
  assert.equal(cells[4].textContent, "Research Lab Lv.15");
});

test("sin datos del jugador todas las tecnologias parten de Lv.0 y muestran Lv.1", async () => {
  const files = {
    "development.json": makeResearch("Development", [
      makeTechnology("n1001", "Rapid Construction I", 5, [
        makeLevel(1, "00:05:00", 300),
        makeLevel(2, "00:06:00", 360)
      ])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  assert.equal(scenario.rows.length, 1);
  assert.equal(scenario.rows[0].children[3].textContent, "1");
  assert.equal(scenario.rows[0].children[2].textContent, "Rapid Construction I");
});

test("una tecnologia en su nivel maximo no genera fila", async () => {
  const files = {
    "development.json": makeResearch("Development", [
      makeTechnology("n1001", "Rapid Construction I", 5, [
        makeLevel(1, "00:05:00", 300),
        makeLevel(2, "00:06:00", 360)
      ])
    ])
  };

  const scenario = await runScenario({
    researchFiles: files,
    playerLevels: { levels: { n1001: 5 } }
  });

  assert.equal(scenario.rows.length, 0);
});

test("la tabla se ordena por TimeSeconds ascendente y no alfabeticamente por Time", async () => {
  const files = {
    "zebra.json": makeResearch("Zebra", [
      makeTechnology("n9001", "Tarde Lenta", 5, [makeLevel(1, "10:00:00", 36000)])
    ]),
    "alfa.json": makeResearch("Alfa", [
      makeTechnology("n9002", "Rapida Corta", 5, [makeLevel(1, "00:05:00", 300)])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  assert.equal(scenario.rows.length, 2);
  /* "00:05:00" es alfabeticamente mayor que "10:00:00" pero tarda menos. */
  assert.equal(scenario.rows[0].children[2].textContent, "Rapida Corta");
  assert.equal(scenario.rows[1].children[2].textContent, "Tarde Lenta");
});

test("los empates de tiempo mantienen un orden estable", async () => {
  const files = {
    "alfa.json": makeResearch("Alfa", [
      makeTechnology("n9002", "Segunda", 5, [makeLevel(1, "00:05:00", 300)])
    ]),
    "zeta.json": makeResearch("Zeta", [
      makeTechnology("n9001", "Primera", 5, [makeLevel(1, "00:05:00", 300)])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  assert.equal(scenario.rows.length, 2);
  assert.equal(scenario.rows[0].children[0].textContent, "Alfa");
  assert.equal(scenario.rows[1].children[0].textContent, "Zeta");
});

test("cada tecnologia genera una sola fila con el nivel siguiente", async () => {
  const files = {
    "development.json": makeResearch("Development", [
      makeTechnology("n1001", "Rapida I", 5, [
        makeLevel(1, "00:05:00", 300),
        makeLevel(2, "00:06:00", 360),
        makeLevel(3, "00:08:00", 480)
      ]),
      makeTechnology("n1002", "Lenta", 2, [
        makeLevel(1, "01:00:00", 3600),
        makeLevel(2, "02:00:00", 7200)
      ])
    ])
  };

  const scenario = await runScenario({
    researchFiles: files,
    playerLevels: { levels: { n1001: 1, n1002: 0 } }
  });

  assert.equal(scenario.rows.length, 2);
  assert.equal(scenario.rows[0].children[3].textContent, "2");
  assert.equal(scenario.rows[1].children[3].textContent, "1");
});

test("los requisitos vacios se muestran con un guion", async () => {
  const files = {
    "development.json": makeResearch("Development", [
      makeTechnology("n1001", "Sin requisitos", 2, [makeLevel(1, "00:05:00", 300, [])])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  assert.equal(scenario.rows[0].children[4].textContent, "—");
});

/* ---------- Menu lateral ---------- */

test("el menu agrupa las tecnologias por grupo y ofrece un campo de nivel por tecnologia", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [makeLevel(1, "2d 00:20:00", 174000)])
    ]),
    "development.json": makeResearch("Development", [
      makeTechnology("n1001", "Rapid Construction I", 5, [makeLevel(1, "00:05:00", 300)])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  const groups = scenario.findByClass(scenario.menu, "hero-upgrade-menu-group");
  assert.equal(groups.length, 2);
  assert.equal(scenario.inputs.length, 2);

  const names = scenario.findByClass(scenario.menu, "hero-upgrade-menu-name");
  assert.deepEqual(names.map((el) => el.textContent), ["Caravan Expansion", "Rapid Construction I"]);

  const input = scenario.inputs[0];
  assert.equal(input.type, "number");
  assert.equal(input.min, "0");
  assert.equal(input.max, "5");
  assert.equal(input.step, "1");
  assert.equal(input.value, "0");
});

test("el menu muestra el nivel actual leido del archivo del jugador", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [
        makeLevel(1, "2d 00:20:00", 174000),
        makeLevel(2, "2d 00:20:00", 174000),
        makeLevel(3, "2d 00:20:00", 174000),
        makeLevel(4, "2d 00:53:20", 176000)
      ])
    ])
  };

  const scenario = await runScenario({
    researchFiles: files,
    playerLevels: { levels: { n10001: 3 } }
  });

  assert.equal(scenario.inputs[0].value, "3");
  assert.equal(scenario.rows[0].children[3].textContent, "4");
});

test("un archivo del jugador vacio no rompe la pagina", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [makeLevel(1, "2d 00:20:00", 174000)])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  assert.equal(scenario.inputs.length, 1);
  assert.equal(scenario.inputs[0].value, "0");
  assert.equal(scenario.rows.length, 1);
});

/* ---------- Interaccion y persistencia ---------- */

test("cambiar el nivel de una tecnologia recalcula la tabla", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [
        makeLevel(1, "2d 00:20:00", 174000),
        makeLevel(2, "2d 00:20:00", 174000)
      ])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  assert.equal(scenario.rows[0].children[3].textContent, "1");

  const input = scenario.inputs[0];
  input.value = "1";
  scenario.menu.dispatch("input", { target: input });

  assert.equal(scenario.rows[0].children[3].textContent, "2");
});

test("los niveles modificados se guardan en este navegador", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [
        makeLevel(1, "2d 00:20:00", 174000),
        makeLevel(2, "2d 00:20:00", 174000)
      ])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  const input = scenario.inputs[0];
  input.value = "2";
  scenario.menu.dispatch("input", { target: input });

  const raw = scenario.storage.getItem("uxm.heroUpgrade.researchLevels");
  assert.ok(raw, "debe guardarse el nivel en localStorage");
  assert.deepEqual(JSON.parse(raw), { n10001: 2 });
});

test("los niveles guardados en el navegador tienen prioridad sobre el archivo del jugador", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [
        makeLevel(1, "2d 00:20:00", 174000),
        makeLevel(2, "2d 00:20:00", 174000),
        makeLevel(3, "2d 00:20:00", 174000)
      ])
    ])
  };

  const scenario = await runScenario({
    researchFiles: files,
    playerLevels: { levels: { n10001: 1 } },
    stored: { "uxm.heroUpgrade.researchLevels": JSON.stringify({ n10001: 2 }) }
  });

  assert.equal(scenario.inputs[0].value, "2");
  assert.equal(scenario.rows[0].children[3].textContent, "3");
});

test("la rueda del mouse sube y baja un nivel", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [
        makeLevel(1, "2d 00:20:00", 174000),
        makeLevel(2, "2d 00:20:00", 174000),
        makeLevel(3, "2d 00:20:00", 174000)
      ])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  const input = scenario.inputs[0];

  let prevented = false;
  const event = {
    target: input,
    deltaY: -100,
    preventDefault() { prevented = true; }
  };
  scenario.menu.dispatch("wheel", event);

  assert.equal(prevented, true, "la rueda debe evitar el desplazamiento de la pagina");
  assert.equal(input.value, "1");
  assert.equal(scenario.rows[0].children[3].textContent, "2");

  scenario.menu.dispatch("wheel", { target: input, deltaY: 100, preventDefault() {} });
  assert.equal(input.value, "0");
  assert.equal(scenario.rows[0].children[3].textContent, "1");
});

test("el nivel nunca supera el MaxLevel de la tecnologia", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 2, [
        makeLevel(1, "2d 00:20:00", 174000),
        makeLevel(2, "2d 00:20:00", 174000)
      ])
    ])
  };

  const scenario = await runScenario({ researchFiles: files, playerLevels: null });

  const input = scenario.inputs[0];
  input.value = "9";
  scenario.menu.dispatch("input", { target: input });

  assert.equal(input.value, "2");
  assert.equal(scenario.rows.length, 0, "al MaxLevel no hay fila");
});

test("un almacenamiento local bloqueado no rompe la pagina", async () => {
  const files = {
    "caravan-transport.json": makeResearch("Caravan Transport", [
      makeTechnology("n10001", "Caravan Expansion", 5, [makeLevel(1, "2d 00:20:00", 174000)])
    ])
  };

  const scenario = await runScenario({
    researchFiles: files,
    playerLevels: null,
    storageAvailable: false
  });

  assert.equal(scenario.rows.length, 1);
});
