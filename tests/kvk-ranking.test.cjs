const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const kvkDir = path.join(root, "db/kvk");

/* Reproduce la logica de js/kingdom.js para verificar los resultados. */
function parseEventFile(file) {
  const match = /^kvk-(\d+)-(\d{6})\.json$/.exec(file || "");
  if (!match) return null;
  return { file, opponent: match[1], dateShort: match[2], label: match[2] + " #" + match[1] };
}

function normalizeRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row, index) => ({
    rank: Number(row["Clasificación"]) || index + 1,
    player: String(row["Player"] || ""),
    points: Number(row["Puntos"]) || 0,
    alliance: String(row["Alianza"] || ""),
    kingdom: String(row["Reino"] || "")
  }));
}

function groupRows(rows) {
  const groups = [];
  const index = {};

  rows.forEach((row) => {
    const key = row.kingdom + "|" + row.alliance;
    if (!index[key]) {
      index[key] = { kingdom: row.kingdom, alliance: row.alliance, points: 0, players: 0 };
      groups.push(index[key]);
    }
    index[key].points += row.points;
    index[key].players += 1;
  });

  groups.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (a.kingdom !== b.kingdom) return a.kingdom < b.kingdom ? -1 : 1;
    return a.alliance < b.alliance ? -1 : (a.alliance > b.alliance ? 1 : 0);
  });

  return groups.map((item, i) => ({
    rank: i + 1, player: String(item.players), points: item.points,
    alliance: item.alliance, kingdom: item.kingdom, players: item.players
  }));
}

test("el indice de db/kvk enumera solo archivos existentes con el nombre esperado", () => {
  const index = JSON.parse(read("db/kvk/index.json"));
  assert.ok(Array.isArray(index.files));
  assert.ok(index.files.length > 0, "el indice debe enumerar al menos un evento");

  for (const file of index.files) {
    assert.match(file, /^kvk-\d+-\d{6}\.json$/, file + " no sigue el formato kvk-<reino>-<yymmdd>.json");
    assert.ok(fs.existsSync(path.join(kvkDir, file)), file + " no existe en db/kvk");
  }
});

test("cada evento declara oponente, fecha y clasificacion", () => {
  const index = JSON.parse(read("db/kvk/index.json"));

  for (const file of index.files) {
    const payload = JSON.parse(fs.readFileSync(path.join(kvkDir, file), "utf8"));
    assert.ok(Array.isArray(payload), file + " debe contener una lista de eventos");

    for (const event of payload) {
      assert.equal(typeof event.opponents, "string", file + " declara opponents");
      assert.equal(typeof event.event_date, "string", file + " declara event_date");
      assert.ok(Array.isArray(event.ranking), file + " declara ranking");
      assert.ok(event.ranking.length > 0, file + " debe tener registros");

      for (const row of event.ranking) {
        assert.equal(typeof row["Clasificación"], "number", file + " declara Clasificación");
        assert.equal(typeof row["Puntos"], "number", file + " declara Puntos");
        assert.equal(typeof row["Alianza"], "string", file + " declara Alianza");
        assert.equal(typeof row["Reino"], "string", file + " declara Reino");
      }
    }
  }
});

test("el nombre del jugador se declara en Player y ya no en Doctor", () => {
  const index = JSON.parse(read("db/kvk/index.json"));

  for (const file of index.files) {
    const payload = JSON.parse(fs.readFileSync(path.join(kvkDir, file), "utf8"));

    for (const event of payload) {
      for (const row of event.ranking) {
        assert.equal(typeof row["Player"], "string", file + " declara Player");
        assert.ok(!("Doctor" in row), file + " no debe declarar Doctor");
      }
    }
  }
});

test("el nombre del jugador llega limpio, sin alianza ni reino", () => {
  const index = JSON.parse(read("db/kvk/index.json"));

  for (const file of index.files) {
    const payload = JSON.parse(fs.readFileSync(path.join(kvkDir, file), "utf8"));

    for (const event of payload) {
      for (const row of event.ranking) {
        const player = row["Player"];

        assert.equal(player, player.trim(), file + " no debe dejar espacios en los extremos");
        assert.ok(player.length > 0, file + " no debe dejar el nombre vacio");
        assert.ok(!player.startsWith("[" + row["Alianza"] + "]"), file + " no debe repetir la alianza");
        assert.ok(!player.includes("["), file + " no debe conservar corchetes");
        assert.ok(!player.includes("#"), file + " no debe conservar el numero de reino");
        assert.ok(!player.endsWith(row["Reino"]), file + " no debe repetir el reino");
      }
    }
  }
});

