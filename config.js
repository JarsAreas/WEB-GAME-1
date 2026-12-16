/**
 * Konfigurasi Global — Game 1: Civic Mystery Box (Babak Final)
 * Critical Champions Season 1 | OSIS Satya SMA Negeri 1 Praya
 */

window.APP_CONFIG = {
  // 1. PIN Keamanan Panel Operator
  OPERATOR_PIN: "2026",

  // 2. Endpoint Google Apps Script (Database 30 Soal Civic Mystery Box)
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxBO3MXcamvP6ZjRLz6zA1XuI-1EcWgqZu8rLRphZJZX3Z3WY1gJc9ptlzVLN8dZcDQ/exec",

  // 3. Konfigurasi Firebase Realtime Database (Server Singapore)
  FIREBASE_CONFIG: {
    databaseURL: "https://civic-mystery-box-default-rtdb.asia-southeast1.firebasedatabase.app/"
  },

  // 4. Konstanta Aturan Permainan Civic Mystery Box (Babak Final)
  GAME_RULES: {
    STAGE_LABEL: "BABAK FINAL",
    GAME_TITLE: "CIVIC MYSTERY BOX",
    STATE_PATH: "civic_mystery_box/live_state",
    CARDS_PATH: "civic_mystery_box/question_bank",
    TIMERS: {
      PREPARATION: 180,   // 03:00 (3 menit persiapan & undian urutan)
      MAIN_SESSION: 1800, // 30:00 (30 menit sesi utama 30 kotak soal)
      RECAP: 420,         // 07:00 (7 menit rekapitulasi & pengesahan skor)
      ANSWER: 30          // 00:30 (30 detik diskusi & jawab setelah juri baca soal)
    },
    BOXES_PER_TEAM: 10,   // Masing-masing tim punya 10 kotak (formasi 5x2)
    POINTS_CORRECT: 100,  // +100 poin per jawaban benar
    MAX_SCORE: 1000,      // Skor maksimal 1.000 poin per tim
    DEFAULT_TEAMS: [
      { name: "TIM MARIZEL", boardCode: "PAKET A" },
      { name: "TIM IDR", boardCode: "PAKET B" },
      { name: "TIM INTELION", boardCode: "PAKET C" }
    ]
  }
};
