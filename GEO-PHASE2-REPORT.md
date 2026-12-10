# BINARUMAH — Laporan GEO Fasa 2 (Audit, Pembetulan & Ujian)

- **Tarikh:** 10 Disember 2026
- **Laman:** https://binarumah.site/
- **Branch:** `geo/phase2-2026-12-10` — perubahan **belum digabung ke `main`, belum di-deploy** (mengikut §7 arahan Fasa 2: deploy hanya selepas laporan dan ujian disahkan pemilik).
- **Asas:** GEO-AUDIT.md Fasa 1 (robots matrix + llms.txt telah live sejak deploy Version `93fc0f90`).

---

## 1. Masalah yang ditemui

### A. Teknikal & discovery
1. **Sitemap/canonical/200 — tiada masalah.** Kesemua 15 URL sitemap production disahkan HTTP 200 (live), setiap satu mempunyai canonical mutlak yang sepadan dan fail sumber yang wujud. Tiada pautan dalaman rosak. Ini dikekalkan, bukan diubah.
2. **Meta title/description** — semua halaman mempunyai title dan meta description; tiada title melebihi 70 aksara dan tiada description melebihi 165 aksara dalam halaman kandungan.
3. **Kebolehbacaan tanpa JavaScript** — kandungan utama semua halaman berada dalam HTML statik. Hanya kalkulator dan borang yang memerlukan JS (teks penjelasan dan had kalkulator adalah HTML statik). Tiada masalah kritikal.
4. **Mobile/accessibility (semakan statik)** — viewport ada pada semua 17 halaman, tiada lompatan turutan heading pada halaman root, semua `<label for>` merujuk id yang wujud, semua `<img>` mempunyai `alt`. Tiada browser automatik tersedia dalam persekitaran audit, jadi rendering visual mudah alih dan Lighthouse tidak dapat dijalankan dari sini — pemilik perlu uji peranti sebenar.
5. **Cloudflare beacon tidak konsisten** — snippet Cloudflare Web Analytics wujud manual pada 9 halaman dan tiada pada 8 halaman (termasuk `/kos-bina-rumah-2027` dan `/kalkulator-kos-rumah`). Live disahkan kiraan 1/0 yang sama seperti sumber — tiada suntikan berganda di edge. Ini jurang liputan analitik Cloudflare sahaja, bukan isu GA4.

### B. Structured data & entiti
6. **FAQ schema blog + jangan-bina tidak verbatim** — soalan sepadan dengan teks kelihatan tetapi jawapan ialah parafrasa. Risiko kecil, tetapi melanggar prinsip “skema = kandungan kelihatan” yang ditegakkan pada Fasa 1.
7. **Nama entiti homepage bercanggah** — homepage: `HomeAndConstructionBusiness` bernama “Binarumah - Nagasaribu Consultancy” dengan `@id …/#organization`, manakala halaman lain menggunakan `@id` yang sama sebagai `Organization` bernama “Binarumah”. Nama berbeza untuk entiti yang sama.
8. **`publisher` pada `/panduan` dan `/kalkulator-kos-rumah`** tidak membawa `@id`/`legalName` yang diseragamkan (halaman lain sudah seragam). Nama WebSite dalam `isPartOf` juga berbeza format (“binarumah.site” vs “Binarumah”).
9. Nama WebPage kalkulator berbunyi “Kalkulator Kos Bina Rumah 2027” — tahun 2027 mengelirukan kerana kalkulator ialah alat berterusan, bukan panduan 2027.
10. Penerangan Offer “Pelan Seni Bina & Kelulusan PBT” dalam skema homepage menggunakan perkataan “pengurusan kelulusan”, lebih kuat daripada wording kelihatan (“penyelarasan”, kelulusan tidak dijamin dalam Terms).

### C. Kandungan AI-ready (6 soalan keutamaan)
11. **Soalan 2 (memilih kontraktor)** dan **Soalan 4 (kos waterproofing bilik air)** tiada FAQ khusus di homepage — jawapan tersebar.
12. **Soalan 5 (membaki bumbung bocor)** — halaman waterproofing mempunyai seksyen masalah/pakej bumbung, tetapi tiada FAQ langkah baiki yang langsung.
13. **Soalan 6 (semak sebelum renovasi)** — tiada kandungan khusus; hanya kad perkhidmatan ubah suai yang ringkas.
14. **Sumber rasmi boleh disemak tidak dipaparkan** — panduan daerah menyebut PBT secara teks tanpa pautan portal rasmi; halaman harga tiada pautan LPPSA rasmi.
15. **Label tahun mengelirukan** — FAQ homepage bertanya “pada 2027” tetapi jawapan bermula “Anggaran pasaran 2026”.

