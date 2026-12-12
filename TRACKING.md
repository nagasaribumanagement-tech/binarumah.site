# Penjejakan binarumah.site — Audit & Konfigurasi GTM / GA4

Dokumen ini ialah rujukan tunggal untuk penjejakan produksi. Sumber produksi
ialah `binarumah-waterproofing/deploy/`; fail di root dan `blog/*.html` di luar
folder deploy adalah legacy dan **tidak** di-deploy.

> **Kemas kini 10 Disember 2026 (Fasa 2):** dokumen lama telah ditulis semula.
> Versi lama tersilap menyatakan `tracking.js` dipasang pada semua halaman dan
> `generate_lead` dicetuskan oleh borang pelayar sebelum redirect ke `/success`.
> Kod semasa **tidak** melakukan perkara itu — lihat §2–§3. Jika mana-mana tag
> GTM mengikut panduan lama, betulkannya mengikut dokumen ini.
>
> **Kemas kini 11 Disember 2026 (SEO/GEO Final, diluluskan pemilik):**
> beacon Cloudflare manual kini pada semua 17 halaman; `tracking.js` dan
> `site.js` yang tidak dirujuk telah dipadam; kadar harga disatukan dalam
> `assets/js/price-rates.js`. Tiada perubahan pada container GTM, Measurement
> ID atau kontrak event — lihat FINAL-SEO-GEO-REPORT-2026-12-11.md.
>
> **Kemas kini 12 Disember 2026 (AI-Ready Lead Phase 2, diluluskan pemilik):**
> pengesahan telefon mudah alih Malaysia + medan honeypot `website_url`
> pada semua borang lead (`assets/js/lead-validation.js`); nombor telefon
> dinormalkan ke format +60 dalam mesej WhatsApp; event baharu
> `calculator_started` (halaman kalkulator khusus, sekali per sesi) dan
> dedupe `calculator_estimate` untuk input yang sama. Tiada perubahan
> pada container GTM/Measurement ID; **tiada** `generate_lead` dari pelayar.

## 1. Seni bina

- **GTM-only.** HTML hanya memuatkan snippet `GTM-559HHV25` (head + noscript)
  dan `assets/js/tracking-ga4.js`. Tiada `gtag.js`, `gtag('config', ...)` atau
  Google Ads hardcoded dalam HTML. Disahkan dengan carian kod pada semua
  17 halaman deploy.
- **Satu container:** `GTM-559HHV25` — tepat 2 kemunculan setiap halaman:
  snippet `<script>` di head + `<noscript><iframe>` selepas `<body>`. Itu
  corak standard GTM, **bukan** pemuatan berganda.
- **GA4:** `G-RYK3F6GNT0` (dipasang melalui GTM).
- **Google Ads:** `AW-18567463725` (hanya jika tagnya diaktifkan dalam GTM).
- Semua fail JS penjejakan hanya menulis ke `window.dataLayer`; GTM yang
  menghantar tag ke GA4/Ads.
- `tracking-ga4.js` dimuatkan **sekali** pada setiap satu daripada 17 halaman
  dan mempunyai guard `window.__binarumahWaTrackingBound` supaya listener
  tidak berganda walaupun skrip dimuatkan dua kali secara tidak sengaja.
- Tanpa handler inline `onclick` dan tanpa `gtag(...)` hardcoded ditemui.

### Fail JS tidak dirujuk (hygiene, bukan pemuatan berganda)

> **Kemas kini 11 Disember 2026 (diluluskan pemilik):** kedua-dua fail di
> bawah telah **dipadam** daripada `deploy/assets/js/` — tiada halaman yang
> merujuknya (disahkan dengan carian kod keseluruhan folder deploy), jadi
> tiada kesan fungsi. Kekalkannya dalam git history jika perlu dipulihkan.

| Fail | Status |
|---|---|
| `assets/js/tracking.js` | **Dipadam 11 Dis 2026.** Dahulu salinan identik `tracking-ga4.js` yang tidak dirujuk mana-mana halaman. |
| `assets/js/site.js` | **Dipadam 11 Dis 2026.** Dahulu mengandungi logik handler lama yang tidak dirujuk mana-mana halaman. |

### Cloudflare Web Analytics beacon (bukan GA4)

