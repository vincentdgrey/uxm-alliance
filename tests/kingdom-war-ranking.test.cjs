const test = require("node:test");
const assert = require("node:assert/strict");

const { runScenario, readRows } = require("./helpers/kingdom-dom-harness.cjs");

const HEADERS = [
  "kingdomWarThRank", "kingdomWarThKingdom", "kingdomWarThAlliance",
  "kingdomWarThPlayer", "kingdomWarThPoints"
];

function visibleHeaders(registry) {
  return HEADERS
    .filter((id) => !registry[id].hidden)
    .map((id) => registry[id].textContent);
}

test("la pagina muestra la clasificacion personal del evento mas reciente", async () => {
  const { registry } = await runScenario({});
  const rows = readRows(registry);

  assert.equal(registry.kingdomWarEvent.children.length, 1);
  assert.equal(registry.kingdomWarEvent.children[0].textContent, "261128 #283");
  assert.equal(registry.kingdomWarEvent.value, "kvk-283-261128.json");
  assert.equal(rows.length, 100);

  /* Las columnas siguen el orden Clasificacion, Reino, Alianza, Jugador, Puntos. */
  assert.deepEqual(rows[0], ["1", "#283", "[DTF]", "fyal", "70.097.665"]);
  assert.deepEqual(rows[99], ["100", "#283", "[KRK]", "Jaddysion", "6.425.726"]);

  assert.equal(registry.kingdomWarEmpty.hidden, true);
  assert.deepEqual(visibleHeaders(registry), ["Clasificación", "Reino", "Alianza", "Jugador", "Puntos"]);
});

test("el filtro de reino ofrece ambos, oponente y nuestro reino", async () => {
  const { registry } = await runScenario({});

  assert.deepEqual(
    registry.kingdomWarKingdomFilter.children.map((option) => option.textContent),
    ["Ambos", "Oponente", "277"]
  );
  assert.deepEqual(
    registry.kingdomWarKingdomFilter.children.map((option) => option.value),
    ["both", "opponent", "own"]
  );
  assert.equal(registry.kingdomWarKingdomFilter.value, "both");
});

test("el filtro por nuestro reino conserva la clasificacion original", async () => {
  const { registry } = await runScenario({ filter: "own" });
  const rows = readRows(registry);

  assert.equal(rows.length, 54);
  /* El primer jugador del reino 277 mantiene la posicion 3 del evento. */
  assert.deepEqual(rows[0], ["3", "#277", "[TX1]", "〆JustOneLife〆", "58.050.637"]);
  assert.ok(rows.every((row) => row[1] === "#277"));

  assert.equal(registry.kingdomWarSummary.textContent, "54 registros · 774.329.898 puntos en total");
});

test("el filtro por oponente muestra solo el reino rival del evento", async () => {
  const { registry } = await runScenario({ filter: "opponent" });
  const rows = readRows(registry);

  assert.equal(rows.length, 46);
  assert.deepEqual(rows[0], ["1", "#283", "[DTF]", "fyal", "70.097.665"]);
  assert.ok(rows.every((row) => row[1] === "#283"));

  assert.equal(registry.kingdomWarSummary.textContent, "46 registros · 723.290.011 puntos en total");
});

test("el check de Alianza agrupa por Reino + Alianza y suma los puntos", async () => {
  const { registry } = await runScenario({ group: true });
  const rows = readRows(registry);

  assert.equal(rows.length, 26);

  /* La columna Jugador muestra la cantidad de jugadores del grupo. */
  assert.deepEqual(rows[0], ["1", "#283", "[DTF]", "15", "326.415.971"]);
  assert.deepEqual(rows[1], ["2", "#283", "[KRK]", "15", "242.491.604"]);
  assert.deepEqual(rows[2], ["3", "#277", "[FRI]", "15", "214.696.719"]);

  /* Reino y Alianza permanecen visibles en la vista agrupada. */
  assert.deepEqual(visibleHeaders(registry), ["Clasificación", "Reino", "Alianza", "Jugador", "Puntos"]);

  /* El resumen se calcula sobre los jugadores filtrados, no sobre las filas. */
  assert.equal(registry.kingdomWarSummary.textContent, "100 registros · 1.497.619.909 puntos en total");
});

test("la agrupacion respeta el filtro de reino activo", async () => {
  const { registry } = await runScenario({ group: true, filter: "own" });
  const rows = readRows(registry);

  assert.equal(rows.length, 14);
  assert.deepEqual(rows[0], ["1", "#277", "[FRI]", "15", "214.696.719"]);
  assert.ok(rows.every((row) => row[1] === "#277"));

  assert.equal(registry.kingdomWarSummary.textContent, "54 registros · 774.329.898 puntos en total");
});

test("la clasificacion de las agrupaciones se recalcula desde 1", async () => {
  const { registry } = await runScenario({ group: true });
  const rows = readRows(registry);

  rows.forEach((row, index) => {
    assert.equal(row[0], String(index + 1), "la fila " + index + " debe ir en posicion " + (index + 1));
  });

  /* Los puntos descienden de forma monotona. */
  const points = rows.map((row) => Number(row[4].replace(/\./g, "")));
  for (let i = 1; i < points.length; i++) {
    assert.ok(points[i] <= points[i - 1], "las agrupaciones se ordenan por puntos descendentes");
  }
});

test("desactivar el check recupera los jugadores con su clasificacion original", async () => {
  const { registry } = await runScenario({});
  const alliance = registry.kingdomWarGroupAlliance;

  alliance.checked = true;
  alliance.dispatch("change", { target: alliance });
  assert.equal(readRows(registry).length, 26);

  alliance.checked = false;
  alliance.dispatch("change", { target: alliance });

  const rows = readRows(registry);
  assert.equal(rows.length, 100);
  assert.deepEqual(rows[0], ["1", "#283", "[DTF]", "fyal", "70.097.665"]);
});

test("los eventos se listan del mas reciente al mas antiguo", async () => {
  const { registry } = await runScenario({ events: ["kvk-250-250101.json", "kvk-283-261128.json"] });

  assert.deepEqual(
    registry.kingdomWarEvent.children.map((option) => option.textContent),
    ["261128 #283", "250101 #250"]
  );
  assert.equal(registry.kingdomWarEvent.value, "kvk-283-261128.json");
});

test("sin eventos disponibles se muestra el estado vacio", async () => {
  const { registry } = await runScenario({ events: [] });

  assert.equal(registry.kingdomWarEmpty.hidden, false);
  assert.equal(registry.kingdomWarEmpty.textContent, "Todavía no hay clasificaciones cargadas.");
  assert.equal(readRows(registry).length, 0);
});

test("los controles se activan cuando el evento queda cargado", async () => {
  const { registry } = await runScenario({});

  assert.equal(registry.kingdomWarEvent.disabled, false);
  assert.equal(registry.kingdomWarKingdomFilter.disabled, false);
  assert.equal(registry.kingdomWarGroupAlliance.disabled, false);
});