### D. GTM / GA4 (siasatan pemuatan berganda)
16. **HTML TIDAK memuatkan GTM berganda.** Setiap halaman mempunyai tepat 2 kemunculan `GTM-559HHV25` = snippet head + noscript iframe (corak standard). `tracking-ga4.js` dimuatkan sekali setiap halaman (17/17) dan mempunyai guard anti-listener-berganda. Tiada `gtag()` hardcoded, tiada handler `onclick` inline.
17. **Dua fail JS tidak dirujuk:** `tracking.js` (salinan identik `tracking-ga4.js`) dan `site.js` (logik handler lama). Keduanya tidak dimuatkan mana-mana halaman, jadi tidak menyebabkan kira berganda — risiko kekeliruan penyelenggaraan sahaja.
18. **`TRACKING.md` lama bercanggah dengan kod:** dokumen lama menyatakan `tracking.js` dipasang di semua halaman dan `generate_lead` dicetuskan borang pelayar sebelum redirect, serta mencadangkan `whatsapp_click` sebagai conversion Ads. Kod semasa menyatakan sebaliknya — tiada `generate_lead` dari pelayar langsung. Panduan lama yang diikuti akan mengembalikan semula masalah taksonomi.
19. **Dalam container GTM tidak dapat disahkan dari repo:** sama ada sudah ada satu Google tag sahaja, dan sama ada `whatsapp_click` ditanda sebagai key event di GA4, hanya boleh disemak dalam UI GTM/GA4 oleh pemilik.

---

## 2. Pembetulan yang dibuat

1. **FAQ schema verbatim untuk semua halaman yang berbaki:** 7 panduan blog + `/jangan-bina-2027` dijana semula daripada teks FAQ kelihatan (termasuk format jawapan `<div>` tanpa `<p>` pada KL/Rawang/Subang Jaya). Jumlah FAQ kini sepadan penuh di kesemua 12 halaman ber-FAQ (61 soalan).
2. **Entiti diseragamkan:** semua `author`/`publisher` Organization kini `@id …/#organization`, `name: Binarumah`, `legalName: Nagasaribu Consultancy (JR0190942-A)`; `isPartOf` WebSite membawa `@id …/#website` dan nama “Binarumah” (@id konsisten); nama homepage ditukar kepada “Binarumah” (nama penuh kekal dalam `alternateName`/`legalName`); nama kalkulator ditukar kepada “Kalkulator Anggaran Kos Bina Rumah”; wording Offer “pengurusan kelulusan” → “penyelarasan permohonan kelulusan”.
3. **FAQ baharu berlandaskan teks sedia ada (tiada dakwaan baharu):**
   - Homepage: “Bagaimana memilih kontraktor bina rumah atas tanah sendiri?” dan “Berapa kos membaiki kebocoran bilik air tanpa pecah jubin?” (RM500 sedia ada di halaman waterproofing).
   - Homepage: “Apakah yang perlu diperiksa sebelum ubah suai rumah?” (semakan struktur, kelulusan PBT berkaitan, skop bertulis, variation order — selaras Terms/kandungan sedia ada).
   - `/waterproofing`: “Bagaimana membaiki bumbung bocor?” (kesan punca, ganti genting/flashing/skru, membran flat roof, ujian kebocoran — kesemuanya sudah dinyatakan di seksyen halaman itu).
   - Setiap FAQ baharu dimasukkan ke dalam skema FAQPage yang dijana semula daripada teks kelihatan.
4. **Pembetulan label tahun:** “Anggaran pasaran 2026” → “Anggaran pasaran semasa” dalam FAQ homepage (kelihatan + skema serentak). Pemilik perlu sahkan kadar RM125–230/kps masih kadar semasa yang dimaksudkan.
5. **Pautan sumber rasmi (disahkan HTTP 200 semasa audit kecuali MBSA, lihat §5):**
   - `/jangan-bina-2027`: seksyen baharu “Sumber rasmi untuk semakan” — KPKT, LPPSA, SSM, CIDB (portal rasmi untuk semakan pendaftaran kontraktor; bukan dakwaan syarikat berdaftar CIDB).
   - `/kos-bina-rumah-2027`: pautan portal rasmi LPPSA dalam perenggan pembiayaan.
   - 7 panduan daerah: satu ayat pautan portal PBT rasmi selepas senarai dokumen — MBDK, MBSA, MPKj, MPSepang, MBSJ, MPS, DBKL.
6. **`TRACKING.md` ditulis semula sepenuhnya** mengikut kod semasa: taksonomi `whatsapp_click` = niat, `phone_click` = niat, `form_submit_attempt`, `whatsapp_handoff`, `calculator_estimate`; `generate_lead` **tidak** dihantar dari pelayar; larangan menandakan event niat sebagai conversion; panduan konfigurasi GTM satu-Google-tag; cadangan merekod lead sebenar (log CRM/manual → Measurement Protocol backend atau import conversion luar talian dengan `gclid`); langkah ujian GTM Preview; senarai fail tidak dirujuk.

