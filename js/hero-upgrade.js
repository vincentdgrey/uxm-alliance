/* Datos y renderizado de la subpagina HERO UPGRADE.
   Dependencias: js/i18n.js, js/i18n/hero-upgrade/i18n.js y js/app.js (deben cargarse antes). */
(function () {
  "use strict";

  /* ---------- Rutas de datos ---------- */
  var RESEARCH_BASE = "../db/research/";
  var RESEARCH_INDEX = RESEARCH_BASE + "index.json";
  var PLAYER_RESEARCH = "../db/player/research.json";

  /* Clave de almacenamiento local de los niveles actuales. */
  var STORAGE_KEY = "uxm.heroUpgrade.researchLevels";

  var FALLBACK_LANG = "en";

  var state = {
    groups: [],
    technologies: [],
    levels: {},
    rows: [],
    requestId: 0
  };

  function byId(id) { return document.getElementById(id); }

  function resolveLang() {
    var attr = document.documentElement.getAttribute("data-lang");
    if (attr && window.I18N[attr]) return attr;
    var m = /[?&]lang=([a-zA-Z]{2})/.exec(window.location.search);
    if (m && window.I18N[m.toLowerCase()]) return m.toLowerCase();
    var base = ((navigator.language || navigator.userLanguage || "").toLowerCase().split("-"))[0];
    return window.I18N[base] ? base : FALLBACK_LANG;
  }

  var LANG = resolveLang();
  var T = window.I18N[LANG] || window.I18N[FALLBACK_LANG];

  function text(key) {
    return T[key] || window.I18N[FALLBACK_LANG][key] || "";
  }

  /* ---------- Lectura de JSON ---------- */

  /* Los archivos de db/ se guardan con BOM: JSON.parse no lo acepta y
     response.json() falla con esos archivos, por eso se leen como texto. */
  function parseJsonText(textContent) {
    return JSON.parse(String(textContent).replace(/^\uFEFF/, ""));
  }

  function fetchJson(url) {
    return fetch(url, { cache: "no-cache" }).then(function (response) {
      if (!response.ok) throw new Error("No se pudo cargar " + url);
      return response.text();
    }).then(parseJsonText);
  }

  /* ---------- Normalizacion de datos ---------- */

  /* Normaliza el archivo del jugador base. El formato previsto es
     { "levels": { "<Id de la tecnologia>": <nivel actual> } }.
     Un archivo vacio o ausente se interpreta como jugador sin niveles. */
  function normalizePlayerLevels(payload) {
    var levels = {};

    if (!payload || typeof payload !== "object") return levels;

    var source = payload.levels && typeof payload.levels === "object" ? payload.levels : payload;

    Object.keys(source).forEach(function (key) {
      var value = Number(source[key]);
      if (!isFinite(value)) return;
      levels[key] = Math.max(0, Math.trunc(value));
    });

    return levels;
  }

  /* Normaliza una tecnologia: conserva su Id, nombre, grupo y niveles. */
  function normalizeTechnology(technology, group) {
    if (!technology || !technology.Name) return null;

    var levels = Array.isArray(technology.Levels) ? technology.Levels : [];

    return {
      id: String(technology.Id || technology.Name),
      name: String(technology.Name),
      group: String(group || ""),
      maxLevel: Number(technology.MaxLevel) || levels.length || 0,
      levels: levels
    };
  }

  /* Lee el indice de archivos de investigacion y los carga en paralelo. */
  function loadResearch() {
    return fetchJson(RESEARCH_INDEX).then(function (index) {
      var files = Array.isArray(index && index.files) ? index.files : [];
      if (!files.length) return [];

      return Promise.all(files.map(function (file) {
        return fetchJson(RESEARCH_BASE + file).then(function (payload) {
          var group = String((payload && payload.group) || file.replace(/\.json$/, ""));
          var technologies = Array.isArray(payload && payload.technologies) ? payload.technologies : [];

          return technologies.map(function (technology) {
            return normalizeTechnology(technology, group);
          }).filter(Boolean);
        });
      })).then(function (groups) {
        var technologies = [];

        groups.forEach(function (list) {
          list.forEach(function (technology) {
            technologies.push(technology);
          });
        });

        return technologies;
      });
    });
  }

  /* ---------- Niveles del jugador ---------- */

  /* El archivo del jugador base puede estar vacio: en ese caso no hay
     niveles registrados y todas las tecnologias parten de Lv.0. */
  function loadPlayerLevels() {
    return fetch(PLAYER_RESEARCH, { cache: "no-cache" }).then(function (response) {
      if (!response.ok) return {};
      return response.text();
    }).then(function (content) {
      if (!String(content).replace(/^\uFEFF/, "").trim()) return {};
      return parseJsonText(content);
    }).catch(function () {
      return {};
    });
  }

  function readStoredLevels() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return normalizePlayerLevels(parsed);
    } catch (error) {
      return {};
    }
  }

  function writeStoredLevels() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.levels));
    } catch (error) {
      /* Sin almacenamiento disponible la pagina sigue funcionando en memoria. */
    }
  }

  /* ---------- Calculo del siguiente nivel ---------- */

  /* Devuelve el nivel actual de una tecnologia, acotado a su MaxLevel. */
  function currentLevel(technology) {
    var value = Number(state.levels[technology.id]);
    if (!isFinite(value)) value = 0;
    value = Math.trunc(value);
    if (value < 0) value = 0;
    if (value > technology.maxLevel) value = technology.maxLevel;
    return value;
  }

  /* Formatea los requisitos de un nivel como texto legible. */
  function formatRequires(requires) {
    if (!Array.isArray(requires) || !requires.length) return "—";

    return requires.map(function (requirement) {
      if (!requirement) return "";
      var label = String(requirement.Tech || "");
      if (!label) return "";
      return requirement.Lv ? label + " Lv." + requirement.Lv : label;
    }).filter(Boolean).join(", ") || "—";
  }

  /* Construye una fila por tecnologia con su siguiente nivel.
     Las tecnologias que ya alcanzaron su MaxLevel se descartan. */
  function buildRows() {
    var rows = [];

    state.technologies.forEach(function (technology) {
      var level = currentLevel(technology);
      if (level >= technology.maxLevel) return;

      var next = null;

      for (var i = 0; i < technology.levels.length; i++) {
        if (Number(technology.levels[i].Lv) === level + 1) {
          next = technology.levels[i];
          break;
        }
      }

      if (!next) return;

      rows.push({
        id: technology.id,
        group: technology.group,
        technology: technology.name,
        time: String(next.Time || ""),
        timeSeconds: Number(next.TimeSeconds) || 0,
        level: level + 1,
        requires: formatRequires(next.Requires)
      });
    });

    /* Orden ascendente por tiempo real: menor TimeSeconds primero. */
    rows.sort(function (a, b) {
      if (a.timeSeconds !== b.timeSeconds) return a.timeSeconds - b.timeSeconds;
      if (a.group !== b.group) return a.group < b.group ? -1 : 1;
      if (a.technology !== b.technology) return a.technology < b.technology ? -1 : 1;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });

    return rows;
  }

  /* ---------- Renderizado del menu lateral ---------- */

  function renderMenu() {
    var menu = byId("heroUpgradeMenu");
    if (!menu) return;

    menu.innerHTML = "";

    var groups = [];
    var index = {};

    state.technologies.forEach(function (technology) {
      if (!index[technology.group]) {
        index[technology.group] = [];
        groups.push(technology.group);
      }
      index[technology.group].push(technology);
    });

    groups.forEach(function (group, groupIndex) {
      var details = document.createElement("details");
      details.className = "hero-upgrade-menu-group";
      if (groupIndex === 0) details.open = true;

      var summary = document.createElement("summary");
      summary.textContent = group;
      details.appendChild(summary);

      var list = document.createElement("ul");
      list.className = "hero-upgrade-menu-list";

      index[group].forEach(function (technology) {
        var item = document.createElement("li");
        item.className = "hero-upgrade-menu-item";

        var name = document.createElement("span");
        name.className = "hero-upgrade-menu-name";
        name.textContent = technology.name;
        item.appendChild(name);

        var input = document.createElement("input");
        input.type = "number";
        input.className = "form-control hero-upgrade-menu-level";
        input.min = "0";
        input.max = String(technology.maxLevel);
        input.step = "1";
        input.value = String(currentLevel(technology));
        input.dataset.techId = technology.id;
        input.setAttribute("aria-label", technology.name + " — " + text("heroUpgradeCurrentLevelLabel"));
        item.appendChild(input);

        list.appendChild(item);
      });

      details.appendChild(list);
      menu.appendChild(details);
    });
  }

  /* ---------- Renderizado de la tabla ---------- */

  function renderTable() {
    var body = byId("heroUpgradeTableBody");
    var empty = byId("heroUpgradeEmpty");
    var summary = byId("heroUpgradeSummary");

    if (body) body.innerHTML = "";

    if (empty) empty.hidden = state.rows.length > 0;

    if (summary) {
      summary.textContent = text("heroUpgradeSummary")
        .replace("{count}", String(state.rows.length))
        .replace("{technologies}", String(state.technologies.length));
    }

    if (!body) return;

    state.rows.forEach(function (row) {
      var tr = document.createElement("tr");

      var groupCell = document.createElement("td");
      groupCell.textContent = row.group;
      tr.appendChild(groupCell);

      var timeCell = document.createElement("td");
      timeCell.className = "hero-upgrade-cell-time";
      timeCell.textContent = row.time;
      tr.appendChild(timeCell);

      var technologyCell = document.createElement("td");
      technologyCell.textContent = row.technology;
      tr.appendChild(technologyCell);

      var levelCell = document.createElement("td");
      levelCell.className = "hero-upgrade-cell-level";
      levelCell.textContent = String(row.level);
      tr.appendChild(levelCell);

      var requiresCell = document.createElement("td");
      requiresCell.textContent = row.requires;
      tr.appendChild(requiresCell);

      body.appendChild(tr);
    });
  }

  function refresh() {
    state.rows = buildRows();
    renderTable();
  }

  /* ---------- Interaccion del menu ---------- */

  /* Busca la tecnologia a la que pertenece un campo de nivel. */
  function findTechnology(id) {
    for (var i = 0; i < state.technologies.length; i++) {
      if (state.technologies[i].id === id) return state.technologies[i];
    }
    return null;
  }

  /* Normaliza un nivel al rango permitido de la tecnologia. */
  function normalizeLevel(value, technology) {
    var level = Number(value);
    if (!isFinite(level)) level = 0;
    level = Math.trunc(level);
    if (level < 0) level = 0;
    if (level > technology.maxLevel) level = technology.maxLevel;
    return level;
  }

  /* Guarda el nivel indicado y recalcula la tabla.
     El campo recibe el valor ya normalizado para que nunca muestre
     un nivel fuera del rango de la tecnologia. */
  function setLevel(id, value, input) {
    var technology = findTechnology(id);
    if (!technology) return;

    var level = normalizeLevel(value, technology);

    state.levels[id] = level;

    if (input && input.value !== String(level)) input.value = String(level);

    writeStoredLevels();
    refresh();
  }

  /* La rueda del mouse sube o baja un nivel sobre el campo enfocado. */
  function handleWheel(event) {
    var input = event.target;

    if (!input || input.tagName !== "INPUT") return;
    if (!input.classList.contains("hero-upgrade-menu-level")) return;
    if (!event.deltaY) return;

    event.preventDefault();

    var step = event.deltaY < 0 ? 1 : -1;
    var current = Number(input.value);
    if (!isFinite(current)) current = 0;

    setLevel(input.dataset.techId, current + step, input);
  }

  function initMenu() {
    var menu = byId("heroUpgradeMenu");
    if (!menu) return;

    menu.addEventListener("input", function (event) {
      var input = event.target;
      if (!input || input.tagName !== "INPUT") return;
      if (!input.classList.contains("hero-upgrade-menu-level")) return;
      setLevel(input.dataset.techId, input.value, input);
    });

    menu.addEventListener("wheel", handleWheel, { passive: false });
  }

  /* ---------- Inicializacion ---------- */

  function init() {
    var loading = byId("heroUpgradeMenuLoading");
    var empty = byId("heroUpgradeEmpty");

    initMenu();

    Promise.all([loadResearch(), loadPlayerLevels()]).then(function (results) {
      state.technologies = results[0];
      state.levels = Object.assign({}, normalizePlayerLevels(results[1]), readStoredLevels());

      if (loading) loading.remove();

      renderMenu();
      refresh();

      if (empty && !state.technologies.length) {
        empty.hidden = false;
        empty.textContent = text("heroUpgradeError");
      }
    }, function () {
      if (loading) loading.textContent = text("heroUpgradeError");
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("heroUpgradeError");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
