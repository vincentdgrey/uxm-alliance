/* Arnés mínimo de DOM para ejercitar js/kingdom.js sin navegador.
   No forma parte del sitio: solo sirve para verificar el render. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..", "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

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
    get() { return this._text; },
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

function buildDom(ids) {
  const registry = {};
  const doc = {
    documentElement: { getAttribute: () => "es", setAttribute: () => {} },
    readyState: "complete",
    addEventListener: () => {},
    getElementById: (id) => registry[id] || null,
    querySelector: (sel) => registry["sel:" + sel] || null,
    querySelectorAll: () => [],
    createElement: (tag) => makeElement(tag)
  };

  for (const id of ids) {
    const el = makeElement("div");
    el.id = id;
    registry[id] = el;
  }
  registry["sel:.kingdom-war-table"] = registry["kingdomWarTable"] || makeElement("table");

  return { doc, registry };
}

function runScenario({
  lang = "es",
  group = false,
  filter = null,
  events = ["kvk-283-261128.json"]
}) {
  const ids = [
    "kingdomWarEvent", "kingdomWarKingdomFilter", "kingdomWarGroupAlliance",
    "kingdomWarThRank", "kingdomWarThPlayer", "kingdomWarThPoints",
    "kingdomWarThAlliance", "kingdomWarThKingdom", "kingdomWarBody",
    "kingdomWarEmpty", "kingdomWarSummary", "kingdomPlansList", "kingdomPlansEmpty"
  ];
  const { doc, registry } = buildDom(ids);

  const context = {
    window: {},
    document: doc,
    navigator: { language: lang },
    location: { search: "" },
    Intl,
    console,
    fetch: (url) => {
      if (url.endsWith("index.json")) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ files: events }) });
      }
      const name = url.split("/").pop();
      const payload = JSON.parse(read("db/kvk/" + name));
      return Promise.resolve({ ok: true, json: () => Promise.resolve(payload) });
    }
  };
  context.window.I18N = {};
  vm.createContext(context);

  vm.runInContext(read("js/i18n.js"), context);
  vm.runInContext(read("js/i18n/kingdom/i18n.js"), context);
  vm.runInContext(read("js/kingdom.js"), context);

  /* La carga de datos es asincrona: se resuelve el microtask y se espera un turno. */
  return new Promise((resolve) => {
    setTimeout(() => {
      if (group) {
        const checkbox = registry.kingdomWarGroupAlliance;
        checkbox.checked = true;
        checkbox.dispatch("change", { target: checkbox });
      }
      if (filter) {
        const select = registry.kingdomWarKingdomFilter;
        select.value = filter;
        select.dispatch("change", { target: select });
      }
      setTimeout(() => resolve({ doc, registry, context }), 10);
    }, 20);
  });
}

function readRows(registry) {
  return registry.kingdomWarBody.children.map((tr) => tr.children.map((td) => td.textContent));
}

module.exports = { runScenario, readRows };

if (require.main === module) {
  (async () => {
    const headers = (registry) => ["kingdomWarThRank", "kingdomWarThKingdom", "kingdomWarThAlliance", "kingdomWarThPlayer", "kingdomWarThPoints"]
      .map((id) => id + "=" + (registry[id].hidden ? "oculto" : registry[id].textContent));

    /* 1. Vista personal por defecto. */
    let r = await runScenario({});
    let rows = readRows(r.registry);
    console.log("== vista personal ==");
    console.log("opciones evento:", r.registry.kingdomWarEvent.children.map((o) => o.textContent));
    console.log("seleccionado:", r.registry.kingdomWarEvent.value);
    console.log("opciones reino:", r.registry.kingdomWarKingdomFilter.children.map((o) => o.textContent));
    console.log("filtro activo:", r.registry.kingdomWarKingdomFilter.value);
    console.log("filas:", rows.length);
    console.log("primera:", rows[0]);
    console.log("ultima:", rows[rows.length - 1]);
    console.log("resumen:", r.registry.kingdomWarSummary.textContent);
    console.log("vacio oculto:", r.registry.kingdomWarEmpty.hidden);
    console.log("headers:", headers(r.registry));

    /* 2. Filtro por reino propio. */
    r = await runScenario({ filter: "own" });
    rows = readRows(r.registry);
    console.log("\n== filtro reino 277 ==");
    console.log("filas:", rows.length);
    console.log("primera:", rows[0]);
    console.log("resumen:", r.registry.kingdomWarSummary.textContent);

    /* 3. Filtro por oponente. */
    r = await runScenario({ filter: "opponent" });
    rows = readRows(r.registry);
    console.log("\n== filtro oponente ==");
    console.log("filas:", rows.length);
    console.log("primera:", rows[0]);
    console.log("resumen:", r.registry.kingdomWarSummary.textContent);

    /* 4. Agrupacion por Alianza. */
    r = await runScenario({ group: true });
    rows = readRows(r.registry);
    console.log("\n== agrupado por Alianza ==");
    console.log("filas:", rows.length);
    console.log(rows.slice(0, 6));
    console.log("resumen:", r.registry.kingdomWarSummary.textContent);
    console.log("headers:", headers(r.registry));

    /* 5. Agrupacion por Alianza con filtro de reino. */
    r = await runScenario({ group: true, filter: "own" });
    rows = readRows(r.registry);
    console.log("\n== agrupado por Alianza, filtro 277 ==");
    console.log("filas:", rows.length);
    console.log(rows.slice(0, 6));

    /* 6. Sin eventos disponibles. */
    r = await runScenario({ events: [] });
    console.log("\n== sin eventos ==");
    console.log("vacio:", r.registry.kingdomWarEmpty.textContent, "oculto:", r.registry.kingdomWarEmpty.hidden);

    /* 7. Evento mas reciente ordenado. */
    r = await runScenario({ events: ["kvk-250-250101.json", "kvk-283-261128.json"] });
    console.log("\n== orden de eventos ==");
    console.log("opciones:", r.registry.kingdomWarEvent.children.map((o) => o.textContent));
  })();
}
