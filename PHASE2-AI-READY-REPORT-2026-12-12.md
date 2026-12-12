# BINARUMAH.SITE — Phase 2: AI-Ready Lead Generation (Implementasi & Deploy)

Tarikh: 12 Disember 2026 · Diluluskan pemilik selepas Phase 1
(`PHASE1_AI_READY_AUDIT_REPORT_2026-12-12.md`) · **SELESAI & DI-DEPLOY**

## Ringkasan

Perubahan minimum pada lapisan pengesahan borang dan analitik niat —
tanpa menyentuh harga, formula kalkulator, penjenamaan,
integrasi sedia ada, atau konfigurasi GTM/GA4/Ads/Cloudflare.
Tiada `generate_lead`, tiada dakwaan lead yang disahkan daripada klik,
dan tiada multiplier lokasi yang belum disahkan telah diaktifkan.

## Perubahan dilaksanakan

1. **`assets/js/lead-validation.js` (baharu)** — helper bersama:
   - `isValidMYPhone`: mudah alih Malaysia sahaja (awal `01x`, termasuk
     `+60`/`60`), kerana pertanyaan dihantar melalui WhatsApp.
   - `normaliseMYPhone`: seragamkan nombor ke format `+60...` dalam
     mesej WhatsApp supaya rekod lead konsisten.
   - `isValidName` (≥2 aksara, mengandungi huruf), `isHoneypotFilled`.
   - Dipasang pada homepage, waterproofing dan 3 blog berborang
     (Rawang, Subang Jaya, Kuala Lumpur). Jika fail gagal dimuat,
     handler kembali kepada semakan kosong lama — borang tidak rosak.
2. **Semua borang lead** — honeypot tersembunyi `website_url`
   (di luar tab order, screen-reader hidden); kegagalan validasi
   (nama/telefon/kawasan 400–12,000 kps/consent/honeypot) menghantar
   `form_submit_attempt` (`invalid`) sekali, menanda `aria-invalid`
   dan memfokus medan berkenaan. Laluan sah kekal:
   `form_submit_attempt` (`valid`) → `whatsapp_handoff` → WhatsApp →
   `/success`.
3. **Homepage kalkulator → borang lead** — selepas pengguna mengubah
   kalkulator (`calcTouched`), `keluasan2` disegerakkan dan ringkasan
   kiraan (kps, tingkat, bilik, spesifikasi+kadar, lokasi kalkulator,
   julat anggaran) dilampirkan pada mesej WhatsApp borang lead.
   Nilai lalai halaman tidak didakwa sebagai input pengguna.
   Pilihan lokasi (0.98–1.05) kekal tidak digunakan dalam harga.
4. **Kalkulator khusus (`kalkulator.js`)** — event baharu
   `calculator_started` sekali per sesi apabila input pengguna sendiri
   menghasilkan kiraan sah (bukan kiraan lalai semasa load);
   dedupe `calculator_estimate` untuk input yang sama pada kedua-dua
   kalkulator. Tag GTM untuk `calculator_started` adalah pilihan
   pemilik dalam UI GTM (TRACKING.md §4.2/§4.3 — kekal event niat,
   bukan conversion).
5. **`sitemap.xml`** — `lastmod` 2026-12-12 bagi 6 halaman yang berubah.
6. **`TRACKING.md`** — kontrak event dikemas kini (12 Dis 2026).

## Fail terlibat

- `binarumah-waterproofing/deploy/assets/js/lead-validation.js` (baharu)
- `binarumah-waterproofing/deploy/assets/js/kalkulator.js`
- `binarumah-waterproofing/deploy/index.html`
- `binarumah-waterproofing/deploy/waterproofing.html`
- `binarumah-waterproofing/deploy/blog/panduan-bina-rumah-{rawang,subang-jaya,kuala-lumpur}.html`
- `binarumah-waterproofing/deploy/sitemap.xml`
- `TRACKING.md`, `PHASE1_AI_READY_AUDIT_REPORT_2026-12-12.md`, laporan ini

## Ujian (semua lulus)

- Sintaks: `node --check` ke atas 6 fail JS deploy — OK.
- Parse inline: 12 blok `<script>` inline pada 6 halaman disentuh
  berjaya di-parse (`vm.Script`) — OK.
- Unit `kalkulator.js`: 30×50 Asas RM187,500–217,500; 30×50×2 Premium
  RM555,000–690,000; 20×30 Standard RM90,000–108,000; lebar <5 ditolak
  — PASS. Unit `lead-validation.js`: kes sah (`012-…`, `011-…`, `+60…`,
  `60…`) diterima & dinormalkan; kes tidak sah (kosong, pendek,
  landline `03-…`, teks) ditolak — PASS.
- Invariant kod: helper + honeypot tepat 1× pada 5 halaman borang;
  tiada push `generate_lead` dalam handler; `calculator_started`
  hadir dalam `kalkulator.js` + TRACKING.md.
- `wrangler dev` tempatan: `/`, `/waterproofing`, `/kalkulator-kos-rumah`,
  blog Rawang, `lead-validation.js`, sitemap/robots/llms kesemuanya 200;
  `/waterproofing.html` → 301 `/waterproofing`.
- `wrangler deploy --dry-run`: 59 fail aset, tiada ralat.

## Deploy produksi

- Branch: `feat/ai-ready-lead-phase2-2026-12-12` → merge `main`
  (`24a884b`, merge `a5b0129`), push ke `origin/main`.
- Perintah: `wrangler deploy --config wrangler.jsonc` (OAuth sesi ini).
- **Version ID: `94a84dd4-c431-4cb8-a852-c2f383dbc96e`**
  (8 aset baharu/diubah dimuat naik; worker `binarumah-site`).
- Pengesahan live 12 Dis 2026: **25/25 PASS** — URL kanonik 200;
  varian `.html`/trailing-slash 301; `lead-validation.js` &
  `price-rates.js` 200; `tracking.js`/`site.js` legacy 404;
  honeypot+validasi hadir di homepage/waterproofing/blog;
  `calculator_started`+dedupe dalam `kalkulator.js` live;
  sitemap `lastmod` 2026-12-12; robots/llms 200; tiada push
  `generate_lead` di halaman live.
  (Percubaan pertama dengan User-Agent lalai Python menerima 403
  daripada perlindungan bot Cloudflare — diselesaikan dengan
  User-Agent pelayar; bukan isu deploy.)

## Tindakan susulan pemilik (tiada kod diperlukan)

1. UI GTM: tambah tag GA4 Event pilihan untuk `calculator_started`
   (TRACKING.md §4.2) dan sahkan tiada tag sedia ada ditanda sebagai
   conversion lead; sahkan juga tetapan GA4 seperti sebelum ini.
2. Google Search Console: URL Inspection sekali untuk halaman berubah
   (`/`, `/waterproofing`, `/kalkulator-kos-rumah`, 3 blog berborang).
3. Log lead manual/CRM untuk perbualan WhatsApp yang benar-benar
   diterima (TRACKING.md §5) — satu-satunya rekod lead yang disahkan.
4. Credential Cloudflare yang pernah dikongsi dalam sembang terdahulu
   (jika belum): revoke/roll seperti diarahkan sebelum ini.
