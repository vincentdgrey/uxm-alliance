/* Datos y renderizado de la subpagina Alianza.
   Dependencias: js/i18n.js, js/i18n/alliance/i18n.js y js/app.js (deben cargarse antes). */
(function () {
  "use strict";

  var FALLBACK_LANG = "en";

  /* ---------- Fuentes de datos ---------- */
  /* Los datos de la Alianza viven en Supabase: una funcion publica de solo
     lectura (`public.get_uxm_alliance_page`) devuelve el listado de miembros
     ya vinculado con los puntos del Duelo, la donacion y la actividad.
     La funcion aplica RLS y permisos en la base de datos: el navegador no
     accede a ninguna tabla.

     La Publishable Key es publica por diseno (viaja en el codigo del sitio).
     La Secret Key nunca aparece aqui: solo vive en GitHub Secrets para los
     workflows server-side que escriben en Supabase. */
  var SUPABASE_URL = "https://tcieolcwgisuftkyzuji.supabase.co";
  var SUPABASE_PUBLISHABLE_KEY = "sb_publishable_drysWpOq7Hh40B-gEQTRLA_wUf5iu41";
  var ALLIANCE_API_PATH = "/rest/v1/rpc/get_uxm_alliance_page";

  /* La peticion se corta si la respuesta no llega en este tiempo. */
  var ALLIANCE_API_TIMEOUT = 12000;

  /* ---------- Grandes Guerreros ---------- */
  /* Los diez mejores del Duelo de Alianza, sin el rango R5 y sin los
     jugadores excluidos por decision del usuario. El rango R5 queda fuera
     porque sus miembros encabezan la tabla de forma permanente.
     `WARRIORS_EXCLUDED_NAMES` guarda sus `player_id` (la exclusion por
     nombre fallaba cuando el jugador cambiaba de nombre); se conserva el
     nombre historico de la constante. */
  var WARRIORS_COUNT = 10;
  var WARRIORS_EXCLUDED_RANK = 5;
  var WARRIORS_EXCLUDED_NAMES = [
    282608910613,
    297022693653,
    346798514453,
    526576181525
  ];

  /* Los siete primeros reciben el corazon escarlata de destacado. */
  var WARRIORS_HIGHLIGHT_COUNT = 6;

  /* La bandera negra para marcar a los grandes guerreros en la tabla de
     miembros, y corazon escarlata para destacar a los mejores. */
  var WARRIOR_FLAG = "⚑";
  var WARRIOR_HEART = "♥";

  /* Clase de las celdas cuyo valor es cero o negativo: se muestran
     atenuadas en gris claro. */
  var ZERO_CELL_CLASS = "alliance-value-zero";

  /* ---------- Roles destacados ---------- */
  /* El rango R5 dirige la alianza: su fila se marca completa. */
  var LEADER_RANK = 5;

  /* El valor de `alliance_members.leader` que identifica al lider. */
  var LEADER_TOKEN = "leader";

  /* La etiqueta de rango que identifica al lider por su segunda via. */
  var LEADER_RANK_LABEL = "R5";

  /* La Diosa de la Alianza recibe su propio corazon escarlata.
     Se reconoce por `player_id` y no por su nombre: el nombre puede cambiar
     y los caracteres unicode dificultan reconocerlo de forma fiable. El
     nombre de la constante se conserva por compatibilidad. */
  var GODDESS_NAMES = [281011036437];
  var GODDESS_LABEL = "Diosa";

  var state = {
    rows: [],
    warriors: [],
    additionalLeaders: [],
    /* Jugadores del Duelo de Alianza con puntos: son los guerreros de duelo. */
    duelWarriorCount: 0,
    /* La tabla de Miembros arranca ordenada por Donacion de mayor a menor. */
    sortColumn: "donation",
    sortAscending: false,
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

  /* ---------- Lectura de los datos ---------- */

  /* Elimina los caracteres invisibles que algunos nombres del juego traen.
     No se tocan los guiones: forman parte de nombres como «-Atis-». */
  function stripInvisible(value) {
    return String(value || "")
      .replace(/[\u200B-\u200D\uFEFF\u202A-\u202E]/g, "")
      .trim();
  }

  /* Convierte un valor numerico remoto en numero finito. Los valores ausentes
     o no numericos se tratan como 0: la base de datos ya garantiza el tipo. */
  function toNumber(value) {
    var number = Number(value);

    if (!isFinite(number)) return 0;

    return number;
  }

  /* Convierte un valor remoto en numero o nulo, segun exista el dato. */
  function toNullableNumber(value) {
    if (value === null || value === undefined || value === "") return null;

    var number = Number(value);

    if (!isFinite(number)) return null;

    return number;
  }

  /* ---------- Validacion de la respuesta ---------- */

  /* Limites de la respuesta aceptada. Acotan lo que puede llegar al
     navegador si la base de datos devolviera algo inesperado. */
  var MAX_MEMBERS = 500;
  var MAX_NAME_LENGTH = 120;
  var MAX_ROLE_LENGTH = 60;

  /* Un numero remoto es valido si es un numero finito. No se aceptan
     booleanos, arrays ni objetos: la conversion implicita esconderia
     datos malformados. */
  function isRemoteNumber(value) {
    return typeof value === "number" && isFinite(value);
  }

  /* Un texto remoto es valido si es una cadena dentro del limite. */
  function isRemoteText(value, maxLength) {
    return typeof value === "string" && value.length <= maxLength;
  }

  /* Comprueba que la respuesta de la API tiene la forma esperada.
     Un dato invalido invalida la respuesta completa: mostrar una parte
     suelta seria peor que mostrar el mensaje de error. */
  function isValidPayload(payload) {
    if (!payload || typeof payload !== "object") return false;
    if (!Array.isArray(payload.members)) return false;
    if (payload.members.length > MAX_MEMBERS) return false;

    for (var i = 0; i < payload.members.length; i++) {
      var row = payload.members[i];

      if (!row || typeof row !== "object" || Array.isArray(row)) return false;

      if (!isRemoteText(row.name, MAX_NAME_LENGTH)) return false;

      if (row.role !== null && row.role !== undefined &&
          !isRemoteText(row.role, MAX_ROLE_LENGTH)) return false;

      /* La etiqueta de clase puede llegar como `rankLabel` (nombre de la
         funcion) o como `rank_label` (nombre de la columna). */
      var label = row.rankLabel !== undefined ? row.rankLabel : row.rank_label;

      if (label !== null && label !== undefined &&
          !isRemoteText(label, MAX_NAME_LENGTH)) return false;

      /* El rol puede llegar como `leaderCode` o como `leader`. */
      var leader = row.leaderCode !== undefined ? row.leaderCode : row.leader;

      if (leader !== null && leader !== undefined &&
          !isRemoteText(leader, MAX_ROLE_LENGTH)) return false;

      /* Los campos numericos pueden venir nulos, pero nunca de otro tipo. */
      var numbers = ["rank", "power", "kills", "castle", "activity",
                     "duelPoints", "donated", "accumulated"];

      for (var n = 0; n < numbers.length; n++) {
        var value = row[numbers[n]];

        if (value === null || value === undefined) continue;
        if (!isRemoteNumber(value)) return false;
      }
    }

    return true;
  }

  /* Pide el listado publico de la Alianza a Supabase.
     La respuesta es un unico JSON con los miembros ya vinculados. */
  function fetchAlliancePage() {
    /* La clave publica se configura en este archivo. Si el marcador sigue
       puesto, la API respondera con 401: se avisa por consola para que el
       fallo sea facil de diagnosticar. */
    if (SUPABASE_PUBLISHABLE_KEY.indexOf("REEMPLAZAR") >= 0) {
      console.warn("[UXM] Falta configurar SUPABASE_PUBLISHABLE_KEY en js/alliance.js");
    }

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = null;

    if (controller) {
      timer = setTimeout(function () { controller.abort(); }, ALLIANCE_API_TIMEOUT);
    }

    var options = {
      method: "POST",
      headers: {
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: "{}",
      /* No se envian credenciales ni se reenvia la pagina de referencia. */
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      /* Sin redirecciones: la cabecera `apikey` no debe viajar a otro origen. */
      redirect: "error"
    };

    if (controller) options.signal = controller.signal;

    return fetch(SUPABASE_URL + ALLIANCE_API_PATH, options).then(function (response) {
      if (timer) clearTimeout(timer);

      if (!response.ok) {
        /* Solo se registra el codigo HTTP: nunca el cuerpo, la clave ni
           trazas internas. El visitante ve un mensaje generico. */
        console.warn("[UXM] La API de la Alianza respondio HTTP " + response.status);
        throw new Error("No se pudo cargar la API de la Alianza");
      }

      var type = response.headers && response.headers.get
        ? response.headers.get("content-type") || ""
        : "";

      /* Una respuesta que no sea JSON no se intenta interpretar. */
      if (type && type.indexOf("json") === -1) {
        throw new Error("La API de la Alianza devolvio un formato inesperado");
      }

      return response.json();
    }, function (error) {
      if (timer) clearTimeout(timer);
      throw error;
    }).then(function (payload) {
      /* La respuesta debe traer el listado de miembros: sin `members` la
         pagina no tiene nada que mostrar y se trata como error. */
      if (!isValidPayload(payload)) {
        throw new Error("La API de la Alianza devolvio una respuesta inesperada");
      }

      return payload;
    });
  }

  /* ---------- Reconocimiento del lider ---------- */

  /* Normaliza un texto para compararlo sin que importen los espacios
     sobrantes ni las mayusculas. */
  function normalizeToken(value) {
    return String(value === null || value === undefined ? "" : value)
      .trim()
      .toLowerCase();
  }

  /* El lider de la Alianza se reconoce por dos vias, en este orden:
       1. `alliance_members.leader` vale "leader".
       2. `alliance_members.rank_label` es "R5".
     No depende de `rank_code`: ese dato solo se usa para ordenar. */
  function isLeaderMember(row, rawLeader, rawLabel) {
    if (normalizeToken(rawLeader) === LEADER_TOKEN) return true;
    if (normalizeToken(rawLabel).toUpperCase() === LEADER_RANK_LABEL) return true;
    return false;
  }

  /* Normaliza las filas del listado de miembros.
     La respuesta llega con un solo array: cada registro declara si el jugador
     esta activo y los valores de Duelo, donacion y actividad. */
  function normalizeMembers(payload) {
    var list = Array.isArray(payload && payload.members) ? payload.members : [];

    /* Los activos se muestran primero y, dentro de cada grupo, se conserva
       el orden que entrega la base de datos (poder descendente). */
    var ordered = list.slice().sort(function (a, b) {
      var aActive = a && a.active ? 1 : 0;
      var bActive = b && b.active ? 1 : 0;

      if (aActive !== bActive) return bActive - aActive;

      return 0;
    });

    return ordered.map(function (row, index) {
      var name = stripInvisible(row.name);
      var rank = toNullableNumber(row.rank);
      /* La RPC entrega `player_id` en el campo `id` como texto; si llega
         tambien como `player_id`, se prefiere ese valor explicito. */
      var rawPlayerId = row.player_id !== undefined && row.player_id !== null
        ? row.player_id
        : row.id;

      /* La etiqueta de clase llega ya formateada ("R1".."R5"): el sitio
         no antepone la letra. Se admite el nombre de la columna
         (`rank_label`) por si la funcion no esta actualizada. */
      var rawLabel = row.rankLabel !== undefined ? row.rankLabel : row.rank_label;

      /* El rol crudo permite reconocer al lider aunque `options_code` no
         tenga la fila correspondiente. */
      var rawLeader = row.leaderCode !== undefined ? row.leaderCode : row.leader;

      return {
        order: index,
        id: rawPlayerId === null || rawPlayerId === undefined ? "" : String(rawPlayerId),
        name: name,
        rank: rank,
        rankLabel: String(rawLabel || ""),
        power: toNumber(row.power),
        kills: toNumber(row.kills),
        castle: toNullableNumber(row.castle),
        activity: toNullableNumber(row.activity),
        /* Los puntos del Duelo llegan siempre: si el jugador no tiene
           registro de la semana consultada, la base de datos devuelve 0. */
        duelPoints: toNumber(row.duelPoints),
        /* Donacion: lo donado en el ultimo registro y el acumulado. */
        contribution: toNullableNumber(row.donated),
        accumulate: toNullableNumber(row.accumulated),
        /* Procedencia del listado: solo los activos llevan actividad. */
        active: Boolean(row.active),
        /* El rol llega como descripcion legible desde options_code. */
        role: String(row.role || ""),
        leaderCode: rawLeader === null || rawLeader === undefined
          ? ""
          : String(rawLeader),
        /* El rango R5 dirige la Alianza y la Diosa tiene su propio distintivo.
           La Diosa se identifica por `player_id`, no por su nombre. */
        isLeader: isLeaderMember(row, rawLeader, rawLabel),
        isGoddess: GODDESS_NAMES.indexOf(Number(rawPlayerId)) >= 0,
        isWarrior: false
      };
    });
  }

  /* El rol, los puntos del Duelo, la donacion y la actividad llegan ya
     vinculados al miembro: la base de datos los resuelve por `player_id`.
     El rol llega como descripcion legible desde options_code; si no hay
     descripcion, queda vacio. */

  /* ---------- Seleccion de los Grandes Guerreros ---------- */

  /* Un jugador excluido no aparece en la mini tabla, aunque tenga mas puntos.
     La exclusion por jugador se hace por `player_id` (`member.id`), de modo
     que un cambio de nombre no permite saltarsela. */
  function isWarriorExcluded(member) {
    /* El lider queda fuera por su rol, no por su rango numerico. */
    if (member.isLeader) return true;
    if (member.rank === WARRIORS_EXCLUDED_RANK) return true;
    return WARRIORS_EXCLUDED_NAMES.indexOf(Number(member.id)) >= 0;
  }

  /* Elige los diez mejores por puntos del Duelo de Alianza. La clasificacion
     se recalcula desde 1: no es la posicion original del evento.
     Solo entran los jugadores con puntos: una semana sin clasificacion no
     llena la tabla con jugadores a cero. */
  function selectWarriors(members) {
    var eligible = members.filter(function (member) {
      if (!(member.duelPoints > 0)) return false;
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
        /* La clase se presenta con la etiqueta que llega de la base de
           datos. El rango numerico se conserva aparte para la logica. */
        class: member.rank,
        classLabel: member.rankLabel,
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
     final de la mini tabla. El orden es el del listado de miembros, que la
     base de datos entrega por poder descendente. */
  function selectAdditionalLeaders(members) {
    var inWarriors = {};

    state.warriors.forEach(function (warrior) {
      inWarriors[warrior.name] = true;
    });

    var additional = [];

    members.forEach(function (member) {
      if (!member.role) return;
      if (inWarriors[member.name]) return;

      additional.push({
        name: member.name,
        role: member.role,
        class: member.rank,
        classLabel: member.rankLabel,
        /* Los puntos del Duelo se muestran tambien en el pie. */
        points: member.duelPoints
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
    return (value / 1000000).toFixed(2) + " M";
  }

  /* El poder se expresa en millones con dos decimales, precedido por el
     nivel de Santuario entre corchetes: por ejemplo «[27] 77.35M». */
  function formatPower(power, castle) {
    if (power === null || power === undefined) return "";

    var value = (power / 1000000).toFixed(2) + " M";

    if (castle === null || castle === undefined) return value;

    return "[" + formatNumber(castle) + "] " + value;
  }

  /* La donacion muestra lo donado en el ultimo registro y lo acumulado en
     el periodo: la donacion en miles y el acumulado en millones, por ejemplo
     «21.25K / 0.02M». */
  function formatDonation(contribution, accumulate) {
    if (contribution === null || contribution === undefined) return "";

    var donated = (contribution / 1000).toFixed(2) + " K";

    if (accumulate === null || accumulate === undefined) return donated;

    return donated + " / " + (accumulate / 1000000).toFixed(2) + " M";
  }

  /* La clase se muestra tal como llega de la base de datos: `rank_label`
     ya trae la letra ("R1".."R5"). El sitio no antepone nada. */
  function formatRankLabel(value) {
    if (value === null || value === undefined) return "";
    return String(value);
  }

  /* Un valor se atenua cuando es cero o negativo. Un valor nulo no se
     atenua: la celda queda vacia, que es otra cosa que un cero. */
  function isNonPositive(value) {
    if (value === null || value === undefined) return false;
    return value <= 0;
  }

  /* Clase de color del texto de la celda de Donacion, a partir de lo donado
     y lo acumulado:
       - donado > 0 y acumulado > 0   -> acero azul (--steel-blue-500)
       - donado <= 0 y acumulado > 0  -> gris (--gray-text-c)
       - donado <= 0 y acumulado <= 0 -> blanco (--gray-text-f)
     Un valor nulo en cualquiera de los dos no recibe clase de color: la celda
     conserva el color base (vacia si falta lo donado). */
  function donationColorClass(contribution, accumulate) {
    if (contribution === null || contribution === undefined ||
        accumulate === null || accumulate === undefined) {
      return "";
    }

    if (contribution > 0 && accumulate > 0) return "alliance-donation-positive";
    if (accumulate > 0) return "alliance-donation-accumulate";
    return "alliance-donation-zero";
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

  /* Escribe una celda que se atenua cuando su valor es cero o negativo.
     La clase se anade al final para no perder la clase propia de la
     columna: `className` sustituye el valor anterior. */
  function appendMutedCell(row, value, className, muted) {
    appendCell(row, value, muted ? className + " " + ZERO_CELL_CLASS : className);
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
      appendCell(tr, formatRankLabel(member.rankLabel), "alliance-member-cell-rank");
      appendCell(tr, formatPower(member.power, member.castle), "alliance-member-cell-numeric");
      appendMutedCell(tr, formatDuelPoints(member.duelPoints), "alliance-member-cell-duel",
        isNonPositive(member.duelPoints));
      /* La donacion usa su propia escala de tres colores en lugar del
         atenuado generico. La fila del lider R5 no recibe estas clases para
         conservar su texto blanco sobre fondo rojo. */
      var donationClass = "alliance-member-cell-donation";
      var donationColor = member.isLeader
        ? ""
        : donationColorClass(member.contribution, member.accumulate);

      appendCell(tr, formatDonation(member.contribution, member.accumulate),
        donationColor ? donationClass + " " + donationColor : donationClass);
      appendMutedCell(tr, formatNumber(member.kills), "alliance-member-cell-numeric",
        isNonPositive(member.kills));
      appendMutedCell(tr, member.activity === null ? "" : formatNumber(member.activity),
        "alliance-member-cell-numeric", isNonPositive(member.activity));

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
    if (key === "class") return formatRankLabel(warrior.classLabel);
    return "";
  }

  /* Indica si el valor de una columna se muestra atenuado: cero o
     negativo. La donacion tiene su propia escala de color y no pasa por
     este atenuado generico. */
  function warriorValueIsMuted(warrior, key) {
    if (key === "points") return isNonPositive(warrior.points);
    if (key === "activity") return isNonPositive(warrior.activity);
    return false;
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

    /* La donacion usa la misma escala de tres colores que en Miembros. */
    if (column.key === "donation") {
      var donationColor = donationColorClass(warrior.contribution, warrior.accumulate);
      appendCell(row, warriorValue(warrior, column.key),
        donationColor ? className + " " + donationColor : className);
      return;
    }

    appendMutedCell(row, warriorValue(warrior, column.key), className,
      warriorValueIsMuted(warrior, column.key));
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
          appendCell(tr, formatRankLabel(leader.classLabel), column.cell);
          return;
        }

        /* Los puntos del Duelo del pie: mismo origen y mismo formato que
           en el cuerpo de la mini tabla. */
        if (column.key === "points") {
          appendMutedCell(tr, formatDuelPoints(leader.points), column.cell,
            isNonPositive(leader.points));
          return;
        }

        appendCell(tr, "", column.cell);
      });

      foot.appendChild(tr);
    });
  }

  /* Muestra las dos marcas de actualizacion, convertidas a la hora local. */
  function renderUpdatedAt(payload) {
    var members = byId("allianceMembersUpdated");
    var duel = byId("allianceDuelUpdated");

    var membersDate = formatUpdatedAt(payload && payload.membersUpdatedAt);
    var duelDate = formatUpdatedAt(payload && payload.duelUpdatedAt);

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
    var loading = byId("allianceMembersLoading");

    /* En cuanto llega la respuesta (o falla), se retira el indicador. */
    if (loading) loading.hidden = true;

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
    var loading = byId("allianceWarriorsLoading");

    if (loading) loading.hidden = true;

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

    return fetchAlliancePage().then(function (payload) {
      /* Una respuesta anterior no debe pisar los datos ya cargados. */
      if (requestId !== state.requestId) return null;

      var members = normalizeMembers(payload);

      /* Los guerreros de duelo son los jugadores con puntos estrictamente
         positivos: el total se toma de los datos de la semana consultada. */
      state.duelWarriorCount = members.filter(function (member) {
        return member.duelPoints > 0;
      }).length;

      state.rows = members;
      state.warriors = selectWarriors(state.rows);
      state.additionalLeaders = selectAdditionalLeaders(state.rows);

      renderUpdatedAt(payload);
      renderTable();
      renderWarriorsTable();
    }, function () {
      if (requestId !== state.requestId) return null;

      state.rows = [];
      state.warriors = [];
      state.additionalLeaders = [];
      state.duelWarriorCount = 0;
      renderUpdatedAt(null);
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
