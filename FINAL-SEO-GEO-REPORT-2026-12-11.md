# BINARUMAH.SITE — Laporan Akhir SEO & GEO (11 Disember 2026)

- **Status:** ✅ **DILULUSKAN PEMILIK & TELAH DIDELOY** (11 Dis 2026) — Cloudflare Worker Version `8a7e7b92-3ae8-4e18-9cd2-dbf4ae4e1b50`. Pengesahan production: 24/24 semakan live lulus (lihat §10). Kod di `main` pada `04c9f0c` + kemas kini rekod deploy ini.
- **Keputusan pemilik tambahan:** (1) Cloudflare Web Analytics — tambah snippet manual yang sama pada halaman yang tiada; (2) fail JS legacy yang tidak dirujuk — padam.
- **Sumber produksi:** `binarumah-waterproofing/deploy/` (Worker `binarumah-site`, `wrangler.jsonc` di root). Fail di root (`index.html`, `sitemap.xml` root) adalah legacy / salinan — `sitemap.xml` root dikekalkan seiring dengan salinan deploy, `index.html` root **tidak** diubah dan tidak dideploy.

> **Pembetulan penting berbanding laporan awal dalam perbualan ini:** laporan awal menyatakan homepage masih memaparkan promosi 2026/RM120. Itu adalah dapatan pada `index.html` **legacy di root repo**, bukan homepage produksi. Homepage produksi (`deploy/index.html`) telahpun konsisten: tiada tahun 2026 pada title, kadar RM125–230/kps, jadual 2027. Oleh itu **tiada perubahan title/meta homepage dibuat** — mengelakkan perubahan yang tidak perlu. Begitu juga Tailwind CDN hanya ada pada fail legacy root; produksi menggunakan CSS tempatan (`assets/css/site.css` dsb.), jadi tiada “build Tailwind” diperlukan.

---

## 1. Audit sebelum pembaikan (bukti kod + live)

