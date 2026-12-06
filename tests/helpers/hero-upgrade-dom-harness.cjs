/* Arnés mínimo de DOM para ejercitar js/hero-upgrade.js sin navegador.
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
    tagName: String(tag).toUpperCase(),
    children: [],
    attributes: {},
    dataset: new Proxy({}, {
      set(target, key, value) { target[key] = value; return true; },
      get(target, key) {
        if (key === "techId") return target.techId;
        return target[key];
      }
    }),
    _text: "",
    style: {},
    disabled: false,
    hidden: false,
    value: "",
    min: "",
    max: "",
    step: "",
    open: false,
    appendChild(child) { this.children.push(child); child.parentNode = this; return child; },
    remove() {
      if (!this.parentNode) return;
      const list = this.parentNode.children || [];
      const index = list.indexOf(this);
      if (index >= 0) list.splice(index, 1);
      this.parentNode = null;
    },
    querySelector(sel) {
      let found = null;
      walk(this, (el) => {
        if (found) return;
        const match = sel.match(/^\.([\w-]+)$/);
        if (match && String(el.className || "").split(/\s+/).indexOf(match[1]) >= 0) found = el;
      });
      return found;
    },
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
    set(v) {
      this._class = v;
      /* classList debe reflejar className, como en el navegador. */
      el.classList._set = new Set(String(v).split(/\s+/).filter(Boolean));
    }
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

  return { doc, registry };
}

/* Carga un almacen local simulado. */
function makeStorage(initial) {
  const data = Object.assign({}, initial || {});
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null; },
    setItem(key, value) { data[key] = String(value); },
    removeItem(key) { delete data[key]; },
    _data: data
  };
}

/* Recorre el arbol buscando elementos por clase o atributo. */
function walk(element, visit) {
  visit(element);
  (element.children || []).forEach((child) => walk(child, visit));
}

function findByClass(root, className) {
  const found = [];
  walk(root, (el) => {
    if (String(el.className || "").split(/\s+/).indexOf(className) >= 0) found.push(el);
  });
  return found;
}

function findByAttribute(root, attribute, value) {
  const found = [];
  walk(root, (el) => {
    if (el.dataset && el.dataset[attribute] === value) found.push(el);
  });
  return found;
}

/* Ejecuta js/hero-upgrade.js con datos simulados.
   researchFiles: mapa nombre de archivo -> payload.
   playerLevels: payload del jugador base (null simula un archivo vacio). */
function runScenario({
  lang = "es",
  researchFiles = null,
  playerLevels = null,
  stored = null,
  storageAvailable = true
} = {}) {
  const ids = [
    "heroUpgradeMenu", "heroUpgradeMenuLoading", "heroUpgradeTableBody",
    "heroUpgradeEmpty", "heroUpgradeSummary"
  ];
  const { doc, registry } = buildDom(ids);

  const files = researchFiles || {};

  const context = {
    window: {},
    document: doc,
    navigator: { language: lang },
    location: { search: "", pathname: "/pages/hero-upgrade.html" },
    Intl,
    console,
    localStorage: storageAvailable ? makeStorage(stored) : null,
    fetch: (url) => {
      const name = url.split("/").pop();

      if (url.indexOf("db/research/index.json") >= 0) {
        return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify({ files: Object.keys(files) })) });
      }

      if (url.indexOf("db/player/research.json") >= 0) {
        const body = playerLevels === null ? "" : JSON.stringify(playerLevels);
        return Promise.resolve({ ok: true, text: () => Promise.resolve(body) });
      }

      if (Object.prototype.hasOwnProperty.call(files, name)) {
        return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(files[name])) });
      }

      return Promise.resolve({ ok: false, text: () => Promise.resolve("") });
    }
  };
  context.window.I18N = {};
  context.window.localStorage = context.localStorage;
  vm.createContext(context);

  vm.runInContext(read("js/i18n.js"), context);
  vm.runInContext(read("js/i18n/hero-upgrade/i18n.js"), context);
  vm.runInContext(read("js/hero-upgrade.js"), context);

  /* La carga de datos es asincrona: se resuelve el microtask y se espera un turno. */
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        context,
        registry,
        menu: registry.heroUpgradeMenu,
        tableBody: registry.heroUpgradeTableBody,
        summary: registry.heroUpgradeSummary,
        storage: context.localStorage,
        inputs: findByClass(registry.heroUpgradeMenu, "hero-upgrade-menu-level"),
        /* Las filas se leen en vivo porque cada renderizado reconstruye el cuerpo. */
        get rows() { return registry.heroUpgradeTableBody.children; },
        findByClass: (root, className) => findByClass(root, className),
        findByAttribute: (root, attribute, value) => findByAttribute(root, attribute, value)
      });
    }, 20);
  });
}

/* Construye un payload de investigacion con una tecnologia por parametro. */
function makeResearch(group, technologies) {
  return { category: "Research", group, technologies };
}

/* Construye una tecnologia minima con los niveles indicados. */
function makeTechnology(id, name, maxLevel, levels) {
  return {
    Id: id,
    Name: name,
    Description: "",
    After: [],
    MaxLevel: maxLevel,
    Levels: levels
  };
}

/* Construye un nivel con los datos usados por el calculo. */
function makeLevel(lv, time, timeSeconds, requires) {
  return {
    Lv: lv,
    Bonus: 0,
    BonusPercent: true,
    Cost: { Grain: 0, Timber: 0, Herb: 0 },
    Time: time,
    TimeSeconds: timeSeconds,
    Requires: requires || [],
    Power: 0
  };
}

module.exports = {
  read,
  runScenario,
  makeResearch,
  makeTechnology,
  makeLevel,
  makeStorage,
  findByClass,
  findByAttribute
};
