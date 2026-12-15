/**
 * Konfigurasi Global — Game 1: Nusantara Matrix (Babak Semifinal)
 * Critical Champions Season 1 | OSIS Satya SMA Negeri 1 Praya
 */

window.APP_CONFIG = {
  // 1. PIN Keamanan Panel Operator
  OPERATOR_PIN: "2026",

  // 2. Endpoint Google Apps Script (Database 60 Kartu Matrix)
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwfqd_S-R_IrCO3lA9C2idgcIE7W3Z3V4HjoNAOvKvjOe7wFawXteerzWU3hmP7_PvW/exec",

  // 3. Konfigurasi Firebase Realtime Database (Server Singapore)
  FIREBASE_CONFIG: {
    databaseURL: "https://nusantara-matrix-default-rtdb.asia-southeast1.firebasedatabase.app/"
  },

  // 4. Konstanta Aturan Permainan Nusantara Matrix
  GAME_RULES: {
    STATE_PATH: "nusantara_matrix/live_state",
    CARDS_PATH: "nusantara_matrix/card_bank",
    TIMERS: {
      PREPARATION: 120,    // 02:00 (2 menit persiapan & undian giliran)
      MEMORIZE_BOARD: 180, // 03:00 (3 menit per papan: Papan 1 & Papan 2)
      ANSWER: 30,          // 00:30 (30 detik diskusi & jawab per soal)
      RECAP: 60            // 01:00 (1 menit rekapitulasi skor)
    },
    QUESTIONS_PER_TEAM: 6, // Masing-masing tim mendapat 6 pertanyaan (total 12 soal)
    POINTS_CORRECT: 100,   // +100 poin per jawaban benar (maksimal 600 poin)
    MAX_SCORE: 600,
    SESSIONS: {
      "SESI 1": "PAKET A",
      "SESI 2": "PAKET B",
      "SESI 3": "PAKET C"
    }
  }
};