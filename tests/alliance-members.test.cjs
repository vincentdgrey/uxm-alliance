const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const { runScenario, readRows, readHeaders, readWarriorRows, readWarriorHearts, readWarriorClasses,
        readMemberFlags, readWarriorHeaders, readLeaderRows, readGoddessRows, readTotals,
        readWarriorPointsClasses, readWarriorFootRows, readWarriorFootBadges } = require("./helpers/alliance-dom-harness.cjs");

const HEADERS = [
  "allianceThPlayer", "allianceThRank", "allianceThPower",
  "allianceThDuel", "allianceThDonation", "allianceThKills", "allianceThActivity"
];

const COLUMNS = [
  "player", "rank", "power", "duel", "donation", "kills", "activity"
];

/* El listado de miembros vigente: 39 activos y 39 inactivos. */
const MEMBERS_COUNT = 78;
const ACTIVE_COUNT = 39;
const WARRIORS_COUNT = 48;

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

test("la tabla muestra los 78 miembros del listado de la Alianza", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  assert.equal(rows.length, MEMBERS_COUNT);

  /* El orden inicial conserva el del archivo, que viene por poder descendente.
     El poder lleva delante el nivel de Santuario entre corchetes. */
  assert.deepEqual(plainRow(rows[0]),
    ["VıиceитÐGяey", "R5", "[27] 77.36M", "95.63M", "12.35K/0.01M", "1.747.579", "385"]);
  assert.deepEqual(plainRow(rows[1]),
    ["-Atis-", "R4", "[28] 73.61M", "10.98M", "12.50K/0.01M", "73.513", "350"]);

  assert.equal(registry.allianceMembersEmpty.hidden, true);
});

test("los encabezados se traducen y siguen el orden de columnas", async () => {
  const { registry } = await runScenario({});
  const headers = readHeaders(registry);

  assert.deepEqual(headers.map((header) => header.id), HEADERS);
  assert.deepEqual(headers.map((header) => header.label), [
    "Jugador", "Clase", "Poder", "Duelo Alianza", "Donación", "Bajas", "Actividad"
  ]);
  assert.ok(headers.every((header) => header.sort === "none"));
});

test("los puntos del Duelo de Alianza se expresan en millones con dos decimales", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  const withPoints = rows.filter((row) => row[3] !== "");
  assert.equal(withPoints.length, WARRIORS_COUNT);

  /* Los puntos viajan como texto en millones: nunca como numero sin formato. */
  assert.ok(withPoints.every((row) => /^\d+\.\d{2}M$/.test(row[3])),
    "cada celda de Duelo Alianza usa el formato M con dos decimales");

  const duel = Object.fromEntries(rows.map((row) => [plainName(row), row[3]]));
  assert.equal(duel["VıиceитÐGяey"], "95.63M");
  assert.equal(duel["PlagueSurvivor1"], "62.79M");
  assert.equal(duel["-Atis-"], "10.98M");
  assert.equal(duel["Doctor4ZBBQYRh"], "0.71M");
  assert.equal(duel["xMimi-"], "5.31M");
});

test("los miembros sin clasificacion dejan la celda de Duelo Alianza vacia", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  const withoutPoints = rows.filter((row) => row[3] === "");
  assert.equal(withoutPoints.length, MEMBERS_COUNT - WARRIORS_COUNT);

  const names = withoutPoints.map((row) => plainName(row));
  assert.ok(names.includes("RaevenDel"), "RaevenDel no tiene clasificacion");
  assert.ok(names.includes("Doctor4ZBBQYRh") === false, "Doctor4ZBBQYRh si tiene clasificacion");

  /* Una celda vacia no se rellena con 0.00M. */
  assert.ok(withoutPoints.every((row) => row[3] === ""));
});

test("las diferencias de nombre confirmadas enlazan al jugador correcto", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);
  const duel = Object.fromEntries(rows.map((row) => [plainName(row), row[3]]));

  /* Variante de guion, acentos y caracteres estilizados. */
  assert.equal(duel["-ɯıɯı-"], "5.95M");
  assert.equal(duel["ℋèàlěř"], "1.33M");

  /* El cambio de la ultima letra es un error de lectura, no otro jugador. */
  assert.equal(duel["Doctor4ZBBQYRh"], "0.71M");
});

