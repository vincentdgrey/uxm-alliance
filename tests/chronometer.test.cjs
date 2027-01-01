const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));

function loadPureCore() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read("js/chronometer.js"), context);
  assert.ok(context.window.UxmChronometer, "chronometer.js debe exponer window.UxmChronometer sin tocar document");
  return context.window.UxmChronometer;
}

/* Normaliza objetos creados en el contexto vm para compararlos con deepStrictEqual. */
function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function parts(hours, minutes, seconds) {
  return { hours, minutes, seconds };
}

const LANGUAGES = ["es", "en", "pt", "it", "de", "fr", "ja", "ru", "zh", "tr", "pl", "uk"];

function loadChronometerI18n() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read("js/i18n.js"), context);
  const coreI18n = plain(context.window.I18N);
  const coreNames = {};
  LANGUAGES.forEach((lang) => {
    coreNames[lang] = context.window.I18N[lang].name;
  });
  vm.runInContext(read("js/i18n/chronometer/i18n.js"), context);
  return { I18N: context.window.I18N, coreI18n, coreNames };
}

function collectStrings(value, output = []) {
  if (typeof value === "string") output.push(value);
  else if (value && typeof value === "object") Object.keys(value).forEach((key) => collectStrings(value[key], output));
  return output;
}

/* ---------- Funciones puras: limites, acarreo y rueda ---------- */

test("constantes y catalogos de Chronometer coinciden con el contrato", () => {
  const C = loadPureCore();
  assert.equal(C.MAX_HOURS, 100);
  assert.equal(C.ALARM_MAX_HOURS, 23, "la Hora de Activacion de alarma tiene hora maxima 23");
  assert.equal(C.MAX_MINUTE_SECOND, 59);
  assert.equal(C.ALERT_THRESHOLD_SECONDS, 300, "la alerta is-alert es a los 5 minutos");
  assert.equal(C.EXTRA_ALARM_SECONDS, 300, "la cuenta posterior a alarma dura 5 minutos");
  assert.equal(C.BANNER_HEIGHT_PX, 32);
  assert.equal(C.TIMER_PREFIX, "T-");
  assert.equal(C.ALARM_PREFIX, "⚐ ");
  assert.equal(C.EXTRA_PREFIX, "+ ");
  assert.equal(C.STORAGE_KEY, "uxmChronometerStateV2");
  assert.equal(C.PLAYERS_DICTIONARY_URL, "../db/alliance/dictionary/dictionary-players.json");
  assert.deepEqual(plain(C.TIMER_REASON_KEYS), ["opsSecPersonal", "opsSecAllianceHelp", "caravanRegular", "caravanCommercial"]);
  assert.deepEqual(plain(C.ALARM_REASON_KEYS), ["bonus50Construction", "bonus50Research", "bonus25Soldiers", "bonus100Production", "bonus60Multiple"]);
  assert.equal(C.SLOT_DEFS.filter((s) => s.kind === "alarm").length, 2);
  assert.equal(C.SLOT_DEFS.filter((s) => s.kind === "timer").length, 3);
});

test("segundo sobre 59 pasa a 0 y suma 1 al minuto (con doble acarreo)", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(2, 14, 59), "seconds", 1)), parts(2, 15, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 59, 59), "seconds", 1)), parts(1, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(3, 0, 59), "seconds", 1)), parts(3, 1, 0));
});

test("minuto sobre 59 pasa a 0 y suma 1 a la hora", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(2, 59, 20), "minutes", 1)), parts(3, 0, 20));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 59, 0), "minutes", 1)), parts(1, 0, 0));
});

test("limites minimo 0 y maximo hora 100 sin desbordes", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 0, 0), "seconds", -1)), parts(0, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 0, 0), "minutes", -1)), parts(0, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 0, 0), "hours", -1)), parts(0, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(100, 0, 0), "hours", 1)), parts(100, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(100, 59, 59), "seconds", 1)), parts(100, 59, 59));
  assert.deepEqual(plain(C.stepTimeParts(parts(100, 59, 0), "minutes", 1)), parts(100, 59, 0));
});

test("la rueda hacia abajo toma prestado de la unidad superior y delta 0 no cambia", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 1, 0), "seconds", -1)), parts(0, 0, 59));
  assert.deepEqual(plain(C.stepTimeParts(parts(1, 0, 0), "minutes", -1)), parts(0, 59, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(5, 20, 30), "hours", -1)), parts(4, 20, 30));
  assert.deepEqual(plain(C.stepTimeParts(parts(1, 2, 3), "seconds", 0)), parts(1, 2, 3));
});

test("normalizeTimeParts acarrea escritura manual y limpia valores invalidos", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: 0, minutes: 0, seconds: 75 })), parts(0, 1, 15));
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: 0, minutes: 60, seconds: 60 })), parts(1, 1, 0));
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: 120, minutes: 0, seconds: 0 })), parts(100, 59, 59));
  assert.deepEqual(plain(C.normalizeTimeParts({ hours: -3, minutes: "abc", seconds: null })), parts(0, 0, 0));
  assert.deepEqual(plain(C.normalizeTimeParts(null)), parts(0, 0, 0));
  assert.equal(C.partsToSeconds(parts(1, 1, 1)), 3661);
  assert.deepEqual(plain(C.secondsToParts(3661)), parts(1, 1, 1));
});

test("stepTimeParts con maxHour 23 ajusta Hora de Activacion y conserva tope 100 en temporizador", () => {
  const C = loadPureCore();
  assert.equal(C.stepTimeParts.length, 4);
  assert.deepEqual(plain(C.stepTimeParts(parts(14, 30, 59), "seconds", 1, 23)), parts(14, 31, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(23, 59, 59), "seconds", 1, 23)), parts(23, 59, 59));
  assert.deepEqual(plain(C.stepTimeParts(parts(23, 59, 0), "minutes", 1, 23)), parts(23, 59, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(23, 10, 0), "hours", 1, 23)), parts(23, 10, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(0, 0, 0), "seconds", -1, 23)), parts(0, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(23, 59, 59), "minutes", -1, 23)), parts(23, 58, 59));
  assert.deepEqual(plain(C.stepTimeParts(parts(23, 0, 0), "minutes", -1, 23)), parts(22, 59, 0));
  /* Sin 4.º argumento (temporizadores) todo sigue con tope 100 */
  assert.deepEqual(plain(C.stepTimeParts(parts(23, 59, 59), "seconds", 1)), parts(24, 0, 0));
  assert.deepEqual(plain(C.stepTimeParts(parts(99, 59, 59), "seconds", 1)), parts(100, 0, 0));
});

test("normalizeAlarmTimeParts acota la Hora de Activacion a [00:00:00, 23:59:59]", () => {
  const C = loadPureCore();
  assert.deepEqual(plain(C.normalizeAlarmTimeParts(parts(14, 75, 90))), parts(15, 16, 30));
  assert.deepEqual(plain(C.normalizeAlarmTimeParts(parts(23, 59, 59))), parts(23, 59, 59));
  assert.deepEqual(plain(C.normalizeAlarmTimeParts(parts(25, 0, 0))), parts(23, 59, 59));
  assert.deepEqual(plain(C.normalizeAlarmTimeParts(parts(23, 59, 60))), parts(23, 59, 59));
  assert.deepEqual(plain(C.normalizeAlarmTimeParts(parts(-2, -5, "x"))), parts(0, 0, 0));
  assert.deepEqual(plain(C.normalizeAlarmTimeParts(null)), parts(0, 0, 0));
});

test("nextLocalActivationTimestamp calcula proxima ocurrencia hoy o manana en hora local y permite 00:00:00", () => {
  const C = loadPureCore();
  const now = new Date(2027, 2, 10, 15, 0, 0, 0).getTime();

  const laterToday = C.nextLocalActivationTimestamp(parts(18, 30, 15), now);
  assert.deepEqual(plain(C.timeOfDayPartsFromTimestamp(laterToday)), parts(18, 30, 15));
  const expectedToday = new Date(2027, 2, 10, 18, 30, 15, 0).getTime();
  assert.equal(laterToday, expectedToday, "si la hora aun no paso hoy, activa hoy");

  const alreadyPassed = C.nextLocalActivationTimestamp(parts(14, 30, 0), now);
  assert.equal(alreadyPassed, new Date(2027, 2, 11, 14, 30, 0, 0).getTime(), "si ya paso hoy, activa manana a esa hora");

  const exactSecond = C.nextLocalActivationTimestamp(parts(15, 0, 0), now);
  assert.equal(exactSecond, new Date(2027, 2, 11, 15, 0, 0, 0).getTime(), "en el segundo exacto se programa para manana");

  const midnight = C.nextLocalActivationTimestamp(parts(0, 0, 0), now);
  assert.equal(midnight, new Date(2027, 2, 11, 0, 0, 0, 0).getTime(), "00:00:00 es medianoche valida, no cuenta vacia");
  assert.ok(midnight > now, "endAtMs siempre queda en el futuro al programar");

  const endOfMonth = new Date(2027, 1, 28, 23, 0, 0, 0).getTime();
  const nextDay = C.nextLocalActivationTimestamp(parts(1, 0, 0), endOfMonth);
  assert.equal(nextDay, new Date(2027, 2, 1, 1, 0, 0, 0).getTime(), "cambia correctamente de mes y ano");
});

