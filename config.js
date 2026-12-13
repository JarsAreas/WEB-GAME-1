/**
 * KONFIGURASI UTAMA - GAME 1: CROWN OF ARCHIPELAGO
 * Sinkronisasi instan via Firebase Realtime Database + Google Sheets (Bank_Soal & Rekap_Skor).
 */
const CONFIG = {
  // URL Firebase Realtime Database (sinkronisasi instan < 0.1 detik)
  FIREBASE_DB_URL: "https://crown-archipelago-default-rtdb.asia-southeast1.firebasedatabase.app",
  FIREBASE_STATE_PATH: "crown_of_archipelago/game1/live_state",

  // URL Google Apps Script Web App (/exec) untuk Bank_Soal & Rekap_Skor
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbz0hE_Pz2lfVZGmF_eV7zE1sBPnOqXLZI7ZIjKdgr_JRGMqTJWCJqkJGif-Qo3e8qEk/exec",

  // PIN keamanan untuk membuka panel remote operator.html
  OPERATOR_PIN: "2026",

  // Pengaturan durasi timer (dalam detik)
  MEMORIZE_DURATION_SEC: 600, // 10 Menit = 600 detik
  RECALL_DURATION_SEC: 20,    // 20 Detik

  // Key penyimpanan lokal untuk mode darurat offline & cache bank soal
  STORAGE_KEYS: {
    BANK_SOAL: "coa_bank_soal_fb_v1",
    SESI_LIST: "coa_sesi_list_fb_v1",
    LIVE_STATE: "coa_live_state_fb_v1",
    OPERATOR_AUTH: "coa_operator_unlocked_v1"
  }
};