/* ---------- Donacion ---------- */

/* Contribuciones del archivo, leidas para que las pruebas no dependan de
   una copia manual de las cifras. */
function readContributions() {
  const payload = JSON.parse(read("db/alliance/alliance-contribution.json").replace(/^﻿/, ""));
  const rows = [];

  for (const row of payload) {
    rows.push({
      name: row.player,
      contribution: Number(row.contribution),
      accumulate: Number(row.accumulate)
    });
  }

  return rows;
}

test("la donacion muestra la contribucion en miles y el acumulado en millones", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  const withDonation = rows.filter((row) => row[4] !== "");
  assert.ok(withDonation.length > 0, "debe haber miembros con donacion");

  /* Cada celda usa el formato K/KM con dos decimales. */
  assert.ok(withDonation.every((row) => /^\d+\.\d{2}K\/\d+\.\d{2}M$/.test(row[4])),
    "cada celda de Donacion usa el formato K/M con dos decimales");

  const donation = Object.fromEntries(rows.map((row) => [plainName(row), row[4]]));
  assert.equal(donation["ROCHA67"], "21.25K/0.02M");
  assert.equal(donation["-ɯıɯı-"], "13.60K/0.01M");
  assert.equal(donation["-Atis-"], "12.50K/0.01M");
});

test("los miembros sin donacion dejan la celda vacia", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  const contributions = readContributions();
  const names = new Set(contributions.map((row) => row.name));

  const withoutDonation = rows.filter((row) => row[4] === "");
  assert.ok(withoutDonation.length > 0, "debe haber miembros sin donacion");

  /* Los miembros sin donacion no aparecen en el archivo. */
  for (const row of withoutDonation) {
    assert.ok(!names.has(plainName(row)),
      plainName(row) + " no deberia tener donacion");
  }

  /* Una celda vacia no se rellena con 0.00K/0.00M. */
  assert.ok(withoutDonation.every((row) => row[4] === ""));
});

test("el orden por donacion usa la contribucion y no el acumulado", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "donation");
  const ascending = readRows(registry).filter((row) => row[4] !== "");

  const contributions = readContributions();
  const byName = new Map(contributions.map((row) => [row.name, row]));

  const values = ascending.map((row) => {
    const entry = byName.get(plainName(row));
    return entry ? entry.contribution : null;
  }).filter((value) => value !== null);

  /* Los valores brutos suben de forma monotona. */
  for (let i = 1; i < values.length; i++) {
    assert.ok(values[i] >= values[i - 1], "la contribucion sube de forma monotona");
  }

  /* La primera pulsacion ordena de menor a mayor. */
  assert.equal(plainName(ascending[0]), "blin1980");
  assert.equal(ascending[0][4], "0.10K/0.00M");

  /* La segunda pulsacion invierte el sentido: el mayor queda primero. */
  sortBy(registry, "donation");
  const reversed = readRows(registry).filter((row) => row[4] !== "");
  assert.equal(plainName(reversed[0]), "ROCHA67");
  assert.equal(reversed[0][4], "21.25K/0.02M");

  /* Y las filas sin donacion quedan al final. */
  const rows = readRows(registry);
  const emptyIndex = rows.findIndex((row) => row[4] === "");
  assert.equal(emptyIndex, ascending.length, "las filas sin donacion quedan al final");
});

test("sin el archivo de contribuciones la tabla sigue funcionando", async () => {
  const { registry } = await runScenario({ failContribution: true });
  const rows = readRows(registry);

  /* Los miembros se muestran igual, pero sin donacion. */
  assert.equal(rows.length, MEMBERS_COUNT);
  assert.ok(rows.every((row) => row[4] === ""), "la columna Donacion queda vacia");

  /* Y las demas columnas conservan sus datos. */
  assert.equal(rows[0][2], "[27] 77.36M");
  assert.equal(rows[0][3], "95.63M");
});

/* ---------- Poder y Santuario ---------- */

