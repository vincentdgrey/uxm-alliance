/* Traducciones propias de Chronometer. Amplian el nucleo comun de window.I18N. */
(function () {
  "use strict";

  var texts = {
    es: {
      pageChronometerLead: "Programa tus temporizadores personales y las alarmas de los bonos de ministerio para aprovechar al máximo tus 5 minutos de bono de aceleración.",
      toolsTimeBuildTitle: "Herramientas",
      toolsTimeBuildMessage: "Selecciona los tiempos programados que te asignaron por ministerio, para contar con una alerta visual mejorada y no pierdas tus valiosos 5 minutos de bono de aceleración",
      chronometerAlarmsTitle: "Alarmas (2)",
      chronometerTimersTitle: "Temporizadores (3)",
      chronometerPlayerLabel: "Jugador",
      chronometerPlayerPlaceholder: "Nombre del jugador",
      chronometerHoursLabel: "Hora",
      chronometerMinutesLabel: "Minuto",
      chronometerSecondsLabel: "Segundo",
      chronometerReasonLabel: "Motivo",
      chronometerStart: "Iniciar",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Personal",
        opsSecAllianceHelp: "Ayuda OpsSec Alianza",
        caravanRegular: "Caravana Regular",
        caravanCommercial: "Caravana Comercial"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "Bono 50% Construcción",
        bonus50Research: "Bono 50% Investigación",
        bonus25Soldiers: "Bono 25% Soldados",
        bonus100Production: "Bono 100% Producción",
        bonus60Multiple: "Bono 60% Multiple"
      }
    },
    en: {
      pageChronometerLead: "Schedule your personal timers and ministry bonus alarms to make the most of your 5-minute speedup bonus.",
      toolsTimeBuildTitle: "Tools",
      toolsTimeBuildMessage: "Select the scheduled times assigned to you by ministry to get an enhanced visual alert and not lose your valuable 5 minutes of speedup bonus",
      chronometerAlarmsTitle: "Alarms (2)",
      chronometerTimersTitle: "Timers (3)",
      chronometerPlayerLabel: "Player",
      chronometerPlayerPlaceholder: "Player name",
      chronometerHoursLabel: "Hour",
      chronometerMinutesLabel: "Minute",
      chronometerSecondsLabel: "Second",
      chronometerReasonLabel: "Reason",
      chronometerStart: "Start",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Personal",
        opsSecAllianceHelp: "OpsSec Alliance Help",
        caravanRegular: "Regular Caravan",
        caravanCommercial: "Commercial Caravan"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "50% Construction Bonus",
        bonus50Research: "50% Research Bonus",
        bonus25Soldiers: "25% Troop Bonus",
        bonus100Production: "100% Production Bonus",
        bonus60Multiple: "60% Multiple Bonus"
      }
    },
    pt: {
      pageChronometerLead: "Programa os teus temporizadores pessoais e os alarmes dos bónus de ministério para aproveitares ao máximo os teus 5 minutos de bónus de aceleração.",
      toolsTimeBuildTitle: "Ferramentas",
      toolsTimeBuildMessage: "Seleciona os tempos programados que te foram atribuídos pelo ministério para teres um alerta visual melhorado e não perderes os teus valiosos 5 minutos de bónus de aceleração",
      chronometerAlarmsTitle: "Alarmes (2)",
      chronometerTimersTitle: "Temporizadores (3)",
      chronometerPlayerLabel: "Jogador",
      chronometerPlayerPlaceholder: "Nome do jogador",
      chronometerHoursLabel: "Hora",
      chronometerMinutesLabel: "Minuto",
      chronometerSecondsLabel: "Segundo",
      chronometerReasonLabel: "Motivo",
      chronometerStart: "Iniciar",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Pessoal",
        opsSecAllianceHelp: "Ajuda OpsSec Aliança",
        caravanRegular: "Caravana Regular",
        caravanCommercial: "Caravana Comercial"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "Bónus 50% Construção",
        bonus50Research: "Bónus 50% Investigação",
        bonus25Soldiers: "Bónus 25% Soldados",
        bonus100Production: "Bónus 100% Produção",
        bonus60Multiple: "Bónus 60% Múltiplo"
      }
    },
    it: {
      pageChronometerLead: "Programma i tuoi timer personali e gli allarmi dei bonus ministeriali per sfruttare al massimo i tuoi 5 minuti di bonus accelerazione.",
      toolsTimeBuildTitle: "Strumenti",
      toolsTimeBuildMessage: "Seleziona i tempi programmati assegnati dal ministero per avere un avviso visivo migliorato e non perdere i tuoi preziosi 5 minuti di bonus di accelerazione",
      chronometerAlarmsTitle: "Allarmi (2)",
      chronometerTimersTitle: "Timer (3)",
      chronometerPlayerLabel: "Giocatore",
      chronometerPlayerPlaceholder: "Nome del giocatore",
      chronometerHoursLabel: "Ora",
      chronometerMinutesLabel: "Minuto",
      chronometerSecondsLabel: "Secondo",
      chronometerReasonLabel: "Motivo",
      chronometerStart: "Avvia",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Personale",
        opsSecAllianceHelp: "Aiuto OpsSec Alleanza",
        caravanRegular: "Carovana Regolare",
        caravanCommercial: "Carovana Commerciale"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "Bonus 50% Costruzione",
        bonus50Research: "Bonus 50% Ricerca",
        bonus25Soldiers: "Bonus 25% Soldati",
        bonus100Production: "Bonus 100% Produzione",
        bonus60Multiple: "Bonus 60% Multiplo"
      }
    },
    de: {
      pageChronometerLead: "Plane deine persönlichen Timer und die Alarme der Ministerium-Boni, um deine 5 Minuten Beschleunigungsbonus optimal zu nutzen.",
      toolsTimeBuildTitle: "Werkzeuge",
      toolsTimeBuildMessage: "Wähle die dir vom Ministerium zugewiesenen geplanten Zeiten, um einen verbesserten visuellen Alarm zu erhalten und deine wertvollen 5 Minuten Beschleunigungsbonus nicht zu verlieren",
      chronometerAlarmsTitle: "Alarme (2)",
      chronometerTimersTitle: "Timer (3)",
      chronometerPlayerLabel: "Spieler",
      chronometerPlayerPlaceholder: "Spielername",
      chronometerHoursLabel: "Stunde",
      chronometerMinutesLabel: "Minute",
      chronometerSecondsLabel: "Sekunde",
      chronometerReasonLabel: "Grund",
      chronometerStart: "Starten",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Persönlich",
        opsSecAllianceHelp: "OpsSec Allianzhilfe",
        caravanRegular: "Normale Karawane",
        caravanCommercial: "Handelskarawane"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "50% Bau-Bonus",
        bonus50Research: "50% Forschungs-Bonus",
        bonus25Soldiers: "25% Truppen-Bonus",
        bonus100Production: "100% Produktions-Bonus",
        bonus60Multiple: "60% Multi-Bonus"
      }
    },
    fr: {
      pageChronometerLead: "Programme tes minuteurs personnels et les alarmes des bonus de ministère pour profiter au maximum de tes 5 minutes de bonus d'accélération.",
      toolsTimeBuildTitle: "Outils",
      toolsTimeBuildMessage: "Sélectionne les horaires programmés qui te sont attribués par le ministère pour bénéficier d'une alerte visuelle améliorée et ne pas perdre tes précieuses 5 minutes de bonus d'accélération",
      chronometerAlarmsTitle: "Alarmes (2)",
      chronometerTimersTitle: "Minuteurs (3)",
      chronometerPlayerLabel: "Joueur",
      chronometerPlayerPlaceholder: "Nom du joueur",
      chronometerHoursLabel: "Heure",
      chronometerMinutesLabel: "Minute",
      chronometerSecondsLabel: "Seconde",
      chronometerReasonLabel: "Motif",
      chronometerStart: "Démarrer",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Personnel",
        opsSecAllianceHelp: "Aide OpsSec Alliance",
        caravanRegular: "Caravane Régulière",
        caravanCommercial: "Caravane Commerciale"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "Bonus 50% Construction",
        bonus50Research: "Bonus 50% Recherche",
        bonus25Soldiers: "Bonus 25% Soldats",
        bonus100Production: "Bonus 100% Production",
        bonus60Multiple: "Bonus 60% Multiple"
      }
    },
    ja: {
      pageChronometerLead: "個人タイマーと省庁ボーナスのアラームを設定して、5分間の加速ボーナスを最大限に活用しましょう。",
      toolsTimeBuildTitle: "ツール",
      toolsTimeBuildMessage: "省庁から割り当てられた予定時刻を選択して、強化された視覚アラートで貴重な5分間の加速ボーナスを逃さないようにしましょう",
      chronometerAlarmsTitle: "アラーム (2)",
      chronometerTimersTitle: "タイマー (3)",
      chronometerPlayerLabel: "プレイヤー",
      chronometerPlayerPlaceholder: "プレイヤー名",
      chronometerHoursLabel: "時間",
      chronometerMinutesLabel: "分",
      chronometerSecondsLabel: "秒",
      chronometerReasonLabel: "用途",
      chronometerStart: "開始",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec 個人",
        opsSecAllianceHelp: "OpsSec 同盟支援",
        caravanRegular: "通常キャラバン",
        caravanCommercial: "交易キャラバン"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "ボーナス 50% 建設",
        bonus50Research: "ボーナス 50% 研究",
        bonus25Soldiers: "ボーナス 25% 兵士",
        bonus100Production: "ボーナス 100% 生産",
        bonus60Multiple: "ボーナス 60% 複合"
      }
    },
    ru: {
      pageChronometerLead: "Настрой личные таймеры и сигналы бонусов министерства, чтобы максимально использовать свои 5 минут бонуса ускорения.",
      toolsTimeBuildTitle: "Инструменты",
      toolsTimeBuildMessage: "Выбери запланированное время, назначенное тебе министерством, чтобы получить улучшенное визуальное оповещение и не потерять свои ценные 5 минут бонуса ускорения",
      chronometerAlarmsTitle: "Сигналы (2)",
      chronometerTimersTitle: "Таймеры (3)",
      chronometerPlayerLabel: "Игрок",
      chronometerPlayerPlaceholder: "Имя игрока",
      chronometerHoursLabel: "Часы",
      chronometerMinutesLabel: "Минуты",
      chronometerSecondsLabel: "Секунды",
      chronometerReasonLabel: "Цель",
      chronometerStart: "Запустить",
      chronometerTimerReasons: {
        opsSecPersonal: "Личная ОпсСек",
        opsSecAllianceHelp: "Помощь альянсу ОпсСек",
        caravanRegular: "Обычный караван",
        caravanCommercial: "Торговый караван"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "Бонус 50% к строительству",
        bonus50Research: "Бонус 50% к исследованиям",
        bonus25Soldiers: "Бонус 25% к солдатам",
        bonus100Production: "Бонус 100% к производству",
        bonus60Multiple: "Бонус 60% ко всему"
      }
    },
    zh: {
      pageChronometerLead: "设置个人计时器和部门加成闹钟，充分利用宝贵的5分钟加速加成。",
      toolsTimeBuildTitle: "工具",
      toolsTimeBuildMessage: "选择部门为你分配的计划时间，以获得更好的视觉提醒，不错过宝贵的5分钟加速加成",
      chronometerAlarmsTitle: "闹钟 (2)",
      chronometerTimersTitle: "计时器 (3)",
      chronometerPlayerLabel: "玩家",
      chronometerPlayerPlaceholder: "玩家名称",
      chronometerHoursLabel: "小时",
      chronometerMinutesLabel: "分钟",
      chronometerSecondsLabel: "秒",
      chronometerReasonLabel: "用途",
      chronometerStart: "开始",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec 个人",
        opsSecAllianceHelp: "OpsSec 联盟援助",
        caravanRegular: "普通商队",
        caravanCommercial: "商业商队"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "50% 建造加成",
        bonus50Research: "50% 研究加成",
        bonus25Soldiers: "25% 士兵加成",
        bonus100Production: "100% 生产加成",
        bonus60Multiple: "60% 多重加成"
      }
    },
    tr: {
      pageChronometerLead: "Kişisel zamanlayıcılarını ve bakanlık bonus alarmlarını programlayarak 5 dakikalık hızlandırma bonusunu en iyi şekilde değerlendir.",
      toolsTimeBuildTitle: "Araçlar",
      toolsTimeBuildMessage: "Gelişmiş bir görsel uyarı almak ve değerli 5 dakikalık hızlandırma bonusunu kaçırmamak için bakanlık tarafından sana atanan planlanmış süreleri seç",
      chronometerAlarmsTitle: "Alarmlar (2)",
      chronometerTimersTitle: "Zamanlayıcılar (3)",
      chronometerPlayerLabel: "Oyuncu",
      chronometerPlayerPlaceholder: "Oyuncu adı",
      chronometerHoursLabel: "Saat",
      chronometerMinutesLabel: "Dakika",
      chronometerSecondsLabel: "Saniye",
      chronometerReasonLabel: "Amaç",
      chronometerStart: "Başlat",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Kişisel",
        opsSecAllianceHelp: "OpsSec İttifak Yardımı",
        caravanRegular: "Normal Kervan",
        caravanCommercial: "Ticari Kervan"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "50% İnşaat Bonusu",
        bonus50Research: "50% Araştırma Bonusu",
        bonus25Soldiers: "25% Asker Bonusu",
        bonus100Production: "100% Üretim Bonusu",
        bonus60Multiple: "60% Çoklu Bonus"
      }
    },
    pl: {
      pageChronometerLead: "Zaplanuj osobiste minutniki i alarmy bonusów ministerstwa, aby w pełni wykorzystać 5 minut bonusu przyspieszenia.",
      toolsTimeBuildTitle: "Narzędzia",
      toolsTimeBuildMessage: "Wybierz zaplanowane terminy przydzielone ci przez ministerstwo, aby otrzymać lepsze powiadomienie wizualne i nie stracić cennych 5 minut bonusu przyspieszenia",
      chronometerAlarmsTitle: "Alarmy (2)",
      chronometerTimersTitle: "Minutniki (3)",
      chronometerPlayerLabel: "Gracz",
      chronometerPlayerPlaceholder: "Nazwa gracza",
      chronometerHoursLabel: "Godzina",
      chronometerMinutesLabel: "Minuta",
      chronometerSecondsLabel: "Sekunda",
      chronometerReasonLabel: "Cel",
      chronometerStart: "Uruchom",
      chronometerTimerReasons: {
        opsSecPersonal: "OpsSec Osobiste",
        opsSecAllianceHelp: "Pomoc OpsSec dla Sojuszu",
        caravanRegular: "Zwykła Karawana",
        caravanCommercial: "Karawana Handlowa"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "Bonus 50% Budowa",
        bonus50Research: "Bonus 50% Badania",
        bonus25Soldiers: "Bonus 25% Żołnierze",
        bonus100Production: "Bonus 100% Produkcja",
        bonus60Multiple: "Bonus 60% Wielokrotny"
      }
    },
    uk: {
      pageChronometerLead: "Налаштуй особисті таймери та сигнали бонусів міністерства, щоб максимально використати свої 5 хвилин бонусу прискорення.",
      toolsTimeBuildTitle: "Інструменти",
      toolsTimeBuildMessage: "Обери запланований час, призначений тобі міністерством, щоб отримати покращене візуальне сповіщення й не втратити свої цінні 5 хвилин бонусу прискорення",
      chronometerAlarmsTitle: "Будильники (2)",
      chronometerTimersTitle: "Таймери (3)",
      chronometerPlayerLabel: "Гравець",
      chronometerPlayerPlaceholder: "Ім’я гравця",
      chronometerHoursLabel: "Години",
      chronometerMinutesLabel: "Хвилини",
      chronometerSecondsLabel: "Секунди",
      chronometerReasonLabel: "Мета",
      chronometerStart: "Запустити",
      chronometerTimerReasons: {
        opsSecPersonal: "ОпСек особиста",
        opsSecAllianceHelp: "Допомога альянсу ОпСек",
        caravanRegular: "Звичайний караван",
        caravanCommercial: "Торговий караван"
      },
      chronometerAlarmReasons: {
        bonus50Construction: "Бонус 50% до будівництва",
        bonus50Research: "Бонус 50% до досліджень",
        bonus25Soldiers: "Бонус 25% до солдатів",
        bonus100Production: "Бонус 100% до виробництва",
        bonus60Multiple: "Бонус 60% множинний"
      }
    }
  };

  Object.keys(texts).forEach(function (lang) {
    window.I18N[lang] = Object.assign(window.I18N[lang] || {}, texts[lang]);
  });
})();
