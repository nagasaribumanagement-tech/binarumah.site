/* ============================================================
   BINARUMAH.SITE — Pengesahan borang lead (frontend sahaja)
   - isValidMYPhone: nombor mudah alih Malaysia sahaja, kerana
     pertanyaan dihantar melalui WhatsApp. Landline ditolak dengan
     mesej yang jelas supaya pengguna boleh betulkan.
   - normaliseMYPhone: tukar kepada format antarabangsa +60...
     untuk mesej WhatsApp supaya rekod lead konsisten.
   - isHoneypotFilled: medan tersembunyi website_url hanya diisi
     bot automatik; manusia tidak nampak / tidak boleh tab ke situ.
   Fail ini hanya mengesahkan input pelayar. Ia TIDAK menghantar
   apa-apa ke pelayan dan TIDAK menghantar generate_lead.
   ============================================================ */
(function (root) {
  'use strict';

  function nationalNumber(value) {
    var cleaned = String(value || '').trim().replace(/[\s().-]/g, '');
    if (cleaned.charAt(0) === '+') cleaned = cleaned.slice(1);
    if (!/^\d+$/.test(cleaned)) return '';
    if (cleaned.indexOf('60') === 0 && cleaned.length >= 11) return cleaned.slice(2);
    if (cleaned.charAt(0) === '0') return cleaned.slice(1);
    return cleaned;
  }

  function isValidMYPhone(value) {
    var n = nationalNumber(value);
    // Nombor mudah alih MY selepas kod negara/baris hadapan:
    // 01X-XXXXXXX (9 digit) atau 011-XXXXXXXX (10 digit), bermula 1.
    return /^1\d{8,9}$/.test(n);
  }

  function normaliseMYPhone(value) {
    return isValidMYPhone(value) ? '+60' + nationalNumber(value) : String(value || '').trim();
  }

  function isValidName(value) {
    var t = String(value || '').trim();
    return t.length >= 2 && /[A-Za-z]/.test(t);
  }

  function isHoneypotFilled(form) {
    if (!form || typeof form.querySelector !== 'function') return false;
    var hp = form.querySelector('[name="website_url"]');
    return !!(hp && hp.value && String(hp.value).trim() !== '');
  }

  var api = {
    nationalNumber: nationalNumber,
    isValidMYPhone: isValidMYPhone,
    normaliseMYPhone: normaliseMYPhone,
    isValidName: isValidName,
    isHoneypotFilled: isHoneypotFilled
  };

  root.BINARUMAH_LEAD_VALIDATION = api;
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof self !== 'undefined' ? self : this);