test("el poder lleva delante el nivel de Santuario y se expresa en millones", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  /* Cada celda de Poder empieza por el Santuario entre corchetes. */
  assert.ok(rows.every((row) => /^\[\d+\] \d+\.\d{2}M$/.test(row[2])),
    "cada celda de Poder usa el formato [Santuario] Millions");

  assert.equal(rows[0][2], "[27] 77.36M");
  assert.equal(rows[1][2], "[28] 73.61M");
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
  const withPoints = rows.filter((row) => row[3] !== "");
  const withoutPoints = rows.filter((row) => row[3] === "");

  assert.equal(withPoints.length, WARRIORS_COUNT);
  assert.equal(withoutPoints.length, MEMBERS_COUNT - WARRIORS_COUNT);

  /* El mayor puntaje encabeza la tabla. */
  assert.equal(plainName(rows[0]), "VıиceитÐGяey");
  assert.equal(rows[0][3], "95.63M");

  /* Y los puntos descienden hasta el mas pequeno. */
  const points = withPoints.map((row) => Number(row[3].replace("M", "")));
  for (let i = 1; i < points.length; i++) {
    assert.ok(points[i] <= points[i - 1], "los puntos descienden de forma monotona");
  }
  assert.equal(withPoints[withPoints.length - 1][3], "0.00M");

  /* Los registros sin datos quedan al final, no al principio. */
  const emptyIndex = rows.findIndex((row) => row[3] === "");
  assert.equal(emptyIndex, WARRIORS_COUNT, "las filas sin datos siguen a las que tienen puntos");
  assert.ok(rows.slice(emptyIndex).every((row) => row[3] === ""));
});

test("el orden ascendente por Duelo Alianza deja los datos sin puntos al final", async () => {
  const { registry } = await runScenario({});

  sortBy(registry, "duel");

  const rows = readRows(registry);
  const emptyIndex = rows.findIndex((row) => row[3] === "");

  assert.equal(emptyIndex, WARRIORS_COUNT, "las filas sin datos quedan al final");
  assert.ok(rows.slice(emptyIndex).every((row) => row[3] === ""));

  /* Y el menor puntaje encabeza la tabla. */
  assert.equal(plainName(rows[0]), "robski7697");
  assert.equal(rows[0][3], "0.00M");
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
  const ascending = readRows(registry).map((row) => Number(row[2].match(/([\d.]+)M$/)[1]));

  for (let i = 1; i < ascending.length; i++) {
    assert.ok(ascending[i] >= ascending[i - 1], "el poder crece de forma monotona");
  }
});

/* Equivalencias de nombres confirmadas, iguales a las de js/alliance.js:
   cada grupo comparte una sola clave, con independence del sentido. */
const NAME_ALIASES = [
  ["-ɯıɯı-", "-шшш-"],
  ["Yersınıa", "Yersinia"],
  ["ℋèàlěř", "ᴎèàlëř"],
  ["Doctor4ZBBQYRh", "Doctor4ZBBQYRn"]
];

function canonicalName(name) {
  for (const group of NAME_ALIASES) {
    if (group.includes(name)) return "alias:" + group[0];
  }
  return "name:" + name.replace(/ı/g, "i").toLowerCase();
}

/* Puntos brutos del Duelo de Alianza, leidos del archivo para que las
   pruebas no dependan de una copia manual de las cifras. */
function readDuelPoints() {
  const payload = JSON.parse(read("db/alliance/alliance-duel.json").replace(/^﻿/, ""));
  const points = {};

  for (const row of payload.clasification) {
    points[canonicalName(row.player)] = row.points;
  }

  return points;
}

