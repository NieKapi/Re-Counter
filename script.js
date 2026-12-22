/* ==========================================================================
   Re:COUNTER — Silnik odliczania zakładu Re:Zero (Sezony I–IV)
   ========================================================================== */

(() => {
  "use strict";

  // =========================================================================
  // KONFIGURACJA ZAKŁADU (łatwa edycja przed wrzuceniem na GitHub Pages)
  // =========================================================================
  // Deadline: 1 stycznia 2027, 00:00:00 (koniec roku 2026)
  const DEADLINE_YEAR = 2026;
  const DEADLINE_DATE = new Date(DEADLINE_YEAR + 1, 0, 1, 0, 0, 0, 0);
  const YEAR_START_DATE = new Date(DEADLINE_YEAR, 0, 1, 0, 0, 0, 0);

  // Domyślny punkt startowy zakładu:
  // 50 = cały Sezon 1 (25 odc.) + cały Sezon 2 (25 odc.) obejrzane (kolega zaczyna Sezon 3 od S3E01 = #51).
  const DEFAULT_WATCHED_UP_TO = 50;

  // Linki nawigacji na GitHub Pages (lokalnie przez file:// automatycznie używają sąsiednich folderów)
  const SITE_LINKS = {
    main: "https://niekapi.github.io/Re-Counter/",
    rankings: "https://niekapi.github.io/Re-list/",
    quiz: "https://niekapi.github.io/Re-Quiz/",
    cut: "https://niekapi.github.io/Re-Cut/",
    if: "https://niekapi.github.io/Re-IF/",
    dle: "https://niekapi.github.io/Re-DLE/"
  };

  // Klucz storage zawiera DEFAULT_WATCHED_UP_TO — dzięki temu po każdej aktualizacji
  // tej liczby w repozytorium każdy odwiedzający od razu zobaczy nowy oficjalny postęp.
  const STORAGE_KEY_WATCHED = `recounter_watched_v${DEFAULT_WATCHED_UP_TO}`;
  const STORAGE_KEY_AUDIO_VOL = "recounter_audio_vol_v1";
  const STORAGE_KEY_AUDIO_PAUSED = "recounter_audio_paused_v1";
  const STORAGE_KEY_AUDIO_TRACK = "recounter_audio_track_v1";
  const STORAGE_KEY_AUDIO_TIME = "recounter_audio_time_v1";
  const STORAGE_KEY_AUDIO_TS = "recounter_audio_ts_v1";
  const STORAGE_KEY_HIDE_SPOILERS = "recounter_hide_spoilers_v1";

  // Zapętlona playlista 5 utworów (po zakończeniu jednego gra kolejny i wraca od nowa)
  const PLAYLIST = [
    { file: "assets/audio/Memento.mp3", title: "Memento", subtitle: "nonoc · Re:Zero S2 ED1" },
    { file: "assets/audio/Greatest_Battle.mp3", title: "Takt of Heroes", subtitle: "Re:Zero Battle OST" },
    { file: "assets/audio/Reweave.mp3", title: "Reweave", subtitle: "Konomi Suzuki · Re:Zero S3 OP" },
    { file: "assets/audio/NOX_LUX.mp3", title: "NOX LUX", subtitle: "MYTH & ROID · Re:Zero S3 ED" },
    { file: "assets/audio/Rondo_of_Love_and_Darkness.mp3", title: "Rondo of Love & Darkness", subtitle: "Kenichiro Suehiro · Re:Zero S1 OST" }
  ];

  // =========================================================================
  // PEŁNA BAZA ODCINKÓW RE:ZERO S1–S4 Z RZECZYWISTYMI DŁUGOŚCIAMI (w sekundach)
  // =========================================================================
  const SEASONS = [
    {
      id: 1,
      roman: "Sezon I",
      short: "S1",
      arc: "Arc 1–3 · Początek",
      year: "2016",
      note: "25 odcinków · Podwójna premiera (49m 30s) oraz wydłużone odcinki 14, 15, 18 i finał 25.",
      episodes: [
        { ep: 1, title: "The End of the Beginning and the Beginning of the End", sec: 49 * 60 + 30, tag: "PREMIERA 50'", tagType: "special" },
        { ep: 2, title: "Reunion with the Witch", sec: 25 * 60 },
        { ep: 3, title: "Starting Life from Zero in Another World", sec: 25 * 60 },
        { ep: 4, title: "The Happy Roswaal Mansion Family", sec: 25 * 60 },
        { ep: 5, title: "The Morning of Our Promise Is Still Distant", sec: 25 * 60 },
        { ep: 6, title: "The Sound of Chains", sec: 25 * 60 },
        { ep: 7, title: "Natsuki Subaru's Restart", sec: 25 * 60 },
        { ep: 8, title: "I Cried, Cried My Lungs Out, and Stopped Crying", sec: 25 * 60 },
        { ep: 9, title: "The Meaning of Courage", sec: 25 * 60 },
        { ep: 10, title: "Fanatical Methods Like a Demon", sec: 25 * 60 },
        { ep: 11, title: "Rem", sec: 25 * 60 },
        { ep: 12, title: "Return to the Capital", sec: 25 * 60 },
        { ep: 13, title: "Self-Proclaimed Knight Natsuki Subaru", sec: 25 * 60 },
        { ep: 14, title: "The Sickness Called Despair", sec: 25 * 60 + 45, tag: "ROZSZERZONY", tagType: "extended" },
        { ep: 15, title: "The Outside of Madness", sec: 26 * 60, tag: "ROZSZERZONY", tagType: "extended" },
        { ep: 16, title: "The Greed of a Pig", sec: 25 * 60 },
        { ep: 17, title: "Disgrace in the Extreme", sec: 25 * 60 },
        { ep: 18, title: "From Zero", sec: 26 * 60, tag: "ROZSZERZONY", tagType: "extended" },
        { ep: 19, title: "Battle Against the White Whale", sec: 25 * 60 },
        { ep: 20, title: "Wilhelm van Astrea", sec: 25 * 60 },
        { ep: 21, title: "A Wager That Defies Despair", sec: 25 * 60 },
        { ep: 22, title: "A Flash of Sloth", sec: 25 * 60 },
        { ep: 23, title: "Nefarious Sloth", sec: 25 * 60 },
        { ep: 24, title: "The Self-Proclaimed Knight and the Greatest Knight", sec: 25 * 60 },
        { ep: 25, title: "That's All This Story Is About", sec: 27 * 60, tag: "FINAŁ 27'", tagType: "extended" }
      ]
    },
    {
      id: 2,
      roman: "Sezon II",
      short: "S2",
      arc: "Arc 4 · Sanktuarium",
      year: "2020–2021",
      note: "25 odcinków · White Fox wycinało OP/ED — Cz. 1 trwa 26–29 min, a wszystkie 12 odcinków Cz. 2 dokładnie 29m 30s.",
      episodes: [
        { ep: 1, group: "Część 1 (odc. 1–13)", title: "Each One's Promise", sec: 29 * 60, tag: "29 MIN", tagType: "extended" },
        { ep: 2, title: "The Next Location", sec: 26 * 60 },
        { ep: 3, title: "The Long-Awaited Reunion", sec: 27 * 60 },
        { ep: 4, title: "Parent and Child", sec: 29 * 60, tag: "29 MIN", tagType: "extended" },
        { ep: 5, title: "A Step Forward", sec: 27 * 60 },
        { ep: 6, title: "The Maiden's Gospel", sec: 26 * 60 },
        { ep: 7, title: "Friend", sec: 26 * 60 },
        { ep: 8, title: "The Value of Life", sec: 26 * 60 },
        { ep: 9, title: "Love Love Love Love Love Love You", sec: 26 * 60 },
        { ep: 10, title: "I Know Hell", sec: 26 * 60 },
        { ep: 11, title: "The Taste of Death", sec: 26 * 60 },
        { ep: 12, title: "The Witches' Tea Party", sec: 27 * 60 },
        { ep: 13, title: "The Sound That Makes You Want to Cry", sec: 27 * 60 },
        { ep: 14, group: "Część 2 (odc. 14–25 · pełne 29m 30s bez OP/ED)", title: "STRAIGHT BET", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 15, title: "Otto Suwen / A Reason to Believe", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 16, title: "Nobody Can Lift a Quain Stone Alone", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 17, title: "A Journey Through Memories", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 18, title: "The Day Betelgeuse Laughed", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 19, title: "The Permafrost of the Great Elior Forest", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 20, title: "The Beginning of the Sanctuary and the Beginning of the Collapse", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 21, title: "Reunion of Roars", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 22, title: "Happiness Reflected on the Water's Surface", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 23, title: "Love Me Down to My Blood and Guts", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 24, title: "CHOOSE ME", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" },
        { ep: 25, title: "Offbeat Steps Under the Moonlight", sec: 29 * 60 + 30, tag: "29:30", tagType: "extended" }
      ]
    },
    {
      id: 3,
      roman: "Sezon III",
      short: "S3",
      arc: "Arc 5 · Priestella",
      year: "2024–2025",
      note: "16 odcinków · Filmowa premiera S3E01 trwa 87 min (slot specjalny 90 min), kolejne 15 odcinków ma standardowe 24 min.",
      episodes: [
        { ep: 1, group: "Attack Arc (odc. 1–8)", title: "Theatrical Malice", sec: 87 * 60, tag: "SPECJALNY 90'", tagType: "special" },
        { ep: 2, title: "Resolution of Ice and Fire", sec: 24 * 60 },
        { ep: 3, title: "Gorgeous Tiger", sec: 24 * 60 },
        { ep: 4, title: "The Operation to Retake City Hall", sec: 24 * 60 },
        { ep: 5, title: "Muddy Stream", sec: 24 * 60 },
        { ep: 6, title: "Conditions of the Knight", sec: 24 * 60 },
        { ep: 7, title: "The Most Recent Hero and the Most Ancient Hero", sec: 24 * 60 },
        { ep: 8, title: "The Person You Will One Day Fall in Love With", sec: 24 * 60 },
        { ep: 9, group: "Counterattack Arc (odc. 9–16)", title: "City Scramble", sec: 24 * 60 },
        { ep: 10, title: "The Crusade Against Greed", sec: 24 * 60 },
        { ep: 11, title: "Liliana Masquerade", sec: 24 * 60 },
        { ep: 12, title: "Regulus Corneas", sec: 24 * 60 },
        { ep: 13, title: "Commend of the Warrior", sec: 24 * 60 },
        { ep: 14, title: "Theresia van Astrea", sec: 24 * 60 },
        { ep: 15, title: "A Repulsive Dinner Banquet", sec: 24 * 60 },
        { ep: 16, title: "Results of the Battle for Priestella", sec: 24 * 60 }
      ]
    },
    {
      id: 4,
      roman: "Sezon IV",
      short: "S4",
      arc: "Arc 6 · Wieża Plejad",
      year: "2026",
      note: "19 odcinków · Loss Arc (11 odc.) + Recapture Arc (8 odc.) ze specjalnym wydłużonym finałem 45 min.",
      episodes: [
        { ep: 1, group: "Loss Arc (odc. 1–11)", title: "The Reason I'm Taking You With Me / Gorgeous Tiger Reloaded", sec: 24 * 60 },
        { ep: 2, title: "Overcome Sand Time", sec: 24 * 60 },
        { ep: 3, title: "The Keeper of the Watchtower", sec: 24 * 60 },
        { ep: 4, title: "The Asterism of the White Starry Sky", sec: 24 * 60 },
        { ep: 5, title: "Stick Swinger", sec: 24 * 60 },
        { ep: 6, title: "Julius Juukulius", sec: 24 * 60 },
        { ep: 7, title: "Walking Out of the Convenience Store and Into a Wondrous World", sec: 24 * 60 },
        { ep: 8, title: "Who Are You?", sec: 24 * 60 },
        { ep: 9, title: "Empty Shell", sec: 24 * 60 },
        { ep: 10, title: "Murder Becomes a Habit", sec: 24 * 60 },
        { ep: 11, title: "Re:Zero − Starting Life in Another World", sec: 24 * 60 },
        { ep: 12, group: "Recapture Arc (odc. 12–19)", title: "Talking About What Awaits", sec: 24 * 60 },
        { ep: 13, title: "On Your Feet", sec: 24 * 60 },
        { ep: 14, title: "Five Obstacles", sec: 24 * 60 },
        { ep: 15, title: "The Earnest Star", sec: 24 * 60 },
        { ep: 16, title: "Natsuki Subaru", sec: 24 * 60 },
        { ep: 17, title: "Good Loser", sec: 24 * 60 },
        { ep: 18, title: "Ram", sec: 24 * 60 },
        { ep: 19, title: "Shaula / Hero", sec: 45 * 60, tag: "FINAŁ 45'", tagType: "special" }
      ]
    }
  ];

  // Spłaszczona lista wszystkich 85 odcinków z globalnym numerem #1..#85
  const ALL_EPISODES = [];
  let runningOverall = 0;
  SEASONS.forEach((season) => {
    season.totalSec = 0;
    season.episodes.forEach((ep) => {
      runningOverall += 1;
      ep.overall = runningOverall;
      ep.seasonId = season.id;
      ep.seasonShort = season.short;
      ep.seasonRoman = season.roman;
      season.totalSec += ep.sec;
      ALL_EPISODES.push(ep);
    });
  });

  const TOTAL_SERIES_SEC = ALL_EPISODES.reduce((sum, ep) => sum + ep.sec, 0);
  const TOTAL_EPISODES_COUNT = ALL_EPISODES.length;

  // =========================================================================
  // STAN APLIKACJI (watched Set<overall>, aktywny sezon, cache statystyk)
  // =========================================================================
  let watchedSet = loadInitialWatchedState();
  let activeSeasonId = getDefaultActiveSeason();
  let hideSpoilers = loadHideSpoilersState();
  let cachedStats = null;
  let lastSimulatorMinute = -1;
  let toastTimeout = null;

  function loadHideSpoilersState() {
    try {
      const val = localStorage.getItem(STORAGE_KEY_HIDE_SPOILERS);
      if (val === "0") return false;
    } catch (_) {
      // ignoruj
    }
    return true;
  }

  function getEpisodeThumbPath(ep) {
    return `assets/img/ep/S${pad2(ep.seasonId)}E${pad2(ep.ep)}.jpg`;
  }

  function setText(node, text) {
    if (node.textContent !== text) {
      node.textContent = text;
    }
  }

  function buildDefaultWatchedSet() {
    const set = new Set();
    for (let i = 1; i <= DEFAULT_WATCHED_UP_TO; i += 1) {
      set.add(i);
    }
    return set;
  }

  function decodeHexBitmask(hex) {
    if (!/^[0-9a-fA-F]+$/.test(hex)) return null;
    const set = new Set();
    let idx = 1;
    // Każdy znak hex to 4 odcinki (LSB first)
    for (let i = 0; i < hex.length && idx <= TOTAL_EPISODES_COUNT; i += 1) {
      const nibble = parseInt(hex[i], 16);
      for (let bit = 0; bit < 4 && idx <= TOTAL_EPISODES_COUNT; bit += 1) {
        if ((nibble & (1 << bit)) !== 0) {
          set.add(idx);
        }
        idx += 1;
      }
    }
    return set;
  }

  function encodeHexBitmask(set) {
    let hex = "";
    for (let start = 1; start <= TOTAL_EPISODES_COUNT; start += 4) {
      let nibble = 0;
      for (let bit = 0; bit < 4; bit += 1) {
        const epNum = start + bit;
        if (epNum <= TOTAL_EPISODES_COUNT && set.has(epNum)) {
          nibble |= 1 << bit;
        }
      }
      hex += nibble.toString(16);
    }
    return hex.replace(/0+$/, "") || "0";
  }

  function loadInitialWatchedState() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.has("w")) {
        const parsed = decodeHexBitmask(params.get("w"));
        if (parsed) return parsed;
      }
      if (params.has("up")) {
        const n = parseInt(params.get("up"), 10);
        if (!Number.isNaN(n) && n >= 0 && n <= TOTAL_EPISODES_COUNT) {
          const set = new Set();
          for (let i = 1; i <= n; i += 1) set.add(i);
          return set;
        }
      }
    } catch (_) {
      // Ignoruj błędy URLSearchParams
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY_WATCHED);
      if (saved) {
        const arr = JSON.parse(saved);
        if (Array.isArray(arr)) {
          const valid = arr.filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_EPISODES_COUNT);
          return new Set(valid);
        }
      }
    } catch (_) {
      // Ignoruj błędy storage (np. tryb prywatny)
    }

    return buildDefaultWatchedSet();
  }

  function saveWatchedState() {
    try {
      localStorage.setItem(STORAGE_KEY_WATCHED, JSON.stringify(Array.from(watchedSet)));
    } catch (_) {
      // Brak dostępu do localStorage
    }
  }

  function getFirstUnwatchedEpisode() {
    return ALL_EPISODES.find((ep) => !watchedSet.has(ep.overall)) || null;
  }

  function getLastWatchedEpisode() {
    for (let i = ALL_EPISODES.length - 1; i >= 0; i -= 1) {
      if (watchedSet.has(ALL_EPISODES[i].overall)) {
        return ALL_EPISODES[i];
      }
    }
    return null;
  }

  function getDefaultActiveSeason() {
    const nextEp = getFirstUnwatchedEpisode();
    return nextEp ? nextEp.seasonId : 4;
  }

  // =========================================================================
  // FORMATOWANIE CZASU I LICZB (język polski)
  // =========================================================================
  const numberFormatter = new Intl.NumberFormat("pl-PL");
  const dateFormatter = new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function formatHoursMinutes(totalSec) {
    const roundedMin = Math.round(totalSec / 60);
    const h = Math.floor(roundedMin / 60);
    const m = roundedMin % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h 00m`;
    return `${h}h ${String(m).padStart(2, "0")}m`;
  }

  function formatExactMinutesSeconds(totalSec) {
    const clamped = Math.max(0, Math.round(totalSec));
    const h = Math.floor(clamped / 3600);
    const m = Math.floor((clamped % 3600) / 60);
    const s = clamped % 60;
    if (h > 0) {
      return `${h}h ${pad2(m)}m ${pad2(s)}s`;
    }
    return `${m}m ${pad2(s)}s`;
  }

  function formatEpisodeDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s > 0 ? `${m}m ${pad2(s)}s` : `${m} min`;
  }

  function formatPaceCompact(secPerDay) {
    const totalMin = Math.round(secPerDay / 60);
    if (totalMin < 60) {
      return { value: String(totalMin), unit: "min / dzień", inline: `${totalMin} min / dzień` };
    }
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    const str = m === 0 ? `${h}h` : `${h}h ${pad2(m)}m`;
    return { value: str, unit: "/ dzień", inline: `${str} / dzień` };
  }

  function pluralizePolish(n, one, few, many) {
    const abs = Math.abs(Math.floor(n));
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (abs === 1) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  // =========================================================================
  // REFERENCJE DO ELEMENTÓW DOM
  // =========================================================================
  const el = {
    statusDot: document.getElementById("global-status-dot"),
    cardDaily: document.getElementById("card-daily"),
    paceBadge: document.getElementById("pace-badge"),
    dailyMain: document.getElementById("daily-main"),
    dailyUnit: document.getElementById("daily-unit"),
    dailyExact: document.getElementById("daily-exact"),
    dailyEpisodes: document.getElementById("daily-episodes"),
    dailyPressure: document.getElementById("daily-pressure"),

    episodesLeftPill: document.getElementById("episodes-left-pill"),
    remainingMain: document.getElementById("remaining-main"),
    remainingMinutes: document.getElementById("remaining-minutes"),
    fullSeriesTime: document.getElementById("full-series-time"),
    watchedTime: document.getElementById("watched-time"),

    cdDays: document.getElementById("cd-days"),
    cdHours: document.getElementById("cd-hours"),
    cdMins: document.getElementById("cd-mins"),
    cdSecs: document.getElementById("cd-secs"),
    countdownSub: document.getElementById("countdown-sub"),
    yearProgressPct: document.getElementById("year-progress-pct"),
    yearProgressBar: document.getElementById("year-progress-bar"),

    progressCaption: document.getElementById("progress-caption"),
    progressPercent: document.getElementById("progress-percent"),
    segmentedBar: document.getElementById("segmented-bar"),

    checkpointThumbWrap: document.getElementById("checkpoint-thumb-wrap"),
    checkpointThumb: document.getElementById("checkpoint-thumb"),
    checkpointTag: document.getElementById("checkpoint-tag"),
    checkpointCode: document.getElementById("checkpoint-code"),
    checkpointDuration: document.getElementById("checkpoint-duration"),
    checkpointTitle: document.getElementById("checkpoint-title"),
    checkpointMeta: document.getElementById("checkpoint-meta"),
    btnCompleteNext: document.getElementById("btn-complete-next"),
    btnUndoLast: document.getElementById("btn-undo-last"),

    seasonTabs: document.getElementById("season-tabs"),
    activeSeasonTitle: document.getElementById("active-season-title"),
    activeSeasonNote: document.getElementById("active-season-note"),
    episodeList: document.getElementById("episode-list"),
    btnToggleSpoilers: document.getElementById("btn-toggle-spoilers"),
    btnMarkSeason: document.getElementById("btn-mark-season"),
    btnUnmarkSeason: document.getElementById("btn-unmark-season"),
    btnResetDefault: document.getElementById("btn-reset-default"),

    paceSlider: document.getElementById("pace-slider"),
    simSliderReadout: document.getElementById("sim-slider-readout"),
    simVerdict: document.getElementById("sim-verdict"),
    simFinishDate: document.getElementById("sim-finish-date"),
    simMargin: document.getElementById("sim-margin"),
    simDaysNeeded: document.getElementById("sim-days-needed"),

    scPlusOne: document.getElementById("sc-plus-one"),
    scSkipThree: document.getElementById("sc-skip-three"),
    scSkipSeven: document.getElementById("sc-skip-seven"),
    scTwoEps: document.getElementById("sc-two-eps"),

    audioBar: document.getElementById("audio-bar"),
    audioToggle: document.getElementById("audio-toggle"),
    audioTrackBtn: document.getElementById("audio-track-btn"),
    audioTrackName: document.getElementById("audio-track-name"),
    audioTrackIdx: document.getElementById("audio-track-idx"),
    audioNext: document.getElementById("audio-next"),
    audioVolume: document.getElementById("audio-volume"),
    audioProgressTrack: document.getElementById("audio-progress-track"),
    audioProgressFill: document.getElementById("audio-progress-fill"),
    audioProgressThumb: document.getElementById("audio-progress-thumb"),
    audioProgressTooltip: document.getElementById("audio-progress-tooltip"),
    bgAudio: document.getElementById("bg-audio"),
    toast: document.getElementById("toast")
  };

  // =========================================================================
  // OBLICZENIA I AKTUALIZACJA NA ŻYWO (co 1 sekundę — minimalne zapisy DOM)
  // =========================================================================
  function recomputeStats() {
    let watchedSec = 0;
    let remainingSec = 0;
    let remainingCount = 0;

    ALL_EPISODES.forEach((ep) => {
      if (watchedSet.has(ep.overall)) {
        watchedSec += ep.sec;
      } else {
        remainingSec += ep.sec;
        remainingCount += 1;
      }
    });

    cachedStats = {
      watchedCount: TOTAL_EPISODES_COUNT - remainingCount,
      remainingCount,
      watchedSec,
      remainingSec,
      avgRemainingEpSec: remainingCount > 0 ? remainingSec / remainingCount : 0
    };
    return cachedStats;
  }

  function getStats() {
    return cachedStats || recomputeStats();
  }

  function updateLiveMetrics(forceFull = false) {
    const now = new Date();
    const msLeft = DEADLINE_DATE.getTime() - now.getTime();
    const secLeftToNewYear = Math.max(0, msLeft / 1000);
    const exactDaysLeft = msLeft > 0 ? msLeft / 86400000 : 0;

    const stats = getStats();

    // --- 3. Odliczanie do Nowego Roku 2027 ---
    if (msLeft > 0) {
      const totalSecInt = Math.floor(msLeft / 1000);
      const days = Math.floor(totalSecInt / 86400);
      const hours = Math.floor((totalSecInt % 86400) / 3600);
      const mins = Math.floor((totalSecInt % 3600) / 60);
      const secs = totalSecInt % 60;

      setText(el.cdDays, pad2(days));
      setText(el.cdHours, pad2(hours));
      setText(el.cdMins, pad2(mins));
      setText(el.cdSecs, pad2(secs));
      setText(el.countdownSub, `Pozostało ${exactDaysLeft.toFixed(2).replace(".", ",")} dnia do końca zakładu`);
    } else {
      setText(el.cdDays, "00");
      setText(el.cdHours, "00");
      setText(el.cdMins, "00");
      setText(el.cdSecs, "00");
      setText(el.countdownSub, "Północ wybiła — rok 2026 dobiegł końca.");
    }

    // Pasek upływu roku 2026
    const totalYearMs = DEADLINE_DATE.getTime() - YEAR_START_DATE.getTime();
    const elapsedYearMs = Math.min(Math.max(0, now.getTime() - YEAR_START_DATE.getTime()), totalYearMs);
    const yearPct = (elapsedYearMs / totalYearMs) * 100;
    const yearPctStr = `${yearPct.toFixed(2).replace(".", ",")}%`;
    if (el.yearProgressPct.textContent !== yearPctStr) {
      el.yearProgressPct.textContent = yearPctStr;
      el.yearProgressBar.style.width = `${yearPct.toFixed(2)}%`;
    }

    // --- 2. Łączny czas oglądania ---
    const remainingMinRounded = Math.round(stats.remainingSec / 60);
    setText(el.remainingMain, stats.remainingSec === 0 ? "0m" : formatHoursMinutes(stats.remainingSec));
    setText(el.episodesLeftPill, `${stats.remainingCount} z ${TOTAL_EPISODES_COUNT} odc.`);
    setText(
      el.remainingMinutes,
      stats.remainingCount === 0
        ? "Wszystkie 85 odcinków (S1–S4) zostały obejrzane!"
        : `${numberFormatter.format(remainingMinRounded)} min · z uwzględnieniem wydłużonych odcinków`
    );
    setText(el.fullSeriesTime, `${formatHoursMinutes(TOTAL_SERIES_SEC)} (${TOTAL_EPISODES_COUNT} odc.)`);
    setText(el.watchedTime, `${formatHoursMinutes(stats.watchedSec)} (${stats.watchedCount} odc.)`);

    // --- 1. Wymagany czas dziennie ---
    let isDanger = false;
    let badgeClass = "verdict-badge";

    if (stats.remainingSec === 0) {
      setText(el.dailyMain, "0");
      setText(el.dailyUnit, "min / dzień");
      setText(el.dailyExact, "Zakład wygrany! Całe Re:Zero S1–S4 ukończone.");
      setText(el.dailyEpisodes, "0,0 / dzień");
      setText(el.dailyPressure, "WYGRANA");
      setText(el.paceBadge, "UKOŃCZONO");
      badgeClass = "verdict-badge is-done";
    } else if (msLeft <= 0) {
      setText(el.dailyMain, "KONIEC");
      setText(el.dailyUnit, "czas minął");
      setText(el.dailyExact, `Zabrakło ${formatHoursMinutes(stats.remainingSec)} (${stats.remainingCount} odc.).`);
      setText(el.dailyEpisodes, "—");
      setText(el.dailyPressure, "PRZEGRANA");
      setText(el.paceBadge, "PO CZASIE");
      badgeClass = "verdict-badge is-danger";
      isDanger = true;
    } else if (stats.remainingSec > secLeftToNewYear) {
      setText(el.dailyMain, "24h+");
      setText(el.dailyUnit, "niemożliwe");
      setText(el.dailyExact, `Pozostało ${formatHoursMinutes(stats.remainingSec)} seansu, a do północy mniej!`);
      setText(el.dailyEpisodes, "ZA PÓŹNO");
      setText(el.dailyPressure, "POWRÓT PRZEZ ŚMIERĆ");
      setText(el.paceBadge, "NIEMOŻLIWE");
      badgeClass = "verdict-badge is-danger";
      isDanger = true;
    } else if (exactDaysLeft < 1) {
      const compact = formatHoursMinutes(stats.remainingSec);
      setText(el.dailyMain, compact);
      setText(el.dailyUnit, "dziś do 24:00");
      setText(el.dailyExact, `Ostatni dzień! Zostało ${stats.remainingCount} odc. do północy.`);
      setText(el.dailyEpisodes, `${stats.remainingCount} dziś`);
      setText(el.dailyPressure, "OSTATNIA PROSTA");
      setText(el.paceBadge, "FINAŁOWY DZIEŃ");
      badgeClass = "verdict-badge is-danger";
      isDanger = true;
    } else {
      const secPerDay = stats.remainingSec / exactDaysLeft;
      const minPerDay = secPerDay / 60;
      const epsPerDay = stats.remainingCount / exactDaysLeft;
      const pace = formatPaceCompact(secPerDay);

      setText(el.dailyMain, pace.value);
      setText(el.dailyUnit, pace.unit);
      setText(el.dailyExact, `Dokładnie ${formatExactMinutesSeconds(secPerDay)} / 24h (rośnie z każdą sekundą)`);
      setText(el.dailyEpisodes, `~${epsPerDay.toFixed(2).replace(".", ",")} odc. / dzień`);

      if (minPerDay <= 45) {
        setText(el.paceBadge, "SPOKOJNE TEMPO");
        badgeClass = "verdict-badge is-ok";
        setText(el.dailyPressure, "NISKA");
      } else if (minPerDay <= 75) {
        setText(el.paceBadge, "DO ZROBIENIA");
        badgeClass = "verdict-badge is-ok";
        setText(el.dailyPressure, "UMIARKOWANA");
      } else if (minPerDay <= 120) {
        setText(el.paceBadge, "TRYB MARATON");
        badgeClass = "verdict-badge is-warn";
        setText(el.dailyPressure, "WYSOKA");
      } else {
        setText(el.paceBadge, "KRYTYCZNA");
        badgeClass = "verdict-badge is-danger";
        setText(el.dailyPressure, "POWRÓT PRZEZ ŚMIERĆ");
        isDanger = true;
      }
    }

    if (el.paceBadge.className !== badgeClass) {
      el.paceBadge.className = badgeClass;
    }
    el.cardDaily.classList.toggle("is-danger", isDanger);
    el.statusDot.classList.toggle("is-danger", isDanger);

    // Symulator i meta checkpointu odświeżane przy zmianie stanu/suwaka lub raz na minutę
    const currentMinute = Math.floor(now.getTime() / 60000);
    if (forceFull || currentMinute !== lastSimulatorMinute) {
      lastSimulatorMinute = currentMinute;
      updateCheckpointMeta(stats, exactDaysLeft);
      updateSimulatorAndScenarios(stats, now, exactDaysLeft);
    }
  }

  function updateCheckpointMeta(stats, exactDaysLeft) {
    const nextEp = getFirstUnwatchedEpisode();
    if (!nextEp) {
      el.checkpointMeta.textContent = "Wszystkie 4 sezony ukończone. Zakład zamknięty przed Nowym Rokiem!";
      return;
    }

    if (exactDaysLeft > 1) {
      const afterNextSec = Math.max(0, stats.remainingSec - nextEp.sec);
      const afterPace = formatPaceCompact(afterNextSec / exactDaysLeft);
      el.checkpointMeta.textContent = `Obejrzenie tego odcinka (${formatEpisodeDuration(nextEp.sec)}) obniży dzienne tempo do ${afterPace.inline}.`;
    } else if (exactDaysLeft > 0) {
      el.checkpointMeta.textContent = `Został ostatni dzień roku — po tym odcinku pozostanie jeszcze ${stats.remainingCount - 1} odc.`;
    } else {
      el.checkpointMeta.textContent = "Rok 2026 dobiegł końca.";
    }
  }

  function updateSimulatorAndScenarios(stats, now, exactDaysLeft) {
    const sliderMinutes = parseInt(el.paceSlider.value, 10) || 60;
    const sliderLabel =
      sliderMinutes >= 60
        ? `${Math.floor(sliderMinutes / 60)}h ${pad2(sliderMinutes % 60)}m / dzień (${sliderMinutes} min)`
        : `${sliderMinutes} min / dzień`;
    el.simSliderReadout.textContent = sliderLabel;

    // 1. Wynik suwaka symulatora
    el.simVerdict.classList.remove("is-fail");
    el.simFinishDate.classList.remove("is-fail");
    el.simMargin.classList.remove("is-fail");

    if (stats.remainingSec === 0) {
      el.simVerdict.textContent = "ZAKŁAD WYGRANY";
      el.simFinishDate.textContent = "Już obejrzane";
      el.simMargin.textContent = "0 min do nadrobienia";
      el.simDaysNeeded.textContent = "0 dni";
    } else {
      const daysNeeded = stats.remainingSec / (sliderMinutes * 60);
      const finishDate = new Date(now.getTime() + daysNeeded * 86400000);
      const marginDays = (DEADLINE_DATE.getTime() - finishDate.getTime()) / 86400000;

      el.simFinishDate.textContent = dateFormatter.format(finishDate);
      el.simDaysNeeded.textContent = `${daysNeeded.toFixed(1).replace(".", ",")} dnia`;

      if (finishDate <= DEADLINE_DATE) {
        const marginRounded = Math.floor(marginDays);
        const marginText =
          marginRounded >= 1
            ? `+${marginRounded} ${pluralizePolish(marginRounded, "dzień", "dni", "dni")} zapasu`
            : `+${Math.max(1, Math.floor(marginDays * 24))} godz. zapasu`;
        el.simMargin.textContent = marginText;
        el.simVerdict.textContent = "ZDĄŻY PRZED PÓŁNOCĄ";
      } else {
        const lateDays = Math.ceil(Math.abs(marginDays));
        el.simMargin.textContent = `-${lateDays} ${pluralizePolish(lateDays, "dzień", "dni", "dni")} po terminie`;
        el.simMargin.classList.add("is-fail");
        el.simFinishDate.classList.add("is-fail");
        el.simVerdict.textContent = "PRZEGRANA · POWRÓT PRZEZ ŚMIERĆ";
        el.simVerdict.classList.add("is-fail");
      }
    }

    // 2. Scenariusze „Co jeśli?”
    if (stats.remainingSec === 0) {
      el.scPlusOne.textContent = "Już ukończone";
      el.scSkipThree.textContent = "Bezpieczny";
      el.scSkipSeven.textContent = "Bezpieczny";
      el.scTwoEps.textContent = "Już ukończone";
      return;
    }

    if (exactDaysLeft <= 0) {
      el.scPlusOne.textContent = "Czas minął";
      el.scSkipThree.textContent = "Czas minął";
      el.scSkipSeven.textContent = "Czas minął";
      el.scTwoEps.textContent = "Czas minął";
      return;
    }

    const nextEp = getFirstUnwatchedEpisode();
    const afterOneSec = nextEp ? Math.max(0, stats.remainingSec - nextEp.sec) : stats.remainingSec;
    el.scPlusOne.textContent =
      afterOneSec === 0
        ? "Koniec serii!"
        : exactDaysLeft < 1
          ? `${formatHoursMinutes(afterOneSec)} dziś`
          : formatPaceCompact(afterOneSec / exactDaysLeft).inline;

    const afterSkip3 = exactDaysLeft - 3;
    el.scSkipThree.textContent =
      afterSkip3 <= 0
        ? "Po terminie!"
        : stats.remainingSec > afterSkip3 * 86400
          ? "Niemożliwe"
          : formatPaceCompact(stats.remainingSec / afterSkip3).inline;

    const afterSkip7 = exactDaysLeft - 7;
    el.scSkipSeven.textContent =
      afterSkip7 <= 0
        ? "Po terminie!"
        : stats.remainingSec > afterSkip7 * 86400
          ? "Niemożliwe"
          : formatPaceCompact(stats.remainingSec / afterSkip7).inline;

    const twoEpsDays = stats.remainingCount / 2;
    const twoEpsFinish = new Date(now.getTime() + twoEpsDays * 86400000);
    const twoEpsOk = twoEpsFinish <= DEADLINE_DATE;
    el.scTwoEps.textContent = `${dateFormatter.format(twoEpsFinish)} (${twoEpsOk ? "zdąży" : "za późno"})`;
  }

  // =========================================================================
  // RENDEROWANIE INTERFEJSU (pasek postępu, checkpoint, zakładki, odcinki)
  // =========================================================================
  function renderAllStaticViews(scrollToNext = false, poppedOverall = null) {
    recomputeStats();
    renderProgressBar();
    renderCheckpointCard();
    renderSeasonTabs();
    renderEpisodeList(scrollToNext, poppedOverall);
    updateLiveMetrics(true);
  }

  function renderProgressBar() {
    const stats = getStats();
    const pct = (stats.watchedSec / TOTAL_SERIES_SEC) * 100;

    el.progressCaption.textContent = `${stats.watchedCount} / ${TOTAL_EPISODES_COUNT} odcinków obejrzanych · ${formatHoursMinutes(stats.watchedSec)} z ${formatHoursMinutes(TOTAL_SERIES_SEC)}`;
    el.progressPercent.textContent = `${pct.toFixed(1).replace(".", ",")}%`;

    el.segmentedBar.innerHTML = "";
    SEASONS.forEach((season) => {
      const seasonWatchedSec = season.episodes.reduce(
        (sum, ep) => sum + (watchedSet.has(ep.overall) ? ep.sec : 0),
        0
      );
      const seasonPct = (seasonWatchedSec / season.totalSec) * 100;
      const weight = (season.totalSec / TOTAL_SERIES_SEC) * 100;

      const wrap = document.createElement("div");
      wrap.className = "seg-season";
      wrap.style.flex = `${weight.toFixed(3)} 1 0%`;

      const track = document.createElement("div");
      track.className = "seg-track";

      const fill = document.createElement("div");
      fill.className = `seg-fill${seasonPct >= 99.9 ? " is-complete" : ""}`;
      fill.style.width = `${seasonPct.toFixed(2)}%`;
      track.appendChild(fill);

      const label = document.createElement("div");
      label.className = "seg-label";
      label.innerHTML = `<strong>${season.short}</strong><span>${Math.round(seasonPct)}%</span>`;

      wrap.appendChild(track);
      wrap.appendChild(label);
      el.segmentedBar.appendChild(wrap);
    });
  }

  function renderCheckpointCard() {
    const nextEp = getFirstUnwatchedEpisode();
    const lastWatched = getLastWatchedEpisode();

    el.btnUndoLast.disabled = !lastWatched;

    if (!nextEp) {
      if (el.checkpointThumbWrap) el.checkpointThumbWrap.classList.add("is-hidden");
      el.checkpointTag.textContent = "MISJA UKOŃCZONA";
      el.checkpointTag.classList.add("is-complete");
      el.checkpointCode.textContent = "S1–S4 · 85 / 85 ODC.";
      el.checkpointDuration.textContent = formatHoursMinutes(TOTAL_SERIES_SEC);
      el.checkpointTitle.textContent = "Wszystkie odcinki Re:Zero zostały obejrzane!";
      el.checkpointTitle.title = "";
      el.btnCompleteNext.disabled = true;
      el.btnCompleteNext.querySelector("span").textContent = "Ukończono całość";
      return;
    }

    if (el.checkpointThumbWrap && el.checkpointThumb) {
      el.checkpointThumbWrap.classList.remove("is-hidden");
      const thumbSrc = getEpisodeThumbPath(nextEp);
      if (el.checkpointThumb.getAttribute("src") !== thumbSrc) {
        el.checkpointThumb.src = thumbSrc;
      }
      el.checkpointThumb.alt = `Kadr z odcinka ${nextEp.seasonShort}E${pad2(nextEp.ep)}: ${nextEp.title}`;
    }

    el.checkpointTag.textContent = "AKTUALNY PUNKT ZAPISU";
    el.checkpointTag.classList.remove("is-complete");
    el.checkpointCode.textContent = `${nextEp.seasonShort} · ODC. ${nextEp.ep} (#${nextEp.overall})`;
    el.checkpointDuration.textContent = formatEpisodeDuration(nextEp.sec);
    el.checkpointTitle.textContent = `„${nextEp.title}”`;
    el.checkpointTitle.title = nextEp.title;
    el.btnCompleteNext.disabled = false;
    el.btnCompleteNext.querySelector("span").textContent = `Oznacz ${nextEp.seasonShort}E${pad2(nextEp.ep)} jako obejrzany`;
  }

  function renderSeasonTabs() {
    el.seasonTabs.innerHTML = "";

    SEASONS.forEach((season) => {
      const watchedCount = season.episodes.filter((ep) => watchedSet.has(ep.overall)).length;
      const totalCount = season.episodes.length;
      const watchedSec = season.episodes.reduce(
        (sum, ep) => sum + (watchedSet.has(ep.overall) ? ep.sec : 0),
        0
      );
      const remainingSec = season.totalSec - watchedSec;
      const pct = (watchedSec / season.totalSec) * 100;
      const isDone = watchedCount === totalCount;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(season.id === activeSeasonId));
      btn.className = `season-tab${season.id === activeSeasonId ? " is-active" : ""}`;
      btn.innerHTML = `
        <img src="assets/img/s${season.id}.jpg" alt="${season.roman}" class="season-tab-poster" width="52" height="74" loading="lazy" decoding="async">
        <div class="season-tab-body">
          <div class="season-tab-top">
            <span class="season-tab-name">${season.roman}</span>
            <span class="season-tab-count${isDone ? " is-done" : ""}">${watchedCount}/${totalCount}${isDone ? " ✓" : ""}</span>
          </div>
          <div class="season-tab-arc">${season.arc} &middot; ${season.year}</div>
          <div class="season-tab-time">
            <span>${formatHoursMinutes(season.totalSec)}</span>
            <span>${isDone ? "Gotowe" : `Zostało ${formatHoursMinutes(remainingSec)}`}</span>
          </div>
        </div>
        <div class="season-tab-bar">
          <div class="season-tab-bar-fill${isDone ? " is-done" : ""}" style="width:${pct.toFixed(1)}%"></div>
        </div>
      `;

      btn.addEventListener("click", () => {
        activeSeasonId = season.id;
        renderSeasonTabs();
        renderEpisodeList(true);
      });

      el.seasonTabs.appendChild(btn);
    });
  }

  function renderEpisodeList(scrollToNext = false, poppedOverall = null) {
    const season = SEASONS.find((s) => s.id === activeSeasonId) || SEASONS[0];
    const nextEp = getFirstUnwatchedEpisode();
    const prevScrollTop = el.episodeList.scrollTop;

    el.activeSeasonTitle.textContent = `${season.roman} — ${season.arc} (${formatHoursMinutes(season.totalSec)})`;
    el.activeSeasonNote.textContent = season.note;

    el.episodeList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    season.episodes.forEach((ep) => {
      if (ep.group) {
        const divider = document.createElement("div");
        divider.className = "ep-group-divider";
        divider.textContent = ep.group;
        fragment.appendChild(divider);
      }

      const isWatched = watchedSet.has(ep.overall);
      const isNext = nextEp && nextEp.overall === ep.overall;

      const row = document.createElement("div");
      row.className = `ep-row${isWatched ? " is-watched" : ""}${isNext ? " is-next" : ""}`;
      row.dataset.overall = String(ep.overall);

      const checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = `ep-check-btn${poppedOverall === ep.overall ? " is-pop" : ""}`;
      checkBtn.setAttribute("role", "checkbox");
      checkBtn.setAttribute("aria-checked", String(isWatched));
      checkBtn.setAttribute("aria-label", `Oznacz ${ep.seasonShort} odc. ${ep.ep} jako obejrzany`);
      checkBtn.innerHTML = isWatched
        ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2"><polyline points="20 6 9 17 4 12"/></svg>`
        : "";
      checkBtn.addEventListener("click", () => toggleEpisode(ep.overall));

      const isSpoiler = hideSpoilers && !isWatched && !isNext;
      const thumbWrap = document.createElement("div");
      thumbWrap.className = `ep-thumb-wrap${isSpoiler ? " is-spoiler" : ""}`;
      if (isSpoiler) {
        thumbWrap.title = "Ukryto przed spoilerami — obejrzyj odcinek lub przełącz przycisk u góry listy";
      }

      const thumbImg = document.createElement("img");
      thumbImg.className = "ep-thumb";
      thumbImg.src = getEpisodeThumbPath(ep);
      thumbImg.alt = `${ep.seasonShort}E${pad2(ep.ep)}`;
      thumbImg.width = 74;
      thumbImg.height = 42;
      thumbImg.loading = "lazy";
      thumbImg.decoding = "async";
      thumbWrap.appendChild(thumbImg);

      if (isSpoiler) {
        const lockEl = document.createElement("span");
        lockEl.className = "ep-thumb-lock";
        lockEl.setAttribute("aria-hidden", "true");
        lockEl.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
        thumbWrap.appendChild(lockEl);
      }

      const num = document.createElement("div");
      num.className = "ep-num";
      num.innerHTML = `${ep.seasonShort}E${pad2(ep.ep)}<small>#${ep.overall}</small>`;

      const titleWrap = document.createElement("div");
      titleWrap.className = "ep-title-wrap";

      const mobileCode = document.createElement("span");
      mobileCode.className = "ep-mobile-code";
      mobileCode.textContent = `${ep.seasonShort}E${pad2(ep.ep)}`;
      titleWrap.appendChild(mobileCode);

      const titleSpan = document.createElement("span");
      titleSpan.className = "ep-title";
      titleSpan.textContent = ep.title;
      titleSpan.title = ep.title;
      titleWrap.appendChild(titleSpan);

      if (isNext) {
        const nextBadge = document.createElement("span");
        nextBadge.className = "ep-badge ep-badge--next";
        nextBadge.textContent = "TERAZ";
        titleWrap.appendChild(nextBadge);
      }

      if (ep.tag) {
        const tagBadge = document.createElement("span");
        tagBadge.className = `ep-badge ep-badge--${ep.tagType || "extended"}`;
        tagBadge.textContent = ep.tag;
        titleWrap.appendChild(tagBadge);
      }

      const dur = document.createElement("div");
      dur.className = `ep-duration${
        ep.tagType === "special"
          ? " ep-duration--special"
          : ep.sec >= 28 * 60
            ? " ep-duration--long"
            : ""
      }`;
      dur.textContent = formatEpisodeDuration(ep.sec);

      const uptoBtn = document.createElement("button");
      uptoBtn.type = "button";
      uptoBtn.className = "ep-upto-btn";
      uptoBtn.textContent = "Oznacz do tego";
      uptoBtn.title = `Oznacz wszystkie odcinki od S1E01 do ${ep.seasonShort}E${pad2(ep.ep)} jako obejrzane`;
      uptoBtn.addEventListener("click", () => markUpToEpisode(ep.overall));

      row.appendChild(checkBtn);
      row.appendChild(thumbWrap);
      row.appendChild(num);
      row.appendChild(titleWrap);
      row.appendChild(dur);
      row.appendChild(uptoBtn);
      fragment.appendChild(row);
    });

    el.episodeList.appendChild(fragment);

    if (scrollToNext) {
      // Wycentruj aktualny odcinek (TERAZ) wyłącznie wewnątrz listy odcinków
      const nextRow = el.episodeList.querySelector(".ep-row.is-next");
      if (nextRow) {
        const targetScroll = Math.max(
          0,
          nextRow.offsetTop - el.episodeList.offsetTop - el.episodeList.clientHeight / 2 + nextRow.offsetHeight / 2
        );
        el.episodeList.scrollTop = targetScroll;
      } else {
        el.episodeList.scrollTop = 0;
      }
    } else {
      el.episodeList.scrollTop = prevScrollTop;
    }
  }

  // =========================================================================
  // AKCJE UŻYTKOWNIKA + LOKALNY MIKRO-EFEKT NA KLIKNIĘTYM PRZYCISKU (bez SFX)
  // =========================================================================
  let btnBurstTimer = null;

  function triggerButtonClickFx(buttonEl) {
    // Miejsce na przyszły efekt dźwiękowy (np. assets/audio/check.mp3)
    if (!buttonEl) return;
    buttonEl.classList.remove("is-clicked");
    void buttonEl.offsetWidth;
    buttonEl.classList.add("is-clicked");

    if (btnBurstTimer) clearTimeout(btnBurstTimer);
    btnBurstTimer = setTimeout(() => {
      buttonEl.classList.remove("is-clicked");
    }, 480);
  }

  function toggleEpisode(overall) {
    let newlyWatched = false;
    if (watchedSet.has(overall)) {
      watchedSet.delete(overall);
    } else {
      watchedSet.add(overall);
      newlyWatched = true;
    }
    saveWatchedState();
    renderAllStaticViews(false, newlyWatched ? overall : null);
  }

  function markUpToEpisode(overall) {
    watchedSet.clear();
    for (let i = 1; i <= overall; i += 1) {
      watchedSet.add(i);
    }
    saveWatchedState();
    const ep = ALL_EPISODES[overall - 1];
    showToast(`Oznaczono do ${ep.seasonShort}E${pad2(ep.ep)} (#${overall}).`);
    renderAllStaticViews(false, overall);
  }

  function completeNextEpisode() {
    const nextEp = getFirstUnwatchedEpisode();
    if (!nextEp) return;
    watchedSet.add(nextEp.overall);
    saveWatchedState();

    const newNext = getFirstUnwatchedEpisode();
    if (newNext && newNext.seasonId !== activeSeasonId) {
      activeSeasonId = newNext.seasonId;
    }

    renderAllStaticViews(false, nextEp.overall);
    triggerButtonClickFx(el.btnCompleteNext);
  }

  function undoLastEpisode() {
    const last = getLastWatchedEpisode();
    if (!last) return;
    watchedSet.delete(last.overall);
    activeSeasonId = last.seasonId;
    saveWatchedState();
    showToast(`Cofnięto ${last.seasonShort}E${pad2(last.ep)}.`);
    renderAllStaticViews();
  }

  function markActiveSeason(shouldMark) {
    const season = SEASONS.find((s) => s.id === activeSeasonId);
    if (!season) return;
    season.episodes.forEach((ep) => {
      if (shouldMark) watchedSet.add(ep.overall);
      else watchedSet.delete(ep.overall);
    });
    saveWatchedState();
    showToast(shouldMark ? `Oznaczono cały ${season.roman}.` : `Odznaczono cały ${season.roman}.`);
    renderAllStaticViews();
  }

  function resetToBetDefault() {
    watchedSet = buildDefaultWatchedSet();
    activeSeasonId = getDefaultActiveSeason();
    saveWatchedState();
    // Usuń ewentualne parametry ?w= z paska adresu bez przeładowania
    try {
      if (window.location.search) {
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, "", cleanUrl);
      }
    } catch (_) {
      // file:// może zablokować replaceState
    }
    showToast("Przywrócono oficjalny stan zakładu z repozytorium.");
    renderAllStaticViews(true);
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("is-visible");
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.toast.classList.remove("is-visible");
    }, 2800);
  }

  // =========================================================================
  // ANIMOWANE TŁO WIDEO (assets/video/snow.mp4 + fallback bg2.jpg)
  // =========================================================================
  function initBackgroundVideo() {
    const bgVideo = document.getElementById("bg-video");
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!bgVideo || prefersReducedMotion) return;

    bgVideo.muted = true;
    bgVideo.addEventListener("playing", () => {
      document.body.classList.add("has-bg-video");
    });
    bgVideo.addEventListener("error", () => {
      document.body.classList.remove("has-bg-video");
    });

    function syncVideoPlayback() {
      if (!document.hidden) {
        const p = bgVideo.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            document.body.classList.remove("has-bg-video");
          });
        }
      } else {
        bgVideo.pause();
      }
    }

    document.addEventListener("visibilitychange", syncVideoPlayback);
    syncVideoPlayback();
  }

  // =========================================================================
  // ZAPĘTLONY ODTWARZACZ MUZYKI (5 utworów w ciągłej pętli, zero obciążenia)
  // =========================================================================
  function initAudioPlayer() {
    if (!el.audioBar || PLAYLIST.length === 0) return;

    const audio = el.bgAudio || new Audio();
    audio.preload = "metadata";

    let trackIndex = 0;
    let userPaused = false;
    let unlockArmed = false;
    let isScrubbing = false;
    let scrubRatio = 0;
    let pendingSeekRatio = null;
    let pendingResumeSec = null;

    try {
      const savedIdx = parseInt(localStorage.getItem(STORAGE_KEY_AUDIO_TRACK), 10);
      if (!Number.isNaN(savedIdx) && savedIdx >= 0 && savedIdx < PLAYLIST.length) {
        trackIndex = savedIdx;
      }
      const savedVol = parseInt(localStorage.getItem(STORAGE_KEY_AUDIO_VOL), 10);
      if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 100) {
        el.audioVolume.value = String(savedVol);
      }
      userPaused = localStorage.getItem(STORAGE_KEY_AUDIO_PAUSED) === "1";

      // Płynne wznowienie utworu dokładnie od tej samej sekundy przy przejściu między Re:COUNTER i Re:LIST
      const savedTs = parseInt(localStorage.getItem(STORAGE_KEY_AUDIO_TS), 10);
      const savedTime = parseFloat(localStorage.getItem(STORAGE_KEY_AUDIO_TIME));
      if (!Number.isNaN(savedTs) && Date.now() - savedTs < 10000 && Number.isFinite(savedTime) && savedTime > 0.5) {
        pendingResumeSec = savedTime;
      }
      localStorage.removeItem(STORAGE_KEY_AUDIO_TS);
    } catch (_) {
      // ignoruj
    }

    function encodeAssetPath(path) {
      return path.split("/").map(encodeURIComponent).join("/");
    }

    function formatAudioTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return "0:00";
      const total = Math.floor(sec);
      const m = Math.floor(total / 60);
      const s = total % 60;
      return `${m}:${String(s).padStart(2, "0")}`;
    }

    const initVol = parseInt(el.audioVolume.value, 10);
    audio.volume = (Number.isNaN(initVol) ? 35 : initVol) / 100;
    audio.autoplay = !userPaused;
    audio.src = encodeAssetPath(PLAYLIST[trackIndex].file);

    function applyProgressVisual(ratio, active) {
      const clamped = Math.min(1, Math.max(0, ratio));
      if (el.audioProgressFill) {
        el.audioProgressFill.classList.toggle("is-active", active);
        el.audioProgressFill.style.transform = `scaleX(${clamped.toFixed(4)})`;
      }
      if (el.audioProgressThumb) {
        el.audioProgressThumb.classList.toggle("is-visible", active);
        el.audioProgressThumb.style.left = `${(clamped * 100).toFixed(2)}%`;
      }
      if (el.audioProgressTrack) {
        el.audioProgressTrack.setAttribute("aria-valuenow", String(Math.round(clamped * 100)));
      }
    }

    function updateAudioProgress() {
      if (!el.audioProgressFill || isScrubbing) return;
      const dur = audio.duration;
      const ratio = Number.isFinite(dur) && dur > 0 ? Math.min(1, Math.max(0, audio.currentTime / dur)) : 0;
      const active = !audio.paused || ratio > 0;
      applyProgressVisual(ratio, active);
    }

    function getRatioFromPointer(evt) {
      if (!el.audioProgressTrack) return 0;
      const rect = el.audioProgressTrack.getBoundingClientRect();
      if (!rect.width) return 0;
      return Math.min(1, Math.max(0, (evt.clientX - rect.left) / rect.width));
    }

    function updateScrubTooltip(clientX, ratio) {
      if (!el.audioProgressTrack || !el.audioProgressTooltip) return;
      const rect = el.audioProgressTrack.getBoundingClientRect();
      if (!rect.width) return;
      const x = Math.min(Math.max(clientX - rect.left, 44), Math.max(44, rect.width - 44));
      el.audioProgressTooltip.style.left = `${x.toFixed(1)}px`;
      const dur = audio.duration;
      if (Number.isFinite(dur) && dur > 0) {
        el.audioProgressTooltip.textContent = `${formatAudioTime(ratio * dur)} / ${formatAudioTime(dur)}`;
        el.audioProgressTooltip.classList.add("has-time");
      } else {
        el.audioProgressTooltip.classList.remove("has-time");
      }
    }

    function seekToRatio(ratio) {
      const clamped = Math.min(1, Math.max(0, ratio));
      const dur = audio.duration;
      if (Number.isFinite(dur) && dur > 0) {
        audio.currentTime = Math.min(Math.max(0, clamped * dur), Math.max(0, dur - 0.1));
        pendingSeekRatio = null;
        applyProgressVisual(clamped, true);
      } else {
        pendingSeekRatio = clamped;
        applyProgressVisual(clamped, true);
      }
    }

    function updateAudioUI() {
      const track = PLAYLIST[trackIndex];
      const playing = !audio.paused && !audio.ended;
      el.audioBar.classList.toggle("is-playing", playing);
      el.audioBar.classList.toggle("is-armed", unlockArmed && !playing && !userPaused);
      setText(el.audioTrackName, track.title);
      setText(el.audioTrackIdx, `${trackIndex + 1}/${PLAYLIST.length}`);
      el.audioTrackBtn.title = playing
        ? `${track.title} (${track.subtitle}) — gra w pętli`
        : unlockArmed && !userPaused
          ? `${track.title} — kliknij dowolne miejsce na stronie lub ▶, aby uruchomić muzykę`
          : `${track.title} (${track.subtitle}) — wstrzymano`;
      updateAudioProgress();
    }

    function loadTrack(index, shouldPlay) {
      trackIndex = ((index % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
      const track = PLAYLIST[trackIndex];
      pendingSeekRatio = null;
      isScrubbing = false;
      if (el.audioProgressTrack) el.audioProgressTrack.classList.remove("is-scrubbing");
      applyProgressVisual(0, false);
      audio.src = encodeAssetPath(track.file);
      try {
        localStorage.setItem(STORAGE_KEY_AUDIO_TRACK, String(trackIndex));
      } catch (_) {
        // ignoruj
      }
      updateAudioUI();

      if (shouldPlay) {
        attemptPlay(false);
      }
    }

    function disarmUnlock() {
      if (!unlockArmed) return;
      unlockArmed = false;
      window.removeEventListener("mousedown", handleFirstInteraction, true);
      window.removeEventListener("click", handleFirstInteraction, true);
      window.removeEventListener("touchend", handleFirstInteraction, true);
      window.removeEventListener("keydown", handleFirstInteraction, true);
    }

    function handleFirstInteraction(evt) {
      // Kliknięcie bezpośrednio w kontrolki audio lub pasek przewijania obsługują ich własne listenery
      if (el.audioBar.contains(evt.target) || (el.audioProgressTrack && el.audioProgressTrack.contains(evt.target))) {
        return;
      }
      if (!userPaused && audio.paused) {
        attemptPlay(false);
      }
    }

    function armUnlock() {
      if (unlockArmed || userPaused) return;
      unlockArmed = true;
      window.addEventListener("mousedown", handleFirstInteraction, true);
      window.addEventListener("click", handleFirstInteraction, true);
      window.addEventListener("touchend", handleFirstInteraction, true);
      window.addEventListener("keydown", handleFirstInteraction, true);
      updateAudioUI();
    }

    function attemptPlay(isAutoAttempt) {
      if (!audio.src) {
        audio.src = encodeAssetPath(PLAYLIST[trackIndex].file);
      }
      const promise = audio.play();
      if (promise && typeof promise.then === "function") {
        promise.then(
          () => {
            disarmUnlock();
            updateAudioUI();
          },
          () => {
            if (isAutoAttempt) {
              armUnlock();
            } else {
              updateAudioUI();
            }
          }
        );
      } else {
        disarmUnlock();
        updateAudioUI();
      }
    }

    function togglePlay() {
      disarmUnlock();
      if (audio.paused) {
        userPaused = false;
        try {
          localStorage.setItem(STORAGE_KEY_AUDIO_PAUSED, "0");
        } catch (_) {
          // ignoruj
        }
        attemptPlay(false);
      } else {
        userPaused = true;
        try {
          localStorage.setItem(STORAGE_KEY_AUDIO_PAUSED, "1");
        } catch (_) {
          // ignoruj
        }
        audio.pause();
        updateAudioUI();
      }
    }

    function playNextTrack() {
      disarmUnlock();
      userPaused = false;
      try {
        localStorage.setItem(STORAGE_KEY_AUDIO_PAUSED, "0");
      } catch (_) {
        // ignoruj
      }
      loadTrack(trackIndex + 1, true);
      showToast(`Odtwarzanie: ${PLAYLIST[trackIndex].title} (${trackIndex + 1}/${PLAYLIST.length})`);
    }

    // Po zakończeniu utworu płynnie przejdź do kolejnego w pętli
    audio.addEventListener("ended", () => {
      loadTrack(trackIndex + 1, true);
    });

    audio.addEventListener("play", updateAudioUI);
    audio.addEventListener("pause", updateAudioUI);
    audio.addEventListener("timeupdate", updateAudioProgress);
    audio.addEventListener("loadedmetadata", () => {
      if (pendingSeekRatio !== null && Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = Math.min(Math.max(0, pendingSeekRatio * audio.duration), Math.max(0, audio.duration - 0.1));
        pendingSeekRatio = null;
        pendingResumeSec = null;
      } else if (pendingResumeSec !== null && Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = Math.min(pendingResumeSec, Math.max(0, audio.duration - 0.5));
        pendingResumeSec = null;
      }
      updateAudioProgress();
    });

    if (el.audioProgressTrack) {
      el.audioProgressTrack.addEventListener("pointerdown", (evt) => {
        if (evt.pointerType === "mouse" && evt.button !== 0) return;
        evt.preventDefault();
        isScrubbing = true;
        scrubRatio = getRatioFromPointer(evt);
        el.audioProgressTrack.classList.add("is-scrubbing");
        try {
          el.audioProgressTrack.setPointerCapture(evt.pointerId);
        } catch (_) {
          // ignoruj
        }
        applyProgressVisual(scrubRatio, true);
        updateScrubTooltip(evt.clientX, scrubRatio);
      });

      el.audioProgressTrack.addEventListener("pointermove", (evt) => {
        const ratio = getRatioFromPointer(evt);
        if (isScrubbing) {
          scrubRatio = ratio;
          applyProgressVisual(scrubRatio, true);
          updateScrubTooltip(evt.clientX, scrubRatio);
        } else if (evt.pointerType === "mouse") {
          el.audioProgressTrack.classList.add("is-hovering");
          updateScrubTooltip(evt.clientX, ratio);
        }
      });

      const finishScrub = (evt) => {
        if (!isScrubbing) return;
        isScrubbing = false;
        el.audioProgressTrack.classList.remove("is-scrubbing");
        try {
          if (el.audioProgressTrack.hasPointerCapture(evt.pointerId)) {
            el.audioProgressTrack.releasePointerCapture(evt.pointerId);
          }
        } catch (_) {
          // ignoruj
        }
        seekToRatio(scrubRatio);
        if (!userPaused && audio.paused) {
          attemptPlay(false);
        }
      };

      el.audioProgressTrack.addEventListener("pointerup", finishScrub);
      el.audioProgressTrack.addEventListener("pointercancel", finishScrub);
      el.audioProgressTrack.addEventListener("pointerleave", () => {
        el.audioProgressTrack.classList.remove("is-hovering");
      });

      el.audioProgressTrack.addEventListener("keydown", (evt) => {
        const dur = audio.duration;
        if (!Number.isFinite(dur) || dur <= 0) return;
        if (evt.key === "ArrowRight") {
          evt.preventDefault();
          seekToRatio((audio.currentTime + 5) / dur);
        } else if (evt.key === "ArrowLeft") {
          evt.preventDefault();
          seekToRatio((audio.currentTime - 5) / dur);
        } else if (evt.key === "Home") {
          evt.preventDefault();
          seekToRatio(0);
        } else if (evt.key === "End") {
          evt.preventDefault();
          seekToRatio(1);
        }
      });
    }

    el.audioToggle.addEventListener("click", togglePlay);
    el.audioTrackBtn.addEventListener("click", togglePlay);
    el.audioNext.addEventListener("click", playNextTrack);
    el.audioVolume.addEventListener("input", () => {
      const vol = parseInt(el.audioVolume.value, 10) || 0;
      audio.volume = vol / 100;
      try {
        localStorage.setItem(STORAGE_KEY_AUDIO_VOL, String(vol));
      } catch (_) {
        // ignoruj
      }
    });

    // Inicjalizacja pierwszego utworu (próba autostartu, a przy blokadzie przeglądarki start przy 1. kliknięciu)
    updateAudioUI();
    if (!userPaused) {
      attemptPlay(true);
    }
  }

  // =========================================================================
  // EFEKT PRZEJŚCIA MIĘDZY STRONAMI (Re:COUNTER <-> Re:LIST)
  // =========================================================================
  let isPageTransitioning = false;

  function saveAudioHandoff() {
    if (!el.bgAudio) return;
    try {
      if (Number.isFinite(el.bgAudio.currentTime) && el.bgAudio.currentTime > 0.5) {
        localStorage.setItem(STORAGE_KEY_AUDIO_TIME, el.bgAudio.currentTime.toFixed(2));
        localStorage.setItem(STORAGE_KEY_AUDIO_TS, String(Date.now()));
      }
    } catch (_) {
      // ignoruj
    }
  }

  function initPageTransition() {
    const overlay = document.getElementById("page-transition");
    if (!overlay) return;

    const clearOverlay = () => {
      isPageTransitioning = false;
      overlay.classList.remove("is-leaving", "is-entering");
      if (el.bgAudio && el.audioVolume) {
        const v = parseInt(el.audioVolume.value, 10);
        el.bgAudio.volume = (Number.isNaN(v) ? 35 : v) / 100;
      }
    };

    // Płynne rozchylenie zasłony od środka na zewnątrz po załadowaniu strony
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        overlay.classList.remove("is-entering");
      }, 90);
    });

    // Ochrona przy przycisku Wstecz / Dalej (bfcache)
    window.addEventListener("pageshow", (evt) => {
      if (evt.persisted) clearOverlay();
    });
    window.addEventListener("pagehide", saveAudioHandoff);
  }

  function navigateWithTransition(href, labelText) {
    if (!href || isPageTransitioning) return;
    saveAudioHandoff();

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const overlay = document.getElementById("page-transition");
    if (!overlay || prefersReduced) {
      window.location.href = href;
      return;
    }

    isPageTransitioning = true;
    const labelEl = document.getElementById("page-transition-label");
    if (labelEl && labelText) labelEl.textContent = labelText;

    // Delikatne przyciszenie muzyki na ułamek sekundy przejścia, żeby nie było trzasku
    if (el.bgAudio && !el.bgAudio.paused) {
      el.bgAudio.volume = el.bgAudio.volume * 0.45;
    }

    overlay.classList.remove("is-entering");
    overlay.classList.add("is-leaving");

    window.setTimeout(() => {
      window.location.href = href;
    }, 560);
  }

  // =========================================================================
  // WYSUWANE MENU Z LEWEJ STRONY (kliknięcie w Re: COUNTER)
  // =========================================================================
  function initSideDrawer() {
    const trigger = document.getElementById("nav-trigger");
    const drawer = document.getElementById("side-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const closeBtn = document.getElementById("drawer-close");
    const linkMain = document.getElementById("nav-link-main");
    const linkRankings = document.getElementById("nav-link-rankings");
    const linkQuiz = document.getElementById("nav-link-quiz");
    const linkCut = document.getElementById("nav-link-cut");
    const linkIf = document.getElementById("nav-link-if");
    const linkDle = document.getElementById("nav-link-dle");

    if (!trigger || !drawer || !backdrop) return;

    // Na GitHub Pages (http/https) użyj pełnych adresów z SITE_LINKS; lokalnie (file://) zostają ścieżki względne
    if (window.location.protocol !== "file:") {
      if (linkMain && SITE_LINKS.main) linkMain.href = SITE_LINKS.main;
      if (linkRankings && SITE_LINKS.rankings) linkRankings.href = SITE_LINKS.rankings;
      if (linkQuiz && SITE_LINKS.quiz) linkQuiz.href = SITE_LINKS.quiz;
      if (linkCut && SITE_LINKS.cut) linkCut.href = SITE_LINKS.cut;
      if (linkIf && SITE_LINKS.if) linkIf.href = SITE_LINKS.if;
      if (linkDle && SITE_LINKS.dle) linkDle.href = SITE_LINKS.dle;
    }

    function setOpen(isOpen) {
      drawer.classList.toggle("is-open", isOpen);
      backdrop.classList.toggle("is-open", isOpen);
      trigger.setAttribute("aria-expanded", String(isOpen));
      drawer.setAttribute("aria-hidden", String(!isOpen));
      backdrop.setAttribute("aria-hidden", String(!isOpen));
    }

    [linkMain, linkRankings, linkQuiz, linkCut, linkIf, linkDle].forEach((link) => {
      if (!link) return;
      link.addEventListener("click", (evt) => {
        if (evt.metaKey || evt.ctrlKey || evt.shiftKey || evt.altKey || evt.button !== 0) return;
        evt.preventDefault();
        setOpen(false);
        if (link.classList.contains("is-current")) return;
        navigateWithTransition(link.href, link.dataset.transitionLabel || "LIST");
      });
    });

    trigger.addEventListener("click", () => {
      const open = !drawer.classList.contains("is-open");
      setOpen(open);
    });

    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    backdrop.addEventListener("click", () => setOpen(false));

    document.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  // =========================================================================
  // PŁYNNE POJAWIANIE SIĘ SEKCJI PRZY SCROLLOWANIU (jednorazowo, zero lagów)
  // =========================================================================
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((node) => node.classList.add("is-visible"));
      return;
    }

    document.body.classList.add("js-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    items.forEach((node) => observer.observe(node));
  }

  function syncSpoilerButtonUI() {
    if (!el.btnToggleSpoilers) return;
    el.btnToggleSpoilers.textContent = hideSpoilers ? "Spoilery: ukryte" : "Spoilery: widoczne";
    el.btnToggleSpoilers.setAttribute("aria-pressed", String(hideSpoilers));
  }

  function toggleSpoilers() {
    hideSpoilers = !hideSpoilers;
    try {
      localStorage.setItem(STORAGE_KEY_HIDE_SPOILERS, hideSpoilers ? "1" : "0");
    } catch (_) {
      // ignoruj
    }
    syncSpoilerButtonUI();
    renderEpisodeList(false);
  }

  // =========================================================================
  // PODPIĘCIE ZDARZEŃ I START
  // =========================================================================
  el.btnCompleteNext.addEventListener("click", completeNextEpisode);
  el.btnUndoLast.addEventListener("click", undoLastEpisode);
  if (el.btnToggleSpoilers) {
    el.btnToggleSpoilers.addEventListener("click", toggleSpoilers);
  }
  el.btnMarkSeason.addEventListener("click", () => markActiveSeason(true));
  el.btnUnmarkSeason.addEventListener("click", () => markActiveSeason(false));
  el.btnResetDefault.addEventListener("click", resetToBetDefault);
  el.paceSlider.addEventListener("input", () => updateLiveMetrics(true));

  initPageTransition();
  syncSpoilerButtonUI();
  initSideDrawer();
  initBackgroundVideo();
  initAudioPlayer();
  initScrollReveal();
  renderAllStaticViews(true);

  // Płynne odliczanie co 1 sekundę (bez ciężkiego renderowania / canvasa)
  window.setInterval(() => updateLiveMetrics(false), 1000);
})();