test("timeOfDayPartsFromTimestamp recupera HH:MM:SS local para restaurar inputs de alarma", () => {
  const C = loadPureCore();
  const ts = new Date(2027, 6, 4, 6, 7, 8).getTime();
  assert.deepEqual(plain(C.timeOfDayPartsFromTimestamp(ts)), parts(6, 7, 8));
  assert.deepEqual(plain(C.timeOfDayPartsFromTimestamp(0)), parts(0, 0, 0));
});

/* ---------- Funciones puras: formato, prefijos y ciclo de vida ---------- */

test("formatCountdown usa T- para temporizador y prefijo de bandera con espacio para alarma", () => {
  const C = loadPureCore();
  assert.equal(C.formatCountdown(600, "timer"), "T-00:10:00");
  assert.equal(C.formatCountdown(600, "alarm"), "⚐ 00:10:00");
  assert.equal(C.formatCountdown(3661, "timer"), "T-01:01:01");
  assert.equal(C.formatCountdown(3661, "alarm"), "⚐ 01:01:01");
  assert.equal(C.formatCountdown(363599, "timer"), "T-100:59:59");
  assert.equal(C.formatCountdown(0, "timer"), "T-00:00:00");
  assert.equal(C.formatCountdown(0, "alarm"), "⚐ 00:00:00");
  assert.equal(C.formatCountdown(9, "timer"), "T-00:00:09");
});

test("remainingSeconds redondea al segundo siguiente y isAlertWindow salta a <= 5 minutos", () => {
  const C = loadPureCore();
  assert.equal(C.remainingSeconds(1000300000, 1000000000), 300);
  assert.equal(C.remainingSeconds(1000300000, 1000000001), 300, "1 ms transcurrido sigue mostrando 05:00");
  assert.equal(C.remainingSeconds(1000300000, 1000001000), 299);
  assert.equal(C.remainingSeconds(500, 1000), 0);
  assert.equal(C.isAlertWindow(301), false);
  assert.equal(C.isAlertWindow(300), true);
  assert.equal(C.isAlertWindow(1), true);
  assert.equal(C.isAlertWindow(0), false);
  assert.equal(C.isAlertWindow(-1), false);
});

test("slotPhase pasa de idle a running y a done sin auto-ocultarse ni parpadear", () => {
  const C = loadPureCore();
  assert.equal(C.slotPhase(0, 10000), "idle");
  assert.equal(C.slotPhase(-10, 10000), "idle");
  assert.equal(C.slotPhase(NaN, 10000), "idle");
  assert.equal(C.slotPhase(10001, 10000), "running");
  assert.equal(C.slotPhase(10000, 10000), "done", "en el instante exacto ya esta finalizado (sin segundo oculto intermedio)");
  assert.equal(C.slotPhase(9999, 10000), "done");
  assert.equal(C.slotPhase(10000, 10000 + 3600000), "done", "horas despues sigue visible hasta cierre manual");
});

test("cuenta extra numerica y transicion a + TERMINADO traducido al terminar los 5 minutos", () => {
  const C = loadPureCore();
  assert.equal(C.formatExtraCountdown(300), "+ 00:05:00");
  assert.equal(C.formatExtraCountdown(240), "+ 00:04:00");
  assert.equal(C.formatExtraCountdown(59), "+ 00:00:59");
  assert.equal(C.formatExtraCountdown(1), "+ 00:00:01");
  assert.equal(C.formatExtraCountdown(0), "+ 00:00:00");
  assert.equal(C.formatExtraCountdown(999), "+ 00:05:00");
  assert.equal(C.formatExtraCountdown(-5), "+ 00:00:00");

  assert.equal(C.formatAlarmExtraText(300, "TERMINADO"), "+ 00:05:00");
  assert.equal(C.formatAlarmExtraText(299, "TERMINADO"), "+ 00:04:59");
  assert.equal(C.formatAlarmExtraText(1, "TERMINADO"), "+ 00:00:01", "mientras queda al menos 1 s sigue bajando la cuenta");
  assert.equal(C.formatAlarmExtraText(0, "TERMINADO"), "+ TERMINADO", "al llegar al final se muestra + TERMINADO");
  assert.equal(C.formatAlarmExtraText(0, "FINISHED"), "+ FINISHED", "el texto final va traducido segun idioma");
  assert.equal(C.formatAlarmExtraText(0, "  TERMINÉ  "), "+ TERMINÉ", "limpia espacios del texto final");
  assert.equal(C.formatAlarmExtraText(0, ""), "+ TERMINADO", "respaldo en espanol si falta traduccion");
  assert.equal(C.formatAlarmExtraText(-5, null), "+ TERMINADO", "negativos o nulos tambien dan el estado final");

  const endAt = 1000000000;
  assert.equal(C.extraAlarmRemainingSeconds(endAt, endAt), 300);
  assert.equal(C.extraAlarmRemainingSeconds(endAt, endAt + 60000), 240);
  assert.equal(C.extraAlarmRemainingSeconds(endAt, endAt + 299000), 1);
  assert.equal(C.extraAlarmRemainingSeconds(endAt, endAt + 300000), 0);
  assert.equal(C.extraAlarmRemainingSeconds(endAt, endAt + 900000), 0, "pasados 15 min sigue devolviendo 0 (extra permanece en + TERMINADO)");
  assert.equal(C.slotPhase(endAt, endAt + 900000), "done", "sigue en estado final visible sin auto-ocultarse");
});

test("canDismissSlot bloquea cierre durante los 5 min de alarma y lo permite al pasar a + TERMINADO", () => {
  const C = loadPureCore();
  const endAt = 2000000000;

  assert.equal(C.canDismissSlot("timer", 0, endAt), false, "idle nunca se cierra por clic");
  assert.equal(C.canDismissSlot("timer", endAt, endAt - 1000), false, "timer running no se cierra por clic");
  assert.equal(C.canDismissSlot("timer", endAt, endAt), true, "timer done si se cierra por clic");

  assert.equal(C.canDismissSlot("alarm", endAt, endAt - 1000), false, "alarma running no se cierra por clic");
  assert.equal(C.canDismissSlot("alarm", endAt, endAt), false, "en + 00:05:00 exacto aun no se cierra");
  assert.equal(C.canDismissSlot("alarm", endAt, endAt + 1000), false, "en + 00:04:59 no se cierra");
  assert.equal(C.canDismissSlot("alarm", endAt, endAt + 299000), false, "en + 00:00:01 todavia no se cierra");
  assert.equal(C.canDismissSlot("alarm", endAt, endAt + 299999), false, "ultimo milisegundo antes de terminar sigue bloqueado");
  assert.equal(C.canDismissSlot("alarm", endAt, endAt + 300000), true, "justo al cambiar a + TERMINADO se habilita el clic");
  assert.equal(C.canDismissSlot("alarm", endAt, endAt + 900000), true, "sigue cerrable pasado el tiempo hasta que se cierre");
});

test("display de alarma muestra hora local con bandera HH:MM:SS y debajo remanente con motivo", () => {
  const C = loadPureCore();
  const nineOhFive = new Date(2027, 0, 2, 9, 5, 30).getTime();
  const lastMinute = new Date(2027, 5, 15, 23, 59, 59).getTime();
  assert.equal(C.formatAlarmClock(nineOhFive), "⚐ 09:05:30");
  assert.equal(C.formatAlarmClock(lastMinute), "⚐ 23:59:59");
  assert.equal(C.formatAlarmClock(0), "⚐ 00:00:00");
  assert.equal(C.formatAlarmRunningDetail(750, "Bono 50% Construcción"), "00:12:30 · Bono 50% Construcción");
  assert.equal(C.formatAlarmRunningDetail(0, "Bono 60% Multiple"), "00:00:00 · Bono 60% Multiple");
});

test("formatDetailLine y formatBannerText componen lineas y banner", () => {
  const C = loadPureCore();
  assert.equal(C.formatDetailLine("timer", "  Ana  ", "OpsSec Personal"), "Player Ana: OpsSec Personal");
  assert.equal(C.formatDetailLine("timer", "   ", "Caravana Regular"), "Player -: Caravana Regular");
  assert.equal(C.formatDetailLine("timer", null, "Caravana Comercial"), "Player -: Caravana Comercial");
  assert.equal(C.formatDetailLine("alarm", "Ana", "Bono 50% Construcción"), "Bono 50% Construcción");
  assert.equal(C.formatBannerText("COMPLETADO", "Player Ana: OpsSec Personal"), "COMPLETADO · Player Ana: OpsSec Personal");
  assert.equal(C.formatBannerText("+ 00:05:00", "Bono 50% Construcción"), "+ 00:05:00 · Bono 50% Construcción");
});

/* ---------- Diccionario de jugadores y persistencia ---------- */

test("normalizePlayerDictionary y findPlayerName mapean player_id y conservan orden", () => {
  const C = loadPureCore();
  const synthetic = [
    { name: "Beto", player_id: "200" },
    { name: "Ana", player_id: 100 },
    { name: "Beto duplicado", player_id: "200" },
    null,
    { name: "   ", player_id: "300" },
    { name: "SinId", player_id: "" }
  ];
  const list = plain(C.normalizePlayerDictionary(synthetic));
  assert.deepEqual(list, [
    { name: "Beto", playerId: "200" },
    { name: "Ana", playerId: "100" }
  ]);
  assert.deepEqual(Object.keys(list[0]), ["name", "playerId"]);
  assert.equal(C.findPlayerName(list, "100"), "Ana");
  assert.equal(C.findPlayerName(list, 100), "Ana");
  assert.equal(C.findPlayerName(list, "999"), "");
  assert.equal(C.findPlayerName(list, ""), "");
  assert.deepEqual(plain(C.normalizePlayerDictionary({ no: "array" })), []);
});