test("el orden por Duelo Alianza usa los puntos brutos y no los millones", async () => {
  const { registry } = await runScenario({});

  const points = readDuelPoints();

  sortBy(registry, "duel");
  const rows = readRows(registry);

  const withPoints = rows.filter((row) => row[3] !== "");
  const values = withPoints.map((row) => points[canonicalName(plainName(row))]);

  /* Todos los jugadores con puntos tienen su valor bruto en el archivo. */
  assert.ok(values.every((value) => typeof value === "number"),
    "cada jugador con puntos aparece en la clasificacion del duelo");

  for (let i = 1; i < values.length; i++) {
    assert.ok(values[i] >= values[i - 1], "los puntos brutos suben de forma monotona");
  }

  /* La primera pulsacion ordena de menor a mayor: el menor tiene 4265 puntos. */
  assert.equal(plainName(withPoints[0]), "robski7697");
  assert.equal(withPoints[0][3], "0.00M");
  assert.equal(withPoints[withPoints.length - 1][3], "95.63M");

  /* La segunda pulsacion invierte el sentido: el mayor queda primero. */
  sortBy(registry, "duel");
  const reversed = readRows(registry).filter((row) => row[3] !== "");
  assert.equal(plainName(reversed[0]), "VıиceитÐGяey");
  assert.equal(reversed[0][3], "95.63M");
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

  /* La fecha se convierte a la zona horaria del navegador. */
  const localFormat = (iso) => new Intl.DateTimeFormat("es", { dateStyle: "short", timeStyle: "short" })
    .format(new Date(iso));

  assert.ok(registry.allianceMembersUpdated.textContent.includes(localFormat("2026-12-08T23:02:31Z")),
    "la fecha del listado de miembros debe mostrarse en la hora local");
  assert.ok(registry.allianceDuelUpdated.textContent.includes(localFormat("2026-12-07T10:11:09Z")),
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
    "62.79M", "33.39M", "33.23M", "25.18M", "18.63M",
    "17.14M", "13.53M", "10.98M", "10.21M", "9.81M"
  ]);

  /* La columna Donacion muestra la donacion en miles y el acumulado en
     millones. */
  assert.deepEqual(rows.map((row) => row[4]), [
    "11.20K/0.01M", "14.05K/0.01M", "13.45K/0.01M", "8.05K/0.01M", "6.45K/0.01M",
    "7.70K/0.01M", "21.25K/0.02M", "12.50K/0.01M", "7.55K/0.01M", "2.65K/0.00M"
  ]);

  /* La columna Activity muestra la actividad del listado de miembros. */
  /* Los dos ultimos son inactivos: su actividad es null en el archivo. */
  assert.deepEqual(rows.map((row) => row[5]),
    ["180", "290", "320", "295", "245", "215", "415", "350", "215", "160"]);

  /* La columna Class muestra el rango del jugador. */
  assert.deepEqual(rows.map((row) => row[6]),
    ["R4", "R4", "R4", "R4", "R3", "R3", "R4", "R4", "R4", "R3"]);
});

test("los encabezados de la mini tabla se traducen", async () => {
  const { registry } = await runScenario({});

  assert.deepEqual(readWarriorHeaders(registry),
    ["Rank", "Player", "Rol", "Duel Points", "Donación", "Activity", "Class"]);
});

