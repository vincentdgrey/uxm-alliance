/* Datos y renderizado de la subpagina Alianza.
   Dependencias: js/i18n.js, js/i18n/alliance/i18n.js y js/app.js (deben cargarse antes). */
(function () {
  "use strict";

  var FALLBACK_LANG = "en";

  /* ---------- Fuentes de datos ---------- */
  /* El listado de miembros vive en db/alliance/alliance-<id>.json, la
     clasificacion del Duelo de Alianza en db/alliance/alliance-duel.json, los
     roles de la Alianza en db/alliance/alliance-leaders.json y las
     donaciones en db/alliance/alliance-contribution.json.
     El sitio es estatico: los archivos se leen con fetch local, sin API. */
  var ALLIANCE_FILE = "../db/alliance/alliance-50358851.json";
  var ALLIANCE_DUEL_FILE = "../db/alliance/alliance-duel.json";
  var ALLIANCE_LEADERS_FILE = "../db/alliance/alliance-leaders.json";
  var ALLIANCE_CONTRIBUTION_FILE = "../db/alliance/alliance-contribution.json";

  /* ---------- Equivalencias de nombres ---------- */
  /* El juego y las capturas del Duelo pueden escribir el mismo jugador de
     forma distinta. Estas equivalencias estan confirmadas y se aplican al
     nombre completo: nunca se comparan prefijos, porque existen varios
     jugadores nuevos cuyo nombre empieza por «Doctor». */
  var NAME_ALIASES = [
    ["-ɯıɯı-", "-шшш-"],
    ["Yersınıa", "Yersinia"],
    ["ℋèàlěř", "ᴎèàlëř"],
    ["Doctor4ZBBQYRh", "Doctor4ZBBQYRn"]
  ];

  /* Caracteres que se normalizan antes de comparar: la «i» sin punto y las
     vocales acentuadas se tratan como su equivalente simple. */
  var CHAR_FOLD = {
    "ı": "i",
    "İ": "i",
    "ě": "e",
    "ë": "e",
    "è": "e",
    "é": "e",
    "á": "a",
    "à": "a",
    "â": "a",
    "ä": "a",
    "ó": "o",
    "ò": "o",
    "ô": "o",
    "ö": "o",
    "ú": "u",
    "ù": "u",
    "û": "u",
    "ü": "u",
    "ñ": "n",
    "ç": "c",
    "ș": "s",
    "ţ": "t"
  };

  /* ---------- Grandes Guerreros ---------- */
  /* Los diez mejores del Duelo de Alianza, sin el rango R5 y sin los
     jugadores excluidos por decision del usuario. El rango R5 queda fuera
     porque sus miembros encabezan la tabla de forma permanente. */
  var WARRIORS_COUNT = 10;
  var WARRIORS_EXCLUDED_RANK = 5;
  var WARRIORS_EXCLUDED_NAMES = [
    "VıиceитÐGяey",
    "ShardExchangeBank",
    "NathanianFlintt",
    "HiCortana"
  ];

  /* Los siete primeros reciben el corazon escarlata de destacado. */
  var WARRIORS_HIGHLIGHT_COUNT = 6;

  /* Bandera negra para marcar a los grandes guerreros en la tabla de
     miembros, y corazon escarlata para destacar a los mejores. */
  var WARRIOR_FLAG = "⚑";
  var WARRIOR_HEART = "♥";

  /* ---------- Roles destacados ---------- */
  /* El rango R5 dirige la alianza: su fila se marca completa. */
  var LEADER_RANK = 5;

  /* La Diosa de la Alianza recibe su propio corazon escarlata. */
  var GODDESS_NAME = "-ɯıɯı-";
  var GODDESS_LABEL = "Diosa";

  var state = {
    rows: [],
    warriors: [],
    additionalLeaders: [],
    /* Jugadores del Duelo de Alianza con puntos: son los guerreros de duelo. */
    duelWarriorCount: 0,
    sortColumn: null,
    sortAscending: true,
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

  /* ---------- Normalizacion de nombres ---------- */

  /* Elimina los caracteres invisibles que algunos nombres del juego traen.
     No se tocan los guiones: forman parte de nombres como «-Atis-». */
  function stripInvisible(value) {
    return String(value || "")
      .replace(/[\u200B-\u200D\uFEFF\u202A-\u202E]/g, "")
      .trim();
  }

  /* Normaliza el nombre para comparar: sin invisibles, sin diacriticos y
     en minusculas. La comparacion normalizada solo se acepta cuando
     identifica a un unico jugador en cada archivo. */
  function normalizeName(value) {
    var raw = stripInvisible(value);
    var out = "";

    for (var i = 0; i < raw.length; i++) {
      var ch = raw.charAt(i);
      var folded = CHAR_FOLD[ch] || ch;
      out += folded.toLowerCase();
    }

    return out;
  }

  /* Devuelve la clave canonica de un nombre, unificando las equivalencias
     confirmadas en una sola clave por grupo. */
  function canonicalName(value) {
    var raw = stripInvisible(value);

    for (var i = 0; i < NAME_ALIASES.length; i++) {
      var group = NAME_ALIASES[i];
      for (var j = 0; j < group.length; j++) {
        if (group[j] === raw) return "alias:" + group[0];
      }
    }

    return "name:" + normalizeName(raw);
  }

  /* ---------- Lectura de los datos ---------- */

  /* Los archivos de db/ pueden traer BOM, que JSON.parse no acepta. */
  function fetchJson(url) {
    return fetch(url, { cache: "no-cache" }).then(function (response) {
      if (!response.ok) throw new Error("No se pudo cargar " + url);
      return response.text();
    }).then(function (body) {
      return JSON.parse(String(body).replace(/^﻿/, ""));
    });
  }

  /* Normaliza las filas del listado de miembros.
     El archivo de la Alianza reparte sus miembros entre `roster` (activos) e
     `inactive`: ambos forman el listado completo y se muestran en la misma
     tabla, en ese orden. `retired` queda fuera. */
  function normalizeMembers(payload) {
    var roster = Array.isArray(payload && payload.roster) ? payload.roster : [];
    var inactive = Array.isArray(payload && payload.inactive) ? payload.inactive : [];

    var members = [];

    roster.forEach(function (row) { members.push({ row: row, active: true }); });
    inactive.forEach(function (row) { members.push({ row: row, active: false }); });

    return members.map(function (item, index) {
      var row = item.row;
      var name = stripInvisible(row.name);
      var rank = row.rank === null || row.rank === undefined ? null : Number(row.rank);

      return {
        order: index,
        id: String(row.id || ""),
        name: name,
        rank: rank,
        power: Number(row.power) || 0,
        kills: Number(row.kills) || 0,
        castle: Number(row.castle) || 0,
        activity: row.activity === null || row.activity === undefined ? null : Number(row.activity),
        duelPoints: null,
        /* Donacion: la aporta el archivo de contribuciones. */
        contribution: null,
        accumulate: null,
        /* Procedencia del listado: los activos llevan su propia actividad. */
        active: item.active,
        /* El rango R5 dirige la Alianza y la Diosa tiene su propio distintivo. */
        isLeader: rank === LEADER_RANK,
        isGoddess: name === GODDESS_NAME,
        isWarrior: false
      };
    });
  }

  /* Normaliza la clasificacion del Duelo de Alianza. */
  function normalizeDuel(payload) {
    var list = Array.isArray(payload && payload.clasification) ? payload.clasification : [];

    return list.map(function (row) {
      return {
        name: stripInvisible(row.player),
        points: Number(row.points) || 0
      };
    });
  }

  /* Normaliza los roles de la Alianza: cada jugador tiene un rol y una clase. */
  function normalizeLeaders(payload) {
    var list = Array.isArray(payload && payload.leaders) ? payload.leaders : [];

    return list.map(function (row) {
      return {
        name: stripInvisible(row.player),
        role: String(row.role || "")
      };
    });
  }

  /* Normaliza las contribuciones de la Alianza: cada jugador declara lo
     donado en el periodo (`contribution`) y lo acumulado (`accumulate`). */
  function normalizeContribution(payload) {
    var list = Array.isArray(payload) ? payload : [];

    return list.map(function (row) {
      return {
        name: stripInvisible(row.player),
        contribution: Number(row.contribution) || 0,
        accumulate: Number(row.accumulate) || 0
      };
    });
  }

  /* ---------- Vinculacion de los roles ---------- */

  /* Asocia a cada miembro su rol. La clave es `leaders.player`, con la misma
     normalizacion y las mismas equivalencias que usa el Duelo de Alianza:
     asi «-шшш-» se reconoce como «-ɯıɯı-». */
  function linkLeaderRoles(members, leaderRows) {
    var groups = {};

    leaderRows.forEach(function (row) {
      var key = canonicalName(row.name);
      if (!groups[key]) groups[key] = [];
      groups[key].push(row);
    });

    members.forEach(function (member) {
      var group = groups[canonicalName(member.name)];

      /* Sin coincidencia, o con mas de un candidato, el rol queda vacio. */
      member.role = group && group.length === 1 ? group[0].role : "";
    });

    return members;
  }

  /* ---------- Vinculacion de los puntos del Duelo ---------- */

  /* Agrupa la clasificacion del duelo por clave canonica. Un grupo con mas de
     un jugador se descarta: la ambiguedad no se resuelve por aproximacion. */
  function groupDuelByKey(duelRows) {
    var groups = {};

    duelRows.forEach(function (row) {
      var key = canonicalName(row.name);
      if (!groups[key]) groups[key] = [];
      groups[key].push(row);
    });

    return groups;
  }

  /* Asocia a cada miembro los puntos de su clasificacion. */
  function linkDuelPoints(members, duelRows) {
    var groups = groupDuelByKey(duelRows);

    members.forEach(function (member) {
      var key = canonicalName(member.name);
      var group = groups[key];

      /* Sin coincidencia exacta, o con mas de un candidato, la celda queda vacia. */
      if (!group || group.length !== 1) {
        member.duelPoints = null;
        return;
      }

      member.duelPoints = group[0].points;
      member.duelPosition = group[0].position;
    });

    return members;
  }

  /* ---------- Vinculacion de las contribuciones ---------- */

  /* Asocia a cada miembro lo que ha donado. La clave es `player`, con la
     misma normalizacion y las mismas equivalencias que usa el Duelo de
     Alianza: asi «-шшш-» se reconoce como «-ɯıɯı-». */
  function linkContribution(members, contributionRows) {
    var groups = groupDuelByKey(contributionRows);

    members.forEach(function (member) {
      var group = groups[canonicalName(member.name)];

      /* Sin coincidencia, o con mas de un candidato, la celda queda vacia. */
      if (!group || group.length !== 1) {
        member.contribution = null;
        member.accumulate = null;
        return;
      }

      member.contribution = group[0].contribution;
      member.accumulate = group[0].accumulate;
    });

    return members;
  }

  /* ---------- Seleccion de los Grandes Guerreros ---------- */

  /* Un jugador excluido no aparece en la mini tabla, aunque tenga mas puntos. */
  function isWarriorExcluded(member) {
    if (member.rank === WARRIORS_EXCLUDED_RANK) return true;
    return WARRIORS_EXCLUDED_NAMES.indexOf(member.name) >= 0;
  }

  /* Elige los diez mejores por puntos del Duelo de Alianza. La clasificacion
     se recalcula desde 1: no es la posicion original del evento. */
  function selectWarriors(members) {
    var eligible = members.filter(function (member) {
      if (member.duelPoints === null || member.duelPoints === undefined) return false;
      return !isWarriorExcluded(member);
    });

    eligible.sort(function (a, b) {
      if (b.duelPoints !== a.duelPoints) return b.duelPoints - a.duelPoints;
      return a.order - b.order;
    });

    var selected = eligible.slice(0, WARRIORS_COUNT);

    /* Los grandes guerreros se marcan en el propio miembro para que la
       tabla de miembros pueda mostrar su bandera al ordenarse. */
    members.forEach(function (member) { member.isWarrior = false; });
    selected.forEach(function (member) { member.isWarrior = true; });

    return selected.map(function (member, index) {
      return {
        rank: index + 1,
        name: member.name,
        role: member.role || "",
        class: member.rank,
        activity: member.activity,
        points: member.duelPoints,
        contribution: member.contribution,
        accumulate: member.accumulate,
        highlighted: index < WARRIORS_HIGHLIGHT_COUNT
      };
    });
  }

  /* ---------- Selection de los lideres adicionales ---------- */

  /* Los lideres que no aparecen entre los grandes guerreros se muestran al
     final de la mini tabla, en el orden del archivo de lideres. */
  function selectAdditionalLeaders(members, leaderRows) {
    var inWarriors = {};

    state.warriors.forEach(function (warrior) {
      inWarriors[canonicalName(warrior.name)] = true;
    });

    var byKey = {};

    members.forEach(function (member) {
      byKey[canonicalName(member.name)] = member;
    });

    var additional = [];

    leaderRows.forEach(function (row) {
      var key = canonicalName(row.name);
      if (inWarriors[key]) return;

      var member = byKey[key];

      additional.push({
        name: member ? member.name : row.name,
        role: row.role,
        class: member ? member.rank : null
      });
    });

    return additional;
  }

  /* ---------- Formato ---------- */

  function formatNumber(value) {
    if (value === null || value === undefined) return "";
    try {
      return new Intl.NumberFormat(LANG).format(value);
    } catch (error) {
      return String(value);
    }
  }

  /* Los puntos del Duelo se expresan en millones con dos decimales. */
  function formatDuelPoints(value) {
    if (value === null || value === undefined) return "";
    return (value / 1000000).toFixed(2) + "M";
  }

  /* El poder se expresa en millones con dos decimales, precedido por el
     nivel de Santuario entre corchetes: por ejemplo «[27] 77.35M». */
  function formatPower(power, castle) {
    if (power === null || power === undefined) return "";

    var value = (power / 1000000).toFixed(2) + "M";

    if (castle === null || castle === undefined) return value;

    return "[" + formatNumber(castle) + "] " + value;
  }

  /* La donacion muestra lo donado en el periodo y lo acumulado: la
     contribucion en miles y el acumulado en millones, por ejemplo
     «21.25K/0.02M». */
  function formatDonation(contribution, accumulate) {
    if (contribution === null || contribution === undefined) return "";

    var donated = (contribution / 1000).toFixed(2) + "K";

    if (accumulate === null || accumulate === undefined) return donated;

    return donated + " / " + (accumulate / 1000000).toFixed(2) + "M";
  }

  function formatRank(value) {
    if (value === null || value === undefined) return "";
    return "R" + value;
  }

  /* Convierte la marca de tiempo del archivo a la hora local del navegador. */
  function formatUpdatedAt(value) {
    if (!value) return "";

    var date = new Date(value);
    if (isNaN(date.getTime())) return "";

    try {
      return new Intl.DateTimeFormat(LANG, {
        dateStyle: "short",
        timeStyle: "short"
      }).format(date);
    } catch (error) {
      return date.toLocaleString();
    }
  }

  /* ---------- Ordenacion ---------- */

  /* Traduce el nombre de la columna al campo que la sostiene. */
  function columnField(column) {
    if (column === "duel") return "duelPoints";
    /* La donacion se ordena por la contribucion, no por el acumulado. */
    if (column === "donation") return "contribution";
    return column;
  }

  /* Compara dos filas segun la columna activa. Los valores vacios quedan
     siempre al final, con independencia del sentido del orden: el sentido se
     aplica solo a los valores validos, de modo que invertir la tabla no
     intercambia las filas sin datos con las que si tienen. */
  function compareRows(a, b) {
    var column = state.sortColumn;
    var direction = state.sortAscending ? 1 : -1;

    if (column === "player") {
      var names = String(a.name).localeCompare(String(b.name), LANG);
      if (names !== 0) return names * direction;
      return a.order - b.order;
    }

    var field = columnField(column);
    var av = a[field];
    var bv = b[field];

    var aEmpty = av === null || av === undefined;
    var bEmpty = bv === null || bv === undefined;

    if (aEmpty && bEmpty) return a.order - b.order;
    if (aEmpty) return 1;
    if (bEmpty) return -1;

    if (av !== bv) return (av < bv ? -1 : 1) * direction;
    return a.order - b.order;
  }

  function sortedRows() {
    var rows = state.rows.slice();

    if (!state.sortColumn) return rows;

    rows.sort(compareRows);

    return rows;
  }

  /* ---------- Renderizado ---------- */

  var COLUMNS = [
    { column: "player", header: "allianceThPlayer", label: "allianceColumnPlayer" },
    { column: "rank", header: "allianceThRank", label: "allianceColumnRank" },
    { column: "power", header: "allianceThPower", label: "allianceColumnPower" },
    { column: "duel", header: "allianceThDuel", label: "allianceColumnDuel" },
    { column: "donation", header: "allianceThDonation", label: "allianceColumnDonation" },
    { column: "kills", header: "allianceThKills", label: "allianceColumnKills" },
    { column: "activity", header: "allianceThActivity", label: "allianceColumnActivity" }
  ];

  function renderHeaders() {
    COLUMNS.forEach(function (item) {
      var th = byId(item.header);
      if (!th) return;

      var label = th.querySelector(".alliance-sort-label");
      if (label) label.textContent = text(item.label);

      if (state.sortColumn === item.column) {
        th.setAttribute("aria-sort", state.sortAscending ? "ascending" : "descending");
      } else {
        th.setAttribute("aria-sort", "none");
      }
    });
  }

  function appendCell(row, value, className) {
    var td = document.createElement("td");
    td.textContent = value;
    if (className) td.className = className;
    row.appendChild(td);
  }

  /* La celda del jugador de Miembros lleva la bandera verde cuando el
     jugador es uno de los grandes guerreros, y el corazon de la Diosa
     cuando le corresponde. Ambas marcas pueden coincidir. */
  function appendMemberPlayerCell(row, member) {
    var td = document.createElement("td");
    td.className = "alliance-member-cell-player";

    if (member.isWarrior) {
      var flag = document.createElement("span");
      flag.className = "alliance-warrior-flag";
      flag.setAttribute("aria-hidden", "true");
      flag.textContent = WARRIOR_FLAG;

      td.appendChild(flag);
    }

    if (member.isGoddess) {
      var heart = document.createElement("span");
      heart.className = "alliance-goddess-heart";
      heart.setAttribute("role", "img");
      heart.setAttribute("aria-label", text("allianceGoddessLabel"));
      heart.textContent = WARRIOR_HEART;

      td.appendChild(heart);
    }

    td.appendChild(document.createTextNode(member.name));

    row.appendChild(td);
  }

  function renderRows() {
    var body = byId("allianceMembersBody");
    if (!body) return;

    body.innerHTML = "";

    sortedRows().forEach(function (member) {
      var tr = document.createElement("tr");

      /* El rango R5 dirige la Alianza: su fila se marca completa. */
      if (member.isLeader) tr.className = "alliance-member-leader";

      appendMemberPlayerCell(tr, member);
      appendCell(tr, formatRank(member.rank), "alliance-member-cell-rank");
      appendCell(tr, formatPower(member.power, member.castle), "alliance-member-cell-numeric");
      appendCell(tr, formatDuelPoints(member.duelPoints), "alliance-member-cell-duel");
      appendCell(tr, formatDonation(member.contribution, member.accumulate), "alliance-member-cell-donation");
      appendCell(tr, formatNumber(member.kills), "alliance-member-cell-numeric");
      appendCell(tr, member.activity === null ? "" : formatNumber(member.activity), "alliance-member-cell-numeric");

      body.appendChild(tr);
    });

    renderTotals();
  }

  /* ---------- Fila de totales ---------- */

  /* Los totales se calculan sobre todos los miembros, no sobre el orden
     visible, por lo que no cambian al reordenar la tabla.
     El pie tiene tres filas: la fuerza total de la Alianza, los guerreros
     del Duelo de Alianza y los centinelas activos. */
  function renderTotals() {
    var foot = byId("allianceMembersFoot");
    if (!foot) return;

    foot.innerHTML = "";

    var power = 0;
    var kills = 0;
    var activePower = 0;
    var activeActivity = 0;
    var warriorPower = 0;
    var warriorPoints = 0;
    var activeCount = 0;

    state.rows.forEach(function (member) {
      power += member.power;
      kills += member.kills;

      if (member.active) {
        activeCount += 1;
        activePower += member.power;

        if (member.activity !== null && member.activity !== undefined) {
          activeActivity += member.activity;
        }
      }

      /* Los guerreros de duelo acumulan poder y puntos del evento. */
      if (member.duelPoints !== null && member.duelPoints !== undefined) {
        warriorPower += member.power;
        warriorPoints += member.duelPoints;
      }
    });

    /* Fila 1: la fuerza total de la Alianza. */
    var total = document.createElement("tr");
    appendCell(total, text("allianceMembersTotalPlayers").replace("{count}", String(state.rows.length)),
      "alliance-total-players");
    appendCell(total, "", "alliance-total-blank");
    appendCell(total, formatNumber(power), "alliance-total-numeric");
    appendCell(total, "", "alliance-total-blank");
    appendCell(total, "", "alliance-total-blank");
    appendCell(total, formatNumber(kills), "alliance-total-numeric");
    appendCell(total, "", "alliance-total-blank");
    foot.appendChild(total);

    /* Fila 2: los guerreros del Duelo de Alianza. */
    var warriors = document.createElement("tr");
    appendCell(warriors, text("allianceMembersTotalWarriors").replace("{count}", String(state.duelWarriorCount)),
      "alliance-total-players");
    appendCell(warriors, "", "alliance-total-blank");
    appendCell(warriors, formatNumber(warriorPower), "alliance-total-numeric");
    appendCell(warriors, formatDuelPoints(warriorPoints), "alliance-total-numeric");
    appendCell(warriors, "", "alliance-total-blank");
    appendCell(warriors, "", "alliance-total-blank");
    appendCell(warriors, "", "alliance-total-blank");
    foot.appendChild(warriors);

    /* Fila 3: los centinelas activos del roster. */
    var actives = document.createElement("tr");
    appendCell(actives, text("allianceMembersTotalActive").replace("{count}", String(activeCount)),
      "alliance-total-players");
    appendCell(actives, "", "alliance-total-blank");
    appendCell(actives, formatNumber(activePower), "alliance-total-numeric");
    appendCell(actives, "", "alliance-total-blank");
    appendCell(actives, "", "alliance-total-blank");
    appendCell(actives, "", "alliance-total-blank");
    appendCell(actives, formatNumber(activeActivity), "alliance-total-numeric");
    foot.appendChild(actives);
  }

  /* ---------- Renderizado de los Grandes Guerreros ---------- */

  /* El orden de las columnas vive aqui y es la unica fuente de verdad:
     los encabezados y las celdas se generan a partir de esta lista, de modo
     que no puedan quedar desalineados. */
  var WARRIORS_COLUMNS = [
    { key: "rank", header: "allianceWarriorsThRank", label: "allianceWarriorsColumnRank",
      cell: "alliance-warriors-cell-rank" },
    { key: "player", header: "allianceWarriorsThPlayer", label: "allianceWarriorsColumnPlayer",
      cell: "alliance-warriors-cell-player" },
    { key: "role", header: "allianceWarriorsThRole", label: "allianceWarriorsColumnRole",
      cell: "alliance-warriors-cell-role" },
    { key: "points", header: "allianceWarriorsThPoints", label: "allianceWarriorsColumnPoints",
      cell: "alliance-warriors-cell-points" },
    { key: "donation", header: "allianceWarriorsThDonation", label: "allianceWarriorsColumnDonation",
      cell: "alliance-warriors-cell-donation" },
    { key: "activity", header: "allianceWarriorsThActivity", label: "allianceWarriorsColumnActivity",
      cell: "alliance-warriors-cell-activity" },
    { key: "class", header: "allianceWarriorsThClass", label: "allianceWarriorsColumnClass",
      cell: "alliance-warriors-cell-class" }
  ];

  /* Escribe el texto y la clase de cada encabezado segun el orden definido. */
  function renderWarriorsHeaders() {
    var head = document.querySelector(".alliance-warriors-table thead tr");

    WARRIORS_COLUMNS.forEach(function (column, index) {
      var th = byId(column.header);

      /* Sin encabezado declarado se crea uno en su posicion. */
      if (!th) {
        if (!head) return;

        th = document.createElement("th");
        th.setAttribute("scope", "col");
        th.id = column.header;
        head.appendChild(th);
      }

      th.textContent = text(column.label);

      /* La posicion se fija por indice, no por el orden previo del HTML. */
      if (head && head.children[index] !== th) {
        head.insertBefore(th, head.children[index] || null);
      }
    });
  }

  /* Devuelve el valor de una columna para un guerrero. */
  function warriorValue(warrior, key) {
    if (key === "rank") return String(warrior.rank);
    if (key === "role") return warrior.role || "";
    if (key === "points") return formatDuelPoints(warrior.points);
    if (key === "donation") return formatDonation(warrior.contribution, warrior.accumulate);
    if (key === "activity") return warrior.activity === null ? "" : formatNumber(warrior.activity);
    if (key === "class") return formatRank(warrior.class);
    return "";
  }

  /* La celda del jugador lleva el corazon escarlata cuando el jugador esta
     entre los seis primeros. El icono es decorativo: no altera el nombre. */
  function appendWarriorPlayerCell(row, warrior) {
    var td = document.createElement("td");
    td.className = "alliance-warriors-cell-player";

    if (warrior.highlighted) {
      td.className += " alliance-warrior-chosen";

      /* El corazon escarlata es una imagen SVG local. */
      var heart = document.createElement("span");
      heart.className = "alliance-warrior-heart";
      heart.setAttribute("aria-hidden", "true");

      td.appendChild(heart);
    }

    td.appendChild(document.createTextNode(warrior.name));

    row.appendChild(td);
  }

  /* Construye una celda segun la columna, aplicando el destacado escarlata
     a las columnas que lo admiten. */
  function appendWarriorCell(row, warrior, column) {
    if (column.key === "player") {
      appendWarriorPlayerCell(row, warrior);
      return;
    }

    var className = column.cell;

    /* Los puntos comparten el destacado escarlata con el nombre. */
    if (column.key === "points" && warrior.highlighted) {
      className += " alliance-warrior-chosen";
    }

    appendCell(row, warriorValue(warrior, column.key), className);
  }

  function renderWarriors() {
    var body = byId("allianceWarriorsBody");
    if (!body) return;

    body.innerHTML = "";

    renderWarriorsHeaders();

    state.warriors.forEach(function (warrior) {
      var tr = document.createElement("tr");

      /* Las celdas se recorren en el orden de las columnas. */
      WARRIORS_COLUMNS.forEach(function (column) {
        appendWarriorCell(tr, warrior, column);
      });

      body.appendChild(tr);
    });
  }

  /* ---------- Pie de los lideres adicionales ---------- */

  /* La celda del jugador del pie lleva el distintivo de Badge antes del
     nombre. El icono es decorativo: no altera el nombre del lider. */
  function appendLeaderPlayerCell(row, leader) {
    var td = document.createElement("td");
    td.className = "alliance-warriors-cell-player";

    var badge = document.createElement("span");
    badge.className = "alliance-warrior-badge";
    badge.setAttribute("aria-hidden", "true");

    td.appendChild(badge);
    td.appendChild(document.createTextNode(leader.name));

    row.appendChild(td);
  }

  /* Los lideres que no aparecen entre los diez grandes guerreros se
     muestran al final de la mini tabla, tras una fila separadora. */
  function renderWarriorsFoot() {
    var foot = byId("allianceWarriorsFoot");
    if (!foot) return;

    foot.innerHTML = "";

    if (!state.additionalLeaders.length) return;

    /* Fila separadora: una celda por columna, todas vacias. */
    var separator = document.createElement("tr");
    separator.className = "alliance-warriors-separator";

    for (var i = 0; i < WARRIORS_COLUMNS.length; i++) {
      var th = document.createElement("th");
      separator.appendChild(th);
    }

    foot.appendChild(separator);

    state.additionalLeaders.forEach(function (leader) {
      var tr = document.createElement("tr");
      tr.className = "alliance-warriors-leader";

      /* El pie respeta el mismo orden de columnas que el cuerpo. */
      WARRIORS_COLUMNS.forEach(function (column) {
        if (column.key === "player") {
          appendLeaderPlayerCell(tr, leader);
          return;
        }

        if (column.key === "role") {
          appendCell(tr, leader.role || "", column.cell);
          return;
        }

        if (column.key === "class") {
          appendCell(tr, formatRank(leader.class), column.cell);
          return;
        }

        appendCell(tr, "", column.cell);
      });

      foot.appendChild(tr);
    });
  }

  /* Muestra las dos marcas de actualizacion, convertidas a la hora local. */
  function renderUpdatedAt(alliancePayload, duelPayload) {
    var members = byId("allianceMembersUpdated");
    var duel = byId("allianceDuelUpdated");

    var membersDate = formatUpdatedAt(alliancePayload && alliancePayload.importedAt);
    var duelDate = formatUpdatedAt(duelPayload && duelPayload.importedAt);

    if (members) {
      members.textContent = membersDate
        ? text("allianceMembersUpdated").replace("{date}", membersDate)
        : "";
      members.hidden = !membersDate;
    }

    if (duel) {
      duel.textContent = duelDate
        ? text("allianceDuelUpdated").replace("{date}", duelDate)
        : "";
      duel.hidden = !duelDate;
    }
  }

  /* ---------- Renderizado de la tabla de miembros ---------- */

  function renderTable(failed) {
    var empty = byId("allianceMembersEmpty");
    var table = document.querySelector(".alliance-members-table");

    renderHeaders();

    if (failed) {
      if (table) table.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("allianceMembersError");
      }
      return;
    }

    if (!state.rows.length) {
      if (table) table.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("allianceMembersEmpty");
      }
      return;
    }

    if (table) table.hidden = false;
    if (empty) empty.hidden = true;

    renderRows();
  }

  /* ---------- Renderizado de la tabla de Grandes Guerreros ---------- */

  function renderWarriorsTable(failed) {
    var empty = byId("allianceWarriorsEmpty");
    var table = document.querySelector(".alliance-warriors-table");

    if (failed) {
      if (table) table.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("allianceMembersError");
      }
      return;
    }

    if (!state.warriors.length) {
      if (table) table.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = text("allianceWarriorsEmpty");
      }
      return;
    }

    if (table) table.hidden = false;
    if (empty) empty.hidden = true;

    renderWarriors();
    renderWarriorsFoot();
  }

  /* ---------- Controles de ordenacion ---------- */

  /* Alterna el sentido del orden en la columna pulsada. */
  function toggleSort(column) {
    if (state.sortColumn === column) {
      state.sortAscending = !state.sortAscending;
    } else {
      state.sortColumn = column;
      state.sortAscending = true;
    }

    renderTable();
  }

  function initSortControls() {
    var buttons = document.querySelectorAll(".alliance-sort");

    for (var i = 0; i < buttons.length; i++) {
      (function (button) {
        button.addEventListener("click", function () {
          toggleSort(button.getAttribute("data-column"));
        });
      })(buttons[i]);
    }
  }

  /* ---------- Carga ---------- */

  function loadData() {
    var requestId = ++state.requestId;

    return Promise.all([
      fetchJson(ALLIANCE_FILE),
      fetchJson(ALLIANCE_DUEL_FILE),
      /* Los roles son un archivo adicional: si falta, el resto de la pagina
         sigue funcionando y la columna Rol queda vacia. */
      fetchJson(ALLIANCE_LEADERS_FILE).catch(function () { return null; }),
      /* Las contribuciones son opcionales por el mismo motivo: la columna
         Donacion queda vacia y las demas siguen mostrando sus datos. */
      fetchJson(ALLIANCE_CONTRIBUTION_FILE).catch(function () { return null; })
    ]).then(function (payloads) {
      /* Una respuesta anterior no debe pisar los datos ya cargados. */
      if (requestId !== state.requestId) return null;

      var members = normalizeMembers(payloads[0]);
      var duelRows = normalizeDuel(payloads[1]);
      var leaderRows = payloads[2] ? normalizeLeaders(payloads[2]) : [];
      var contributionRows = payloads[3] ? normalizeContribution(payloads[3]) : [];

      linkLeaderRoles(members, leaderRows);

      /* Los guerreros de duelo son los jugadores del evento con puntos
         estrictamente positivos: el total se toma del archivo del duelo. */
      state.duelWarriorCount = duelRows.filter(function (row) {
        return row.points > 0;
      }).length;

      state.rows = linkContribution(linkDuelPoints(members, duelRows), contributionRows);
      state.warriors = selectWarriors(state.rows);
      state.additionalLeaders = selectAdditionalLeaders(state.rows, leaderRows);

      renderUpdatedAt(payloads[0], payloads[1]);
      renderTable();
      renderWarriorsTable();
    }, function () {
      if (requestId !== state.requestId) return null;

      state.rows = [];
      state.warriors = [];
      state.additionalLeaders = [];
      state.duelWarriorCount = 0;
      renderUpdatedAt(null, null);
      renderTable(true);
      renderWarriorsTable(true);
    });
  }

  function init() {
    initSortControls();
    loadData();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
