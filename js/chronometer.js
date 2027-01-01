/* Logica de Chronometer: temporizadores personales, alarmas de bonos, display y banners. */
(function () {
  "use strict";

  /* ---------- Constantes y definiciones puras ---------- */
  var MAX_HOURS = 100;
  var MAX_MINUTE_SECOND = 59;
  var MAX_TOTAL_SECONDS = MAX_HOURS * 3600 + MAX_MINUTE_SECOND * 60 + MAX_MINUTE_SECOND;
  var ALERT_THRESHOLD_SECONDS = 600; /* 10 minutos */
  var BANNER_HEIGHT_PX = 32;
  var PLAYER_NAME_MAX_LENGTH = 40;
  var STORAGE_KEY = "uxmChronometerStateV1";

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
     En el tope maximo el incremento se queda en el valor actual (nunca retrocede). */
  function stepTimeParts(parts, unit, delta) {
    var base = normalizeTimeParts(parts);
    var change = Number(delta);
    if (!isFinite(change) || change === 0) return base;
    var up = change > 0;

    var h = base.hours;
    var m = base.minutes;
    var s = base.seconds;

    if (unit === "hours") {
      h = clampInt(h + (up ? 1 : -1), 0, MAX_HOURS);
      return { hours: h, minutes: m, seconds: s };
    }

    if (unit === "minutes") {
      if (up) {
        if (m + 1 <= MAX_MINUTE_SECOND) m += 1;
        else if (h < MAX_HOURS) { m = 0; h += 1; }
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
        else if (h < MAX_HOURS) { s = 0; m = 0; h += 1; }
      } else {
        if (s - 1 >= 0) s -= 1;
        else if (m > 0) { s = MAX_MINUTE_SECOND; m -= 1; }
        else if (h > 0) { s = MAX_MINUTE_SECOND; m = MAX_MINUTE_SECOND; h -= 1; }
      }
      return { hours: h, minutes: m, seconds: s };
    }

    return base;
  }

  function formatHms(totalSeconds) {
    var parts = secondsToParts(totalSeconds);
    return pad2(parts.hours) + ":" + pad2(parts.minutes) + ":" + pad2(parts.seconds);
  }

  function formatCountdown(totalSeconds) {
    return "T-" + formatHms(totalSeconds);
  }

  function remainingSeconds(endAtMs, nowMs) {
    var end = Number(endAtMs);
    var now = Number(nowMs);
    if (!isFinite(end) || !isFinite(now)) return 0;
    var remaining = Math.ceil((end - now) / 1000);
    return remaining > 0 ? remaining : 0;
  }

  function isAlertWindow(remainingSec) {
    return remainingSec > 0 && remainingSec <= ALERT_THRESHOLD_SECONDS;
  }

  function formatDetailLine(kind, playerName, reasonText) {
    var reason = reasonText == null ? "" : String(reasonText);
    if (kind === "alarm") return reason;
    var name = playerName == null ? "" : String(playerName).replace(/^\s+|\s+$/g, "");
    return "Player " + (name || "-") + ": " + reason;
  }

  function formatBannerText(countdownText, detailText) {
    return countdownText + " · " + detailText;
  }

  /* Valida y limpia el estado recuperado de localStorage. */
  function sanitizeStoredState(raw, nowMs) {
    var clean = { playerName: "", slots: {} };
    if (!raw || typeof raw !== "object") return clean;

    if (typeof raw.playerName === "string") {
      clean.playerName = raw.playerName.slice(0, PLAYER_NAME_MAX_LENGTH);
    }

    var rawSlots = raw.slots;
    if (!rawSlots || typeof rawSlots !== "object") return clean;

    var referenceNow = Number(nowMs);
    SLOT_DEFS.forEach(function (def) {
      var entry = rawSlots[def.id];
      if (!entry || typeof entry !== "object") return;
      var endAtMs = Number(entry.endAtMs);
      if (!isFinite(endAtMs) || endAtMs <= 0) return;
      /* Olvida cuentas que terminaron hace mas de 24 horas. */
      if (isFinite(referenceNow) && referenceNow > 0 && endAtMs + 86400000 < referenceNow) return;

      var fallbackConfigured = (isFinite(referenceNow) && referenceNow > 0) ? remainingSeconds(endAtMs, referenceNow) : 0;
      var configured = entry.configuredSeconds == null ? fallbackConfigured : clampInt(entry.configuredSeconds, 0, MAX_TOTAL_SECONDS);
      clean.slots[def.id] = {
        endAtMs: endAtMs,
        configuredSeconds: configured,
        reasonKey: isAllowedReasonKey(def.kind, entry.reasonKey) ? entry.reasonKey : def.defaultReasonKey,
        playerName: typeof entry.playerName === "string" ? entry.playerName.slice(0, PLAYER_NAME_MAX_LENGTH) : ""
      };
    });

    return clean;
  }

  /* API pura expuesta para pruebas sin DOM. */
  if (typeof window !== "undefined") {
    window.UxmChronometer = {
      MAX_HOURS: MAX_HOURS,
      MAX_MINUTE_SECOND: MAX_MINUTE_SECOND,
      MAX_TOTAL_SECONDS: MAX_TOTAL_SECONDS,
      ALERT_THRESHOLD_SECONDS: ALERT_THRESHOLD_SECONDS,
      BANNER_HEIGHT_PX: BANNER_HEIGHT_PX,
      PLAYER_NAME_MAX_LENGTH: PLAYER_NAME_MAX_LENGTH,
      STORAGE_KEY: STORAGE_KEY,
      TIMER_REASON_KEYS: TIMER_REASON_KEYS,
      ALARM_REASON_KEYS: ALARM_REASON_KEYS,
      SLOT_DEFS: SLOT_DEFS,
      clampInt: clampInt,
      partsToSeconds: partsToSeconds,
      secondsToParts: secondsToParts,
      normalizeTimeParts: normalizeTimeParts,
      stepTimeParts: stepTimeParts,
      formatHms: formatHms,
      formatCountdown: formatCountdown,
      remainingSeconds: remainingSeconds,
      isAlertWindow: isAlertWindow,
      formatDetailLine: formatDetailLine,
      formatBannerText: formatBannerText,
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

  function resolveTexts() {
    var lang = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
    if (window.I18N && window.I18N[lang]) return window.I18N[lang];
    return (window.I18N && window.I18N.en) || {};
  }

  function readStoredRaw() {
    try {
      if (!window.localStorage) return null;
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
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
    var displayGrid = byId("chronometerDisplayGrid");
    var bannersEl = byId("chronometerBanners");
    var playerInput = byId("chronometerPlayerName");
    if (!sectionEl || !displayGrid || !bannersEl || !playerInput) return;

    var T = resolveTexts();
    var timerReasons = T.chronometerTimerReasons || {};
    var alarmReasons = T.chronometerAlarmReasons || {};
    var refs = {};
    var bannerRefs = {};
    var intervalId = null;
    var cachedTopbarHeight = 54;

    function reasonTextFor(kind, reasonKey) {
      var dict = kind === "alarm" ? alarmReasons : timerReasons;
      if (dict && dict[reasonKey]) return dict[reasonKey];
      return reasonKey;
    }

    function applyPageLeadAndLabels() {
      var lead = byId("pageLead");
      if (lead && T.pageChronometerLead) lead.textContent = T.pageChronometerLead;
      var playerLabel = byId("chronometerPlayerLabel");
      setTextIfChanged(playerLabel, T.chronometerPlayerLabel || "");
      playerInput.placeholder = T.chronometerPlayerPlaceholder || "";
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

    function buildSlotCard(slot) {
      var listId = slot.kind === "alarm" ? "chronometerAlarmsList" : "chronometerTimersList";
      var listEl = byId(listId);
      if (!listEl) return;

      var card = document.createElement("article");
      card.className = "chronometer-card";
      card.id = "chronometer-card-" + slot.id;

      var header = document.createElement("div");
      header.className = "chronometer-card-header";
      var badge = document.createElement("span");
      badge.className = "chronometer-slot-badge";
      badge.textContent = String(slot.index + 1);
      badge.setAttribute("aria-hidden", "true");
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
        input.max = String(unit.max);
        input.step = "1";
        input.value = "0";
        input.setAttribute("inputmode", "numeric");

        input.addEventListener("wheel", function (evt) {
          /* Solo ajusta con el campo enfocado: al hacer scroll normal sobre la
             tarjeta sin foco la pagina se desplaza con naturalidad. */
          if (evt.deltaY === 0 || document.activeElement !== input) return;
          evt.preventDefault();
          var next = stepTimeParts(readPartsFromInputs(inputs), unit.key, evt.deltaY < 0 ? 1 : -1);
          writePartsToInputs(inputs, next);
          renderAll();
        }, { passive: false });

        input.addEventListener("keydown", function (evt) {
          if (evt.key === "ArrowUp" || evt.key === "ArrowDown") {
            evt.preventDefault();
            var next = stepTimeParts(readPartsFromInputs(inputs), unit.key, evt.key === "ArrowUp" ? 1 : -1);
            writePartsToInputs(inputs, next);
            renderAll();
            return;
          }
          if (evt.key === "Enter") {
            evt.preventDefault();
            writePartsToInputs(inputs, normalizeTimeParts(readPartsFromInputs(inputs)));
            input.blur();
            renderAll();
          }
        });

        input.addEventListener("change", function () {
          writePartsToInputs(inputs, normalizeTimeParts(readPartsFromInputs(inputs)));
          renderAll();
        });

        inputs[unit.key] = input;
        field.appendChild(label);
        field.appendChild(input);
        timeGroup.appendChild(field);
      });
      card.appendChild(timeGroup);

      var reasonField = document.createElement("div");
      reasonField.className = "chronometer-reason-field";
      var selectId = "chronometer-reason-" + slot.id;
      var reasonLabel = document.createElement("label");
      reasonLabel.className = "chronometer-reason-label";
      reasonLabel.htmlFor = selectId;
      reasonLabel.textContent = T.chronometerReasonLabel || "Motivo";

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
        saveState();
        renderAll();
      });

      reasonField.appendChild(reasonLabel);
      reasonField.appendChild(select);
      card.appendChild(reasonField);

      var actions = document.createElement("div");
      actions.className = "chronometer-card-actions";
      var startBtn = document.createElement("button");
      startBtn.type = "button";
      startBtn.className = "chronometer-start-btn";
      startBtn.id = "chronometer-start-" + slot.id;
      startBtn.textContent = T.chronometerStart || "Iniciar";
      startBtn.addEventListener("click", function () {
        onStart(slot);
      });
      actions.appendChild(startBtn);
      card.appendChild(actions);

      listEl.appendChild(card);

      var displayItem = document.createElement("div");
      displayItem.className = "chronometer-display-item";
      displayItem.id = "chronometer-display-" + slot.id;
      var displayTime = document.createElement("p");
      displayTime.className = "chronometer-display-time";
      displayTime.setAttribute("role", "timer");
      var displayDetail = document.createElement("p");
      displayDetail.className = "chronometer-display-detail";
      displayItem.appendChild(displayTime);
      displayItem.appendChild(displayDetail);
      displayGrid.appendChild(displayItem);

      var bannerItem = document.createElement("div");
      bannerItem.className = "chronometer-banner-item";
      bannerItem.id = "chronometer-banner-" + slot.id;
      bannerItem.hidden = true;
      var bannerText = document.createElement("span");
      bannerText.className = "chronometer-banner-text";
      bannerItem.appendChild(bannerText);
      bannersEl.appendChild(bannerItem);

      refs[slot.id] = {
        card: card,
        inputs: inputs,
        select: select,
        startBtn: startBtn,
        displayItem: displayItem,
        displayTime: displayTime,
        displayDetail: displayDetail
      };
      bannerRefs[slot.id] = {
        item: bannerItem,
        text: bannerText,
        lastTop: ""
      };
    }

    function measureTopbar() {
      var topbar = document.querySelector(".topbar");
      if (topbar && typeof topbar.getBoundingClientRect === "function") {
        var rect = topbar.getBoundingClientRect();
        if (rect && isFinite(rect.height) && rect.height > 0) cachedTopbarHeight = Math.round(rect.height);
      }
    }

    function saveState() {
      var slotData = {};
      SLOT_DEFS.forEach(function (def) {
        var slot = slotById(def.id);
        slotData[def.id] = {
          endAtMs: slot.endAtMs,
          configuredSeconds: slot.configuredSeconds,
          reasonKey: slot.reasonKey,
          playerName: slot.startedPlayerName
        };
      });
      writeStoredRaw({
        playerName: playerInput.value,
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
        startedPlayerName: ""
      };
    });

    function slotById(id) {
      for (var i = 0; i < slots.length; i++) {
        if (slots[i].id === id) return slots[i];
      }
      return slots[0];
    }

    function restoreState() {
      var now = Date.now();
      var clean = sanitizeStoredState(readStoredRaw(), now);
      if (clean.playerName) playerInput.value = clean.playerName;
      Object.keys(clean.slots).forEach(function (id) {
        var saved = clean.slots[id];
        var slot = slotById(id);
        slot.endAtMs = saved.endAtMs;
        slot.configuredSeconds = saved.configuredSeconds;
        slot.reasonKey = saved.reasonKey;
        slot.startedPlayerName = saved.playerName;
        if (refs[id]) {
          refs[id].select.value = saved.reasonKey;
          /* Precarga los inputs con la duracion original de la cuenta restaurada. */
          if (saved.endAtMs > now && saved.configuredSeconds > 0) {
            writePartsToInputs(refs[id].inputs, secondsToParts(saved.configuredSeconds));
          }
        }
      });
    }

    function onStart(slot) {
      var ref = refs[slot.id];
      if (!ref) return;

      var normalized = normalizeTimeParts(readPartsFromInputs(ref.inputs));
      writePartsToInputs(ref.inputs, normalized);
      var totalSec = partsToSeconds(normalized);

      if (totalSec === 0) {
        /* Iniciar con 00:00:00 detiene una cuenta activa y la deja en cero. */
        slot.endAtMs = 0;
        slot.configuredSeconds = 0;
        slot.startedPlayerName = "";
      } else {
        slot.reasonKey = isAllowedReasonKey(slot.kind, ref.select.value) ? ref.select.value : slot.reasonKey;
        slot.configuredSeconds = totalSec;
        slot.endAtMs = Date.now() + totalSec * 1000;
        slot.startedPlayerName = slot.kind === "timer" ? playerInput.value : "";
      }

      saveState();
      renderAll();
      ensureInterval();
    }

    function hasAnyRunningSlot(now) {
      for (var i = 0; i < slots.length; i++) {
        if (slots[i].endAtMs > 0 && remainingSeconds(slots[i].endAtMs, now) > 0) return true;
      }
      return false;
    }

    function renderAll() {
      var now = Date.now();
      var activeIndex = 0;

      slots.forEach(function (slot) {
        var ref = refs[slot.id];
        if (!ref) return;

        var hasStarted = slot.endAtMs > 0;
        var rem = hasStarted ? remainingSeconds(slot.endAtMs, now) : 0;
        var isActive = hasStarted && rem > 0;
        var alert = isActive && isAlertWindow(rem);

        var displaySec = rem;
        var detailReason = slot.reasonKey;
        var detailPlayer = slot.startedPlayerName;

        if (!hasStarted) {
          /* Antes del primer Iniciar, el display previsualiza lo configurado. */
          displaySec = partsToSeconds(normalizeTimeParts(readPartsFromInputs(ref.inputs)));
          detailReason = isAllowedReasonKey(slot.kind, ref.select.value) ? ref.select.value : slot.reasonKey;
          detailPlayer = slot.kind === "timer" ? playerInput.value : "";
        } else if (!isActive) {
          displaySec = 0;
        }

        var countdownText = formatCountdown(displaySec);
        var detailText = formatDetailLine(slot.kind, detailPlayer, reasonTextFor(slot.kind, detailReason));

        setTextIfChanged(ref.displayTime, countdownText);
        setTextIfChanged(ref.displayDetail, detailText);
        setClassIfChanged(ref.displayItem, "is-alert", alert);
        setClassIfChanged(ref.card, "is-running", isActive);
        setClassIfChanged(ref.card, "is-alert", alert);

        var banner = bannerRefs[slot.id];
        if (!banner) return;

        if (isActive) {
          banner.item.hidden = false;
          var topValue = String(Math.round(cachedTopbarHeight + activeIndex * BANNER_HEIGHT_PX)) + "px";
          if (banner.lastTop !== topValue) {
            banner.item.style.top = topValue;
            banner.lastTop = topValue;
          }
          setClassIfChanged(banner.item, "is-alert", alert);
          setTextIfChanged(banner.text, formatBannerText(countdownText, detailText));
          activeIndex++;
        } else if (!banner.item.hidden) {
          banner.item.hidden = true;
        }
      });
    }

    function tick() {
      renderAll();
      if (!hasAnyRunningSlot(Date.now())) {
        if (intervalId !== null) {
          window.clearInterval(intervalId);
          intervalId = null;
        }
        saveState();
      }
    }

    function ensureInterval() {
      if (intervalId !== null) return;
      if (!hasAnyRunningSlot(Date.now())) return;
      intervalId = window.setInterval(tick, 1000);
    }

    applyPageLeadAndLabels();
    SLOT_DEFS.forEach(function (def, i) {
      buildSlotCard(slots[i]);
    });

    playerInput.addEventListener("input", function () {
      saveState();
      renderAll();
    });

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
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) renderAll();
    });

    measureTopbar();
    restoreState();
    renderAll();
    ensureInterval();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChronometer);
  } else {
    initChronometer();
  }
})();
