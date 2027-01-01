/* Logica de Chronometer: temporizadores personales, alarmas de bonos, display y banners. */
(function () {
  "use strict";

  /* ---------- Constantes y definiciones puras ---------- */
  var MAX_HOURS = 100;
  var ALARM_MAX_HOURS = 23;
  var MAX_MINUTE_SECOND = 59;
  var MAX_TOTAL_SECONDS = MAX_HOURS * 3600 + MAX_MINUTE_SECOND * 60 + MAX_MINUTE_SECOND;
  var MAX_DAY_SECONDS = ALARM_MAX_HOURS * 3600 + MAX_MINUTE_SECOND * 60 + MAX_MINUTE_SECOND;
  var ALERT_THRESHOLD_SECONDS = 300; /* 5 minutos antes de finalizar */
  var EXTRA_ALARM_SECONDS = 300; /* 5 minutos de cuenta posterior a la alarma */
  var BANNER_HEIGHT_PX = 32;
  var PLAYER_NAME_MAX_LENGTH = 40;
  var PLAYER_ID_MAX_LENGTH = 30;
  var STORAGE_KEY = "uxmChronometerStateV2";
  var PLAYERS_DICTIONARY_URL = "../db/alliance/dictionary/dictionary-players.json";

  var TIMER_PREFIX = "T-";
  var ALARM_PREFIX = "⚐ ";
  var EXTRA_PREFIX = "+ ";

  var TIMER_REASON_KEYS = ["opsSecPersonal", "opsSecAllianceHelp", "caravanRegular", "caravanCommercial"];
  var ALARM_REASON_KEYS = ["bonus50Construction", "bonus50Research", "bonus25Soldiers", "bonus100Production", "bonus60Multiple"];

  /* Orden fijo: columnas de izquierda (Alarmas) a derecha (Temporizadores). */
  var SLOT_DEFS = [
    { id: "alarm-0", kind: "alarm", index: 0, defaultReasonKey: ALARM_REASON_KEYS[0] },
    { id: "alarm-1", kind: "alarm", index: 1, defaultReasonKey: ALARM_REASON_KEYS[1] },
    { id: "timer-0", kind: "timer", index: 0, defaultReasonKey: TIMER_REASON_KEYS[0] },
    { id: "timer-1", kind: "timer", index: 1, defaultReasonKey: TIMER_REASON_KEYS[1] },
    { id: "timer-2", kind: "timer", index: 2, defaultReasonKey: TIMER_REASON_KEYS[2] }
  ];

  var TIME_UNITS = [
    { key: "hours", max: MAX_HOURS, labelKey: "chronometerHoursLabel" },
    { key: "minutes", max: MAX_MINUTE_SECOND, labelKey: "chronometerMinutesLabel" },
    { key: "seconds", max: MAX_MINUTE_SECOND, labelKey: "chronometerSecondsLabel" }
  ];

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function trimString(value) {
    return String(value == null ? "" : value).replace(/^\s+|\s+$/g, "");
  }

  function toWholeNumber(value) {
    var n = Number(value);
    if (!isFinite(n)) return 0;
    return n < 0 ? Math.ceil(n) : Math.floor(n);
  }

  function clampInt(value, min, max) {
    var n = toWholeNumber(value);
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function reasonKeysForKind(kind) {
    return kind === "alarm" ? ALARM_REASON_KEYS : TIMER_REASON_KEYS;
  }

  function isAllowedReasonKey(kind, reasonKey) {
    return reasonKeysForKind(kind).indexOf(reasonKey) !== -1;
  }

  function partsToSeconds(parts) {
    var source = parts || {};
    var h = Math.max(0, toWholeNumber(source.hours));
    var m = Math.max(0, toWholeNumber(source.minutes));
    var s = Math.max(0, toWholeNumber(source.seconds));
    return h * 3600 + m * 60 + s;
  }

  function secondsToParts(totalSeconds) {
    var total = clampInt(totalSeconds, 0, MAX_TOTAL_SECONDS);
    return {
      hours: Math.floor(total / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60
    };
  }

  /* Normaliza escritura manual: acarrea minutos/segundos y satura en [0, 100:59:59]. */
  function normalizeTimeParts(parts) {
    return secondsToParts(partsToSeconds(parts));
  }

  /* Ajuste por componente de una unidad (rueda o flechas) con acarreo y topes.
     En el tope maximo el incremento se queda en el valor actual (nunca retrocede).
     maxHour es opcional: 100 en temporizadores y 23 en Hora de Activacion. */
  function stepTimeParts(parts, unit, delta, maxHour) {
    var hourLimit = clampInt(maxHour == null ? MAX_HOURS : maxHour, 0, MAX_HOURS);
    var base = secondsToParts(clampInt(partsToSeconds(parts), 0, hourLimit * 3600 + MAX_MINUTE_SECOND * 60 + MAX_MINUTE_SECOND));
    var change = Number(delta);
    if (!isFinite(change) || change === 0) return base;
    var up = change > 0;

    var h = base.hours;
    var m = base.minutes;
    var s = base.seconds;

    if (unit === "hours") {
      h = clampInt(h + (up ? 1 : -1), 0, hourLimit);
      return { hours: h, minutes: m, seconds: s };
    }

    if (unit === "minutes") {
      if (up) {
        if (m + 1 <= MAX_MINUTE_SECOND) m += 1;
        else if (h < hourLimit) { m = 0; h += 1; }
      } else {
        if (m - 1 >= 0) m -= 1;
        else if (h > 0) { m = MAX_MINUTE_SECOND; h -= 1; }
      }
      return { hours: h, minutes: m, seconds: s };
    }

    if (unit === "seconds") {
      if (up) {
        if (s + 1 <= MAX_MINUTE_SECOND) s += 1;
        else if (m < MAX_MINUTE_SECOND) { s = 0; m += 1; }
        else if (h < hourLimit) { s = 0; m = 0; h += 1; }
      } else {
        if (s - 1 >= 0) s -= 1;
        else if (m > 0) { s = MAX_MINUTE_SECOND; m -= 1; }
        else if (h > 0) { s = MAX_MINUTE_SECOND; m = MAX_MINUTE_SECOND; h -= 1; }
      }
      return { hours: h, minutes: m, seconds: s };
    }

    return base;
  }

  /* Hora del dia [00:00:00, 23:59:59] para la Hora de Activacion de alarmas. */
  function normalizeAlarmTimeParts(parts) {
    var total = clampInt(partsToSeconds(parts), 0, MAX_DAY_SECONDS);
    return secondsToParts(total);
  }

  /* Proxima ocurrencia en hora local del dispositivo: hoy a HH:MM:SS si aun no paso;
     si ya paso (o coincide con el instante actual), manana a esa misma hora. */
  function nextLocalActivationTimestamp(parts, nowMs) {
    var now = Number(nowMs);
    if (!isFinite(now)) return 0;
    var normalized = normalizeAlarmTimeParts(parts);
    var ref = new Date(now);
    var candidate = new Date(
      ref.getFullYear(), ref.getMonth(), ref.getDate(),
      normalized.hours, normalized.minutes, normalized.seconds, 0
    );
    if (candidate.getTime() <= now) {
      candidate.setDate(candidate.getDate() + 1);
    }
    return candidate.getTime();
  }

  function timeOfDayPartsFromTimestamp(endAtMs) {
    var time = Number(endAtMs);
    if (!isFinite(time) || time <= 0) return { hours: 0, minutes: 0, seconds: 0 };
    var date = new Date(time);
    return { hours: date.getHours(), minutes: date.getMinutes(), seconds: date.getSeconds() };
  }

  function formatHms(totalSeconds) {
    var parts = secondsToParts(totalSeconds);
    return pad2(parts.hours) + ":" + pad2(parts.minutes) + ":" + pad2(parts.seconds);
  }

  /* Temporizador usa "T-" y alarma usa "⚐ " con espacio. */
  function formatCountdown(totalSeconds, kind) {
    return (kind === "alarm" ? ALARM_PREFIX : TIMER_PREFIX) + formatHms(totalSeconds);
  }

  function remainingSeconds(endAtMs, nowMs) {
    var end = Number(endAtMs);
    var now = Number(nowMs);
    if (!isFinite(end) || !isFinite(now)) return 0;
    var remaining = Math.ceil((end - now) / 1000);
    return remaining > 0 ? remaining : 0;
  }

  /* Fase de una ranura derivada de endAtMs (0 = reposo/sin aviso pendiente). */
  function slotPhase(endAtMs, nowMs) {
    var end = Number(endAtMs);
    var now = Number(nowMs);
    if (!isFinite(end) || end <= 0 || !isFinite(now)) return "idle";
    return end > now ? "running" : "done";
  }

  function isAlertWindow(remainingSec) {
    return remainingSec > 0 && remainingSec <= ALERT_THRESHOLD_SECONDS;
  }

  function extraAlarmRemainingSeconds(endAtMs, nowMs) {
    return remainingSeconds(Number(endAtMs) + EXTRA_ALARM_SECONDS * 1000, nowMs);
  }

  /* Formato "+ HH:MM:SS" de la cuenta posterior a la alarma (de 00:05:00 a 00:00:01). */
  function formatExtraCountdown(extraRemainingSec) {
    var total = clampInt(extraRemainingSec, 0, EXTRA_ALARM_SECONDS);
    return EXTRA_PREFIX + formatHms(total);
  }

  /* Texto de la fase done de alarma: "+ HH:MM:SS" mientras baja y "+ TERMINADO" (localizado) al terminar. */
  function formatAlarmExtraText(extraRemainingSec, finishedWord) {
    var remaining = Number(extraRemainingSec);
    if (isFinite(remaining) && remaining > 0) return formatExtraCountdown(remaining);
    var word = trimString(finishedWord) || "TERMINADO";
    return EXTRA_PREFIX + word;
  }

  /* Hora local de activacion de la alarma en formato "⚐ HH:MM:SS". */
  function formatAlarmClock(endAtMs) {
    var time = Number(endAtMs);
    if (!isFinite(time) || time <= 0) return ALARM_PREFIX + "00:00:00";
    var date = new Date(time);
    return ALARM_PREFIX + pad2(date.getHours()) + ":" + pad2(date.getMinutes()) + ":" + pad2(date.getSeconds());
  }

  /* Cierre por clic/teclado: temporizador al terminar; alarma solo tras sus 5 min extra. */
  function canDismissSlot(kind, endAtMs, nowMs) {
    if (slotPhase(endAtMs, nowMs) !== "done") return false;
    if (kind === "alarm") return extraAlarmRemainingSeconds(endAtMs, nowMs) === 0;
    return true;
  }

  function formatAlarmRunningDetail(remainingSec, reasonText) {
    var reason = reasonText == null ? "" : String(reasonText);
    return formatHms(remainingSec) + " · " + reason;
  }

  function formatDetailLine(kind, playerName, reasonText) {
    var reason = reasonText == null ? "" : String(reasonText);
    if (kind === "alarm") return reason;
    var name = trimString(playerName);
    return "Player " + (name || "-") + ": " + reason;
  }

  function formatBannerText(timeText, detailText) {
    return timeText + " · " + detailText;
  }

  /* Diccionario de jugadores { name, player_id } -> [{ name, playerId }] conservando orden. */
  function normalizePlayerDictionary(raw) {
    var list = [];
    var seen = {};
    if (!Array.isArray(raw)) return list;

    raw.forEach(function (entry) {
      if (!entry || typeof entry !== "object") return;
      if (typeof entry.name !== "string" || !trimString(entry.name)) return;
      var playerId = trimString(entry.player_id).slice(0, PLAYER_ID_MAX_LENGTH);
      if (!playerId || playerId === "undefined" || playerId === "null") return;
      if (Object.prototype.hasOwnProperty.call(seen, playerId)) return;
      seen[playerId] = true;
      list.push({ name: entry.name, playerId: playerId });
    });

    return list;
  }

  function findPlayerName(players, playerId) {
    var pid = trimString(playerId);
    if (!pid || !Array.isArray(players)) return "";
    for (var i = 0; i < players.length; i++) {
      if (players[i] && players[i].playerId === pid) return players[i].name;
    }
    return "";
  }

  /* Valida y limpia el estado recuperado de localStorage. */
  function sanitizeStoredState(raw, nowMs) {
    var clean = { playerId: "", slots: {} };
    if (!raw || typeof raw !== "object") return clean;

    if (typeof raw.playerId === "string") {
      clean.playerId = trimString(raw.playerId).slice(0, PLAYER_ID_MAX_LENGTH);
    }

    var rawSlots = raw.slots;
    if (!rawSlots || typeof rawSlots !== "object") return clean;

    var referenceNow = Number(nowMs);
    SLOT_DEFS.forEach(function (def) {
      var entry = rawSlots[def.id];
      if (!entry || typeof entry !== "object") return;
      var endAtMs = Number(entry.endAtMs);
      if (!isFinite(endAtMs) || endAtMs <= 0) return;
      /* Olvida avisos que terminaron hace mas de 24 horas. */
      if (isFinite(referenceNow) && referenceNow > 0 && endAtMs + 86400000 < referenceNow) return;

      var fallbackConfigured = (isFinite(referenceNow) && referenceNow > 0) ? remainingSeconds(endAtMs, referenceNow) : 0;
      var configured = entry.configuredSeconds == null ? fallbackConfigured : clampInt(entry.configuredSeconds, 0, MAX_TOTAL_SECONDS);
      clean.slots[def.id] = {
        endAtMs: endAtMs,
        configuredSeconds: configured,
        reasonKey: isAllowedReasonKey(def.kind, entry.reasonKey) ? entry.reasonKey : def.defaultReasonKey,
        startedPlayerId: typeof entry.startedPlayerId === "string" ? trimString(entry.startedPlayerId).slice(0, PLAYER_ID_MAX_LENGTH) : "",
        startedPlayerName: typeof entry.startedPlayerName === "string" ? entry.startedPlayerName.slice(0, PLAYER_NAME_MAX_LENGTH) : ""
      };
    });

    return clean;
  }

  /* API pura expuesta para pruebas sin DOM. */
  if (typeof window !== "undefined") {
    window.UxmChronometer = {
      MAX_HOURS: MAX_HOURS,
      ALARM_MAX_HOURS: ALARM_MAX_HOURS,
      MAX_MINUTE_SECOND: MAX_MINUTE_SECOND,
      MAX_TOTAL_SECONDS: MAX_TOTAL_SECONDS,
      ALERT_THRESHOLD_SECONDS: ALERT_THRESHOLD_SECONDS,
      EXTRA_ALARM_SECONDS: EXTRA_ALARM_SECONDS,
      BANNER_HEIGHT_PX: BANNER_HEIGHT_PX,
      PLAYER_NAME_MAX_LENGTH: PLAYER_NAME_MAX_LENGTH,
      PLAYER_ID_MAX_LENGTH: PLAYER_ID_MAX_LENGTH,
      STORAGE_KEY: STORAGE_KEY,
      PLAYERS_DICTIONARY_URL: PLAYERS_DICTIONARY_URL,
      TIMER_PREFIX: TIMER_PREFIX,
      ALARM_PREFIX: ALARM_PREFIX,
      EXTRA_PREFIX: EXTRA_PREFIX,
      TIMER_REASON_KEYS: TIMER_REASON_KEYS,
      ALARM_REASON_KEYS: ALARM_REASON_KEYS,
      SLOT_DEFS: SLOT_DEFS,
      clampInt: clampInt,
      partsToSeconds: partsToSeconds,
      secondsToParts: secondsToParts,
      normalizeTimeParts: normalizeTimeParts,
      normalizeAlarmTimeParts: normalizeAlarmTimeParts,
      stepTimeParts: stepTimeParts,
      nextLocalActivationTimestamp: nextLocalActivationTimestamp,
      timeOfDayPartsFromTimestamp: timeOfDayPartsFromTimestamp,
      formatHms: formatHms,
      formatCountdown: formatCountdown,
      remainingSeconds: remainingSeconds,
      slotPhase: slotPhase,
      isAlertWindow: isAlertWindow,
      extraAlarmRemainingSeconds: extraAlarmRemainingSeconds,
      formatExtraCountdown: formatExtraCountdown,
      formatAlarmExtraText: formatAlarmExtraText,
      formatAlarmClock: formatAlarmClock,
      canDismissSlot: canDismissSlot,
      formatAlarmRunningDetail: formatAlarmRunningDetail,
      formatDetailLine: formatDetailLine,
      formatBannerText: formatBannerText,
      normalizePlayerDictionary: normalizePlayerDictionary,
      findPlayerName: findPlayerName,
      sanitizeStoredState: sanitizeStoredState
    };
  }

  if (typeof document === "undefined" || typeof window === "undefined") return;

  /* ---------- Capa de interfaz y estado en ejecucion ---------- */

  function byId(id) {
    return document.getElementById(id);
  }

  function setTextIfChanged(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  function setClassIfChanged(el, className, enabled) {
    if (!el) return;
    if (el.classList.contains(className) !== enabled) el.classList.toggle(className, enabled);
  }

  function setHiddenIfChanged(el, hidden) {
    if (el && el.hidden !== hidden) el.hidden = hidden;
  }

  function setDoneInteractivity(el, enabled) {
    if (!el) return;
    if (enabled) {
      /* Sin aria-label: el nombre accesible es el propio texto del aviso. */
      if (el.getAttribute("role") !== "button") el.setAttribute("role", "button");
      if (el.getAttribute("tabindex") !== "0") el.setAttribute("tabindex", "0");
      return;
    }
    if (el.hasAttribute("role")) el.removeAttribute("role");
    if (el.hasAttribute("tabindex")) el.removeAttribute("tabindex");
  }

  function resolveTexts() {
    var lang = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
    if (window.I18N && window.I18N[lang]) return window.I18N[lang];
    return (window.I18N && window.I18N.en) || {};
  }

  /* Devuelve undefined si el almacenamiento esta bloqueado o el JSON es ilegible, para
     distinguirlo de ausencia real de clave (null) al sincronizar entre pestañas. */
  function readStoredRaw() {
    try {
      if (!window.localStorage) return undefined;
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return undefined;
    }
  }

  function writeStoredRaw(data) {
    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      /* Sin almacenamiento disponible la pagina sigue funcionando en memoria. */
    }
  }

  function initChronometer() {
    var sectionEl = byId("toolsTimeSection");
    var displayWrapper = byId("toolsTimeDisplay");
    var alarmDisplaysEl = byId("chronometerAlarmDisplays");
    var timerDisplaysEl = byId("chronometerTimerDisplays");
    var playerSelect = byId("chronometerPlayerName");
    /* Tarjetas y displays solo existen en pages/chronometer.html; los banners van en todo el sitio. */
    var hasChronometerPage = Boolean(
      sectionEl && displayWrapper && alarmDisplaysEl && timerDisplaysEl && playerSelect
    );

    var bannersEl = byId("chronometerBanners");
    if (!bannersEl) {
      bannersEl = document.createElement("div");
      bannersEl.id = "chronometerBanners";
      bannersEl.className = "chronometer-banners";
      document.body.appendChild(bannersEl);
    }

    var T = resolveTexts();
    var timerReasons = T.chronometerTimerReasons || {};
    var alarmReasons = T.chronometerAlarmReasons || {};
    var refs = {};
    var bannerRefs = {};
    var intervalId = null;
    var cachedTopbarHeight = 54;
    var players = [];
    var selectedPlayerId = "";

    function reasonTextFor(kind, reasonKey) {
      var dict = kind === "alarm" ? alarmReasons : timerReasons;
      if (dict && dict[reasonKey]) return dict[reasonKey];
      return reasonKey;
    }

    function applyPageLabels() {
      if (!hasChronometerPage) return;
      setTextIfChanged(byId("chronometerPlayerLabel"), T.chronometerPlayerLabel || "");
      ensurePlaceholderOption();
    }

    function ensurePlaceholderOption() {
      if (!playerSelect) return;
      var placeholderOption = playerSelect.options && playerSelect.options.length > 0 ? playerSelect.options[0] : null;
      if (!placeholderOption || placeholderOption.value !== "") {
        placeholderOption = document.createElement("option");
        placeholderOption.value = "";
        playerSelect.insertBefore(placeholderOption, playerSelect.firstChild);
      }
      setTextIfChanged(placeholderOption, T.chronometerPlayerPlaceholder || "");
    }

    function populatePlayerOptions() {
      playerSelect.textContent = "";
      var placeholderOption = document.createElement("option");
      placeholderOption.value = "";
      placeholderOption.textContent = T.chronometerPlayerPlaceholder || "";
      playerSelect.appendChild(placeholderOption);

      players.forEach(function (player) {
        var option = document.createElement("option");
        option.value = player.playerId;
        option.textContent = player.name;
        playerSelect.appendChild(option);
      });

      playerSelect.value = selectedPlayerId;
      /* Si el id guardado ya no esta en el diccionario o fallo la carga, se ve el placeholder. */
      if (playerSelect.selectedIndex < 0) playerSelect.selectedIndex = 0;
      selectedPlayerId = playerSelect.value;
    }

    function loadPlayerDictionary() {
      if (typeof window.fetch !== "function") return;
      window.fetch(PLAYERS_DICTIONARY_URL, { cache: "no-cache" })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          return response.json();
        })
        .then(function (data) {
          players = normalizePlayerDictionary(data);
          populatePlayerOptions();
          renderAll();
        })
        .catch(function () {
          /* Sin diccionario el select conserva su opcion vacia y los conteos siguen operativos. */
        });
    }

    function readPartsFromInputs(inputs) {
      return {
        hours: inputs.hours.value === "" ? 0 : Number(inputs.hours.value),
        minutes: inputs.minutes.value === "" ? 0 : Number(inputs.minutes.value),
        seconds: inputs.seconds.value === "" ? 0 : Number(inputs.seconds.value)
      };
    }

    function writePartsToInputs(inputs, parts) {
      inputs.hours.value = String(parts.hours);
      inputs.minutes.value = String(parts.minutes);
      inputs.seconds.value = String(parts.seconds);
    }

    function buildBanner(slot) {
      var bannerItem = document.createElement("div");
      bannerItem.className = "chronometer-banner-item";
      bannerItem.id = "chronometer-banner-" + slot.id;
      bannerItem.hidden = true;
      var bannerText = document.createElement("span");
      bannerText.className = "chronometer-banner-text";
      bannerItem.appendChild(bannerText);
      bannersEl.appendChild(bannerItem);
      attachDismissHandlers(bannerItem, slot);

      bannerRefs[slot.id] = {
        item: bannerItem,
        text: bannerText,
        lastTop: ""
      };
    }

    function buildSlotCard(slot) {
      var listId = slot.kind === "alarm" ? "chronometerAlarmsList" : "chronometerTimersList";
      var listEl = byId(listId);
      if (!listEl) return;

      var isAlarm = slot.kind === "alarm";
      var maxHour = isAlarm ? ALARM_MAX_HOURS : MAX_HOURS;
      var normalizeParts = isAlarm ? normalizeAlarmTimeParts : normalizeTimeParts;

      var card = document.createElement("article");
      card.className = "chronometer-card";
      card.id = "chronometer-card-" + slot.id;

      var header = document.createElement("div");
      header.className = "chronometer-card-header";
      var groupLabel = document.createElement("p");
      groupLabel.className = "chronometer-group-label";
      groupLabel.id = "chronometer-group-label-" + slot.id;
      groupLabel.textContent = isAlarm
        ? (T.chronometerActivationTimeLabel || "Hora de Activación")
        : (T.chronometerCountdownLabel || "Cuenta Regresiva");
      var badge = document.createElement("span");
      badge.className = "chronometer-slot-badge";
      badge.textContent = (isAlarm ? "A" : "T") + (slot.index + 1);
      badge.setAttribute("aria-hidden", "true");
      header.appendChild(groupLabel);
      header.appendChild(badge);
      card.appendChild(header);

      var timeGroup = document.createElement("div");
      timeGroup.className = "chronometer-time-group";

      var inputs = {};
      TIME_UNITS.forEach(function (unit) {
        var field = document.createElement("div");
        field.className = "chronometer-time-field";
        var inputId = "chronometer-" + slot.id + "-" + unit.key;
        var label = document.createElement("label");
        label.className = "chronometer-time-label";
        label.htmlFor = inputId;
        label.textContent = T[unit.labelKey] || unit.key;

        var input = document.createElement("input");
        input.type = "number";
        input.className = "chronometer-time-input";
        input.id = inputId;
        input.min = "0";
        input.max = String(unit.key === "hours" ? maxHour : unit.max);
        input.step = "1";
        input.value = "0";
        input.setAttribute("inputmode", "numeric");

        input.addEventListener("wheel", function (evt) {
          /* Solo ajusta con el campo enfocado: al hacer scroll normal sobre la
             tarjeta sin foco la pagina se desplaza con naturalidad. */
          if (evt.deltaY === 0 || document.activeElement !== input) return;
          evt.preventDefault();
          var next = stepTimeParts(readPartsFromInputs(inputs), unit.key, evt.deltaY < 0 ? 1 : -1, maxHour);
          writePartsToInputs(inputs, next);
        }, { passive: false });

        input.addEventListener("keydown", function (evt) {
          if (evt.key === "ArrowUp" || evt.key === "ArrowDown") {
            evt.preventDefault();
            var next = stepTimeParts(readPartsFromInputs(inputs), unit.key, evt.key === "ArrowUp" ? 1 : -1, maxHour);
            writePartsToInputs(inputs, next);
            return;
          }
          if (evt.key === "Enter") {
            evt.preventDefault();
            writePartsToInputs(inputs, normalizeParts(readPartsFromInputs(inputs)));
            input.blur();
          }
        });

        input.addEventListener("change", function () {
          writePartsToInputs(inputs, normalizeParts(readPartsFromInputs(inputs)));
        });

        inputs[unit.key] = input;
        field.appendChild(label);
        field.appendChild(input);
        timeGroup.appendChild(field);
      });

      if (isAlarm) {
        /* Hora de Activacion local: grupo dentro de time-block etiquetado por el label del header. */
        var timeBlock = document.createElement("div");
        timeBlock.className = "chronometer-time-block";
        timeGroup.setAttribute("role", "group");
        timeGroup.setAttribute("aria-labelledby", groupLabel.id);
        timeBlock.appendChild(timeGroup);
        card.appendChild(timeBlock);
      } else {
        card.appendChild(timeGroup);
      }

      var selectId = "chronometer-reason-" + slot.id;
      var reasonLabel = document.createElement("label");
      reasonLabel.className = "chronometer-reason-label";
      reasonLabel.htmlFor = selectId;
      reasonLabel.textContent = T.chronometerReasonLabel || "Motivo";
      card.appendChild(reasonLabel);

      var reasonField = document.createElement("div");
      reasonField.className = "chronometer-reason-field";
      var select = document.createElement("select");
      select.className = "chronometer-reason-select";
      select.id = selectId;
      var keys = reasonKeysForKind(slot.kind);
      keys.forEach(function (key) {
        var option = document.createElement("option");
        option.value = key;
        option.textContent = reasonTextFor(slot.kind, key);
        select.appendChild(option);
      });
      select.value = slot.reasonKey;
      select.addEventListener("change", function () {
        if (isAllowedReasonKey(slot.kind, select.value)) slot.reasonKey = select.value;
        saveState(slot.id);
        renderAll();
      });

      reasonField.appendChild(select);

      var actions = document.createElement("div");
      actions.className = "chronometer-card-actions";
      var startBtn = document.createElement("button");
      startBtn.type = "button";
      startBtn.className = "chronometer-start-btn";
      startBtn.id = "chronometer-start-" + slot.id;
      startBtn.textContent = T.chronometerStart || "Iniciar";
      startBtn.addEventListener("click", function () {
        onPrimaryAction(slot);
      });
      actions.appendChild(reasonField);
      actions.appendChild(startBtn);
      card.appendChild(actions);

      listEl.appendChild(card);

      var displayItem = document.createElement("div");
      displayItem.className = slot.kind === "alarm" ? "chronometer-display-alarm" : "chronometer-display-timer";
      displayItem.id = "chronometer-display-" + slot.id;
      displayItem.hidden = true;
      var displayTime = document.createElement("p");
      displayTime.className = "chronometer-display-time";
      var displayDetail = document.createElement("p");
      displayDetail.className = "chronometer-display-detail";
      displayItem.appendChild(displayTime);
      displayItem.appendChild(displayDetail);
      if (slot.kind === "alarm") alarmDisplaysEl.appendChild(displayItem);
      else timerDisplaysEl.appendChild(displayItem);
      attachDismissHandlers(displayItem, slot);

      refs[slot.id] = {
        card: card,
        inputs: inputs,
        select: select,
        startBtn: startBtn,
        displayItem: displayItem,
        displayTime: displayTime,
        displayDetail: displayDetail
      };
    }

    function attachDismissHandlers(el, slot) {
      el.addEventListener("click", function () {
        dismissIfDone(slot, false);
      });
      el.addEventListener("keydown", function (evt) {
        if ((evt.key === "Enter" || evt.key === " ") && canDismissSlot(slot.kind, slot.endAtMs, Date.now())) {
          evt.preventDefault();
          dismissIfDone(slot, true);
        }
      });
    }

    function measureTopbar() {
      var topbar = document.querySelector(".topbar");
      if (topbar && typeof topbar.getBoundingClientRect === "function") {
        var rect = topbar.getBoundingClientRect();
        if (rect && isFinite(rect.height) && rect.height > 0) cachedTopbarHeight = Math.round(rect.height);
      }
    }

    function snapshotOf(slot) {
      return {
        endAtMs: slot.endAtMs,
        configuredSeconds: slot.configuredSeconds,
        reasonKey: slot.reasonKey,
        startedPlayerId: slot.startedPlayerId,
        startedPlayerName: slot.startedPlayerName
      };
    }

    /* Guardado fusionado: solo sobrescribe la ranura modificada (o playerId) y conserva
       de localStorage las demas ranuras/playerId para no pisar cambios de otras pestañas. */
    function saveState(changedSlotId) {
      var raw = readStoredRaw();
      var storedClean = (raw && typeof raw === "object") ? sanitizeStoredState(raw, Date.now()) : null;
      var slotData = {};
      slots.forEach(function (slot) {
        if (slot.id === changedSlotId || !storedClean) {
          slotData[slot.id] = snapshotOf(slot);
        } else if (storedClean.slots[slot.id]) {
          slotData[slot.id] = storedClean.slots[slot.id];
        }
      });
      writeStoredRaw({
        playerId: storedClean && changedSlotId !== "playerId" ? storedClean.playerId : selectedPlayerId,
        slots: slotData
      });
    }

    var slots = SLOT_DEFS.map(function (def) {
      return {
        id: def.id,
        kind: def.kind,
        index: def.index,
        reasonKey: def.defaultReasonKey,
        endAtMs: 0,
        configuredSeconds: 0,
        startedPlayerId: "",
        startedPlayerName: ""
      };
    });

    function resetSlot(slot) {
      slot.endAtMs = 0;
      slot.configuredSeconds = 0;
      slot.startedPlayerId = "";
      slot.startedPlayerName = "";
    }

    function applyCleanState(clean) {
      selectedPlayerId = clean.playerId;
      slots.forEach(function (slot) {
        var saved = clean.slots[slot.id];
        if (!saved) {
          resetSlot(slot);
          return;
        }
        slot.endAtMs = saved.endAtMs;
        slot.configuredSeconds = saved.configuredSeconds;
        slot.reasonKey = saved.reasonKey;
        slot.startedPlayerId = saved.startedPlayerId;
        slot.startedPlayerName = saved.startedPlayerName;
      });
    }

    /* Refleja el estado en tarjetas/displays sin pisar el campo que el usuario esta editando. */
    function syncCardInputsFromSlots(skipFocused) {
      if (!hasChronometerPage) return;
      slots.forEach(function (slot) {
        var ref = refs[slot.id];
        if (!ref) return;
        ref.select.value = slot.reasonKey;
        if (slot.endAtMs > 0) {
          var parts = slot.kind === "alarm"
            ? timeOfDayPartsFromTimestamp(slot.endAtMs)
            : secondsToParts(slot.configuredSeconds);
          ["hours", "minutes", "seconds"].forEach(function (key) {
            if (skipFocused && document.activeElement === ref.inputs[key]) return;
            ref.inputs[key].value = String(parts[key]);
          });
        }
      });
      if (playerSelect && (!skipFocused || document.activeElement !== playerSelect)) {
        playerSelect.value = selectedPlayerId;
        if (playerSelect.selectedIndex < 0) playerSelect.selectedIndex = 0;
      }
    }

    function restoreState() {
      applyCleanState(sanitizeStoredState(readStoredRaw(), Date.now()));
      syncCardInputsFromSlots(false);
    }

    /* Sincroniza desde localStorage salvo que este bloqueado o ilegible (undefined):
       en ese caso las cuentas en memoria deben seguir funcionando al cambiar de pestaña. */
    function syncFromStorage() {
      var raw = readStoredRaw();
      if (raw === undefined) return;
      applyCleanState(sanitizeStoredState(raw, Date.now()));
      syncCardInputsFromSlots(true);
      renderAll();
      syncInterval();
    }

    /* Boton principal: en reposo Iniciar; con aviso activo o final Cancelar. */
    function onPrimaryAction(slot) {
      var now = Date.now();
      if (slotPhase(slot.endAtMs, now) !== "idle") {
        resetSlot(slot);
        saveState(slot.id);
        renderAll();
        syncInterval();
        return;
      }

      var ref = refs[slot.id];
      if (!ref) return;
      slot.reasonKey = isAllowedReasonKey(slot.kind, ref.select.value) ? ref.select.value : slot.reasonKey;

      if (slot.kind === "alarm") {
        /* La alarma programa su proxima Hora de Activacion local aunque sea 00:00:00. */
        var alarmParts = normalizeAlarmTimeParts(readPartsFromInputs(ref.inputs));
        writePartsToInputs(ref.inputs, alarmParts);
        slot.configuredSeconds = partsToSeconds(alarmParts);
        slot.endAtMs = nextLocalActivationTimestamp(alarmParts, now);
        slot.startedPlayerId = "";
        slot.startedPlayerName = "";
      } else {
        var timerParts = normalizeTimeParts(readPartsFromInputs(ref.inputs));
        writePartsToInputs(ref.inputs, timerParts);
        var totalSec = partsToSeconds(timerParts);
        if (totalSec <= 0) return;
        slot.configuredSeconds = totalSec;
        slot.endAtMs = now + totalSec * 1000;
        slot.startedPlayerId = selectedPlayerId;
        slot.startedPlayerName = findPlayerName(players, selectedPlayerId);
      }

      saveState(slot.id);
      renderAll();
      syncInterval();
    }

    /* Cierre por clic/teclado solo cuando canDismissSlot lo permite (tras los 5 min en alarma). */
    function dismissIfDone(slot, fromKeyboard) {
      if (!canDismissSlot(slot.kind, slot.endAtMs, Date.now())) return;
      resetSlot(slot);
      saveState(slot.id);
      renderAll();
      /* Devuelve el foco a un control visible en lugar de perderlo al ocultarse el aviso. */
      var ref = refs[slot.id];
      if (ref && ref.startBtn && typeof ref.startBtn.focus === "function") {
        ref.startBtn.focus();
      } else if (fromKeyboard) {
        var navToggle = byId("navToggle");
        if (navToggle && typeof navToggle.focus === "function") navToggle.focus();
      }
      syncInterval();
    }

    /* El reloj solo necesita intervalo si hay cuentas activas o cuentas extra de alarma bajando. */
    function needsInterval(now) {
      for (var i = 0; i < slots.length; i++) {
        var slot = slots[i];
        var phase = slotPhase(slot.endAtMs, now);
        if (phase === "running") return true;
        if (slot.kind === "alarm" && phase === "done" && extraAlarmRemainingSeconds(slot.endAtMs, now) > 0) return true;
      }
      return false;
    }

    function renderAll() {
      var now = Date.now();
      var visibleCount = 0;
      var bannerIndex = 0;
      var cancelText = T.chronometerCancel || "Cancelar";
      var completedText = T.chronometerCompleted || "COMPLETADO";

      slots.forEach(function (slot) {
        var ref = refs[slot.id];
        var banner = bannerRefs[slot.id];

        var phase = slotPhase(slot.endAtMs, now);
        var isIdle = phase === "idle";
        var isRunning = phase === "running";
        var isDone = phase === "done";
        var rem = isRunning ? remainingSeconds(slot.endAtMs, now) : 0;
        var isAlert = isRunning && isAlertWindow(rem);
        var isTimerDone = isDone && slot.kind === "timer";
        var isAlarmDone = isDone && slot.kind === "alarm";
        var dismissible = canDismissSlot(slot.kind, slot.endAtMs, now);
        var reasonText = reasonTextFor(slot.kind, slot.reasonKey);

        var timeText = "";
        var detailText = "";
        var bannerLine = "";

        if (slot.kind === "timer") {
          var timerName = findPlayerName(players, slot.startedPlayerId) || slot.startedPlayerName;
          timeText = isDone ? completedText : formatCountdown(rem, "timer");
          detailText = formatDetailLine("timer", timerName, reasonText);
          bannerLine = formatBannerText(timeText, detailText);
        } else if (isDone) {
          timeText = formatAlarmExtraText(extraAlarmRemainingSeconds(slot.endAtMs, now), T.chronometerExtraFinished || "TERMINADO");
          detailText = reasonText;
          bannerLine = formatBannerText(timeText, detailText);
        } else {
          timeText = formatAlarmClock(slot.endAtMs);
          detailText = formatAlarmRunningDetail(rem, reasonText);
          bannerLine = formatBannerText(formatCountdown(rem, "alarm"), reasonText);
        }

        if (ref) {
          setHiddenIfChanged(ref.displayItem, isIdle);
          setClassIfChanged(ref.displayItem, "is-alert", isAlert);
          setClassIfChanged(ref.displayItem, "is-completed", isTimerDone);
          setClassIfChanged(ref.displayItem, "is-alarm-finished", isAlarmDone);
          setClassIfChanged(ref.displayItem, "is-dismissible", dismissible);
          setDoneInteractivity(ref.displayItem, dismissible);
          if (!isIdle) {
            setTextIfChanged(ref.displayTime, timeText);
            setTextIfChanged(ref.displayDetail, detailText);
            visibleCount++;
          }

          setClassIfChanged(ref.card, "is-running", isRunning);
          setClassIfChanged(ref.card, "is-alert", isAlert);
          setTextIfChanged(ref.startBtn, isIdle ? (T.chronometerStart || "Iniciar") : cancelText);
          setClassIfChanged(ref.startBtn, "is-danger", !isIdle);
        }

        if (banner) {
          setHiddenIfChanged(banner.item, isIdle);
          setClassIfChanged(banner.item, "is-alert", isAlert);
          setClassIfChanged(banner.item, "is-completed", isTimerDone);
          setClassIfChanged(banner.item, "is-alarm-finished", isAlarmDone);
          setClassIfChanged(banner.item, "is-dismissible", dismissible);
          setDoneInteractivity(banner.item, dismissible);
          if (!isIdle) {
            var topValue = String(Math.round(cachedTopbarHeight + bannerIndex * BANNER_HEIGHT_PX)) + "px";
            if (banner.lastTop !== topValue) {
              banner.item.style.top = topValue;
              banner.lastTop = topValue;
            }
            setTextIfChanged(banner.text, bannerLine);
            bannerIndex++;
          }
        }
      });

      if (displayWrapper) setHiddenIfChanged(displayWrapper, visibleCount === 0);
    }

    function tick() {
      renderAll();
      syncInterval();
    }

    function syncInterval() {
      if (needsInterval(Date.now())) {
        if (intervalId === null) intervalId = window.setInterval(tick, 1000);
      } else if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    }

    applyPageLabels();
    SLOT_DEFS.forEach(function (def, i) {
      buildBanner(slots[i]);
      if (hasChronometerPage) buildSlotCard(slots[i]);
    });

    if (hasChronometerPage) {
      playerSelect.addEventListener("change", function () {
        selectedPlayerId = playerSelect.value;
        saveState("playerId");
      });
    }

    measureTopbar();
    if (typeof window.ResizeObserver === "function") {
      var topbarEl = document.querySelector(".topbar");
      if (topbarEl) {
        var topbarObserver = new window.ResizeObserver(function () {
          measureTopbar();
          renderAll();
        });
        topbarObserver.observe(topbarEl);
      }
    }
    window.addEventListener("resize", function () {
      measureTopbar();
      renderAll();
    });
    window.addEventListener("load", function () {
      measureTopbar();
      renderAll();
    });
    window.addEventListener("storage", function (evt) {
      if (evt.key !== STORAGE_KEY && evt.key !== null) return;
      syncFromStorage();
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) syncFromStorage();
    });

    restoreState();
    renderAll();
    syncInterval();
    if (hasChronometerPage) loadPlayerDictionary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChronometer);
  } else {
    initChronometer();
  }
})();
