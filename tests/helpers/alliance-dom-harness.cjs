/* Arnés mínimo de DOM para ejercitar js/alliance.js sin navegador.
   No forma parte del sitio: solo sirve para verificar el render.

   Los datos ya no vienen de JSON local: la página los pide a Supabase
   mediante public.get_uxm_alliance_page(). El arnés simula esa respuesta con
   el fixture de tests/fixtures/alliance-supabase-page.json. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..", "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const FIXTURE_FILE = "tests/fixtures/alliance-supabase-page.json";

function makeClassList(el) {
  el.classList = {
    _set: new Set(),
    add(c) { this._set.add(c); },
    remove(c) { this._set.delete(c); },
    contains(c) { return this._set.has(c); },
    toggle(c) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); }
  };
  return el.classList;
}

function makeElement(tag) {
  const el = {
    tagName: tag.toUpperCase(),
    children: [],
    attributes: {},
    _text: "",
    style: {},
    disabled: false,
    hidden: false,
    value: "",
    checked: false,
    appendChild(child) { this.children.push(child); child.parentNode = this; return child; },
    setAttribute(k, v) { this.attributes[k] = v; },
    getAttribute(k) { return this.attributes[k] === undefined ? null : this.attributes[k]; },
    addEventListener(type, handler) { (this._events[type] = this._events[type] || []).push(handler); },
    dispatch(type, event) { (this._events[type] || []).forEach((h) => h(event || {})); },
    _events: {}
  };
  makeClassList(el);
  Object.defineProperty(el, "textContent", {
    get() {
      /* Con hijos, el navegador concatena el texto de todo el subarbol. */
      if (this.children.length) {
        return this.children.map((child) => {
          if (child.nodeType === 3) return child.textContent;
          return child.textContent;
        }).join("");
      }
      return this._text;
    },
    set(v) { this._text = String(v); this.children = []; }
  });
  Object.defineProperty(el, "innerHTML", {
    get() { return ""; },
    set(v) { if (v === "") this.children = []; else throw new Error("innerHTML no permitido: " + v); }
  });
  Object.defineProperty(el, "className", {
    get() { return this._class || ""; },
    set(v) { this._class = v; }
  });
  el.classList._set = new Set();
  return el;
}

/* Los encabezados contienen un boton con la etiqueta y el indicador de orden. */
function makeHeader(id, column) {
  const th = makeElement("th");
  th.id = id;

  const button = makeElement("button");
  const label = makeElement("span");
  const mark = makeElement("span");

  button.setAttribute("data-column", column);
  button.appendChild(label);
  button.appendChild(mark);

  th.appendChild(button);
  th.querySelector = (selector) => {
    if (selector === ".alliance-sort-label") return label;
    if (selector === ".alliance-sort-mark") return mark;
    if (selector === ".alliance-sort") return button;
    return null;
  };

  return th;
}