> **Kemas kini 11 Disember 2026 (diluluskan pemilik):** pemilik memilih cara
> **snippet manual**. Snippet beacon `cloudflareinsights.com` yang sama
> (token sama) kini wujud **sekali pada semua 17 halaman** deploy — 8 halaman
> yang dahulu tiada (`/kos-bina-rumah-2027`, `/kalkulator-kos-rumah`,
> `/panduan`, `/jangan-bina-2027`, `/privacy`, `/terms`, `/success`, `404`)
> telah ditambah snippet tersebut sebelum `</body>`. Jangan hidupkan beacon
> automatik di dashboard Cloudflare selagi snippet manual ini ada, bagi
> mengelakkan kira berganda. Beacon ini hanya analitik Cloudflare (bukan
> GA4) dan tidak menghantar sebarang event `dataLayer`/lead.

## 2. Hasil audit kod (10 Disember 2026)

| Semakan | Status |
|---|---|
| Snippet GTM head + noscript pada semua 17 halaman | ✅ |
| `gtag/js` / `gtag('config', ...)` hardcoded | ✅ tiada |
| `tracking-ga4.js` sekali setiap halaman | ✅ 17/17 |
| Handler `onclick` inline yang menduplikasi event | ✅ tiada |
| `generate_lead` dihantar dari pelayar | ✅ **tiada di mana-mana** |
| Tag/trigger dalam container `GTM-559HHV25` yang diterbitkan | ⚠️ perlu disahkan dalam UI GTM (tidak dapat disahkan dari repo) |
| Sama ada `whatsapp_click` ditanda sebagai key event/conversion di GA4 | ⚠️ perlu disahkan dalam UI GA4 — **jangan** tandakannya sebagai lead |

Audit kod ini hanya mengesahkan snippet dan event pada halaman. Konfigurasi
tag, trigger dan versi container mesti disemak dalam UI Google Tag Manager.
Tanpa tag GA4/Ads yang diterbitkan, tiada hit GA4/Ads dihantar walaupun event
`dataLayer` betul.

## 3. Kontrak event (semasa, disahkan dalam kod)

Semua event di bawah ialah event **niat sahaja**. Tiada satu pun daripadanya
bermakna “lead diterima”.

### `whatsapp_click` — niat klik WhatsApp

Dicetuskan dalam `assets/js/tracking-ga4.js` apabila pengguna klik pautan
`wa.me` / `api.whatsapp.com` / `web.whatsapp.com` / `whatsapp:`, atau elemen
`#waBtn` / `[data-whatsapp]`.

Parameter: `page_location`, `page_path` (dinormalisasi, cth. `/waterproofing`),
`link_url` (tanpa query string), `service_type`
(`house_construction` / `renovation` / `waterproofing` / `general_enquiry`),
`cta_location`, `lead_source`, `section_id`, `link_text` (maks 80 aksara).

> `whatsapp_click` **tidak boleh** ditandakan sebagai key event GA4 yang
> mewakili lead, dan tidak boleh menjadi trigger conversion Google Ads.

### `phone_click` — niat klik panggilan

Dicetuskan dalam fail yang sama untuk pautan `tel:`.
Parameter: `page_location`, `page_path`, `link_url`, `service_type`,
`cta_location`. Niat sahaja — bukan panggilan yang benar-benar berlaku.

### `form_submit_attempt` — cubaan menghantar borang

Dicetuskan oleh handler borang (homepage `#leadForm`, waterproofing
`#wpLeadForm`, dan borang panduan blog) dengan
`validation_status: invalid|valid`. Cubaan yang sah kemudian menyediakan
mesej WhatsApp dan menghantar ke `/success`. Parameter: `form_name`,
`form_location`, `lead_source`, `page_path`, `validation_status`.

Pengesahan pelayar sejak 12 Dis 2026 (`assets/js/lead-validation.js`):
nama sekurang-kurangnya 2 aksara mengandungi huruf; telefon mesti nombor
mudah alih Malaysia yang sah (cth. `012-345 6789`, `011-5591 9344`,
`+60...`) dan dinormalkan ke format +60 dalam mesej WhatsApp; homepage &
blog juga menyemak keluasan 400–12,000 kps; medan honeypot tersembunyi
`website_url` yang terisi menolak penyerahan. Kegagalan mana-mana semakan
menghantar `validation_status: invalid` **sekali**, menetapkan
`aria-invalid` + fokus pada medan berkenaan, dan tidak membuka WhatsApp.

### `whatsapp_handoff` — mesej WhatsApp disediakan

