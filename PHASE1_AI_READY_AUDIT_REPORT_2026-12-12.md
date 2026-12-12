# BINARUMAH.SITE — Phase 1: Audit Teknikal (Read-Only)

Tarikh: 12 Disember 2026 · Status: **Diluluskan pemilik untuk Phase 2**
Skop: audit penuh tanpa mengubah kod produksi (tiada deploy, tiada migrasi,
tiada perubahan env/secret). Laporan ini menggantikan draf awal yang
mengandungi kesilapan analisis (parser JSON-LD sebaris dan H1 terpotong);
semua dapatan di bawah disahkan semula daripada kod sumber.

## A. Ringkasan Eksekutif

Produksi binarumah.site sihat dan telah dioptimumkan SEO/GEO pada
11 Dis 2026 (deploy Version `8a7e7b92`, pengesahan 24/24). Phase 1 untuk
naik taraf lead-generation AI-ready mendapati tiada penghalang kritikal:
seni bina statik kekal, kadar harga satu sumber kebenaran, dan kontrak
tracking niat-vs-lead sudah betul. Kerja Phase 2 yang diluluskan adalah
penambahbaikan minimum pada pengesahan borang, kesinambungan kalkulator
→ borang lead, dan kebersihan event analitik — semuanya dilaksanakan
tanpa menyentuh harga, penjenamaan, GTM/GA4/Ads atau konfigurasi
Cloudflare.

## B. Teknologi & Seni Bina

- **Framework:** Tiada framework SPA. HTML statik + JS vanilla di-deploy
  sebagai Cloudflare Worker static assets (`wrangler.jsonc`, direktori
  `binarumah-waterproofing/deploy/`, `not_found_handling: 404-page`).
- **Bahasa/alat:** HTML5, CSS tersuai (`assets/css/site.css`,
  `waterproofing.css`, `pages.css`, `panduan.css`, `styles-blog.css`),
  JS vanilla. Tiada `package.json`/lockfile dalam repo.
- **Routing:** Berasaskan fail; `_redirects` memetakan varian `.html` dan
  trailing-slash ke URL kanonik bersih dengan 301 kekal.
- **Backend/database:** Tiada. Borang berfungsi di pelayar sahaja:
  validasi → mesej WhatsApp `wa.me/601155919344` dalam tab baharu →
  redirect `/success`. Tiada penyimpanan lead di pelayan.
- **Integrasi:** GTM `GTM-559HHV25` (snippet + noscript, sekali setiap
  halaman), GA4 `G-RYK3F6GNT0` melalui GTM, Google Ads
  `AW-18567463725` jika tag diaktifkan dalam GTM, beacon Cloudflare
  Web Analytics manual, Google Fonts (Manrope + Plus Jakarta Sans).

## C. Inventori Halaman & Laluan (17 halaman deploy)

`index.html`, `waterproofing.html`, `kalkulator-kos-rumah.html`,
`kos-bina-rumah-2027.html`, `jangan-bina-2027.html`, `panduan.html`,
`privacy.html`, `terms.html`, `success.html` (noindex — betul tidak
berada dalam sitemap), `404.html`, dan 7 panduan daerah di `blog/`
(Bangi-Kajang, Klang, Kuala Lumpur, Rawang, Sepang, Shah Alam,
Subang Jaya). Semua canonical unik dan sepadan dengan sitemap
(15 URL). Semakan pautan dalaman tidak menemui pautan rosak;
`success.html` sengaja `noindex, nofollow`.

## D. Penilaian Kalkulator

Dua kalkulator berkongsi kadar daripada `assets/js/price-rates.js`
(Asas RM125–145, Standard RM150–180, Premium RM185–230 /kps) dengan
fallback nilai sama:

1. **Homepage (`#estForm`):** keluasan lantai penuh (slider 600–6000
   + input 400–12000), tingkat, bilik, tahap spesifikasi, lokasi.
   Hasil julat bajet + pecahan kos + anggaran pinjaman; mesej WhatsApp
   membawa semua parameter. Pilihan lokasi (nilai 0.98–1.05) **tidak**
   digunakan dalam pengiraan — sengaja dikekalkan supaya tiada
   multiplier harga yang belum disahkan diperkenalkan.
2. **Halaman khusus (`kalkulator-kos-rumah.html` + `kalkulator.js`):**
   lebar × panjang × tingkat; validasi julat (lebar 5–150, panjang
   5–200, kawasan 100–20,000 kps); hasil GUI + pautan WhatsApp dengan
   ringkasan penuh. Unit test lulus (30×50 asas RM187,500–217,500 ;
   30×50×2 premium RM555,000–690,000 ; 20×30 standard RM90,000–108,000).

Isu ditemui: `calculator_estimate` boleh dihantar berulang untuk input
yang sama, dan tiada event membezakan "mula mengira" daripada "kiraan
dihantar" (lihat §G).

## E. Penilaian Lead Generation

7 borang: homepage `#leadForm` (nama, telefon, daerah, skop,
keluasan, keperluan, consent), homepage `#estForm` (kalkulator),
`#wpLeadForm` (waterproofing), `#blogLeadForm` ×3 (Rawang, Subang Jaya,
Kuala Lumpur), `#calcForm` (kalkulator khusus — tiada handler submit,
klik WhatsApp sahaja).

Dapatan utama (disahkan dalam kod handler):

- Validasi asal hanya menyemak nama/telefon **tidak kosong** + consent.
  Tiada semakan format telefon — nombor tidak sah boleh masuk ke mesej
  WhatsApp dan menyukarkan susulan.
- `keluasan2` dalam `#leadForm` bebas daripada kalkulator homepage
  (lalai 1,500) — anggaran yang dikira pengguna tidak dibawa ke borang
  lead secara automatik.
