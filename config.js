/**
 * Konfigurasi Global — Game 1: Nusantara Vault
 * Critical Champions Season 1 | OSIS Satya SMA Negeri 1 Praya
 */

window.APP_CONFIG = {
  // 1. PIN Keamanan Panel Operator
  OPERATOR_PIN: "2026",

  // 2. Endpoint Google Apps Script (Bank Soal)
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxFGfq25lafc0wzbobbsS0PEIXtntIUQ7R9afl_5XlE4SRksoMZseIyHX3TzksC1ac/exec",

  // 3. Konfigurasi Firebase Realtime Database (Server Singapore)
  FIREBASE_CONFIG: {
    databaseURL: "https://nusantara-vault-default-rtdb.asia-southeast1.firebasedatabase.app/"
  },

  // 4. Konstanta Aturan Permainan Nusantara Vault
  GAME_RULES: {
    STATE_PATH: "nusantara_vault/live_state",
    QUESTIONS_PATH: "nusantara_vault/question_bank",
    TIMERS: {
      MEMORIZE: 360, // 06:00 (6 menit)
      PICK_BOX: 10,  // 00:10 (10 detik pilih kategori & kotak)
      ANSWER: 20     // 00:20 (20 detik diskusi & jawab)
    },
    QUOTA_PER_TEAM: {
      MUDAH: 2,      // 2 soal x 100 poin = 200 poin
      SEDANG: 2,     // 2 soal x 200 poin = 400 poin
      SULIT: 1       // 1 soal x 300 poin = 300 poin (Maksimal 900 poin)
    },
    BOX_COUNTS: {
      MUDAH: 8,      // Grid 4x2
      SEDANG: 8,     // Grid 4x2
      SULIT: 6       // Grid 3x2
    }
  }
};