test("los nombres de jugador conocidos quedan como espera el sitio", () => {
  const payload = JSON.parse(read("db/kvk/kvk-283-261128.json"));
  const players = payload[0].ranking.map((row) => row["Player"]);

  assert.ok(players.includes("fyal"));
  assert.ok(players.includes("〆JustOneLife〆"));
  assert.ok(players.includes("⌐Fury¬"));
  assert.ok(players.includes("DoctorPlot4u"));
  assert.ok(players.includes("VincentØGrey"));
  assert.ok(!players.includes("[DTF]fyal"));
  assert.ok(!players.includes("fyal #283"));
});

test("el nombre del archivo se corresponde con el evento que contiene", () => {
  const index = JSON.parse(read("db/kvk/index.json"));

  for (const file of index.files) {
    const event = parseEventFile(file);
    const payload = JSON.parse(fs.readFileSync(path.join(kvkDir, file), "utf8"));
    const match = payload.find((item) => String(item.opponents) === event.opponent);

    assert.ok(match, file + " debe contener el evento del reino " + event.opponent);
    /* El nombre usa la fecha corta aammdd: 2026-11-28 -> 261128. */
    const short = match.event_date.replace(/-/g, "").slice(2);
    assert.equal(short, event.dateShort, file + " declara la fecha correcta");
  }
});

test("la etiqueta del evento se forma con la fecha corta y el reino", () => {
  assert.equal(parseEventFile("kvk-283-261128.json").label, "261128 #283");
  assert.equal(parseEventFile("kvk-277-250101.json").label, "250101 #277");
  assert.equal(parseEventFile("no-es-un-evento.json"), null);
});

test("los eventos se ordenan por fecha descendente", () => {
  const files = ["kvk-277-250101.json", "kvk-283-261128.json", "kvk-250-260101.json"];
  const events = files.map(parseEventFile).filter(Boolean);

  events.sort((a, b) => (a.dateShort < b.dateShort ? 1 : -1));

  assert.equal(events[0].dateShort, "261128");
  assert.equal(events[2].dateShort, "250101");
});

test("la agrupacion por Alianza se mantiene dentro de cada Reino", () => {
  const payload = JSON.parse(read("db/kvk/kvk-283-261128.json"));
  const rows = normalizeRows(payload[0].ranking);
  const groups = groupRows(rows);

  for (const group of groups) {
    assert.ok(group.alliance, "el grupo declara su Alianza");
    const source = rows.filter((row) => row.kingdom === group.kingdom && row.alliance === group.alliance);
    assert.ok(source.length > 0, "el grupo procede de filas reales");
    const expected = source.reduce((sum, row) => sum + row.points, 0);
    assert.equal(group.points, expected);
    /* La columna Jugador muestra la cantidad de jugadores del grupo. */
    assert.equal(group.player, String(source.length));
  }

  /* Ninguna alianza debe mezclar reinos: la clave es la combinacion de ambos. */
  const keys = groups.map((group) => group.kingdom + "|" + group.alliance);
  assert.equal(new Set(keys).size, keys.length, "no hay grupos duplicados");
});

test("sin agrupar se conservan todas las filas de la clasificacion personal", () => {
  const payload = JSON.parse(read("db/kvk/kvk-283-261128.json"));
  const rows = normalizeRows(payload[0].ranking);

  assert.equal(rows.length, 100);
  assert.equal(rows[0].rank, 1);
  assert.ok(rows[0].player.length > 0, "se conserva el nombre del jugador");
});

test("el script del reino no inserta html desde los datos del evento", () => {
  const js = read("js/kingdom.js");

  /* Los datos del evento solo se pintan con textContent.
     El unico innerHTML permitido es el que vacia un contenedor. */
  const assignments = js.match(/\.innerHTML\s*=\s*[^;]+;/g) || [];
  for (const assignment of assignments) {
    assert.match(assignment, /\.innerHTML\s*=\s*"";/, "innerHTML solo puede vaciar contenedores: " + assignment);
  }

  assert.match(js, /td\.textContent = value/);
  assert.match(js, /option\.textContent = event\.label/);
  assert.match(js, /body\.innerHTML = ""/);
});