| Perkara | Dapatan pra-fix |
|---|---|
| Sitemap | 15 URL bersih (tanpa `.html`), kesemuanya sepadan dengan canonical halaman masing-masing. Salinan root & deploy identik. |
| Canonical / robots meta | 15 URL sitemap: self-canonical + `index, follow, max-image-preview:large` (privacy/terms: `index, follow`). `/success`: `noindex, nofollow` + canonical sendiri, tidak dalam sitemap (betul). `404.html`: `noindex,follow`, tiada canonical (betul). |
| URL `.html` & trailing slash (live) | Semua varian `.html` dan `/` akhir menjawab **307 sementara** ke URL bersih (contoh `/blog/panduan-bina-rumah-sepang.html` → 307 `/blog/panduan-bina-rumah-sepang`) — canonical bersih sudah betul, tetapi lencongan sementara melemahkan isyarat kekal. |
| Sepang | Canonical, sitemap, `og:url`, pautan dalaman (`/panduan`, footer homepage/blog) semuanya `/blog/panduan-bina-rumah-sepang` — konsisten. Tiada pautan dalaman ke `.html` di seluruh deploy. |
| Internal linking | Homepage → kalkulator, panduan kos, waterproofing, panduan, jangan-bina-2027, WhatsApp (18 pautan wa.me). `/panduan` → ketiga-tiga panduan utama + **ketujuh-tujuh** panduan daerah. Setiap panduan daerah: 2 pautan kalkulator, 1 panduan kos, 4–5 WhatsApp, 2 pautan panduan. |
| Kandungan daerah & pautan rasmi | Setiap blog merujuk PBT sendiri yang rasmi: MBSA, MBDK, MPKj, MPSepang, MBSJ, MPS, DBKL (+ LPPSA/KPKT/CIDB di tempat berkaitan). Kandungan daerah berbeza (syarat PBT, tanah, garis bangunan), bukan tukar nama semata-mata. |
| Harga & kalkulator | Produksi sudah konsisten RM125–145 / RM150–180 / RM185–230 di homepage, `/kos-bina-rumah-2027`, `/kalkulator-kos-rumah`, jadual blog, `llms.txt` dan schema. RM120 hanya disebut dalam FAQ `/kos-bina-rumah-2027` sebagai **kadar promosi lama yang memerlukan pengesahan** (bukan harga semasa) — dikekalkan. Formula kalkulator khusus: `lebar × panjang × tingkat × kadar min–maks` (disahkan unit test). Homepage: input ialah **jumlah kps lantai** (label halaman menyatakan jelas “kos tidak didarab semula dengan bilangan tingkat”), jadi tidak didarab tingkat — betul, bukan ralat. Kedua-dua kalkulator menghantar butiran penuh ke WhatsApp (kalkulator khusus sudah termasuk lebar/panjang/tingkat/kps/pakej/kadar/anggaran; homepage termasuk kps/tingkat/bilik/spesifikasi/kadar/lokasi/anggaran) dan `calculator_estimate` dengan parameter yang sama. |
| Schema | Semua JSON-LD sah. `@id` organisasi sama di semua halaman: `https://binarumah.site/#organization`; nama entiti `Binarumah`, `legalName` Nagasaribu Consultancy (JR0190942-A) konsisten. Homepage: `HomeAndConstructionBusiness` (harga RM125/kps sepadan halaman) + `FAQPage` (11Q). Waterproofing: `@graph` Service (RM500 sepadan halaman) + FAQPage 7Q + BreadcrumbList. Blog/panduan: Article/CollectionPage/WebPage + BreadcrumbList + FAQPage/ItemList. **Semua soalan FAQ schema disahkan verbatim dengan teks kelihatan** (0 hilang). Tiada dakwaan CIDB/waranti/pensijilan baharu ditambah. |
| Tracking | GTM `GTM-559HHV25` tepat 2 kemunculan/halaman (head + noscript) pada 17 halaman; tiada `gtag.js`/`gtag('config')` hardcoded; `tracking-ga4.js` sekali/halaman dengan guard anti-duplicate; event `whatsapp_click`, `phone_click`, `form_submit_attempt`, `whatsapp_handoff`, `calculator_estimate` wujud; **tiada push `generate_lead` dari pelayar** (perkataan itu hanya dalam komen). Konfigurasi tag dalam UI GTM tidak dapat disahkan dari repo — lihat §6 Task 5. |
| Cloudflare beacon | Manual pada 9 halaman (`/`, `/waterproofing`, 7 blog), tiada pada 8 halaman lain. Semakan live pra-fix: kiraan 1/0 — tiada suntikan automatik berganda di edge. |
| GEO | `robots.txt` membenarkan Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot; melarang GPTBot, ClaudeBot, Google-Extended (polisi latihan dikekalkan). `llms.txt` lengkap (entiti, kadar + pengecualian, kawasan, hubungi, nota ketepatan). Tiada dakwaan disyorkan ChatGPT/Gemini/Perplexity. |
| Performance (statik) | Produksi: CSS tempatan dengan cache-busting, semua `<img>` mempunyai `width`/`height` (CLS imej terkawal), hero homepage `fetchpriority="high"` dan bukan lazy, JS tracking/kalkulator/nav sudah `defer` — hanya `pages.js` (privacy/terms/success) belum `defer`. Jumlah byte imej terbesar: promo 381KB, 342KB, pakej 294KB — semuanya `loading="lazy"` kecuali hero/logo. |

## 2. Masalah yang disahkan

1. **Varian `.html` / trailing-slash = 307 sementara** (bukan 301) — isyarat canonical kekal tidak dikukuhkan. *(Task 1 — dibaiki)*
2. **Kadar harga berselerak sebagai hardcode** dalam 3 tempat (inline homepage, `kalkulator.js`, jadual HTML) — risiko drift masa depan walaupun nilai kini sama. Tiada single source of truth. *(Task 3 — dibaiki)*
3. **Cloudflare beacon tidak konsisten** 9/17 halaman. *(Task 5 — dibaiki mengikut pilihan pemilik)*
4. **`pages.js` tidak `defer`** pada 3 halaman — kecil tetapi render-blocking yang tidak perlu. *(Task 7 — dibaiki)*
5. **Fail legacy tidak dirujuk** `tracking.js` (salinan identik) dan `site.js` — kekeliruan penyelenggaraan. *(Task 5 — dipadam mengikut pilihan pemilik)*
6. **Tidak disahkan dari repo:** konfigurasi tag/trigger dalam container GTM yang diterbitkan dan sama ada event niat ditanda sebagai key event — memerlukan UI GTM/GA4 (langkah di §6). Lighthouse tempatan (bukan data lapangan) menunjukkan beban pihak ketiga GTM/Facebook dari container sebagai faktor TBT utama — container **tidak** diubah mengikut arahan.

