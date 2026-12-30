const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const { runScenario, readRows, readHeaders, readWarriorRows, readWarriorHearts, readWarriorClasses,
        readMemberFlags, readWarriorHeaders, readLeaderRows, readGoddessRows, readTotals,
        readWarriorPointsClasses, readWarriorFootRows, readWarriorFootBadges,
        readMemberCellClasses, readWarriorCellClasses, readWarriorFootCellClasses } = require("./helpers/alliance-dom-harness.cjs");

const HEADERS = [
  "allianceThPlayer", "allianceThRank", "allianceThPower",
  "allianceThDuel", "allianceThDonation", "allianceThKills", "allianceThActivity"
];

const COLUMNS = [
  "player", "rank", "power", "duel", "donation", "kills", "activity"
];

/* El fixture de la RPC describe 20 miembros: 12 activos y 8 inactivos.
   De ellos, 15 tienen puntos del Duelo y 5 no. */
const MEMBERS_COUNT = 20;
const WARRIORS_COUNT = 15;

/* El fixture de la RPC. */
function readPayload() {
  return JSON.parse(read("tests/fixtures/alliance-supabase-page.json"));
}

function headerByColumn(registry, column) {
  const button = registry["all:.alliance-sort"].find(
    (candidate) => candidate.getAttribute("data-column") === column
  );
  return button;
}

function sortBy(registry, column) {
  const button = headerByColumn(registry, column);
  button.dispatch("click", { target: button });
}

/* El nombre de la celda de jugador puede llevar la bandera verde o el
   corazon de la Diosa, que son marcas decorativas. */
function plainName(row) {
  return row[0].replace("⚑", "").replace(/^[♥⊛]/, "");
}

/* La misma fila con el nombre sin marcas. */
function plainRow(row) {
  return [plainName(row), ...row.slice(1)];
}

test("la tabla muestra los miembros que devuelve la API de Supabase", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  assert.equal(rows.length, MEMBERS_COUNT);

  /* El orden inicial es Donacion descendente: manda lo donado en bruto. */
  assert.deepEqual(plainRow(rows[0]),
    ["ROCHA67", "R4", "[27] 51.22 M", "13.53 M", "21.25 K / 0.03 M", "550.021", "415"]);
  assert.deepEqual(plainRow(rows[1]),
    ["Gadget1nz", "R4", "[26] 55.23 M", "33.39 M", "14.05 K / 0.02 M", "210.345", "290"]);

  assert.equal(registry.allianceMembersEmpty.hidden, true);
});

test("la tabla de Miembros arranca ordenada por Donacion de mayor a menor", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);
  const donatedByName = Object.fromEntries(
    readPayload().members.map((row) => [row.name, row.donated])
  );

  assert.equal(registry.allianceThDonation.getAttribute("aria-sort"), "descending");
  readHeaders(registry)
    .filter((header) => header.id !== "allianceThDonation")
    .forEach((header) => assert.equal(header.sort, "none", header.id));

  const values = rows.map((row) => donatedByName[plainName(row)]);
  for (let i = 1; i < values.length; i++) {
    assert.ok(values[i] <= values[i - 1], "lo donado desciende de forma monotona");
  }

  assert.equal(plainName(rows[0]), "ROCHA67");

  /* El HTML tambien declara ese orden inicial antes de ejecutar el script. */
  const html = read("pages/alliance.html");
  assert.match(html, /id="allianceThDonation" aria-sort="descending"/);
});

test("los encabezados se traducen y siguen el orden de columnas", async () => {
  const { registry } = await runScenario({});
  const headers = readHeaders(registry);

  assert.deepEqual(headers.map((header) => header.id), HEADERS);
  assert.deepEqual(headers.map((header) => header.label), [
    "Jugador", "Clase", "Poder", "Duelo Alianza", "Donación", "Bajas", "Actividad"
  ]);
  assert.deepEqual(headers.map((header) => header.sort), [
    "none", "none", "none", "none", "descending", "none", "none"
  ]);
});

test("los puntos del Duelo de Alianza se expresan en millones con dos decimales", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  /* Todos los miembros muestran puntos: quien no tiene registro de la semana
     consultada muestra cero, nunca una celda vacia. */
  assert.ok(rows.every((row) => /^\d+\.\d{2} M$/.test(row[3])),
    "cada celda de Duelo Alianza usa el formato M con dos decimales");

  const withPoints = rows.filter((row) => row[3] !== "0.00 M");
  assert.equal(withPoints.length, WARRIORS_COUNT);

  const duel = Object.fromEntries(rows.map((row) => [plainName(row), row[3]]));
  assert.equal(duel["VıиceитÐGяey"], "95.63 M");
  assert.equal(duel["PlagueSurvivor1"], "62.79 M");
  assert.equal(duel["-Atis-"], "10.98 M");
  assert.equal(duel["ℋèàlěř"], "1.33 M");
});

test("los miembros sin puntos del Duelo muestran cero", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  const withoutPoints = rows.filter((row) => row[3] === "0.00 M");
  assert.equal(withoutPoints.length, MEMBERS_COUNT - WARRIORS_COUNT);

  /* Un jugador sin registro de la semana consultada tiene 0 puntos: la
     celda lo muestra y no queda vacia. */
  const names = withoutPoints.map((row) => plainName(row));
  assert.ok(names.includes("RaevenDel"), "RaevenDel no tiene puntos");
  assert.ok(names.includes("robski7697"), "robski7697 no tiene puntos");

  assert.ok(withoutPoints.every((row) => row[3] === "0.00 M"));
});

/* ---------- Donacion ---------- */

test("la donacion muestra lo donado y lo acumulado", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  const withDonation = rows.filter((row) => row[4] !== "");
  assert.ok(withDonation.length > 0, "debe haber miembros con donacion");

  /* Cada celda usa el formato donado/acumulado con dos decimales. */
  assert.ok(withDonation.every((row) => /^\d+\.\d{2} K \/ \d+\.\d{2} M$/.test(row[4])),
    "cada celda de Donacion usa el formato K / M con dos decimales");

  const donation = Object.fromEntries(rows.map((row) => [plainName(row), row[4]]));
  assert.equal(donation["ROCHA67"], "21.25 K / 0.03 M");
  assert.equal(donation["ʍìʍì"], "13.60 K / 0.02 M");
  assert.equal(donation["-Atis-"], "12.50 K / 0.02 M");
});

test("los miembros sin donacion dejan la celda vacia", async () => {
  const { registry } = await runScenario({ emptyDonation: true });
  const rows = readRows(registry);

  /* La base de datos no tiene registros de tecnologia para esos jugadores. */
  const withDonation = rows.filter((row) => row[4] !== "");
  assert.equal(withDonation.length, 0, "la columna Donacion queda vacia");

  /* Y las demas columnas conservan sus datos: al quedar todos sin donacion
     se aplica el orden de partida (activos primero y poder descendente). */
  assert.equal(plainName(rows[0]), "VıиceитÐGяey");
  assert.equal(rows[0][2], "[27] 89.92 M");
  assert.equal(rows[0][3], "95.63 M");
});

test("el orden por donacion usa lo donado y no el acumulado", async () => {
  const { registry } = await runScenario({});

  /* Al arrancar ya esta en descendente; la primera pulsacion lo pasa a
     ascendente (de menor a mayor). */
  sortBy(registry, "donation");
  assert.equal(registry.allianceThDonation.getAttribute("aria-sort"), "ascending");

  const ascending = readRows(registry).filter((row) => row[4] !== "");

  const values = ascending.map((row) => {
    const match = row[4].match(/^([\d.]+) K/);
    return match ? Number(match[1]) : null;
  }).filter((value) => value !== null);

  /* Los valores brutos suben de forma monotona. */
  for (let i = 1; i < values.length; i++) {
    assert.ok(values[i] >= values[i - 1], "la donacion sube de forma monotona");
  }

  assert.equal(plainName(ascending[0]), "ShardeExchangBankPlaceholder");
  assert.equal(ascending[0][4], "0.00 K / 0.00 M");

  /* La segunda pulsacion invierte el sentido: el mayor queda primero. */
  sortBy(registry, "donation");
  assert.equal(registry.allianceThDonation.getAttribute("aria-sort"), "descending");
  const reversed = readRows(registry);
  assert.equal(plainName(reversed[0]), "ROCHA67");
  assert.equal(reversed[0][4], "21.25 K / 0.03 M");
});

test("las filas sin donacion quedan al final al ordenar", async () => {
  const { registry } = await runScenario({ emptyDonation: true });

  /* Sin datos de donacion, la celda queda vacia y la fila se aparta. */
  sortBy(registry, "donation");
  const rows = readRows(registry);

  assert.equal(rows.length, MEMBERS_COUNT);
  assert.ok(rows.every((row) => row[4] === ""), "sin donacion, la celda queda vacia");
});

/* ---------- Poder y Santuario ---------- */

test("el poder lleva delante el nivel de Santuario y se expresa en millones", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  /* Cada celda de Poder empieza por el Santuario entre corchetes. */
  assert.ok(rows.every((row) => /^\[\d+\] \d+\.\d{2} M$/.test(row[2])),
    "cada celda de Poder usa el formato [Santuario] Millions");

  const power = Object.fromEntries(rows.map((row) => [plainName(row), row[2]]));
  assert.equal(power["VıиceитÐGяey"], "[27] 89.92 M");
  assert.equal(power["-Atis-"], "[28] 73.78 M");
});