function buildDom() {
  const registry = {};
  const doc = {
    documentElement: { getAttribute: () => "es", setAttribute: () => {} },
    readyState: "complete",
    addEventListener: () => {},
    getElementById: (id) => registry[id] || null,
    querySelector: (sel) => registry["sel:" + sel] || null,
    querySelectorAll: (sel) => registry["all:" + sel] || [],
    createElement: (tag) => makeElement(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text) })
  };

  const headers = {
    allianceThPlayer: "player",
    allianceThRank: "rank",
    allianceThPower: "power",
    allianceThDuel: "duel",
    allianceThDonation: "donation",
    allianceThKills: "kills",
    allianceThActivity: "activity"
  };

  for (const [id, column] of Object.entries(headers)) {
    const th = makeHeader(id, column);
    registry[id] = th;
  }

  for (const id of ["allianceMembersBody", "allianceMembersEmpty",
                    "allianceMembersUpdated", "allianceDuelUpdated",
                    "allianceWarriorsBody", "allianceWarriorsEmpty",
                    "allianceMembersFoot", "allianceWarriorsFoot",
                    "allianceWarriorsLoading", "allianceMembersLoading"]) {
    registry[id] = makeElement("div");
    registry[id].id = id;
  }

  /* Como en el HTML inicial: tablas y mensajes vacios ocultos, carga visible. */
  registry.allianceMembersEmpty.hidden = true;
  registry.allianceWarriorsEmpty.hidden = true;

  /* Los encabezados de la mini tabla de Grandes Guerreros. */
  for (const id of ["allianceWarriorsThRank", "allianceWarriorsThPlayer",
                    "allianceWarriorsThRole", "allianceWarriorsThClass",
                    "allianceWarriorsThDonation", "allianceWarriorsThActivity",
                    "allianceWarriorsThPoints"]) {
    registry[id] = makeElement("th");
    registry[id].id = id;
  }

  /* La fila de encabezados de la mini tabla: los encabezados se colocan
     por posicion, asi que el DOM necesita una fila real. */
  const warriorsHeadRow = makeElement("tr");
  for (const id of ["allianceWarriorsThRank", "allianceWarriorsThPlayer",
                    "allianceWarriorsThRole", "allianceWarriorsThPoints",
                    "allianceWarriorsThDonation", "allianceWarriorsThActivity",
                    "allianceWarriorsThClass"]) {
    warriorsHeadRow.appendChild(registry[id]);
  }
  registry["sel:.alliance-warriors-table thead tr"] = warriorsHeadRow;

  const table = makeElement("table");
  table.hidden = true;
  registry["sel:.alliance-members-table"] = table;

  const warriorsTable = makeElement("table");
  warriorsTable.hidden = true;
  registry["sel:.alliance-warriors-table"] = warriorsTable;

  /* Los botones de ordenacion se registran en el DOM. */
  const buttons = [];
  for (const id of Object.keys(headers)) {
    buttons.push(registry[id].querySelector(".alliance-sort"));
  }
  registry["all:.alliance-sort"] = buttons;

  return { doc, registry };
}

/* Simula la respuesta de la RPC de Supabase.

   Escenarios disponibles:
     fail        : la peticion falla (error de red o HTTP distinto de 200).
     failStatus  : la API responde con un codigo HTTP de error.
     noRows      : la API responde bien pero sin miembros.
     badJson     : la API responde con un cuerpo que no es JSON.
     badShape    : la API responde con un JSON sin el listado de miembros.
     badTypes    : la API responde con valores de tipo incorrecto.
     emptyDonation : los miembros llegan sin datos de donacion.
     emptyRole   : los miembros llegan sin rol (options_code sin vinculo).
     emptyRankLabel : los miembros llegan sin etiqueta de clase.
     leaderByRank : el lider se declara solo con rank_label R5.
     snakeCase   : la respuesta usa los nombres de columna en snake_case.
     pending     : la peticion queda pendiente hasta llamar a `releaseFetch()`.
     mutatePayload : funcion que modifica el payload antes de devolverlo. */