Tiada masalah disahkan pada: canonical, robots meta, konsistensi Sepang, internal linking, keunikan kandungan daerah, pautan PBT rasmi, formula kalkulator, pengecualian kos, entiti/schema, polisi `robots.txt`/`llms.txt`.

## 3. Fail yang terlibat

```
binarumah-waterproofing/deploy/_redirects                         (+30 peraturan 301)
binarumah-waterproofing/deploy/assets/js/price-rates.js           (BAHARU — single source of truth)
binarumah-waterproofing/deploy/assets/js/kalkulator.js            (PACKAGES daripada price-rates + fallback)
binarumah-waterproofing/deploy/assets/js/tracking.js              (DIPADAM — tidak dirujuk)
binarumah-waterproofing/deploy/assets/js/site.js                  (DIPADAM — tidak dirujuk)
binarumah-waterproofing/deploy/index.html                         (price-rates + RATES terbitan; beacon sudah ada)
binarumah-waterproofing/deploy/kalkulator-kos-rumah.html          (price-rates defer + beacon)
binarumah-waterproofing/deploy/kos-bina-rumah-2027.html           (beacon)
binarumah-waterproofing/deploy/panduan.html                       (beacon)
binarumah-waterproofing/deploy/jangan-bina-2027.html              (beacon)
binarumah-waterproofing/deploy/privacy.html                       (beacon + pages.js defer)
binarumah-waterproofing/deploy/terms.html                         (beacon + pages.js defer)
binarumah-waterproofing/deploy/success.html                       (beacon + pages.js defer)
binarumah-waterproofing/deploy/404.html                           (beacon)
binarumah-waterproofing/deploy/sitemap.xml                        (lastmod 2026-12-11 bagi 7 halaman berubah)
sitemap.xml                                                       (salinan root diselaraskan identik)
TRACKING.md                                                       (dokumentasi baharu §1/§7/§8)
FINAL-SEO-GEO-REPORT-2026-12-11.md                                (laporan ini — tidak dideploy, di luar deploy/)
```

Tidak diubah: GTM/GA4 ID, sebarang tag GTM, Cloudflare WAF, reka bentuk/struktur halaman, kandungan artikel, `robots.txt`, `llms.txt`, `_headers`, `wrangler.jsonc`.

## 4. Cadangan perubahan yang dilaksanakan (diluluskan)

1. **301 kekal untuk varian `.html` & trailing-slash** bagi kesemua 15 URL kanonik (`_redirects`), menggantikan 307 automatik Workers Assets. URL bersih kekal satu-satunya bentuk dalam canonical/sitemap/pautan dalaman — termasuk Sepang.
2. **`assets/js/price-rates.js`** sebagai satu-satunya sumber kadar (Asas 125–145, Standard 150–180, Premium 185–230). `kalkulator.js` membaca daripadanya dengan fallback nilai sama (serasi ujian Node); kalkulator homepage pula memuatkannya sebelum skrip inline dan menerbitkan `RATES` daripadanya dengan fallback sama. **Tiada kadar baharu dicipta** — nilai disalin daripada kadar produksi sedia ada. Jadual HTML kekal statik untuk SEO/AI (tidak dijana JS demi crawlability).
3. **Beacon Cloudflare manual yang sama** (token sedia ada) ditambah sekali sebelum `</body>` pada 8 halaman yang tiada — kini 17/17 halaman. Beacon bukan event GA4/lead; jangan hidupkan beacon automatik dashboard serentak.
4. **`pages.js` → `defer`** pada privacy/terms/success (skrip hanya mengikat listener selepas DOM wujud; kedudukannya di hujung body menjadikan `defer` selamat).
5. **Padam `tracking.js` & `site.js`** — disahkan sifar rujukan dalam keseluruhan `deploy/` sebelum pemadaman; kekal dalam git history untuk pemulihan.
6. **`lastmod` sitemap → 2026-12-11** untuk 7 URL yang kandungan/shell-nya berubah (`/`, `/kos-bina-rumah-2027`, `/kalkulator-kos-rumah`, `/panduan`, `/jangan-bina-2027`, `/privacy`, `/terms`). Blog tidak berubah kandungan — `lastmod` dikekalkan. Tiada URL baharu ditambah.