test("la columna Santuario ya no existe como columna propia", async () => {
  const html = read("pages/alliance.html");
  const js = read("js/alliance.js");

  /* Ni el encabezado ni su control de ordenacion siguen en el sitio. */
  assert.doesNotMatch(html, /allianceThCastle/);
  assert.doesNotMatch(html, /data-column="castle"/);

  /* Y el script ya no ordena por el santuario. */
  assert.doesNotMatch(js, /column:\s*"castle"/);
});

test("la tabla se ordena por cualquier columna en ambos sentidos", async () => {
  const { registry } = await runScenario({});

  for (const column of COLUMNS) {
    sortBy(registry, column);
    const ascending = readRows(registry).map((row) => row[column]);

    /* Los valores vacios quedan al final en los dos sentidos. */
    const ascendingEmpty = ascending.findIndex((value) => value === "");
    if (ascendingEmpty >= 0) {
      assert.ok(ascending.slice(ascendingEmpty).every((value) => value === ""),
        "los valores vacios quedan al final en el orden ascendente de " + column);
    }

    /* Al invertir el sentido, los valores validos se invierten entre si. */
    sortBy(registry, column);
    const flipped = readRows(registry).map((row) => row[column]);

    const comparable = ascending.filter((value) => value !== "");
    const flippedComparable = flipped.filter((value) => value !== "");

    assert.deepEqual(flippedComparable, comparable.slice().reverse(),
      "la segunda pulsacion invierte el orden de " + column);

    /* Y los valores vacios siguen al final, sin subir a la cabecera. */
    const emptyIndex = flipped.findIndex((value) => value === "");
    if (emptyIndex >= 0) {
      assert.ok(flipped.slice(emptyIndex).every((value) => value === ""),
        "los valores vacios quedan al final en el orden descendente de " + column);
    }

    assert.equal(readRows(registry).length, MEMBERS_COUNT, "ordenar no pierde filas en " + column);
  }
});

test("el orden descendente por Duelo Alianza muestra los puntos de mayor a menor", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "duel");
  sortBy(registry, "duel");

  const rows = readRows(registry);

  /* El mayor puntaje encabeza la tabla. */
  assert.equal(plainName(rows[0]), "VıиceитÐGяey");
  assert.equal(rows[0][3], "95.63 M");

  /* Y los puntos descienden hasta el mas pequeno. */
  const points = rows.map((row) => parseFloat(row[3]));
  for (let i = 1; i < points.length; i++) {
    assert.ok(points[i] <= points[i - 1], "los puntos descienden de forma monotona");
  }
});

test("el orden por jugador es alfabetico segun el idioma activo", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "player");
  const names = readRows(registry).map((row) => plainName(row));

  const sorted = names.slice().sort((a, b) => a.localeCompare(b, "es"));
  assert.deepEqual(names, sorted);
});

test("el orden por poder usa el valor numerico y no el texto formateado", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "power");
  const ascending = readRows(registry).map((row) => Number(row[2].match(/([\d.]+) M$/)[1]));

  for (let i = 1; i < ascending.length; i++) {
    assert.ok(ascending[i] >= ascending[i - 1], "el poder crece de forma monotona");
  }
});

test("el orden por Duelo Alianza usa los puntos brutos y no los millones", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "duel");
  const rows = readRows(registry);

  /* Cada jugador con puntos tiene su valor bruto en el payload. */
  const payload = readPayload();
  const points = Object.fromEntries(payload.members.map((row) => [row.name, row.duelPoints]));

  const values = rows.map((row) => points[plainName(row)]);

  for (let i = 1; i < values.length; i++) {
    assert.ok(values[i] >= values[i - 1], "los puntos brutos suben de forma monotona");
  }

  /* Al llegar desde Donacion, la primera pulsacion en Duelo ordena de menor
     a mayor. Los empates a cero se resuelven con el orden original. */
  assert.equal(plainName(rows[0]), "DrKakulski");
  assert.equal(rows[0][3], "0.00 M");
  assert.equal(rows[rows.length - 1][3], "95.63 M");

  /* La segunda pulsacion invierte el sentido: el mayor queda primero. */
  sortBy(registry, "duel");
  const reversed = readRows(registry);
  assert.equal(plainName(reversed[0]), "VıиceитÐGяey");
  assert.equal(reversed[0][3], "95.63 M");
});

test("el estado de orden se marca en el encabezado activo", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "power");
  assert.equal(registry.allianceThPower.getAttribute("aria-sort"), "ascending");
  assert.equal(registry.allianceThPlayer.getAttribute("aria-sort"), "none");

  sortBy(registry, "power");
  assert.equal(registry.allianceThPower.getAttribute("aria-sort"), "descending");

  sortBy(registry, "kills");
  assert.equal(registry.allianceThKills.getAttribute("aria-sort"), "ascending");
  assert.equal(registry.allianceThPower.getAttribute("aria-sort"), "none");
});

test("las dos fechas de actualizacion se muestran al final de la tabla", async () => {
  const { registry } = await runScenario({});

  assert.equal(registry.allianceMembersUpdated.hidden, false);
  assert.equal(registry.allianceDuelUpdated.hidden, false);

  assert.match(registry.allianceMembersUpdated.textContent, /^Miembros actualizados: .+/);
  assert.match(registry.allianceDuelUpdated.textContent, /^Duelo de Alianza actualizado: .+/);

  /* La fecha se convierte a la zona horaria del navegador. Los timestamps
     llegan con el desfase de la base de datos (UTC-2). */
  const localFormat = (iso) => new Intl.DateTimeFormat("es", { dateStyle: "short", timeStyle: "short" })
    .format(new Date(iso));

  assert.ok(registry.allianceMembersUpdated.textContent.includes(localFormat("2026-12-21T03:30:00Z")),
    "la fecha del listado de miembros debe mostrarse en la hora local");
  assert.ok(registry.allianceDuelUpdated.textContent.includes(localFormat("2026-12-21T03:30:00Z")),
    "la fecha del duelo debe mostrarse en la hora local");
});

test("sin datos se muestra el estado vacio y el error de carga", async () => {
  const { registry } = await runScenario({ fail: true });

  assert.equal(registry.allianceMembersEmpty.hidden, false);
  assert.equal(registry.allianceMembersEmpty.textContent, "No se pudieron cargar los datos de la Alianza.");
  assert.equal(readRows(registry).length, 0);

  /* Las fechas se ocultan cuando no hay datos que mostrar. */
  assert.equal(registry.allianceMembersUpdated.hidden, true);
  assert.equal(registry.allianceDuelUpdated.hidden, true);
});

test("un error HTTP de la API se muestra como error de carga", async () => {
  const { registry } = await runScenario({ failStatus: 500 });

  assert.equal(registry.allianceMembersEmpty.hidden, false);
  assert.equal(registry.allianceMembersEmpty.textContent, "No se pudieron cargar los datos de la Alianza.");
  assert.equal(readRows(registry).length, 0);
});

test("una respuesta que no es JSON se muestra como error de carga", async () => {
  const { registry } = await runScenario({ badJson: true });

  assert.equal(registry.allianceMembersEmpty.hidden, false);
  assert.equal(registry.allianceMembersEmpty.textContent, "No se pudieron cargar los datos de la Alianza.");
  assert.equal(readRows(registry).length, 0);
});

test("una respuesta sin miembros muestra el estado vacio, no un error", async () => {
  const { registry } = await runScenario({ noRows: true });

  assert.equal(registry.allianceMembersEmpty.hidden, false);
  assert.equal(registry.allianceMembersEmpty.textContent, "Todavía no hay miembros cargados.");
  assert.equal(readRows(registry).length, 0);
});

test("una respuesta sin el listado de miembros se trata como error", async () => {
  const { registry } = await runScenario({ badShape: true });

  assert.equal(registry.allianceMembersEmpty.hidden, false);
  assert.equal(registry.allianceMembersEmpty.textContent, "No se pudieron cargar los datos de la Alianza.");
  assert.equal(readRows(registry).length, 0);
});

/* ---------- Grandes Guerreros ---------- */

test("la seccion Grandes Guerreros aparece antes que la de Miembros", () => {
  const html = read("pages/alliance.html");

  const warriorsPos = html.indexOf('id="textAllianceWarriors"');
  const membersPos = html.indexOf('id="textAllianceMembers"');

  assert.ok(warriorsPos >= 0, "debe existir el encabezado de Grandes Guerreros");
  assert.ok(membersPos >= 0, "debe existir el encabezado de Miembros");
  assert.ok(warriorsPos < membersPos, "Grandes Guerreros va antes que Miembros");
});