test("el diccionario real de db/alliance/dictionary/dictionary-players.json es valido y se mapea entero", () => {
  const C = loadPureCore();
  assert.ok(exists("db/alliance/dictionary/dictionary-players.json"), "existe el JSON del diccionario en disco");
  const raw = JSON.parse(read("db/alliance/dictionary/dictionary-players.json"));
  assert.ok(Array.isArray(raw) && raw.length > 100, "el diccionario contiene el listado de jugadores");

  const players = plain(C.normalizePlayerDictionary(raw));
  const uniqueIds = new Set(raw.map((entry) => String(entry.player_id)));
  assert.equal(players.length, uniqueIds.size, "todos los player_id del diccionario quedan disponibles sin duplicados");
  assert.equal(players[0].name, raw[0].name);
  assert.equal(players[0].playerId, String(raw[0].player_id), "conserva el orden original del archivo");
  assert.equal(C.findPlayerName(players, players[players.length - 1].playerId), players[players.length - 1].name);
});

test("sanitizeStoredState valida playerId y snapshot por ranura", () => {
  const C = loadPureCore();
  const now = 2000000000000;
  const clean = plain(C.sanitizeStoredState({
    playerId: " 282608910613 ",
    slots: {
      "timer-0": { endAtMs: now + 60000, reasonKey: "noExiste", startedPlayerId: "282608910613", startedPlayerName: "Vince", configuredSeconds: 120 },
      "alarm-1": { endAtMs: now - 5000, reasonKey: "bonus25Soldiers", startedPlayerId: "", startedPlayerName: "", configuredSeconds: 60 },
      "timer-1": { endAtMs: -50, reasonKey: "opsSecPersonal" },
      "timer-2": { endAtMs: now - 86400001, reasonKey: "opsSecPersonal" },
      "otro-id": { endAtMs: now + 1000, reasonKey: "opsSecPersonal" }
    }
  }, now));

  assert.equal(clean.playerId, "282608910613");
  assert.deepEqual(Object.keys(clean.slots).sort(), ["alarm-1", "timer-0"]);
  assert.equal(clean.slots["timer-0"].reasonKey, "opsSecPersonal");
  assert.equal(clean.slots["timer-0"].startedPlayerId, "282608910613");
  assert.equal(clean.slots["timer-0"].startedPlayerName, "Vince");
  assert.equal(clean.slots["timer-0"].configuredSeconds, 120);
  assert.equal(clean.slots["alarm-1"].reasonKey, "bonus25Soldiers", "una cuenta en estado done conserva su endAtMs pasado reciente");

  assert.equal(plain(C.sanitizeStoredState({ playerName: "texto antiguo V1" }, now)).playerId, "", "no mezcla playerName de texto libre V1");
  assert.deepEqual(plain(C.sanitizeStoredState(null, now)), { playerId: "", soundEnabled: true, slots: {} });
  assert.deepEqual(plain(C.sanitizeStoredState("corrupto", now)), { playerId: "", soundEnabled: true, slots: {} });
  assert.equal(plain(C.sanitizeStoredState({ soundEnabled: false }, now)).soundEnabled, false);

  const defaulted = plain(C.sanitizeStoredState({ slots: { "alarm-0": { endAtMs: now + 60000 } } }, now));
  assert.deepEqual(
    {
      notifiedEndAtMs: defaulted.slots["alarm-0"].notifiedEndAtMs,
      fireballStepIndex: defaulted.slots["alarm-0"].fireballStepIndex,
      activationSoundEndAtMs: defaulted.slots["alarm-0"].activationSoundEndAtMs,
      finishSoundEndAtMs: defaulted.slots["alarm-0"].finishSoundEndAtMs
    },
    { notifiedEndAtMs: 0, fireballStepIndex: -1, activationSoundEndAtMs: 0, finishSoundEndAtMs: 0 }
  );
  const sanitizedMarks = plain(C.sanitizeStoredState({
    slots: { "alarm-0": { endAtMs: now + 60000, notifiedEndAtMs: -3, fireballStepIndex: 99, activationSoundEndAtMs: now, finishSoundEndAtMs: "x" } }
  }, now)).slots["alarm-0"];
  assert.equal(sanitizedMarks.notifiedEndAtMs, 0);
  assert.equal(sanitizedMarks.fireballStepIndex, C.ALARM_FIREBALL_STEPS_SEC.length - 1);
  assert.equal(sanitizedMarks.activationSoundEndAtMs, now);
  assert.equal(sanitizedMarks.finishSoundEndAtMs, 0);
});

/* ---------- Funciones puras: avisos 8 bits y toast de 5 min ---------- */

test("arrays 8 bits tienen duraciones NES coherentes y timelines sin solapes", () => {
  const C = loadPureCore();
  assert.equal(C.NES_FRAME_RATE, 60);
  assert.equal(C.voiceTotalFrames(C.SMB_GAME_OVER_MELODY), 216);
  assert.equal(C.voiceTotalFrames(C.SMB_GAME_OVER_BASS), 216);
  assert.equal(C.voiceTotalFrames(C.SMB_CASTLE_MELODY), 364);
  assert.equal(C.voiceTotalFrames(C.SMB_CASTLE_BASS), 364);

  const goMel = plain(C.buildVoiceTimeline(C.SMB_GAME_OVER_MELODY, C.NES_FRAME_RATE));
  assert.ok(Math.abs(goMel[goMel.length - 1].startSec + goMel[goMel.length - 1].durSec - 3.6) < 1e-9);
  goMel.forEach((note, i) => {
    assert.ok(note.durSec > 0);
    assert.ok(note.f >= 0);
    if (i > 0) assert.ok(Math.abs(note.startSec - (goMel[i - 1].startSec + goMel[i - 1].durSec)) < 1e-9);
  });
  assert.equal(C.voiceTotalFrames(null), 0);
  assert.deepEqual(plain(C.buildVoiceTimeline(null, 60)), []);

  assert.equal(C.FIREBALL_PEW_STEPS.length, 3);
  assert.equal(C.FIREBALL_PEW_STEPS[0].hz, 195.9);
  assert.ok(C.FIREBALL_PEW_STEPS[0].hz < C.FIREBALL_PEW_STEPS[1].hz && C.FIREBALL_PEW_STEPS[1].hz < C.FIREBALL_PEW_STEPS[2].hz, "el fireball barre ascendente");
  assert.ok(C.FIREBALL_PEW_DURATION_SEC > 0 && C.FIREBALL_DOUBLE_GAP_SEC > C.FIREBALL_PEW_DURATION_SEC);
  assert.deepEqual(plain(C.ALARM_FIREBALL_STEPS_SEC), [300, 270, 240, 210, 180, 150, 120, 90, 60, 50, 40, 30, 20, 10]);
});

test("selectNextFireballStep dispara en hitos de 30 s y 10 s sin rafagas ni repeticiones", () => {
  const C = loadPureCore();
  assert.equal(C.selectNextFireballStep(301, -1), -1, "fuera de los 5 min no toca");
  assert.equal(C.selectNextFireballStep(0, -1), -1, "al activarse ya no toca fireball");
  assert.equal(C.selectNextFireballStep(300, -1), 0, "al entrar en la ventana suena el primer fireball");
  assert.equal(C.selectNextFireballStep(285, 0), -1, "no repite dentro del mismo tramo de 30 s");
  assert.equal(C.selectNextFireballStep(270, 0), 1);
  assert.equal(C.selectNextFireballStep(90, 7), -1);
  assert.equal(C.selectNextFireballStep(61, 7), -1, "entre 61 y 90 sigue esperando el cambio a 10 s");
  assert.equal(C.selectNextFireballStep(60, 7), 8, "a los 60 s exactos empieza la cadencia de 10 s");
  assert.equal(C.selectNextFireballStep(59, 8), -1);
  assert.equal(C.selectNextFireballStep(50, 8), 9);
  assert.equal(C.selectNextFireballStep(10, 12), 13);
  assert.equal(C.selectNextFireballStep(5, 13), -1, "tras el hito de 10 s no hay mas fireball antes de activar");
  assert.equal(C.selectNextFireballStep(40, 3), 10, "tras recargar a los 40 s solo suena el tramo actual, nunca rafaga atrasada");
  assert.equal(C.selectNextFireballStep(40, 10), -1);
});