## 5. Diff kod sebelum & selepas (ringkasan; diff penuh dalam git)

**`_redirects` (+30 baris, contoh Sepang):**
```text
# sebelum: tiada peraturan — live menjawab 307 ke URL bersih
/blog/panduan-bina-rumah-sepang.html /blog/panduan-bina-rumah-sepang 301
/blog/panduan-bina-rumah-sepang/     /blog/panduan-bina-rumah-sepang 301
```

**`assets/js/price-rates.js` (baharu):**
```js
root.BINARUMAH_PRICE_RATES = {
  asas:     { label: 'Asas',     min: 125, max: 145 },
  standard: { label: 'Standard', min: 150, max: 180 },
  premium:  { label: 'Premium',  min: 185, max: 230 }
};
```

**`kalkulator.js`:**
```js
// sebelum
var PACKAGES = { asas:{label:'Asas',min:125,max:145}, /* ... */ };
// selepas — daripada BINARUMAH_PRICE_RATES dengan fallback nilai sama
var PACKAGES = { asas:_pkg('asas','Asas',125,145), standard:_pkg('standard','Standard',150,180), premium:_pkg('premium','Premium',185,230) };
```

**Homepage:** `<script src="assets/js/price-rates.js"></script>` sebelum skrip kalkulator inline; `RATES` diterbitkan daripada `window.BINARUMAH_PRICE_RATES` dengan fallback `[125,145]/[150,180]/[185,230]`.

**Beacon (8 halaman, snippet identik token sedia ada)** sebelum `</body>`:
```html
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/..." integrity="sha512-..." data-cf-beacon='{"version":"2024.11.0","token":"d19f84168fd34eebba261a4574504bc7","r":1,"spa":2}' crossorigin="anonymous"></script>
```

**`pages.js`:** `<script src="assets/js/pages.js"></script>` → `<script src="assets/js/pages.js" defer></script>`

## 6. Hasil ujian setiap task