Dicetuskan selepas `form_submit_attempt` yang sah, sebelum tab dibuka ke
WhatsApp. Ia hanya bermakna mesej telah **disediakan** untuk dihantar —
pengguna masih perlu tekan Send dalam WhatsApp. Parameter sama seperti di atas
(tanpa `validation_status`).

### `calculator_estimate` — anggaran kalkulator dikira

Dicetuskan dalam `assets/js/kalkulator.js` (halaman kalkulator) dan handler
inline kalkulator homepage, dengan pakej, keluasan, kadar dan
`estimate_low` / `estimate_high`. Anggaran sahaja — bukan sebut harga.
Sejak 12 Dis 2026, penghantaran semula dengan input yang sama tidak
menghantar event ini semula (dedupe mengikut lebar×panjang×tingkat×pakej
di kalkulator khusus; pakej×kps×tingkat×bilik×lokasi di homepage).

### `calculator_started` — pengguna mula mengira (halaman kalkulator khusus)

Dicetuskan dalam `assets/js/kalkulator.js` **sekali** apabila input
pengguna sendiri menghasilkan kiraan sah pertama (atau pada submit sah
pertama). Kiraan lalai semasa halaman dimuatkan tidak mencetuskan event
ini. Parameter: `page_path`, `package`, `package_label`,
`floor_area_sqft`, `storey`. Niat sahaja — bukan anggaran yang dihantar
dan bukan lead. Tag GTM untuk event ini perlu ditambah dalam UI GTM
(§4.2) jika ingin melaporkannya di GA4; ketiadaan tag tidak menjejaskan
event lain.

### `generate_lead` — TIDAK dihantar dari pelayar

Tiada kod pelayar dalam repo yang menghantar `generate_lead`. Klik,
serahan borang, handoff WhatsApp dan lawatan ke `/success` semuanya **bukan**
lead yang disahkan. Lead hanya wujud apabila pertanyaan benar-benar diterima
oleh perniagaan (lihat §5).

## 4. Konfigurasi GTM yang diperlukan

Semua langkah di bawah dibuat dalam UI Google Tag Manager, kemudian
**Submit → Publish**. Semak dahulu sama ada tag sedia ada sudah wujud —
jangan tambahkan tag yang sama dua kali.

### 4.1 Satu Google tag sahaja (GA4 + Ads destination)

1. **Tags → New → Google tag**, Tag ID: `G-RYK3F6GNT0`.
2. Triggering: `Initialization - All Pages`.
3. Jika Google Ads diperlukan: pada tag yang sama, **Configuration → Add
   destination** → `AW-18567463725`.
4. Jangan buat Google tag kedua untuk `AW-18567463725` secara berasingan
   serentak dengan langkah 3. Pilih **satu** kaedah sahaja.

### 4.2 Tag GA4 event (laporan niat, bukan conversion)

Cipta tag **Google Analytics: GA4 Event** berasingan untuk setiap event niat
yang ingin dilaporkan: `whatsapp_click`, `phone_click`,
`form_submit_attempt`, `whatsapp_handoff`, `calculator_estimate`,
`calculator_started`.

- Measurement ID: `G-RYK3F6GNT0`; Event name sepadan; trigger **Custom Event**
  dengan nama yang sama.
- Parameter mengikut §3.
- **Jangan** tandakan mana-mana event ini sebagai key event (conversion) di
  GA4. Ia metrik niat untuk pengoptimuman halaman, bukan lead.

### 4.3 Conversion Ads hanya untuk lead sebenar

- Jangan trigger conversion Google Ads daripada `whatsapp_click`,
  `phone_click`, `form_submit_attempt`, `whatsapp_handoff`,
  `calculator_started` atau `calculator_estimate`.
- Conversion lead sebenar direkodkan mengikut §5, bukan oleh klik pelayar.

## 5. Cara merekod lead yang benar-benar diterima (cadangan)

Lead sebenar hanya wujud apabila mesej/pertanyaan **diterima** oleh
Nagasaribu Consultancy. Pilihan mengikut tahap usaha:

1. **Log manual berstruktur (boleh mula hari ini, tanpa kod):** setiap
   pertanyaan WhatsApp yang diterima direkodkan dalam CRM/Sheet dengan tarikh,
   nama, telefon, daerah, skop, sumber (halaman/located via `lead_source`
   dalam mesej) dan status tindak balas. Ini menjadi rekod kebenaran untuk
   kiraan lead; GA4 kekal metrik niat.
