/* Arnés mínimo de DOM para ejercitar el aviso de scroll horizontal de
   js/app.js sin navegador. No forma parte del sitio: solo verifica que
   cada aviso se mantenga vinculado a su propio contenedor. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..", "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/* Extrae del script las funciones del aviso de scroll sin ejecutar el IIFE
   completo, que necesita un documento real. */
function extractSnippet() {
  const source = read("js/app.js");
  const start = source.indexOf("var SCROLLABLE_WRAPPERS");
  const end = source.indexOf("/* ---------- Init ---------- */");
  if (start < 0 || end < 0) throw new Error("no se encontro el bloque del aviso de scroll");
  return source.slice(start, end);
}

/* Crea un contenedor simulando un wrapper con scroll horizontal. */
function makeWrapper(name, scrollWidth, clientWidth) {
  return { name, scrollWidth, clientWidth, parentNode: null };
}

/* Crea el padre comun de varios wrappers y registra las inserciones. */
function makeParent(wrappers, inserted) {
  const parent = {
    children: [],
    querySelector(sel) {
      return this.children.find((child) => child.className === sel) || null;
    },
    insertBefore(node, ref) {
      this.children.push(node);
      inserted.push({ parent: this, node, ref });
    }
  };
  wrappers.forEach((wrapper) => { wrapper.parentNode = parent; });
  return parent;
}

/* Ejecuta initTableScrollHints sobre los wrappers indicados y devuelve los
   escuchadores de resize registrados. */
function run(wrappers, inserted) {
  const listeners = [];
  const context = {
    window: {
      addEventListener(type, fn) { listeners.push({ type, fn }); }
    },
    document: {
      querySelectorAll() { return wrappers; },
      createElement(tag) {
        return { tagName: tag.toUpperCase(), className: "", textContent: "", hidden: false };
      }
    },
    T: { tableScrollHint: "Desliza" },
    console
  };
  vm.createContext(context);
  vm.runInContext(extractSnippet(), context);
  context.initTableScrollHints();
  return listeners;
}

module.exports = { makeWrapper, makeParent, run };
