const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const pageI18n = {
  home: "js/i18n/index/i18n.js",
  daily: "js/i18n/actividades-diarias/i18n.js",
  kingdom: "js/i18n/reino/i18n.js",
  rules: "js/i18n/normas-uxm/i18n.js",
  tutorials: "js/i18n/video-tutoriales/i18n.js",
  strategy: "js/i18n/estrategia/i18n.js",
  contact: "js/i18n/contact/i18n.js"
};
const readI18n = (...files) => files.map(read).join("\n");
function loadI18n(...files) {
  const context = { window: {} };
  vm.createContext(context);
  for (const file of files) vm.runInContext(read(file), context);
  return context.window.I18N;
}

test("los botones usan el radio de 4px y el menu lateral el ajuste manual de 1px", () => {
  const css = read("css/style.css");
  assert.match(css, /--button-radius:\s*4px/);
  assert.match(css, /button,\s*\.btn,\s*\.btn-outline[^{]*\{[^}]*border-radius:\s*var\(--button-radius\)/s);
  assert.match(css, /\.nav-list a\s*\{[^}]*border-radius:\s*1px/s);
});

test("la portada incluye la sección informativa con el subtítulo centrado", () => {
  const html = read("index.html");
  assert.match(html, /<section class="block-content-info center-content">/);
  assert.match(html, /<h2 class="subtitle-info"[^>]*>/);
  assert.match(html, /<p class="dynamic-welcome"[^>]*><\/p>/);
  assert.match(html, /<div class="message-welcome">\s*<p id="welcomeMessage">/s);
  assert.match(html, /<div class="block-buttons"[^>]*>/);
});

test("el saludo dinámico excluye el idioma activo y separa los demás con puntos", () => {
  const js = read("js/app.js");
  const i18n = readI18n(pageI18n.home);
  assert.match(js, /welcomeTexts/);
  assert.match(js, /code\s*!==\s*LANG/);
  assert.match(js, /\.join\(" · "\)/);
  assert.doesNotMatch(js, /setInterval/);
  assert.ok((i18n.match(/welcome:"[^"]+"/g) || []).length >= 9);
});

test("la sección informativa incluye botones de YouTube, Normas UXM y Actividades Diarias", () => {
  const js = read("js/app.js");
  const i18n = loadI18n("js/i18n.js", pageI18n.home);
  assert.match(js, /buildInfoButtons/);
  assert.match(js, /youtube\.com\/@VincentDantesGrey\/videos/);
  assert.match(js, /normas-uxm\.html/);
  assert.match(js, /actividades-diarias\.html/);
  assert.doesNotMatch(js, /127\.0\.0\.1/);
  assert.equal(i18n.es.youtubeLabel, "YouTube");
  assert.equal(i18n.es.rulesLabel, "Normas UXM");
  assert.equal(i18n.es.navDaily, "Actividades Diarias");
  for (const language of ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"]) {
    assert.equal(typeof i18n[language].navDaily, "string", language);
  }
});

test("los botones informativos declaran borde y el tag del hero usa un color válido", () => {
  const css = read("css/style.css");
  assert.match(css, /\.block-buttons \.btn-outline,\s*\.component-buttons \.btn-outline\s*\{[^}]*border-width:\s*1px/s);
  assert.match(css, /\.block-buttons \.btn-outline,\s*\.component-buttons \.btn-outline\s*\{[^}]*border-style:\s*solid/s);
  assert.match(css, /\.block-buttons \.btn-info-youtube,\s*\.component-buttons \.btn-info-youtube\s*\{[^}]*border:\s*1px solid var\(--scarlet\)/s);
  assert.match(css, /\.block-buttons \.btn-info-rules,\s*\.component-buttons \.btn-info-rules\s*\{[^}]*border:\s*1px solid var\(--primary-btn\)/s);
  assert.doesNotMatch(css, /color:\s*none/);
  assert.match(css, /\.hero-video \.tag,\s*\.subpage \.tag\s*\{[^}]*color:\s*#f1f3f5/s);
});

test("el bloque de video tutorial usa YouTube vertical y botones flexibles", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  const js = read("js/app.js");
  assert.match(html, /<div class="video-tutorial">[\s\S]*?<div class="component-video">[\s\S]*?youtube\.com\/embed\/kU9m5eJxbCQ\?autoplay=1&amp;mute=1&amp;playsinline=1[\s\S]*?<\/div>/);
  assert.match(html, /<div class="component-buttons" id="videoTutorialButtons"><\/div>/);
  assert.match(css, /\.video-tutorial\s*\{[^}]*max-width:\s*760px/s);
  assert.match(css, /\.video-tutorial\s*\{[^}]*display:\s*inline-flex/s);
  assert.match(css, /\.video-tutorial\s*\{[^}]*gap:\s*24px/s);
  assert.match(css, /\.component-video\s*\{[^}]*width:\s*298px/s);
  assert.match(css, /\.component-video\s*\{[^}]*aspect-ratio:\s*298 \/ 530/s);
  assert.match(css, /\.component-buttons\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(css, /\.component-buttons\s*\{[^}]*max-width:\s*40%/s);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/);
  assert.match(js, /VIDEO_TUTORIAL_SECTIONS/);
  assert.match(js, /pageUrl\("video-tutoriales\.html"\)/);
  assert.match(js, /#"\s*\+\s*section\.id/);
});

test("los botones enlazan las tres secciones de tutoriales con idioma y ancla", () => {
  const js = read("js/app.js");
  assert.match(js, /id:\s*"learningPriority"/);
  assert.match(js, /id:\s*"tips"/);
  assert.match(js, /id:\s*"events"/);
  assert.match(js, /withLang\(pageUrl\("video-tutoriales\.html"\), LANG\)/);
});

test("la subpágina de tutoriales usa banners y anclas únicas", () => {
  const html = read("pages/video-tutoriales.html");
  const css = read("css/style.css");
  assert.match(html, /id="learningPriority"/);
  assert.match(html, /id="tips"/);
  assert.match(html, /id="events"/);
  assert.equal((html.match(/id="tips"/g) || []).length, 1);
  assert.match(css, /\.banner-divider,\s*\.banner-subpage\s*\{[^}]*background-color:\s*#ccc/s);
  assert.match(css, /\.banner-divider,\s*\.banner-subpage\s*\{[^}]*color:\s*#3d3d3d/s);
});

test("las tarjetas de video tutorial se identifican de forma única", () => {
  const html = read("pages/video-tutoriales.html");
  assert.equal((html.match(/class="card-video"/g) || []).length, 10);
  const ids = [...html.matchAll(/id="(desc-video-[^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 10);
  assert.equal(new Set(ids).size, 10);
  const videos = [...html.matchAll(/data-youtube-id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(videos.length, 10);
  assert.equal(new Set(videos).size, 10);
});

test("las tarjetas no usan elementos video con paginas de YouTube", () => {
  const html = read("pages/video-tutoriales.html");
  assert.doesNotMatch(html, /<video[^>]*youtube\.com\/watch/s);
  assert.doesNotMatch(html, /<video[^>]*src=/s);
  assert.equal((html.match(/<video/gi) || []).length, 0);
});

test("cada tarjeta declara su video, miniatura y controles", () => {
  const html = read("pages/video-tutoriales.html");
  assert.equal((html.match(/class="card-video-media"/g) || []).length, 10);
  assert.equal((html.match(/class="card-video-thumb"/g) || []).length, 10);
  assert.equal((html.match(/class="card-video-play"/g) || []).length, 10);
  assert.equal((html.match(/class="card-video-sound"/g) || []).length, 10);
  assert.equal((html.match(/loading="lazy"/g) || []).length, 10);
  assert.equal((html.match(/i\.ytimg\.com\/vi\//g) || []).length, 10);
  assert.match(html, /class="text-video-learning" id="desc-video-p1"/);
});

test("las tarjetas se muestran de a dos por ancho y se apilan en movil", () => {
  const css = read("css/style.css");
  assert.match(css, /\.tutorials-content\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /\.tutorials-content\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /\.card-video\s*\{[^}]*display:\s*flex/s);
  assert.match(css, /\.card-video\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(css, /\.card-video\s*\{[^}]*border-radius:\s*var\(--button-radius\)/s);
  assert.match(css, /\.card-video-media\s*\{[^}]*aspect-ratio:\s*16 \/ 9/s);
  assert.match(css, /\.text-video-learning\s*\{[^}]*padding:\s*12px 14px 14px/s);
  /* Las dos tarjetas colapsan a una columna en tablet: por debajo de 768px
     quedarian demasiado estrechas. */
  assert.match(css, /@media\s*\(max-width:\s*768px\)\s*\{[^}]*\.tutorials-content\s*\{\s*grid-template-columns:\s*1fr/s);
});

test("el reproductor se crea bajo demanda y exige un clic para el audio", () => {
  const js = read("js/video-cards.js");
  assert.match(js, /https:\/\/www\.youtube\.com\/iframe_api/);
  assert.match(js, /autoplay:\s*1/);
  assert.match(js, /mute:\s*1/);
  assert.match(js, /playsinline:\s*1/);
  assert.match(js, /unMute\(\)/);
  assert.match(js, /setVolume\(100\)/);
  assert.match(js, /mouseenter/);
  assert.match(js, /mouseleave/);
  assert.match(js, /pauseVideo\(\)/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(js, /\(hover: hover\) and \(pointer: fine\)/);
});

test("el script de tarjetas se carga despues de i18n y de app", () => {
  const html = read("pages/video-tutoriales.html");
  const i18nPos = html.indexOf('src="../js/i18n.js"');
  const appPos = html.indexOf('src="../js/app.js"');
  const cardsPos = html.indexOf('src="../js/video-cards.js"');
  assert.ok(i18nPos >= 0 && appPos >= 0 && cardsPos >= 0);
  assert.ok(i18nPos < appPos, "i18n.js debe cargarse antes que app.js");
  assert.ok(appPos < cardsPos, "video-cards.js debe cargarse despues de app.js");
  assert.ok(fs.existsSync(path.join(root, "js/video-cards.js")));
});

test("las descripciones de las tarjetas se traducen con data-i18n-text", () => {
  const html = read("pages/video-tutoriales.html");
  const js = read("js/app.js");
  const i18n = readI18n(pageI18n.tutorials);
  assert.equal((html.match(/data-i18n-text="videoTutorial/g) || []).length, 10);
  assert.match(js, /function applyTexts\(\)/);
  assert.match(js, /querySelectorAll\("\[data-i18n-text\]"\)/);
  assert.match(js, /applyTexts\(\);/);
  const keys = [
    "videoTutorialPriority1", "videoTutorialPriority2", "videoTutorialPriority3",
    "videoTutorialTip1", "videoTutorialTip2", "videoTutorialTip3",
    "videoTutorialEvent1", "videoTutorialEvent2", "videoTutorialEvent3", "videoTutorialEvent4"
  ];
  for (const key of keys) {
    const found = i18n.match(new RegExp(`${key}:"[^"]+"`, "g")) || [];
    assert.equal(found.length, 12, key + " debe existir en los 12 idiomas");
  }
});

test("los encabezados de tutoriales se traducen con claves propias", () => {
  const html = read("pages/video-tutoriales.html");
  const i18n = readI18n(pageI18n.tutorials);
  assert.match(html, /id="learningPriority" data-i18n="tutorialLearningPriorityTitle"/);
  assert.match(html, /id="tips" data-i18n="tutorialTipsTitle"/);
  assert.match(html, /id="events" data-i18n="tutorialEventsTitle"/);
  for (const key of ["tutorialLearningPriorityTitle", "tutorialTipsTitle", "tutorialEventsTitle"]) {
    const found = i18n.match(new RegExp(`${key}:"[^"]+"`, "g")) || [];
    assert.equal(found.length, 12, key + " debe existir en los 12 idiomas");
  }
  assert.match(i18n, /tutorialLearningPriorityTitle:"Aprendizaje Prioritario"/);
  assert.match(i18n, /tutorialTipsTitle:"Dato Práctico"/);
  assert.match(i18n, /tutorialEventsTitle:"Eventos"/);
});

test("los botones de la portada conservan sus etiquetas originales", () => {
  const i18n = readI18n(pageI18n.home);
  assert.match(i18n, /learningPriority:"Prioritario"/);
  assert.match(i18n, /tips:"Tips"/);
  assert.match(i18n, /events:"Eventos"/);
});

test("el banner de subpágina comparte estilo con el divisor y ocupa todo el ancho", () => {
  const css = read("css/style.css");
  assert.match(css, /\.banner-divider,\s*\.banner-subpage\s*\{[^}]*padding:\s*12px 16px/s);
  assert.match(css, /\.banner-divider,\s*\.banner-subpage\s*\{[^}]*text-align:\s*center/s);
  assert.match(css, /\.banner-divider \.info-initial,\s*\.banner-subpage \.info-initial\s*\{[^}]*color:\s*var\(--scarlet\)/s);
  assert.match(css, /\.subpage-banner\s*\{[^}]*width:\s*100%/s);
  assert.doesNotMatch(css, /\.banner-subpage\s*\{[^}]*margin-left:\s*-/s);
  assert.doesNotMatch(css, /\.banner-subpage\s*\{[^}]*margin-right:\s*-/s);
});

test("el banner de subpágina usa un contenedor dedicado fuera del bloque informativo", () => {
  const html = read("pages/actividades-diarias.html");
  const css = read("css/style.css");
  assert.match(html, /<section class="subpage-banner">\s*<h3 class="subtitle-info banner-subpage"/);
  assert.match(css, /\.subpage-banner \.banner-subpage\s*\{[^}]*margin:\s*0/s);
  assert.match(css, /\.subpage-banner \+ \.block-content-info\s*\{[^}]*margin-top:\s*0/s);
  assert.doesNotMatch(html, /<section class="block-content-info">\s*<h2 class="subtitle-info banner-subpage"/);
});

test("la inicial escarlata del título de subpágina forma parte del flujo del texto y permite ajustar lineas", () => {
  const css = read("css/style.css");
  assert.match(css, /\.subpage-title-word\s*\{[^}]*display:\s*inline/s);
  assert.doesNotMatch(css, /\.subpage-title-word\s*\{[^}]*display:\s*inline-flex/s);
  assert.match(css, /\.subpage-title-word\s*\{[^}]*white-space:\s*normal/s);
  assert.match(css, /\.subpage-title-word\s*\{[^}]*overflow-wrap:\s*anywhere/s);
  assert.match(css, /\.hero-title-word\s*\{[^}]*align-items:\s*flex-start/s);
});

test("el título de subpágina usa el color gris claro solicitado", () => {
  const css = read("css/style.css");
  assert.match(css, /\.subpage-title\s*\{[^}]*color:\s*#adadad/s);
  assert.match(css, /#content\.subpage-content \.subpage-title\s*\{[^}]*color:\s*#565656/s);
});

test("todas las subpáginas usan el estándar de portada subpage-content", () => {
  const pages = [
    { file: "pages/actividades-diarias.html", theme: "subpage-daily", initial: "A" },
    { file: "pages/reino.html", theme: "subpage-kingdom", initial: "R" },
    { file: "pages/alliance.html", theme: "subpage-alliance", initial: "A" },
    { file: "pages/hero-upgrade.html", theme: "subpage-hero-upgrade", initial: "H" },
    { file: "pages/normas-uxm.html", theme: "subpage-rules", initial: "N" },
    { file: "pages/video-tutoriales.html", theme: "subpage-tutorials", initial: "V" },
    { file: "pages/estrategia.html", theme: "subpage-strategy", initial: "B" },
    { file: "pages/contact.html", theme: "subpage-contact", initial: "C" }
  ];

  for (const page of pages) {
    const html = read(page.file);
    assert.match(html, new RegExp(`<section class="subpage-content ${page.theme}" id="content">`));
    assert.match(html, /<div class="subpage">/);
    assert.match(html, /<h1 id="heroTitle" class="subpage-title">/);
    assert.match(html, /<span class="subpage-title-word">/);
    assert.match(html, new RegExp(`<span class="subpage-title-initial subpage-title-accent">${page.initial}</span>`));
    assert.doesNotMatch(html, /class="hero-title"/);
    assert.doesNotMatch(html, /subpage-cover/);
  }
});

test("la portada de subpágina usa fondo a ancho completo con capa de contraste", () => {
  const css = read("css/style.css");
  assert.match(css, /#content\.subpage-content\s*\{[^}]*max-width:\s*none/s);
  assert.match(css, /#content\.subpage-content\s*\{[^}]*width:\s*100%/s);
  assert.match(css, /#content\.subpage-content\s*\{[^}]*background-size:\s*cover/s);
  assert.match(css, /#content\.subpage-content::before\s*\{[^}]*content:\s*""/s);
});

test("cada subpágina asocia su fondo SVG temático", () => {
  const css = read("css/style.css");
  const themes = {
    "subpage-rules": "normas-uxm.svg",
    "subpage-daily": "actividades-diarias.svg",
    "subpage-kingdom": "reino.svg",
    "subpage-alliance": "allianza.svg",
    "subpage-tutorials": "video-tutoriales.svg",
    "subpage-strategy": "estrategia.svg",
    "subpage-contact": "contacto.svg"
  };

  for (const [theme, file] of Object.entries(themes)) {
    assert.match(css, new RegExp(`\\.${theme}\\s*\\{[^}]*background-image:\\s*url\\("\\.\\./media/subpages/${file}"\\)`, "s"));
    assert.ok(fs.existsSync(path.join(root, "media/subpages", file)), "debe existir " + file);
  }
});

test("el título de subpágina conserva la inicial escarlata al cambiar de idioma", () => {
  const js = read("js/app.js");
  const css = read("css/style.css");
  assert.match(js, /function setSubpageTitle\(el, title\)/);
  assert.match(js, /word\.className = "subpage-title-word"/);
  assert.match(js, /initial\.className = "subpage-title-initial subpage-title-accent"/);
  assert.match(js, /h1\.className\.indexOf\("subpage-title"\) >= 0/);
  assert.match(css, /\.hero-title-accent,\s*\.subpage-title-accent\s*\{[^}]*color:\s*var\(--scarlet\)/s);
});

test("los subtítulos informativos usan H2, Cinzel, inicial escarlata y sombra gris", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  const js = read("js/app.js");
  assert.doesNotMatch(html, /<h3 class="subtitle-info/);
  assert.ok((html.match(/<h2 class="subtitle-info/g) || []).length >= 4);
  assert.match(css, /\.subtitle-info\s*\{[^}]*font-family:\s*"Cinzel", Georgia, "Times New Roman", serif/s);
  assert.match(css, /\.subtitle-info\s*\{[^}]*text-shadow:[^}]*rgba\(33,\s*33,\s*33/s);
  assert.match(css, /\.subtitle-info \.info-initial\s*\{[^}]*color:\s*var\(--scarlet\)/s);
  assert.match(js, /querySelectorAll\("\.subtitle-info"\)/);
});

test("el bloque destacado comparte layout y usa fondo azul grisáceo", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  assert.match(html, /<section class="block-content-featured center-content extra-top-space">/);
  assert.match(css, /\.block-content-featured\s*\{[^}]*background-color:\s*#d3d3d3/s);
  assert.match(css, /\.block-content-featured\s*\{[^}]*color:\s*#ccc/s);
});

test("los bloques informativos se centran solo con center-content y usan padding responsive", () => {
  const css = read("css/style.css");
  assert.match(css, /\.block-content-info,\s*\.block-content-featured\s*\{[^}]*padding:\s*0 var\(--content-gutter\)/s);
  assert.match(css, /\.block-content-info,\s*\.block-content-featured\s*\{[^}]*text-align:\s*left/s);
  assert.match(css, /\.block-content-info\.center-content,\s*\.block-content-featured\.center-content\s*\{[^}]*text-align:\s*center/s);
});

test("actividades diarias incluye el calendario de batalla de supervivencia", () => {
  const html = read("pages/actividades-diarias.html");
  assert.match(html, /<div class="battle-content">[\s\S]*?<table class="bs-schedule">[\s\S]*?<tbody id="bs-body"><\/tbody>[\s\S]*?<\/div>/);
  assert.match(html, /id="bs-tzinfo"/);
});

test("la subpagina carga un unico script propio y su hoja de estilos", () => {
  const html = read("pages/actividades-diarias.html");

  assert.match(html, /<script src="\.\.\/js\/activities-daily\.js"><\/script>/);
  assert.match(html, /<link rel="stylesheet" href="\.\.\/css\/activities-daily\.css">/);

  /* Los scripts reemplazados no deben volver a referenciarse. */
  assert.doesNotMatch(html, /battle-survival-schedule\.js/);
  assert.doesNotMatch(html, /alliance-duel-schedule\.js/);

  /* No se incrusta codigo ni estilos en linea. */
  assert.doesNotMatch(html, /<script>\s*\(function \(\) \{/);
  assert.doesNotMatch(html, /ACTIVITIES\s*=\s*\[/);
  assert.doesNotMatch(html, /<style/);

  assert.ok(fs.existsSync(path.join(root, "js/activities-daily.js")));
  assert.ok(fs.existsSync(path.join(root, "css/activities-daily.css")));
});

test("estrategia carga su hoja de estilos propia después de la compartida", () => {
  const html = read("pages/estrategia.html");
  const sharedPos = html.indexOf('href="../css/style.css"');
  const strategyPos = html.indexOf('href="../css/estrategia.css"');

  assert.ok(sharedPos >= 0 && strategyPos >= 0);
  assert.ok(sharedPos < strategyPos, "estrategia.css debe cargarse después de style.css");
  assert.ok(fs.existsSync(path.join(root, "css/estrategia.css")));
});

test("los scripts de calendario sustituidos ya no existen", () => {
  assert.ok(!fs.existsSync(path.join(root, "js/battle-survival-schedule.js")));
  assert.ok(!fs.existsSync(path.join(root, "js/alliance-duel-schedule.js")));
});

test("el script se carga despues de i18n y de app", () => {
  const html = read("pages/actividades-diarias.html");
  const i18nPos = html.indexOf('src="../js/i18n.js"');
  const appPos = html.indexOf('src="../js/app.js"');
  const dailyPos = html.indexOf('src="../js/activities-daily.js"');
  assert.ok(i18nPos >= 0 && appPos >= 0 && dailyPos >= 0);
  assert.ok(i18nPos < appPos, "i18n.js debe cargarse antes que app.js");
  assert.ok(appPos < dailyPos, "activities-daily.js debe cargarse despues de app.js");
});

test("los estilos del calendario viven en su propia hoja y no se inyectan", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* El script ya no crea ni inyecta elementos de estilo. */
  assert.doesNotMatch(js, /var\s+CSS\s*=/);
  assert.doesNotMatch(js, /createElement\("style"\)/);
  assert.doesNotMatch(js, /styleSheet/);
  assert.doesNotMatch(js, /appendChild\(styleEl\)/);

  /* Las reglas se conservan en la hoja propia. */
  assert.match(css, /\.bs-wrap \{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /\.bs-schedule \{[^}]*min-width:\s*640px/s);
  assert.match(css, /\.bs-schedule \{[^}]*max-width:\s*900px/s);
  assert.match(css, /\.ad-wrap \{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /\.ad-item\.ad-open \.ad-item-body \{[^}]*display:\s*block/s);
  assert.match(css, /tr\.bs-current td \{[^}]*background:\s*#069726/s);
  assert.match(css, /\.ad-item\.ad-today\.ad-open \.ad-item-title \{[^}]*background:\s*#009922/s);
});

test("el calendario no declara subtitulo propio", () => {
  const html = read("pages/actividades-diarias.html");
  const js = read("js/activities-daily.js");
  assert.doesNotMatch(html, /bs-subtitle/);
  assert.doesNotMatch(js, /bs-subtitle/);
});

test("las traducciones del calendario viven en el archivo i18n de actividades", () => {
  const html = read("pages/actividades-diarias.html");
  const js = read("js/activities-daily.js");
  const i18n = readI18n(pageI18n.daily);
  assert.doesNotMatch(html, /var I18N\s*=\s*\{/);
  assert.doesNotMatch(js, /var I18N\s*=\s*\{/);
  assert.match(js, /window\.I18N/);
  assert.match(js, /T\.bsHeaders/);
  assert.match(js, /T\.bsPast/);
  assert.match(js, /T\.bsCurrent/);
  assert.match(js, /T\.bsNext/);
  const headers = i18n.match(/bsHeaders:\s*\[/g) || [];
  assert.equal(headers.length, 12);
  for (const key of ["bsPast", "bsCurrent", "bsNext"]) {
    const found = i18n.match(new RegExp(`${key}:\\s*"[^"]+"`, "g")) || [];
    assert.equal(found.length, 12, key + " debe existir en los 12 idiomas");
  }
});

test("los mensajes de supervivencia y de duelo de alianzas se traducen en todos los idiomas", () => {
  const html = read("pages/actividades-diarias.html");
  const i18n = readI18n(pageI18n.daily);

  assert.match(html, /id="survivalMessage" data-i18n-text="survivalMessage"/);
  assert.match(html, /id="allianceMessage" data-i18n-text="allianceMessage"/);
  for (const key of ["survivalMessage", "allianceMessage"]) {
    const matches = i18n.match(new RegExp(`${key}:\\s*"[^"]+"`, "g")) || [];
    assert.equal(matches.length, 12, key + " debe existir en los 12 idiomas");
  }
  assert.match(i18n, /survivalMessage:\s*"Ciclo automático de actividades, calculado según el horario del navegador web, indicando el tiempo transcurrido del evento actual y cuanto falta para terminar\."/);
  assert.match(i18n, /allianceMessage:\s*"Listado de actividades basadas en el Duelo de Alianzas, te permitirá realizar las actividades del dia actual y futuro/);
});

test("los titulos del duelo de alianzas muestran el reset local en formato YYYY.MM.DD HH:mm", () => {
  const js = read("js/activities-daily.js");

  assert.match(js, /function phaseTitle\(noday\)/);
  assert.match(js, /function resetTitle\(resetMs\)/);
  assert.match(js, /var reset = new Date\(resetMs\)/);
  assert.match(js, /return pad\(reset\.getUTCFullYear\(\)\) \+ "\." \+ pad\(reset\.getMonth\(\) \+ 1\) \+ "\." \+ pad\(reset\.getDate\(\)\) \+ " " \+/);
  assert.match(js, /pad\(reset\.getHours\(\)\) \+ ":" \+ pad\(reset\.getMinutes\(\)\)/);
  assert.match(js, /var resetMs = startDayMs \+ k \* 86400000 \+ SRC_TO_UTC_MS/);
  assert.match(js, /phase\.className = "ad-title-phase"/);
  assert.match(js, /phase\.textContent = phaseTitle\(noday\)/);
  assert.match(js, /phaseCounter\.className = "ad-countdown"/);
  assert.match(js, /phaseCounter\.textContent = phaseCountdown\(nowSec\)/);
  assert.match(js, /currentPhaseEl = phaseCounter/);
  assert.match(js, /reset\.className = "ad-title-reset"/);
  assert.match(js, /reset\.textContent = resetTitle\(resetMs\)/);
  assert.doesNotMatch(js, /dayTitle\(noday\) \+ " · " \+ DAY_ABBR\[noday\]/);
});

test("el titulo del duelo de alianzas alinea la fase a la izquierda y el reset a la derecha", () => {
  const css = read("css/activities-daily.css");

  assert.match(css, /\.ad-item-title \{[^}]*display:\s*flex/s);
  assert.match(css, /\.ad-item-title \{[^}]*align-items:\s*center/s);
  assert.match(css, /\.ad-title-phase \{[^}]*text-align:\s*left/s);
  assert.match(css, /\.ad-title-reset \{[^}]*margin-left:\s*auto/s);
  assert.match(css, /\.ad-title-reset \{[^}]*font-size:\s*0\.75rem/s);
  assert.match(css, /\.ad-title-reset \{[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.ad-arrow \{[^}]*flex:\s*0 0 auto/s);
});

test("solo el contador de fase usa color propio y el titulo mantiene el gris claro", () => {
  const css = read("css/activities-daily.css");
  const js = read("js/activities-daily.js");

  assert.match(css, /\.ad-title-phase \{[^}]*text-align:\s*left/s);
  assert.match(css, /\.ad-countdown \{[^}]*color:\s*#ffffffad/s);
  assert.match(css, /\.ad-countdown \{[^}]*font-size:\s*1rem/s);
  assert.match(css, /\.ad-countdown \{[^}]*font-family:\s*"JetBrainsMono"/s);
  assert.doesNotMatch(css, /\.ad-countdown \{[^}]*color:\s*#ffffffad[^}]*#ffffffad/s);

  /* El contador se monta en su propio nodo y se actualiza sin rehacer el titulo. */
  assert.match(js, /phaseCounter\.className = "ad-countdown"/);
  assert.match(js, /currentPhaseEl\.textContent = phaseCountdown\(nowSec\)/);
  assert.doesNotMatch(js, /currentPhaseEl\.textContent = phaseTitle\(lastDay\)/);
});

test("las dos tablas usan la fuente compartida del sitio y conservan las negritas", () => {
  const css = read("css/activities-daily.css");
  const styleCss = read("css/style.css");

  /* La fuente se sirve de forma local, sin depender de la red. */
  assert.match(css, /@font-face \{[^}]*font-family:\s*"JetBrainsMono"/s);
  assert.match(css, /@font-face \{[^}]*font-style:\s*thin[^}]*font-weight:\s*100/s);
  assert.match(css, /@font-face \{[^}]*src:\s*url\("\.\.\/media\/fonts\/JetBrainsMono-Thin\.woff2"\) format\("woff2"\)/s);

  /* Las tablas comparten la fuente legible definida en la hoja comun. */
  assert.match(styleCss, /--table-font:\s*system-ui, -apple-system, "Segoe UI", sans-serif/);
  assert.match(css, /\.bs-schedule \{[^}]*font-family:\s*var\(--table-font\)/s);
  assert.match(css, /\.ad-schedule \{[^}]*font-family:\s*var\(--table-font\)/s);
  assert.match(css, /\.bs-schedule \{[^}]*font-variant-numeric:\s*tabular-nums/s);
  assert.match(css, /\.ad-schedule \{[^}]*font-variant-numeric:\s*tabular-nums/s);
  assert.doesNotMatch(css, /\.bs-schedule \{[^}]*Roboto/s);
  assert.doesNotMatch(css, /\.ad-schedule \{[^}]*Roboto/s);

  /* Las negritas existentes se mantienen. */
  assert.match(css, /\.bs-schedule th \{[^}]*font-weight:\s*700/s);
  assert.match(css, /\.ad-schedule th \{[^}]*font-weight:\s*700/s);
  assert.match(css, /\.bs-event \{[^}]*font-weight:\s*700/s);
  assert.match(css, /\.ad-event \{[^}]*font-weight:\s*700/s);
});

test("la tabla del calendario conserva el comportamiento responsivo original", () => {
  const css = read("css/style.css");
  const dailyCss = read("css/activities-daily.css");
  const js = read("js/activities-daily.js");

  assert.doesNotMatch(css, /\.battle-content \.bs-schedule\s*\{/);
  assert.doesNotMatch(dailyCss, /\.battle-content \.bs-schedule\s*\{/);
  assert.doesNotMatch(js, /max-width:\s*none/);
  assert.match(dailyCss, /\.bs-schedule \{[^}]*min-width:\s*640px/s);
  assert.match(dailyCss, /\.bs-schedule \{[^}]*max-width:\s*900px/s);
  assert.match(dailyCss, /\.bs-wrap \{[^}]*overflow-x:\s*auto/s);
});

test("el encabezado del cronograma de batalla se traduce en todos los idiomas", () => {
  const html = read("pages/actividades-diarias.html");
  const js = read("js/app.js");
  const i18n = readI18n(pageI18n.daily);
  assert.match(html, /data-i18n="scheduleBattleSurvival"/);
  assert.match(html, />Cronograma Batalla Supervivencia<\/h3>/);
  assert.match(js, /function applySectionTitles\(\)/);
  assert.match(js, /querySelectorAll\("\[data-i18n\]"\)/);
  assert.match(js, /setSectionTitle\(heading, T\[key\]\)/);
  assert.match(js, /applySectionTitles\(\);/);
  assert.match(js, /initial\.className = "info-initial"/);
  const matches = i18n.match(/scheduleBattleSurvival:\s*"[^"]+"/g) || [];
  assert.equal(matches.length, 12);
  assert.match(i18n, /scheduleBattleSurvival:\s*"Cronograma Batalla Supervivencia"/);
});

test("actividades diarias incluye el calendario de duelo de alianzas sin informacion de zona horaria", () => {
  const html = read("pages/actividades-diarias.html");
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  assert.match(html, /<div class="duel-alliance-content">[\s\S]*?<div id="ad-lists" class="duel-alliance-table"><\/div>[\s\S]*?<\/div>/);
  assert.doesNotMatch(html, /id="ad-tzinfo"/);
  assert.doesNotMatch(js, /ad-tzinfo/);
  assert.doesNotMatch(css, /#ad-tzinfo/);
});

test("el duelo de alianzas vincula sus tareas con los horarios de battle survival", () => {
  const js = read("js/activities-daily.js");

  assert.match(js, /a && a\.codebs/);
  assert.match(js, /slotsByCodebs/);
  assert.match(js, /function linkedCounterState\(codebs, noday, nowSec\)/);
  assert.match(js, /var allDaySlots = slotsByDay\[noday\] \|\| \[\]/);
  assert.match(js, /var endSec = s \+ 1 < allDaySlots\.length \? allDaySlots\[s \+ 1\]\.sec : 86400/);
  assert.match(js, /allDaySlots\[s\]\.codebs === codebs && nowSec >= allDaySlots\[s\]\.sec && nowSec < endSec/);
  assert.match(js, /"T-"/);
  assert.match(js, /"\+ "/);
  assert.match(js, /var FINISHED_LABEL = "--:--:--"/);
  assert.match(js, /pad\(loc\.getUTCMonth\(\) \+ 1\) \+ "\/" \+ pad\(loc\.getUTCDate\(\)\)/);
  assert.match(js, /var nowSec = origin\.getUTCHours\(\) \* 3600 \+ origin\.getUTCMinutes\(\) \* 60 \+ origin\.getUTCSeconds\(\)/);
  assert.doesNotMatch(js, /ad-past/);
});

test("el contador del duelo de alianzas usa server_time con server_duration", () => {
  const js = read("js/activities-daily.js");

  /* La hora propia del servidor tiene prioridad sobre el vinculo codebs. */
  assert.match(js, /function parseClock\(value\)/);
  assert.match(js, /function serverCounterState\(serverTime, serverDuration, nowSec\)/);
  assert.match(js, /if \(nowSec < startSec\)/);
  assert.match(js, /if \(nowSec < endSec\)/);
  assert.match(js, /return \{ state: STATE_FINISHED, text: FINISHED_LABEL \};/);
  assert.match(js, /if \(offset === 0 && r\.server_time\)/);
  assert.match(js, /serverCounterState\(r\.server_time, r\.server_duration, nowSec\)/);

  /* El tick mantiene el mismo estado para las filas con hora propia. */
  assert.match(js, /serverCounterState\(counter\.serverTime, counter\.serverDuration, nowSec\)/);
  assert.match(js, /counter\.td\.textContent = result\.text/);
});

test("los datos de los cronogramas viven en el script unificado y no dependen de red", () => {
  const js = read("js/activities-daily.js");

  assert.doesNotMatch(js, /\bfetch\s*\(/);
  assert.doesNotMatch(js, /XMLHttpRequest/);
  assert.doesNotMatch(js, /var I18N\s*=\s*\{/);
  assert.doesNotMatch(js, /document\.title\s*=/);
  assert.doesNotMatch(js, /document\.documentElement\.lang\s*=/);
  assert.match(js, /window\.I18N/);
  assert.match(js, /T\.adHeaders/);

  /* Los datos obsoletos de db no se cargan ni se leen. */
  assert.doesNotMatch(js, /db\//);
  assert.doesNotMatch(js, /\.json/);
});

test("las variables de datos son la fuente de verdad y estan completas", () => {
  const js = read("js/activities-daily.js");

  const readArray = (name) => {
    const start = js.indexOf("var " + name + " = [");
    assert.notEqual(start, -1, name + " debe estar declarado");
    const end = js.indexOf("\n  ];", start);
    const body = js.slice(start + ("var " + name + " = ").length, end).replace(/,\s*$/, "");
    return JSON.parse(body + "]");
  };

  const activities = readArray("ACTIVITIES");
  const calendar = readArray("CALENDAR");
  const activityCode = readArray("ACTIVITY_CODE");
  const eventCode = readArray("EVENT_CODE");
  const phases = readArray("PHASES");
  const daily = readArray("DAILY");

  assert.equal(activities.length, 6);
  assert.equal(calendar.length, 42);
  assert.ok(activityCode.length > 0);
  assert.equal(eventCode.length, 9);
  assert.equal(phases.length, 7);
  assert.equal(daily.length, 7);

  /* Cada variable se declara una sola vez. */
  for (const name of ["ACTIVITIES", "CALENDAR", "ACTIVITY_CODE", "EVENT_CODE", "PHASES", "DAILY"]) {
    const found = js.match(new RegExp("var " + name + " =", "g")) || [];
    assert.equal(found.length, 1, name + " debe declararse una sola vez");
  }

  /* Los textos de actividad no se duplican en ACTIVITY_CODE. */
  assert.ok(activityCode.every((a) => !("objective" in a)));
  assert.ok(activityCode.every((a) => !("resource" in a)));

  /* La programacion diaria se agrupa por dia: cada dia declara su fase
     y la lista de eventos, sin repetir el dia ni la fase en cada tarea.
     Cada evento declara su codigo y la lista de tareas que le pertenecen,
     de modo que el evento tampoco se repite en cada tarea. */
  for (const day of daily) {
    assert.ok(Number.isInteger(day.noday), "cada dia debe declarar noday");
    assert.ok(day.noday >= 0 && day.noday <= 6, "noday " + day.noday + " debe ser un dia valido");
    assert.equal(typeof day.phase, "string", "cada dia debe declarar phase");
    assert.ok(Array.isArray(day.events), "cada dia debe declarar events");
    assert.ok(day.events.length > 0, "el dia " + day.noday + " debe tener eventos");
    const dayEvents = new Set();
    for (const event of day.events) {
      assert.equal(typeof event.event, "string", "cada evento debe declarar event");
      assert.ok(!dayEvents.has(event.event), "el dia " + day.noday + " no debe repetir el evento " + event.event);
      dayEvents.add(event.event);
      assert.ok(Array.isArray(event.tasks), "cada evento debe declarar tasks");
      assert.ok(event.tasks.length > 0, "el evento " + event.event + " debe tener tareas");
      for (const task of event.tasks) {
        assert.ok(!("noday" in task), "las tareas no repiten noday");
        assert.ok(!("day" in task), "las tareas no repiten day");
        assert.ok(!("phase" in task), "las tareas no repiten phase");
        assert.ok(!("event" in task), "las tareas no repiten event");
      }
    }
  }

  /* No se repiten los dias dentro de la programacion. */
  assert.equal(new Set(daily.map((d) => d.noday)).size, daily.length, "cada dia aparece una sola vez");
});

test("los datos de los cronogramas mantienen su integridad referencial", () => {
  const js = read("js/activities-daily.js");

  const readArray = (name) => {
    const start = js.indexOf("var " + name + " = [");
    assert.notEqual(start, -1, name + " debe estar declarado");
    const end = js.indexOf("\n  ];", start);
    const body = js.slice(start + ("var " + name + " = ").length, end).replace(/,\s*$/, "");
    return JSON.parse(body + "]");
  };

  const activities = readArray("ACTIVITIES");
  const calendar = readArray("CALENDAR");
  const activityCode = readArray("ACTIVITY_CODE");
  const eventCode = readArray("EVENT_CODE");
  const phases = readArray("PHASES");
  const daily = readArray("DAILY");

  /* Aplana la programacion diaria con la misma forma que usa el render. */
  const dailyRows = [];
  for (const day of daily) {
    for (const event of day.events) {
      for (const task of event.tasks) {
        dailyRows.push({ noday: day.noday, phase: day.phase, event: event.event, ...task });
      }
    }
  }

  const activityCodes = new Set(activities.map((a) => a.codebs));
  const codedActivities = new Set(activityCode.map((a) => a.code));
  const events = new Set(eventCode.map((e) => e.event));
  const phaseIds = new Set(phases.map((p) => p.phase));

  /* Cada slot del calendario apunta a una actividad existente. */
  for (const slot of calendar) {
    assert.ok(activityCodes.has(slot.codebs), "codet " + slot.codet + " debe existir en ACTIVITIES");
  }

  /* La vinculacion con Battle Survival solo usa codigos existentes. */
  for (const activity of activityCode) {
    assert.ok("codebs" in activity, activity.code + " debe declarar codebs");
    assert.ok(!activity.codebs || activityCodes.has(activity.codebs), activity.code + " debe usar un codebs valido");
  }

  /* Cada tarea diaria apunta a una actividad codificada y a un evento existente. */
  for (const row of dailyRows) {
    assert.ok(codedActivities.has(row.code_task), "code_task " + row.code_task + " debe existir en ACTIVITY_CODE");
    assert.ok(events.has(row.event), "event " + row.event + " debe existir en EVENT_CODE");
  }

  /* Las fases usadas por el calendario diario existen en PHASES. */
  for (const day of daily) {
    if (!day.phase) continue;
    const normalized = day.phase.replace(/^PH/, "P");
    assert.ok(phaseIds.has(normalized), "fase " + day.phase + " debe existir en PHASES");
  }

  /* El calendario cubre los siete dias con seis slots por dia. */
  const perDay = {};
  for (const slot of calendar) perDay[slot.noday] = (perDay[slot.noday] || 0) + 1;
  assert.equal(Object.keys(perDay).length, 7);
  for (const day of Object.keys(perDay)) assert.equal(perDay[day], 6, "noday " + day + " debe tener 6 slots");

  /* Toda hora propia del servidor declara su duracion en formato hh:mm:ss. */
  const clock = /^([0-9]{2}):([0-9]{2}):([0-9]{2})$/;
  const serverRows = dailyRows.filter((row) => row.server_time);
  assert.ok(serverRows.length > 0);
  for (const row of serverRows) {
    assert.match(row.server_time, clock, "server_time de " + row.code_task + " debe usar hh:mm:ss");
    assert.match(row.server_duration, clock, "server_duration de " + row.code_task + " debe usar hh:mm:ss");
    const [, , m, s] = clock.exec(row.server_duration);
    assert.ok(+m < 60 && +s < 60, "server_duration de " + row.code_task + " debe ser una hora valida");
  }
});

test("los iconos de actividad admiten las extensiones png y webp", () => {
  const js = read("js/activities-daily.js");
  const fs = require("node:fs");
  const path = require("node:path");

  const match = js.match(/var ACTIVITY_CODE = (\[[\s\S]*?\n  \]);/);
  const context = {};
  vm.createContext(context);
  vm.runInContext("var ACTIVITY_CODE = " + match[1], context);

  const allowed = [".png", ".webp"];
  const seen = new Set();

  for (const activity of context.ACTIVITY_CODE) {
    if (!activity.icon) continue;

    /* El icono puede declarar su extension o heredarla por defecto. */
    const lower = activity.icon.toLowerCase();
    const declared = allowed.find((item) => lower.endsWith(item));
    const file = declared ? activity.icon : activity.icon + ".png";
    assert.ok(
      allowed.some((item) => file.toLowerCase().endsWith(item)),
      activity.code + " debe resolverse a una extension " + allowed.join(" o ")
    );

    /* El archivo del icono existe en media/glyph. */
    assert.ok(
      fs.existsSync(path.join(root, "media", "glyph", file)),
      activity.code + " debe tener su icono en media/glyph (" + file + ")"
    );

    seen.add(declared ? declared : ".png");
  }

  /* El sitio declara el soporte de las dos extensiones. */
  assert.match(js, /var ICON_EXTENSIONS = \["\.png", "\.webp"\]/);
  assert.match(js, /var ICON_DEFAULT_EXT = "\.png"/);
  assert.match(js, /function iconPath\(icon\)/);

  /* Hay al menos un icono en cada extension admitida. */
  assert.ok(seen.has(".png"), "debe existir al menos un icono png");
  assert.ok(seen.has(".webp"), "debe existir al menos un icono webp");
});

test("los horarios de los datos siguen expresados en UTC-2", () => {
  const js = read("js/activities-daily.js");
  assert.match(js, /var SRC_TO_UTC_MS = 2 \* 3600 \* 1000/);
});

test("el encabezado y las tablas del duelo de alianzas se traducen en todos los idiomas", () => {
  const html = read("pages/actividades-diarias.html");
  const i18n = loadI18n("js/i18n.js", pageI18n.daily);

  assert.match(html, /id="textAD" data-i18n="scheduleAllianceDuel"/);
  assert.match(html, />Duelo de Alianzas<\/h3>/);

  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];
  for (const language of languages) {
    const texts = i18n[language];
    assert.equal(typeof texts.scheduleAllianceDuel, "string", language);
    assert.ok(Array.isArray(texts.adHeaders), language + " debe declarar adHeaders como array");
    assert.equal(texts.adHeaders.length, 5, language);
    assert.ok(texts.adHeaders[0] && texts.adHeaders[2] && texts.adHeaders[3] && texts.adHeaders[4], language);
    assert.equal(texts.adHeaders[1], "", language);
    assert.equal(typeof texts.adPointsNote, "string", language + " debe declarar adPointsNote");
  }
  assert.equal(i18n.es.scheduleAllianceDuel, "Duelo de Alianzas");
  assert.deepEqual([...i18n.es.adHeaders], ["Contador", "", "Tarea", "Recurso", "Evento"]);

  /* La columna de fase se retiro de la tabla. */
  for (const language of languages) assert.ok(!i18n[language].adHeaders.includes("Fase"), language);
});

test("los encabezados del duelo de alianzas tienen cinco columnas en los 12 idiomas", () => {
  const i18n = loadI18n("js/i18n.js", pageI18n.daily);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  for (const language of languages) {
    const values = i18n[language].adHeaders;
    assert.ok(Array.isArray(values), language + " debe declarar adHeaders");
    assert.equal(values.length, 5, language + ": adHeaders debe tener cinco columnas");

    /* Contador, Tarea, Recurso y Evento llevan texto; la de imagen va vacia. */
    assert.notEqual(values[0], "");
    assert.equal(values[1], "");
    assert.notEqual(values[2], "");
    assert.notEqual(values[3], "");
    assert.notEqual(values[4], "");
  }

  /* La columna de Puntos se integro en la celda de Tarea. */
  for (const language of languages) assert.ok(!i18n[language].adHeaders.includes("Puntos"), language);
});

test("la tabla del duelo de alianzas usa cinco columnas con la imagen de la tarea", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* Orden de las columnas: hora, icono, tarea, recurso, evento. */
  assert.match(js, /appendCell\(tr, timeTxt, "ad-time"\)/);
  assert.match(js, /appendIconCell\(tr, "ad-task-icon", r\.code_task\)/);
  assert.match(js, /var taskCell = appendCell\(tr, objectiveText, "ad-objective"\)/);
  assert.match(js, /appendCell\(tr, a \? activityText\(r\.code_task, "resource"\) : "", "ad-resource"\)/);
  assert.match(js, /appendCell\(tr, eventLabel\(r\), "ad-event"\)/);

  /* Los puntos ya no ocupan una columna propia. */
  assert.doesNotMatch(js, /"ad-point"/);
  assert.doesNotMatch(js, /ad-col-point/);
  assert.doesNotMatch(css, /\.ad-col-point/);

  /* La columna reservada para los iconos de recurso ya no se renderiza. */
  assert.doesNotMatch(js, /ad-resource-icon/);
  assert.doesNotMatch(css, /\.ad-resource-icon/);

  /* La fase ya no se renderiza. */
  assert.doesNotMatch(js, /ad-phase/);
  assert.doesNotMatch(css, /\.ad-phase/);

  /* El recurso se toma de la traduccion con respaldo canonico en español. */
  assert.match(js, /activityText\(r\.code_task, "resource"\)/);
});

test("los puntos se integran en la columna Tarea con la nota minima", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");
  const html = read("pages/actividades-diarias.html");
  const i18n = loadI18n("js/i18n.js", pageI18n.daily);

  /* Signo "+", un decimal y separador de miles "'" agregado al renderizar.
     El dato fuente se almacena sin separadores. */
  assert.match(js, /function formatPoint\(value\)/);
  assert.match(js, /if \(!\/\^\[\+\-\]\?\\d\+\(\\\.\\d\+\)\?\$\/\.test\(raw\)\) return "";/);
  assert.match(js, /var parts = Math\.abs\(num\)\.toFixed\(1\)\.split\("\."\)/);
  assert.match(js, new RegExp("parts\\[0\\] = parts\\[0\\]\\.replace\\(/\\\\B\\(\\?=\\(\\\\d\\{3\\}\\)\\+\\(\\?!\\\\d\\)\\)/g, \"'\"\\)"));
  assert.match(js, /return sign \+ parts\.join\("\."\)/);

  /* El dato fuente ya no lleva separador de miles ni signo. */
  assert.doesNotMatch(js, new RegExp("raw\\.replace\\(/'/g"));

  /* El punto se anade al final de la celda de Tarea y ocupa su propio
     bloque, alineado a la derecha. */
  assert.match(js, /pointEl\.className = "ad-task-point"/);
  assert.match(js, /taskCell\.appendChild\(pointEl\)/);
  assert.match(js, /taskCell\.classList\.add\("ad-has-point"\)/);
  assert.match(css, /\.ad-objective \{[^}]*position:\s*relative/s);
  assert.match(css, /\.ad-task-point \{[^}]*position:\s*relative[^}]*width:\s*100%[^}]*text-align:\s*right/s);
  assert.match(css, /\.ad-task-point \{[^}]*color:\s*#4d7799[^}]*font-weight:\s*100[^}]*font-size:\s*0\.6rem/s);

  /* La nota referencial se muestra una sola vez, bajo las tablas. */
  assert.match(html, /class="ad-points-note"[^>]*data-i18n-text="adPointsNote"/);
  assert.match(css, /\.ad-points-note \{[^}]*font-size:\s*0\.8rem/s);
  assert.equal(
    i18n.es.adPointsNote,
    "Los Puntos mostrados son referencia a un jugador con VIP 9 e Investigación del Duelo de Alianza en , estos aumentaran, según tu nivel de investigación en el Duelo de Alianza."
  );
  for (const language of ["en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"]) {
    assert.equal(typeof i18n[language].adPointsNote, "string", language);
  }
});

test("el grupo Battle Survival escribe la actividad en curso y las que quedan del dia", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* Solo las actividades cuyo codigo empieza por BS se agregan. */
  assert.match(js, /var BS_CODE_PREFIX = "BS"/);
  assert.match(js, /a\.code\.indexOf\(BS_CODE_PREFIX\) === 0/);

  /* Una sola funcion escribe la actividad BS en curso, las OFF del dia y
     las del dia siguiente. */
  assert.match(js, /function buildBattleTaskRows\(noday, nowSec, startDayMs\)/);
  assert.match(js, /var currentAct = currentSlot \? bsByCodebs\[currentSlot\.codebs\] : null/);

  /* Las franjas pendientes se calculan por dia, sin un numero fijo. */
  assert.match(js, /function remainingDaySlots\(noday, nowSec\)/);
  assert.match(js, /function daySlots\(noday, currentNoday\)/);
  assert.doesNotMatch(js, /OFF_VISIBLE_COUNT/);
  assert.doesNotMatch(js, /function nextScheduleSlots/);

  /* El grupo de Battle Survival ocupa un cuerpo propio, dentro del
     recorrido de grupos y con su evento declarado. */
  assert.match(js, /var body = document\.createElement\("tbody"\)/);
  assert.match(js, /body\.className = "ad-event-body"/);
  assert.match(js, /body\.className \+= " ad-battle-body"/);
  assert.match(js, /battleBodyEl = body/);
  assert.match(js, /nextBattleBodyEl = body/);

  /* Las filas se escriben siempre: no hay logica de ocultacion. */
  assert.doesNotMatch(js, /ad-bs-hidden/);
  assert.doesNotMatch(js, /function applyBsVisibility/);
  assert.doesNotMatch(js, /function applyOffVisibility/);
  assert.doesNotMatch(css, /ad-bs-hidden/);
});

test("el consejo de tiempo de entrenamiento se integra en la tarea DYSOLDIER", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");
  const i18n = loadI18n("js/i18n.js", pageI18n.daily);

  /* La proxima SOLDIER se busca despues de la franja en curso, con una
     busqueda circular que cubre el cruce de semana. */
  assert.match(js, /function nextTrainSlot\(noday, nowSec\)/);
  assert.match(js, /var TRAIN_CODEBS = "SOLDIER"/);
  assert.match(js, /var TRAIN_OPTIMAL_DURATION = 3 \* 3600/);

  /* El entrenamiento optimo dura tres horas desde el inicio de la proxima
     SOLDIER. */
  assert.match(js, /endSec: startSec \+ TRAIN_OPTIMAL_DURATION/);

  /* La actividad que declara el consejo es la tarea de Consejo Diario
     DYSOLDIER, no una fila propia de Battle Survival. */
  assert.match(js, /var TRAINING_CODE = "DYSOLDIER"/);
  assert.doesNotMatch(js, /adviceRowEl/);

  /* La fila se marca con la clase del consejo. */
  assert.match(js, /function trainingAdviceRow\(noday, trainEndSec\)/);
  assert.match(js, /tr\.classList\.add\(TRAINING_ADVICE_CLASS\)/);

  /* El texto de la tarea se compone con nodos propios para el tiempo y para
     la hora de termino. */
  assert.match(js, /function appendTrainingAdviceText\(cell, template, trainEndSec, nowSec, startDayMs, noday\)/);
  assert.match(js, /timeEl\.className = "ad-training-advice-time"/);
  assert.match(js, /timeEl\.textContent = fmtCounter\(trainEndSec - nowSec\)/);
  assert.match(js, /endEl\.className = "ad-countdown-end"/);

  /* La hora de termino del entrenamiento optimo, con la bandera y el
     formato HH:MM. */
  assert.match(js, /function trainingAdviceEndText\(trainEndSec, startDayMs\)/);
  assert.match(js, /BS_FINISH_ICON \+ " " \+ fmtEndTime\(startDayMs, trainEndSec\)/);

  /* Se actualiza en cada tick. */
  assert.match(js, /counter\.timeEl\.textContent = fmtCounter\(trainLeft\)/);
  assert.match(js, /counter\.endEl\.textContent = trainingAdviceEndText\(counter\.trainEndSec, counter\.startDayMs\)/);

  /* La plantilla declara los dos marcadores en los doce idiomas. */
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];
  for (const language of languages) {
    const activity = i18n[language].adActivities.DYSOLDIER;
    assert.ok(activity, language + " debe declarar la actividad DYSOLDIER");
    assert.ok(activity.objective.includes("{train-time}"), language + " debe declarar el marcador {train-time}");
    assert.ok(activity.objective.includes("{countdown-end}"), language + " debe declarar el marcador {countdown-end}");
    /* La redaccion propagada empieza por el marcador del tiempo de entrenamiento. */
    assert.ok(activity.objective.startsWith("{train-time}"), language + " debe empezar por {train-time}");
    assert.ok(activity.resource.length > 0, language + " debe declarar el recurso");
    /* Los dias futuros usan la redaccion estatica, sin marcadores. */
    assert.ok(activity.staticObjective.length > 0, language + " debe declarar la redaccion estatica");
    assert.ok(!activity.staticObjective.includes("{train-time}"), language + " la redaccion estatica no lleva {train-time}");
    assert.ok(!activity.staticObjective.includes("{countdown-end}"), language + " la redaccion estatica no lleva {countdown-end}");
  }

  /* La redaccion canonica en español es la acordada. */
  assert.equal(
    i18n.es.adActivities.DYSOLDIER.objective,
    "{train-time} Hrs es el Tiempo de Entrenamiento Optimo T6/T7 [ Próxima Batalla de Supervivencia {countdown-end} ]"
  );
  assert.equal(
    i18n.es.adActivities.DYSOLDIER.staticObjective,
    "Entrena Soldados T6 o T7; Promover el Día de Preparación de Guerra"
  );
  assert.equal(i18n.es.adActivities.DYSOLDIER.resource, "Soldado T7");

  /* El formato antiguo desaparece del codigo y de los estilos. */
  assert.doesNotMatch(js, /fmtTrainTime/);
  assert.doesNotMatch(js, /TRAIN_LABEL/);
  assert.doesNotMatch(js, /ad-training-time/);
  assert.doesNotMatch(css, /ad-training-time/);

  /* Estilo propio del valor del tiempo. */
  assert.match(css, /\.ad-training-advice-time \{[^}]*color:\s*#df1b1b[^}]*font-weight:\s*700/s);
  assert.match(css, /\.ad-training-advice > td\.ad-objective \{[^}]*font-weight:\s*100/s);

  /* La hora de termino se muestra en linea dentro de la frase. */
  assert.match(css, /\.ad-training-advice \.ad-objective \.ad-countdown-end \{[^}]*display:\s*inline/s);
});

test("el encabezado y el separador del dia actual usan el verde de batalla", () => {
  const css = read("css/activities-daily.css");

  /* El dia actual pinta el encabezado y el separador con #1d6e12. */
  assert.match(css, /\.ad-item\.ad-today \.ad-schedule thead th \{[^}]*background:\s*#1d6e12[^}]*border-bottom-color:\s*#1d6e12/s);
  assert.match(css, /\.ad-item\.ad-today \.ad-schedule tr\.ad-event-separator > td \{[^}]*border-bottom-color:\s*#1d6e12/s);

  /* Las reglas generales conservan el color #4d7799. */
  assert.match(css, /\.ad-schedule th \{[^}]*background:\s*var\(--table-header-bg\)/s);
  assert.match(css, /\.ad-schedule tbody tr\.ad-event-separator td \{[^}]*border-bottom:\s*2px solid #4d7799/s);

  /* El color de fondo del encabezado es el compartido por todas las tablas.
     La variable --table-header-bg referencia --steel-blue-500, cuyo valor
     literal es #4d7799. */
  const styleCss = read("css/style.css");
  assert.match(styleCss, /--steel-blue-500:\s*#4d7799/);
  assert.match(styleCss, /--table-header-bg:\s*var\(--steel-blue-500\)/);
});

test("el grupo Battle Survival se separa con la clase de separador de eventos", () => {
  const js = read("js/activities-daily.js");

  /* El separador se asigna a la ultima fila de cada cuerpo que tiene
     otro grupo detras, de forma generica para todos los grupos. */
  assert.match(js, /bodies\.forEach\(function \(body, index\) \{/);
  assert.match(js, /if \(index >= bodies\.length - 1\) return/);
  assert.match(js, /lastRow\.className \+= " ad-event-separator"/);
});

test("el contador BS muestra la hora de termino y el restante en la columna Recurso", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* El estado vinculado expone el tiempo restante de la duracion. */
  assert.match(js, /remainingSec: LINKED_DEFAULT_DURATION - elapsed/);

  /* El restante solo es visible durante la ultima hora de la franja. */
  assert.match(js, /var BS_REMAINING_VISIBLE_SEC = 3600/);
  assert.match(js, /function bsRemainingText\(state, remainingSec\)/);
  assert.match(js, /if \(remainingSec >= BS_REMAINING_VISIBLE_SEC\) return ""/);

  /* El contador BS se compone del tiempo transcurrido y de la hora de
     termino, con su propia clase. */
  assert.match(js, /elapsedEl\.className = "ad-bs-elapsed"/);
  assert.match(js, /bsEndEl\.className = "ad-countdown-end"/);
  assert.match(js, /remainingEl\.className = "ad-bs-remaining"/);
  assert.match(js, /counter\.remainingEl\.textContent = bsRemainingText\(result\.state, result\.remainingSec\)/);

  /* El restante se anade a la celda del recurso, no a la del contador. */
  assert.match(js, /if \(bsRemainingEl\) resourceCell\.appendChild\(bsRemainingEl\)/);

  /* Estilo del tiempo restante. La animacion vive en una regla aparte,
     .ad-bs-remaining:not(:empty), para que solo se anime cuando el
     contador tiene valor. */
  assert.match(css, /\.ad-bs-remaining \{[^}]*display:\s*block[^}]*font-size:\s*10px[^}]*color:\s*#8a0000/s);
  assert.match(css, /\.ad-bs-remaining:not\(:empty\) \{[^}]*animation:\s*uxm-ad-bs-remaining/s);
  assert.match(css, /@keyframes uxm-ad-bs-remaining \{[^}]*background-color:\s*#fff[^}]*\}[^}]*50% \{[^}]*background-color:\s*#ff220030/s);

  /* La animacion se desactiva con movimiento reducido. */
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.ad-bs-remaining \{[^}]*animation:\s*none/s);

  /* El aviso de alerta se muestra delante del tiempo restante, y solo
     cuando el contador tiene valor. */
  assert.match(css, /\.ad-bs-remaining:not\(:empty\)::before \{[^}]*content:\s*"⚠ "/s);
});

test("la hora de termino usa la clase propia y la bandera monocroma", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* La bandera monocroma hereda el color del nodo que la contiene. */
  assert.match(js, /var BS_FINISH_ICON = "⚑/);
  assert.match(js, /function fmtEndTime\(startDayMs, endSec\)/);

  /* La clase de hora de termino es distinta de la de hora de inicio. */
  assert.match(js, /startEl\.className = "ad-countdown-start"/);
  assert.match(js, /bsEndEl\.className = "ad-countdown-end"/);

  /* Estilo propio de la hora de termino, en rojo oscuro. */
  assert.match(css, /\.ad-countdown-end \{[^}]*display:\s*block[^}]*font-size:\s*10px[^}]*color:\s*#8a0000/s);
});

test("las cuentas regresivas del dia actual muestran la hora de inicio bajo el contador", () => {
  const js = read("js/activities-daily.js");

  /* La hora de inicio se formatea en HH:MM con la zona horaria del
     navegador, a partir del instante en UTC-2. */
  assert.match(js, /function fmtStartTime\(startDayMs, startSec\)/);
  assert.match(js, /new Date\(startDayMs \+ startSec \* 1000 \+ SRC_TO_UTC_MS\)/);
  assert.match(js, /return pad\(loc\.getHours\(\)\) \+ ":" \+ pad\(loc\.getMinutes\(\)\)/);

  /* La celda de contador se compone de un nodo de valor y otro de inicio. */
  assert.match(js, /valueEl\.className = "ad-counter-value"/);
  assert.match(js, /startEl\.className = "ad-countdown-start"/);
  assert.match(js, /"⏱ " \+ fmtStartTime\(startDayMs/);

  /* El tick actualiza el valor en su propio nodo, sin vaciar la celda. */
  assert.match(js, /counter\.valueEl\.textContent = result\.text/);
  assert.match(js, /if \(result\.state === STATE_COUNTDOWN\) \{/);
  assert.match(js, /counter\.startEl\.textContent = counter\.startText \|\| ""/);
  assert.match(js, /counter\.startEl\.textContent = ""/);

  /* La mejora es exclusiva del dia en curso. */
  assert.match(js, /offset === 0 \? "⏱ " \+ fmtStartTime\(startDayMs, r\.startSec\) : ""/);
});

test("la tarea que se repite varias veces se muestra como una sola fila", () => {
  const js = read("js/activities-daily.js");

  /* La actividad repetida se declara en el codigo y sus filas se consolidan
     al agrupar por evento. */
  assert.match(js, /var MULTI_TIME_CODE = "ELIXIR"/);
  assert.match(js, /if \(r\.code_task === MULTI_TIME_CODE\)/);
  assert.match(js, /function multiTimeCounterState\(serverTimes, nowSec\)/);

  /* La fila consolidada conserva su primer horario y la lista completa. */
  assert.match(js, /serverTimes: \[\{/);
  assert.match(js, /multiTimeCounterState\(r\.serverTimes, nowSec\)/);
  assert.match(js, /multiTimeCounterState\(counter\.serverTimes, nowSec\)/);

  /* El estado normal se aplica cuando ya termino la ultima tanda. */
  assert.match(js, /return \{ state: STATE_FINISHED, text: FINISHED_LABEL, startSec: lastStartSec \};/);
});

test("la estrella de las tareas de Battle Survival se pinta en rojo", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  assert.match(js, /var BS_STAR = "★"/);
  assert.match(js, /function appendStars\(cell, text\)/);
  assert.match(js, /star\.className = "ad-bs-star"/);
  assert.match(js, /if \(r\.isBs\) appendStars\(taskCell, objectiveText\)/);
  assert.match(css, /\.ad-bs-task \.ad-bs-star \{[^}]*color:\s*#df1b1b/s);
});

test("las tablas del duelo de alianzas comparten ancho y anchos de columna", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* Todas las tablas reciben el mismo colgroup. */
  assert.match(js, /var AD_COLUMNS = \[/);
  assert.match(js, /function buildColGroup\(\)/);
  assert.match(js, /table\.appendChild\(buildColGroup\(\)\)/);

  /* El colgroup declara una columna por cada celda de la fila. */
  const columns = js.match(/var AD_COLUMNS = \[([\s\S]*?)\];/);
  assert.ok(columns, "debe existir AD_COLUMNS");
  const columnClasses = columns[1].match(/"([^"]+)"/g).map((value) => value.replace(/"/g, ""));
  assert.deepEqual(columnClasses, [
    "ad-col-time",
    "ad-col-icon",
    "ad-col-task",
    "ad-col-resource",
    "ad-col-event"
  ]);

  /* Anchos compartidos y ancho minimo comun. */
  assert.match(css, /\.ad-schedule \{[^}]*min-width:\s*760px/s);
  assert.match(css, /\.ad-schedule \{[^}]*table-layout:\s*fixed/s);
  assert.match(css, /\.ad-schedule \{[^}]*width:\s*100%/s);
  assert.match(css, /\.ad-col-time \{[^}]*width:\s*84px/s);
  assert.match(css, /\.ad-col-icon \{[^}]*width:\s*35px/s);
  assert.match(css, /\.ad-col-resource \{[^}]*width:\s*20%/s);
  assert.match(css, /\.ad-col-event \{[^}]*width:\s*170px/s);

  /* Las columnas de imagen conservan el tamaño definido manualmente. */
  assert.match(css, /\.ad-icon img \{[^}]*max-width:\s*64px/s);
  assert.match(css, /\.ad-icon img \{[^}]*height:\s*24px/s);
});

test("el duelo de alianzas agrupa por evento segun EVENT_CODE y muestra iconos de tarea", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* El orden de los grupos lo define el valor view de EVENT_CODE. */
  assert.match(js, /var orderedEvents = EVENT_CODE\.slice\(\)\.sort\(function \(a, b\) \{/);
  assert.match(js, /return a\.view - b\.view/);
  assert.match(js, /function groupRowsByEvent\(rows\)/);
  assert.match(js, /var groups = groupRowsByEvent\(byDay\[noday\] \|\| \[\]\)/);
  assert.match(js, /orderedEvents\.forEach\(function \(ev\)/);
  assert.match(js, /body\.setAttribute\("data-event", ev\.event\)/);

  /* Se retira cualquier otra logica de orden de grupos. */
  assert.doesNotMatch(js, /EVENT_ORDER/);
  assert.doesNotMatch(js, /sortRowsByEvent/);
  assert.doesNotMatch(js, /rows\[i\]\.event !== nextRow\.event/);

  /* Separador de 2 px unicamente entre grupos de eventos. */
  assert.match(js, /lastRow\.className \+= " ad-event-separator"/);
  assert.match(css, /\.ad-schedule tbody tr\.ad-event-separator td \{[^}]*border-bottom:\s*2px solid #4d7799/s);

  /* La segunda columna carga el icono indicado por ACTIVITY_CODE.icon,
     respetando la extension declarada (.png o .webp). */
  assert.match(js, /activity && activity\.icon/);
  assert.match(js, /img\.src = iconPath\(activity\.icon\)/);
  assert.match(js, /function iconPath\(icon\)/);
  assert.match(js, /img\.addEventListener\("error", function \(\) \{/);
  assert.match(js, /img\.style\.display = "none"/);
});

test("los eventos de battle survival se traducen y los resaltados no dependen del idioma", () => {
  const js = read("js/activities-daily.js");
  const i18n = loadI18n("js/i18n.js", pageI18n.daily);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  for (const language of languages) {
    const events = i18n[language].bsEvents;
    assert.ok(events, language + " debe declarar bsEvents");
    assert.deepEqual(Object.keys(events), ["BUILD", "HEROE", "RAVEN", "SOLDIER", "TECH", "STANDBY"]);
    for (const code of Object.keys(events)) assert.equal(typeof events[code], "string", language + "/" + code);
  }

  /* El render usa la traduccion con el valor ingles como respaldo. */
  assert.match(js, /events\[c\.codebs\] \|\| actMap\[c\.codebs\]\.event/);
  assert.match(js, /T\.bsEvents/);

  /* Los resaltados dependen del codigo y no del texto traducido. */
  assert.match(js, /hlSpecial: c\.codebs === "SOLDIER"/);
  assert.match(js, /hlTrack: c\.codebs === "RAVEN" \|\| c\.codebs === "HEROE"/);
  assert.doesNotMatch(js, /indexOf\("soldiers"\)/);
  assert.doesNotMatch(js, /indexOf\("raven"\)/);
});

test("los estilos manuales del titulo del duelo de alianzas se conservan", () => {
  const css = read("css/activities-daily.css");

  /* Valores definidos manualmente por el usuario. */
  assert.match(css, /\.ad-item-title \{[^}]*font-size:\s*1\.2rem/s);
  assert.match(css, /\.ad-item-title \{[^}]*color:\s*#4d7799/s);
  assert.match(css, /\.ad-item-title \{[^}]*border:\s*2px solid #4d7799/s);
  assert.match(css, /\.ad-item-title \{[^}]*border-radius:\s*3px/s);
  assert.match(css, /\.ad-item-title \{[^}]*background:\s*#9b9b9b36/s);
  assert.match(css, /\.ad-item-title \{[^}]*padding:\s*2px 10px 2px 10px/s);
  assert.match(css, /\.ad-item-title \{[^}]*box-shadow:\s*0 3px 5px rgba\(8, 47, 58, \.9\)/s);
  assert.match(css, /\.ad-item\.ad-today\.ad-open \.ad-item-title \{[^}]*background:\s*#009922/s);
  assert.match(css, /\.ad-item\.ad-today\.ad-open \.ad-item-title \{[^}]*border:\s*2px solid #009922/s);
});

test("el texto introductorio de actividades diarias explica el contenido de la pagina", () => {
  const i18n = readI18n(pageI18n.daily);
  const matches = i18n.match(/pageDailyLead:\s*"[^"]+"/g) || [];
  assert.equal(matches.length, 12);
  assert.match(i18n, /pageDailyLead:\s*"Detalles de las actividades diarias que te ayudaran a mejorar diariamente\."/);
});

test("el calendario no altera el titulo ni el idioma de la pagina", () => {
  const html = read("pages/actividades-diarias.html");
  const js = read("js/activities-daily.js");
  assert.doesNotMatch(html, /document\.title\s*=/);
  assert.doesNotMatch(html, /document\.documentElement\.lang\s*=/);
  assert.doesNotMatch(js, /document\.title\s*=/);
  assert.doesNotMatch(js, /document\.documentElement\.lang\s*=/);
  assert.match(html, /<title>Actividades Diarias – UXM<\/title>/);
});

test("los dos cronogramas comparten un unico temporizador", () => {
  const js = read("js/activities-daily.js");
  const intervals = js.match(/setInterval\s*\(/g) || [];
  assert.equal(intervals.length, 1, "debe existir un solo setInterval");
  assert.match(js, /function initBattleSurvival\(\)/);
  assert.match(js, /function initAllianceDuel\(\)/);
});

test("el autor de la arenga se muestra en cursiva, a la derecha y en gris", () => {
  const css = read("css/style.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(css, /\.ha-author\s*\{[^}]*font-style:\s*italic/s);
  assert.match(css, /\.ha-author\s*\{[^}]*color:\s*#888/s);
  assert.match(css, /\.ha-author\s*\{[^}]*text-align:\s*right/s);
  assert.match(css, /\.ha-author::after\s*\{[^}]*content:\s*"\.\.\.\.\.\.\.\.\.\."/s);
});

test("la arenga conserva los saltos de línea de la traducción", () => {
  const css = read("css/style.css");
  assert.match(css, /\.message-war-cry p\s*\{[^}]*white-space:\s*pre-line/s);
});

test("se eliminó join y el mouse apunta a la sección informativa", () => {
  const html = read("index.html");
  const js = read("js/app.js");
  const i18n = readI18n(pageI18n.home);
  assert.doesNotMatch(html, /id="join"/);
  assert.doesNotMatch(js, /setText\("join"/);
  assert.doesNotMatch(i18n, /\bjoin:/);
  assert.match(html, /id="heroScrollCue"[^>]*href="#infoTitle"/);
  assert.match(read("css/style.css"), /#infoTitle\s*\{[^}]*scroll-margin-top/s);
});

test("el divisor escarlata ocupa todo el ancho disponible", () => {
  const css = read("css/style.css");
  assert.match(css, /\.line-divider-scarlet,\s*\.line-divider-grey\s*\{[^}]*width:\s*100%/s);
  assert.match(css, /\.line-divider-scarlet\s*\{[^}]*border-top:\s*3px solid var\(--scarlet\)/s);
  assert.match(css, /\.line-divider-scarlet\s*\{[^}]*margin:[^;]*auto/s);
});

test("el menú lateral incluye un selector de idioma independiente al final", () => {
  const html = read("index.html");
  const js = read("js/app.js");
  const css = read("css/style.css");
  assert.match(html, /id="sideLangs"/);
  assert.match(js, /prefix \+ "LangToggle"/);
  assert.match(js, /prefix \+ "LangLabel"/);
  assert.match(js, /buildLangSelector\(sideLangsBox, "side", "top-start"\)/);
  assert.match(css, /\.nav-panel\s*\{[^}]*display:\s*flex/s);
  assert.match(css, /\.side-langs\s*\{[^}]*margin-top:\s*auto/s);
});

test("la navbar es fija y usa el acento caliente en la portada", () => {
  const css = read("css/style.css");
  assert.match(css, /\.topbar\s*\{[^}]*position:\s*fixed/s);
  assert.match(css, /\.topbar\s*\{[^}]*top:\s*0/s);
  assert.match(css, /\.nav-toggle-bars i\s*\{[^}]*background:\s*#ccc/s);
  assert.match(css, /\.home-topbar\s+\.nav-toggle-bars i\s*\{[^}]*background:\s*var\(--hot\)/s);
  assert.match(css, /\.home-topbar\s+\.topbar-brand\s*\{[^}]*color:\s*var\(--hot\)/s);
});

test("la navbar pasa de fondo transparente a fondo oscuro de cover al salir el cover", () => {
  const css = read("css/style.css");
  const js = read("js/app.js");

  /* Estado base sobre el cover: fija y con fondo transparente. */
  assert.match(css, /\.topbar\s*\{[^}]*background-color:\s*transparent\s*!important/s);

  /* Estado oscuro: reutiliza el petroleo oscuro de los covers sin hoja nueva. */
  assert.match(css, /\.topbar\.topbar-dark\s*\{[^}]*background-color:\s*rgba\(8,\s*47,\s*58,\s*\.9\)\s*!important/s);

  /* La marca mantiene contraste en el estado oscuro en ambos contextos. */
  assert.match(css, /\.topbar\.topbar-dark\s+\.topbar-brand\s*\{[^}]*color:\s*#ccc/s);
  assert.match(css, /\.topbar\.topbar-dark\.home-topbar\s+\.topbar-brand\s*\{[^}]*color:\s*var\(--hot\)/s);

  /* js/app.js observa el cover y la barra y conmuta la clase de estado. */
  assert.match(js, /function initTopbarState\(\)/);
  assert.match(js, /initTopbarState\(\);/);
  assert.match(js, /document\.querySelector\("\.topbar"\)/);
  assert.match(js, /document\.querySelector\("#content\.home-content,\s*#content\.subpage-content"\)/);
  assert.match(js, /classList\.toggle\("topbar-dark",\s*shouldDarkTopbar\(topbarRect\.bottom,\s*coverRect\.bottom\)\)/);
  assert.match(js, /window\.addEventListener\("scroll",\s*scheduleTopbarState,\s*\{\s*passive:\s*true\s*\}\)/);
  assert.match(js, /window\.addEventListener\("resize",\s*scheduleTopbarState\)/);
});

test("shouldDarkTopbar activa el fondo oscuro al tocar el borde o perderse el cover", () => {
  const js = read("js/app.js");
  const fnMatch = js.match(/function shouldDarkTopbar\(topbarBottom, coverBottom\) \{[^}]*\}/);
  assert.ok(fnMatch, "debe existir la funcion pura shouldDarkTopbar");
  const shouldDarkTopbar = new Function(`${fnMatch[0]}; return shouldDarkTopbar;`)();

  /* Portada y subpagina al inicio del scroll: el cover sigue bajo la barra. */
  assert.equal(shouldDarkTopbar(60, 800), false);
  assert.equal(shouldDarkTopbar(61, 64), false);

  /* El borde inferior del cover toca o supera el borde inferior de la barra. */
  assert.equal(shouldDarkTopbar(60, 60), true);
  assert.equal(shouldDarkTopbar(60, 20), true);

  /* El cover deja de visualizarse por completo. */
  assert.equal(shouldDarkTopbar(60, 0), true);
  assert.equal(shouldDarkTopbar(60, -120), true);
});

test("el boton de menu ya no dibuja el punto que recorria el borde", () => {
  const css = read("css/style.css");

  /* Se elimino la animacion del punto y todos sus estilos asociados. */
  assert.doesNotMatch(css, /uxm-nav-border-dot/);
  assert.doesNotMatch(css, /\.nav-toggle::after\s*\{/s);
  assert.doesNotMatch(css, /\.nav-open\s+\.nav-toggle::after/);

  /* Las barras ya no se desplazan: solo se mantiene el alargamiento de la tercera. */
  assert.doesNotMatch(css, /@keyframes\s+uxm-nav-line-one/);
  assert.doesNotMatch(css, /@keyframes\s+uxm-nav-line-two/);
  assert.doesNotMatch(css, /translateX\(20px\)/);
  assert.doesNotMatch(css, /translateX\(10px\)/);
});

test("el boton de menu no conserva ningun efecto de cola de cometa", () => {
  const css = read("css/style.css");

  /* No queda cola ni sus keyframes. */
  assert.doesNotMatch(css, /\.nav-toggle::before\s*\{/s);
  assert.doesNotMatch(css, /@keyframes\s+uxm-nav-border-tail/);
  assert.doesNotMatch(css, /--nav-comet/);
  assert.doesNotMatch(css, /linear-gradient\(to right,\s*transparent,\s*var\(--hot\)\)/);
});

test("la portada y las subpaginas comparten el rayo electrico del cover", () => {
  const css = read("css/style.css");
  const js = read("js/app.js");

  /* El cover se localiza por las dos variantes de seccion. */
  assert.match(js, /#content\.home-content,\s*#content\.subpage-content/);
  assert.match(js, /function initCoverLightning\(\)/);
  assert.match(js, /initCoverLightning\(\);/);

  /* El canvas se crea por JavaScript y queda accesible como decoracion. */
  assert.match(js, /document\.createElement\("canvas"\)/);
  assert.match(js, /canvas\.className\s*=\s*"cover-lightning"/);
  assert.match(js, /canvas\.setAttribute\("aria-hidden",\s*"true"\)/);
  assert.match(js, /cover\.insertBefore\(canvas,\s*cover\.firstChild\)/);

  /* El canvas se recorta al cover y no intercepta el puntero. */
  assert.match(css, /\.cover-lightning\s*\{[^}]*position:\s*absolute/s);
  assert.match(css, /\.cover-lightning\s*\{[^}]*pointer-events:\s*none/s);
  assert.doesNotMatch(css, /\.cover-lightning\s*\{[^}]*position:\s*fixed/s);

  /* Con movimiento reducido el rayo no se dibuja. */
  assert.match(js, /prefers-reduced-motion:\s*reduce/);
  const reducedMotion = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(reducedMotion, "debe existir el bloque de movimiento reducido");
  assert.match(reducedMotion[1], /\.cover-lightning\s*\{[^}]*display:\s*none/s);
});

test("el rayo del cover respeta las capas de la pagina y limita su consumo", () => {
  const css = read("css/style.css");
  const js = read("js/app.js");

  /* El rayo queda dentro del contexto local del cover. */
  assert.match(css, /#content\.home-content,\s*#content\.subpage-content\s*\{[^}]*isolation:\s*isolate/s);

  /* El destello inicial usa el azul del ejemplo y decae de forma progresiva. */
  assert.match(js, /LIGHTNING_FLASH_COLOR\s*=\s*"rgba\(80,\s*180,\s*255,\s*"/);
  assert.match(js, /flash\s*=\s*Math\.max\(flash,\s*0\.22\s*\+\s*energy\s*\*\s*0\.28\)/);
  assert.match(js, /flash\s*\*=\s*0\.85/);

  /* El dibujo se detiene cuando el cover no esta a la vista. */
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /visibilitychange/);
  assert.match(js, /requestAnimationFrame/);
});

test("el boton de menu marca su borde en escarlata al pasar el mouse con el menu cerrado", () => {
  const css = read("css/style.css").replace(/\/\*[\s\S]*?\*\//g, "");

  /* El borde escarlata esta condicionado al estado cerrado del menu. */
  assert.match(css, /body:not\(\.nav-open\)\s+\.nav-toggle:hover\s*\{[^}]*border:\s*1px solid var\(--scarlet\)/s);

  /* Con el menu desplegado el boton vuelve a su fondo transparente. */
  assert.match(css, /\.nav-open\s+\.nav-toggle\s*,[\s\S]*?\{[^}]*background-color:\s*transparent/s);
});

test("el texto UXM y las barras del menu comparten color y sombra", () => {
  const css = read("css/style.css");

  /* La sombra se declara una sola vez como variable compartida. */
  assert.match(css, /--nav-uxm-shadow:\s*0 1px 3px rgba\(8,\s*47,\s*58,\s*\.65\)/);
  assert.match(css, /\.home-topbar\s*\{[^}]*--nav-uxm-shadow:\s*0 1px 3px rgba\(8,\s*47,\s*58,\s*\.9\)/s);

  /* El texto UXM y las barras la consumen. */
  assert.match(css, /\.topbar-brand\s*\{[^}]*text-shadow:\s*var\(--nav-uxm-shadow\)/s);
  assert.match(css, /\.nav-toggle-bars i\s*\{[^}]*box-shadow:\s*var\(--nav-uxm-shadow\)/s);

  /* El punto que recorria el borde ya no existe. */
  assert.doesNotMatch(css, /\.nav-toggle::after\s*\{/s);

  /* El punto comparte el rojo de UXM en la portada. */
  assert.match(css, /\.home-topbar\s+\.topbar-brand\s*\{[^}]*color:\s*var\(--hot\)/s);
});

test("el menú lateral incluye el enlace localizado de inicio", () => {
  const js = read("js/app.js");
  const i18n = loadI18n("js/i18n.js", pageI18n.home);
  assert.match(js, /navHome/);
  assert.match(js, /basePath\(\)\s*\+\s*"index\.html"/);
  assert.equal(i18n.es.navHome, "Inicio");
  for (const language of ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"]) {
    assert.equal(typeof i18n[language].navHome, "string", language);
  }
});

test("la portada incluye un mouse animado que enlaza al contenido", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  const js = read("js/app.js");
  const i18n = readI18n(pageI18n.home);
  assert.match(html, /hero-scroll-cue/);
  assert.match(html, /href="#infoTitle"/);
  assert.match(css, /\.hero-scroll-cue/);
  assert.match(css, /@keyframes\s+uxm-scroll-wheel/);
  assert.match(js, /heroScrollCue.*setAttribute\("aria-label",\s*T\.scrollCue\)/);
  assert.ok((i18n.match(/scrollCue:/g) || []).length >= 9);
});

test("el menú lateral nunca supera 400px y la línea indicada alcanza el borde menos 10px", () => {
  const css = read("css/style.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(css, /\.nav-panel\s*\{[\s\S]*?max-width:\s*400px/);
  assert.doesNotMatch(css, /\.nav-panel\s*\{[\s\S]*?min-width:\s*400px/);
  assert.match(css, /\.nav-open\s+\.nav-toggle-bars\s+i:nth-child\(1\)\s*\{[^}]*width:\s*var\(--nav-toggle-line-end\)/s);
  assert.match(css, /--nav-toggle-line-end:\s*calc\(var\(--nav-panel-width\) - var\(--nav-toggle-line-origin\) - 10px\)/);
});

test("la hamburguesa usa el acento caliente en la portada y cambia a escarlata al abrir el menú", () => {
  const css = read("css/style.css");
  assert.match(css, /\.home-topbar\s+\.nav-toggle-bars i\s*\{[^}]*background:\s*var\(--hot\)/s);
  assert.match(css, /\.nav-open\s+\.nav-toggle-bars i\s*\{[^}]*background:\s*var\(--scarlet\)/s);
});

test("los enlaces del menú se rellenan de escarlata al recibir hover o foco", () => {
  const css = read("css/style.css");
  assert.match(css, /\.nav-list a\s*\{[^}]*background-image:\s*linear-gradient/s);
  assert.match(css, /\.nav-list a:hover,\s*\.nav-list a:focus-visible\s*\{[^}]*background-size:\s*100% 100%/s);
  assert.match(css, /\.nav-list a:hover,\s*\.nav-list a:focus-visible\s*\{[^}]*color:\s*#fff/s);
  assert.match(css, /\.nav-list a\.active:hover,\s*\.nav-list a\.active:focus-visible\s*\{[^}]*color:\s*#fff/s);
});

test("la portada distingue el hero y la marca con clases específicas", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  assert.match(html, /<body class="home-page">/);
  assert.match(html, /<nav class="navbar topbar home-topbar"[^>]*>/);
  assert.match(css, /\.home-topbar\s+\.topbar-brand\s*\{[^}]*color:\s*var\(--hot\)/s);
  assert.match(css, /\.hero-video\s*\{[^}]*min-height:\s*90vh/s);
  assert.match(css, /\.hero-video\s*\{[^}]*min-height:\s*90dvh/s);
});

test("el menú lateral usa fondo negro translúcido y texto blanco", () => {
  const css = read("css/style.css");
  assert.match(css, /\.nav-panel\s*\{[^}]*background:\s*rgba\(0,\s*0,\s*0,\s*\.72\)/s);
  assert.match(css, /\.nav-list a\s*\{[^}]*color:\s*#fff/s);
  assert.match(css, /\.nav-list\s+\.nav-item\s*\{[^}]*width:\s*100%/s);
});

test("el título y el tag del hero usan sombras de relieve", () => {
  const css = read("css/style.css");
  assert.match(css, /\.hero-video\s+\.hero-title\s*\{[^}]*text-shadow:[^}]*0 12px 30px/s);
  assert.match(css, /\.hero-title-accent,\s*\.subpage-title-accent\s*\{[^}]*text-shadow:[^}]*rgba\(122,\s*17,\s*0/s);
  assert.match(css, /\.hero-video\s+\.tag,\s*\.subpage\s+\.tag\s*\{[^}]*text-shadow:[^}]*;/s);
});

test("las iniciales del hero se alinean arriba, crecen y usan los colores solicitados", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  assert.match(html, /hero-title-word/);
  assert.match(html, /hero-title-initial/);
  assert.match(html, /hero-title-accent/);
  assert.match(css, /\.hero-title-word\s*\{[^}]*align-items:\s*flex-start/s);
  assert.match(css, /\.hero-title-initial,\s*\.subpage-title-initial\s*\{[^}]*font-size:\s*1\.12em/s);
  assert.match(css, /\.hero-title-accent,\s*\.subpage-title-accent\s*\{[^}]*color:\s*var\(--scarlet\)/s);
  assert.match(css, /\.hero-video\s+\.hero-title\s*\{[^}]*color:\s*#313131/s);
});

test("el hero usa fuente de piedra, sombra profunda y no tiene subrayado", () => {
  const css = read("css/style.css");
  assert.match(css, /font-family:\s*"Cinzel"/);
  assert.match(css, /text-shadow:[^;]*;/);
  assert.doesNotMatch(css, /\.hero-video\s+\.hero-title\s*\{[^}]*border-bottom/s);
  assert.match(css, /@keyframes\s+uxm-title-float/);
});

test("el selector de idioma declara un fondo claro explícito", () => {
  const css = read("css/style.css");
  assert.match(css, /\.lang-menu\s*\{[^}]*background-color:\s*#fff/s);
  assert.match(css, /\.langs\s*\{[^}]*color-scheme:\s*light/s);
});

test("todas las traducciones usan el copyright corporativo solicitado", () => {
  const i18n = read("js/i18n.js");
  const matches = i18n.match(/copyright:"[^"]+"/g) || [];
  assert.ok(matches.length >= 9);
  for (const value of matches) {
    assert.equal(value, 'copyright:"© 2026 UXM – Under Xtreme Madness Alliance"');
  }
});

test("las secciones de portada traducidas están conectadas en todos los idiomas", () => {
  const html = read("index.html");
  const js = read("js/app.js");
  const i18n = readI18n(pageI18n.home);

  for (const id of ["warCryTitle", "warCryMessage", "tutoTitle", "allianceTitle", "allianceMessage"]) {
    assert.match(html, new RegExp(`id="${id}"`));
    assert.match(js, new RegExp(`setText\\("${id}", T\\.${id}\\)`));
    assert.ok((i18n.match(new RegExp(`\\b${id}:"`, "g")) || []).length === 12);
  }

  assert.match(i18n, /warCryMessage:"Bajo las llamas más aplastantes,/);
  assert.match(i18n, /allianceMessage:"Conoce nuestra Alianza, buscamos ayudar a todos del reino 277/);
  assert.equal((i18n.match(/allianceMessage:""/g) || []).length, 0);
});

test("el bloque de bonos de la alianza se genera desde los datos y se localiza en los 12 idiomas", () => {
  const html = read("index.html");
  const js = read("js/app.js");
  const css = read("css/style.css");
  const i18n = readI18n(pageI18n.home);
  const data = read("js/alliance-bonuses.js");

  const bonusIds = [
    "bonusAlliance",
    "bonusFastBuild",
    "bonusResearchSpeedup",
    "bonusCraftingSpeedup",
    "bonusFastTraining",
    "bonusRallyStats",
    "bonusShardExchange"
  ];

  assert.match(html, /<div class="bonus-alliance left-content">/);
  assert.match(html, /<table class="info-data">\s*<tbody id="allianceBonusBody"><\/tbody>\s*<\/table>/s);
  assert.match(html, /<script src="js\/alliance-bonuses\.js"><\/script>/);

  /* Los datos viven en su propio archivo y no se duplican en el HTML. */
  assert.match(data, /window\.ALLIANCE_BONUSES = \[/);
  assert.doesNotMatch(html, /id="bonusFastBuild"/);
  assert.doesNotMatch(html, /id="bonusResearchSpeedup"/);

  for (const id of bonusIds) {
    if (id !== "bonusAlliance") {
      assert.match(data, new RegExp(`"key": "${id}"`));
      assert.ok((i18n.match(new RegExp(`\\b${id}:"`, "g")) || []).length === 12);
    }
  }
  assert.match(js, /setText\("bonusAlliance", T\.bonusAlliance\)/);
  assert.match(js, /name\.id = bonus\.key/);

  assert.match(i18n, /bonusAlliance:"Bonos Tecnología de la Alianza"/);
  assert.match(i18n, /bonusInProgress:"Donación En curso"/);
  assert.equal((i18n.match(/\bbonusInProgress:"/g) || []).length, 12);

  /* El estado "en curso" se localiza mediante el atributo data-progress. */
  assert.match(js, /name\.className = "in-progress"/);
  assert.match(js, /name\.setAttribute\("data-progress", T\.bonusInProgress\)/);
  assert.match(css, /\.in-progress::after\s*\{[^}]*content:\s*"\s*\(" attr\(data-progress\) "\)"/s);

  /* La estrella es decorativa y las claves repetidas se descartan. */
  assert.match(js, /icon\.setAttribute\("scope", "row"\)/);
  assert.match(js, /icon\.setAttribute\("aria-hidden", "true"\)/);
  assert.match(js, /seen\[bonus\.key\]/);
});

test("la portada no conserva el bloque de bonos legado", () => {
  const html = read("index.html");
  const css = read("css/style.css");
  const js = read("js/app.js");
  const i18n = readI18n(pageI18n.home);

  assert.doesNotMatch(html, /class="home-body"/);
  assert.doesNotMatch(html, /class="bonus-block"/);
  assert.doesNotMatch(html, /id="bonusTitle"/);
  assert.doesNotMatch(html, /id="bonuses"/);
  assert.doesNotMatch(css, /\.home-body/);
  assert.doesNotMatch(css, /\.bonus-block/);
  assert.doesNotMatch(css, /\.bonuses/);
  assert.doesNotMatch(js, /\bBONUSES\b/);
  assert.doesNotMatch(js, /bonusTitle/);
  assert.doesNotMatch(i18n, /\bbonuses:/);
});

test("el video declara poster, reproducción automática silenciada y fallback", () => {
  const html = read("index.html");
  const js = read("js/app.js");
  assert.match(html, /<video[^>]*autoplay[^>]*muted[^>]*loop[^>]*playsinline/);
  assert.match(html, /poster="media\/video-particles-cyan-poster\.jpg"/);
  assert.match(js, /\.play\(\)/);
  assert.match(js, /\.catch\(/);
  assert.ok(fs.existsSync(path.join(root, "media/video-particles-cyan-poster.jpg")));
});

/* ---------- Introducciones de subpágina ---------- */

test("las introducciones de subpágina anuncian el contenido real de cada página", () => {
  const leads = {
    rules: ["¡Código de conducta de nuestra alianza para trabajar unidos!", pageI18n.rules],
    tutorials: ["¡Tu mejor guía visual para sobrevivir en el juego y dar pelea!", pageI18n.tutorials],
    strategy: ["Instrucciones tácticas que te ayudarán en los eventos y en tu proyección de crecimiento de héroes.", pageI18n.strategy],
    contact: ["Escríbenos para compartir tu opinión o informarnos sobre saqueos, y comparte nuestro canal de YouTube @VincentDantesGrey.", pageI18n.contact]
  };
  const keyByPage = {
    rules: "pageRulesLead",
    tutorials: "pageTutorialsLead",
    strategy: "pageStrategyLead",
    contact: "pageContactLead"
  };

  for (const [page, [text, file]] of Object.entries(leads)) {
    const i18n = loadI18n("js/i18n.js", file);
    const key = keyByPage[page];
    for (const language of ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"]) {
      assert.equal(typeof i18n[language][key], "string", language + "/" + key);
    }
    assert.equal(i18n.es[key], text, key + " debe conservar el texto español vigente");

    /* Las introducciones ya no son marcadores de contenido pendiente. */
    assert.ok(!i18n.es[key].startsWith("Próximamente"));
  }
});

/* ---------- Normas UXM ---------- */

test("los encabezados de las normas se traducen con claves propias", () => {
  const html = read("pages/normas-uxm.html");
  const i18n = loadI18n("js/i18n.js", pageI18n.rules);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  assert.match(html, /id="rulesKingdom" data-i18n="rulesKingdomTitle"/);
  assert.match(html, /id="rulesAlliance" data-i18n="rulesAllianceTitle"/);
  assert.match(html, /id="accendingAlliance" data-i18n="rulesPositionsTitle"/);

  for (const key of ["rulesKingdomTitle", "rulesAllianceTitle", "rulesPositionsTitle"]) {
    for (const language of languages) {
      assert.equal(typeof i18n[language][key], "string", key + " debe existir en " + language);
    }
  }

  assert.equal(i18n.es.rulesKingdomTitle, "Normas del Reino 277");
  assert.equal(i18n.es.rulesAllianceTitle, "Normas de la Alianza");
  assert.equal(i18n.es.rulesPositionsTitle, "Posiciones y Roles");
});

test("cada bloque de las normas declara su clave de traducción", () => {
  const html = read("pages/normas-uxm.html");

  assert.match(html, /<div class="kingdom-content">[\s\S]*?data-i18n-text="rulesKingdomK1"[\s\S]*?data-i18n-text="rulesKingdomK2"/);
  assert.match(html, /<div class="alliance-content">[\s\S]*?data-i18n-text="rulesAllianceA1"[\s\S]*?data-i18n-text="rulesAllianceA11"/);
  assert.match(html, /<div class="positions-content">[\s\S]*?data-i18n-text="rulesPositionR1"[\s\S]*?data-i18n-text="rulesRoleWarGodText"/);

  /* El mensaje de ayuda del bloque de la alianza también se traduce. */
  assert.match(html, /data-i18n-text="rulesAllianceHelp"/);
});

test("las reglas de la alianza se numeran de A1 a A11 sin repeticiones", () => {
  const html = read("pages/normas-uxm.html");

  const labels = [...html.matchAll(/<dt>(A\d+)\.<\/dt>/g)].map((m) => m[1]);
  const expected = Array.from({ length: 11 }, (_, i) => `A${i + 1}`);

  assert.deepEqual(labels, expected);
  assert.equal(new Set(labels).size, labels.length);
});

test("las reglas con enlaces se localizan con data-i18n-html y conservan sus enlaces", () => {
  const html = read("pages/normas-uxm.html");
  const js = read("js/app.js");
  const i18n = loadI18n("js/i18n.js", pageI18n.rules);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  const richKeys = ["rulesAllianceA4", "rulesAllianceA5", "rulesAllianceA6", "rulesAllianceA9"];
  const urlsOf = (value) => String(value).match(/https?:\/\/[^\s"'<>]+/g) || [];

  for (const key of richKeys) {
    assert.match(html, new RegExp(`data-i18n-html="${key}"`));
    const expectedUrls = urlsOf(i18n.es[key]);
    for (const language of languages) {
      const value = i18n[language][key];
      assert.equal(typeof value, "string", `${key} debe existir en ${language}`);
      assert.deepEqual(urlsOf(value), expectedUrls, `${key} conserva sus URLs en ${language}`);
      assert.ok(value.includes("class='link-info'"), `${key} conserva la clase del enlace en ${language}`);
      assert.doesNotMatch(value, /href=['"]\/pages\//, `${key} no usa rutas absolutas /pages/ en ${language}`);
    }
  }

  /* El motor de traduccion reconoce el contenido con marcado. */
  assert.match(js, /function applyRichTexts\(\)/);
  assert.match(js, /querySelectorAll\("\[data-i18n-html\]"\)/);
  assert.match(js, /applyRichTexts\(\);/);

  /* Las URL de los enlaces no cambian con el idioma. */
  assert.ok(i18n.es.rulesAllianceA4.includes("https://youtube.com/shorts/gq-YtFJryok"));
  assert.ok(i18n.es.rulesAllianceA5.includes("https://www.youtube.com/shorts/0InXLpMJIvg"));
  assert.ok(i18n.es.rulesAllianceA6.includes("https://www.youtube.com/watch?v=wWOcYrf1R9c"));
  assert.ok(i18n.es.rulesAllianceA6.includes("https://www.youtube.com/watch?v=dSniK89OYKk"));

  /* El enlace interno a los tutoriales vive en i18n y es relativo para GitHub Pages. */
  assert.ok(i18n.es.rulesAllianceA9.includes("href='video-tutoriales.html'"));
});

test("las reglas y los roles se localizan en los 12 idiomas", () => {
  const i18n = loadI18n("js/i18n.js", pageI18n.rules);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  const keys = [
    "rulesKingdomK1", "rulesKingdomK2",
    "rulesAllianceA1", "rulesAllianceA2", "rulesAllianceA3", "rulesAllianceA4",
    "rulesAllianceA5", "rulesAllianceA6", "rulesAllianceA7", "rulesAllianceA8",
    "rulesAllianceA9", "rulesAllianceA10", "rulesAllianceA11", "rulesAllianceHelp",
    "rulesPositionR1", "rulesPositionR2", "rulesPositionR3", "rulesPositionR4", "rulesPositionR5",
    "rulesRoleDiplomat", "rulesRoleDiplomatText",
    "rulesRoleGoddess", "rulesRoleGoddessText",
    "rulesRoleRecruiter", "rulesRoleRecruiterText",
    "rulesRoleWarGod", "rulesRoleWarGodText"
  ];

  for (const key of keys) {
    for (const language of languages) {
      const value = i18n[language][key];
      assert.equal(typeof value === "string" && value.length > 0, true, `${key} debe existir en ${language}`);
    }
  }
});

/* ---------- Formulario de contacto ---------- */

test("la página de contacto ofrece el enlace al formulario en pestaña nueva", () => {
  const html = read("pages/contact.html");
  const i18n = loadI18n("js/i18n.js", pageI18n.contact);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  assert.match(html, /<h3 class="subtitle-info" id="contactForm" data-i18n="contactFormTitle">/);
  assert.match(html, /<div class="form-content">[\s\S]*?<p class="form-fallback">[\s\S]*?<a class="link-info" id="contactFormLink" data-i18n-text="contactFormOpen"/);

  /* El enlace abre la URL corta del formulario y es seguro. */
  assert.match(html, /id="contactFormLink"[\s\S]*?href="https:\/\/forms\.gle\/hMnvZXTBjM81mPsL9" target="_blank" rel="noopener noreferrer"/);

  for (const key of ["contactFormTitle", "contactFormOpen"]) {
    for (const language of languages) {
      assert.equal(typeof i18n[language][key], "string", key + " debe existir en " + language);
    }
  }
});

test("el iframe del formulario se adapta al ancho de la pagina", () => {
  const css = read("css/style.css");

  assert.match(css, /\.form-content\s*\{[^}]*display:\s*flex/s);
  assert.match(css, /\.form-embed\s*\{[^}]*max-width:\s*760px/s);
  assert.match(css, /\.form-frame\s*\{[^}]*width:\s*100%/s);
  assert.match(css, /\.form-frame\s*\{[^}]*border:\s*0/s);
  assert.match(css, /\.form-fallback\s*\{[^}]*text-align:\s*center/s);
});

test("el titulo accesible del iframe se localiza con data-i18n-title", () => {
  const js = read("js/app.js");

  assert.match(js, /function applyTitles\(\)/);
  assert.match(js, /querySelectorAll\("\[data-i18n-title\]"\)/);
  assert.match(js, /setAttribute\("title", title\)/);
  assert.match(js, /applyTitles\(\);/);
});

/* ---------- Traducciones de la portada ---------- */

test("los textos de tutoriales y estrategia de la portada se traducen en los 12 idiomas", () => {
  const html = read("index.html");
  const i18n = readI18n(pageI18n.home);

  /* Los parrafos usan data-i18n-text y el subtitulo data-i18n. */
  assert.match(html, /<p id="tutorialsMessage" data-i18n-text="tutorialsMessage">/);
  assert.match(html, /<p id="strategyMessage" data-i18n-text="strategyMessage">/);
  assert.match(html, /<h2 class="subtitle-info" id="strategyTitle" data-i18n="strategyTitle">/);

  for (const key of ["tutorialsMessage", "strategyTitle", "strategyMessage"]) {
    const found = i18n.match(new RegExp(`\\b${key}:"[^"]+"`, "g")) || [];
    assert.equal(found.length, 12, key + " debe existir en los 12 idiomas");
  }

  /* El texto español conserva la redaccion manual de index.html. */
  assert.match(i18n, /tutorialsMessage:"Videos de guia y ayuda, para los nuevos integrantes al juego/);
  assert.match(i18n, /strategyTitle:"Biblioteca Estratégica"/);
  assert.match(i18n, /strategyMessage:"Buscaremos distintas formas de ayudar/);
});

/* ---------- Marcadores de la Biblioteca Estrategica en la portada ---------- */

test("la portada reserva el bloque de marcadores de la biblioteca estrategica", () => {
  const html = read("index.html");

  assert.match(html, /<div class="block-bookmarks" id="strategyBookmarks"><\/div>/);
  /* La hoja de la biblioteca aporta el estilo minimalista de los grupos. */
  assert.match(html, /<link rel="stylesheet" href="css\/estrategia\.css">/);
});

test("la portada ofrece un boton general y grupos automaticos de la biblioteca", () => {
  const js = read("js/app.js");

  assert.match(js, /function buildStrategyBookmarks\(container\)/);
  assert.match(js, /btn-outline btn-info-rules/);
  assert.match(js, /withLang\(pageUrl\("estrategia\.html"\), LANG\)/);
  assert.match(js, /search-engine-topics-list/);
  assert.match(js, /search-engine-topic/);
  /* El grupo viaja en la URL hacia la subpagina. */
  assert.match(js, /\?group=" \+ encodeURIComponent\(group\.id\)/);

  /* El boton general se construye con la traduccion ya existente. */
  const i18n = loadI18n("js/i18n.js", pageI18n.home);
  assert.equal(typeof i18n.es.navStrategy, "string");
});

test("los grupos de la portada se cargan desde el indice de la biblioteca", () => {
  const js = read("js/app.js");

  assert.match(js, /var LIBRARY_INDEX = LIBRARY_BASE \+ "index\.json"/);
  assert.match(js, /function loadLibraryGroups\(\)/);
  assert.match(js, /fetchLibraryJson\(LIBRARY_INDEX\)/);
  /* No se cargan los temas individuales, solo los manifiestos de grupo. */
  assert.doesNotMatch(js, /group\.topics/);
});

test("los estilos de los marcadores centran el boton y la lista de grupos", () => {
  const css = read("css/style.css");

  assert.match(css, /\.block-bookmarks\s*\{[^}]*display:\s*flex/s);
  assert.match(css, /\.block-bookmarks\s*\{[^}]*align-items:\s*center/s);
  assert.match(css, /\.block-bookmarks \.block-bookmarks-groups\s*\{[^}]*justify-content:\s*center/s);
});

/* ---------- Traducciones de actividades, fases y eventos ---------- */

test("las actividades, fases y eventos del duelo de alianzas se traducen en los 12 idiomas", () => {
  const js = read("js/activities-daily.js");
  const i18n = loadI18n("js/i18n.js", pageI18n.daily);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  /* El codigo de cada actividad debe estar en el mapa de los 12 idiomas. */
  const activityCode = [...js.matchAll(/"code": "([A-Z0-9]+)"/g)].map((m) => m[1]);
  assert.ok(activityCode.length > 0);

  /* El español es la fuente de verdad: define el orden canonico de las traducciones. */
  const canonicalCodes = Object.keys(i18n.es.adActivities);
  assert.ok(canonicalCodes.length > 0);
  for (const code of activityCode) {
    assert.ok(canonicalCodes.includes(code), "el canon debe traducir " + code);
  }

  for (const language of languages) {
    const texts = i18n[language];
    assert.ok(texts.adActivities, language + " debe declarar adActivities");
    assert.deepEqual(Object.keys(texts.adActivities), canonicalCodes, language);
    for (const code of canonicalCodes) {
      assert.equal(typeof texts.adActivities[code].objective, "string", language + "/" + code);
      assert.equal(typeof texts.adActivities[code].resource, "string", language + "/" + code);
    }

    assert.ok(texts.adPhases, language + " debe declarar adPhases");
    assert.deepEqual(Object.keys(texts.adPhases), ["P00", "P01", "P02", "P03", "P04", "P05", "P06"]);
    for (const phase of Object.keys(texts.adPhases)) assert.equal(typeof texts.adPhases[phase], "string", language + "/" + phase);

    assert.ok(texts.adEvents, language + " debe declarar adEvents");
    assert.deepEqual(Object.keys(texts.adEvents), ["DY", "AD", "KVK", "ROY", "BS", "EQ", "BEX", "CUM", "CHE", "US"]);
    for (const event of Object.keys(texts.adEvents)) assert.equal(typeof texts.adEvents[event], "string", language + "/" + event);
  }
});

test("el render del duelo de alianzas usa las traducciones con respaldo canonico en español", () => {
  const js = read("js/activities-daily.js");

  /* El ingles actua como respaldo antes de recurrir al texto canonico. */
  assert.match(js, /var T_EN = window\.I18N\[FALLBACK_LANG\] \|\| T/);
  assert.match(js, /var T_ES = window\.I18N\.es \|\| T/);
  assert.match(js, /function activityText\(code, field\)/);
  assert.match(js, /function phaseText\(phase\)/);
  assert.match(js, /T\.adActivities && T\.adActivities\[code\]/);
  assert.match(js, /T_EN\.adActivities && T_EN\.adActivities\[code\]/);
  assert.match(js, /T_ES\.adActivities && T_ES\.adActivities\[code\]/);
  assert.match(js, /T\.adPhases && T\.adPhases\[phase\]/);
  assert.match(js, /T\.adEvents && T\.adEvents\[r\.event\]/);

  /* Los codigos y los datos estructurales no se traducen. */
  assert.match(js, /actMap\[a\.code\] = a/);
  assert.match(js, /activity\.icon/);
  assert.doesNotMatch(js, /activity\[field\]/);
});

test("las fases y los eventos se muestran traducidos en el duelo de alianzas", () => {
  const js = read("js/activities-daily.js");

  assert.match(js, /return ph \? phaseText\(ph\) : NO_PHASE_TITLE/);
  assert.match(js, /var localized = T\.adEvents && T\.adEvents\[r\.event\]/);
  assert.match(js, /phase\.textContent = phaseTitle\(noday\)/);
});

/* ---------- Aviso de cierre inminente ---------- */

test("el contador de la proxima actividad se avisa cuando falta una hora o menos", () => {
  const js = read("js/activities-daily.js");
  const css = read("css/activities-daily.css");

  /* La ventana de aviso es de una hora. */
  assert.match(js, /var ALERT_WINDOW_SEC = 3600/);

  /* El contador de la proxima actividad se resalta siempre, con independencia
     del evento asignado, y es el unico que genera el aviso. */
  assert.match(js, /var counterSpecial = rel === 1 \|\| \(rel > 0 && slot\.hlSpecial\)/);
  assert.match(js, /"bs-counter" \+ \(counterSpecial \? " bs-hl-special" : ""\)/);
  assert.match(js, /alert: rel === 1/);

  /* La alerta no depende del evento ni del cierre de dia. */
  assert.doesNotMatch(js, /alert: rel === 1 && slot\.dayEnd/);
  assert.doesNotMatch(js, /alert: rel === 1 && slot\.hlSpecial/);

  /* La clase se alterna sobre la fila, dentro de la ventana y sin anadir texto. */
  assert.match(js, /c\.tr\.classList\.toggle\("bs-imminent", !!c\.alert && remaining > 0 && remaining <= ALERT_WINDOW_SEC\)/);
  assert.doesNotMatch(js, /bs-imminent[^;]*textContent\s*=/);

  /* El estilo se aplica al contador, al estado y al evento de esa fila. */
  const aviso = css.match(/\.bs-schedule tbody tr\.bs-next\.bs-row-third\.bs-imminent > td\.[^{]*\{([^}]*)\}/);
  assert.ok(aviso, "debe existir la regla del aviso sobre la fila");
  assert.match(css, /\.bs-schedule tbody tr\.bs-next\.bs-row-third\.bs-imminent > td\.bs-counter,/);
  assert.match(css, /\.bs-schedule tbody tr\.bs-next\.bs-row-third\.bs-imminent > td\.bs-status,/);
  assert.match(css, /\.bs-schedule tbody tr\.bs-next\.bs-row-third\.bs-imminent > td\.bs-event\s*\{/);
  assert.match(aviso[1], /color:\s*#ffee00/);
  assert.match(aviso[1], /background-color:\s*var\(--scarlet\)/);

  /* Las celdas de actividades y servidor quedan fuera del aviso. */
  assert.doesNotMatch(css, /bs-imminent > td\.bs-activities/);
  assert.doesNotMatch(css, /bs-imminent > td\.bs-server/);

  /* El fondo varia suavemente entre escarlata y escarlata oscuro. */
  const keyframes = css.match(/@keyframes\s+uxm-bs-counter-alert\s*\{([\s\S]*?)\n\}/);
  assert.ok(keyframes, "debe existir la animacion del aviso");
  assert.match(keyframes[1], /var\(--scarlet\)/);
  assert.match(keyframes[1], /50%\s*\{\s*background-color:\s*#8f1200/);

  /* Con movimiento reducido el fondo queda fijo. */
  const reducedMotion = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(reducedMotion, "debe existir el bloque de movimiento reducido");
  assert.match(reducedMotion[1], /bs-imminent/);
  assert.match(reducedMotion[1], /animation:\s*none/);
});

/* ---------- Comportamiento dinamico del aviso ---------- */

/* Minimal DOM para ejecutar js/activities-daily.js en un instante concreto.
   className y classList se mantienen sincronizados, como en el navegador. */
function renderBattleSurvival(nowMs) {
  const vm = require("node:vm");

  const makeEl = (tag) => {
    const el = {
      tagName: (tag || "").toUpperCase(),
      children: [],
      _cls: new Set(),
      _text: "",
      style: {},
      attributes: {},
      hidden: false,
      classList: {
        add(c) { el._cls.add(c); },
        remove(c) { el._cls.delete(c); },
        contains(c) { return el._cls.has(c); },
        toggle(c, on) {
          if (on === undefined) {
            if (el._cls.has(c)) el._cls.delete(c); else el._cls.add(c);
          } else if (on) el._cls.add(c); else el._cls.delete(c);
        }
      },
      setAttribute(k, v) { el.attributes[k] = v; },
      getAttribute(k) { return el.attributes[k]; },
      appendChild(c) { el.children.push(c); return c; },
      addEventListener() {}
    };
    Object.defineProperty(el, "className", {
      get() { return [...el._cls].join(" "); },
      set(v) { el._cls = new Set(String(v).split(/\s+/).filter(Boolean)); }
    });
    Object.defineProperty(el, "textContent", {
      get() { return el._text; },
      set(v) { el._text = String(v); }
    });
    Object.defineProperty(el, "offsetWidth", { get() { return 100; } });
    return el;
  };

  const byId = {};
  const doc = {
    documentElement: { getAttribute() { return "es"; }, setAttribute() {}, lang: "" },
    createElement: makeEl,
    getElementById(id) { return byId[id] || null; },
    addEventListener() {}
  };
  byId["bs-body"] = makeEl("tbody");
  byId["bs-tzinfo"] = makeEl("div");
  byId["ad-lists"] = makeEl("div");

  const RealDate = Date;
  const ctx = {
    document: doc,
    window: {
      I18N: null,
      location: { pathname: "/pages/actividades-diarias.html", search: "" },
      setTimeout, clearTimeout
    },
    Date: class extends RealDate {
      constructor(...args) { if (args.length === 0) super(nowMs); else super(...args); }
      static now() { return nowMs; }
    },
    Math, JSON, Object, String, Number, Array, isNaN, parseInt, parseFloat,
    setInterval: () => 0, clearInterval: () => {},
    Intl, console, encodeURIComponent
  };
  ctx.window.setTimeout = setTimeout;
  ctx.window.document = doc;
  vm.createContext(ctx);

  vm.runInContext(read("js/i18n.js"), ctx);
  vm.runInContext(read(pageI18n.daily), ctx);
  vm.runInContext(read("js/activities-daily.js"), ctx);

  const rows = [];
  (function walk(node) {
    for (const child of node.children || []) {
      if (child.tagName === "TR") rows.push(child);
      walk(child);
    }
  })(byId["bs-body"]);

  return rows;
}

test("el aviso se activa exactamente desde T-01:00:00 hasta T-00:00:01", () => {
  /* El instante se expresa en UTC-2: el desplazamiento de origen es de 2 h. */
  const SRC_TO_UTC_MS = 2 * 3600 * 1000;
  const at = (minutesToNext) => Date.UTC(2026, 10, 10, 12, 0) - minutesToNext * 60000 + SRC_TO_UTC_MS;

  const cases = [
    { minutes: 61, alertado: false },
    { minutes: 60, alertado: true },
    { minutes: 59, alertado: true },
    { minutes: 13.33, alertado: true },
    { minutes: 0.01, alertado: true }
  ];

  for (const { minutes, alertado } of cases) {
    const rows = renderBattleSurvival(at(minutes));
    const next = rows.find((r) => r.className.includes("bs-row-third"));
    assert.ok(next, "debe existir la fila de la proxima actividad");

    const tieneAviso = next.classList.contains("bs-imminent");
    assert.equal(tieneAviso, alertado,
      "con " + minutes + " minutos restantes el aviso es " + (alertado ? "activo" : "inactivo"));

    /* El contador conserva su texto con formato T- y no recibe texto extra. */
    assert.match(next.children[0].textContent, /^T- /);
  }
});

test("el aviso afecta al contador, al estado y al evento de la proxima actividad", () => {
  const SRC_TO_UTC_MS = 2 * 3600 * 1000;
  const now = Date.UTC(2026, 10, 10, 12, 0) - 30 * 60000 + SRC_TO_UTC_MS;
  const rows = renderBattleSurvival(now);

  const alertadas = rows.filter((r) => r.classList.contains("bs-imminent"));
  assert.equal(alertadas.length, 1, "solo una fila puede estar alertada");

  /* Es la fila inmediatamente siguiente a la actual. */
  const indiceActual = rows.findIndex((r) => r.className.includes("bs-current"));
  assert.equal(rows.indexOf(alertadas[0]), indiceActual + 1);

  const fila = alertadas[0];

  /* Contador, Estado y Evento reciben el aviso. */
  assert.ok(fila.children[0].classList.contains("bs-counter"));
  assert.ok(fila.children[1].classList.contains("bs-status"));
  assert.ok(fila.children[2].classList.contains("bs-event"));

  /* Su contador lleva siempre el resaltado especial, sea cual sea el evento. */
  assert.ok(fila.children[0].classList.contains("bs-hl-special"));

  /* Actividades y Servidor no se ven afectados por el aviso. */
  assert.ok(!fila.children[3].classList.contains("bs-imminent"));
  assert.ok(!fila.children[4].classList.contains("bs-imminent"));

  /* Ninguna otra fila queda marcada. */
  for (const otra of rows) {
    if (otra === fila) continue;
    assert.ok(!otra.classList.contains("bs-imminent"),
      "ninguna otra fila puede estar alertada");
  }
});

/* ---------- Regresion de las traducciones japonesas ---------- */

test("las traducciones japonesas no contienen textos corruptos", () => {
  const i18n = loadI18n("js/i18n.js", pageI18n.daily, pageI18n.tutorials, pageI18n.rules);

  /* Fragmentos que se corrigieron: no deben reaparecer en ningun idioma. */
  const corruptos = [
    "rob得ます", "Cwす", "領土的建筑", "兵士的训练", "雾囲気",
    "散发的", "estimar", "精 essence", "1.5MHonor", "ポイント上加算"
  ];
  for (const fragmento of corruptos) {
    assert.ok(!JSON.stringify(i18n).includes(fragmento), "no debe existir el fragmento " + JSON.stringify(fragmento));
  }

  const ja = i18n.ja;
  assert.match(ja.videoTutorialTip1, /^王宮で大臣の公式な職位を申請すると、/);
  assert.match(ja.videoTutorialEvent3, /1\.5MのHonorポイント/);
  assert.match(ja.videoTutorialEvent4, /150KのHonorポイント/);
  assert.equal(ja.bsEvents.BUILD, "領土の建設");
  assert.equal(ja.bsEvents.SOLDIER, "兵士の訓練");
  assert.match(ja.rulesRoleDiplomatText, /^良好な雰囲気と同盟内のコミュニケーションを守ります。/);
  assert.match(ja.rulesPositionR2, /^時折参加するプレイヤー/);
  assert.match(ja.rulesPositionR4, /^リーダーチーム：同盟に重要な貢献をし、動機付けを行う/);
  assert.match(ja.rulesPositionR5, /判断して追放します/);
  assert.equal(ja.adActivities.RAVESS.objective, "レイベンのエッセンスを消費する、優先度レイベンの巣");
  assert.equal(ja.adActivities.RAVESS.resource, "レイベンのエッセンス");

  /* Los valores del juego no se alteran al corregir. */
  const tutorialValues = [ja.videoTutorialTip1, ja.videoTutorialPriority3, ja.videoTutorialEvent1, ja.videoTutorialEvent2, ja.videoTutorialEvent3, ja.videoTutorialEvent4].join("\n");
  for (const valor of ["25%", "60%", "1.5M", "150K", "225M", "990M", "Lv.6", "MVP 1", "277"]) {
    assert.ok(tutorialValues.includes(valor), "el japones debe conservar " + valor);
  }
});

test("solo los japones y los chinos contienen caracteres CJK", () => {
  const i18n = loadI18n("js/i18n.js", pageI18n.daily, pageI18n.home, pageI18n.tutorials,
    pageI18n.rules, pageI18n.strategy, pageI18n.contact, pageI18n.kingdom);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  for (const language of languages) {
    if (language === "ja" || language === "zh") continue;
    const body = JSON.stringify(i18n[language]);
    const cjk = body.match(/[一-鿿]/g);
    assert.ok(!cjk, language + " no debe contener caracteres CJK");
  }
});

/* ---------- Subpagina Reino ---------- */

test("reino carga su hoja de estilos propia después de la compartida", () => {
  const html = read("pages/reino.html");
  const sharedPos = html.indexOf('href="../css/style.css"');
  const kingdomPos = html.indexOf('href="../css/reino.css"');

  assert.ok(sharedPos >= 0 && kingdomPos >= 0);
  assert.ok(sharedPos < kingdomPos, "reino.css debe cargarse después de style.css");
  assert.ok(fs.existsSync(path.join(root, "css/reino.css")));
});

test("reino carga su script despues de i18n y de app", () => {
  const html = read("pages/reino.html");
  const i18nPos = html.indexOf('src="../js/i18n.js"');
  const pagePos = html.indexOf('src="../js/i18n/reino/i18n.js"');
  const appPos = html.indexOf('src="../js/app.js"');
  const kingdomPos = html.indexOf('src="../js/reino.js"');

  assert.ok(i18nPos >= 0 && pagePos >= 0 && appPos >= 0 && kingdomPos >= 0);
  assert.ok(i18nPos < pagePos, "el i18n de la pagina debe cargarse antes");
  assert.ok(pagePos < appPos, "app.js debe cargarse despues del i18n de la pagina");
  assert.ok(appPos < kingdomPos, "reino.js debe cargarse despues de app.js");
});

test("reino declara las tres secciones informativas del reino", () => {
  const html = read("pages/reino.html");

  assert.match(html, /id="textKingdomInfo"/);
  assert.match(html, /id="textKingdomWar"/);
  assert.match(html, /id="textKingdomPlans"/);

  assert.match(html, /id="kingdomWarBody"/);
  assert.match(html, /id="kingdomPlansList"/);
});

test("reino ya no declara las secciones de territorios, ubicacion y consejos", () => {
  const html = read("pages/reino.html");
  const js = read("js/reino.js");

  for (const removed of [
    "textKingdomTerritories", "kingdomTerritoryMessage", "kingdomTerritoryEmpty",
    "kingdomTerritoryBody", "kingdomThName", "kingdomThType", "kingdomThCoords", "kingdomThStatus",
    "textKingdomAlliance", "kingdomAllianceMessage", "kingdomAllianceLocation",
    "kingdomAllianceCoords", "kingdomAllianceReference",
    "textKingdomTips", "kingdomTipsMessage", "kingdomTipsList", "kingdomTipsEmpty"
  ]) {
    assert.ok(!html.includes(removed), "reino.html no debe declarar " + removed);
    assert.ok(!js.includes(removed), "reino.js no debe usar " + removed);
  }
});

test("la clasificacion de Guerra de Reinos ofrece selector de evento y filtro de reino", () => {
  const html = read("pages/reino.html");

  assert.match(html, /<select[^>]*id="kingdomWarEvent"/);
  assert.match(html, /<select[^>]*id="kingdomWarKingdomFilter"/);
  assert.match(html, /type="checkbox" id="kingdomWarGroupAlliance"/);
  assert.match(html, /id="kingdomWarThRank"/);
  assert.match(html, /id="kingdomWarThPlayer"/);
  assert.match(html, /id="kingdomWarThPoints"/);
  assert.match(html, /id="kingdomWarThAlliance"/);
  assert.match(html, /id="kingdomWarThKingdom"/);
  assert.match(html, /id="kingdomWarSummary"/);
});

test("la tabla de clasificacion ordena las columnas por rango, reino, alianza, jugador y puntos", () => {
  const html = read("pages/reino.html");

  const order = ["kingdomWarThRank", "kingdomWarThKingdom", "kingdomWarThAlliance", "kingdomWarThPlayer", "kingdomWarThPoints"];
  const positions = order.map((id) => html.indexOf('id="' + id + '"'));

  assert.ok(positions.every((position) => position >= 0), "deben existir las cinco cabeceras");
  for (let i = 1; i < positions.length; i++) {
    assert.ok(positions[i] > positions[i - 1], order[i] + " debe ir despues de " + order[i - 1]);
  }
});

test("reino ya no ofrece el check de agrupacion por Reino", () => {
  const html = read("pages/reino.html");
  const js = read("js/reino.js");

  assert.ok(!html.includes("kingdomWarGroupKingdom"), "reino.html no debe declarar el check por Reino");
  assert.ok(!js.includes("kingdomWarGroupKingdom"), "reino.js no debe usar el check por Reino");
  assert.ok(!js.includes("GROUP_KINGDOM"), "reino.js no debe declarar la agrupacion por Reino");
});

test("el filtro de reino ofrece ambos, oponente y nuestro reino", () => {
  const js = read("js/reino.js");

  assert.match(js, /var FILTER_BOTH = "both"/);
  assert.match(js, /var FILTER_OPPONENT = "opponent"/);
  assert.match(js, /var FILTER_OWN = "own"/);
  assert.match(js, /var OWN_KINGDOM = "277"/);
});

test("la agrupacion por Alianza suma puntos y cuenta jugadores dentro de cada Reino", () => {
  const js = read("js/reino.js");

  assert.match(js, /row\.kingdom \+ "\|" \+ row\.alliance/);
  assert.match(js, /index\[key\]\.points \+= row\.points/);
  assert.match(js, /index\[key\]\.players \+= 1/);
  assert.match(js, /player: String\(item\.players\)/);
});

test("la clasificacion se carga desde db/kvk con un indice de eventos", () => {
  const js = read("js/reino.js");

  assert.match(js, /var KVK_BASE = "\.\.\/db\/kvk\/"/);
  assert.match(js, /var KVK_INDEX = KVK_BASE \+ "index\.json"/);
  assert.ok(fs.existsSync(path.join(root, "db/kvk/index.json")));
});

test("el plano 3D de la Ciudad Real se monta en su contenedor propio", () => {
  const html = read("pages/reino.html");

  assert.match(html, /<div class="kingdom-render" id="kingdomRender">/);
  assert.match(html, /id="kingdomRenderFallback"/);
  assert.match(html, /id="kingdomRenderDescription"/);
  assert.match(html, /id="kingdomRenderTop"/);
  assert.match(html, /id="kingdomRenderReset"/);
  assert.ok(fs.existsSync(path.join(root, "js/reino-castle.js")));
});

test("reino carga Three.js mediante import map y su modulo despues de app", () => {
  const html = read("pages/reino.html");
  const js = read("js/reino-castle.js");

  const mapPos = html.indexOf('type="importmap"');
  const appPos = html.indexOf('src="../js/app.js"');
  const castlePos = html.indexOf('src="../js/reino-castle.js"');

  assert.ok(mapPos >= 0, "reino debe declarar un import map");
  assert.ok(castlePos >= 0, "reino debe cargar su modulo 3D");
  assert.ok(mapPos < castlePos, "el import map debe precede al modulo 3D");
  assert.ok(appPos < castlePos, "reino-castle.js debe cargarse despues de app.js");

  assert.match(html, /"three":\s*"https:\/\/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/build\/three\.module\.js"/);
  assert.match(html, /"three\/addons\/":\s*"https:\/\/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/examples\/jsm\/"/);

  assert.match(js, /from "three"/);
  assert.match(js, /three\/addons\/controls\/OrbitControls\.js/);
  assert.match(js, /three\/addons\/renderers\/CSS2DRenderer\.js/);
});

test("la Ciudad Real tiene cuatro torretas con la Torre Norte al noreste", () => {
  const js = read("js/reino-castle.js");
  const towers = js.match(/\{ id: "(west|north|east|south)", labelKey: "kingdomTower\w+", x: -?\d+, z: -?\d+ \}/g) || [];

  assert.equal(towers.length, 4, "debe haber cuatro torres");
  assert.ok(js.match(/id: "north"[^}]*x: 6, z: -6/), "la Torre Norte debe ocupar la esquina noreste");
  assert.ok(js.match(/id: "west"[^}]*x: -6, z: -6/));
  assert.ok(js.match(/id: "east"[^}]*x: 6, z: 6/));
  assert.ok(js.match(/id: "south"[^}]*x: -6, z: 6/));
});

test("los santuarios se configuran con variante, nivel y posicion", () => {
  const js = read("js/reino-castle.js");
  const sanctuaries = js.match(/\{ id: "sanctuary-\w+", nameKey: "kingdomSanctuary\w+", variant: "(blue|white)", level: \d+, x: -?\d+, z: -?\d+ \}/g) || [];

  assert.ok(sanctuaries.length >= 2, "deben existir los santuarios de ejemplo");
  assert.match(js, /variant === "white" \? COLORS\.white : COLORS\.blue/);
});

test("las torretas son cilindricas y el castillo no tiene muros", () => {
  const js = read("js/reino-castle.js");
  const towerBlock = /function buildTower\(color\) \{([\s\S]*?)\n\}/.exec(js);

  assert.ok(towerBlock, "debe existir buildTower");
  assert.match(towerBlock[1], /CylinderGeometry/, "las torretas deben usar cilindros");
  assert.doesNotMatch(towerBlock[1], /BoxGeometry\(1\.6/, "la base de la torreta no debe ser cubica");
  assert.match(towerBlock[1], /CylinderGeometry\(0\.95, 1\.05, 0\.35/, "base ancha de la torreta");
  assert.match(towerBlock[1], /CylinderGeometry\(0\.58, 0\.66, 1\.9/, "fuste estrecho de la torreta");
  assert.match(towerBlock[1], /CylinderGeometry\(0\.82, 0\.7, 0\.28/, "corona de la torreta");

  assert.doesNotMatch(js, /northWall|eastWall|westWall|southWall/, "no debe haber muros");
  assert.match(js, /CASTLE_HALF \* 2, CASTLE_HALF \* 2, COLORS\.base/, "debe quedar la base gris");
});

test("el terreno usa lodo central y cesped con veinte celdas por lado", () => {
  const js = read("js/reino-castle.js");

  assert.match(js, /const GRASS_CELLS = 20;/);
  assert.match(js, /const GRASS_HALF = MUD_HALF \+ GRASS_CELLS \* CELL_SIZE;/);
  assert.match(js, /mud: 0x8a6a48/, "el lodo debe ser cafe");
  assert.match(js, /grass: 0x6f9153/, "el cesped debe ser verde");
  assert.match(js, /const mud = surface\(MUD_HALF \* 2, MUD_HALF \* 2, COLORS\.mud\)/);
  assert.match(js, /const grass = surface\(GRASS_HALF \* 2, GRASS_HALF \* 2, COLORS\.grass\)/);
});

test("las vistas mantienen el norte hacia arriba", () => {
  const js = read("js/reino-castle.js");

  assert.match(js, /const upTop = new THREE\.Vector3\(0, 0, -1\)/, "la vista superior orienta el norte arriba");
  assert.match(js, /const topPosition = new THREE\.Vector3\(0, 74, 0\.001\)/, "la vista superior es cenital");
  assert.match(js, /const homePosition = new THREE\.Vector3\(0, 26, 34\)/, "la vista inicial mira desde el sur");
  assert.match(js, /setView\(topPosition, new THREE\.Vector3\(0, 0, 0\), upTop\)/);
  assert.match(js, /setView\(homePosition, homeTarget, upHome\)/);
  assert.match(js, /camera\.up\.copy\(up\)/, "el vector up debe fijarse en cada vista");
});

test("la Ciudad Real tiene mas detalle que un bloque simple", () => {
  const js = read("js/reino-castle.js");
  const castleBlock = /function buildCastle\(\) \{([\s\S]*?)\n\}\n/.exec(js);

  assert.ok(castleBlock, "debe existir buildCastle");
  assert.match(castleBlock[1], /buildInnerTurret/, "debe incluir torrecillas interiores");
  assert.match(castleBlock[1], /ConeGeometry/, "debe incluir tejados conicos");
  assert.match(castleBlock[1], /stepWidths/, "debe incluir los escalones de entrada");
  assert.ok((castleBlock[1].match(/edges\(new THREE\.BoxGeometry/g) || []).length >= 5, "debe tener varios volumenes");
});

test("los textos del plano 3D estan traducidos en los doce idiomas", () => {
  const i18n = loadI18n("js/i18n.js", pageI18n.kingdom);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];
  const keys = [
    "kingdomCastleName",
    "kingdomTowerWest", "kingdomTowerNorth", "kingdomTowerEast", "kingdomTowerSouth",
    "kingdomSanctuaryBlue", "kingdomSanctuaryWhite",
    "kingdomRenderDescription", "kingdomRenderTop", "kingdomRenderReset", "kingdomRenderFallback"
  ];

  for (const language of languages) {
    for (const key of keys) {
      assert.equal(typeof i18n[language][key], "string", language + " necesita " + key);
      assert.ok(i18n[language][key].length > 0, language + "/" + key + " no puede estar vacio");
    }
  }
});

test("los textos propios del reino estan traducidos en los doce idiomas", () => {
  const i18n = loadI18n("js/i18n.js", pageI18n.kingdom);
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];
  const keys = [
    "pageKingdomTitle", "pageKingdomLead",
    "kingdomInfoTitle", "kingdomInfoMessage",
    "kingdomWarTitle", "kingdomWarMessage",
    "kingdomWarEventLabel", "kingdomWarGroupAlliance",
    "kingdomWarKingdomFilterLabel", "kingdomWarFilterBoth", "kingdomWarFilterOpponent",
    "kingdomWarRank", "kingdomWarPlayer", "kingdomWarPoints",
    "kingdomWarAlliance", "kingdomWarKingdom", "kingdomWarSummary",
    "kingdomWarLoading", "kingdomWarEmpty", "kingdomWarError",
    "kingdomPlansTitle", "kingdomPlansMessage",
    "kingdomPending"
  ];

  for (const language of languages) {
    for (const key of keys) {
      assert.equal(typeof i18n[language][key], "string", language + " necesita " + key);
      assert.ok(i18n[language][key].length > 0, language + "/" + key + " no puede estar vacio");
    }
  }
});

test("el menu ofrece la entrada Reino y la Biblioteca Estrategica en los doce idiomas", () => {
  const js = read("js/app.js");
  const i18n = read("js/i18n.js");
  const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

  assert.match(js, /\{ file: "reino\.html",\s*key: "navKingdom",\s*titleKey: "pageKingdomTitle" \}/);
  assert.match(js, /\{ file: "estrategia\.html",\s*key: "navStrategy",\s*titleKey: "pageStrategyTitle" \}/);

  for (const language of languages) {
    const block = new RegExp(`${language}:\\s*\\{[\\s\\S]*?navKingdom:"([^"]+)"`).exec(i18n);
    assert.ok(block, "falta navKingdom en " + language);
    assert.ok(block[1].length > 0, language + " necesita un nombre de entrada de menu");
  }

  assert.match(i18n, /navStrategy:"Biblioteca Estratégica"/);
  assert.doesNotMatch(i18n, /navStrategy:"Estrategia"/);
});

test("la hoja de estilos comparte el fondo tematico de la subpagina Reino", () => {
  const css = read("css/style.css");
  assert.match(css, /\.subpage-kingdom\s*\{[^}]*background-image:\s*url\("\.\.\/media\/subpages\/reino\.svg"\)/s);
  assert.ok(fs.existsSync(path.join(root, "media/subpages/reino.svg")));
});