function runScenario({
  lang = "es",
  fail = false,
  failStatus = 0,
  noRows = false,
  badJson = false,
  badShape = false,
  badTypes = false,
  emptyDonation = false,
  emptyRole = false,
  emptyRankLabel = false,
  leaderByRank = false,
  snakeCase = false,
  pending = false,
  mutatePayload = null
} = {}) {
  const { doc, registry } = buildDom();
  let releaseFetch = null;

  const context = {
    window: {},
    document: doc,
    navigator: { language: lang },
    location: { search: "" },
    Intl,
    console,
    setTimeout,
    clearTimeout,
    AbortController,
    fetch: (url, options) => {
      if (pending) {
        return new Promise((resolveFetch) => {
          releaseFetch = () => resolveFetch({
            ok: true,
            status: 200,
            headers: { get: () => "application/json" },
            json: () => Promise.resolve(JSON.parse(read(FIXTURE_FILE)))
          });
        });
      }

      if (fail) return Promise.reject(new Error("sin red"));

      if (failStatus) {
        return Promise.resolve({
          ok: false,
          status: failStatus,
          headers: { get: () => "application/json" },
          json: () => Promise.resolve({ message: "error" })
        });
      }

      if (badJson) {
        return Promise.resolve({
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: () => Promise.reject(new Error("json invalido"))
        });
      }

      const payload = JSON.parse(read(FIXTURE_FILE));

      if (noRows) {
        payload.members = [];
      }

      if (badShape) {
        delete payload.members;
      }

      if (badTypes) {
        /* Tipos incorrectos: la respuesta debe rechazarse por completo. */
        payload.members = payload.members.map((row, index) => (
          index === 0 ? { ...row, power: "mucho" } : row
        ));
      }

      if (emptyDonation) {
        payload.members = payload.members.map((row) => ({
          ...row, donated: null, accumulated: null
        }));
      }

      if (emptyRole) {
        payload.members = payload.members.map((row) => ({ ...row, role: "" }));
      }

      if (emptyRankLabel) {
        payload.members = payload.members.map((row) => ({ ...row, rankLabel: null }));
      }

      if (leaderByRank) {
        /* El lider se declara unicamente por rank_label R5: el campo
           leader llega vacio. */
        payload.members = payload.members.map((row) => (
          row.name === "VıиceитÐGяey"
            ? { ...row, leaderCode: "", rankLabel: "R5" }
            : row
        ));
      }

      if (snakeCase) {
        /* La respuesta usa los nombres de columna, no los de la funcion. */
        payload.members = payload.members.map((row) => {
          const copia = { ...row };
          copia.rank_label = copia.rankLabel;
          copia.leader = copia.leaderCode;
          delete copia.rankLabel;
          delete copia.leaderCode;
          return copia;
        });
      }

      if (typeof mutatePayload === "function") {
        mutatePayload(payload);
      }

      return Promise.resolve({
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: () => Promise.resolve(payload)
      });
    }
  };
  context.window.I18N = {};
  vm.createContext(context);

  vm.runInContext(read("js/i18n.js"), context);
  vm.runInContext(read("js/i18n/alliance/i18n.js"), context);
  vm.runInContext(read("js/alliance.js"), context);

  /* La carga de datos es asincrona: se resuelve el microtask y se espera un turno. */
  return new Promise((resolve) => {
    setTimeout(() => resolve({
      doc,
      registry,
      context,
      releaseFetch: () => { if (releaseFetch) releaseFetch(); }
    }), 20);
  });
}

function readRows(registry) {
  return registry.allianceMembersBody.children.map((tr) => tr.children.map((td) => td.textContent));
}

function readHeaders(registry) {
  return Object.keys(registry)
    .filter((id) => id.startsWith("allianceTh"))
    .map((id) => ({
      id,
      label: registry[id].querySelector(".alliance-sort-label").textContent,
      sort: registry[id].getAttribute("aria-sort")
    }));
}

/* Filas de Grandes Guerreros: cada celda se lee por su texto. */
function readWarriorRows(registry) {
  return registry.allianceWarriorsBody.children.map((tr) => tr.children.map((td) => td.textContent));
}

/* Corazones escarlatas de los grandes guerreros, en el orden de las filas.
   El icono es una imagen SVG: se comprueba su presencia, no su texto. */
function readWarriorHearts(registry) {
  return registry.allianceWarriorsBody.children.map((tr) => {
    const cell = tr.children[1];
    const heart = cell.children.find((child) => child.className === "alliance-warrior-heart");
    return heart ? "♥" : "";
  });
}

/* Filas del pie de la mini tabla: los lideres que no son grandes guerreros. */
function readWarriorFootRows(registry) {
  return registry.allianceWarriorsFoot.children.map((tr) => ({
    className: tr.className,
    cells: tr.children.map((cell) => cell.textContent)
  }));
}

/* Distintivos de Badge del pie de la mini tabla: una marca por lider.
   El icono es una imagen SVG: se comprueba su presencia, no su texto. */
function readWarriorFootBadges(registry) {
  return registry.allianceWarriorsFoot.children
    .filter((tr) => tr.className === "alliance-warriors-leader")
    .map((tr) => {
      const cell = tr.children[1];
      const badge = cell.children.find((child) => child.className === "alliance-warrior-badge");
      return {
        present: Boolean(badge),
        hidden: badge ? badge.getAttribute("aria-hidden") : null,
        name: cell.textContent
      };
    });
}