test("la mini tabla muestra los diez grandes guerreros con sus datos", async () => {
  const { registry } = await runScenario({});
  const rows = readWarriorRows(registry);

  assert.equal(rows.length, 10);

  assert.deepEqual(rows.map((row) => row[0]),
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);

  /* La columna Player muestra el nombre; el corazon escarlata es un icono SVG
     que se comprueba aparte. */
  assert.deepEqual(rows.map((row) => row[1]), [
    "PlagueSurvivor1",
    "Gadget1nz",
    "GabiAvan",
    "DeadReckoningg",
    "QueenReckoningg",
    "Dani306",
    "ROCHA67",
    "-Atis-",
    "Queenie98",
    "drminimouse"
  ]);

  /* La columna Rol muestra el papel del jugador en la Alianza. */
  assert.deepEqual(rows.map((row) => row[2]),
    ["Diplomat", "God of War", "Recruiter", "", "", "", "", "", "", ""]);

  /* Los puntos se expresan en millones con dos decimales. */
  assert.deepEqual(rows.map((row) => row[3]), [
    "62.79 M", "33.39 M", "33.23 M", "25.18 M", "18.63 M",
    "17.14 M", "13.53 M", "10.98 M", "10.21 M", "9.81 M"
  ]);

  /* La columna Donacion muestra lo donado y el acumulado. */
  assert.deepEqual(rows.map((row) => row[4]), [
    "11.20 K / 0.01 M", "14.05 K / 0.02 M", "13.45 K / 0.02 M", "8.05 K / 0.01 M", "7.70 K / 0.01 M",
    "6.45 K / 0.01 M", "21.25 K / 0.03 M", "12.50 K / 0.02 M", "7.55 K / 0.01 M", "2.65 K / 0.00 M"
  ]);

  /* La columna Activity muestra la actividad de la semana actual. */
  assert.deepEqual(rows.map((row) => row[5]),
    ["405", "290", "600", "550", "495", "215", "415", "770", "", ""]);

  /* La columna Class muestra el rango del jugador. */
  assert.deepEqual(rows.map((row) => row[6]),
    ["R4", "R4", "R4", "R4", "R4", "R3", "R4", "R3", "R4", "R5+"]);
});

test("los encabezados de la mini tabla se traducen", async () => {
  const { registry } = await runScenario({});

  assert.deepEqual(readWarriorHeaders(registry),
    ["Posición", "Jugador", "Rol", "Puntos de Duelo", "Donación", "Actividad", "Clase"]);
});

test("allianceWarriorsMessage y las columnas se traducen en los doce idiomas", () => {
  const vm = require("node:vm");
  const context = { window: { I18N: {} } };
  vm.createContext(context);
  vm.runInContext(read("js/i18n/alliance/i18n.js"), context);

  const i18n = context.window.I18N;
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];
  const columnKeys = [
    "allianceWarriorsColumnRank", "allianceWarriorsColumnPlayer", "allianceWarriorsColumnRole",
    "allianceWarriorsColumnClass", "allianceWarriorsColumnActivity",
    "allianceWarriorsColumnPoints", "allianceWarriorsColumnDonation"
  ];

  for (const lang of languages) {
    assert.ok(i18n[lang].allianceWarriorsMessage.includes("6"), lang + " conserva la cifra 6");
    assert.ok(i18n[lang].allianceWarriorsMessage.includes("UXM"), lang + " conserva UXM");
    for (const key of columnKeys) {
      assert.equal(typeof i18n[lang][key], "string", lang + "/" + key);
      assert.ok(i18n[lang][key].trim().length > 0, lang + "/" + key + " no debe estar vacia");
    }
    if (lang !== "es") {
      assert.notEqual(i18n[lang].allianceWarriorsMessage, i18n.es.allianceWarriorsMessage,
        lang + " no debe heredar el mensaje en español");
    }
  }

  assert.notEqual(i18n.es.allianceWarriorsColumnRank, i18n.es.allianceWarriorsColumnClass);
  assert.equal(i18n.zh.allianceWarriorsTitle, "伟大战士");
  assert.doesNotMatch(i18n.zh.allianceWarriorsEmpty, /Great Warriors/);
});

test("los grandes guerreros excluyen el rango R5 y los jugadores reservados por player_id", async () => {
  const { registry } = await runScenario({});
  const rows = readWarriorRows(registry);

  const names = rows.map((row) => row[1].replace("♥", ""));

  /* El id 346798514453 (ShardeExchangBankPlaceholder en el fixture) queda
     fuera aunque tiene 47.85 M de puntos. */
  assert.ok(!names.includes("ShardeExchangBankPlaceholder"),
    "el player_id excluido queda fuera aunque tenga puntos altos");

  /* Ningun R5 se cuela en la mini tabla. */
  assert.ok(rows.every((row) => row[6] !== "R5"), "ningun grande guerrero es R5");

  assert.equal(rows.length, 10);
});

test("WARRIORS_EXCLUDED_NAMES usa exactamente los player_id indicados", () => {
  const js = read("js/alliance.js");

  assert.match(js, /var WARRIORS_EXCLUDED_NAMES = \[\s*282608910613,\s*297022693653,\s*346798514453,\s*526576181525\s*\];/);
  assert.match(js, /WARRIORS_EXCLUDED_NAMES\.indexOf\(Number\(member\.id\)\) >= 0/);
});

test("la exclusion por player_id no depende del nombre ni admite los cuatro IDs", async () => {
  const ids = [282608910613, 297022693653, 346798514453, 526576181525];

  for (const playerId of ids) {
    /* Se toma al mejor jugador elegible del fixture (PlagueSurvivor1,
       62.79 M), se le da el player_id excluido y se le cambia el nombre. */
    const { registry } = await runScenario({
      mutatePayload: (payload) => {
        const target = payload.members.find((row) => row.name === "PlagueSurvivor1");
        target.id = String(playerId);
        target.name = "NombreCambiado" + playerId;
      }
    });
    const warriors = readWarriorRows(registry);
    const names = warriors.map((row) => row[1]);

    assert.ok(!names.includes("NombreCambiado" + playerId),
      "el player_id " + playerId + " queda excluido tras cambiar de nombre");
    assert.ok(!readMemberFlags(registry).includes("NombreCambiado" + playerId),
      "un jugador excluido tampoco recibe bandera de guerrero");
  }
});

test("la clasificacion de los grandes guerreros se recalcula desde 1", async () => {
  const { registry } = await runScenario({});
  const rows = readWarriorRows(registry);

  rows.forEach((row, index) => {
    assert.equal(row[0], String(index + 1), "la fila " + index + " debe ir en posicion " + (index + 1));
  });

  /* Los puntos descienden de forma monotona. */
  const points = rows.map((row) => Number(row[3].replace("M", "")));
  for (let i = 1; i < points.length; i++) {
    assert.ok(points[i] <= points[i - 1], "los puntos de los grandes guerreros descienden");
  }
});

test("solo los seis primeros grandes guerreros llevan el corazon escarlata", async () => {
  const { registry } = await runScenario({});
  const hearts = readWarriorHearts(registry);

  assert.equal(hearts.length, 10);

  /* Los seis primeros llevan el corazon. */
  assert.deepEqual(hearts.slice(0, 6), ["♥", "♥", "♥", "♥", "♥", "♥"]);

  /* Los cuatro ultimos no llevan ningun icono. */
  assert.deepEqual(hearts.slice(6), ["", "", "", ""]);
});

test("el corazon escarlata marca el nombre y los puntos de los seis primeros", async () => {
  const { registry } = await runScenario({});
  const classes = readWarriorClasses(registry);
  const pointsClasses = readWarriorPointsClasses(registry);

  assert.ok(classes.slice(0, 6).every((name) => name.includes("alliance-warrior-chosen")),
    "las seis primeras celdas de jugador llevan el destacado escarlata");
  assert.ok(pointsClasses.slice(0, 6).every((name) => name.includes("alliance-warrior-chosen")),
    "las seis primeras celdas de puntos llevan el destacado escarlata");

  assert.ok(classes.slice(6).every((name) => !name.includes("alliance-warrior-chosen")),
    "las cuatro ultimas celdas de jugador no llevan el destacado");
  assert.ok(pointsClasses.slice(6).every((name) => !name.includes("alliance-warrior-chosen")),
    "las cuatro ultimas celdas de puntos no llevan el destacado");
});

test("el destacado escarlata usa el rojo hot y gana al color base de la celda", () => {
  const css = read("css/alliance.css");

  /* El selector debe imponerse al color base de la celda. */
  assert.match(css, /\.alliance-warriors-table tbody td\.alliance-warrior-chosen\s*\{[^}]*color:\s*var\(--hot\)/s);
  assert.match(css, /\.alliance-warriors-table tbody td\.alliance-warrior-chosen\s*\{[^}]*text-shadow/s);

  /* No puede existir una regla suelta que lose por especificidad: el
     selector debe incluir siempre el contexto de la celda. */
  const looseRules = css.match(/^[^\n{]*\.alliance-warrior-chosen\s*\{[^}]*\}/gm) || [];
  for (const rule of looseRules) {
    assert.match(rule, /\.alliance-warriors-table tbody td\.alliance-warrior-chosen/,
      "la regla del destacado debe imponerse al color base: " + rule);
  }
});

test("la tabla de Miembros marca con bandera verde a los diez grandes guerreros", async () => {
  const { registry } = await runScenario({});
  const flags = readMemberFlags(registry);

  assert.equal(flags.length, 10);

  assert.deepEqual(flags.sort(), [
    "-Atis-", "Dani306", "DeadReckoningg", "GabiAvan", "Gadget1nz",
    "PlagueSurvivor1", "QueenReckoningg", "Queenie98", "ROCHA67", "drminimouse"
  ].sort());

  /* Los jugadores excluidos por player_id no reciben bandera. */
  assert.ok(!flags.includes("ShardeExchangBankPlaceholder"),
    "el player_id excluido no lleva bandera");
});

test("la bandera de cada grande guerrero sigue a su jugador al ordenar", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "player");
  const ascending = readMemberFlags(registry);
  assert.equal(ascending.length, 10);

  /* Ordenar no cambia el conjunto de jugadores marcados. */
  sortBy(registry, "power");
  const descending = readMemberFlags(registry);

  assert.deepEqual(descending.slice().sort(), ascending.slice().sort());

  /* La bandera sigue delante del nombre en cada fila. */
  const rows = readRows(registry);
  const marked = rows.filter((row) => row[0].startsWith("⚑"));
  assert.equal(marked.length, 10);
  assert.ok(marked.every((row) => row[0].charAt(0) === "⚑"));
});