test("collectDueAlarmCues cubre running->done->fin de cuenta extra solo una vez y solo en alarmas", () => {
  const C = loadPureCore();
  const now = 5000000000;
  const base = {
    id: "alarm-0",
    kind: "alarm",
    endAtMs: now + 300000,
    fireballStepIndex: -1,
    notifiedEndAtMs: 0,
    activationSoundEndAtMs: 0,
    finishSoundEndAtMs: 0
  };

  assert.deepEqual(plain(C.collectDueAlarmCues([{ ...base, kind: "timer" }], now)), [], "los temporizadores nunca suenan");
  assert.deepEqual(plain(C.collectDueAlarmCues([{ ...base, endAtMs: 0 }], now)), []);
  assert.deepEqual(plain(C.collectDueAlarmCues([{ ...base, endAtMs: now + 600000 }], now)), [], "con mas de 5 min no suena");

  const fireCue = plain(C.collectDueAlarmCues([base], now));
  assert.deepEqual(fireCue, [{ slotId: "alarm-0", type: "fireball", stepIndex: 0, endAtMs: now + 300000 }]);

  const atActivation = now + 300000;
  assert.deepEqual(
    plain(C.collectDueAlarmCues([{ ...base, endAtMs: now + 300000 }], atActivation)),
    [{ slotId: "alarm-0", type: "activation", endAtMs: now + 300000 }],
    "al activarse suena Castle Complete una vez"
  );
  assert.deepEqual(
    plain(C.collectDueAlarmCues([{ ...base, activationSoundEndAtMs: now + 300000 }], atActivation + 60000)),
    [],
    "no repite activacion durante la cuenta extra"
  );

  const afterExtra = now + 300000 + 300000;
  assert.deepEqual(
    plain(C.collectDueAlarmCues([{ ...base, activationSoundEndAtMs: now + 300000 }], afterExtra)),
    [{ slotId: "alarm-0", type: "finish", endAtMs: now + 300000 }],
    "al terminar la cuenta extra suena Game Over"
  );
  assert.deepEqual(
    plain(C.collectDueAlarmCues([{ ...base }], afterExtra)),
    [{ slotId: "alarm-0", type: "finish", endAtMs: now + 300000 }],
    "si el equipo estuvo dormido desde antes de activar, solo toca finish y nunca Castle a destiempo"
  );
  assert.deepEqual(
    plain(C.collectDueAlarmCues([{ ...base, activationSoundEndAtMs: now + 300000, finishSoundEndAtMs: now + 300000 }], afterExtra + 60000)),
    [],
    "Game Over tampoco se repite"
  );
});

test("selectDueAlarmToasts y buildAlarmAlertContent cubren el toast unico de 5 min", () => {
  const C = loadPureCore();
  const now = 7000000000;
  const endAtMs = now + 290000;
  const slot = { id: "alarm-1", kind: "alarm", endAtMs, reasonKey: "bonus50Construction", notifiedEndAtMs: 0 };

  assert.equal(plain(C.selectDueAlarmToasts([{ ...slot, endAtMs: now + 300001 }], now)).length, 0);
  assert.equal(plain(C.selectDueAlarmToasts([slot], now)).length, 1);
  assert.equal(plain(C.selectDueAlarmToasts([slot], now))[0].remainingSeconds, 290);
  assert.equal(plain(C.selectDueAlarmToasts([{ ...slot, notifiedEndAtMs: endAtMs }], now)).length, 0, "no repite toast al recargar");
  assert.equal(plain(C.selectDueAlarmToasts([{ ...slot, kind: "timer" }], now)).length, 0);
  assert.equal(plain(C.selectDueAlarmToasts([slot], endAtMs)).length, 0, "ya activada no emite toast de 5 min");

  assert.deepEqual(plain(C.buildAlarmAlertContent("Bono 50% Construcción", 290, "Alarma: tramo final de 5 min")), {
    title: "Alarma: tramo final de 5 min",
    body: "Bono 50% Construcción · 00:04:50"
  });
});

test("serviceWorkerScriptPath resuelve ruta relativa segun carpeta de la pagina", () => {
  const C = loadPureCore();
  assert.equal(C.serviceWorkerScriptPath("/pages/chronometer.html"), "../sw.js");
  assert.equal(C.serviceWorkerScriptPath("pages/chronometer.html"), "../sw.js");
  assert.equal(C.serviceWorkerScriptPath("/repo/pages/kingdom.html"), "../sw.js");
  assert.equal(C.serviceWorkerScriptPath("/index.html"), "sw.js");
  assert.equal(C.serviceWorkerScriptPath("/"), "sw.js");
});

test("isCuePatchFresh impide doble emision de un aviso ya reclamado en localStorage", () => {
  const C = loadPureCore();
  assert.equal(C.isCuePatchFresh({ notifiedEndAtMs: 0 }, { notifiedEndAtMs: 500 }), true);
  assert.equal(C.isCuePatchFresh({ notifiedEndAtMs: 500 }, { notifiedEndAtMs: 500 }), false, "otra pestana ya lo notifico");

  assert.equal(C.isCuePatchFresh({ fireballStepIndex: 3 }, { fireballStepIndex: 5 }), true);
  assert.equal(C.isCuePatchFresh({ fireballStepIndex: 5 }, { fireballStepIndex: 5 }), false);
  assert.equal(C.isCuePatchFresh({ fireballStepIndex: 6 }, { fireballStepIndex: 5 }), false);

  const finishPatch = { finishSoundEndAtMs: 900, activationSoundEndAtMs: 900 };
  assert.equal(C.isCuePatchFresh({ finishSoundEndAtMs: 0, activationSoundEndAtMs: 900 }, finishPatch), true);
  assert.equal(C.isCuePatchFresh({ finishSoundEndAtMs: 900, activationSoundEndAtMs: 0 }, finishPatch), false);

  assert.equal(C.isCuePatchFresh({ endAtMs: 1 }, {}), false);
  assert.equal(C.isCuePatchFresh({ endAtMs: 1 }, { desconocido: 1 }), false);
});

