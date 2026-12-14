<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Proyektor — Game 1: Nusantara Vault</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="./style.css" />
  <!-- Firebase Compat SDK -->
  <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"></script>
  <script src="../config.js"></script>
  <script src="./sfx.js?v=2"></script>
</head>
<body class="flex flex-col justify-between h-screen w-screen p-6 md:p-8 select-none relative overflow-hidden">

  <!-- Cahaya Ambient Navy-Gold Halus -->
  <div class="navy-ambient-glow"></div>

  <!-- PILL PENGAKTIF AUDIO GLOBAL -->
  <button id="globalAudioBanner" type="button" onclick="enableStageAudio(event)"
    class="fixed top-6 left-6 z-50 px-4 py-2 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/50 text-white font-extrabold text-xs tracking-wide shadow-lg flex items-center gap-2 cursor-pointer transition">
    <span id="audioBannerIcon">🔇</span>
    <span id="audioBannerText">Klik Layar untuk Aktifkan Audio</span>
  </button>

  <!-- TOMBOL FULLSCREEN MINIMALIS (UNTUK STANDBY, PERSIAPAN & PILIH KESULITAN) -->
  <button id="minimalFullscreenBtn" onclick="toggleFullscreen(event)" title="Fullscreen"
    class="fixed top-6 right-6 z-30 w-11 h-11 rounded-xl bg-[#0b1736]/80 hover:bg-[#132552] border border-amber-400/20 text-slate-300 hover:text-amber-300 flex items-center justify-center transition-all duration-300">
    <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
    </svg>
  </button>

  <!-- HEADER PANGGUNG SUPER CLEAN -->
  <header id="stageHeader" class="hidden relative z-10 flex items-center justify-between pb-2 shrink-0">
    <div class="flex items-center">
      <span id="connDot" class="w-2 h-2 rounded-full bg-emerald-400 opacity-75" title="Status Koneksi Live"></span>
    </div>

    <div class="flex items-center gap-2.5 ml-auto">
      <button onclick="toggleFullscreen(event)"
        class="px-4 py-1.5 rounded-full bg-[#0d1936]/90 hover:bg-[#152652] border border-slate-600/50 text-slate-200 font-semibold text-xs transition">
        ⛶ Fullscreen
      </button>

      <div id="sessionBadge" class="px-4 py-1.5 rounded-full bg-[#1c2333]/90 border border-amber-400/35 text-amber-300 font-extrabold text-xs tracking-widest uppercase">
        SESI 1
      </div>
    </div>
  </header>

  <!-- OVERLAY HITUNG MUNDUR (3, 2, 1, MULAI! / PILIH KESULITAN) -->
  <div id="countdownOverlay" class="hidden fixed inset-0 z-40 bg-[#030816]/90 flex flex-col items-center justify-center">
    <div id="countdownSubtitle" class="text-xs md:text-sm uppercase tracking-[0.35em] text-amber-300/85 font-bold mb-4">
      FASE MENGHAFAL DIMULAI DALAM
    </div>
    <div id="countdownNumber" class="font-display text-8xl md:text-[10rem] font-black gold-hero-text leading-none animate-countdown-pop">
      3
    </div>
  </div>

  <!-- OVERLAY MODAL HASIL JAWABAN (JAWABAN BENAR! / JAWABAN SALAH!) -->
  <div id="answerResultOverlay" class="hidden fixed inset-0 z-30 result-modal-backdrop flex items-center justify-center p-6 pointer-events-none">
    <!-- Dirender otomatis oleh JavaScript -->
  </div>

  <!-- AREA KONTEN UTAMA -->
  <main id="stageContainer" class="relative z-10 flex-1 flex flex-col items-center justify-center my-2 overflow-visible">
    <!-- Dirender otomatis oleh JavaScript -->
  </main>

  <!-- PAPAN SKOR PERMANEN (LEADERBOARD BAWAH) -->
  <footer id="leaderboardFooter" class="relative z-10 shrink-0 pt-2">
    <!-- Dirender otomatis oleh JavaScript -->
  </footer>

  <script>
    const cfg = window.APP_CONFIG;
    firebase.initializeApp(cfg.FIREBASE_CONFIG);
    const db = firebase.database();

    let questionBank = {};
    let currentState = null;
    let serverTimeOffset = 0;
    let lastPlayedSfxId = null;
    let lastCountdownId = null;
    let lastResultOverlayKey = null;
    let lastRenderedKey = null;
    let lastLeaderboardKey = null;
    let lastTickSoundKey = null;
    let lastTimeUpKey = null;
    let audioConfirmedLock = false;
    const pageBootTime = Date.now();

    function safeSfxCall(fnName, ...args) {
      try {
        if (window.VaultSFX && typeof window.VaultSFX[fnName] === "function") {
          return window.VaultSFX[fnName](...args);
        }
      } catch (e) {}
      return false;
    }

    function syncAudioBanner() {
      const banner = document.getElementById("globalAudioBanner");
      if (!banner || audioConfirmedLock) return;
      if (safeSfxCall("isUnlocked")) {
        banner.style.display = "none";
      } else {
        banner.style.display = "flex";
      }
    }

    async function unlockAudioOnGesture() {
      const ok = await safeSfxCall("unlockAsync");
      if (ok) syncAudioBanner();
    }

    document.addEventListener("pointerdown", unlockAudioOnGesture);
    document.addEventListener("keydown", unlockAudioOnGesture);

    db.ref(".info/serverTimeOffset").on("value", (snap) => {
      serverTimeOffset = snap.val() || 0;
    });

    function getServerNow() {
      return Date.now() + serverTimeOffset;
    }

    function getExactRemainingSeconds(timer) {
      if (!timer) return 0;
      if (timer.running && timer.endTime) {
        const msLeft = Math.max(0, Number(timer.endTime) - getServerNow());
        return Math.ceil(msLeft / 1000);
      }
      return Math.max(0, Number(timer.remaining) || 0);
    }

    async function enableStageAudio(e) {
      if (e) e.stopPropagation();
      const ok = await safeSfxCall("unlockAsync");
      if (ok) {
        safeSfxCall("testAudio");
        const banner = document.getElementById("globalAudioBanner");
        const icon = document.getElementById("audioBannerIcon");
        const text = document.getElementById("audioBannerText");
        if (banner && icon && text) {
          audioConfirmedLock = true;
          banner.className = "fixed top-6 left-6 z-50 px-4 py-2 rounded-full bg-emerald-600/95 border border-emerald-300/60 text-white font-extrabold text-xs tracking-wide shadow-lg flex items-center gap-2 transition";
          icon.textContent = "🔊";
          text.textContent = "Audio Panggung Aktif";
          setTimeout(() => {
            banner.style.display = "none";
            audioConfirmedLock = false;
          }, 1800);
        }
      }
    }

    function toggleFullscreen(e) {
      if (e) e.stopPropagation();
      unlockAudioOnGesture();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }

    function formatTime(sec) {
      const s = Math.max(0, Number(sec) || 0);
      const mins = String(Math.floor(s / 60)).padStart(2, "0");
      const secs = String(s % 60).padStart(2, "0");
      return `${mins}:${secs}`;
    }

    // 1. Dengarkan Bank Soal
    db.ref(cfg.GAME_RULES.QUESTIONS_PATH).on("value", (snap) => {
      const val = snap.val();
      if (val && Array.isArray(val.questions)) {
        const map = {};
        val.questions.forEach(q => { map[q.id] = q; });
        questionBank = map;
        if (currentState && currentState.view === "QUESTION") {
          lastRenderedKey = null;
          renderStage(currentState);
        }
      }
    });

    // 2. Status Koneksi
    db.ref(".info/connected").on("value", (snap) => {
      const dot = document.getElementById("connDot");
      if (!dot) return;
      dot.className = snap.val() === true
        ? "w-2 h-2 rounded-full bg-emerald-400 opacity-75"
        : "w-2 h-2 rounded-full bg-rose-500 animate-ping";
    });

    // 3. Dengarkan Live State
    db.ref(cfg.GAME_RULES.STATE_PATH).on("value", (snap) => {
      const state = snap.val();
      if (!state) {
        renderDefaultStandby();
        return;
      }

      if (state.reloadCommand && state.reloadCommand > pageBootTime) {
        window.location.reload();
        return;
      }

      // Trigger SFX dari Operator
      if (state.sfxEvent && state.sfxEvent.id) {
        if (lastPlayedSfxId === null) {
          lastPlayedSfxId = state.sfxEvent.id;
        } else if (state.sfxEvent.id !== lastPlayedSfxId) {
          lastPlayedSfxId = state.sfxEvent.id;
          safeSfxCall("play", state.sfxEvent.type);
        }
      }

      // Overlay Hitung Mundur 3, 2, 1
      const cd = state.memorizeCountdown;
      const overlay = document.getElementById("countdownOverlay");
      const subEl = document.getElementById("countdownSubtitle");
      const numEl = document.getElementById("countdownNumber");
      if (cd && cd.active && cd.label) {
        overlay.classList.remove("hidden");
        subEl.textContent = cd.subtitle || "FASE MENGHAFAL DIMULAI DALAM";
        if (lastCountdownId !== cd.id) {
          lastCountdownId = cd.id;
          numEl.classList.remove("animate-countdown-pop");
          void numEl.offsetWidth;
          numEl.textContent = cd.label;
          numEl.classList.add("animate-countdown-pop");
        }
      } else {
        overlay.classList.add("hidden");
      }

      currentState = state;
      updateChromeVisibility(state);
      renderAnswerResultOverlay(state);
      renderStage(state);
      renderLeaderboard(state);
      updateTimerInPlace(state);
    });

    // 4. Loop Lokal 100ms — Prioritaskan Update Jam Sebelum Audio
    setInterval(() => {
      if (currentState && currentState.timer) {
        updateTimerInPlace(currentState);
      }
      syncAudioBanner();
    }, 100);

    function updateChromeVisibility(state) {
      const isCleanFullCanvas = ["STANDBY", "PREPARATION", "PICK_DIFFICULTY"].includes(state.view);
      const header = document.getElementById("stageHeader");
      const minBtn = document.getElementById("minimalFullscreenBtn");
      const footer = document.getElementById("leaderboardFooter");
      const sessionBadge = document.getElementById("sessionBadge");

      if (sessionBadge) {
        sessionBadge.textContent = state.sessionLabel || "SESI 1";
      }

      if (isCleanFullCanvas) {
        header.classList.add("hidden");
        footer.classList.add("hidden");
        minBtn.classList.remove("hidden");
      } else if (state.view === "SCORE_CHART") {
        header.classList.remove("hidden");
        footer.classList.add("hidden");
        minBtn.classList.add("hidden");
      } else {
        header.classList.remove("hidden");
        footer.classList.remove("hidden");
        minBtn.classList.add("hidden");
      }
    }

    // Overlay Modal Tengah untuk Jawaban Benar / Jawaban Salah
    function renderAnswerResultOverlay(state) {
      const overlay = document.getElementById("answerResultOverlay");
      const qRes = state.questionResult;
      const shouldShow = state.view === "QUESTION" && Boolean(qRes && qRes.evaluated);

      if (!shouldShow) {
        overlay.classList.add("hidden");
        overlay.innerHTML = "";
        lastResultOverlayKey = null;
        return;
      }

      const key = JSON.stringify({
        qId: state.activeQuestionId,
        isCorrect: qRes.isCorrect,
        points: qRes.points
      });

      if (key === lastResultOverlayKey) return;
      lastResultOverlayKey = key;

      const isCorrect = Boolean(qRes.isCorrect);
      const points = Number(qRes.points) || 0;

      overlay.classList.remove("hidden");

      if (isCorrect) {
        overlay.innerHTML = `
          <div class="result-modal-correct animate-result-modal w-full max-w-2xl rounded-[1.75rem] px-10 py-12 md:px-14 md:py-14 text-center">
            <svg class="w-11 h-11 text-emerald-300 mx-auto mb-3 drop-shadow-[0_0_14px_rgba(110,231,183,0.55)]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" />
            </svg>

            <h2 class="font-display text-4xl sm:text-5xl md:text-[3.35rem] font-black text-emerald-200 tracking-[0.06em] uppercase leading-none drop-shadow-[0_4px_20px_rgba(16,185,129,0.35)]">
              JAWABAN BENAR!
            </h2>

            <div class="mt-4 text-xl md:text-2xl font-extrabold text-emerald-50 tracking-[0.14em] uppercase">
              +${points} POIN
            </div>
          </div>
        `;
      } else {
        overlay.innerHTML = `
          <div class="result-modal-wrong animate-result-modal w-full max-w-2xl rounded-[1.75rem] px-10 py-12 md:px-14 md:py-14 text-center">
            <svg class="w-11 h-11 text-rose-300 mx-auto mb-3 drop-shadow-[0_0_14px_rgba(253,164,175,0.55)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round">
              <path d="M6 6L18 18M18 6L6 18" />
            </svg>

            <h2 class="font-display text-4xl sm:text-5xl md:text-[3.35rem] font-black text-rose-200 tracking-[0.06em] uppercase leading-none drop-shadow-[0_4px_20px_rgba(244,63,94,0.35)]">
              JAWABAN SALAH!
            </h2>

            <div class="mt-4 text-xl md:text-2xl font-extrabold text-rose-50 tracking-[0.14em] uppercase">
              +0 POIN
            </div>
          </div>
        `;
      }
    }

    function getStandbyMarkup() {
      return `
        <div class="relative flex flex-col items-center justify-center text-center px-6">
          <div class="absolute w-[34rem] h-[34rem] rounded-full bg-amber-400/10 blur-3xl animate-aura-loop pointer-events-none"></div>
          <div class="animate-standby-loop relative z-10">
            <div class="font-display text-xl md:text-2xl font-bold text-[#dfb24c] uppercase mb-3 animate-standby-subtitle">
              GAME 1
            </div>
            <h1 class="font-display text-5xl sm:text-7xl md:text-8xl font-black tracking-[0.12em] gold-shimmer-text leading-tight">
              NUSANTARA VAULT
            </h1>
          </div>
        </div>
      `;
    }

    function renderDefaultStandby() {
      document.getElementById("stageHeader").classList.add("hidden");
      document.getElementById("leaderboardFooter").classList.add("hidden");
      document.getElementById("minimalFullscreenBtn").classList.remove("hidden");
      document.getElementById("stageContainer").innerHTML = getStandbyMarkup();
    }

    function updateTimerInPlace(state) {
      const timer = state.timer || { remaining: 0, running: false, duration: 360 };
      const rem = getExactRemainingSeconds(timer);
      const dur = Number(timer.duration) || 360;
      const isRunning = Boolean(timer.running) && rem > 0;
      const isCritical = isRunning && rem <= 5;
      const isEvaluated = Boolean(state.questionResult && state.questionResult.evaluated);

      const clockEl = document.getElementById("liveClockValue");
      if (clockEl && !isEvaluated) {
        clockEl.textContent = formatTime(rem);
        if (state.view === "MEMORIZE") {
          clockEl.className = `font-clock text-7xl sm:text-8xl md:text-[9.5rem] font-bold leading-none tracking-wider my-3 ${isCritical ? 'timer-critical' : 'gold-clock-text'}`;
        } else if (state.view === "QUESTION") {
          clockEl.className = `font-clock text-4xl md:text-5xl font-bold px-5 py-2 rounded-2xl bg-[#040a18] border border-amber-400/35 ${isCritical ? 'timer-critical' : 'text-white'}`;
        } else {
          clockEl.className = `font-clock text-4xl md:text-5xl font-bold px-5 py-2 rounded-xl bg-[#040a18] border border-amber-400/30 ${isCritical ? 'timer-critical' : 'text-[#f6e08d]'}`;
        }
      }

      if (state.view === "MEMORIZE") {
        const elapsed = Math.max(0, dur - rem);
        let statusText = "SIAP DIMULAI";
        if (rem === 0) statusText = "WAKTU HABIS";
        else if (isRunning) statusText = "WAKTU BERJALAN";
        else if (elapsed > 0) statusText = "DIJEDA";

        const statusEl = document.getElementById("memorizeStatusText");
        const elapsedEl = document.getElementById("memorizeElapsedText");
        if (statusEl) statusEl.textContent = statusText;
        if (elapsedEl) elapsedEl.textContent = `BERLALU ${formatTime(elapsed)}`;
      }

      if (timer.running && timer.endTime) {
        if (rem > 0 && rem < dur) {
          const tickKey = `${state.view}_${timer.endTime}_${rem}`;
          if (lastTickSoundKey !== tickKey) {
            lastTickSoundKey = tickKey;
            if (state.view === "MEMORIZE") {
              safeSfxCall("memorizeTick", rem <= 10);
            } else if (rem <= 5) {
              safeSfxCall("tick");
            }
          }
        } else if (rem === 0) {
          const upKey = `${state.view}_${timer.endTime}`;
          if (lastTimeUpKey !== upKey) {
            lastTimeUpKey = upKey;
            safeSfxCall("timeUp");
          }
        }
      }
    }

    function renderStage(state) {
      const container = document.getElementById("stageContainer");
      const teams = (state.teams || []).slice(0, state.teamCount || 3);
      const activeTeam = teams[state.activeTeamIndex || 0] || teams[0];
      const timer = state.timer || { remaining: 0, running: false, duration: 360 };
      const rem = getExactRemainingSeconds(timer);
      const isCritical = timer.running && rem > 0 && rem <= 5;

      const renderKey = JSON.stringify({
        view: state.view,
        teamCount: state.teamCount,
        activeTeamIndex: state.activeTeamIndex,
        activeTeamName: activeTeam ? activeTeam.name : "",
        activeTeamQuota: activeTeam ? activeTeam.quota : null,
        selectedCategory: state.selectedCategory,
        activeQuestionId: state.activeQuestionId,
        openedBoxes: state.openedBoxes,
        scores: teams.map(t => `${t.name}:${t.score}`)
      });

      if (renderKey === lastRenderedKey) {
        updateTimerInPlace(state);
        return;
      }
      lastRenderedKey = renderKey;

      // 1. FASE STANDBY
      if (state.view === "STANDBY") {
        container.innerHTML = getStandbyMarkup();
        return;
      }

      // 2. FASE PERSIAPAN
      if (state.view === "PREPARATION") {
        container.innerHTML = `
          <div class="relative flex items-center justify-center text-center px-6">
            <div class="absolute w-[32rem] h-[32rem] rounded-full bg-amber-400/12 blur-3xl animate-aura-loop pointer-events-none"></div>
            <div class="animate-prep-loop relative z-10">
              <h1 class="font-display text-6xl sm:text-7xl md:text-[6.5rem] font-black tracking-[0.16em] gold-shimmer-text leading-[1.08]">
                FASE<br/>PERSIAPAN
              </h1>
            </div>
          </div>
        `;
        return;
      }

      // 3. FASE MEMILIH KESULITAN
      if (state.view === "PICK_DIFFICULTY") {
        container.innerHTML = `
          <div class="relative flex flex-col items-center justify-center text-center px-6">
            <div class="absolute w-[32rem] h-[32rem] rounded-full bg-amber-400/12 blur-3xl animate-aura-loop pointer-events-none"></div>
            <div class="animate-prep-loop relative z-10">
              <div class="text-sm md:text-base font-extrabold uppercase tracking-[0.38em] text-[#dfb24c] mb-4">
                GILIRAN ${activeTeam.name}
              </div>
              <h1 class="font-display text-5xl sm:text-7xl md:text-[5.5rem] font-black tracking-[0.14em] gold-hero-text leading-[1.12]">
                FASE MEMILIH<br/>KESULITAN
              </h1>
            </div>
          </div>
        `;
        return;
      }

      // 4. FASE MEMORIZE / MENGHAFAL
      if (state.view === "MEMORIZE") {
        const dur = Number(timer.duration) || 360;
        const elapsed = Math.max(0, dur - rem);

        let statusText = "SIAP DIMULAI";
        if (rem === 0) statusText = "WAKTU HABIS";
        else if (timer.running) statusText = "WAKTU BERJALAN";
        else if (elapsed > 0) statusText = "DIJEDA";

        container.innerHTML = `
          <div class="w-full max-w-4xl px-4">
            <div class="navy-panel rounded-[2rem] py-10 md:py-12 px-6 text-center relative overflow-hidden">
              <div class="text-xs md:text-sm font-extrabold uppercase tracking-[0.38em] text-[#dfb24c] mb-4">
                FASE MENGHAFAL
              </div>

              <div id="liveClockValue" class="font-clock text-7xl sm:text-8xl md:text-[9.5rem] font-bold leading-none tracking-wider my-3 ${isCritical ? 'timer-critical' : 'gold-clock-text'}">
                ${formatTime(rem)}
              </div>

              <div class="mt-6 text-xs md:text-sm font-bold uppercase tracking-[0.28em] text-slate-400">
                <span id="memorizeStatusText">${statusText}</span>
                <span class="mx-2 text-amber-400">•</span>
                <span id="memorizeElapsedText">BERLALU ${formatTime(elapsed)}</span>
              </div>
            </div>
          </div>
        `;
        return;
      }

      // 5. LAYER 1 (3 KARTU KESULITAN)
      if (state.view === "LAYER_1") {
        const quota = activeTeam.quota || { MUDAH: 2, SEDANG: 2, SULIT: 1 };
        const categories = [
          {
            key: "MUDAH",
            label: "MUDAH",
            poin: "+100 POIN",
            badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
            accent: "text-emerald-300",
            rem: quota.MUDAH,
            max: 2,
            dealClass: "deal-from-pivot-left"
          },
          {
            key: "SEDANG",
            label: "SEDANG",
            poin: "+200 POIN",
            badge: "bg-amber-500/15 text-amber-300 border-amber-400/35",
            accent: "text-amber-300",
            rem: quota.SEDANG,
            max: 2,
            dealClass: "deal-from-pivot-center"
          },
          {
            key: "SULIT",
            label: "SULIT",
            poin: "+300 POIN",
            badge: "bg-rose-500/15 text-rose-300 border-rose-400/35",
            accent: "text-rose-300",
            rem: quota.SULIT,
            max: 1,
            dealClass: "deal-from-pivot-right"
          }
        ];

        container.innerHTML = `
          <div class="w-full max-w-6xl px-4 flex flex-col items-center">
            <div class="w-full navy-panel rounded-2xl px-6 py-3.5 mb-6 flex items-center justify-between animate-reveal">
              <div>
                <div class="text-[11px] uppercase tracking-[0.25em] text-[#dfb24c] font-bold">Giliran Memilih Kategori</div>
                <div class="text-2xl md:text-3xl font-black text-white">${activeTeam.name}</div>
              </div>
              <div class="flex items-center gap-4">
                <div class="text-right">
                  <div class="text-[11px] uppercase tracking-widest text-slate-400 font-bold">Waktu Pilih</div>
                  <div class="text-xs text-slate-400">Kategori & Kotak</div>
                </div>
                <div id="liveClockValue" class="font-clock text-4xl md:text-5xl font-bold px-5 py-2 rounded-xl bg-[#040a18] border border-amber-400/30 ${isCritical ? 'timer-critical' : 'text-[#f6e08d]'}">
                  ${formatTime(rem)}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-6 w-full relative">
              ${categories.map(c => {
                const isLocked = c.rem <= 0;
                return `
                  <div class="${c.dealClass}">
                    <div class="category-card ${isLocked ? 'locked' : ''} h-full rounded-3xl p-7 flex flex-col items-center text-center">
                      <span class="px-4 py-1.5 rounded-full border text-xs font-extrabold tracking-widest ${c.badge} mb-5">
                        ${c.poin}
                      </span>
                      <h3 class="font-display text-3xl md:text-4xl font-black text-white tracking-wider mb-4">
                        ${c.label}
                      </h3>
                      <div class="w-full border-t border-slate-700/60 pt-4 mt-auto">
                        ${isLocked
                          ? `<div class="text-rose-400 font-extrabold text-base tracking-wider">🔒 KUOTA HABIS</div>`
                          : `<div class="text-slate-400 text-xs uppercase tracking-wider">Sisa Kuota ${activeTeam.name}</div>
                             <div class="text-3xl font-black ${c.accent} mt-1">${c.rem} <span class="text-sm font-semibold text-slate-400">/ ${c.max} Soal</span></div>`
                        }
                      </div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
        return;
      }

      // 6. LAYER 2 (GRID NOMOR KOTAK BRANKAS)
      if (state.view === "LAYER_2") {
        const cat = state.selectedCategory || "MUDAH";
        const count = cfg.GAME_RULES.BOX_COUNTS[cat] || 8;
        const prefix = cat === "MUDAH" ? "M" : (cat === "SEDANG" ? "S" : "H");
        const cols = cat === "SULIT" ? 3 : 4;
        const gridCols = cat === "SULIT" ? "grid-cols-3 max-w-4xl" : "grid-cols-4 max-w-5xl";
        const openedBoxes = state.openedBoxes || {};

        let boxesHtml = "";
        for (let i = 1; i <= count; i++) {
          const boxId = `${prefix}-${i}`;
          const isUsed = Boolean(openedBoxes[boxId]);
          const idx = i - 1;
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const centerCol = (cols - 1) / 2;
          const centerRow = 0.5;
          const pivotX = Math.round((centerCol - col) * 140);
          const pivotY = Math.round((centerRow - row) * 90);
          const delayMs = Math.round((Math.abs(centerCol - col) + Math.abs(centerRow - row)) * 45);

          boxesHtml += `
            <div class="deal-vault-box" style="--pivot-x: ${pivotX}px; --pivot-y: ${pivotY}px; animation-delay: ${delayMs}ms;">
              <div class="vault-box ${isUsed ? 'used' : ''} rounded-2xl h-32 md:h-36 flex flex-col items-center justify-center p-4">
                ${isUsed
                  ? `<div class="text-2xl mb-1">🔒</div>
                     <div class="text-xs font-bold text-slate-400 uppercase tracking-widest">${boxId}</div>
                     <div class="text-[11px] text-slate-500 mt-0.5">TERKUNCI</div>`
                  : `<div class="text-[10px] font-bold tracking-[0.25em] text-[#dfb24c]/80 uppercase mb-1">BRANKAS</div>
                     <div class="font-display text-4xl md:text-5xl font-black text-white">${i}</div>
                     <div class="text-xs font-clock text-slate-400 mt-1">${boxId}</div>`
                }
              </div>
            </div>
          `;
        }

        container.innerHTML = `
          <div class="w-full max-w-6xl px-4 flex flex-col items-center">
            <div class="w-full navy-panel rounded-2xl px-6 py-3.5 mb-6 flex items-center justify-between animate-reveal">
              <div class="flex items-center gap-4">
                <span class="px-4 py-1.5 rounded-xl bg-[#dfb24c] text-[#040a18] font-black text-base tracking-wider">
                  KATEGORI ${cat}
                </span>
                <div>
                  <div class="text-[11px] uppercase tracking-widest text-slate-400 font-bold">Tim Aktif</div>
                  <div class="text-2xl font-black text-white">${activeTeam.name}</div>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="text-right text-xs text-slate-400 font-bold uppercase tracking-wider">Sisa Waktu Pilih</div>
                <div id="liveClockValue" class="font-clock text-4xl md:text-5xl font-bold px-5 py-2 rounded-xl bg-[#040a18] border border-amber-400/30 ${isCritical ? 'timer-critical' : 'text-[#f6e08d]'}">
                  ${formatTime(rem)}
                </div>
              </div>
            </div>

            <div class="grid ${gridCols} gap-5 w-full">
              ${boxesHtml}
            </div>
          </div>
        `;
        return;
      }

      // 7. LAYAR SOAL TERBUKA
      if (state.view === "QUESTION") {
        const qId = state.activeQuestionId;
        const q = questionBank[qId] || {
          id: qId || "-",
          kategori: state.selectedCategory || "MUDAH",
          poin: 100,
          topik: "Wawasan Kebangsaan",
          pertanyaan: "Soal belum tersinkronisasi. Operator silakan klik Sync Soal."
        };

        container.innerHTML = `
          <div class="w-full max-w-5xl px-4">
            <div class="navy-panel rounded-3xl p-8 md:p-10 relative overflow-hidden">
              <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/60 pb-5 mb-7">
                <div class="flex items-center gap-3">
                  <span class="px-4 py-1.5 rounded-xl bg-[#dfb24c] text-[#040a18] font-black text-base tracking-wider">
                    KOTAK ${q.id}
                  </span>
                  <span class="px-4 py-1.5 rounded-xl bg-[#0d1d42] border border-amber-400/30 text-[#f6e08d] font-bold text-sm">
                    ${q.kategori} • +${q.poin} POIN
                  </span>
                  <span class="px-3.5 py-1.5 rounded-xl bg-[#0a1633] text-slate-300 text-xs font-semibold">
                    ${q.topik || "Wawasan Kebangsaan"}
                  </span>
                </div>

                <div class="flex items-center gap-3">
                  <div class="text-right">
                    <div class="text-[11px] uppercase tracking-widest text-slate-400 font-bold">Penjawab</div>
                    <div class="text-base font-black text-[#dfb24c]">${activeTeam.name}</div>
                  </div>
                  <div id="liveClockValue" class="font-clock text-4xl md:text-5xl font-bold px-5 py-2 rounded-2xl bg-[#040a18] border border-amber-400/35 ${isCritical ? 'timer-critical' : 'text-white'}">
                    ${formatTime(rem)}
                  </div>
                </div>
              </div>

              <div class="min-h-[175px] flex items-center justify-center text-center px-4">
                <p class="text-3xl md:text-4xl font-bold text-white leading-snug">
                  ${q.pertanyaan}
                </p>
              </div>
            </div>
          </div>
        `;
        return;
      }

      // 8. FASE PEROLEHAN SKOR SEMENTARA (DIAGRAM BATANG ANIMASI)
      if (state.view === "SCORE_CHART") {
        const maxRef = Math.max(900, ...teams.map(t => Number(t.score) || 0));
        const highestScore = Math.max(...teams.map(t => Number(t.score) || 0));
        const colsClass = teams.length === 2 ? "grid-cols-2 max-w-3xl" : "grid-cols-3 max-w-5xl";

        container.innerHTML = `
          <div class="w-full max-w-5xl px-4 animate-reveal flex flex-col items-center">
            <div class="text-center mb-6">
              <div class="text-xs font-extrabold uppercase tracking-[0.35em] text-[#dfb24c] mb-1.5">
                GAME 1 • NUSANTARA VAULT
              </div>
              <h2 class="font-display text-4xl md:text-5xl font-black gold-hero-text tracking-wider">
                PEROLEHAN SKOR SEMENTARA
              </h2>
            </div>

            <div class="w-full navy-panel rounded-[2rem] p-7 md:p-9 relative">
              <div class="grid ${colsClass} gap-8 md:gap-12 mx-auto items-end">
                ${teams.map((t, idx) => {
                  const score = Number(t.score) || 0;
                  const isLeader = highestScore > 0 && score === highestScore;
                  const targetPct = score <= 0 ? 4 : Math.max(10, Math.min(100, Math.round((score / maxRef) * 100)));
                  const q = t.quota || { MUDAH: 2, SEDANG: 2, SULIT: 1 };
                  const answeredCount = 5 - ((q.MUDAH || 0) + (q.SEDANG || 0) + (q.SULIT || 0));

                  return `
                    <div class="flex flex-col items-center">
                      <div id="chartScoreNum_${idx}" class="font-clock text-4xl md:text-5xl font-bold mb-3 ${isLeader ? 'text-[#f6e08d]' : 'text-white'}">
                        0
                      </div>

                      <div class="score-bar-track w-24 md:w-32 h-56 md:h-64 rounded-2xl p-2 flex items-end justify-center relative overflow-hidden">
                        <div id="chartBarFill_${idx}"
                          data-target-height="${targetPct}%"
                          style="height: 4%;"
                          class="w-full rounded-xl ${isLeader ? 'score-bar-fill-leader' : 'score-bar-fill-normal'}">
                        </div>
                      </div>

                      <div class="mt-4 text-center">
                        <div class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-1 ${isLeader ? 'bg-[#dfb24c] text-[#040a18]' : 'bg-[#0e1e45] text-slate-400'}">
                          ${isLeader ? '★ UNGGUL' : `TIM ${idx + 1}`}
                        </div>
                        <div class="text-lg md:text-xl font-black text-white uppercase tracking-wide">
                          ${t.name}
                        </div>
                        <div class="text-xs text-slate-400 font-semibold mt-0.5">
                          ${Math.max(0, answeredCount)} / 5 Soal Selesai
                        </div>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        `;

        requestAnimationFrame(() => {
          setTimeout(() => {
            teams.forEach((t, idx) => {
              const barEl = document.getElementById(`chartBarFill_${idx}`);
              const numEl = document.getElementById(`chartScoreNum_${idx}`);
              const targetScore = Number(t.score) || 0;
              if (barEl) barEl.style.height = barEl.getAttribute("data-target-height");
              if (numEl) animateNumberCount(numEl, 0, targetScore, 950);
            });
          }, 80);
        });
        return;
      }

      // 9. SESI SELESAI (KLASEMEN AKHIR)
      if (state.view === "FINISHED") {
        const sorted = [...teams].sort((a, b) => b.score - a.score);
        container.innerHTML = `
          <div class="w-full max-w-4xl text-center animate-reveal px-4">
            <div class="inline-block px-5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[#f6e08d] text-xs font-extrabold tracking-[0.28em] uppercase mb-3">
              SELURUH KUOTA SOAL SELESAI
            </div>
            <h2 class="font-display text-4xl md:text-5xl font-black gold-hero-text mb-7">
              KLASEMEN AKHIR NUSANTARA VAULT
            </h2>
            <div class="space-y-4">
              ${sorted.map((t, idx) => `
                <div class="flex items-center justify-between px-8 py-5 rounded-2xl ${idx === 0 ? 'team-card-active' : 'team-card-clean'}">
                  <div class="flex items-center gap-5">
                    <span class="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl ${idx === 0 ? 'bg-[#dfb24c] text-[#040a18]' : 'bg-[#0e1e45] text-slate-300'}">
                      #${idx + 1}
                    </span>
                    <span class="text-2xl md:text-3xl font-black text-white">${t.name}</span>
                  </div>
                  <div class="font-clock text-3xl md:text-4xl font-bold text-[#f6e08d]">
                    ${t.score} <span class="text-base font-sans font-bold text-slate-400">POIN</span>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }
    }

    function animateNumberCount(el, start, end, duration) {
      if (end === start) {
        el.textContent = end;
        return;
      }
      const startTime = performance.now();
      function step(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(start + (end - start) * eased);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function renderLeaderboard(state) {
      const footer = document.getElementById("leaderboardFooter");
      if (["STANDBY", "PREPARATION", "PICK_DIFFICULTY", "SCORE_CHART"].includes(state.view)) {
        footer.innerHTML = "";
        lastLeaderboardKey = null;
        return;
      }

      const teams = (state.teams || []).slice(0, state.teamCount || 3);
      const activeIdx = state.activeTeamIndex || 0;
      const isPlaying = ["LAYER_1", "LAYER_2", "QUESTION"].includes(state.view);
      const isMemorize = state.view === "MEMORIZE";

      const lbKey = JSON.stringify({
        view: state.view,
        activeIdx,
        teams
      });
      if (lbKey === lastLeaderboardKey) return;
      lastLeaderboardKey = lbKey;

      const gridClass = teams.length === 2 ? "grid-cols-2 max-w-4xl" : "grid-cols-3 max-w-6xl";

      footer.innerHTML = `
        <div class="grid ${gridClass} gap-4 mx-auto">
          ${teams.map((team, idx) => {
            const isActive = isPlaying && idx === activeIdx;
            const q = team.quota || { MUDAH: 2, SEDANG: 2, SULIT: 1 };
            return `
              <div class="${isActive ? 'team-card-active' : 'team-card-clean'} rounded-2xl px-6 py-4 flex items-center justify-between">
                <div>
                  <div class="flex items-center gap-2 mb-0.5">
                    <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">TIM ${idx + 1}</span>
                    ${isActive ? '<span class="px-2 py-0.5 rounded bg-[#dfb24c] text-[#040a18] text-[10px] font-black uppercase tracking-wider">GILIRAN</span>' : ''}
                  </div>
                  <div class="text-lg md:text-xl font-extrabold text-white tracking-wide uppercase">${team.name}</div>
                  ${!isMemorize ? `
                    <div class="flex items-center gap-1.5 mt-1.5 text-[11px] font-bold">
                      <span class="px-2 py-0.5 rounded ${q.MUDAH > 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800/70 text-slate-500 line-through'}">M:${q.MUDAH}</span>
                      <span class="px-2 py-0.5 rounded ${q.SEDANG > 0 ? 'bg-amber-500/15 text-amber-300' : 'bg-slate-800/70 text-slate-500 line-through'}">S:${q.SEDANG}</span>
                      <span class="px-2 py-0.5 rounded ${q.SULIT > 0 ? 'bg-rose-500/15 text-rose-300' : 'bg-slate-800/70 text-slate-500 line-through'}">H:${q.SULIT}</span>
                    </div>
                  ` : ''}
                </div>
                <div class="font-clock text-4xl md:text-5xl font-bold ${isActive ? 'text-[#f6e08d]' : 'text-[#dfb24c]'}">
                  ${team.score}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }
  </script>
</body>
</html>