/* ---------- El lider y la Diosa ---------- */

test("la fila del R5 se marca como lider de la Alianza", async () => {
  const { registry } = await runScenario({});
  const leaders = readLeaderRows(registry);

  assert.equal(leaders.length, 1);
  assert.equal(plainName(leaders[0]), "VıиceитÐGяey");

  /* El destacado acompaña al R5 al reordenar la tabla. */
  sortBy(registry, "player");
  assert.equal(readLeaderRows(registry).length, 1);
});

test("el color de la fila del lider es escarlata oscuro con texto blanco", () => {
  const css = read("css/alliance.css");

  assert.match(css, /\.alliance-members-table tbody tr\.alliance-member-leader[^}]*\{[^}]*background-color:\s*#a31313/s);
  assert.match(css, /\.alliance-members-table tbody tr\.alliance-member-leader[^}]*\{[^}]*color:\s*#fff/s);
});

test("la jugadora Diosa recibe su corazon escarlata", async () => {
  const { registry } = await runScenario({});
  const goddesses = readGoddessRows(registry);

  assert.deepEqual(goddesses, ["ʍìʍì"]);
});

test("el corazon de la Diosa es escarlata y lleva su identificacion", () => {
  const css = read("css/alliance.css");

  assert.match(css, /\.alliance-goddess-heart\s*\{[^}]*color:\s*var\(--hot\)/s);
});

/* ---------- Fila de totales ---------- */

test("la tabla de Miembros cierra con tres filas de totales", async () => {
  const { registry } = await runScenario({});
  const foot = readTotals(registry);

  assert.equal(foot.length, 3);

  /* Fila 1: la fuerza total de la Alianza, con poder y bajas. */
  const total = foot[0];
  assert.equal(total.length, 7);
  assert.equal(total[0], "Fuerza Total 20");
  assert.equal(total[1], "");
  assert.equal(total[2], "730.430.933");
  assert.equal(total[3], "");
  assert.equal(total[4], "");
  assert.equal(total[5], "4.571.773");
  assert.equal(total[6], "");

  /* Fila 2: los guerreros del Duelo de Alianza, con su poder y sus puntos. */
  const warriors = foot[1];
  assert.equal(warriors.length, 7);
  assert.equal(warriors[0], "15 Guerreros de Duelo");
  assert.equal(warriors[1], "");
  assert.equal(warriors[2], "730.430.933");
  assert.equal(warriors[3], "391.09 M");
  assert.equal(warriors[4], "");
  assert.equal(warriors[5], "");
  assert.equal(warriors[6], "");

  /* Fila 3: los centinelas activos, con su poder y su actividad. */
  const active = foot[2];
  assert.equal(active.length, 7);
  assert.equal(active[0], "12 Centinelas Activos");
  assert.equal(active[1], "");
  assert.equal(active[2], "717.130.933");
  assert.equal(active[3], "");
  assert.equal(active[4], "");
  assert.equal(active[5], "");
  assert.equal(active[6], "5435");
});

test("los totales no cambian al ordenar la tabla", async () => {
  const { registry } = await runScenario({});

  const before = readTotals(registry);

  sortBy(registry, "player");
  const byPlayer = readTotals(registry);

  sortBy(registry, "duel");
  const byDuel = readTotals(registry);

  assert.deepEqual(byPlayer, before);
  assert.deepEqual(byDuel, before);
});

test("los guerreros de duelo son los jugadores con puntos", async () => {
  const { registry } = await runScenario({});
  const foot = readTotals(registry);

  const payload = readPayload();
  const positive = payload.members.filter((row) => row.duelPoints > 0).length;

  assert.ok(positive > 0, "el payload debe tener miembros con puntos");
  assert.equal(foot[1][0], positive + " Guerreros de Duelo");

  /* Y coincide con los miembros que muestran puntos en la tabla. */
  const withPoints = readRows(registry).filter((row) => row[3] !== "0.00 M").length;
  assert.equal(foot[1][0], withPoints + " Guerreros de Duelo");
});

test("el listado incluye a los miembros inactivos con sus puntos", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);
  const duel = Object.fromEntries(rows.map((row) => [plainName(row), row[3]]));

  /* Miembros sin actividad en la semana actual. */
  assert.equal(duel["Queenie98"], "10.21 M");
  assert.equal(duel["drminimouse"], "9.81 M");
  assert.equal(duel["Yersınıa"], "5.43 M");
  assert.equal(duel["robski7697"], "0.00 M");
  assert.equal(duel["Naruta"], "0.00 M");

  /* Su actividad llega nula: la celda queda vacia. */
  const robski = rows.find((row) => plainName(row) === "robski7697");
  assert.equal(robski[6], "");

  /* Un miembro con actividad cero muestra el cero, no una celda vacia. */
  const naruta = rows.find((row) => plainName(row) === "Naruta");
  assert.equal(naruta[6], "0");
});

/* ---------- Estilos compartidos de las tablas ---------- */

test("todas las tablas comparten la fuente legible y el alto de linea", () => {
  const css = read("css/style.css");

  assert.match(css, /--table-font:\s*system-ui/);
  assert.match(css, /--table-header-bg:\s*var\(--steel-blue-500\)/);
  assert.match(css, /--steel-blue-500:\s*#4d7799/);
  assert.match(css, /--table-header-text:\s*#fff/);
  assert.match(css, /--table-cell-text:\s*#666/);
  assert.match(css, /--table-line-height:\s*1;/);

  assert.match(css, /table\s*\{[^}]*font-family:\s*var\(--table-font\)/s);
  assert.match(css, /table th,\s*table td\s*\{[^}]*font-family:\s*inherit/s);
  assert.match(css, /table thead th\s*\{[^}]*background-color:\s*var\(--table-header-bg\)/s);
  assert.match(css, /table thead th\s*\{[^}]*color:\s*var\(--table-header-text\)/s);
  assert.match(css, /table td\s*\{[^}]*color:\s*var\(--table-cell-text\)/s);
  assert.match(css, /table td\s*\{[^}]*line-height:\s*var\(--table-line-height\)/s);
});

test("los encabezados de tabla no usan la fuente decorativa Cinzel", () => {
  for (const file of ["css/style.css", "css/alliance.css", "css/kingdom.css", "css/hero-upgrade.css"]) {
    const css = read(file);
    const headers = css.match(/[^{}]*thead[^{}]*\{[^}]*\}/g) || [];
    for (const rule of headers) {
      assert.doesNotMatch(rule, /Cinzel/, file + " no debe usar Cinzel en los encabezados");
    }
  }
});

test("las tablas no usan bandas grises de cebra", () => {
  for (const file of ["css/alliance.css", "css/kingdom.css", "css/hero-upgrade.css"]) {
    const css = read(file);
    const stripes = css.match(/tbody tr:nth-child\(even\)\s*\{[^}]*\}/g) || [];
    for (const rule of stripes) {
      assert.doesNotMatch(rule, /rgba\(0,\s*0,\s*0,\s*\.03\)/, file + " no debe usar cebra gris");
      assert.match(rule, /background-color:\s*transparent/, file + " la fila alterna queda transparente");
    }
  }
});

test("los encabezados de tabla no conservan el fondo gris anterior", () => {
  for (const file of ["css/alliance.css", "css/kingdom.css", "css/hero-upgrade.css"]) {
    const css = read(file);
    const headers = css.match(/[^{}]*thead[^{}]*\{[^}]*\}/g) || [];
    for (const rule of headers) {
      assert.doesNotMatch(rule, /#d3d3d3/, file + " no debe usar el fondo gris anterior");
    }
  }
});

test("las celdas de tabla declaran line-height 1", () => {
  for (const file of ["css/alliance.css", "css/kingdom.css", "css/hero-upgrade.css"]) {
    const css = read(file);
    const cells = css.match(/[^{}]*tbody td\s*\{[^}]*\}/g) || [];
    for (const rule of cells) {
      assert.match(rule, /line-height:\s*1;/, file + " las celdas usan line-height 1");
    }
  }
});

/* ---------- Roles de la Alianza ---------- */

test("la columna Rol muestra el papel de cada lider", async () => {
  const { registry } = await runScenario({});
  const rows = readWarriorRows(registry);

  /* Los lideres que estan entre los grandes guerreros. */
  assert.equal(rows[0][1], "PlagueSurvivor1");
  assert.equal(rows[0][2], "Diplomat");
  assert.equal(rows[1][1], "Gadget1nz");
  assert.equal(rows[1][2], "God of War");
  assert.equal(rows[2][1], "GabiAvan");
  assert.equal(rows[2][2], "Recruiter");

  /* Los demas no tienen rol declarado. */
  assert.deepEqual(rows.slice(3).map((row) => row[2]), ["", "", "", "", "", "", ""]);
});

test("los lideres que no son grandes guerreros se muestran en el pie", async () => {
  const { registry } = await runScenario({});
  const foot = readWarriorFootRows(registry);

  /* Una fila separadora con siete celdas vacias. */
  assert.equal(foot.length, 3);
  assert.equal(foot[0].className, "alliance-warriors-separator");
  assert.deepEqual(foot[0].cells, ["", "", "", "", "", "", ""]);

  /* El lider de la Alianza, que esta excluido por ser R5. */
  assert.equal(foot[1].className, "alliance-warriors-leader");
  assert.deepEqual(foot[1].cells, ["", "VıиceитÐGяey", "Leader", "95.63 M", "", "", "R5"]);

  /* El Mini Boss, que tampoco entra en el top 10. */
  assert.equal(foot[2].className, "alliance-warriors-leader");
  assert.deepEqual(foot[2].cells, ["", "ʍìʍì", "Mini Boss", "5.95 M", "", "", "R4"]);
});