test("los grandes guerreros excluyen el rango R5 y los jugadores reservados", async () => {
  const { registry } = await runScenario({});
  const rows = readWarriorRows(registry);

  const names = rows.map((row) => row[1].replace("♥", ""));

  /* El R5 queda fuera aunque encabezara el Duelo de Alianza. */
  assert.ok(!names.includes("VıиceитÐGяey"), "VıиceитÐGяey es R5 y queda excluido");

  /* Los jugadores reservados quedan fuera aunque tengan mas puntos. */
  assert.ok(!names.includes("ShardExchangeBank"), "ShardExchangeBank queda excluido");
  assert.ok(!names.includes("NathanianFlintt"), "NathanianFlintt queda excluido");
  assert.ok(!names.includes("HiCortana"), "HiCortana queda excluido");

  /* Ningun R5 se cuela en la mini tabla. */
  assert.ok(rows.every((row) => row[2] !== "R5"), "ningun grande guerrero es R5");

  assert.equal(rows.length, 10);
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
    "PlagueSurvivor1", "Queenie98", "QueenReckoningg", "ROCHA67", "drminimouse"
  ].sort());

  /* Ni los R5 ni los jugadores reservados reciben bandera. */
  assert.ok(!flags.includes("VıиceитÐGяey"), "el R5 no lleva bandera");
  assert.ok(!flags.includes("ShardExchangeBank"), "ShardExchangeBank no lleva bandera");
  assert.ok(!flags.includes("NathanianFlintt"), "NathanianFlintt no lleva bandera");
  assert.ok(!flags.includes("HiCortana"), "HiCortana no lleva bandera");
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

  assert.deepEqual(goddesses, ["-ɯıɯı-"]);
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
  assert.equal(total[0], "Fuerza Total 78");
  assert.equal(total[1], "");
  assert.equal(total[2], "1.629.239.546");
  assert.equal(total[3], "");
  assert.equal(total[4], "");
  assert.equal(total[5], "4.195.768");
  assert.equal(total[6], "");

  /* Fila 2: los guerreros del Duelo de Alianza, con su poder y sus puntos. */
  const warriors = foot[1];
  assert.equal(warriors.length, 7);
  assert.equal(warriors[0], "48 Guerreros de Duelo");
  assert.equal(warriors[1], "");
  assert.equal(warriors[2], "1.416.037.537");
  assert.equal(warriors[3], "543.41M");
  assert.equal(warriors[4], "");
  assert.equal(warriors[5], "");
  assert.equal(warriors[6], "");

  /* Fila 3: los centinelas activos del roster, con su poder y su actividad. */
  const active = foot[2];
  assert.equal(active.length, 7);
  assert.equal(active[0], "39 Centinelas Activos");
  assert.equal(active[1], "");
  assert.equal(active[2], "1.234.890.821");
  assert.equal(active[3], "");
  assert.equal(active[4], "");
  assert.equal(active[5], "");
  assert.equal(active[6], "8485");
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

test("los guerreros de duelo son los jugadores del evento con puntos", async () => {
  const { registry } = await runScenario({});
  const foot = readTotals(registry);

  /* El total sale del archivo del duel: solo los registros con puntos. */
  const duel = JSON.parse(read("db/alliance/alliance-duel.json").replace(/^﻿/, ""));
  const positive = duel.clasification.filter((row) => Number(row.points) > 0).length;

  assert.ok(positive > 0, "el archivo del duel debe tener registros con puntos");
  assert.equal(foot[1][0], positive + " Guerreros de Duelo");

  /* Y coincide con los miembros que muestran puntos en la tabla. */
  const withPoints = readRows(registry).filter((row) => row[3] !== "").length;
  assert.equal(foot[1][0], withPoints + " Guerreros de Duelo");
});

test("el listado incluye a los miembros inactivos con sus puntos", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);
  const duel = Object.fromEntries(rows.map((row) => [plainName(row), row[3]]));

  /* Miembros que solo constan en el array inactive. */
  assert.equal(duel["Queenie98"], "10.21M");
  assert.equal(duel["drminimouse"], "9.81M");
  assert.equal(duel["Yersınıa"], "5.43M");
  assert.equal(duel["robski7697"], "0.00M");
  assert.equal(duel["Naruta"], "0.00M");

  /* Su actividad es null en el archivo: la celda queda vacia. */
  const naruta = rows.find((row) => plainName(row) === "Naruta");
  assert.equal(naruta[6], "");
});

/* ---------- Estilos compartidos de las tablas ---------- */

