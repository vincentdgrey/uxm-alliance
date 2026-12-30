const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const pages = [
  { id: "index", html: "index.html", script: "js/i18n/index/i18n.js", file: "js/i18n/index/i18n.js" },
  { id: "actividades-diarias", html: "pages/actividades-diarias.html", script: "../js/i18n/actividades-diarias/i18n.js", file: "js/i18n/actividades-diarias/i18n.js" },
  { id: "reino", html: "pages/reino.html", script: "../js/i18n/reino/i18n.js", file: "js/i18n/reino/i18n.js" },
  { id: "alliance", html: "pages/alliance.html", script: "../js/i18n/alliance/i18n.js", file: "js/i18n/alliance/i18n.js" },
  { id: "hero-upgrade", html: "pages/hero-upgrade.html", script: "../js/i18n/hero-upgrade/i18n.js", file: "js/i18n/hero-upgrade/i18n.js" },
  { id: "normas-uxm", html: "pages/normas-uxm.html", script: "../js/i18n/normas-uxm/i18n.js", file: "js/i18n/normas-uxm/i18n.js" },
  { id: "video-tutoriales", html: "pages/video-tutoriales.html", script: "../js/i18n/video-tutoriales/i18n.js", file: "js/i18n/video-tutoriales/i18n.js" },
  { id: "estrategia", html: "pages/estrategia.html", script: "../js/i18n/estrategia/i18n.js", file: "js/i18n/estrategia/i18n.js" },
  { id: "contact", html: "pages/contact.html", script: "../js/i18n/contact/i18n.js", file: "js/i18n/contact/i18n.js" }
];

const languages = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

function loadI18n(pageId) {
  const page = pages.find((item) => item.id === pageId);
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read("js/i18n.js"), context);
  vm.runInContext(read(page.file), context);
  return context.window.I18N;
}

test("cada pagina carga el nucleo y su archivo i18n antes de app.js", () => {
  for (const page of pages) {
    const html = read(page.html);
    const corePos = html.indexOf(page.id === "index" ? 'src="js/i18n.js"' : 'src="../js/i18n.js"');
    const pagePos = html.indexOf(`src="${page.script}"`);
    const appPos = html.indexOf(page.id === "index" ? 'src="js/app.js"' : 'src="../js/app.js"');
    assert.ok(corePos >= 0, `${page.id} debe cargar js/i18n.js`);
    assert.ok(pagePos >= 0, `${page.id} debe cargar ${page.script}`);
    assert.ok(appPos >= 0, `${page.id} debe cargar app.js`);
    assert.ok(corePos < pagePos && pagePos < appPos, `${page.id} debe respetar el orden i18n`);
  }
});

test("cada pagina carga solo su propio archivo i18n especifico", () => {
  for (const page of pages) {
    const html = read(page.html);
    for (const other of pages) {
      if (other.id === page.id) continue;
      assert.ok(!html.includes(other.script), `${page.id} no debe cargar ${other.script}`);
    }
  }
});

test("los archivos i18n de pagina amplian window.I18N en los doce idiomas", () => {
  for (const page of pages) {
    const i18n = loadI18n(page.id);
    assert.deepEqual(Object.keys(i18n).sort(), [...languages].sort(), page.id);
    for (const lang of languages) {
      assert.equal(typeof i18n[lang].name, "string", `${page.id}/${lang} necesita nombre`);
      assert.ok(Object.keys(i18n[lang]).length > 1, `${page.id}/${lang} necesita textos propios`);
    }
  }
});

test("los codigos de actividades coinciden con ACTIVITY_CODE", () => {
  const source = read("js/activities-daily.js");
  const match = source.match(/var ACTIVITY_CODE = (\[[\s\S]*?\n  \]);/);
  assert.ok(match, "debe existir ACTIVITY_CODE");
  const context = {};
  vm.createContext(context);
  vm.runInContext("var ACTIVITY_CODE = " + match[1], context);
  const rows = context.ACTIVITY_CODE;

  const i18n = loadI18n("actividades-diarias");
  const canonicalCodes = Object.keys(i18n.es.adActivities);
  const expectedCodes = rows.map((row) => row.code);

  /* El catalogo no declara codigos duplicados. */
  assert.equal(new Set(expectedCodes).size, expectedCodes.length, "ACTIVITY_CODE no debe repetir codigos");

  for (const language of languages) {
    const activities = i18n[language].adActivities;
    assert.deepEqual(Object.keys(activities), canonicalCodes, language);
    for (const code of expectedCodes) {
      assert.ok(activities[code], language + " debe traducir " + code);
    }
  }
});