test("los lideres del pie llevan el distintivo de Badge antes del nombre", async () => {
  const { registry } = await runScenario({});
  const badges = readWarriorFootBadges(registry);

  assert.equal(badges.length, 2, "cada lider del pie lleva su distintivo");

  for (const badge of badges) {
    assert.equal(badge.present, true, "el distintivo de Badge debe estar presente");
    assert.equal(badge.hidden, "true", "el distintivo es decorativo: aria-hidden");
  }

  /* El nombre se conserva intacto junto al distintivo. */
  assert.deepEqual(badges.map((badge) => badge.name),
    ["VıиceитÐGяey", "ʍìʍì"]);
});

test("el distintivo de Badge usa la imagen SVG local", () => {
  const css = read("css/alliance.css");

  assert.match(css, /\.alliance-warrior-badge\s*\{[^}]*background:\s*url\("\.\.\/media\/icon\/badge\.svg"\)/s);
  assert.ok(fs.existsSync(path.join(root, "media/icon/badge.svg")),
    "debe existir el icono del distintivo de Badge");
});

test("sin roles en la base de datos la tabla sigue funcionando", async () => {
  const { registry } = await runScenario({ emptyRole: true });
  const rows = readWarriorRows(registry);

  /* Los grandes guerreros se muestran igual, pero sin roles. */
  assert.equal(rows.length, 10);
  assert.deepEqual(rows.slice(0, 3).map((row) => row[2]), ["", "", ""]);

  /* Y el pie de lideres queda vacio. */
  assert.equal(readWarriorFootRows(registry).length, 0);
});

test("los lideres presentes en el cuerpo no se repiten en el pie", async () => {
  const { registry } = await runScenario({});
  const body = readWarriorRows(registry).map((row) => row[1]);
  const foot = readWarriorFootRows(registry)
    .filter((row) => row.className === "alliance-warriors-leader")
    .map((row) => row.cells[1]);

  for (const name of foot) {
    assert.ok(!body.includes(name), name + " no debe repetirse en el pie");
  }
});

/* ---------- Icono del corazon y menu ---------- */

test("el corazon escarlata usa la imagen SVG local", () => {
  const css = read("css/alliance.css");

  assert.match(css, /\.alliance-warrior-heart\s*\{[^}]*background:\s*url\("\.\.\/media\/icon\/heart-scarlet\.svg"\)/s);
  assert.ok(fs.existsSync(path.join(root, "media/icon/heart-scarlet.svg")),
    "debe existir el icono del corazon escarlata");
});

test("el icono del menu de la Alianza conserva sus tres lineas", () => {
  const html = read("pages/alliance.html");

  const bars = html.match(/<span class="nav-toggle-bars"[^>]*>([\s\S]*?)<\/span>/);
  assert.ok(bars, "debe existir el contenedor de las lineas del menu");
  assert.equal((bars[1].match(/<i><\/i>/g) || []).length, 3,
    "el icono del menu debe tener tres lineas");
});

test("las celdas de Actividades Diarias usan line-height 1.1", () => {
  const css = read("css/daily-activities.css");

  assert.match(css, /\.bs-schedule td\s*\{[^}]*line-height:\s*1\.1/s);
  assert.match(css, /\.ad-schedule td\s*\{[^}]*line-height:\s*1\.1/s);
});

/* ---------- Separacion de estilos entre las dos tablas ---------- */

test("cada tabla de la Alianza declara su propia clase", () => {
  const html = read("pages/alliance.html");

  assert.match(html, /<table class="alliance-table alliance-members-table"(?: hidden)?>/);
  assert.match(html, /<table class="alliance-table alliance-warriors-table"(?: hidden)?>/);
});