test("sintesis 8 bits usa Web Audio sin archivos y marca antes de emitir en tick y sincronizacion", () => {
  const js = read("js/chronometer.js");
  assert.doesNotMatch(js, /<audio\b|new Audio\(|\.mp3|\.wav|\.ogg/i, "no carga archivos de audio externos ni locales");

  const fireballStart = js.indexOf("function playFireballDouble()");
  const fireballEnd = js.indexOf("function unlockAlarmAudio()", fireballStart);
  const fireballBlock = js.slice(fireballStart, fireballEnd);
  assert.ok(fireballStart !== -1 && fireballEnd > fireballStart);
  assert.match(fireballBlock, /osc\.type = "square"/);
  assert.match(fireballBlock, /FIREBALL_PEW_STEPS\[s\]\.atSec/);

  const twoVoiceStart = js.indexOf("function playTwoVoiceSong(");
  const twoVoiceBlock = js.slice(twoVoiceStart, js.indexOf("function playGameOver()", twoVoiceStart));
  assert.match(twoVoiceBlock, /scheduleVoiceNotes\(melody, "square"/);
  assert.match(twoVoiceBlock, /scheduleVoiceNotes\(bass, "triangle"/);

  const evalStart = js.indexOf("function evaluateAndEmitAlarmCues()");
  const evalEnd = js.indexOf("/* ---------- Permiso de notificaciones", evalStart);
  const evalBlock = js.slice(evalStart, evalEnd);
  assert.ok(evalStart !== -1 && evalEnd > evalStart);
  assert.match(evalBlock, /collectDueAlarmCues\(slots, now\)/);
  assert.match(evalBlock, /selectDueAlarmToasts\(slots, now\)/);
  assert.ok(evalBlock.indexOf("markSlotCueState(cue.slotId") < evalBlock.indexOf("playFireballDouble()"), "marca persistida antes del sonido");
  assert.ok(evalBlock.indexOf("markSlotCueState(item.slotId") < evalBlock.indexOf("showAlarmToast(item)"), "marca persistida antes del toast");

  const tickStart = js.indexOf("function tick() {");
  const tickBlock = js.slice(tickStart, js.indexOf("function syncInterval()", tickStart));
  assert.ok(tickBlock.indexOf("renderAll();") < tickBlock.indexOf("evaluateAndEmitAlarmCues();") && tickBlock.indexOf("evaluateAndEmitAlarmCues();") < tickBlock.indexOf("syncInterval();"));
});

test("el permiso de Notification solo se solicita en la pagina Chronometer", () => {
  const js = read("js/chronometer.js");
  const permMatches = js.match(/\.requestPermission\s*\(/g) || [];
  assert.equal(permMatches.length, 1, "solo una llamada directa a Notification.requestPermission en todo el script");

  const reqStart = js.indexOf("function requestNotificationsPermission()");
  const reqEnd = js.indexOf("function setupChronometerAlertsUI()", reqStart);
  const reqBlock = js.slice(reqStart, reqEnd);
  assert.ok(reqStart !== -1 && reqEnd > reqStart);
  assert.ok(reqBlock.indexOf("if (!hasChronometerPage) return;") < reqBlock.indexOf("requestPermission("));

  const setupStart = js.indexOf("function setupChronometerAlertsUI()");
  const setupEnd = js.indexOf("/* El reloj solo necesita intervalo", setupStart);
  const setupBlock = js.slice(setupStart, setupEnd);
  assert.ok(setupStart !== -1 && setupEnd > setupStart);
  assert.ok(setupBlock.indexOf("if (!hasChronometerPage) return;") < setupBlock.indexOf("requestNotificationsPermission()"));

  const buildStart = js.indexOf("function buildAlertsBar()");
  const buildEnd = js.indexOf("function requestNotificationsPermission()", buildStart);
  const buildBlock = js.slice(buildStart, buildEnd);
  assert.ok(buildBlock.indexOf("if (!hasChronometerPage || alertsBarRefs) return;") < buildBlock.indexOf("requestNotificationsPermission()"));

  const allCalls = js.match(/(?<!function )\brequestNotificationsPermission\(\)/g) || [];
  assert.equal(allCalls.length, 2, "solo se invoca desde buildAlertsBar y setupChronometerAlertsUI, ambas protegidas");
});

test("sw.js es un service worker local minimo sin fetch, sin red externa y con clic same-origin", () => {
  assert.ok(exists("sw.js"), "existe sw.js en la raiz del sitio para cubrir / y pages/");
  const sw = read("sw.js");
  assert.doesNotMatch(sw, /https?:\/\//, "sin URLs externas en el service worker");
  assert.doesNotMatch(sw, /\bfetch\s*\(/, "no realiza peticiones fetch");
  assert.doesNotMatch(sw, /addEventListener\(\s*["']fetch["']/, "no intercepta peticiones de red");
  assert.doesNotMatch(sw, /caches\s*\./, "no usa Cache Storage");
  assert.match(sw, /self\.skipWaiting\(\)/);
  assert.match(sw, /self\.clients\.claim\(\)/);
  assert.match(sw, /addEventListener\("notificationclick"/);
  assert.match(sw, /event\.notification\.close\(\)/);
  assert.match(sw, /candidate\.origin === self\.location\.origin/, "valida same-origin antes de abrir o enfocar");
  assert.match(sw, /self\.registration\.scope/, "usa scope relativo para la subruta de GitHub Pages");
  assert.match(sw, /self\.clients\.openWindow/);
});

/* ---------- Contrato HTML y alcance aislado ---------- */

test("chronometer.html conserva las ediciones manuales, carga sus assets en orden y existen en disco", () => {
  const html = read("pages/chronometer.html");

  const stylePos = html.indexOf('href="../css/style.css"');
  const pageCssPos = html.indexOf('href="../css/chronometer.css"');
  assert.ok(stylePos >= 0 && pageCssPos > stylePos, "chronometer.css debe cargar despues de style.css");

  const corePos = html.indexOf('src="../js/i18n.js"');
  const i18nPos = html.indexOf('src="../js/i18n/chronometer/i18n.js"');
  const appPos = html.indexOf('src="../js/app.js"');
  const ownPos = html.indexOf('src="../js/chronometer.js"');
  assert.ok(corePos >= 0 && i18nPos > corePos && appPos > i18nPos && ownPos > appPos, "orden i18n -> app.js -> chronometer.js");

  const refs = [];
  for (const match of html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)) refs.push(match[1]);
  for (const match of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) refs.push(match[1]);
  for (const ref of refs) {
    if (/^https?:\/\//.test(ref)) continue;
    const resolved = path.posix.normalize("pages/" + ref.split("#")[0].split("?")[0]);
    assert.ok(exists(resolved), "recurso local inexistente: " + resolved);
  }

  assert.match(html, /class="toolsTime-display"/);
  assert.match(html, /class="toolsTime-section"/);

  const displayPos = html.indexOf('id="toolsTimeDisplay"');
  const sectionPos = html.indexOf('id="toolsTimeSection"');
  const displayBlock = html.slice(displayPos, sectionPos);
  assert.ok(displayBlock.includes('id="chronometerAlarmDisplays"'), "contenedor de displays de alarma dentro de toolsTimeDisplay");
  assert.ok(displayBlock.includes('id="chronometerTimerDisplays"'), "contenedor de displays de temporizador dentro de toolsTimeDisplay");
  assert.ok(displayBlock.indexOf('id="chronometerAlarmDisplays"') < displayBlock.indexOf('id="chronometerTimerDisplays"'), "displays de alarma a la izquierda de los de temporizador");

  for (const id of [
    "toolsTimeDisplay", "toolsTimeSection",
    "chronometerAlarmsTitle", "chronometerAlarmsList",
    "chronometerTimersTitle", "chronometerPlayerName", "chronometerTimersList",
    "chronometerBanners"
  ]) {
    assert.ok(html.includes('id="' + id + '"'), "falta id " + id);
  }

  assert.match(html, /<select[^>]*id="chronometerPlayerName"[^>]*class="chronometer-player-select"/, "chronometerPlayerName es un select");
  assert.doesNotMatch(html, /<input[^>]*id="chronometerPlayerName"/, "ya no existe como input text");
  assert.ok(html.includes('for="chronometerPlayerName"'), "conserva su label asociado");

  assert.ok(html.indexOf("chronometer-column-alarms") < html.indexOf("chronometer-column-timers"), "Alarmas a la izquierda y Temporizadores a la derecha");
  assert.ok(html.indexOf('id="chronometerBanners"') > html.indexOf("</main>"), "el contenedor de banners vive fuera de #content y de main");

  assert.ok(html.includes('id="toolsTimeBuildTitle" data-i18n="toolsTimeBuildTitle">Herramientas<'));
  assert.ok(html.includes('data-i18n-text="toolsTimeBuildMessage">Selecciona los tiempos programados que te asignaron por ministerio, para contar con una alerta visual mejorada y no pierdas tus valiosos 5 minutos de bono de aceleración<'));
  assert.ok(html.includes('id="visitCounter"'));
  const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
  assert.ok(head.includes('<script src="../js/visit-tracker.js" defer></script>'), "chronometer.html carga visit-tracker.js con defer en <head> igual que las paginas de PAGES");
});

const FULL_SITE_PAGES = [
  { file: "index.html", appSrc: "js/app.js", chronometerSrc: "js/chronometer.js", cssPrefix: "" },
  { file: "pages/rules.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/daily-activities.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/alliance.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/strategy.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/hero-upgrade.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/tutorials.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/kingdom.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/contact.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" },
  { file: "pages/chronometer.html", appSrc: "../js/app.js", chronometerSrc: "../js/chronometer.js", cssPrefix: "../" }
];

test("las diez paginas completas cargan chronometer.js tras app.js y style.css para banners globales", () => {
  for (const item of FULL_SITE_PAGES) {
    const html = read(item.file);
    const appTag = `<script src="${item.appSrc}"></script>`;
    const chronometerTag = `<script src="${item.chronometerSrc}"></script>`;
    const appPos = html.indexOf(appTag);
    const chronometerPos = html.indexOf(chronometerTag);
    assert.ok(appPos >= 0, item.file + " carga app.js");
    assert.ok(chronometerPos > appPos, item.file + " carga chronometer.js despues de app.js");
    assert.equal(html.indexOf(chronometerTag, chronometerPos + 1), -1, item.file + " carga chronometer.js una sola vez");
    assert.ok(html.includes(`${item.appSrc.replace("app.js", "i18n.js")}`) || item.file === "index.html", item.file + " carga i18n antes");
    assert.ok(html.includes(`href="${item.cssPrefix}css/style.css"`), item.file + " carga css/style.css");
    assert.ok(exists(item.chronometerSrc.startsWith("../") ? "js/chronometer.js" : item.chronometerSrc), "existe el script referenciado");

    const i18nPos = html.indexOf(`src="${item.cssPrefix}js/i18n.js"`);
    assert.ok(i18nPos >= 0 && i18nPos < appPos && appPos < chronometerPos, item.file + " orden i18n -> app.js -> chronometer.js");
  }

  /* La subpagina de trabajo conserva ademas su hoja propia y su i18n de pagina. */
  const chronoHtml = read("pages/chronometer.html");
  assert.ok(chronoHtml.includes('src="../js/i18n/chronometer/i18n.js"'));
  assert.ok(chronoHtml.includes('href="../css/chronometer.css"'));

  /* El stub de redireccion no carga scripts ni hojas extra. */
  const stub = read("pages/actividades-diarias.html");
  assert.doesNotMatch(stub, /chronometer\.js|chronometer\.css|visit-tracker\.js/);

  /* app.js sigue libre de setInterval (contrato de ui-contract). */
  assert.doesNotMatch(read("js/app.js"), /setInterval/);
});

test("chronometer.html forma parte de PAGES en app.js al final del menu lateral", () => {
  const app = read("js/app.js");
  const entries = [...app.matchAll(/\{\s*file:\s*"([^"]+\.html)"\s*,\s*key:\s*"([^"]+)"\s*,\s*titleKey:\s*"([^"]+)"\s*\}/g)]
    .map((m) => ({ file: m[1], key: m[2], titleKey: m[3] }));
  const index = entries.findIndex((entry) => entry.file === "chronometer.html");
  assert.ok(index !== -1, "PAGES incluye chronometer.html");
  assert.equal(index, entries.length - 1, "chronometer.html es la ultima entrada de PAGES");
  assert.deepEqual(plain(entries[index]), {
    file: "chronometer.html",
    key: "navChronometer",
    titleKey: "pageChronometerTitle"
  });
});

/* ---------- Contrato CSS aislado ---------- */

test("chronometer.css es encapsulado, kebab-case y alinea displays con las dos columnas", () => {
  const css = read("css/chronometer.css");
  assert.doesNotMatch(css, /100vw/, "no debe usar width: 100vw");
  assert.doesNotMatch(css, /:root\s*\{/, "no debe declarar tokens globales en :root");

  const selectors = css.match(/\.[_a-zA-Z][_a-zA-Z0-9-]*/g) || [];
  for (const selector of selectors) {
    assert.match(selector.slice(1), /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, "clase fuera de kebab-case: " + selector);
  }

  assert.match(css, /\.chronometer-display-columns\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)[^}]*gap:\s*24px/s);
  assert.match(css, /\.chronometer-columns\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)[^}]*gap:\s*24px/s);
  const tablet = css.slice(css.indexOf("@media (max-width: 768px)"), css.indexOf("@media (max-width: 640px)"));
  assert.match(tablet, /\.chronometer-display-columns[^{]*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
  assert.match(css, /#toolsTimeDisplay\[hidden\]\s*\{[^}]*display:\s*none/);
  assert.match(css, /\.chronometer-display-alarm\[hidden\],\s*\.chronometer-display-timer\[hidden\]\s*\{[^}]*display:\s*none/s);

  assert.match(css, /\.chronometer-display-alarm,\s*\.chronometer-display-timer\s*\{[^}]*width:\s*100%[^}]*background-color:\s*var\(--chronometer-sky\)[^}]*color:\s*#fff/s);
  assert.match(css, /\.chronometer-display-alarm\.is-alert,\s*\.chronometer-display-timer\.is-alert\s*\{[^}]*background-color:\s*var\(--chronometer-royal-yellow\)[^}]*color:\s*var\(--chronometer-alert-red\)/s);

  assert.doesNotMatch(css, /chronometer-player-input/);
  assert.doesNotMatch(css, /chronometer-display-item/);
  assert.match(css, /\.chronometer-player-select,\s*\.chronometer-time-input,\s*\.chronometer-reason-select\s*\{[^}]*width:\s*100%/s);
});

test("chronometer.css define estados de display y danger, y los banners viven en style.css", () => {
  const css = read("css/chronometer.css");
  const globalCss = read("css/style.css");

  /* Variables y animaciones de estado en displays (edicion manual del usuario en chronometer.css;
     keyframes globales en style.css resueltos en cada contenedor). */
  assert.match(css, /--chronometer-green:\s*#00ff26/);
  assert.match(css, /--chronometer-green-dark:\s*#004b6e/);
  assert.match(css, /--chronometer-red:\s*#e32626/);
  assert.match(css, /--chronometer-red-dark:\s*#b11800/);
  assert.match(css, /\.chronometer-display-timer\.is-completed\s*\{[^}]*animation:\s*uxm-chronometer-completed\s+1\.8s\s+ease-in-out\s+infinite/s);
  assert.match(css, /\.chronometer-display-alarm\.is-alarm-finished\s*\{[^}]*animation:\s*uxm-chronometer-alarm-finished\s+1\.8s\s+ease-in-out\s+infinite/s);

  /* Cierre por clic solo con .is-dismissible (nunca acoplado a is-completed/is-alarm-finished). */
  assert.match(css, /\.chronometer-display-timer\.is-dismissible,\s*\.chronometer-display-alarm\.is-dismissible\s*\{[^}]*cursor:\s*pointer/s);
  assert.doesNotMatch(css, /is-alarm-finished\s*\{[^}]*cursor:\s*pointer/s);
  assert.doesNotMatch(css, /is-completed\s*\{[^}]*cursor:\s*pointer/s);

  /* Etiqueta de grupo dentro del header de la tarjeta (tanto alarma como temporizador), sin margen inferior. */
  assert.match(css, /\.chronometer-group-label\s*\{[^}]*margin:\s*0[^}]*color:\s*var\(--muted\)/s);
  assert.doesNotMatch(css, /\.chronometer-group-label\s*\{[^}]*margin:\s*0 0/s);

  /* Los selectores y @keyframes de banner se han trasladado a style.css sin duplicarse. */
  assert.doesNotMatch(css, /\.chronometer-banner/, "chronometer.css ya no duplica reglas de banner");
  assert.doesNotMatch(css, /@keyframes\s+uxm-chronometer/, "los keyframes viven una sola vez en style.css");

  assert.match(globalCss, /@keyframes uxm-chronometer-completed\s*\{\s*0%,\s*49\.99%\s*\{[^}]*background-color:\s*var\(--chronometer-green\)[^}]*color:\s*var\(--chronometer-green-dark\)[^}]*\}\s*50%,\s*100%\s*\{[^}]*background-color:\s*var\(--chronometer-green-dark\)[^}]*color:\s*#fff/s);
  assert.match(globalCss, /@keyframes uxm-chronometer-alarm-finished\s*\{\s*0%,\s*100%\s*\{[^}]*background-color:\s*var\(--chronometer-red\)[^}]*color:\s*#fff[^}]*\}\s*50%\s*\{[^}]*background-color:\s*var\(--chronometer-red-dark\)/s);

  assert.match(globalCss, /\.chronometer-banners\s*\{[^}]*--chronometer-sky:\s*#1e96e0[^}]*--chronometer-green:\s*#38b54a[^}]*--chronometer-red:\s*#e32626/s);
  assert.match(globalCss, /\.chronometer-banner-item\s*\{[^}]*position:\s*fixed[^}]*height:\s*32px[^}]*z-index:\s*35[^}]*pointer-events:\s*none/s);
  assert.match(globalCss, /\.chronometer-banner-item\[hidden\]\s*\{[^}]*display:\s*none/);
  assert.match(globalCss, /\.chronometer-banner-item\.is-completed\s*\{[^}]*animation:\s*uxm-chronometer-completed\s+1\.8s\s+ease-in-out\s+infinite/s);
  assert.match(globalCss, /\.chronometer-banner-item\.is-alarm-finished\s*\{[^}]*animation:\s*uxm-chronometer-alarm-finished\s+1\.8s\s+ease-in-out\s+infinite/s);
  assert.match(globalCss, /\.chronometer-banner-item\.is-dismissible\s*\{[^}]*pointer-events:\s*auto;\s*cursor:\s*pointer/s);

  const bannerBlock = globalCss.slice(globalCss.indexOf(".chronometer-banners {"));
  assert.doesNotMatch(bannerBlock, /:root\s*\{/, "el bloque global de banners no toca :root");
  assert.doesNotMatch(bannerBlock, /100vw/);

  const mobile = bannerBlock.slice(bannerBlock.indexOf("@media (max-width: 640px)"));
  assert.match(mobile, /\.chronometer-banner-item\s*\{[^}]*font-size:\s*12px/s);

  const reduced = bannerBlock.slice(bannerBlock.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced, /\.chronometer-banner-item\.is-completed[^}]*animation:\s*none/s);

  assert.match(css, /\.chronometer-card \.chronometer-start-btn\.is-danger\s*\{[^}]*background-color:\s*var\(--alert\)[^}]*color:\s*#fff/s);
  assert.match(css, /\.chronometer-card \.chronometer-start-btn\.is-danger:hover[^}]*\{[^}]*background-color:\s*#b41414/);

  assert.match(css, /\.chronometer-card-actions\s*\{[^}]*display:\s*flex[^}]*justify-content:\s*space-between[^}]*align-items:\s*center[^}]*gap:\s*12px/s);
  assert.match(css, /\.chronometer-reason-field\s*\{[^}]*margin:\s*0 0 12px[^}]*display:\s*inline-flex[^}]*flex:\s*1 1 auto[^}]*min-width:\s*0/s);
  assert.match(css, /\.chronometer-reason-label\s*\{[^}]*display:\s*block/);
  assert.match(css, /\.chronometer-start-btn\s*\{[^}]*margin:\s*0 0 12px[^}]*flex-shrink:\s*0[^}]*min-width:\s*120px[^}]*min-height:\s*38px[^}]*padding:\s*8px 20px[^}]*background-color:\s*#fff[^}]*color:\s*var\(--primary-btn\)[^}]*border-radius:\s*var\(--button-radius\)/s);
  const btnBlock = css.match(/\.chronometer-start-btn\s*\{([^}]*)\}/)[1];
  assert.doesNotMatch(btnBlock, /display:\s*inline-flex/, "start-btn sigue el bloque dado sin display inline-flex");

  const pageMobile = css.slice(css.indexOf("@media (max-width: 640px)"));
  assert.match(pageMobile, /min-height:\s*var\(--touch-target\)/);
  assert.match(pageMobile, /font-size:\s*16px/);
  assert.match(pageMobile, /\.chronometer-card-actions\s*\{[^}]*flex-direction:\s*column[^}]*align-items:\s*stretch/s);
  assert.match(pageMobile, /\.chronometer-reason-field\s*\{[^}]*width:\s*100%[^}]*margin:\s*0/s);
  assert.match(pageMobile, /\.chronometer-start-btn\s*\{[^}]*width:\s*100%[^}]*margin:\s*0/s);

  const pageReduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(pageReduced, /animation:\s*none/);
  assert.match(pageReduced, /transition:\s*none/);
});