test("las traducciones pendientes de integrar en los datos son solo CHEESE7", () => {
  const i18n = loadI18n("actividades-diarias");
  const source = read("js/activities-daily.js");
  const match = source.match(/var ACTIVITY_CODE = (\[[\s\S]*?\n  \]);/);
  const context = {};
  vm.createContext(context);
  vm.runInContext("var ACTIVITY_CODE = " + match[1], context);
  const expectedCodes = context.ACTIVITY_CODE.map((row) => row.code);

  for (const language of languages) {
    const codes = Object.keys(i18n[language].adActivities);
    const pending = codes.filter((code) => !expectedCodes.includes(code));
    assert.deepEqual(pending, ["CHEESE7"], language);
  }
});

test("los textos españoles manuales se conservan como fuente de traduccion", () => {
  const activities = loadI18n("actividades-diarias").es.adActivities;
  const expected = {
    CON1SP: { objective: "Usa Aceleración de Construcción, Activa Ministerio Construcción", resource: "Acelerador Construcción" },
    TCH1SP: { objective: "Usa Aceleración de Investigación, Activa Ministerio Investigación", resource: "Acelerador Desarrollo" },
    TCHMGH: { objective: "Aumenta el Poder de Tecnología, Buscar Investigaciones con Pergamino de Estudio", resource: "Pergamino de Estudio" },
    SHRDSR: { objective: "Consume Fragmento de Héroe [SR], prioriza en tu héroe a Promover, ejemplo Robin", resource: "Fragmento de Héroe SR" },
    SHRDSS: { objective: "Consume Fragmento de Héroe [SSR], prioriza en tu héroe a Promover, ejemplo Claire o Bella", resource: "Fragmento de Héroe SSR" },
    SHRDUR: { objective: "Consume Fragmento de Héroe [UR], prioriza DPS > Soporte > Tanque", resource: "Fragmento de Héroe UR" },
    SKILLB: { objective: "Usa Insignia de Habilidad, Prioridad Aumentar Habilidad Héroe UR", resource: "Insignia de Habilidad" },
    WEAPON: { objective: "Consume Fragmento de Arma Exclusiva: Crimson Greatsword, Forest Blade, Thorn Shackles, Crimson Edge, Puppet Frame, Wolven Claw", resource: "Arma Exclusiva" },
    WAKEUP: { objective: "Consume Fragmento Despertar de Héroe u Omnifragmento de Despertar", resource: "Despertar Héroe" },
    SOLD1TRN: { objective: "Usa Aceleración de Entrenamiento, Promover a T9/T10, Activa Ministerio de Guerra", resource: "Acelerador Entrenamiento" },
    SOLDT10: { objective: "Entrenar Soldados, Prioridad PROMOVER a Nivel Máximo T9/T10 (menor tiempo aceleración)", resource: "Soldado T10" },
    ELIXIR: { objective: "200K Pts Personales, recibe 30K Medallas de Fama, Capturar Taller de Alquimia → Puesto de Observación → Castillo del Elixir + Reliquia de Guerra / Altar Maldito", resource: "Castillo del Elixir" },
    FALCON: { objective: "Completa TODAS las Misiones del Halcón, 10 ó 11 cada 6 Horas", resource: "Torre del Halcón" },
    DYFALCON: { objective: "Inicia Misiones Halcón, mantiene en espera 35 ó 40, guardar para completar siguiente reinicio", resource: "Torre del Halcón" },
    CRVNUR: { objective: "Envía 4 Caravanas [UR], 1 a la vez con el escuadrón mas fuerte", resource: "Caravanas" },
    OPENUR: { objective: "Ejecuta 7 Operaciones Encubiertas [UR], mínimo 6 [UR], la séptima más difícil opcional [SSR]", resource: "Operaciones Encubiertas" },
    ANTX: { objective: "Consume Antitoxinas x660, priorizar primer escuadrón UR", resource: "Suministros Antídoto" },
    STMN: { objective: "Puntos por usar tu Resistencia, usa y compra, disponible 24 botellas en Tienda VIP", resource: "Botella Resistencia" },
    DYBOTT: { objective: "Guarda Botellas de Resistencia para la Próxima Fase del Cuervo, siguiente Reinicio del juego", resource: "Botella Resistencia" },
    DYBOTWAR: { objective: "Guarda Botellas de Resistencia para la Fase de Guerra", resource: "Botella Resistencia" },
    HERBS: { objective: "Recolecta Hierbas x60 en Jardín de Hierbas [8H 1.1M], Prioridad Baja Lv.10", resource: "Jardín de Hierbas" },
    GRAIN: { objective: "Recolecta Grano x100 en Granja [6.5H 2.2M], Prioridad Alta Lv.10", resource: "Granja" },
    WOOD: { objective: "Recolecta Madera x100 en Aserradero [6.5H 2.2M], Prioridad Alta Lv.10", resource: "Aserradero" },
    DYGRAIN: { objective: "Oportunidad, Inicia la Recolección de Grano Lv.10 [6.5H 2.2M]", resource: "Granja" },
    DYWOOD: { objective: "Oportunidad, Inicia la Recolección de Madera Lv.10 [6.5H 2.2M]", resource: "Aserradero" },
    DYFARMS: { objective: "Oportunidad, Inicia la Recolección de Madera / Grano Lv.10 [6.5H 2.2M]", resource: "Aserradero / Granja" },
    DYHERBS: { objective: "Oportunidad, Inicia la Recolección de Hierbas Lv.10 [8H 1.1M]", resource: "Jardín de Hierbas" },
    CONMGH: { objective: "Aumenta el Poder de Un Edificio, Prefiere tiempos de construcción cortos", resource: "Mejora Edificio" },
    SCRAMBLE: { objective: "100K Puntos de Honor, Captura/Defiende una Granja en el lodo, recibe 10K Medallas de Fama", resource: "Granjas de la Ciudad Real" },
    KWAR: { objective: "1.5M Puntos de Honor, Derrota/Pierde/Cura Soldados en Guerra, recibe 20K Medallas de Fama", resource: "Guerra de Reinos (KvK)" },
    CUMULUS: { objective: "150K Cristales Purificados Minando, recibe 10K Medallas de Fama, 30min duración", resource: "Cúmulos de Cristal" },
    EPIUR: { objective: "Obtén Fragmentos de Epígrafe UR, usar toda clase de cofre Epígrafe", resource: "Cofres de Epígrafes" },
    RAVESS: { objective: "Consume Esencia de Cuervo, Prioridad Nido de Cuervo", resource: "Esencia de Cuervo" },
    RAVFRT: { objective: "Consume Fruta de Cuervo, Prioridad Nido de Cuervo", resource: "Fruta de Cuervo" },
    RAVCH1: { objective: "Abre Cofre de Equipo de Cuervo", resource: "Cofre de Cuervo" },
    TCKSUR: { objective: "Reclutar Supervivientes, Usar TODOS los Tickets de Superviviente", resource: "Ticket de Superviviente" },
    FREETS: { objective: "Usa SOLO 1 Ticket GRATIS de Superviviente", resource: "Ticket de Superviviente" },
    TCKHER: { objective: "Reclutar Héroes, Usar TODOS los Tickets de Héroe, cada 50 obtienes Héroe UR", resource: "Ticket de Héroe" },
    FREETH: { objective: "Usa SOLO 1 Ticket GRATIS de Héroe", resource: "Ticket de Héroe" },
    HEA1SP: { objective: "Usa Aceleración de Curación, Buff de Curación +150%", resource: "Acelerador Curación" },
    DYHOSPITAL: { objective: "NO Cures Soldados; Mantener en el Hospital, para usar aceleradores curación el día de Guerra", resource: "Hospital" },
    DYELITE: { objective: "Prefiere gastar Resistencia en el Evento de Monstruos del Día, Recompensas Especiales Ladron de Oro / Condesa / Enfermera / Elite, ", resource: "Monstruos" },
    EQGEAR: { objective: "Usa Piedra de Equipo para Mejorar Espadas > Botas > Guanteletes > Armadura, Prioridad en Equipo UR", resource: "Piedra de Equipo" },
    EQBPRN: { objective: "Usa Plano de Equipo Espadas > Botas, Promueve para Desbloquear Niveles y Estadísticas Adicionales UR", resource: "Plano el Equipo" },
    SHIELD: { objective: "Activa Escudos!, 5 Escudos Gratis 8H, Tienda de la Alianza Compra 24H", resource: "Escudo" },
    DYSOLDIER: { objective: "{train-time} Hrs es el Tiempo de Entrenamiento Optimo T6/T7 [ Próxima Batalla de Supervivencia {countdown-end} ]", staticObjective: "Entrena Soldados T6 o T7; Promover el Día de Preparación de Guerra", resource: "Soldado T7" },
    DYWALL: { objective: "Retira tus soldados del Muro; Día de Guerra", resource: "Muro Santuario" },
    CHEESE7: { objective: "350M de Daño al Ladrón del Queso Lv.7, 30min duración, 1.4B de daño para el MVP1", resource: "Trampa del Queso" },
    UNDEAD: { objective: "Resistir 20 Oleadas de No Muertos, Colocar/Reforzar soldados en el Muro, Evento programado", resource: "Murallas" },
    DEMONW: { objective: "Rey Demonio Guerrero [x10 Golpes], Daño Héroe Montaraz +50%, 4 DPS + 1 Soporte", resource: "Rey Demonio" },
    DEMONR: { objective: "Rey Demonio Montaraz [x10 Golpes], Daño Héroe Brujo +50%, 4 DPS + 1 Soporte", resource: "Rey Demonio" },
    DEMONZ: { objective: "Rey Demonio Brujo [x10 Golpes], Daño Héroe Guerrero +50%, 4 DPS + 1 Soporte", resource: "Rey Demonio" },
    BSBUILD: { objective: "★ 800 Insignias de Habilidad, Oportunidad al Terminar Construcciones [subir 30.000 poder] ó Acelerar [50H]", resource: "Edificios" },
    BSHERO: { objective: "★ 800 Insignias de Habilidad, Oportunidad al Usar [23.4M] Antitoxinas ó [30] Tickets de Héroe", resource: "Heroes" },
    BSRAVEN: { objective: "★ 800 Insignias de Habilidad, Oportunidad de usar Stamina/Energía en [15] Rallys ó Fruta de Cuervo", resource: "Cuervo" },
    BSSOLDIER: { objective: "★ 800 Insignias de Habilidad, Oportunidad de entrenar [2.800] Soldados ó Acelerar [17H] Entrenamiento", resource: "Soldados" },
    BSTECH: { objective: "★ 800 Insignias de Habilidad, Oportunidad al Terminar Investigación [subir 30.000 poder] ó Acelerar [50H]", resource: "Investigación" },
    BSTRAIN: { objective: "Consejo: Tiempo de Entrenamiento Optimo {time}, hasta la proxima Batalla de Supervivencia de Soldados", resource: "Soldados" },
    OFFBUILD: { objective: "Próxima Batalla Supervivencia, Terminar Construcciones [subir 30.000 poder] ó Acelerar [50H] Construcción", resource: "Edificios" },
    OFFHERO: { objective: "Próxima Batalla Supervivencia, Usar [23.4M] Antitoxinas ó [30] Tickets de Héroe", resource: "Heroes" },
    OFFRAVEN: { objective: "Próxima Batalla Supervivencia, Usar Stamina/Energía en [15] Rallys ó Fruta de Cuervo", resource: "Cuervo" },
    OFFSOLDIER: { objective: "Próxima Batalla Supervivencia, Entrenar [2.800] Soldados ó Acelerar [17H] Entrenamiento", resource: "Soldados" },
    OFFTECH: { objective: "Próxima Batalla Supervivencia, Terminar Investigación [subir 30.000 poder] ó Acelerar [50H] Investigación", resource: "Investigación" }
  };

  for (const [code, values] of Object.entries(expected)) {
    assert.deepEqual({ ...activities[code] }, values, code);
  }
});