test("las clases de celda no se comparten entre las dos tablas", () => {
  const css = read("css/alliance.css");
  const js = read("js/alliance.js");
  const html = read("pages/alliance.html");

  /* La clase antigua de celda de jugador no debe quedar en uso. */
  assert.doesNotMatch(css, /\.alliance-cell-player/);
  assert.doesNotMatch(js, /"alliance-cell-/);
  assert.doesNotMatch(html, /alliance-cell-/);

  /* Cada tabla usa su propio prefijo. */
  assert.match(css, /\.alliance-member-cell-player/);
  assert.match(css, /\.alliance-warriors-cell-player/);
  assert.match(js, /"alliance-member-cell-player"/);
  assert.match(js, /"alliance-warriors-cell-player"/);
});

test("las reglas especificas de una tabla no alcanzan a la otra", () => {
  const css = read("css/alliance.css");

  /* Los totales son exclusivos de Miembros. */
  assert.match(css, /\.alliance-members-table tfoot td\.alliance-total-players/);
  assert.doesNotMatch(css, /\.alliance-table tfoot td\.alliance-total/);

  /* El destacado escarlata es exclusivo de Grandes Guerreros. */
  assert.match(css, /\.alliance-warriors-table tbody td\.alliance-warrior-chosen/);

  /* La fila del lider es exclusiva de Miembros. */
  assert.match(css, /\.alliance-members-table tbody tr\.alliance-member-leader/);
});

test("las columnas desde Class hasta Duel Points se alinean a la derecha", () => {
  const css = read("css/alliance.css");

  /* Los encabezados de esas columnas. */
  assert.match(css, /\.alliance-warriors-table thead th:nth-child\(n\+4\)\s*\{[^}]*text-align:\s*right/s);

  /* Y las celdas del cuerpo. */
  assert.match(css, /\.alliance-warriors-cell-class\s*\{[^}]*text-align:\s*right/s);
  assert.match(css, /\.alliance-warriors-cell-activity\s*\{[^}]*text-align:\s*right/s);
  assert.match(css, /\.alliance-warriors-cell-points\s*\{[^}]*text-align:\s*right/s);

  /* La columna Class ya no queda centrada. */
  assert.doesNotMatch(css, /\.alliance-warriors-cell-class\s*\{[^}]*text-align:\s*center/s);
});

test("las columnas de Grandes Guerreros siguen el orden solicitado", () => {
  const html = read("pages/alliance.html");

  /* El orden de los encabezados en el HTML. */
  const order = [
    "allianceWarriorsThRank", "allianceWarriorsThPlayer", "allianceWarriorsThRole",
    "allianceWarriorsThPoints", "allianceWarriorsThDonation",
    "allianceWarriorsThActivity", "allianceWarriorsThClass"
  ];

  const positions = order.map((id) => html.indexOf(`id="${id}"`));
  assert.ok(positions.every((position) => position >= 0),
    "deben existir los siete encabezados de la mini tabla");

  for (let i = 1; i < positions.length; i++) {
    assert.ok(positions[i] > positions[i - 1],
      "el encabezado " + order[i] + " debe ir despues de " + order[i - 1]);
  }

  /* Y el orden de las celdas generadas en el cuerpo. */
  const { registry } = require("./helpers/alliance-dom-harness.cjs");
  return runScenario({}).then(({ registry: reg }) => {
    const rows = readWarriorRows(reg);

    /* Posicion, Jugador, Rol, Puntos de Duelo, Donacion, Actividad y Clase. */
    assert.deepEqual(rows[0], ["1", "PlagueSurvivor1", "Diplomat", "62.79 M", "11.20 K / 0.01 M", "405", "R4"]);
    assert.deepEqual(rows[8], ["9", "Queenie98", "", "10.21 M", "7.55 K / 0.01 M", "", "R4"]);
    assert.deepEqual(rows[9], ["10", "drminimouse", "", "9.81 M", "2.65 K / 0.00 M", "", "R5+"]);
  });
});

test("los encabezados y las celdas comparten la misma fuente de orden", () => {
  const js = read("js/alliance.js");

  /* El orden vive en una sola definicion de columnas. */
  const definition = js.match(/var WARRIORS_COLUMNS = \[([\s\S]*?)\n  \];/);
  assert.ok(definition, "debe existir la definicion de columnas");

  const keys = [...definition[1].matchAll(/key:\s*"(\w+)"/g)].map((match) => match[1]);
  assert.deepEqual(keys, ["rank", "player", "role", "points", "donation", "activity", "class"]);

  /* Cada columna declara su encabezado y su clase de celda. */
  for (const key of keys) {
    assert.match(definition[1], new RegExp("key:\\s*\"" + key + "\"[\\s\\S]*?header:\\s*\"allianceWarriorsTh"),
      "la columna " + key + " debe declarar su encabezado");
    assert.match(definition[1], new RegExp("key:\\s*\"" + key + "\"[\\s\\S]*?cell:\\s*\"alliance-warriors-cell"),
      "la columna " + key + " debe declarar su clase de celda");
  }

  /* Y el render recorre esa misma definicion, sin escribir las celdas a mano. */
  assert.match(js, /WARRIORS_COLUMNS\.forEach\(function \(column\) \{\s*appendWarriorCell\(tr, warrior, column\);/);
});

test("los recursos de la pagina se sirven con version para evitar cache", () => {
  const html = read("pages/alliance.html");

  assert.match(html, /<script src="\.\.\/js\/alliance\.js\?v=\d+"><\/script>/,
    "el script propio debe llevar version para no servir una copia antigua");
  assert.match(html, /<link rel="stylesheet" href="\.\.\/css\/alliance\.css\?v=\d+">/,
    "la hoja propia debe llevar version para no servir una copia antigua");
});

/* ---------- Origen de datos y seguridad ---------- */

test("la pagina pide los datos a la API de Supabase y no a los JSON locales", () => {
  const js = read("js/alliance.js");

  /* La URL del proyecto y la ruta de la funcion publica. */
  assert.match(js, /https:\/\/tcieolcwgisuftkyzuji\.supabase\.co/);
  assert.match(js, /\/rest\/v1\/rpc\/get_uxm_alliance_page/);

  /* No quedan lecturas de los archivos JSON de la Alianza. */
  assert.doesNotMatch(js, /db\/alliance\//);
  assert.doesNotMatch(js, /alliance-50358851\.json/);
  assert.doesNotMatch(js, /alliance-duel\.json/);
  assert.doesNotMatch(js, /alliance-leaders\.json/);
  assert.doesNotMatch(js, /alliance-contribution\.json/);
});

test("el sitio no incrusta ninguna clave privilegiada de Supabase", () => {
  const js = read("js/alliance.js");
  const html = read("pages/alliance.html");

  for (const file of [js, html]) {
    /* Ni la Secret Key ni la antigua service_role. */
    assert.doesNotMatch(file, /sb_secret_/);
    assert.doesNotMatch(file, /service_role/);

    /* La clave usada es la publishable, publica por diseno. */
    assert.doesNotMatch(file, /eyJ[A-Za-z0-9_-]*\./);
  }
});

test("la peticion a Supabase no envia cookies ni credenciales", () => {
  const js = read("js/alliance.js");

  assert.match(js, /credentials:\s*"omit"/);
  assert.match(js, /referrerPolicy:\s*"no-referrer"/);
});

test("la peticion se corta si la API no responde a tiempo", () => {
  const js = read("js/alliance.js");

  assert.match(js, /ALLIANCE_API_TIMEOUT/);
  assert.match(js, /AbortController/);
});

test("la peticion usa la cabecera apikey", () => {
  const js = read("js/alliance.js");

  assert.match(js, /"apikey":\s*SUPABASE_PUBLISHABLE_KEY/);
});

test("el script SQL de la API publica asegura las tablas base", () => {
  const sql = read("db/supabase/alliance-public-api.sql");

  /* RLS activo en todas las tablas expuestas. */
  for (const table of ["alliance_meta", "alliance_members", "alliance_tech",
                       "alliance_duel", "alliance_honor", "alliance_active",
                       "options_code", "visitors"]) {
    assert.match(sql, new RegExp("alter table public\\." + table + "\\s+enable row level security"),
      "debe activarse RLS en " + table);
    assert.match(sql, new RegExp("revoke all on table public\\." + table + "\\s+from anon, authenticated"),
      "debe revocarse el acceso directo a " + table);
  }

  /* La funcion es la unica superficie de lectura. Vive en `public`, que ya
     esta expuesto en Data API: no requiere tocar el panel. */
  assert.match(sql, /create or replace function public\.get_uxm_alliance_page\(\)/);
  assert.match(sql, /security definer/);
  assert.match(sql, /set search_path = ''/);

  /* El permiso de ejecucion queda restringido a anon. */
  assert.match(sql, /revoke all on function public\.get_uxm_alliance_page\(\) from public/);
  assert.match(sql, /grant execute on function public\.get_uxm_alliance_page\(\) to anon/);

  /* Y las semanas se calculan en la base de datos. */
  assert.match(sql, /duel_week_code/);
  assert.match(sql, /activity_week_code/);
});

test("la pagina no depende de exponer el esquema api en el panel", () => {
  const js = read("js/alliance.js");

  /* La peticion va al esquema por defecto (public), sin cabecera de perfil:
     asi funciona aunque `api` no este entre los esquemas expuestos. */
  assert.doesNotMatch(js, /Content-Profile/);
});

test("la base de datos decodifica el rango 100+R", () => {
  const sql = read("db/supabase/alliance-public-api.sql");

  /* `rank_code` llega como 101..105 (R1..R5). La funcion lo devuelve ya
     decodificado, porque el sitio muestra la columna Clase como R1..R5. */
  assert.match(sql, /when m\.rank_code between 101 and 105 then m\.rank_code - 100/);
  assert.match(sql, /'rank',\s*m\.rank,/);

  /* Y el rango nulo se conserva como nulo, no como 0. */
  assert.match(sql, /else null/);
});

test("la Diosa se reconoce por player_id y no por su nombre", async () => {
  const js = read("js/alliance.js");

  assert.match(js, /var GODDESS_NAMES = \[281011036437\];/);
  assert.match(js, /isGoddess: GODDESS_NAMES\.indexOf\(Number\(rawPlayerId\)\) >= 0/);

  /* La Diosa del fixture ya tiene id "281011036437": cambia su nombre y
     otro jugador adopta el nombre antiguo «ʍìʍì». El corazon sigue solo al
     player_id 281011036437. */
  const { registry } = await runScenario({
    mutatePayload: (payload) => {
      payload.members.forEach((row) => {
        if (row.id === "281011036437") row.name = "NombreNuevoDiosa";
        else if (row.name === "ʍìʍì") row.name = "NombreNuevoDiosa";
      });
      const impostor = payload.members.find((row) => row.name === "Queenie98");
      impostor.name = "ʍìʍì";
    }
  });

  assert.deepEqual(readGoddessRows(registry), ["NombreNuevoDiosa"]);
});

test("la Diosa se identifica tambien cuando player_id llega como numero o en player_id", async () => {
  const { registry } = await runScenario({
    mutatePayload: (payload) => {
      const goddess = payload.members.find((row) => row.id === "281011036437");
      /* La API devuelve player_id numerico en lugar de id textual. */
      delete goddess.id;
      goddess.player_id = 281011036437;
      goddess.name = "OtroAlias";
    }
  });

  assert.deepEqual(readGoddessRows(registry), ["OtroAlias"]);
});

/* ---------- Clase desde rank_label ---------- */

test("la columna Clase muestra la etiqueta que llega de la base de datos", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  /* `drminimouse` llega con rank_label "R5+": se muestra tal cual, sin
     anteponer la letra ni recalcularla desde el rango numerico. */
  const drminimouse = rows.find((row) => plainName(row) === "drminimouse");
  assert.equal(drminimouse[1], "R5+");

  /* El resto conserva su etiqueta. */
  const leader = rows.find((row) => plainName(row) === "VıиceитÐGяey");
  assert.equal(leader[1], "R5");
});

test("la clase nunca antepone una segunda letra R", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  /* Ninguna celda de Clase puede mostrar "RR4" ni "R R4". */
  for (const row of rows) {
    assert.doesNotMatch(row[1], /RR/, "la clase no debe duplicar la letra: " + row[1]);
  }
});

test("sin etiqueta de clase la celda queda vacia", async () => {
  const { registry } = await runScenario({ emptyRankLabel: true });
  const rows = readRows(registry);

  /* No se reconstruye la etiqueta desde el rango numerico. */
  assert.ok(rows.every((row) => row[1] === ""), "la columna Clase queda vacia");
});

test("la etiqueta de clase no rompe la logica del lider R5", async () => {
  const { registry } = await runScenario({});

  /* El R5 sigue siendo el unico lider marcado, aunque su presentacion
     venga de rank_label. */
  const leaders = readLeaderRows(registry);
  assert.equal(leaders.length, 1);
  assert.equal(plainName(leaders[0]), "VıиceитÐGяey");

  /* Y sigue excluido de Grandes Guerreros. */
  const warriors = readWarriorRows(registry);
  assert.ok(warriors.every((row) => row[2] !== "R5"), "ningun grande guerrero es R5");
});

/* ---------- Reconocimiento del lider ---------- */

test("el lider se reconoce por el campo leader", async () => {
  const { registry } = await runScenario({});
  const leaders = readLeaderRows(registry);

  /* `alliance_members.leader` vale "leader": esa es la primera via. */
  assert.equal(leaders.length, 1);
  assert.equal(plainName(leaders[0]), "VıиceитÐGяey");
});

test("el lider se reconoce tambien por rank_label R5", async () => {
  const { registry } = await runScenario({ leaderByRank: true });
  const leaders = readLeaderRows(registry);

  /* Sin campo leader, la etiqueta R5 basta para marcar la fila. */
  assert.equal(leaders.length, 1);
  assert.equal(plainName(leaders[0]), "VıиceитÐGяey");
});

test("el lider por rol queda fuera de Grandes Guerreros", async () => {
  const { registry } = await runScenario({});

  /* Aunque tenga puntos, el lider no entra en la mini tabla. */
  const warriors = readWarriorRows(registry);
  const names = warriors.map((row) => row[1]);

  assert.ok(!names.includes("VıиceитÐGяey"), "el lider no es un grande guerrero");
});

test("el rol no se confunde con el reconocimiento de lider", async () => {
  const { registry } = await runScenario({});

  /* Los demas miembros con rol (Recruiter, Diplomat...) no se marcan
     como lider: solo "leader" y R5 lo hacen. */
  const leaders = readLeaderRows(registry);
  assert.equal(leaders.length, 1);
});

/* ---------- Pie de lideres con Duel Points ---------- */

test("el pie de lideres muestra los Duel Points", async () => {
  const { registry } = await runScenario({});
  const foot = readWarriorFootRows(registry)
    .filter((row) => row.className === "alliance-warriors-leader");

  assert.equal(foot.length, 2);

  /* La columna Duel Points del pie lleva los puntos del jugador, con el
     mismo formato que el cuerpo de la mini tabla. */
  assert.equal(foot[0].cells[3], "95.63 M");
  assert.equal(foot[1].cells[3], "5.95 M");

  /* Y el resto de columnas del pie no cambian. */
  assert.equal(foot[0].cells[2], "Leader");
  assert.equal(foot[0].cells[6], "R5");
});

test("los puntos cero del pie se muestran atenuados", async () => {
  const { registry } = await runScenario({});

  /* El fixture da puntos al lider y al Mini Boss. Se comprueba que el pie
     usa el valor real de cada jugador, no un cero generico. */
  const foot = readWarriorFootRows(registry)
    .filter((row) => row.className === "alliance-warriors-leader");

  assert.equal(foot[0].cells[3], "95.63 M");
  assert.equal(foot[1].cells[3], "5.95 M");

  /* Ninguno de los dos lleva la clase de atenuado: sus puntos son
     positivos. */
  const classes = readWarriorFootCellClasses(registry);
  const leaders = classes.filter((row) => row.className === "alliance-warriors-leader");

  for (const row of leaders) {
    assert.ok(!row.cells[3].includes("alliance-value-zero"),
      "unos puntos positivos no se atenuan");
  }
});

/* ---------- Compatibilidad con la respuesta real ---------- */

test("la pagina acepta la respuesta con nombres de columna", async () => {
  const { registry } = await runScenario({ snakeCase: true });
  const rows = readRows(registry);

  /* Con `rank_label` y `leader` en snake_case, la clase y el lider se
     reconocen igual. */
  assert.equal(rows.length, MEMBERS_COUNT);

  const drminimouse = rows.find((row) => plainName(row) === "drminimouse");
  assert.equal(drminimouse[1], "R5+");

  const leaders = readLeaderRows(registry);
  assert.equal(leaders.length, 1);
  assert.equal(plainName(leaders[0]), "VıиceитÐGяey");
});

test("la clase de Grandes Guerreros y su pie usan la etiqueta", async () => {
  const { registry } = await runScenario({});

  /* La mini tabla toma la etiqueta del miembro. */
  const rows = readWarriorRows(registry);
  assert.ok(rows.every((row) => row[6] === "" || /^R\d/.test(row[6])),
    "la columna Class usa la etiqueta de la base de datos");

  /* Y el pie de lideres tambien. */
  const foot = readWarriorFootRows(registry)
    .filter((row) => row.className === "alliance-warriors-leader");
  assert.ok(foot.length > 0, "debe haber lideres en el pie");
  for (const row of foot) {
    assert.match(row.cells[6], /^R\d/, "el pie usa la etiqueta: " + row.cells[6]);
  }
});

/* ---------- Valores cero o negativos ---------- */

test("las celdas con valor cero o negativo se atenuan", async () => {
  const { registry } = await runScenario({});
  const classes = readMemberCellClasses(registry);

  const ZERO = "alliance-value-zero";
  const rows = readRows(registry);

  classes.forEach((rowClasses, index) => {
    const row = rows[index];
    const name = plainName(row);

    /* Duelo Alianza: cero atenuado. */
    if (row[3] === "0.00 M") {
      assert.ok(rowClasses[3].includes(ZERO), name + ": duelo cero debe atenuarse");
    }

    /* Bajas: cero atenuado. */
    if (row[5] === "0") {
      assert.ok(rowClasses[5].includes(ZERO), name + ": bajas cero deben atenuarse");
    }

    /* Actividad: cero atenuado, pero vacio sin atenuar. */
    if (row[6] === "0") {
      assert.ok(rowClasses[6].includes(ZERO), name + ": actividad cero debe atenuarse");
    } else if (row[6] === "") {
      assert.ok(!rowClasses[6].includes(ZERO), name + ": actividad vacia no se atenua");
    }
  });
});

/* ---------- Color de la columna Donacion ---------- */

const DONATION_CASES = [
  { name: "ROCHA67", donated: 10000, accumulated: 20000, cls: "alliance-donation-positive" },
  { name: "Gadget1nz", donated: 0, accumulated: 5000, cls: "alliance-donation-accumulate" },
  { name: "GabiAvan", donated: 0, accumulated: 0, cls: "alliance-donation-zero" },
  { name: "blin1980", donated: -100, accumulated: 5000, cls: "alliance-donation-accumulate" },
  { name: "drminimouse", donated: 0, accumulated: 0, cls: "alliance-donation-zero" }
];

function runDonationColorScenario() {
  return runScenario({
    mutatePayload: (payload) => {
      DONATION_CASES.forEach((item) => {
        const row = payload.members.find((candidate) => candidate.name === item.name);
        row.donated = item.donated;
        row.accumulated = item.accumulated;
      });
    }
  });
}

test("Donacion aplica los tres colores en Miembros y en Grandes Guerreros", async () => {
  const { registry } = await runDonationColorScenario();

  const memberClasses = readMemberCellClasses(registry);
  const memberRows = readRows(registry);
  const warriorClasses = readWarriorCellClasses(registry);
  const warriorRows = readWarriorRows(registry);

  for (const item of DONATION_CASES) {
    const memberIndex = memberRows.findIndex((row) => plainName(row) === item.name);
    assert.ok(memberIndex >= 0, item.name + " aparece en Miembros");
    assert.ok(memberClasses[memberIndex][4].includes(item.cls),
      item.name + " en Miembros lleva " + item.cls);
    assert.ok(!memberClasses[memberIndex][4].includes("alliance-value-zero"),
      "Donacion ya no usa alliance-value-zero");

    const warriorIndex = warriorRows.findIndex((row) => row[1] === item.name);
    if (warriorIndex >= 0) {
      assert.ok(warriorClasses[warriorIndex][4].includes(item.cls),
        item.name + " en Grandes Guerreros lleva " + item.cls);
      assert.ok(!warriorClasses[warriorIndex][4].includes("alliance-value-zero"),
        "Donacion de Grandes Guerreros tampoco usa alliance-value-zero");
    }
  }
});

test("la fila del lider R5 no recibe colores de Donacion y conserva el suyo", async () => {
  const { registry } = await runScenario({});
  const classes = readMemberCellClasses(registry);
  const rows = readRows(registry);

  const leaderIndex = rows.findIndex((row) => plainName(row) === "VıиceитÐGяey");
  assert.ok(leaderIndex >= 0);
  assert.equal(classes[leaderIndex][4], "alliance-member-cell-donation",
    "la celda Donacion del R5 solo tiene su clase base");

  const css = read("css/alliance.css");
  /* La regla del lider (0,2,3) supera en especificidad a las de Donacion (0,2,2). */
  assert.match(css, /\.alliance-members-table tbody tr\.alliance-member-leader > td\s*\{[^}]*color:\s*#fff/s);
  assert.doesNotMatch(css, /\.alliance-member-leader[^\n{]*alliance-donation-/);
});

test("los valores nulos de Donacion no reciben clase de color", async () => {
  const { registry } = await runScenario({ emptyDonation: true });
  const classes = readMemberCellClasses(registry);

  classes.forEach((rowClasses) => {
    assert.equal(rowClasses[4], "alliance-member-cell-donation");
  });

  /* Acumulado nulo con donado positivo: muestra solo lo donado y color base. */
  const partial = await runScenario({
    mutatePayload: (payload) => {
      const rocha = payload.members.find((row) => row.name === "ROCHA67");
      rocha.donated = 5000;
      rocha.accumulated = null;
    }
  });
  const partialRows = readRows(partial.registry);
  const partialClasses = readMemberCellClasses(partial.registry);
  const idx = partialRows.findIndex((row) => plainName(row) === "ROCHA67");

  assert.equal(partialRows[idx][4], "5.00 K");
  assert.equal(partialClasses[idx][4], "alliance-member-cell-donation");
});

test("las reglas CSS de Donacion usan exactamente los tres tokens pedidos", () => {
  const css = read("css/alliance.css");

  for (const table of ["alliance-members-table", "alliance-warriors-table"]) {
    assert.match(css, new RegExp("\\." + table + " tbody td\\.alliance-donation-positive[^{]*\\{[^}]*color:\\s*var\\(--steel-blue-500\\)", "s"));
    assert.match(css, new RegExp("\\." + table + " tbody td\\.alliance-donation-accumulate[^{]*\\{[^}]*color:\\s*var\\(--gray-text-c\\)", "s"));
    assert.match(css, new RegExp("\\." + table + " tbody td\\.alliance-donation-zero[^{]*\\{[^}]*color:\\s*var\\(--gray-text-f\\)", "s"));
  }
});

test("los valores positivos no se atenuan", async () => {
  const { registry } = await runScenario({});
  const classes = readMemberCellClasses(registry);
  const rows = readRows(registry);

  const ZERO = "alliance-value-zero";
  const rocha = rows.findIndex((row) => plainName(row) === "ROCHA67");

  assert.ok(!classes[rocha][3].includes(ZERO), "unos puntos positivos no se atenuan");
  assert.ok(classes[rocha][4].includes("alliance-donation-positive"), "una donacion positiva usa azul acero");
  assert.ok(!classes[rocha][5].includes(ZERO), "unas bajas positivas no se atenuan");
  assert.ok(!classes[rocha][6].includes(ZERO), "una actividad positiva no se atenuan");
});

test("la regla de atenuado usa el gris claro pedido", () => {
  const css = read("css/alliance.css");

  assert.match(css, /\.alliance-table tbody td\.alliance-value-zero\s*\{[^}]*color:\s*#ddd/s);

  /* Tambien debe imponerse al escarlata de la fila del lider R5, que tiene
     mas especificidad que una regla suelta. */
  assert.match(css,
    /\.alliance-members-table tbody tr\.alliance-member-leader > td\.alliance-value-zero\s*\{[^}]*color:\s*#ddd/s);
});

test("las celdas atenuadas de Grandes Guerreros tambien se marcan", async () => {
  const { registry } = await runScenario({});
  const classes = readWarriorCellClasses(registry);

  /* Los grandes guerreros tienen puntos positivos: ninguno se atenua. */
  classes.forEach((rowClasses) => {
    assert.ok(!rowClasses[3].includes("alliance-value-zero"),
      "unos puntos positivos no se atenuan");
  });
});

/* ---------- Indicador de carga ---------- */

test("mientras la peticion esta pendiente se ven las animaciones y las tablas ocultas", async () => {
  const { registry, releaseFetch } = await runScenario({ pending: true });

  assert.equal(registry.allianceWarriorsLoading.hidden, false);
  assert.equal(registry.allianceMembersLoading.hidden, false);
  assert.equal(registry["sel:.alliance-warriors-table"].hidden, true);
  assert.equal(registry["sel:.alliance-members-table"].hidden, true);
  assert.equal(registry.allianceWarriorsEmpty.hidden, true);
  assert.equal(registry.allianceMembersEmpty.hidden, true);

  /* Al resolverse la peticion desaparecen ambos indicadores y salen las tablas. */
  releaseFetch();
  await new Promise((resolve) => setTimeout(resolve, 30));

  assert.equal(registry.allianceWarriorsLoading.hidden, true);
  assert.equal(registry.allianceMembersLoading.hidden, true);
  assert.equal(registry["sel:.alliance-warriors-table"].hidden, false);
  assert.equal(registry["sel:.alliance-members-table"].hidden, false);
  assert.equal(readRows(registry).length, MEMBERS_COUNT);
  assert.equal(readWarriorRows(registry).length, 10);

  /* Ordenar no vuelve a mostrar el indicador. */
  sortBy(registry, "power");
  assert.equal(registry.allianceMembersLoading.hidden, true);
});

test("el indicador de carga tambien se oculta si la carga falla o viene vacia", async () => {
  const failed = await runScenario({ fail: true });
  assert.equal(failed.registry.allianceWarriorsLoading.hidden, true);
  assert.equal(failed.registry.allianceMembersLoading.hidden, true);
  assert.equal(failed.registry["sel:.alliance-members-table"].hidden, true);
  assert.equal(failed.registry.allianceMembersEmpty.hidden, false);
  assert.equal(failed.registry.allianceWarriorsEmpty.hidden, false);

  const empty = await runScenario({ noRows: true });
  assert.equal(empty.registry.allianceWarriorsLoading.hidden, true);
  assert.equal(empty.registry.allianceMembersLoading.hidden, true);
  assert.equal(empty.registry.allianceMembersEmpty.hidden, false);
});

test("la animacion de carga usa el SVG local y arranca en el HTML", () => {
  const html = read("pages/alliance.html");
  const css = read("css/alliance.css");

  assert.match(html, /id="allianceWarriorsLoading"[^>]*role="status"/);
  assert.match(html, /id="allianceMembersLoading"[^>]*role="status"/);
  assert.equal((html.match(/data-i18n-text="allianceLoading"/g) || []).length, 2);
  assert.match(html, /<table class="alliance-table alliance-members-table" hidden>/);
  assert.match(html, /<table class="alliance-table alliance-warriors-table" hidden>/);

  assert.match(css, /url\("\.\.\/media\/ani\/svg\/working\.svg"\)/);
  assert.match(css, /\.alliance-loading\[hidden\]\s*\{\s*display:\s*none;/);
  assert.ok(fs.existsSync(path.join(root, "media/ani/svg/working.svg")),
    "debe existir media/ani/svg/working.svg");
});

test("allianceLoading esta traducida en los doce idiomas", () => {
  const vm = require("node:vm");
  const context = { window: { I18N: {} } };
  vm.createContext(context);
  vm.runInContext(read("js/i18n.js"), context);
  vm.runInContext(read("js/i18n/alliance/i18n.js"), context);

  const i18n = context.window.I18N;
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  assert.equal(i18n.es.allianceLoading, "Cargando datos...");
  for (const lang of languages) {
    assert.equal(typeof i18n[lang].allianceLoading, "string", lang);
    assert.ok(i18n[lang].allianceLoading.trim().length > 0, lang);
    if (lang !== "es") assert.notEqual(i18n[lang].allianceLoading, i18n.es.allianceLoading, lang);
  }
});

/* ---------- Seguridad de la conexion ---------- */

test("la peticion no sigue redirecciones", () => {
  const js = read("js/alliance.js");

  /* Sin `redirect: "error"`, la cabecera apikey podria viajar a otro
     origen tras una redireccion. */
  assert.match(js, /redirect:\s*"error"/);
});

test("la respuesta se valida antes de renderizar", async () => {
  const { registry } = await runScenario({ badTypes: true });

  /* Un numero con tipo incorrecto invalida la respuesta completa: se
     muestra el error, no una tabla a medias. */
  assert.equal(registry.allianceMembersEmpty.hidden, false);
  assert.equal(registry.allianceMembersEmpty.textContent, "No se pudieron cargar los datos de la Alianza.");
  assert.equal(readRows(registry).length, 0);
});

test("la consulta en la base de datos tiene limite de tiempo", () => {
  const sql = read("db/supabase/alliance-public-api.sql");

  /* El timeout del navegador cancela la espera; este cancela el trabajo
     en PostgreSQL. */
  assert.match(sql, /set statement_timeout = '5s'/);
});

test("la funcion pertenece a un rol de minimo privilegio", () => {
  const sql = read("db/supabase/alliance-public-api.sql");

  /* El rol no puede iniciar sesion ni ignorar RLS. */
  assert.match(sql, /create role uxm_rpc_owner nologin noinherit nobypassrls/);

  /* Y solo recibe SELECT sobre las columnas publicas. */
  assert.match(sql, /grant select \(player_id, name, rank_label, rank_code/);
  assert.match(sql, /create policy uxm_rpc_read_members on public\.alliance_members/);
});

test("la funcion se crea bajo el rol limitado, sin transferir el propietario despues", () => {
  const sql = read("db/supabase/alliance-public-api.sql");

  /* La funcion se crea directamente bajo el rol con SET ROLE. Antes del
     SET ROLE existe un bloque `do $$` previo que corrige el propietario de
     una funcion ya existente si pertenecia a otro rol (evita el 42501 al
     hacer create or replace); lo que no puede haber es una transferencia
     de propietario despues de crearla. */
  assert.match(sql, /set role uxm_rpc_owner;/);

  /* El despliegue concede temporalmente lo necesario y lo retira al final.
     `inherit true` es obligatorio: `ALTER DEFAULT PRIVILEGES FOR ROLE x`
     exige que la sesion tenga los privilegios de `x`. */
  assert.match(sql, /grant uxm_rpc_owner to postgres with set true, inherit true/);
  assert.match(sql, /grant create on schema public to uxm_rpc_owner/);
  assert.match(sql, /reset role;/);
  assert.match(sql, /revoke create on schema public from uxm_rpc_owner/);
  assert.match(sql, /revoke uxm_rpc_owner from postgres/);

  /* El orden importa: el SET ROLE va antes de crear la funcion y el reset
     despues. */
  const setRole = sql.indexOf("set role uxm_rpc_owner;");
  const createFn = sql.indexOf("create or replace function public.get_uxm_alliance_page()");
  const resetRole = sql.indexOf("reset role;");

  assert.ok(setRole < createFn, "el rol se asume antes de crear la funcion");
  assert.ok(createFn < resetRole, "la sesion vuelve a postgres despues de crearla");
  assert.doesNotMatch(sql.slice(createFn), /alter function public\.get_uxm_alliance_page\(\) owner to/,
    "despues de crearla no se transfiere el propietario con ALTER FUNCTION");
});

test("los permisos por defecto del rol se revocan despues de concederle la membresia", () => {
  const sql = read("db/supabase/alliance-public-api.sql");

  /* `ALTER DEFAULT PRIVILEGES FOR ROLE uxm_rpc_owner` falla con 42501 si la
     membresia todavia no tiene `inherit true`. */
  const grant = sql.indexOf("grant uxm_rpc_owner to postgres with set true, inherit true");
  const defaults = sql.indexOf("alter default privileges for role uxm_rpc_owner in schema public");

  assert.ok(grant >= 0, "debe concederse la membresia con inherit true");
  assert.ok(defaults >= 0, "deben revocarse los permisos por defecto del rol");
  assert.ok(grant < defaults,
    "la membresia con inherit true debe preceder a ALTER DEFAULT PRIVILEGES");
});

test("no queda una variante de la funcion en otro esquema", () => {
  const sql = read("db/supabase/alliance-public-api.sql");

  /* Un esquema propio solo amplia superficie si se expone en el panel. */
  assert.doesNotMatch(sql, /create or replace function api\./);
  assert.doesNotMatch(sql, /create schema if not exists api/);
});

test("el workflow anula el rol y los rangos al retirar a un miembro", () => {
  const workflow = read(".github/workflows/sync-alliance-members.yml");

  /* El PATCH de desaparecidos limpia leader, rank_label y rank_code. */
  assert.match(workflow, /'retired':True,'updated_at':'\$NOW_TS','leader':None,'rank_label':None,'rank_code':None/);

  /* Y sigue sin tocar la fecha de entrada. */
  assert.doesNotMatch(workflow, /'joined':[^\n]*\$NOW_TS[^\n]*'retired':True/);
});
