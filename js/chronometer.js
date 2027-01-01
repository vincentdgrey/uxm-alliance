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

  /* Nucleo 8 bits NES a 2 voces (square duty 50% y triangle) a 60 frames por segundo.
     Arrays decodificados desde las tablas de longitud/frecuencia del motor de audio NES. */
  var NES_FRAME_RATE = 60;
  /* Un pew original: duty 50%, barrido ascendente en pasos de hardware (periodo 570 -> 284 -> 141)
     y corte del contador de software a 5 frames. */
  var FIREBALL_PEW_STEPS = [
    { atSec: 0, hz: 195.9 },
    { atSec: 0.03333, hz: 392.5 },
    { atSec: 0.06667, hz: 787.8 }
  ];
  var FIREBALL_PEW_DURATION_SEC = 0.08333;
  /* Separacion elegida para encadenar los 2 pew seguidos (parametro de sintesis ajustable). */
  var FIREBALL_DOUBLE_GAP_SEC = 0.18;
  /* Hitos de segundos restantes antes de la Hora de Activacion: 30 s y ultimo minuto cada 10 s. */
  var ALARM_FIREBALL_STEPS_SEC = [300, 270, 240, 210, 180, 150, 120, 90, 60, 50, 40, 30, 20, 10];

  /* Castle Complete (pista 7 de referencia): 364 frames = 6.0667 s en ambos canales. */
  var SMB_CASTLE_MELODY = [
    { f: 522.7, frames: 8 }, { f: 391.1, frames: 8 }, { f: 329, frames: 8 },
    { f: 522.7, frames: 8 }, { f: 391.1, frames: 8 }, { f: 329, frames: 8 },
    { f: 522.7, frames: 24 }, { f: 0, frames: 24 },
    { f: 553.8, frames: 8 }, { f: 414.3, frames: 8 }, { f: 348.5, frames: 8 },
    { f: 553.8, frames: 8 }, { f: 414.3, frames: 8 }, { f: 348.5, frames: 8 },
    { f: 553.8, frames: 24 }, { f: 0, frames: 24 },
    { f: 621.4, frames: 8 }, { f: 466.1, frames: 8 }, { f: 391.1, frames: 8 },
    { f: 621.4, frames: 8 }, { f: 466.1, frames: 8 }, { f: 391.1, frames: 8 },
    { f: 621.4, frames: 24 },
    { f: 694.8, frames: 12 }, { f: 694.8, frames: 12 }, { f: 694.8, frames: 12 },
    { f: 782.2, frames: 64 }
  ];
  var SMB_CASTLE_BASS = [
    { f: 130.7, frames: 48 }, { f: 130.7, frames: 8 }, { f: 130.7, frames: 4 },
    { f: 130.7, frames: 4 }, { f: 130.7, frames: 8 }, { f: 130.7, frames: 8 },
    { f: 130.7, frames: 8 }, { f: 130.7, frames: 8 },
    { f: 138.4, frames: 48 }, { f: 138.4, frames: 8 }, { f: 138.4, frames: 4 },
    { f: 138.4, frames: 4 }, { f: 138.4, frames: 8 }, { f: 138.4, frames: 8 },
    { f: 138.4, frames: 8 }, { f: 138.4, frames: 8 },
    { f: 233, frames: 8 }, { f: 195.6, frames: 8 }, { f: 155.4, frames: 8 },
    { f: 233, frames: 8 }, { f: 195.6, frames: 8 }, { f: 155.4, frames: 8 }, { f: 233, frames: 8 },
    { f: 233, frames: 4 }, { f: 233, frames: 4 }, { f: 233, frames: 8 },
    { f: 261.4, frames: 12 }, { f: 261.4, frames: 12 }, { f: 261.4, frames: 12 },
    { f: 292.8, frames: 64 }
  ];

  /* Game Over Theme (pista 9 de referencia): 216 frames = 3.6 s en ambos canales. */
  var SMB_GAME_OVER_MELODY = [
    { f: 522.7, frames: 9 }, { f: 0, frames: 18 }, { f: 391.1, frames: 9 },
    { f: 0, frames: 18 }, { f: 329, frames: 18 },
    { f: 438.7, frames: 12 }, { f: 492.8, frames: 12 }, { f: 438.7, frames: 12 },
    { f: 414.3, frames: 18 }, { f: 466.1, frames: 18 }, { f: 414.3, frames: 18 },
    { f: 391.1, frames: 54 }
  ];
  var SMB_GAME_OVER_BASS = [
    { f: 195.6, frames: 9 }, { f: 0, frames: 18 }, { f: 164.5, frames: 9 },
    { f: 0, frames: 18 }, { f: 130.7, frames: 18 }, { f: 174.2, frames: 36 },
    { f: 138.4, frames: 54 }, { f: 130.7, frames: 54 }
  ];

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

  function positiveMs(value) {
    var n = Number(value);
    return isFinite(n) && n > 0 ? n : 0;
  }

  function sanitizeFireballStepIndex(value) {
    var n = Number(value);
    if (!isFinite(n)) return -1;
    return clampInt(Math.floor(n), -1, ALARM_FIREBALL_STEPS_SEC.length - 1);
  }

  /* Valida y limpia el estado recuperado de localStorage. */
  function sanitizeStoredState(raw, nowMs) {
    var clean = { playerId: "", soundEnabled: true, slots: {} };
    if (!raw || typeof raw !== "object") return clean;

    if (typeof raw.playerId === "string") {
      clean.playerId = trimString(raw.playerId).slice(0, PLAYER_ID_MAX_LENGTH);
    }
    clean.soundEnabled = raw.soundEnabled !== false;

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
        startedPlayerName: typeof entry.startedPlayerName === "string" ? entry.startedPlayerName.slice(0, PLAYER_NAME_MAX_LENGTH) : "",
        notifiedEndAtMs: positiveMs(entry.notifiedEndAtMs),
        fireballStepIndex: sanitizeFireballStepIndex(entry.fireballStepIndex),
        activationSoundEndAtMs: positiveMs(entry.activationSoundEndAtMs),
        finishSoundEndAtMs: positiveMs(entry.finishSoundEndAtMs)
      };
    });

    return clean;
  }

  /* ---------- Funciones puras de avisos 8 bits y toast de 5 minutos ---------- */

  function voiceTotalFrames(notes) {
    if (!Array.isArray(notes)) return 0;
    var total = 0;
    notes.forEach(function (n) {
      if (!n || typeof n !== "object") return;
      var f = Number(n.f);
      var frames = Number(n.frames);
      if (!isFinite(f) || f < 0 || !isFinite(frames) || frames <= 0) return;
      total += Math.floor(frames);
    });
    return total;
  }

  function buildVoiceTimeline(notes, fps) {
    var rate = Number(fps);
    if (!isFinite(rate) || rate <= 0) rate = NES_FRAME_RATE;
    var timeline = [];
    var elapsedFrames = 0;
    if (!Array.isArray(notes)) return timeline;
    notes.forEach(function (n) {
      if (!n || typeof n !== "object") return;
      var f = Number(n.f);
      var frames = Number(n.frames);
      if (!isFinite(f) || f < 0 || !isFinite(frames) || frames <= 0) return;
      var wholeFrames = Math.floor(frames);
      timeline.push({
        f: f,
        startSec: elapsedFrames / rate,
        durSec: wholeFrames / rate
      });
      elapsedFrames += wholeFrames;
    });
    return timeline;
  }

  /* Devuelve el indice del tramo de Fireball actual si aun no ha sonado en esta cuenta; -1 si no toca.
     Anclado al tramo cruzado: no acumula rafagas tras throttling ni repite al recargar. */
  function selectNextFireballStep(remSec, lastPlayedIndex) {
    var rem = Number(remSec);
    if (!isFinite(rem) || !isAlertWindow(rem)) return -1;
    var last = isFinite(Number(lastPlayedIndex)) ? Math.floor(Number(lastPlayedIndex)) : -1;
    if (last < -1) last = -1;
    var chosen = -1;
    for (var i = 0; i < ALARM_FIREBALL_STEPS_SEC.length; i++) {
      if (ALARM_FIREBALL_STEPS_SEC[i] >= rem) chosen = i;
    }
    return chosen > last ? chosen : -1;
  }

  /* Como mucho 1 aviso sonoro por ranura y llamada (solo alarmas A1/A2). */
  function collectDueAlarmCues(slots, nowMs) {
    var due = [];
    if (!Array.isArray(slots) || !isFinite(Number(nowMs))) return due;
    slots.forEach(function (slot) {
      if (!slot || slot.kind !== "alarm") return;
      var endAtMs = Number(slot.endAtMs);
      if (!isFinite(endAtMs) || endAtMs <= 0) return;
      var phase = slotPhase(endAtMs, nowMs);
      if (phase === "running") {
        var stepIndex = selectNextFireballStep(remainingSeconds(endAtMs, nowMs), slot.fireballStepIndex);
        if (stepIndex >= 0) due.push({ slotId: slot.id, type: "fireball", stepIndex: stepIndex, endAtMs: endAtMs });
        return;
      }
      if (phase !== "done") return;
      var activationDone = Number(slot.activationSoundEndAtMs) === endAtMs;
      var finishDone = Number(slot.finishSoundEndAtMs) === endAtMs;
      if (extraAlarmRemainingSeconds(endAtMs, nowMs) === 0) {
        if (!finishDone || !activationDone) {
          due.push({ slotId: slot.id, type: "finish", endAtMs: endAtMs });
        }
      } else if (!activationDone) {
        due.push({ slotId: slot.id, type: "activation", endAtMs: endAtMs });
      }
    });
    return due;
  }

  /* Toast nativo unico al entrar en los 5 min previos a la activacion (solo alarmas). */
  function selectDueAlarmToasts(slots, nowMs) {
    var due = [];
    if (!Array.isArray(slots) || !isFinite(Number(nowMs))) return due;
    slots.forEach(function (slot) {
      if (!slot || slot.kind !== "alarm") return;
      var endAtMs = Number(slot.endAtMs);
      if (!isFinite(endAtMs) || endAtMs <= 0) return;
      if (slotPhase(endAtMs, nowMs) !== "running") return;
      var rem = remainingSeconds(endAtMs, nowMs);
      if (!isAlertWindow(rem)) return;
      if (Number(slot.notifiedEndAtMs) === endAtMs) return;
      due.push({ slotId: slot.id, endAtMs: endAtMs, remainingSeconds: rem, reasonKey: slot.reasonKey });
    });
    return due;
  }

  function buildAlarmAlertContent(reasonText, remainingSec, titleText) {
    var reason = reasonText == null ? "" : String(reasonText);
    var title = trimString(titleText) || "Alarma";
    return {
      title: title,
      body: reason + " · " + formatHms(remainingSec)
    };
  }

  function serviceWorkerScriptPath(pathname) {
    var path = String(pathname || "");
    return /(^|\/)pages\//.test(path) ? "../sw.js" : "sw.js";
  }

  /* Comprueba contra el estado ya guardado en localStorage que el aviso del parche sigue pendiente.
     Evita que dos pestañas que leen a la vez emitan el mismo sonido o toast dos veces. */
  function isCuePatchFresh(slotState, patch) {
    if (!slotState || !patch || typeof patch !== "object") return false;
    var keys = Object.keys(patch);
    if (!keys.length) return false;
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (key === "activationSoundEndAtMs" && patch.finishSoundEndAtMs != null) continue;
      var next = Number(patch[key]);
      var current = Number(slotState[key]);
      if (key === "fireballStepIndex") {
        if (!(next > current)) return false;
      } else if (key === "notifiedEndAtMs" || key === "activationSoundEndAtMs" || key === "finishSoundEndAtMs") {
        if (next > 0 && current === next) return false;
      } else {
        return false;
      }
    }
    return true;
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
      sanitizeStoredState: sanitizeStoredState,
      NES_FRAME_RATE: NES_FRAME_RATE,
      FIREBALL_PEW_STEPS: FIREBALL_PEW_STEPS,
      FIREBALL_PEW_DURATION_SEC: FIREBALL_PEW_DURATION_SEC,
      FIREBALL_DOUBLE_GAP_SEC: FIREBALL_DOUBLE_GAP_SEC,
      ALARM_FIREBALL_STEPS_SEC: ALARM_FIREBALL_STEPS_SEC,
      SMB_CASTLE_MELODY: SMB_CASTLE_MELODY,
      SMB_CASTLE_BASS: SMB_CASTLE_BASS,
      SMB_GAME_OVER_MELODY: SMB_GAME_OVER_MELODY,
      SMB_GAME_OVER_BASS: SMB_GAME_OVER_BASS,
      voiceTotalFrames: voiceTotalFrames,
      buildVoiceTimeline: buildVoiceTimeline,
      selectNextFireballStep: selectNextFireballStep,
      collectDueAlarmCues: collectDueAlarmCues,
      selectDueAlarmToasts: selectDueAlarmToasts,
      buildAlarmAlertContent: buildAlarmAlertContent,
      serviceWorkerScriptPath: serviceWorkerScriptPath,
      isCuePatchFresh: isCuePatchFresh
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
    var soundEnabled = true;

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
        startedPlayerName: slot.startedPlayerName,
        notifiedEndAtMs: slot.notifiedEndAtMs,
        fireballStepIndex: slot.fireballStepIndex,
        activationSoundEndAtMs: slot.activationSoundEndAtMs,
        finishSoundEndAtMs: slot.finishSoundEndAtMs
      };
    }

    /* Guardado fusionado: solo sobrescribe la ranura modificada (o playerId/soundEnabled) y conserva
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
        soundEnabled: storedClean && changedSlotId !== "soundEnabled" ? storedClean.soundEnabled : soundEnabled,
        slots: slotData
      });
    }

    /* Marca persistente fusionada de un aviso emitido: solo actua si la ranura sigue teniendo
       el mismo endAtMs (no fue cancelada ni reiniciada en otra pestaña). Devuelve true si procede emitir. */
    function markSlotCueState(slotId, expectedEndAtMs, patch) {
      var slot = null;
      for (var i = 0; i < slots.length; i++) {
        if (slots[i].id === slotId) { slot = slots[i]; break; }
      }
      if (!slot || slot.endAtMs !== expectedEndAtMs) return false;

      var raw = readStoredRaw();
      if (raw === undefined) {
        if (!isCuePatchFresh(slot, patch)) return false;
        Object.keys(patch).forEach(function (key) { slot[key] = patch[key]; });
        return true;
      }
      var clean = sanitizeStoredState(raw, Date.now());
      var storedSlot = clean.slots[slotId];
      if (!storedSlot || storedSlot.endAtMs !== expectedEndAtMs) {
        slot.endAtMs = storedSlot ? storedSlot.endAtMs : 0;
        return false;
      }
      if (!isCuePatchFresh(storedSlot, patch)) return false;
      var mergedSlot = {};
      Object.keys(storedSlot).forEach(function (key) { mergedSlot[key] = storedSlot[key]; });
      Object.keys(patch).forEach(function (key) {
        mergedSlot[key] = patch[key];
        slot[key] = patch[key];
      });
      var slotData = {};
      Object.keys(clean.slots).forEach(function (id) {
        slotData[id] = id === slotId ? mergedSlot : clean.slots[id];
      });
      writeStoredRaw({
        playerId: clean.playerId,
        soundEnabled: clean.soundEnabled,
        slots: slotData
      });
      soundEnabled = clean.soundEnabled;
      return true;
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
        startedPlayerName: "",
        notifiedEndAtMs: 0,
        fireballStepIndex: -1,
        activationSoundEndAtMs: 0,
        finishSoundEndAtMs: 0
      };
    });

    function resetSlot(slot) {
      slot.endAtMs = 0;
      slot.configuredSeconds = 0;
      slot.startedPlayerId = "";
      slot.startedPlayerName = "";
      slot.notifiedEndAtMs = 0;
      slot.fireballStepIndex = -1;
      slot.activationSoundEndAtMs = 0;
      slot.finishSoundEndAtMs = 0;
    }

    function applyCleanState(clean) {
      selectedPlayerId = clean.playerId;
      soundEnabled = clean.soundEnabled !== false;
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
        slot.notifiedEndAtMs = saved.notifiedEndAtMs;
        slot.fireballStepIndex = saved.fireballStepIndex;
        slot.activationSoundEndAtMs = saved.activationSoundEndAtMs;
        slot.finishSoundEndAtMs = saved.finishSoundEndAtMs;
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
      updateAlertsBar();
      evaluateAndEmitAlarmCues();
      syncInterval();
    }

    /* Boton principal: en reposo Iniciar; con aviso activo o final Cancelar. */
    function onPrimaryAction(slot) {
      unlockAlarmAudio();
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
      slot.notifiedEndAtMs = 0;
      slot.fireballStepIndex = -1;
      slot.activationSoundEndAtMs = 0;
      slot.finishSoundEndAtMs = 0;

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

    /* ---------- Sintesis 8 bits Web Audio (sin archivos de sonido ni red) ---------- */
    var audioContext = null;
    var masterGainNode = null;
    var SFX_MELODY_VOLUME = 0.13;
    var SFX_BASS_VOLUME = 0.17;
    var SFX_FIREBALL_VOLUME = 0.15;
    var swRegistrationPromise = null;
    var alertsBarRefs = null;

    function ensureAudioContext() {
      if (audioContext) return audioContext;
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (typeof AudioCtor !== "function") return null;
      try {
        audioContext = new AudioCtor();
        masterGainNode = audioContext.createGain();
        masterGainNode.gain.value = 1;
        if (typeof audioContext.createDynamicsCompressor === "function") {
          var compressor = audioContext.createDynamicsCompressor();
          masterGainNode.connect(compressor);
          compressor.connect(audioContext.destination);
        } else {
          masterGainNode.connect(audioContext.destination);
        }
      } catch (error) {
        audioContext = null;
        masterGainNode = null;
      }
      return audioContext;
    }

    function isAudioReady() {
      return Boolean(audioContext && audioContext.state === "running" && masterGainNode);
    }

    function scheduleVoiceNotes(notes, waveType, peakGain, baseTime) {
      var ctx = audioContext;
      var timeline = buildVoiceTimeline(notes, NES_FRAME_RATE);
      for (var i = 0; i < timeline.length; i++) {
        var item = timeline[i];
        if (item.f <= 0) continue;
        var startAt = baseTime + item.startSec;
        var endAt = startAt + item.durSec;
        var attackEnd = startAt + Math.min(0.003, item.durSec * 0.2);
        var releaseStart = Math.max(attackEnd + 0.001, endAt - Math.min(0.008, item.durSec * 0.25));
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = waveType;
        osc.frequency.setValueAtTime(item.f, startAt);
        gain.gain.setValueAtTime(0, startAt);
        gain.gain.linearRampToValueAtTime(peakGain, attackEnd);
        gain.gain.setValueAtTime(peakGain, releaseStart);
        gain.gain.linearRampToValueAtTime(0, endAt);
        osc.connect(gain);
        gain.connect(masterGainNode);
        osc.start(startAt);
        osc.stop(endAt + 0.005);
      }
    }

    function playTwoVoiceSong(melody, bass) {
      if (!isAudioReady()) return false;
      var baseTime = audioContext.currentTime + 0.05;
      scheduleVoiceNotes(melody, "square", SFX_MELODY_VOLUME, baseTime);
      scheduleVoiceNotes(bass, "triangle", SFX_BASS_VOLUME, baseTime);
      return true;
    }

    function playCastleComplete() {
      return playTwoVoiceSong(SMB_CASTLE_MELODY, SMB_CASTLE_BASS);
    }

    function playGameOver() {
      return playTwoVoiceSong(SMB_GAME_OVER_MELODY, SMB_GAME_OVER_BASS);
    }

    /* Doble pew con los 3 escalones exactos del barrido de hardware NES. */
    function playFireballDouble() {
      if (!isAudioReady()) return false;
      var ctx = audioContext;
      var baseTime = ctx.currentTime + 0.03;
      for (var shot = 0; shot < 2; shot++) {
        var shotStart = baseTime + shot * FIREBALL_DOUBLE_GAP_SEC;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "square";
        for (var s = 0; s < FIREBALL_PEW_STEPS.length; s++) {
          osc.frequency.setValueAtTime(FIREBALL_PEW_STEPS[s].hz, shotStart + FIREBALL_PEW_STEPS[s].atSec);
        }
        var endAt = shotStart + FIREBALL_PEW_DURATION_SEC;
        gain.gain.setValueAtTime(0, shotStart);
        gain.gain.linearRampToValueAtTime(SFX_FIREBALL_VOLUME, shotStart + 0.003);
        gain.gain.setValueAtTime(SFX_FIREBALL_VOLUME, endAt - 0.012);
        gain.gain.linearRampToValueAtTime(0, endAt);
        osc.connect(gain);
        gain.connect(masterGainNode);
        osc.start(shotStart);
        osc.stop(endAt + 0.005);
      }
      return true;
    }

    function unlockAlarmAudio() {
      var ctx = ensureAudioContext();
      if (!ctx) return;
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        ctx.resume().then(function () {
          if (isAudioReady()) evaluateAndEmitAlarmCues();
        }).catch(function () {});
      }
    }

    /* ---------- Service worker y toast nativo de 5 minutos ---------- */

    function ensureServiceWorker() {
      if (!navigator.serviceWorker || typeof navigator.serviceWorker.register !== "function") {
        return Promise.resolve(null);
      }
      if (!swRegistrationPromise) {
        var scriptPath = serviceWorkerScriptPath(window.location.pathname || "");
        swRegistrationPromise = navigator.serviceWorker.register(scriptPath).then(function () {
          return navigator.serviceWorker.ready;
        }).catch(function () {
          swRegistrationPromise = null;
          return null;
        });
      }
      return swRegistrationPromise;
    }

    function notificationPermissionGranted() {
      return Boolean(("Notification" in window) && window.Notification.permission === "granted");
    }

    function chronometerPageTargetUrl() {
      var path = window.location.pathname || "";
      var prefix = /(^|\/)pages\//.test(path) ? "../" : "";
      var langMatch = /[?&]lang=([a-zA-Z]{2})/.exec(window.location.search || "");
      var suffix = langMatch ? "?lang=" + langMatch[1].toLowerCase() : "";
      var relative = prefix + "pages/chronometer.html" + suffix;
      try {
        return new URL(relative, window.location.href).href;
      } catch (error) {
        return relative;
      }
    }

    function showAlarmToast(item) {
      if (!notificationPermissionGranted()) return;
      var content = buildAlarmAlertContent(
        reasonTextFor("alarm", item.reasonKey),
        item.remainingSeconds,
        T.chronometerAlarmAlertTitle || "Alarma"
      );
      var title = "UXM · " + content.title;
      var options = {
        body: content.body,
        tag: "uxm-chronometer-" + item.slotId,
        data: { url: chronometerPageTargetUrl() }
      };

      function fallbackNotification() {
        try {
          var notification = new window.Notification(title, options);
          notification.onclick = function () {
            try { window.focus(); } catch (error) {}
            notification.close();
          };
        } catch (error) {
          /* En navegadores sin constructor directo solo actua showNotification via SW. */
        }
      }

      if (navigator.serviceWorker && typeof navigator.serviceWorker.register === "function") {
        ensureServiceWorker().then(function (registration) {
          if (registration && typeof registration.showNotification === "function") {
            return registration.showNotification(title, options).catch(fallbackNotification);
          }
          fallbackNotification();
          return undefined;
        }).catch(fallbackNotification);
      } else {
        fallbackNotification();
      }
    }

    /* Marca antes de emitir; si no hay permiso o audio listo no roba el aviso de otra pestaña. */
    function evaluateAndEmitAlarmCues() {
      var now = Date.now();
      collectDueAlarmCues(slots, now).forEach(function (cue) {
        var patch = {};
        if (cue.type === "fireball") {
          patch.fireballStepIndex = cue.stepIndex;
        } else if (cue.type === "activation") {
          patch.activationSoundEndAtMs = cue.endAtMs;
        } else if (cue.type === "finish") {
          patch.finishSoundEndAtMs = cue.endAtMs;
          patch.activationSoundEndAtMs = cue.endAtMs;
        } else {
          return;
        }
        /* Si el sonido esta activado pero la pestaña aun no desbloqueo AudioContext por falta de
           gesto, no marcamos: otra pestaña con sonido listo puede emitirlo y se emite al desbloquear. */
        if (soundEnabled && !isAudioReady()) return;
        if (!markSlotCueState(cue.slotId, cue.endAtMs, patch)) return;
        if (!soundEnabled) return;
        if (cue.type === "fireball") playFireballDouble();
        else if (cue.type === "activation") playCastleComplete();
        else if (cue.type === "finish") playGameOver();
      });

      if (notificationPermissionGranted()) {
        selectDueAlarmToasts(slots, now).forEach(function (item) {
          if (!markSlotCueState(item.slotId, item.endAtMs, { notifiedEndAtMs: item.endAtMs })) return;
          showAlarmToast(item);
        });
      }
    }

    /* ---------- Permiso de notificaciones y barra (solo pagina Chronometer) ---------- */

    function updateAlertsBar() {
      if (!alertsBarRefs || !hasChronometerPage) return;
      var perm = ("Notification" in window) ? window.Notification.permission : "denied";
      var statusText = T.chronometerNotifyStatusPending || "Permite las notificaciones";
      if (perm === "granted") statusText = T.chronometerNotifyStatusActive || "Avisos activados";
      else if (perm !== "default") statusText = T.chronometerNotifyStatusBlocked || "Notificaciones bloqueadas";
      setTextIfChanged(alertsBarRefs.status, statusText);
      setHiddenIfChanged(alertsBarRefs.enableBtn, perm !== "default");

      setTextIfChanged(
        alertsBarRefs.soundBtn,
        soundEnabled ? (T.chronometerSoundOn || "Sonido: activado") : (T.chronometerSoundOff || "Sonido: silenciado")
      );
      setClassIfChanged(alertsBarRefs.soundBtn, "is-muted", !soundEnabled);
      if (alertsBarRefs.soundBtn.getAttribute("aria-pressed") !== String(soundEnabled)) {
        alertsBarRefs.soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      }
    }

    function buildAlertsBar() {
      if (!hasChronometerPage || alertsBarRefs) return;
      var bar = document.createElement("div");
      bar.className = "chronometer-alerts-bar";
      bar.id = "chronometerAlertsBar";

      var status = document.createElement("p");
      status.className = "chronometer-alerts-status";
      status.id = "chronometerAlertsStatus";
      status.setAttribute("aria-live", "polite");
      bar.appendChild(status);

      var enableBtn = document.createElement("button");
      enableBtn.type = "button";
      enableBtn.className = "chronometer-enable-notify-btn";
      enableBtn.id = "chronometerEnableNotifyBtn";
      enableBtn.textContent = T.chronometerEnableNotifyBtn || "Activar notificaciones";
      bar.appendChild(enableBtn);

      var soundBtn = document.createElement("button");
      soundBtn.type = "button";
      soundBtn.className = "chronometer-sound-toggle";
      soundBtn.id = "chronometerSoundToggle";
      soundBtn.setAttribute("aria-pressed", "true");
      bar.appendChild(soundBtn);

      sectionEl.insertBefore(bar, sectionEl.firstChild);
      alertsBarRefs = { bar: bar, status: status, enableBtn: enableBtn, soundBtn: soundBtn };

      enableBtn.addEventListener("click", function () {
        unlockAlarmAudio();
        requestNotificationsPermission();
      });

      soundBtn.addEventListener("click", function () {
        soundEnabled = !soundEnabled;
        saveState("soundEnabled");
        updateAlertsBar();
        if (soundEnabled) {
          unlockAlarmAudio();
          if (!isAudioReady()) {
            var ctx = ensureAudioContext();
            if (ctx && typeof ctx.resume === "function") {
              ctx.resume().then(function () {
                if (soundEnabled && isAudioReady()) playFireballDouble();
              }).catch(function () {});
            }
          } else {
            playFireballDouble();
          }
        }
      });
    }

    function requestNotificationsPermission() {
      if (!hasChronometerPage) return;
      if (!("Notification" in window) || typeof window.Notification.requestPermission !== "function") {
        updateAlertsBar();
        return;
      }
      if (window.Notification.permission !== "default") {
        updateAlertsBar();
        return;
      }
      var handled = function () {
        if (notificationPermissionGranted()) ensureServiceWorker();
        updateAlertsBar();
      };
      try {
        var result = window.Notification.requestPermission(handled);
        if (result && typeof result.then === "function") {
          result.then(handled).catch(function () { updateAlertsBar(); });
        }
      } catch (error) {
        updateAlertsBar();
      }
    }

    /* Se instala una sola vez y exclusivamente en pages/chronometer.html. */
    function setupChronometerAlertsUI() {
      if (!hasChronometerPage) return;
      buildAlertsBar();
      updateAlertsBar();

      var gestureHandled = false;
      function onFirstChronometerGesture() {
        if (gestureHandled) return;
        gestureHandled = true;
        sectionEl.removeEventListener("click", onFirstChronometerGesture);
        sectionEl.removeEventListener("keydown", onFirstChronometerGesture);
        unlockAlarmAudio();
        requestNotificationsPermission();
      }
      sectionEl.addEventListener("click", onFirstChronometerGesture);
      sectionEl.addEventListener("keydown", onFirstChronometerGesture);

      /* En la pagina Chronometer preparamos el Service Worker local desde el inicio. */
      ensureServiceWorker();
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
      evaluateAndEmitAlarmCues();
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
      setupChronometerAlertsUI();
    } else {
      /* Fuera de Chronometer jamas se pide permiso de notificaciones: solo se desbloquea audio al clic. */
      var audioUnlockOnce = function () {
        document.removeEventListener("click", audioUnlockOnce);
        document.removeEventListener("keydown", audioUnlockOnce);
        unlockAlarmAudio();
      };
      document.addEventListener("click", audioUnlockOnce);
      document.addEventListener("keydown", audioUnlockOnce);
      if (notificationPermissionGranted()) ensureServiceWorker();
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
    evaluateAndEmitAlarmCues();
    syncInterval();
    if (hasChronometerPage) loadPlayerDictionary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChronometer);
  } else {
    initChronometer();
  }
})();