Tiada perubahan pada: nombor telefon/URL, reka bentuk visual, fungsi kalkulator/borang, polisi robots Fasa 1, atau sebarang dakwaan CIDB/SIRIM/waranti/kelayakan baharu.

---

## 3. Fail yang diubah (branch `geo/phase2-2026-12-10`)

| Fail | Perubahan |
|---|---|
| `binarumah-waterproofing/deploy/index.html` | FAQ schema 11Q verbatim (termasuk 3 FAQ baharu + label tahun), nama entiti “Binarumah”, wording Offer PBT |
| `binarumah-waterproofing/deploy/waterproofing.html` | FAQ schema 7Q verbatim (termasuk FAQ bumbung bocor baharu) |
| `binarumah-waterproofing/deploy/blog/*.html` (7) | FAQ schema verbatim, entiti Organization `@id`/nama diseragamkan, pautan portal PBT rasmi |
| `binarumah-waterproofing/deploy/jangan-bina-2027.html` | FAQ schema verbatim, entiti diseragamkan, seksyen sumber rasmi |
| `binarumah-waterproofing/deploy/kos-bina-rumah-2027.html` | Entiti diseragamkan, pautan LPPSA rasmi |
| `binarumah-waterproofing/deploy/kalkulator-kos-rumah.html` | Entiti diseragamkan, nama WebPage dibetulkan |
| `binarumah-waterproofing/deploy/panduan.html` | Publisher/WebSite entiti diseragamkan |
| `TRACKING.md` | Ditulis semula mengikut kod semasa (§2.6) |
| `GEO-PHASE2-REPORT.md` (baharu) | Laporan ini |

---

## 4. Keputusan ujian

Repo tiada build/linter/test suite (laman statik). Ujian dijalankan dengan skrip pengesahan tersuai + `node --check`:

| Ujian | Keputusan |
|---|---|
| JSON-LD sah di semua 17 halaman deploy | ✅ 0 tidak sah |
| FAQ schema == FAQ kelihatan (12 halaman, 61Q) | ✅ semua sepadan verbatim |
| Satu FAQPage setiap halaman; tiada konflik nama untuk `@id #organization` | ✅ |
| Satu `<h1>`, viewport, title, meta description setiap halaman | ✅ |
| `<img>` tanpa `alt` | ✅ tiada |
| Sitemap 15 URL ↔ canonical ↔ fail | ✅ sepadan penuh |
| Pautan dalaman & aset selesai | ✅ tiada rosak |
| Imbasan dakwaan: SIRIM / waranti bertempoh tetap / `aggregateRating` | ✅ 0. `CIDB` muncul 1× kelihatan — pautan portal rasmi di `/jangan-bina-2027` (bukan dakwaan syarikat) |
| GTM kiraan setiap halaman = 2 (snippet+noscript), tiada gtag hardcoded | ✅ 17/17 |
| Push pelayar `generate_lead` | ✅ 0 dalam HTML & JS |
| `node --check` 6 fail JS + skrip inline halaman utama | ✅ semua lulus |
| Live production: 15 URL sitemap | ✅ semua HTTP 200 (dengan user-agent biasa; dengan user-agent Python biasa pihak server menolak 403 — bot sebenar disahkan Fasa 1) |
| Pautan gov.my baharu | ✅ 9 HTTP 200; ⚠️ `mbsa.gov.my` DNS selesai (`103.50.167.17`) tetapi sambungan ditolak dari persekitaran audit — perlu klik-sahkan dari rangkaian pemilik |
| Mobile rendering / Lighthouse | ⚠️ Tidak dapat dijalankan (tiada browser dalam env) — semakan statik sahaja, lihat §1.A.4 |

---

## 5. Isu yang masih belum selesai

1. **Isi container GTM** — tidak dapat disahkan dari repo: pastikan hanya satu Google tag `G-RYK3F6GNT0`, Ads (jika ada) sebagai destination padanya, dan `whatsapp_click` **tidak** ditanda key event/conversion.
2. **Cloudflare WAF/Bot Fight Mode** (dibawa dari Fasa 1) — tetapan dashboard; semak bot carian tidak dicabar, guna allowlist IP rasmi jika perlu.
3. **Lead sebenar belum direkodkan secara sistematik** — tiada backend/CRM; `gclid` tidak ditangkap. Ikut cadangan TRACKING.md §5 (log berstruktur dahulu, tiada kod diperlukan).
4. **Beacon Cloudflare tidak konsisten** (9 manual / 8 tiada) — pilih satu cara (automatik dashboard + buang manual, atau tambah manual pada halaman kandungan).
5. **Fail JS tidak dirujuk** (`tracking.js`, `site.js`) — keputusan pemilik untuk buang atau kekalkan sebagai keserasian.
6. **Breadcrumb kelihatan** masih skema sahaja mengikut konvensyen laman (waterproofing ditambah Fasa 1, lain-lain sedia ada). Jika pemilik mahu, jejak kelihatan boleh ditambah kemudian — perubahan reka bentuk, di luar skop Fasa 2.
7. **Dakwaan tertangguh Fasa 1 kekal:** CIDB legacy dalam fail bukan-deploy jangan diterbitkan semula tanpa sijil; templat waranti bertulis perlu ada sebelum sebarang tempoh waranti diiklankan; sahkan polisi pemeriksaan tapak percuma dan tempoh siap waterproofing masih tepat.
8. **Pautan MBSA** belum dapat disahkan HTTP dari env audit (domain rasmi `mbsa.gov.my`, DNS selesai, sambungan ditolak) — klik-sahkan dari rangkaian pemilik sebelum deploy; jika pautan berubah, kemas kini satu baris dalam panduan Shah Alam.