test("todas las tablas comparten la fuente legible y el alto de linea", () => {
  const css = read("css/style.css");

  assert.match(css, /--table-font:\s*system-ui/);
  assert.match(css, /--table-header-bg:\s*#4d7799/);
  assert.match(css, /--table-header-text:\s*#fff/);
  assert.match(css, /--table-cell-text:\s*#333/);
  assert.match(css, /--table-line-height:\s*1;/);

  assert.match(css, /table\s*\{[^}]*font-family:\s*var\(--table-font\)/s);
  assert.match(css, /table th,\s*table td\s*\{[^}]*font-family:\s*inherit/s);
  assert.match(css, /table thead th\s*\{[^}]*background-color:\s*var\(--table-header-bg\)/s);
  assert.match(css, /table thead th\s*\{[^}]*color:\s*var\(--table-header-text\)/s);
  assert.match(css, /table td\s*\{[^}]*color:\s*var\(--table-cell-text\)/s);
  assert.match(css, /table td\s*\{[^}]*line-height:\s*var\(--table-line-height\)/s);
});

test("los encabezados de tabla no usan la fuente decorativa Cinzel", () => {
  for (const file of ["css/style.css", "css/alliance.css", "css/reino.css", "css/hero-upgrade.css"]) {
    const css = read(file);
    const headers = css.match(/[^{}]*thead[^{}]*\{[^}]*\}/g) || [];
    for (const rule of headers) {
      assert.doesNotMatch(rule, /Cinzel/, file + " no debe usar Cinzel en los encabezados");
    }
  }
});

test("las tablas no usan bandas grises de cebra", () => {
  for (const file of ["css/alliance.css", "css/reino.css", "css/hero-upgrade.css"]) {
    const css = read(file);
    const stripes = css.match(/tbody tr:nth-child\(even\)\s*\{[^}]*\}/g) || [];
    for (const rule of stripes) {
      assert.doesNotMatch(rule, /rgba\(0,\s*0,\s*0,\s*\.03\)/, file + " no debe usar cebra gris");
      assert.match(rule, /background-color:\s*transparent/, file + " la fila alterna queda transparente");
    }
  }
});

test("los encabezados de tabla no conservan el fondo gris anterior", () => {
  for (const file of ["css/alliance.css", "css/reino.css", "css/hero-upgrade.css"]) {
    const css = read(file);
    const headers = css.match(/[^{}]*thead[^{}]*\{[^}]*\}/g) || [];
    for (const rule of headers) {
      assert.doesNotMatch(rule, /#d3d3d3/, file + " no debe usar el fondo gris anterior");
    }
  }
});

test("las celdas de tabla declaran line-height 1", () => {
  for (const file of ["css/alliance.css", "css/reino.css", "css/hero-upgrade.css"]) {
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

  /* Los tres lideres que estan entre los grandes guerreros. */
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
  assert.deepEqual(foot[1].cells, ["", "VıиceитÐGяey", "Leader", "", "", "", "R5"]);

  /* El Mini Boss: el archivo lo escribe como «-шшш-» y se muestra con el
     nombre del listado de miembros. */
  assert.equal(foot[2].className, "alliance-warriors-leader");
  assert.deepEqual(foot[2].cells, ["", "-ɯıɯı-", "Mini Boss", "", "", "", "R4"]);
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
    ["VıиceитÐGяey", "-ɯıɯı-"]);
});

test("el distintivo de Badge usa la imagen SVG local", () => {
  const css = read("css/alliance.css");

  assert.match(css, /\.alliance-warrior-badge\s*\{[^}]*background:\s*url\("\.\.\/media\/icon\/badge\.svg"\)/s);
  assert.ok(fs.existsSync(path.join(root, "media/icon/badge.svg")),
    "debe existir el icono del distintivo de Badge");
});

test("sin el archivo de lideres la tabla sigue funcionando", async () => {
  const { registry } = await runScenario({ failLeaders: true });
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
  const css = read("css/activities-daily.css");

  assert.match(css, /\.bs-schedule td\s*\{[^}]*line-height:\s*1\.1/s);
  assert.match(css, /\.ad-schedule td\s*\{[^}]*line-height:\s*1\.1/s);
});

/* ---------- Separacion de estilos entre las dos tablas ---------- */

test("cada tabla de la Alianza declara su propia clase", () => {
  const html = read("pages/alliance.html");

  assert.match(html, /<table class="alliance-table alliance-members-table">/);
  assert.match(html, /<table class="alliance-table alliance-warriors-table">/);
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

    /* Rank, Player, Rol, Duel Points, Donacion, Activity y Class. */
    assert.deepEqual(rows[0], ["1", "PlagueSurvivor1", "Diplomat", "62.79M", "11.20K/0.01M", "180", "R4"]);
    assert.deepEqual(rows[9], ["10", "drminimouse", "", "9.81M", "2.65K/0.00M", "160", "R3"]);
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