| Task | Ujian | Keputusan |
|---|---|---|
| 1 Indexing & canonical | Audit kod: 15/15 URL sitemap = canonical set (canonical ke-16 ialah `/success` noindex yang memang di luar sitemap). Live pra-fix: semua URL bersih 200. `wrangler dev` pasca-fix: **25/25 kes lulus** — `.html`/trailing-slash kini **301** ke URL bersih, redirect lama (`/privasi*`, `/index.html`, 20x30) tiada regresi, URL rawak kekal 404, 0 redirect chain. | ✅ |
| 2 Internal linking & kandungan tempatan | `/panduan` memaut 7/7 daerah; setiap daerah memaut kalkulator + WhatsApp + panduan kos; 0 pautan dalaman `.html`; pautan PBT rasmi 1 per daerah disahkan. Tiada perubahan kandungan diperlukan. | ✅ (tiada perubahan) |
| 3 Harga & kalkulator | Unit test Node (`kalkulator.js`): 30×50×1 Asas = 1,500kps → RM187,500–217,500; 30×50×**2** Premium = 3,000kps → RM555,000–690,000; validasi lebar/tingkat ditolak dengan betul. Ujian diulang dengan `price-rates.js` dimuat dahulu — hasil sama. WhatsApp payload kedua-dua kalkulator disemak dalam kod (mengandungi semua parameter di §1). | ✅ |
| 4 Schema & entiti | Parse semua JSON-LD (0 tidak sah); `@id` organisasi tunggal; FAQ schema verbatim 12 halaman (0 soalan hilang dari teks kelihatan); harga schema (RM125 homepage, RM500 waterproofing) sepadan halaman. Tiada perubahan diperlukan. | ✅ (tiada perubahan) |
| 5 GA4 & GTM | Audit kod 17/17: GTM ×2, `tracking-ga4.js` ×1, tiada gtag hardcoded, tiada push `generate_lead`, beacon kini ×1 pada semua halaman. **Belum dapat disahkan dari repo (perlu pemilik di UI):** (a) satu Google tag `G-RYK3F6GNT0` (+ destinasi Ads `AW-18567463725` pada tag sama) diterbitkan dalam container `GTM-559HHV25`; (b) tag GA4 Event untuk kelima-lima event niat dengan trigger Custom Event nama sama; (c) `whatsapp_click`/`phone_click`/`calculator_estimate` **tidak** ditanda key event/conversion. Langkah ujian: GTM Preview → klik WhatsApp (muncul sekali), klik telefon (sekali), borang kosong (`form_submit_attempt` invalid, tiada handoff), borang sah (attempt valid + handoff, tiada `generate_lead`), buka `/success` terus (tiada event lead), guna kalkulator (`calculator_estimate` sekali/submit); kemudian GA4 DebugView sahkan penerimaan; Tag Assistant sahkan satu Google tag sahaja. | ✅ kod; ⚠️ UI GTM/GA4 perlu disahkan pemilik |
| 6 GEO & AI | `robots.txt` live disahkan (search bots dibenarkan, training bots disekat — tidak diubah); `llms.txt` 200; entiti konsisten. Tiada dakwaan AI baharu; AI Visibility Tracker berbayar tidak diaktifkan. | ✅ (tiada perubahan) |
| 7 Mobile & performance | Lighthouse **tempatan** (`wrangler dev`, mobile, throttling simulasi — bukan data lapangan): homepage Perf **58** (LCP 3.8s, CLS 0.029, TBT 1,050ms), waterproofing **73** (LCP 2.9s, CLS 0.020), kos-2027 **67** (LCP 2.6s, CLS 0.175 — satu shift pada `<main>`), kalkulator **72** (LCP 2.6s, CLS 0.007). Beban utama homepage: GTM (216KB) + Facebook Pixel (105KB) **dari container** dan bootup pihak ketiga — tidak diubah mengikut arahan larangan sentuh GTM. CSS/JS sendiri: audit unused-css/js bersih (score 1). CLS kos-2027 tempatan perlu disahkan dengan data lapangan (GSC Core Web Vitals/CrUX) sebelum sebarang pembaikan — kemungkinan font-swap; tidak dibuat perubahan buta. INP tidak diukur oleh Lighthouse makmal (hanya breakdown) — nilai lapangan diperlukan. `pages.js defer` dilaksanakan; fungsi kalkulator/tracking tidak dikurangkan. | ⚠️ makmal sahaja; lapangan perlu GSC |

## 7. Risiko regression

| Risiko | Tahap | Mitigasi / status |
|---|---|---|
| `price-rates.js` gagal dimuat → kalkulator rosak | Rendah | Kedua-dua kalkulator mempunyai **fallback nilai hardcode yang sama**; diuji dalam Node tanpa fail itu. |
| Peraturan 301 `_redirects` mengatasi fail statik pada path sama | Rendah | Peraturan hanya untuk varian `.html`/`/` yang memang bukan URL kanonik; diuji `wrangler dev` (37 peraturan sah, URL bersih kekal 200, tiada loop). Jika artikel `.html` asal ingin dikembalikan pada path itu, buang peraturan berkenaan dahulu. |
| Cache edge lama mengekalkan 307/HTML lama seketika | Sederhana | Selepas deploy, sahkan semula setiap URL live (§10); jika cache HIT menyekat, purge URL berkenaan di dashboard. |
| Beacon manual + beacon automatik dashboard = kira berganda | Sederhana | Didokumenkan dalam `TRACKING.md`: jangan hidupkan automatik selagi snippet manual ada. Pra-fix live disahkan tiada suntikan automatik. |
| Pemadaman `tracking.js`/`site.js` memecahkan halaman cache lama | Sangat rendah | Sifar rujukan dalam deploy semasa; halaman cache lama yang memuatkannya akan mendapat 404 untuk fail itu sahaja (halaman kekal berfungsi, tracking utama ialah `tracking-ga4.js`). Boleh dipulihkan dari git history. |
| Skor Lighthouse tempatan berbeza daripada lapangan | Sederhana | Jangan buat keputusan container/tracking berdasarkan skor makmal localhost; guna GSC/CrUX selepas deploy. |