---

## 6. Perkara yang memerlukan akses / kelulusan pemilik

1. **Kelulusan deploy:** sahkan FAQ baharu (pemilihan kontraktor, renovasi, bumbung bocor) dan label “anggaran pasaran semasa” tepat dari segi operasi/perniagaan.
2. **GTM & GA4 UI:** semak/publish mengikut TRACKING.md §4; sahkan tiada tag berganda dan tiada event niat ditanda conversion.
3. **Google Search Console & Bing Webmaster:** (a) URL Inspection untuk URL keutamaan di bawah dan “Request indexing” jika belum dikenali, (b) serahkan semula sitemap, (c) di Bing, serahkan sitemap yang sama. Audit ini **tidak** mendakwa mana-mana URL sudah diindeks.
4. **Cloudflare dashboard:** Bot Fight Mode (§5.2) dan pilihan beacon (§5.4).
5. **Keputusan fail JS mati** (§5.5) dan sama ada mahu jejak breadcrumb kelihatan (§5.6).
6. **Token/akses deploy:** Fasa 2 tidak dideploy. Apabila diluluskan, gunakan token Cloudflare yang telah di-roll (token yang dikongsi dalam chat Fasa 1 tidak boleh digunakan semula) atau GitHub secret `CLOUDFLARE_API_TOKEN` sedia ada.

### Senarai URL untuk dihantar semula bagi indexing (selepas deploy)

Keutamaan (halaman yang sebelum ini dilaporkan belum dikenali Google + halaman yang berubah):

1. `https://binarumah.site/kos-bina-rumah-2027`
2. `https://binarumah.site/kalkulator-kos-rumah`
3. `https://binarumah.site/blog/panduan-bina-rumah-klang`
4. `https://binarumah.site/waterproofing`
5. `https://binarumah.site/`

Kemudian serahkan semula `https://binarumah.site/sitemap.xml` di GSC dan Bing Webmaster Tools (liputan 15 URL).

---

## 7. Senarai tindakan untuk deploy

1. Pemilik semak laporan ini dan sahkan item §6.1; klik-sahkan pautan MBSA (§5.8).
2. Merge `geo/phase2-2026-12-10` → `main`. (Branch ini belum digabung.)
3. Trigger deploy Worker melalui workflow *Deploy Worker* (GitHub secret) **atau** `wrangler deploy --config wrangler.jsonc` dengan token yang telah di-roll. Jangan guna token dari chat Fasa 1.
4. Pos-deploy wajib:
   - `curl` 15 URL sitemap → semua 200.
   - Skema live: FAQ homepage 11Q, waterproofing 7Q, kos 5Q, kalkulator 4Q, blog/jangan verbatim; entiti `@id #organization` nama “Binarumah”.
   - `/robots.txt` tidak berubah (matrix Fasa 1), `/llms.txt` 200, `/success` kekal `X-Robots-Tag: noindex, nofollow`.
   - Pautan gov.my baharu boleh klik (terutama MBSA).
5. GTM Preview mengikut TRACKING.md §6 (setiap event sekali, tiada `generate_lead`), selepas sebarang perubahan UI GTM.
6. Hantar semula URL §6 senarai keutamaan di GSC/Bing; serahkan sitemap.
7. Sahkan Cloudflare Bot Fight Mode tidak mencabar bot carian yang disahkan (dashboard).

---

*Ringkasan Fasa 2: tiada masalah teknikal baharu yang kritikal ditemui pada production semasa; kerja Fasa 2 menyelaraskan skema FAQ/entiti untuk semua halaman, menjawab 4 daripada 6 soalan keutamaan dengan FAQ berlandaskan teks sedia ada (soalan kos dan proses PBT sudah terjawab kukuh pada halaman sedia ada), menambah sumber rasmi yang boleh disemak, dan membetulkan dokumentasi penjejakan yang sebelum ini bercanggah dengan kod.*