/* Clase de la celda del jugador: marca el destacado escarlata. */
function readWarriorClasses(registry) {
  return registry.allianceWarriorsBody.children.map((tr) => tr.children[1].className);
}

/* Banderas verdes de la tabla de miembros: nombre de cada jugador marcado. */
function readMemberFlags(registry) {
  return registry.allianceMembersBody.children
    .map((tr) => tr.children[0])
    .filter((cell) => cell.children.some((child) => child.className === "alliance-warrior-flag"))
    .map((cell) => cell.textContent.replace("⚑", ""));
}

/* Encabezados de la mini tabla de Grandes Guerreros. */
function readWarriorHeaders(registry) {
  return [
    "allianceWarriorsThRank", "allianceWarriorsThPlayer", "allianceWarriorsThRole",
    "allianceWarriorsThPoints", "allianceWarriorsThDonation",
    "allianceWarriorsThActivity", "allianceWarriorsThClass"
  ].map((id) => registry[id].textContent);
}

/* Filas de la tabla de Miembros marcadas como lider (R5). */
function readLeaderRows(registry) {
  return registry.allianceMembersBody.children
    .filter((tr) => tr.className === "alliance-member-leader")
    .map((tr) => tr.children.map((td) => td.textContent));
}

/* Corazon de la Diosa en la tabla de Miembros: nombre de la marcada. */
function readGoddessRows(registry) {
  return registry.allianceMembersBody.children
    .filter((tr) => tr.children[0].children.some((child) => child.className === "alliance-goddess-heart"))
    .map((tr) => tr.children[0].textContent.replace(/^[♥⊛]/, ""));
}

/* Filas de la tabla de totales de la tabla de Miembros. */
function readTotals(registry) {
  return registry.allianceMembersFoot.children.map((tr) => tr.children.map((td) => td.textContent));
}

/* Clases de las celdas de la mini tabla de Grandes Guerreros. */
function readWarriorPointsClasses(registry) {
  return registry.allianceWarriorsBody.children.map((tr) => tr.children[3].className);
}

/* Clases de las celdas de la tabla de Miembros: una por fila y celda. */
function readMemberCellClasses(registry) {
  return registry.allianceMembersBody.children.map((tr) => tr.children.map((td) => td.className));
}

/* Clases de las celdas de la mini tabla de Grandes Guerreros. */
function readWarriorCellClasses(registry) {
  return registry.allianceWarriorsBody.children.map((tr) => tr.children.map((td) => td.className));
}

/* Clases de las celdas del pie de la mini tabla (lideres adicionales). */
function readWarriorFootCellClasses(registry) {
  return registry.allianceWarriorsFoot.children.map((tr) => ({
    className: tr.className,
    cells: tr.children.map((cell) => cell.className)
  }));
}

module.exports = {
  runScenario, readRows, readHeaders,
  readWarriorRows, readWarriorHearts, readWarriorClasses, readMemberFlags, readWarriorHeaders,
  readLeaderRows, readGoddessRows, readTotals, readWarriorPointsClasses, readWarriorFootRows,
  readWarriorFootBadges, readMemberCellClasses, readWarriorCellClasses, readWarriorFootCellClasses
};

if (require.main === module) {
  (async () => {
    const r = await runScenario({});
    const rows = readRows(r.registry);

    console.log("filas:", rows.length);
    console.log("primera:", rows[0]);
    console.log("segunda:", rows[1]);
    console.log("ultima:", rows[rows.length - 1]);
    console.log("con puntos:", rows.filter((row) => row[6] !== "").length);
    console.log("sin puntos:", rows.filter((row) => row[6] === "").length);
    console.log("headers:", readHeaders(r.registry));
    console.log("miembros:", r.registry.allianceMembersUpdated.textContent);
    console.log("duelo:", r.registry.allianceDuelUpdated.textContent);
  })();
}
