const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const style = () => read("css/style.css");

/* Extrae el cuerpo de una regla CSS a partir de su selector.
   El selector se interpreta como expresion regular, de modo que un grupo de
   selectores se escribe como "\\.a,\\s*\\.b". */
function ruleBody(css, selector) {
  const match = css.match(new RegExp(selector + "\\s*\\{([^}]*)\\}", "s"));
  assert.ok(match, "no se encontro la regla " + selector);
  return match[1];
}

/* Devuelve el valor declarado de una propiedad dentro de un cuerpo de regla.
   Los comentarios se ignoran para no confundirse con el valor. */
function ruleValue(css, selector, property) {
  const body = ruleBody(css, selector).replace(/\/\*[\s\S]*?\*\//g, "");
  const match = body.match(new RegExp("(?:^|;)\\s*" + property + "\\s*:\\s*([^;]+)", "s"));
  assert.ok(match, "la regla " + selector + " no declara " + property);
  return match[1].trim();
}

/* Localiza el bloque de una media query a partir de su condicion.
   La condicion se interpreta como expresion regular. */
function mediaBlock(css, condition) {
  const match = css.match(new RegExp("@media\\s*\\(" + condition + "\\)\\s*\\{", "s"));
  assert.ok(match, "no se encontro la media query " + condition);
  const start = match.index + match[0].length;
  let depth = 1;
  let index = start;
  while (index < css.length && depth > 0) {
    if (css[index] === "{") depth++;
    else if (css[index] === "}") depth--;
    index++;
  }
  return css.slice(start, index - 1);
}

/* Localiza el ultimo bloque de una media query repetida. */
function mediaBlocks(css, condition) {
  const blocks = [];
  const re = new RegExp("@media\\s*\\(" + condition + "\\)\\s*\\{", "g");
  let match;
  while ((match = re.exec(css)) !== null) {
    const start = match.index + match[0].length;
    let depth = 1;
    let index = start;
    while (index < css.length && depth > 0) {
      if (css[index] === "{") depth++;
      else if (css[index] === "}") depth--;
      index++;
    }
    blocks.push(css.slice(start, index - 1));
    re.lastIndex = index;
  }
  return blocks;
}

test("la hoja comun declara un gutter lateral unico y responsive", () => {
  const css = style();
  assert.match(css, /--content-gutter:\s*clamp\(/);
  assert.match(css, /--section-space:\s*clamp\(/);

  /* El gutter no puede crecer en movil: debe quedarse en el minimo. */
  const gutter = ruleValue(css, ":root", "--content-gutter");
  const min = parseFloat(gutter.match(/clamp\(\s*([\d.]+)px/)[1]);
  const max = parseFloat(gutter.match(/,\s*([\d.]+)px\s*\)/)[1]);
  assert.ok(min <= 12, "el gutter movil debe ser de 12px o menos, es " + min);
  assert.ok(max <= 24, "el gutter maximo no debe superar 24px, es " + max);

  /* En movil el gutter debe ser mas estrecho que el porcentaje anterior. */
  const oldGutter = 0.03 * 360 * 2;
  const newGutter = 2 * min;
  assert.ok(newGutter < oldGutter, "en 360px el gutter nuevo debe ser menor que " + oldGutter.toFixed(1) + "px");
});

test("los bloques informativos usan el gutter unico y no un porcentaje", () => {
  const css = style();
  const value = ruleValue(css, "\\.block-content-info,\\s*\\.block-content-featured", "padding");
  assert.match(value, /var\(--content-gutter\)/);
  assert.doesNotMatch(value, /%/);
});

test("el subtitulo informativo no duplica el margen lateral del bloque", () => {
  const css = style();
  const body = ruleBody(css, "\\.subtitle-info");
  assert.doesNotMatch(body, /padding-left/);
  assert.doesNotMatch(body, /padding-right/);
});

test("la portada de subpagina reduce su espacio vertical en movil", () => {
  const css = style();
  const blocks = mediaBlocks(css, "max-width:\\s*640px");
  assert.ok(blocks.length > 0, "debe existir un bloque de movil");
  const matching = blocks.filter((block) => /#content\.subpage-content\s*\{[^}]*padding:/s.test(block));
  assert.ok(matching.length > 0, "el bloque de movil debe ajustar la portada de subpagina");
  const padding = ruleValue(matching[0], "#content\\.subpage-content", "padding");
  const values = padding.split(/\s+/).map((v) => parseInt(v, 10));
  assert.ok(values.length >= 2, "el padding debe declarar vertical y horizontal");
  assert.ok(values[0] <= 96, "el padding superior movil no debe superar 96px, es " + values[0]);
  assert.ok(values[values.length - 1] <= 56, "el padding inferior movil no debe superar 56px, es " + values[values.length - 1]);
});

test("los controles tactiles principales alcanzan 44px en movil", () => {
  const css = style();

  /* El area tactil minima se declara una sola vez como token. */
  assert.match(ruleBody(css, ":root"), /--touch-target:\s*44px/);

  const blocks = mediaBlocks(css, "max-width:\\s*640px");
  const mobile = blocks.find((block) => /\.nav-toggle\s*\{[^}]*min-width:\s*var\(--touch-target\)/s.test(block));
  assert.ok(mobile, "el bloque de movil debe ampliar el boton del menu");
  assert.match(mobile, /\.nav-toggle\s*\{[^}]*min-height:\s*var\(--touch-target\)/s);
  assert.match(mobile, /\.nav-list a\s*\{[^}]*min-height:\s*var\(--touch-target\)/s);
  assert.match(mobile, /\.card-video-sound\s*\{[^}]*min-width:\s*var\(--touch-target\)/s);
  assert.match(mobile, /\.card-video-sound\s*\{[^}]*min-height:\s*var\(--touch-target\)/s);
});

test("los metadatos de la Alianza usan un tamaño de texto legible", () => {
  const css = read("css/alliance.css");
  const size = ruleValue(css, "\\.alliance-data-meta", "font-size");
  const px = parseFloat(size);
  assert.ok(px >= 11, "el texto de .alliance-data-meta debe medir al menos 11px, es " + size);
});

test("los campos editables usan 16px para evitar el zoom automatico de iOS", () => {
  const css = read("css/hero-upgrade.css");
  const size = ruleValue(css, "\\.hero-upgrade-menu-level", "font-size");
  assert.ok(parseFloat(size) >= 16, "el campo de nivel debe usar 16px, es " + size);
});

test("las rejillas de tutoriales y el footer reaccionan al ancho de tablet", () => {
  const css = style();
  const blocks = mediaBlocks(css, "max-width:\\s*768px");
  const tablet = blocks.find((block) => /\.tutorials-content\s*\{[^}]*grid-template-columns:\s*1fr/s.test(block));
  assert.ok(tablet, "el bloque de tablet debe apilar las tarjetas de tutorial");
  assert.match(tablet, /\.site-footer\s*\{[^}]*grid-template-columns:\s*1fr/s);
});

test("los botones del video tutorial se apilan antes del corte de movil", () => {
  const css = style();
  const blocks = mediaBlocks(css, "max-width:\\s*768px");
  const tablet = blocks.find((block) => /\.component-buttons\s*\{[^}]*max-width:\s*100%/s.test(block));
  assert.ok(tablet, "el bloque de tablet debe apilar los botones del video tutorial");
});

test("las tablas con scroll horizontal declaran un aviso visible", () => {
  const css = style();
  assert.match(css, /\.table-scroll-hint\s*\{/);
  assert.match(css, /\.table-scroll-hint\[hidden\]\s*\{[^}]*display:\s*none/s);
});

test("el aviso de scroll se inserta solo en los contenedores desplazables", () => {
  const js = read("js/app.js");
  assert.match(js, /function initTableScrollHints\(\)/);
  assert.match(js, /SCROLLABLE_WRAPPERS/);
  assert.match(js, /wrapper\.scrollWidth\s*>\s*wrapper\.clientWidth/);
  assert.match(js, /className\s*=\s*"table-scroll-hint"/);
});

test("cada aviso de scroll conserva su propio contenedor al redimensionar", () => {
  const js = read("js/app.js");
  /* Sin una IIFE, el var del bucle se comparte y todos los escuchadores
     cierran sobre el ultimo contenedor. */
  assert.match(js, /\(function\s*\(wrapper\)\s*\{/);
  assert.doesNotMatch(js, /var wrapper = wrappers\[i\];/);
});

test("el aviso de scroll se vincula a cada tabla y solo aparece si desborda", () => {
  const harness = require("./helpers/scroll-hint-dom-harness.cjs");

  const inserted = [];
  const a = harness.makeWrapper("tabla A", 800, 360);   /* desborda */
  const b = harness.makeWrapper("tabla B", 360, 360);   /* no desborda */
  const c = harness.makeWrapper("tabla C", 900, 400);   /* desborda */
  harness.makeParent([a, b, c], inserted);

  const listeners = harness.run([a, b, c], inserted);

  /* Se inserta un aviso antes de cada tabla. */
  assert.equal(inserted.length, 3);
  assert.equal(inserted[0].ref.name, "tabla A");
  assert.equal(inserted[1].ref.name, "tabla B");
  assert.equal(inserted[2].ref.name, "tabla C");

  /* Solo las tablas que desbordan muestran su aviso. */
  assert.equal(inserted[0].node.hidden, false, "la tabla A desborda");
  assert.equal(inserted[1].node.hidden, true, "la tabla B no desborda");
  assert.equal(inserted[2].node.hidden, false, "la tabla C desborda");

  for (const entry of inserted) {
    assert.equal(entry.node.className, "table-scroll-hint");
    assert.equal(entry.node.textContent, "Desliza");
  }

  /* Al redimensionar, cada aviso comprueba SU contenedor y no el ultimo. */
  a.scrollWidth = 360; a.clientWidth = 360;   /* A deja de desbordar */
  c.scrollWidth = 1000; c.clientWidth = 400;  /* C sigue desbordando */
  for (const listener of listeners) listener.fn();

  assert.equal(inserted[0].node.hidden, true, "el aviso A se oculta al dejar de desbordar");
  assert.equal(inserted[1].node.hidden, true, "el aviso B sigue oculto");
  assert.equal(inserted[2].node.hidden, false, "el aviso C sigue visible");
});

test("el aviso de scroll se crea oculto y solo se muestra si la tabla desborda", () => {
  const js = read("js/app.js");
  assert.match(js, /hint\.hidden\s*=\s*true/);
  assert.match(js, /hint\.hidden\s*=\s*false/);
});

test("el texto del aviso de scroll existe en los once idiomas", () => {
  const i18n = read("js/i18n.js");
  const matches = i18n.match(/tableScrollHint:\s*"[^"]+"/g) || [];
  assert.equal(matches.length, 11, "tableScrollHint debe existir en los 11 idiomas");
});

test("cada tabla con ancho minimo declara su contenedor de scroll", () => {
  const pages = [
    { css: "css/activities-daily.css", wrap: ".bs-wrap", table: ".bs-schedule" },
    { css: "css/activities-daily.css", wrap: ".ad-wrap", table: ".ad-schedule" },
    { css: "css/alliance.css", wrap: ".alliance-table-wrap", table: ".alliance-table" },
    { css: "css/reino.css", wrap: ".kingdom-table-wrap", table: ".kingdom-table" },
    { css: "css/hero-upgrade.css", wrap: ".hero-upgrade-table-wrap", table: ".hero-upgrade-table" }
  ];
  for (const page of pages) {
    const css = read(page.css);
    assert.match(ruleBody(css, page.wrap), /overflow-x:\s*auto/, page.wrap + " debe permitir scroll horizontal");
    assert.match(ruleBody(css, page.table), /min-width:/, page.table + " debe declarar un ancho minimo");
  }
});

test("el plano 3D no bloquea el desplazamiento vertical de la pagina", () => {
  const css = read("css/reino.css");
  const body = ruleBody(css, "\\.kingdom-render canvas");
  assert.doesNotMatch(body, /touch-action:\s*none/);
});

test("los titulos de las fases del duelo de alianzas pueden repartirse en varias lineas", () => {
  const css = read("css/activities-daily.css");
  const body = ruleBody(css, "\\.ad-item-title");
  assert.match(body, /flex-wrap:\s*wrap/);
});

test("el sitio no usa 100vw para el contenido, que desborda la barra de scroll", () => {
  const files = ["css/style.css", "css/alliance.css", "css/reino.css", "css/hero-upgrade.css", "css/activities-daily.css", "css/estrategia.css"];
  for (const file of files) {
    const css = read(file);
    assert.doesNotMatch(css, /width:\s*100vw/, file + " no debe declarar width: 100vw");
  }
});

test("la portada declara la metaetiqueta viewport con el ancho del dispositivo", () => {
  const pages = [
    "index.html",
    "pages/actividades-diarias.html",
    "pages/alliance.html",
    "pages/reino.html",
    "pages/hero-upgrade.html",
    "pages/estrategia.html",
    "pages/video-tutoriales.html",
    "pages/normas-uxm.html",
    "pages/contacto.html"
  ];
  for (const page of pages) {
    assert.match(read(page), /<meta name="viewport" content="width=device-width, initial-scale=1">/, page);
  }
});