- Tiada perlindungan spam di pelayar (honeypot/hidden field tiada).
- Anti-duplicate submit (`data-submitting`) sudah ada dan betul:
  ditetapkan hanya selepas validasi lulus.
- **Perbezaan kritik dikekalkan:** `whatsapp_click`, `phone_click`,
  `form_submit_attempt`, `whatsapp_handoff`, `calculator_estimate`
  adalah event *niat* sahaja. Tiada `generate_lead` dihantar dari
  pelayar di mana-mana (disahkan dengan grep). Lead sebenar hanya wujud
  apabila mesej diterima perniagaan — rekod manual/CRM atau Measurement
  Protocol dari backend pada masa hadapan (TRACKING.md §5).

## F. SEO & Kesiapan AI

- Tajuk/meta unik untuk semua halaman perkhidmatan/kandungan;
  canonical bersih; OG/Twitter lengkap pada halaman utama.
- `sitemap.xml`: 15 URL; `robots.txt`: enjin carian & AI-search
  dibenarkan, bot latihan (GPTBot/ClaudeBot/Google-Extended) ditolak —
  pemisahan yang betul.
- `llms.txt`: ringkasan perniagaan/perkhidmatan/kadar/kawasan liputan
  yang lengkap dan tepat untuk pembaca AI.
- JSON-LD: `HomeAndConstructionBusiness` di homepage; `FAQPage` pada
  halaman perkhidmatan/panduan dengan soalan yang kelihatan di halaman
  (semakan semula: tiada soalan hilang — dapatan awal yang mendakwa
  sebaliknya adalah kesilapan parser dan telah dibetulkan).
- Alt text: 40 imej, kesemuanya mempunyai `alt`.
- H1 panduan daerah berbeza mengikut daerah (dakwaan "H1 berganda"
  awal adalah artefak pemotongan teks dan tidak benar).

## G. Analitik

Kontrak dikuatkuasakan dalam `assets/js/tracking-ga4.js` (guard
anti-duplicate, parameter piawai GA4, `service_type`) dan
`TRACKING.md`. Kesenjangan yang ditemui: tiada event
`calculator_started`; `calculator_estimate` tanpa dedupe.
Konfigurasi tag dalam UI GTM/GA4 tidak dapat disahkan dari repo dan
kekal sebagai tindakan pemilik (TRACKING.md §2/§4).

## H. Prestasi & Keselamatan

- JS deploy ≈19.8 KB (5 fail), CSS ≈79.8 KB (5 fail). Imej PNG/JPG
  (tiada WebP/AVIF — peluang masa hadapan, bukan kecacatan).
  Satu script menyekat render di homepage: `price-rates.js`, yang
  diperlukan segerak oleh kalkulator inline sejurus selepasnya.
- Semakan secret (read-only): tiada API key/token/password terdedah
  dalam kod deploy/config (rujukan `secrets.*` dalam workflow dikecualikan).
- `.gitignore` meliputi `.wrangler/`, node_modules, artefak sistem.

## I. Isu Kritikal & Risiko (disusun mengikut keparahan)

| # | Keparahan | Isu | Bukti (fail) |
|---|---|---|---|
| 1 | High | Telefon tidak disahkan formatnya — lead tidak boleh dihubungi | handler `#leadForm`, `#wpLeadForm`, `#blogLeadForm` |
| 2 | High | Lead disahkan tidak boleh diukur dari pelayar (mengikut reka bentuk) — perniagaan perlu log CRM manual | tiada backend; TRACKING.md §5 |
| 3 | Medium | Anggaran kalkulator homepage tidak dibawa ke borang lead | `keluasan2` bebas di `index.html` |
| 4 | Medium | `calculator_estimate` berganda untuk input sama; tiada `calculator_started` | `kalkulator.js`, handler waBtn homepage |
| 5 | Low | Tiada honeypot anti-spam pada borang lead | semua borang lead |
| 6 | Low | `lastmod` sitemap halaman berubah belum dikemas kini | `sitemap.xml` |
| 7 | Info | Nilai lokasi 0.98–1.05 dalam option tidak digunakan — dikekalkan, tidak diaktifkan tanpa pengesahan pemilik | `index.html #district` |

## J. Cadangan Terkeutamaan → Pelan Phase 2 (diluluskan & dilaksanakan)

1. **High #1/#5:** helper bersama `assets/js/lead-validation.js` —
   pengesahan mudah alih MY, penormalan +60, nama ≥2 aksara,
   semakan keluasan 400–12,000, honeypot `website_url`; fallback
   berkelakuan lama jika helper gagal dimuat. Dipasang pada 5 halaman
   borang lead (homepage, waterproofing, 3 blog).
2. **Medium #3:** kalkulator homepage menyegerak `keluasan2` dan
   melampirkan ringkasan kiraan (kps/tingkat/bilik/spesifikasi/lokasi/
   anggaran) pada mesej WhatsApp borang lead — hanya selepas pengguna
   benar-benar mengubah kalkulator (`calcTouched`).
3. **Medium #4:** `calculator_started` sekali per sesi di kalkulator
   khusus; dedupe `calculator_estimate` pada kedua-dua kalkulator.
   Event niat sahaja; tag GTM pilihan pemilik (TRACKING.md §4.2).
4. **Low #6:** `lastmod` 2026-12-12 untuk 6 halaman yang berubah.
5. Kekal tidak berubah: harga/kadar, formula, multiplier lokasi
   (tidak diaktifkan), GTM/GA4/Ads ID & kontrak sedia ada, beacon
   Cloudflare, penjenamaan. Tiada `generate_lead` dari pelayar.

Butiran implementasi, ujian dan rekod deploy: lihat
`PHASE2-AI-READY-REPORT-2026-12-12.md`.
