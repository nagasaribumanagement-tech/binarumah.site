/* ============================================================
   BINARUMAH.SITE — Single source of truth kadar rujukan kos bina rumah
   Kadar RM/kps:
     Asas     125 - 145
     Standard 150 - 180
     Premium  185 - 230
   Digunakan oleh kalkulator halaman khusus (kalkulator.js) dan
   kalkulator homepage (index.html). Jika fail ini gagal dimuat,
   kedua-dua kalkulator menggunakan nilai fallback yang sama.
   Anggaran indikatif sahaja — bukan sebut harga mengikat.
   ============================================================ */
(function (root) {
  'use strict';
  var rates = {
    asas:     { label: 'Asas',     min: 125, max: 145 },
    standard: { label: 'Standard', min: 150, max: 180 },
    premium:  { label: 'Premium',  min: 185, max: 230 }
  };
  root.BINARUMAH_PRICE_RATES = rates;
  if (typeof module === 'object' && module.exports) {
    module.exports = rates;
  }
})(typeof self !== 'undefined' ? self : this);