2. **Measurement Protocol GA4 dari backend (masa hadapan):** apabila borang
   backend atau WhatsApp Business API webhook menerima mesej secara sah,
   server menghantar event `generate_lead` melalui Measurement Protocol
   dengan `client_id` pelayar berkenaan. Ini satu-satunya cara yang sah
   untuk `generate_lead` mewakili lead diterima.
3. **Import conversion luar talian Google Ads:** simpan `gclid` (parameter
   klik iklan) bersama rekod lead manual dalam langkah 1, kemudian import
   sebagai conversion luar talian di Google Ads apabila lead disahkan.
   Memerlukan perubahan kod kecil untuk menangkap dan menyimpan `gclid`
   — hanya laksanakan selepas keputusan pemilik.

Jangan sekali-kali menukar event niat sedia ada menjadi conversion semata-mata
untuk “menampakkan” angka lead.

## 6. Ujian (selepas sebarang perubahan GTM)

1. Buka GTM **Preview** dan sambung ke `https://binarumah.site/`.
2. Klik pautan WhatsApp: `whatsapp_click` mesti muncul **sekali**.
3. Klik pautan telefon: `phone_click` mesti muncul **sekali**.
4. Hantar borang dengan medan kosong: `form_submit_attempt` dengan
   `validation_status=invalid` muncul **sekali**, tiada `whatsapp_handoff`.
5. Hantar borang yang sah: `form_submit_attempt` (valid) dan
   `whatsapp_handoff` masing-masing muncul **sekali**; **tiada**
   `generate_lead`.
6. Buka `/success` secara terus: tiada event lead; hanya event halaman biasa.
7. Gunakan kalkulator: `calculator_started` muncul **sekali** apabila
   kiraan sah pertama daripada input anda dikira; `calculator_estimate`
   muncul **sekali** untuk setiap set input unik yang diserahkan
   (serahan semula tanpa perubahan input tidak menghantar semula).
   Borang dengan format telefon tidak sah (cth. teks rawak atau landline
   `03-...`): `form_submit_attempt` dengan `validation_status=invalid`
   muncul sekali, medan ditanda `aria-invalid`, tiada `whatsapp_handoff`.
8. Semak Tag Assistant: hanya **satu** Google tag `G-RYK3F6GNT0` dimuatkan
   setiap halaman.

## 7. Perkara yang tidak boleh dilakukan

- Jangan tambah `<script src="https://www.googletagmanager.com/gtag/js?...">`
  atau `gtag('config', ...)` dalam HTML.
- Jangan hantar `generate_lead` dari pelayar, dan jangan push apa-apa event
  conversion di `/success`.
- Jangan tandakan `whatsapp_click` / `phone_click` / `calculator_estimate`
  sebagai key event lead di GA4 atau conversion Ads.
- Jangan tambah container GTM kedua, dan jangan tambah Google tag yang sama
  dua kali dalam satu container.
- Jangan edit fail legacy di root dan anggap ia produksi.
- Jangan muatkan dua fail tracking yang sama serentak pada halaman yang
  sama, dan jangan hidupkan beacon automatik Cloudflare bersama snippet
  manual sedia ada.

## 8. Fail berkaitan

- `binarumah-waterproofing/deploy/assets/js/tracking-ga4.js` — `whatsapp_click`, `phone_click`.
- `binarumah-waterproofing/deploy/assets/js/kalkulator.js` — `calculator_estimate`.
- `binarumah-waterproofing/deploy/index.html` — borang homepage (`form_submit_attempt`, `whatsapp_handoff`) + kalkulator homepage.
- `binarumah-waterproofing/deploy/waterproofing.html` — borang waterproofing.
- `binarumah-waterproofing/deploy/blog/panduan-bina-rumah-{rawang,subang-jaya,kuala-lumpur}.html` — borang blog.
- `binarumah-waterproofing/deploy/success.html` — tiada event lead.
- `binarumah-waterproofing/deploy/assets/js/price-rates.js` — single source
  of truth kadar RM125–145 / RM150–180 / RM185–230 yang digunakan oleh
  `kalkulator.js` dan kalkulator homepage (fallback nilai sama jika gagal
  dimuat). Bukan fail tracking.
- `binarumah-waterproofing/deploy/assets/js/lead-validation.js` — pengesahan
  telefon mudah alih Malaysia, penormalan +60, nama & honeypot untuk semua
  borang lead (sejak 12 Dis 2026). Bukan fail tracking.
- `tracking.js` dan `site.js` — dipadam 11 Dis 2026 (lihat §1); masih ada
  dalam git history.
