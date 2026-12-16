/**
 * Renderer Papan Kotak 3D — Civic Mystery Box (Formasi 5 Kolom x 2 Baris)
 * Dipisahkan dari tampilan.html agar kode ringan dan modular
 */

window.MatrixBoxes3D = (() => {
  function buildBoxMarkup(num, status, isSelected, delayMs) {
    const formattedNum = String(num).padStart(2, "0");

    let stateClass = "is-available";
    let topLabel = `<span class="text-[9px] font-extrabold uppercase tracking-[0.32em] text-[#dfb24c]/80 mt-6">KOTAK</span>`;
    let centerVisual = `<div class="font-display text-4xl xl:text-5xl font-black gold-hero-text leading-none">${formattedNum}</div>`;
    let bottomBadge = `<span class="px-2.5 py-0.5 rounded-full bg-[#040a18]/80 border border-amber-400/25 text-[9px] font-bold text-slate-300 tracking-widest">TERSEDIA</span>`;

    if (isSelected) {
      stateClass = "is-selected";
      topLabel = `<span class="text-[9px] font-black uppercase tracking-[0.3em] text-[#fef08a] mt-6">TERBUKA</span>`;
      centerVisual = `<div class="font-display text-4xl xl:text-5xl font-black text-white drop-shadow-[0_0_16px_rgba(254,240,138,0.65)] leading-none">${formattedNum}</div>`;
      bottomBadge = `<span class="px-3 py-0.5 rounded-full bg-[#dfb24c] text-[#040a18] text-[9px] font-black tracking-widest">AKTIF</span>`;
    } else if (status === "CORRECT") {
      stateClass = "is-correct";
      topLabel = `<span class="text-[9px] font-extrabold uppercase tracking-[0.26em] text-emerald-200/90 mt-6">KOTAK #${formattedNum}</span>`;
      centerVisual = `<div class="text-3xl xl:text-4xl font-black text-emerald-300 leading-none">✓</div>`;
      bottomBadge = `<span class="px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/45 text-emerald-100 text-[9px] font-black tracking-wider">+100 POIN</span>`;
    } else if (status === "WRONG" || status === "TIMEOUT") {
      stateClass = "is-burned";
      topLabel = `<span class="text-[9px] font-extrabold uppercase tracking-[0.26em] text-rose-200/80 mt-6">KOTAK #${formattedNum}</span>`;
      centerVisual = `<div class="text-3xl xl:text-4xl font-black text-rose-400 leading-none">✕</div>`;
      bottomBadge = `<span class="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/35 text-rose-200 text-[9px] font-extrabold tracking-wider">HANGUS • 0</span>`;
    }

    return `
      <div class="box3d-cell h-full" style="animation-delay: ${delayMs}ms;">
        <div class="real-box-3d ${stateClass}">
          <!-- Bayangan Lantai -->
          <div class="box3d-floor-shadow"></div>

          <!-- Sisi Atas & Samping Kanan (Ketebalan 3D) -->
          <div class="box3d-top-deck"></div>
          <div class="box3d-right-wall"></div>

          <!-- Cahaya Emas dari Dalam Kotak Saat Terbuka -->
          <div class="box3d-inner-radiance"></div>

          <!-- Tutup Kotak Berengsel 3D -->
          <div class="box3d-lid">
            <div class="box3d-lid-face">
              <div class="box3d-clasp"></div>
            </div>
          </div>

          <!-- Sisi Depan Kotak -->
          <div class="box3d-front">
            ${topLabel}
            ${centerVisual}
            ${bottomBadge}
          </div>
        </div>
      </div>
    `;
  }

  function renderBoardGrid({ boxesMap, selectedBoxNum, boxMax = 10 }) {
    let html = "";
    for (let num = 1; num <= boxMax; num++) {
      const status = (boxesMap || {})[String(num)] || "AVAILABLE";
      const isSelected = Number(selectedBoxNum) === num;
      const delayMs = (num - 1) * 35;
      html += buildBoxMarkup(num, status, isSelected, delayMs);
    }
    return html;
  }

  return { renderBoardGrid };
})();
