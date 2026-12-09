/* ============================================================
   BINARUMAH.SITE — Kalkulator Kos Rumah
   Pure calculation functions + DOM binding. No dependencies.
   Exports via module.exports for automated tests, and attaches
   window.KalkulatorKos for the browser.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KalkulatorKos = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LIMITS = {
    width: { min: 5, max: 150 },
    length: { min: 5, max: 200 },
    rate: { min: 80, max: 400 },
    area: { min: 100, max: 20000 }
  };

  function toNumber(value) {
    if (value === '' || value === null || value === undefined) return NaN;
    var normalised = String(value).trim().replace(/\s/g, '').replace(',', '.');
    if (normalised === '') return NaN;
    var n = Number(normalised);
    return isFinite(n) ? n : NaN;
  }

  function validate(input) {
    input = input || {};
    var errors = {};
    var width = toNumber(input.width);
    var length = toNumber(input.length);
    var rate = toNumber(input.rate);
    var storey = Number(input.storey);

    if (!isFinite(width)) errors.width = 'Masukkan lebar rumah yang sah.';
    else if (width < LIMITS.width.min || width > LIMITS.width.max) {
      errors.width = 'Lebar mesti antara ' + LIMITS.width.min + ' dan ' + LIMITS.width.max + ' kaki.';
    }

    if (!isFinite(length)) errors.length = 'Masukkan panjang rumah yang sah.';
    else if (length < LIMITS.length.min || length > LIMITS.length.max) {
      errors.length = 'Panjang mesti antara ' + LIMITS.length.min + ' dan ' + LIMITS.length.max + ' kaki.';
    }

    if (storey !== 1 && storey !== 2) errors.storey = 'Pilih 1 atau 2 tingkat sahaja.';

    if (!isFinite(rate)) errors.rate = 'Masukkan kadar indikatif yang sah.';
    else if (rate < LIMITS.rate.min || rate > LIMITS.rate.max) {
      errors.rate = 'Kadar mesti antara RM' + LIMITS.rate.min + ' dan RM' + LIMITS.rate.max + ' sekaki persegi.';
    }

    var area = NaN;
    if (!errors.width && !errors.length && !errors.storey) {
      area = width * length * storey;
      if (area < LIMITS.area.min || area > LIMITS.area.max) {
        errors.area = 'Keluasan ' + Math.round(area).toLocaleString('en-MY') + ' kps di luar julat kalkulator (' + LIMITS.area.min.toLocaleString('en-MY') + '–' + LIMITS.area.max.toLocaleString('en-MY') + ' kps). Sila semak semula.';
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors,
      values: { width: width, length: length, rate: rate, storey: storey, area: area }
    };
  }

  function hitung(input) {
    var checked = validate(input);
    if (!checked.valid) {
      return { valid: false, errors: checked.errors };
    }
    var area = checked.values.area;
    var cost = area * checked.values.rate;
    return {
      valid: true,
      area: area,
      rate: checked.values.rate,
      storey: checked.values.storey,
      width: checked.values.width,
      length: checked.values.length,
      cost: cost,
      low: cost * 0.85,
      high: cost * 1.15
    };
  }

  function formatRM(n) {
    if (!isFinite(n)) return '—';
    try {
      return 'RM ' + Math.round(n).toLocaleString('ms-MY');
    } catch (e) {
      return 'RM ' + Math.round(n).toLocaleString();
    }
  }

  function formatNumber(n) {
    if (!isFinite(n)) return '—';
    try {
      return Math.round(n).toLocaleString('ms-MY');
    } catch (e) {
      return String(Math.round(n));
    }
  }

  return {
    LIMITS: LIMITS,
    validate: validate,
    hitung: hitung,
    formatRM: formatRM,
    formatNumber: formatNumber,
    toNumber: toNumber
  };
});

/* ---------- Browser binding ---------- */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  function init() {
    var form = document.getElementById('calcForm');
    if (!form || !window.KalkulatorKos) return;
    var K = window.KalkulatorKos;

    var widthEl = document.getElementById('calcWidth');
    var lengthEl = document.getElementById('calcLength');
    var storeyEl = document.getElementById('calcStorey');
    var rateEl = document.getElementById('calcRate');
    var errorEls = {
      width: document.getElementById('calcWidthErr'),
      length: document.getElementById('calcLengthErr'),
      storey: document.getElementById('calcStoreyErr'),
      rate: document.getElementById('calcRateErr'),
      area: document.getElementById('calcAreaErr')
    };
    var costOut = document.getElementById('calcCost');
    var areaOut = document.getElementById('calcAreaOut');
    var rateOut = document.getElementById('calcRateOut');
    var storeyOut = document.getElementById('calcStoreyOut');
    var noteOut = document.getElementById('calcNote');
    var waLink = document.getElementById('calcWa');
    var formMsg = document.getElementById('calcMsg');

    function readInput() {
      return {
        width: widthEl.value,
        length: lengthEl.value,
        storey: storeyEl.value,
        rate: rateEl.value
      };
    }

    function clearErrors() {
      Object.keys(errorEls).forEach(function (key) {
        if (errorEls[key]) errorEls[key].textContent = '';
      });
      [widthEl, lengthEl, rateEl, storeyEl].forEach(function (el) {
        if (el) el.removeAttribute('aria-invalid');
      });
    }

    function showErrors(errors) {
      Object.keys(errors).forEach(function (key) {
        if (errorEls[key]) errorEls[key].textContent = errors[key];
      });
      if (errors.width) widthEl.setAttribute('aria-invalid', 'true');
      if (errors.length) lengthEl.setAttribute('aria-invalid', 'true');
      if (errors.rate) rateEl.setAttribute('aria-invalid', 'true');
      if (errors.storey) storeyEl.setAttribute('aria-invalid', 'true');
    }

    function buildWaMessage(result) {
      return 'Assalamualaikum, saya nak sebut harga bina rumah.%0A%0A' +
        'Lebar: ' + encodeURIComponent(K.formatNumber(result.width)) + ' kaki%0A' +
        'Panjang: ' + encodeURIComponent(K.formatNumber(result.length)) + ' kaki%0A' +
        'Tingkat: ' + encodeURIComponent(result.storey) + '%0A' +
        'Keluasan: ' + encodeURIComponent(K.formatNumber(result.area)) + ' kps%0A' +
        'Kadar indikatif: RM' + encodeURIComponent(K.formatNumber(result.rate)) + '/kps%0A' +
        'Anggaran: ' + encodeURIComponent(K.formatRM(result.low) + ' – ' + K.formatRM(result.high)) + '%0A%0A' +
        'Sila hubungi saya untuk pengesahan skop dan sebut harga bertulis.';
    }

    function render(result) {
      if (!result.valid) {
        costOut.textContent = '—';
        areaOut.textContent = '—';
        rateOut.textContent = '—';
        storeyOut.textContent = '—';
        noteOut.textContent = 'Sila betulkan input yang ditanda sebelum pengiraan.';
        waLink.setAttribute('aria-disabled', 'true');
        waLink.href = 'https://wa.me/601155919344';
        return;
      }
      costOut.textContent = K.formatRM(result.low) + ' – ' + K.formatRM(result.high);
      areaOut.textContent = K.formatNumber(result.area) + ' kps';
      rateOut.textContent = 'RM ' + K.formatNumber(result.rate) + '/kps';
      storeyOut.textContent = result.storey + ' tingkat';
      noteOut.textContent = 'Anggaran pada kadar RM' + K.formatNumber(result.rate) + '/kps. Julat bawah/atas menggunakan ±15% untuk variasi skop dan kerja tapak.';
      waLink.removeAttribute('aria-disabled');
      waLink.href = 'https://wa.me/601155919344?text=' + buildWaMessage(result);
    }

    function calculate(showInline) {
      clearErrors();
      var result = K.hitung(readInput());
      if (!result.valid) {
        showErrors(result.errors);
        render(result);
        if (showInline && formMsg) formMsg.textContent = 'Sila semak input yang ditanda.';
        return result;
      }
      render(result);
      if (showInline && formMsg) formMsg.textContent = 'Anggaran dikira. Ini bukan sebut harga mengikat.';
      return result;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var result = calculate(true);
      if (!result.valid) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'calculator_estimate',
        page_path: '/kalkulator-kos-rumah',
        floor_area_sqft: Math.round(result.area),
        rate_per_sqft: result.rate,
        storey: result.storey,
        estimate_low: Math.round(result.low),
        estimate_high: Math.round(result.high)
      });
    });

    [widthEl, lengthEl, storeyEl, rateEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () { calculate(false); });
      el.addEventListener('change', function () { calculate(false); });
    });

    calculate(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