test("todas las traducciones de actividades cubren los codigos canonicos", () => {
  const i18n = loadI18n("actividades-diarias");
  const canonicalCodes = Object.keys(i18n.es.adActivities);
  assert.ok(canonicalCodes.length > 0);

  for (const lang of languages) {
    const activities = i18n[lang].adActivities;
    assert.equal(Object.keys(activities).length, canonicalCodes.length, lang);
    for (const code of canonicalCodes) {
      assert.equal(typeof activities[code].objective, "string", `${lang}/${code}`);
      assert.equal(typeof activities[code].resource, "string", `${lang}/${code}`);
    }
  }
});

test("los marcadores dinamicos se conservan en todas las traducciones", () => {
  const i18n = loadI18n("actividades-diarias");

  for (const lang of languages) {
    const objective = i18n[lang].adActivities.DYSOLDIER.objective;
    assert.ok(objective.includes("{train-time}"), `${lang}/DYSOLDIER debe conservar {train-time}`);
    assert.ok(objective.includes("{countdown-end}"), `${lang}/DYSOLDIER debe conservar {countdown-end}`);
  }

  /* El resto de marcadores declarados en el archivo i18n tambien deben
     sobrevivir a la traduccion de cada idioma. */
  const markers = ["{train-time}", "{countdown-end}", "{time}"];
  for (const lang of languages) {
    for (const code of Object.keys(i18n[lang].adActivities)) {
      const objective = i18n[lang].adActivities[code].objective;
      for (const marker of markers) {
        const canonical = i18n.es.adActivities[code].objective.includes(marker);
        assert.equal(objective.includes(marker), canonical, `${lang}/${code} y ${marker}`);
      }
    }
  }
});
