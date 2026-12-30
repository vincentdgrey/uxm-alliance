/* Datos y renderizado de la subpagina Reino.
   Dependencias: js/i18n.js, js/i18n/kingdom/i18n.js y js/app.js (deben cargarse antes). */
(function () {
  "use strict";

  /* ---------- Datos del Reino ---------- */
  /* La clasificacion de Guerra de Reinos vive en db/kvk.
     Aqui solo se declaran los planes de batalla del Reino. */
  var KINGDOM = {
    plans: []
  };

  var FALLBACK_LANG = "en";

  /* ---------- Clasificacion personal de Guerra de Reinos ---------- */
  /* Los eventos viven en db/kvk. Cada archivo se nombra kvk-<reino>-<yymmdd>.json
     y declara opponents, event_date y ranking. El indice db/kvk/index.json
     enumera los archivos disponibles, porque el sitio es estatico. */
  var KVK_BASE = "../db/kvk/";
  var KVK_INDEX = KVK_BASE + "index.json";
  var KVK_FILE_PATTERN = /^kvk-(\d+)-(\d{6})\.json$/;

  /* Reino al que pertenece la Alianza UXM. */
  var OWN_KINGDOM = "277";

  /* Filtros disponibles sobre el reino de cada registro. */
  var FILTER_BOTH = "both";
  var FILTER_OPPONENT = "opponent";
  var FILTER_OWN = "own";

  var state = {
    events: [],
    rows: [],
    filter: FILTER_BOTH,
    grouped: false,
    requestId: 0
  };

  function byId(id) { return document.getElementById(id); }

  function resolveLang() {
    var attr = document.documentElement.getAttribute("data-lang");
    if (attr && window.I18N[attr]) return attr;
    var m = /[?&]lang=([a-zA-Z]{2})/.exec(window.location.search);
    if (m && window.I18N[m[1].toLowerCase()]) return m[1].toLowerCase();
    var base = ((navigator.language || navigator.userLanguage || "").toLowerCase().split("-"))[0];
    return window.I18N[base] ? base : FALLBACK_LANG;
  }

  var LANG = resolveLang();
  var T = window.I18N[LANG] || window.I18N[FALLBACK_LANG];

  function text(key) {
    return T[key] || window.I18N[FALLBACK_LANG][key] || "";
  }

  /* ---------- Planes de batalla ---------- */
  function initPlans() {
    var box = byId("kingdomPlansList");
    var empty = byId("kingdomPlansEmpty");
    if (!box) return;

    box.innerHTML = "";

    if (!KINGDOM.plans.length) {
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;

    KINGDOM.plans.forEach(function (plan, index) {
      var card = document.createElement("article");
      card.className = "kingdom-plan";

      var title = document.createElement("h4");
      title.className = "kingdom-plan-title";
      title.textContent = plan.title;
      card.appendChild(title);

      if (plan.summary) {
        var summary = document.createElement("p");
        summary.className = "kingdom-plan-summary";
        summary.textContent = plan.summary;
        card.appendChild(summary);
      }

      if (plan.steps && plan.steps.length) {
        var list = document.createElement("ol");
        list.className = "kingdom-plan-steps";
        plan.steps.forEach(function (step) {
          var li = document.createElement("li");
          li.textContent = step;
          list.appendChild(li);
        });
        card.appendChild(list);
      }

      card.setAttribute("data-index", String(index));
      box.appendChild(card);
    });
  }

  /* ---------- Lectura de los datos de Guerra de Reinos ---------- */

  function fetchJson(url) {
    return fetch(url, { cache: "no-cache" }).then(function (response) {
      if (!response.ok) throw new Error("No se pudo cargar " + url);
      return response.json();
    });
  }

  /* Interpreta el nombre kvk-<reino>-<yymmdd>.json. */
  function parseEventFile(file) {
    var match = KVK_FILE_PATTERN.exec(file || "");
    if (!match) return null;

    return {
      file: file,
      opponent: match[1],
      dateShort: match[2],
      label: match[2] + " #" + match[1]
    };
  }

  /* Ordena los eventos por fecha descendente y luego por reino. */
  function sortEvents(events) {
    return events.slice().sort(function (a, b) {
      if (a.dateShort !== b.dateShort) return a.dateShort < b.dateShort ? 1 : -1;
      return a.opponent < b.opponent ? -1 : (a.opponent > b.opponent ? 1 : 0);
    });
  }

  /* Normaliza las filas del JSON, cuyas claves son las del juego.
     El nombre del jugador llega limpio en Player, sin el prefijo de
     alianza ni el sufijo de reino. */
  function normalizeRows(rows) {
    if (!Array.isArray(rows)) return [];

    return rows.map(function (row, index) {
      return {
        rank: Number(row["Clasificación"]) || index + 1,
        player: String(row["Player"] || ""),
        points: Number(row["Puntos"]) || 0,
        alliance: String(row["Alianza"] || ""),
        kingdom: String(row["Reino"] || "")
      };
    });
  }

  function loadEventIndex() {
    return fetchJson(KVK_INDEX).then(function (index) {
      var files = Array.isArray(index && index.files) ? index.files : [];
      var events = [];

      files.forEach(function (file) {
        var event = parseEventFile(file);
        if (event) events.push(event);
      });

      return sortEvents(events);
    });
  }

  /* Busca en el archivo el evento que corresponde al nombre del archivo. */
  function pickEvent(payload, event) {
    var list = Array.isArray(payload) ? payload : [payload];

    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item || typeof item !== "object") continue;
      if (String(item.opponents) === event.opponent) return item;
    }

    return list[0] || null;
  }

  function loadEvent(event) {
    var requestId = ++state.requestId;

    return fetchJson(KVK_BASE + event.file).then(function (payload) {
      /* Una respuesta anterior no debe pisar el evento ya seleccionado. */
      if (requestId !== state.requestId) return null;

      var item = pickEvent(payload, event) || {};
      state.rows = normalizeRows(item.ranking);
      renderRanking();
    }, function () {
      if (requestId !== state.requestId) return null;
      state.rows = [];
      renderRanking(true);
    });
  }

  /* ---------- Filtrado por reino ---------- */

  /* Reino contrincante del evento cargado, con su prefijo. */
  function opponentKingdom() {
    for (var i = 0; i < state.events.length; i++) {
      if (state.events[i].file === currentEventFile()) return "#" + state.events[i].opponent;
    }
    return "";
  }

  /* Deja solo los registros del reino seleccionado. */
  function filterRows(rows) {
    if (state.filter === FILTER_BOTH) return rows.slice();

    var wanted = state.filter === FILTER_OWN ? "#" + OWN_KINGDOM : opponentKingdom();

    return rows.filter(function (row) {
      return row.kingdom === wanted;
    });
  }

  /* ---------- Agrupacion por Alianza ---------- */

  /* Agrupa por la combinacion Reino + Alianza y suma los puntos.
     La columna Jugador pasa a mostrar la cantidad de jugadores. */
  function groupRows(rows) {
    var groups = [];
    var index = {};

    rows.forEach(function (row) {
      var key = row.kingdom + "|" + row.alliance;

      if (!index[key]) {
        index[key] = {
          kingdom: row.kingdom,
          alliance: row.alliance,
          points: 0,
          players: 0
        };
        groups.push(index[key]);
      }

      index[key].points += row.points;
      index[key].players += 1;
    });

    groups.sort(function (a, b) {
      if (b.points !== a.points) return b.points - a.points;
      if (a.kingdom !== b.kingdom) return a.kingdom < b.kingdom ? -1 : 1;
      return a.alliance < b.alliance ? -1 : (a.alliance > b.alliance ? 1 : 0);
    });

    /* La clasificacion de las agrupaciones se recalcula desde 1. */
    return groups.map(function (item, index2) {
      return {
        rank: index2 + 1,
        player: String(item.players),
        points: item.points,
        alliance: item.alliance,
        kingdom: item.kingdom,
        players: item.players
      };
    });
  }

  /* ---------- Renderizado de la tabla ---------- */

  function formatPoints(value) {
    try {
      return new Intl.NumberFormat(LANG).format(value);
    } catch (error) {
      return String(value);
    }
  }

  /* La alianza se muestra entre corchetes. */
  function formatAlliance(alliance) {
    return alliance ? "[" + alliance + "]" : "";
  }

  function renderHeaders() {
    setHeader("kingdomWarThRank", text("kingdomWarRank"));
    setHeader("kingdomWarThKingdom", text("kingdomWarKingdom"));
    setHeader("kingdomWarThAlliance", text("kingdomWarAlliance"));
    setHeader("kingdomWarThPlayer", text("kingdomWarPlayer"));
    setHeader("kingdomWarThPoints", text("kingdomWarPoints"));
  }

  function setHeader(id, value) {
    var el = byId(id);
    if (el) el.textContent = value;
  }

  function appendCell(row, value, className) {
    var td = document.createElement("td");
    td.textContent = value;
    if (className) td.className = className;
    row.appendChild(td);
  }

  /* El resumen se calcula sobre los jugadores filtrados, de modo que los
     puntos totales no cambian al agrupar. */
  function renderSummary(rows) {
    var summary = byId("kingdomWarSummary");
    if (!summary) return;

    if (!rows.length) {
      summary.textContent = "";
      return;
    }

    var total = rows.reduce(function (sum, row) { return sum + row.points; }, 0);
    summary.textContent = text("kingdomWarSummary")
      .replace("{players}", String(rows.length))
      .replace("{points}", formatPoints(total));
  }

  function renderRanking(failed) {
    var body = byId("kingdomWarBody");
    var empty = byId("kingdomWarEmpty");
    var table = document.querySelector(".kingdom-war-table");
    if (!body) return;

    body.innerHTML = "";

    if (failed) {
      if (table) table.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("kingdomWarError");
      }
      renderSummary([]);
      return;
    }

    var players = filterRows(state.rows);
    var rows = state.grouped ? groupRows(players) : players;

    renderHeaders();

    if (!rows.length) {
      if (table) table.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("kingdomWarEmpty");
      }
      renderSummary([]);
      return;
    }

    if (table) table.hidden = false;
    if (empty) empty.hidden = true;

    rows.forEach(function (row) {
      var tr = document.createElement("tr");

      appendCell(tr, String(row.rank), "kingdom-war-cell-rank");
      appendCell(tr, row.kingdom, "kingdom-war-cell-kingdom");
      appendCell(tr, formatAlliance(row.alliance), "kingdom-war-cell-alliance");
      appendCell(tr, row.player, "kingdom-war-cell-player");
      appendCell(tr, formatPoints(row.points), "kingdom-war-cell-points");

      body.appendChild(tr);
    });

    renderSummary(players);
  }

  /* ---------- Controles ---------- */

  function fillEventSelect(events) {
    var select = byId("kingdomWarEvent");
    if (!select) return;

    select.innerHTML = "";

    events.forEach(function (event) {
      var option = document.createElement("option");
      option.value = event.file;
      option.textContent = event.label;
      select.appendChild(option);
    });

    /* Se deja marcado el evento mas reciente. */
    if (events.length) select.value = events[0].file;
  }

  /* El filtro de reino ofrece ambos, el oponente y nuestro reino. */
  function fillKingdomFilter() {
    var select = byId("kingdomWarKingdomFilter");
    if (!select) return;

    select.innerHTML = "";

    var options = [
      { value: FILTER_BOTH, label: text("kingdomWarFilterBoth") },
      { value: FILTER_OPPONENT, label: text("kingdomWarFilterOpponent") },
      { value: FILTER_OWN, label: OWN_KINGDOM }
    ];

    options.forEach(function (option) {
      var el = document.createElement("option");
      el.value = option.value;
      el.textContent = option.label;
      select.appendChild(el);
    });

    select.value = state.filter;
  }

  function currentEventFile() {
    var select = byId("kingdomWarEvent");
    return select ? select.value : "";
  }

  function currentEvent() {
    var file = currentEventFile();

    for (var i = 0; i < state.events.length; i++) {
      if (state.events[i].file === file) return state.events[i];
    }

    return state.events[0] || null;
  }

  function setControlsEnabled(enabled) {
    var select = byId("kingdomWarEvent");
    var filter = byId("kingdomWarKingdomFilter");
    var alliance = byId("kingdomWarGroupAlliance");

    if (select) select.disabled = !enabled;
    if (filter) filter.disabled = !enabled;
    if (alliance) alliance.disabled = !enabled;
  }

  /* Al cambiar de evento se vuelve a la vista completa. */
  function resetView() {
    state.filter = FILTER_BOTH;
    state.grouped = false;

    var filter = byId("kingdomWarKingdomFilter");
    var alliance = byId("kingdomWarGroupAlliance");

    if (filter) filter.value = state.filter;
    if (alliance) alliance.checked = state.grouped;
  }

  function initWarControls() {
    var select = byId("kingdomWarEvent");
    var filter = byId("kingdomWarKingdomFilter");
    var alliance = byId("kingdomWarGroupAlliance");

    if (select) {
      select.addEventListener("change", function () {
        resetView();
        var event = currentEvent();
        if (event) loadEvent(event);
      });
    }

    if (filter) {
      filter.addEventListener("change", function () {
        state.filter = filter.value || FILTER_BOTH;
        renderRanking();
      });
    }

    if (alliance) {
      alliance.addEventListener("change", function () {
        state.grouped = alliance.checked;
        renderRanking();
      });
    }
  }

  function initWarRanking() {
    var empty = byId("kingdomWarEmpty");
    var table = document.querySelector(".kingdom-war-table");

    setControlsEnabled(false);
    if (empty) {
      empty.hidden = false;
      empty.textContent = text("kingdomWarLoading");
    }
    if (table) table.hidden = true;

    loadEventIndex().then(function (events) {
      state.events = events;

      if (!events.length) {
        if (empty) {
          empty.hidden = false;
          empty.textContent = text("kingdomWarEmpty");
        }
        return;
      }

      fillEventSelect(events);
      fillKingdomFilter();
      setControlsEnabled(true);
      return loadEvent(events[0]);
    }, function () {
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("kingdomWarError");
      }
    });
  }

  function init() {
    initWarControls();
    initWarRanking();
    initPlans();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
