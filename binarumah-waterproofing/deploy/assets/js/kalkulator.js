/* ============================================================
   BINARUMAH.SITE — Kalkulator Kos Rumah
   Pure calculation functions + DOM binding. No dependencies.
   Exports via module.exports for automated tests, and attaches
   window.KalkulatorKos for the browser.

   Kadar rujukan (RM/kps):
     Asas     125 – 145
     Standard 150 – 180
     Premium  185 – 230

   Keluasan = lebar × panjang × bilangan tingkat.
   Anggaran rendah = keluasan × kadar minimum pakej.
   Anggaran tinggi = keluasan × kadar maksimum pakej.
   Tiada pelarasan peratus tambahan di atas kadar pakej.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KalkulatorKos = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Single source of truth: window.BINARUMAH_PRICE_RATES (price-rates.js).
  // Fallback nilai sama jika fail itu gagal dimuat / dalam ujian Node.
  var _globalRates = (typeof globalThis !== 'undefined' && globalThis.BINARUMAH_PRICE_RATES) || null;
  function _pkg(key, label, min, max) {
    var g = _globalRates && _globalRates[key];
    return {
      label: (g && g.label) || label,
      min: (g && isFinite(g.min)) ? g.min : min,
      max: (g && isFinite(g.max)) ? g.max : max
    };
  }
  var PACKAGES = {
    asas: _pkg('asas', 'Asas', 125, 145),
    standard: _pkg('standard', 'Standard', 150, 180),
    premium: _pkg('premium', 'Premium', 185, 230)
  };

  var LIMITS = {
    width: { min: 5, max: 150 },
    length: { min: 5, max: 200 },
    area: { min: 100, max: 20000 }
  };

  function toNumber(value) {
    if (value === '' || value === null || value === undefined) return NaN;
    var normalised = String(value).trim().replace(/\s/g, '').replace(',', '.');
    if (normalised === '') return NaN;
    var n = Number(normalised);
    return isFinite(n) ? n : NaN;
  }

  function normalisePackage(value) {
    var key = String(value || 'asas').trim().toLowerCase();
    return PACKAGES[key] ? key : '';
  }

  function validate(input) {
    input = input || {};
    var errors = {};
    var width = toNumber(input.width);
    var length = toNumber(input.length);
    var storey = Number(input.storey);
    var packageKey = normalisePackage(input.package);

    if (!isFinite(width)) errors.width = 'Masukkan lebar rumah yang sah.';
    else if (width < LIMITS.width.min || width > LIMITS.width.max) {
      errors.width = 'Lebar mesti antara ' + LIMITS.width.min + ' dan ' + LIMITS.width.max + ' kaki.';
    }

    if (!isFinite(length)) errors.length = 'Masukkan panjang rumah yang sah.';
    else if (length < LIMITS.length.min || length > LIMITS.length.max) {
      errors.length = 'Panjang mesti antara ' + LIMITS.length.min + ' dan ' + LIMITS.length.max + ' kaki.';
    }

    if (storey !== 1 && storey !== 2) errors.storey = 'Pilih 1 atau 2 tingkat sahaja.';
    if (!packageKey) errors.package = 'Pilih pakej Asas, Standard atau Premium.';

    var area = NaN;
    if (!errors.width && !errors.length && !errors.storey) {
      area = width * length * storey;
      if (area < LIMITS.area.min || area > LIMITS.area.max) {
        errors.area = 'Keluasan ' + Math.round(area).toLocaleString('en-MY') + ' kps di luar julat kalkulator (' +
          LIMITS.area.min.toLocaleString('en-MY') + '–' + LIMITS.area.max.toLocaleString('en-MY') + ' kps). Sila semak semula.';
      }
    }

    var pkg = packageKey ? PACKAGES[packageKey] : null;
    return {
      valid: Object.keys(errors).length === 0,
      errors: errors,
      values: {
        width: width,
        length: length,
        storey: storey,
        package: packageKey,
        packageLabel: pkg ? pkg.label : '',
        rateMin: pkg ? pkg.min : NaN,
        rateMax: pkg ? pkg.max : NaN,
        area: area
      }
    };
  }

  function hitung(input) {
    var checked = validate(input);
    if (!checked.valid) {
      return { valid: false, errors: checked.errors };
    }
    var v = checked.values;
    return {
      valid: true,
      area: v.area,
      width: v.width,
      length: v.length,
      storey: v.storey,
      package: v.package,
      packageLabel: v.packageLabel,
      rateMin: v.rateMin,
      rateMax: v.rateMax,
      low: v.area * v.rateMin,
      high: v.area * v.rateMax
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
    PACKAGES: PACKAGES,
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
    var packageEl = document.getElementById('calcPackage');
    var errorEls = {
      width: document.getElementById('calcWidthErr'),
      length: document.getElementById('calcLengthErr'),
      storey: document.getElementById('calcStoreyErr'),
      package: document.getElementById('calcPackageErr'),
      area: document.getElementById('calcAreaErr')
    };
    var costOut = document.getElementById('calcCost');
    var areaOut = document.getElementById('calcAreaOut');
    var rateOut = document.getElementById('calcRateOut');
    var storeyOut = document.getElementById('calcStoreyOut');
    var noteOut = document.getElementById('calcNote');
    var waLink = document.getElementById('calcWa');
    var formMsg = document.getElementById('calcMsg');
    // calculator_started: dihantar sekali apabila pengguna mula
    // mendapat kiraan sah daripada input mereka sendiri (bukan
    // kiraan lalai semasa halaman dimuatkan).
    // calculator_estimate (submit) tidak dihantar semula jika
    // input tidak berubah sejak penghantaran terakhir.
    var startedSent = false;
    var lastEstimateSig = '';

    function noteCalculatorStarted(result) {
      if (startedSent || !result.valid) return;
      startedSent = true;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'calculator_started',
        page_path: '/kalkulator-kos-rumah',
        package: result.package,
        package_label: result.packageLabel,
        floor_area_sqft: Math.round(result.area),
        storey: result.storey
      });
    }

    function readInput() {
      return {
        width: widthEl.value,
        length: lengthEl.value,
        storey: storeyEl.value,
        package: packageEl.value
      };
    }

    function clearErrors() {
      Object.keys(errorEls).forEach(function (key) {
        if (errorEls[key]) errorEls[key].textContent = '';
      });
      [widthEl, lengthEl, packageEl, storeyEl].forEach(function (el) {
        if (el) el.removeAttribute('aria-invalid');
      });
    }

    function showErrors(errors) {
      Object.keys(errors).forEach(function (key) {
        if (errorEls[key]) errorEls[key].textContent = errors[key];
      });
      if (errors.width) widthEl.setAttribute('aria-invalid', 'true');
      if (errors.length) lengthEl.setAttribute('aria-invalid', 'true');
      if (errors.package) packageEl.setAttribute('aria-invalid', 'true');
      if (errors.storey) storeyEl.setAttribute('aria-invalid', 'true');
    }

    function buildWaMessage(result) {
      return 'Assalamualaikum, saya nak sebut harga bina rumah.%0A%0A' +
        'Lebar: ' + encodeURIComponent(K.formatNumber(result.width)) + ' kaki%0A' +
        'Panjang: ' + encodeURIComponent(K.formatNumber(result.length)) + ' kaki%0A' +
        'Tingkat: ' + encodeURIComponent(result.storey) + '%0A' +
        'Keluasan binaan: ' + encodeURIComponent(K.formatNumber(result.area)) + ' kps%0A' +
        'Pakej: ' + encodeURIComponent(result.packageLabel) + ' (RM' +
          encodeURIComponent(K.formatNumber(result.rateMin)) + '–' +
          encodeURIComponent(K.formatNumber(result.rateMax)) + '/kps)%0A' +
        'Anggaran indikatif: ' + encodeURIComponent(K.formatRM(result.low) + ' – ' + K.formatRM(result.high)) + '%0A%0A' +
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
      rateOut.textContent = 'RM ' + K.formatNumber(result.rateMin) + ' – RM ' + K.formatNumber(result.rateMax) + '/kps';
      storeyOut.textContent = result.storey + ' tingkat';
      noteOut.textContent = 'Anggaran indikatif pada pakej ' + result.packageLabel + ' (RM' +
        K.formatNumber(result.rateMin) + '–' + K.formatNumber(result.rateMax) +
        '/kps). Bukan sebut harga mengikat; kos akhir bergantung pada lukisan, keadaan tapak, spesifikasi, akses, kelulusan dan skop yang dipersetujui.';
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
      noteCalculatorStarted(result);
      var sig = [result.width, result.length, result.storey, result.package].join('|');
      if (sig === lastEstimateSig) return;
      lastEstimateSig = sig;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'calculator_estimate',
        page_path: '/kalkulator-kos-rumah',
        package: result.package,
        package_label: result.packageLabel,
        floor_area_sqft: Math.round(result.area),
        rate_min_per_sqft: result.rateMin,
        rate_max_per_sqft: result.rateMax,
        storey: result.storey,
        estimate_low: Math.round(result.low),
        estimate_high: Math.round(result.high)
      });
    });

    [widthEl, lengthEl, storeyEl, packageEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () { noteCalculatorStarted(calculate(false)); });
      el.addEventListener('change', function () { noteCalculatorStarted(calculate(false)); });
    });

    calculate(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