test("style.css declara la regla global de opciones select con hover escarlata del proyecto", () => {
  const globalCss = read("css/style.css");
  const start = globalCss.indexOf("/* ---------- Regla global: fondo base y hover escarlata en opciones de <select> ---------- */");
  assert.ok(start !== -1, "existe bloque global de select option en style.css");
  const block = globalCss.slice(start);
  assert.doesNotMatch(block, /:root\s*\{/, "no modifica :root");
  assert.match(block, /select option\s*\{\s*background-color:\s*#fff;\s*color:\s*var\(--text\);\s*\}/);
  assert.match(block, /select option:hover\s*\{\s*background-color:\s*var\(--scarlet\);\s*color:\s*#fff;\s*\}/);
  assert.match(globalCss, /--scarlet:\s*#ff2400/, "el token global --scarlet es #ff2400");
});

test("chronometer.css estiliza la barra de avisos encapsulada, tactil y apilada en movil", () => {
  const css = read("css/chronometer.css");
  assert.match(css, /\.chronometer-alerts-bar\s*\{[^}]*display:\s*flex[^}]*background-color:\s*var\(--panel\)/s);
  assert.match(css, /\.chronometer-alerts-status\s*\{[^}]*margin:\s*0[^}]*color:\s*var\(--muted\)/s);
  assert.match(css, /\.chronometer-enable-notify-btn,\s*\.chronometer-sound-toggle\s*\{[^}]*min-height:\s*var\(--touch-target\)/s);
  assert.match(css, /\.chronometer-sound-toggle\.is-muted\s*\{/);
  assert.match(css, /\.chronometer-enable-notify-btn\[hidden\]\s*\{\s*display:\s*none/);

  const mobile = css.slice(css.indexOf("@media (max-width: 640px)"), css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(mobile, /\.chronometer-alerts-bar\s*\{[^}]*flex-direction:\s*column[^}]*align-items:\s*stretch/s);
  assert.match(mobile, /\.chronometer-enable-notify-btn,\s*\.chronometer-sound-toggle\s*\{[^}]*width:\s*100%/s);

  const js = read("js/chronometer.js");
  assert.match(js, /sectionEl\.insertBefore\(bar, sectionEl\.firstChild\)/, "la barra se inserta en #toolsTimeSection, fuera de las tarjetas");
  assert.match(js, /function buildAlertsBar\(\)\s*\{\s*if \(!hasChronometerPage \|\| alertsBarRefs\) return;/);
});

test("docs/core/project-rules.md documenta avisos 8 bits, toast, permisos y ediciones manuales", () => {
  const doc = read("docs/core/project-rules.md");
  assert.ok(doc.includes("### Avisos sonoros 8 bits y toast nativo de 5 minutos (solo Alarmas A1/A2)"));
  assert.ok(doc.includes('"FINALIZADO"') && doc.includes("`+ FINALIZADO`"));
  assert.ok(doc.includes("chronometerAlarmAlertTitle"));
  assert.ok(doc.includes("isCuePatchFresh"));
  assert.ok(doc.includes("border-bottom: 1px solid #29a5ff"), "registra el borde manual vigente de los banners");
  assert.ok(doc.includes("`sw.js`"));
});

test("buildSlotCard genera la estructura unificada con badges A/T, label en header y fila de acciones", () => {
  const js = read("js/chronometer.js");
  const start = js.indexOf("function buildSlotCard(slot) {");
  const end = js.indexOf("function attachDismissHandlers(el, slot)", start);
  assert.ok(start !== -1 && end > start, "existe buildSlotCard");
  const block = js.slice(start, end);

  assert.match(block, /groupLabel\.textContent = isAlarm\s*\?\s*\(T\.chronometerActivationTimeLabel \|\| "Hora de Activación"\)\s*:\s*\(T\.chronometerCountdownLabel \|\| "Cuenta Regresiva"\)/, "label de grupo distinto en alarma y temporizador");
  assert.match(block, /badge\.textContent = \(isAlarm \? "A" : "T"\) \+ \(slot\.index \+ 1\)/, "badges A1/A2 y T1/T2/T3");
  const headerPos = block.indexOf("card.appendChild(header)");
  const groupInHeader = block.indexOf("header.appendChild(groupLabel)");
  const badgeInHeader = block.indexOf("header.appendChild(badge)");
  assert.ok(groupInHeader !== -1 && badgeInHeader > groupInHeader && headerPos > badgeInHeader, "groupLabel y badge dentro del header en ese orden");

  assert.match(block, /if \(isAlarm\)\s*\{\s*\/\*[^]*?timeBlock\.appendChild\(timeGroup\);\s*card\.appendChild\(timeBlock\);\s*\}\s*else\s*\{\s*card\.appendChild\(timeGroup\);/, "alarm con time-block y timer con time-group directo");
  assert.ok(block.includes('timeGroup.setAttribute("role", "group");') && block.includes('timeGroup.setAttribute("aria-labelledby", groupLabel.id)'), "grupo accesible de alarma enlazado al label del header");

  const reasonLabelInCard = block.indexOf("card.appendChild(reasonLabel)");
  const reasonFieldOnlySelect = block.indexOf("reasonField.appendChild(select)");
  const actionsPos = block.indexOf("var actions = document.createElement(\"div\")");
  assert.ok(reasonLabelInCard !== -1 && reasonLabelInCard < actionsPos, "label Motivo directo en la tarjeta encima de card-actions");
  assert.equal(block.indexOf("reasonField.appendChild(reasonLabel)"), -1, "el label Motivo ya no va dentro de reason-field");
  const actionsReasonPos = block.indexOf("actions.appendChild(reasonField)");
  const actionsBtnPos = block.indexOf("actions.appendChild(startBtn)");
  assert.ok(actionsPos > reasonFieldOnlySelect && actionsReasonPos > actionsPos && actionsBtnPos > actionsReasonPos, "reason-field y boton directos en card-actions en ese orden");

  assert.match(js, /timeText = formatAlarmExtraText\(extraAlarmRemainingSeconds\(slot\.endAtMs, now\), T\.chronometerExtraFinished \|\| "TERMINADO"\)/, "renderAll usa formatAlarmExtraText con i18n del nucleo");
});

test("chronometer.js solo hace fetch local en la pagina Chronometer y no usa secretos ni innerHTML", () => {
  const js = read("js/chronometer.js");
  assert.doesNotMatch(js, /https?:\/\//, "sin URLs externas en el script propio");
  assert.doesNotMatch(js, /XMLHttpRequest/);
  assert.doesNotMatch(js, /sb_secret_/);
  assert.doesNotMatch(js, /innerHTML/, "los nombres del diccionario solo se insertan con textContent");

  const fetchCalls = js.match(/\bfetch\s*\(/g) || [];
  assert.equal(fetchCalls.length, 1, "solo una llamada fetch local");
  assert.match(js, /window\.fetch\(PLAYERS_DICTIONARY_URL,\s*\{\s*cache:\s*"no-cache"\s*\}\)/);
  assert.match(js, /if \(hasChronometerPage\) loadPlayerDictionary\(\);/, "el diccionario solo se pide cuando estamos en la pagina Chronometer");
  assert.match(js, /if \(hasChronometerPage\) buildSlotCard\(slots\[i\]\);/, "las tarjetas y displays solo se construyen en la pagina Chronometer");
  assert.match(js, /addEventListener\("storage"/, "sincroniza banners entre pestañas via evento storage");
  assert.match(js, /nextLocalActivationTimestamp\(alarmParts, now\)/, "Iniciar en alarma calcula endAtMs desde la Hora de Activacion");
  assert.match(js, /!canDismissSlot\(slot\.kind, slot\.endAtMs, Date\.now\(\)\)/, "dismissIfDone aplica la regla canDismissSlot");

  const C = loadPureCore();
  assert.ok(C.PLAYERS_DICTIONARY_URL.startsWith("../db/"), "la peticion apunta a un JSON local en db/");

  assert.match(js, /addEventListener\("wheel"/);
  assert.match(js, /document\.activeElement !== input/, "la rueda solo ajusta cuando el campo tiene foco");
  assert.match(js, /evt\.preventDefault\(\)/);
  assert.match(js, /passive:\s*false/);
});

test("chronometer.js conserva memoria con localStorage bloqueado y guarda fusionando por ranura", () => {
  const js = read("js/chronometer.js");
  /* readStoredRaw distingue error/bloqueo (undefined) de ausencia de clave (null). */
  assert.match(js, /function readStoredRaw\(\)\s*\{\s*try\s*\{\s*if \(!window\.localStorage\) return undefined;[\s\S]*?\}\s*catch \(error\) \{\s*return undefined;\s*\}/);
  /* Ni storage ni visibilitychange aplican un null provocado por bloqueo borrando memoria. */
  assert.match(js, /function syncFromStorage\(\)\s*\{\s*var raw = readStoredRaw\(\);\s*if \(raw === undefined\) return;/);
  assert.match(js, /addEventListener\("storage", function \(evt\) \{\s*if \(evt\.key !== STORAGE_KEY && evt\.key !== null\) return;\s*syncFromStorage\(\);/);
  assert.match(js, /document\.addEventListener\("visibilitychange", function \(\) \{\s*if \(!document\.hidden\) syncFromStorage\(\);/);
  /* Guardado fusionado por ranura: no reescribe las demas ranuras ni playerId desde memoria potencialmente vieja. */
  assert.match(js, /function saveState\(changedSlotId\)[\s\S]*?if \(slot\.id === changedSlotId \|\| !storedClean\)[\s\S]*?storedClean\.slots\[slot\.id\]/);
  assert.match(js, /storedClean && changedSlotId !== "playerId" \? storedClean\.playerId : selectedPlayerId/);
  assert.match(js, /saveState\("playerId"\)/);
  assert.match(js, /saveState\(slot\.id\)/);
  /* Respaldo de foco por teclado fuera de Chronometer y placeholder visible mientras carga el select. */
  assert.match(js, /else if \(fromKeyboard\)\s*\{\s*var navToggle = byId\("navToggle"\);/);
  assert.match(js, /if \(playerSelect\.selectedIndex < 0\) playerSelect\.selectedIndex = 0;/);
});

/* ---------- Contrato i18n y unicode ---------- */

const CORE_BANNER_KEYS = ["navChronometer", "chronometerCompleted", "chronometerExtraFinished", "chronometerAlarmAlertTitle", "chronometerTimerReasons", "chronometerAlarmReasons"];

function pageOwnKeys(I18N, coreI18n, lang) {
  const coreKeys = new Set(Object.keys(coreI18n[lang]));
  return Object.keys(I18N[lang]).filter((key) => !coreKeys.has(key)).sort();
}

test("i18n de Chronometer cubre los 12 idiomas sin alterar name ni duplicar claves del nucleo", () => {
  const { I18N, coreI18n, coreNames } = loadChronometerI18n();
  assert.deepEqual(Object.keys(I18N).sort(), [...LANGUAGES].sort());

  const ownKeys = pageOwnKeys(I18N, coreI18n, "es");
  const expectedOwnKeys = [
    "chronometerActivationTimeLabel", "chronometerAlarmsTitle", "chronometerCancel", "chronometerCountdownLabel", "chronometerHoursLabel",
    "chronometerMinutesLabel", "chronometerPlayerLabel", "chronometerPlayerPlaceholder", "chronometerReasonLabel",
    "chronometerSecondsLabel", "chronometerStart", "chronometerTimersTitle", "pageChronometerLead", "pageChronometerTitle",
    "toolsTimeBuildMessage", "toolsTimeBuildTitle",
    "chronometerEnableNotifyBtn", "chronometerNotifyStatusActive", "chronometerNotifyStatusBlocked",
    "chronometerNotifyStatusPending", "chronometerSoundOff", "chronometerSoundOn"
  ].sort();
  assert.deepEqual(ownKeys, expectedOwnKeys, "las claves propias viven solo en el i18n de Chronometer");

  for (const lang of LANGUAGES) {
    assert.equal(I18N[lang].name, coreNames[lang], `${lang} conserva su name del nucleo`);
    assert.deepEqual(pageOwnKeys(I18N, coreI18n, lang), ownKeys, `${lang} tiene exactamente las mismas claves propias que es`);
    for (const key of ownKeys) {
      assert.equal(typeof I18N[lang][key], "string", `${lang}/${key}`);
      assert.ok(I18N[lang][key].length > 0, `${lang}/${key} no vacio`);
    }
    for (const key of CORE_BANNER_KEYS) {
      assert.ok(coreI18n[lang][key] !== undefined, `${lang}/${key} existe en el nucleo`);
      assert.equal(typeof coreI18n[lang][key], typeof I18N[lang][key], `${lang}/${key} no altera el tipo del nucleo`);
      assert.deepEqual(plain(I18N[lang][key]), plain(coreI18n[lang][key]), `${lang}/${key} procede del nucleo`);
    }
    assert.equal(typeof coreI18n[lang].navChronometer, "string");
    assert.ok(coreI18n[lang].navChronometer.length > 0);
    assert.deepEqual(Object.keys(coreI18n[lang].chronometerTimerReasons), Object.keys(coreI18n.es.chronometerTimerReasons));
    assert.deepEqual(Object.keys(coreI18n[lang].chronometerAlarmReasons), Object.keys(coreI18n.es.chronometerAlarmReasons));
  }
});

test("los textos manuales espanoles y los motivos exactos se conservan literalmente", () => {
  const { I18N } = loadChronometerI18n();
  const es = I18N.es;
  assert.equal(es.pageChronometerTitle, "Chronometer");
  assert.equal(es.navChronometer, "Chronometer");
  assert.equal(es.chronometerActivationTimeLabel, "Hora de Activación");
  assert.equal(es.chronometerCountdownLabel, "Cuenta Regresiva");
  assert.equal(es.chronometerExtraFinished, "FINALIZADO");
  assert.equal(loadPureCore().formatAlarmExtraText(0, es.chronometerExtraFinished), "+ FINALIZADO");
  assert.equal(es.toolsTimeBuildTitle, "Herramientas");
  assert.equal(es.toolsTimeBuildMessage, "Selecciona los tiempos programados que te asignaron por ministerio, para contar con una alerta visual mejorada y no pierdas tus valiosos 5 minutos de bono de aceleración");
  assert.equal(es.chronometerStart, "Iniciar");
  assert.equal(es.chronometerCancel, "Cancelar");
  assert.equal(es.chronometerCompleted, "COMPLETADO");
  assert.deepEqual(plain(es.chronometerTimerReasons), {
    opsSecPersonal: "OpsSec Personal",
    opsSecAllianceHelp: "Ayuda OpsSec Alianza",
    caravanRegular: "Caravana Regular",
    caravanCommercial: "Caravana Comercial"
  });
  assert.deepEqual(plain(es.chronometerAlarmReasons), {
    bonus50Construction: "Bono 50% Construcción",
    bonus50Research: "Bono 50% Investigación",
    bonus25Soldiers: "Bono 25% Soldados",
    bonus100Production: "Bono 100% Producción",
    bonus60Multiple: "Bono 60% Multiple"
  });
  assert.equal(new Set(Object.values(es.chronometerAlarmReasons)).size, 5, "los 5 motivos de alarma son distintos");
});

test("todos los idiomas conservan marcadores de cantidad y porcentajes de los motivos", () => {
  const { I18N } = loadChronometerI18n();
  const percentByKey = {
    bonus50Construction: "50%",
    bonus50Research: "50%",
    bonus25Soldiers: "25%",
    bonus100Production: "100%",
    bonus60Multiple: "60%"
  };

  for (const lang of LANGUAGES) {
    assert.ok(I18N[lang].chronometerAlarmsTitle.includes("2"), `${lang} título de Alarmas indica (2)`);
    assert.ok(I18N[lang].chronometerTimersTitle.includes("3"), `${lang} título de Temporizadores indica (3)`);
    for (const [key, token] of Object.entries(percentByKey)) {
      assert.ok(I18N[lang].chronometerAlarmReasons[key].includes(token), `${lang}/${key} conserva ${token}`);
    }
  }
});

test("los i18n de nucleo y Chronometer respetan UTF-8 y las reglas de alfabetos por idioma", () => {
  for (const rel of ["js/i18n.js", "js/i18n/chronometer/i18n.js"]) {
    const raw = fs.readFileSync(path.join(root, rel));
    const text = raw.toString("utf8");
    assert.ok(Buffer.from(text, "utf8").equals(raw), rel + " UTF-8 canonico");
    assert.ok(!text.includes("\uFFFD"));
    assert.doesNotMatch(text, /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/);
    for (const mojibake of ["â€", "Ã©", "Ã¡", "Ã³", "Ãº", "Â "]) assert.ok(!text.includes(mojibake), mojibake);
  }

  const { I18N, coreI18n } = loadChronometerI18n();
  const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  const kana = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
  const cyrillic = /\p{Script=Cyrillic}/u;

  for (const lang of LANGUAGES) {
    const ownPayload = {};
    for (const key of pageOwnKeys(I18N, coreI18n, lang)) ownPayload[key] = I18N[lang][key];
    const bannerPayload = {
      navChronometer: coreI18n[lang].navChronometer,
      chronometerCompleted: coreI18n[lang].chronometerCompleted,
      chronometerExtraFinished: coreI18n[lang].chronometerExtraFinished,
      chronometerTimerReasons: coreI18n[lang].chronometerTimerReasons,
      chronometerAlarmReasons: coreI18n[lang].chronometerAlarmReasons
    };

    for (const value of [...collectStrings(ownPayload), ...collectStrings(bannerPayload)]) {
      if (lang !== "ja" && lang !== "zh") assert.doesNotMatch(value, cjk, `${lang} sin CJK: ${value}`);
      if (lang !== "ru" && lang !== "uk") assert.doesNotMatch(value, cyrillic, `${lang} sin cirilico: ${value}`);
      if (lang === "zh") assert.doesNotMatch(value, kana, `zh sin kana: ${value}`);
      if (lang === "pl") assert.doesNotMatch(value, cjk, `pl sin CJK: ${value}`);
      if (lang === "uk") assert.doesNotMatch(value, /[ыЫэЭёЁъЪ]/, `uk sin letras exclusivas rusas: ${value}`);
      if (lang === "ru" || lang === "uk") {
        assert.doesNotMatch(value, /[A-Za-z]{3,}/, `${lang} textos en cirilico sin palabras latinas: ${value}`);
        assert.match(value, cyrillic, `${lang} contiene cirilico: ${value}`);
      }
    }
  }

  assert.ok(I18N.ja.pageChronometerLead && kana.test(I18N.ja.pageChronometerLead));
  assert.notEqual(I18N.uk.toolsTimeBuildMessage, I18N.ru.toolsTimeBuildMessage);
  assert.notEqual(I18N.uk.chronometerCompleted, I18N.ru.chronometerCompleted);
  assert.notEqual(I18N.uk.chronometerTimerReasons.opsSecPersonal, I18N.ru.chronometerTimerReasons.opsSecPersonal);
});