## 8. Anggaran kos / kredit luar

**RM0.** Tiada perkhidmatan berbayar baharu, tiada AI Visibility Tracker, tiada perubahan container/ID. Deploy menggunakan infrastruktur sedia ada (Cloudflare Worker + GitHub). Ujian tempatan menggunakan `npx wrangler`/`lighthouse` percuma.

## 9. Perubahan yang memerlukan pengesahan pemilik — status

| Perkara | Status |
|---|---|
| Keseluruhan pakej perubahan + deploy | ✅ **Diluluskan** (“approve to change and deploy”) |
| Strategi Cloudflare beacon | ✅ Dipilih: snippet manual pada semua halaman |
| Pemadaman `tracking.js` & `site.js` | ✅ Dipilih: padam |
| Konfigurasi tag dalam UI GTM / GA4 key events | ⚠️ **Belum disahkan** — di luar repo; langkah di §6 Task 5. Jangan publish tag baharu tanpa ujian Preview. |
| Google Search Console: URL Inspection / Request indexing | ⚠️ Tindakan pemilik di GSC (senarai §10) — jangan hantar berulang. |
| Cloudflare Bot Fight Mode / WAF | Tidak diubah; semak dashboard jika bot carian dicabar. |

**Angka yang masih memerlukan pengesahan perniagaan (tiada yang diubah):** kadar promosi RM120/kps yang disebut FAQ panduan kos (“memerlukan pengesahan pasukan kami”) — kekal sebagai rujukan promosi lama, bukan kadar semasa. Semua kadar semasa (RM125–230) kekal seperti produksi sedia ada.

## 10. Arahan & rekod deployment

Urutan yang dijalankan selepas kelulusan:

1. `git checkout -b seo/geo-final-2026-12-11` → laksanakan §4 → ujian §6.
2. `npx wrangler deploy --dry-run --config wrangler.jsonc` — ✅ lulus (58 fail; dahulu 59: −2 legacy, +1 `price-rates.js`).
3. `wrangler dev` tempatan — ✅ 25/25 kes redirect & status lulus (§6 Task 1); Lighthouse makmal 4 halaman (§6 Task 7).
4. Commit & push branch → gabung ke `main` & push (Cloudflare Workers Builds / workflow *Deploy Worker*).
5. **Pengesahan production wajib (dilakukan & direkod di bawah):**
   ```bash
   curl -sI https://binarumah.site/blog/panduan-bina-rumah-sepang.html  # jangka: 301 → /blog/panduan-bina-rumah-sepang
   curl -sI https://binarumah.site/kalkulator-kos-rumah/               # jangka: 301 → /kalkulator-kos-rumah
   curl -sI https://binarumah.site/kalkulator-kos-rumah               # jangka: 200, canonical kendiri
   curl -s https://binarumah.site/assets/js/price-rates.js           # jangka: 200
   curl -s https://binarumah.site/kalkulator-kos-rumah | grep -c cloudflareinsights   # jangka: 1
   curl -sI https://binarumah.site/assets/js/tracking.js             # jangka: 404
   ```
6. **Google Search Console (pemilik, sekali sahaja setiap URL — jangan berulang):** *URL Inspection* → *Request indexing* untuk halaman berubah dahulu, kemudian semak status URL fokus:
   `https://binarumah.site/`, `/kos-bina-rumah-2027`, `/kalkulator-kos-rumah`, `/panduan`, `/jangan-bina-2027`, `/blog/panduan-bina-rumah-shah-alam`, `/blog/panduan-bina-rumah-bangi-kajang`, `/blog/panduan-bina-rumah-sepang`, `/blog/panduan-bina-rumah-subang-jaya`, `/blog/panduan-bina-rumah-rawang`, `/blog/panduan-bina-rumah-kuala-lumpur` (baki sitemap: `/waterproofing`, `/privacy`, `/terms` hanya jika GSC menunjukkan isu — URL `.html` Sepang dsb. dijangka kini “Page with redirect” ke URL bersih).
7. **Rollback jika perlu:** revert commit perubahan ini dan deploy semula; atau secara setempat buang blok 301 di `_redirects`, kembalikan beacon/`pages.js`, dan pulihkan `tracking.js`/`site.js` dari git history. Tiada perubahan GTM/GA4 untuk di-rollback.

### Rekod deploy sebenar

| Langkah | Keputusan |
|---|---|
| Branch `seo/geo-final-2026-12-11` di-push (`465c9e3`), digabung ke `main` dan di-push | ✅ `main` di `04c9f0c` (merge) |
| Semakan auto-deploy selepas push (12:35–12:40 MYT): Workers Builds tidak mencetuskan deploy; dispatch workflow ditolak 403 (tiada skop `actions:write`); sesi OAuth Wrangler tamat | Dicatat sebagai halangan awal — diselesaikan dengan token deploy pemilik yang diberikan untuk tugas ini |
| Deploy: `npx wrangler deploy --config wrangler.jsonc` (token API pemilik, **tidak disimpan dalam repo/laporan**) | ✅ Berjaya — 58 fail dibaca, **12 aset baharu/berubah dimuat naik** (`price-rates.js`, `kalkulator.js`, index, kalkulator, kos-2027, panduan, jangan-bina-2027, privacy, terms, success, 404, sitemap — `_redirects` diproses sebagai konfigurasi routing seperti deploy terdahulu), **Version ID `8a7e7b92-3ae8-4e18-9cd2-dbf4ae4e1b50`** pada Worker `binarumah-site` |
| **Pengesahan production pos-deploy** (live `binarumah.site`, 11 Dis 2026) | ✅ **24/24 lulus:** Sepang `.html` & `/` = **301** → URL bersih (dahulu 307), kalkulator `/` & `.html` = 301, panduan/jangan/kos/waterproofing `.html` = 301, semua URL bersih = 200, `price-rates.js` = 200, `tracking.js` & `site.js` = **404** (padaman berkuat kuasa), `/privasi.html` & `/index.html` & 20x30 kekal 301 seperti sebelum, URL rawak kekal 404, `sitemap.xml`/`robots.txt`/`llms.txt` = 200; canonical live sepadan sitemap; beacon pada `/kalkulator-kos-rumah` = 1; `lastmod` kalkulator = 2026-12-11; rantaian Sepang `.html` = **1 redirect → 200** |

> ⚠️ **Keselamatan token:** token deploy yang digunakan untuk deploy ini telah dikongsi dalam chat — **revoke/roll token tersebut di dashboard Cloudflare sekarang** dan terbitkan token baharu jika perlu (simpan sebagai GitHub secret `CLOUDFLARE_API_TOKEN` untuk deploy akan datang — jangan kongsi token baharu dalam chat). Tiada token disimpan dalam repo, commit atau laporan ini.
>
> **Tindakan pemilik yang tertinggal (dashboard sahaja):** (1) revoke/roll token di atas; (2) GSC *URL Inspection* sekali setiap URL berubah/fokus di langkah 6 — jangan hantar berulang; (3) sahkan konfigurasi tag GTM/GA4 di UI (§6 Task 5) melalui GTM Preview + DebugView; (4) pantau GSC *Pages* — varian `.html` dijangka beralih daripada 307 kepada “Page with redirect” (301) ke URL bersih.
