# BINARUMAH — Audit Teknikal GEO & SEO Teknikal

- **Tarikh audit:** 10 Disember 2026
- **Laman:** https://binarumah.site/
- **Pengendali:** Nagasaribu Consultancy (JR0190942-A), Prima Seri Gombak, 68100 Batu Caves, Selangor
- **Pasaran:** Selangor dan Kuala Lumpur
- **Sumber produksi:** `binarumah-waterproofing/deploy/` (Cloudflare Worker `binarumah-site`, `wrangler.jsonc` di root). Fail di root repo (`index.html`, `sitemap.xml` lama) **bukan** laman live.
- **Skop tindakan:** Tiada pembinaan semula laman. Perubahan terhad kepada `robots.txt`, `llms.txt`, penjajaran skema FAQ dengan kandungan kelihatan, satu `BreadcrumbList` baharu, satu pembetulan nama entiti JSON-LD, tiga alt teks portfolio, dan penyelarasan `robots.txt`/`sitemap.xml` di root.

---

## 1. AI Crawler Access Matrix

### Keadaan sebelum audit (live)

`robots.txt` live hanya mengandungi `User-agent: *` + `Allow: /`. Ini bermaksud **semua** bot dibenarkan termasuk bot latihan GPTBot dan ClaudeBot — kebenaran carian dan latihan tidak diasingkan. Tiada arahan `nosnippet` ditemui pada mana-mana halaman produksi. `meta robots` kandungan ialah `index, follow, max-image-preview:large`; `/success` ialah `noindex, nofollow` (meta + header `X-Robots-Tag`); `404.html` ialah `noindex,follow`.

Ujian live pra-deploy (10 Dis 2026): kesemua 8 user-agent bot di bawah menerima **HTTP 200** pada `/` dan `/waterproofing` dengan saiz jawapan identik (136,792 bait untuk homepage) — tiada cabaran JavaScript, tiada penyembunyian kandungan berpandukan user-agent, dan kandungan HTML boleh diakses tanpa log masuk. Kesemua 15 URL dalam sitemap, `/success`, `/privacy` dan `/terms` juga HTTP 200; URL tidak wujud mengembalikan 404 yang betul; `/waterproofing.html` memlencong 307 ke `/waterproofing` (clean URL).

### Matriks selepas audit (`binarumah-waterproofing/deploy/robots.txt`)

| Bot | Tujuan rasmi | Sebelum | Selepas | Rujukan rasmi & pengesahan |
|---|---|---|---|---|
| Googlebot | Carian Google | Dibenarkan (`*`) | **Allow** (eksplisit) | Verifikasi melalui reverse-DNS → domain berakhir `googlebot.com`/`google.com`/`googleusercontent.com` + forward lookup; senarai IP rasmi Google. |
| Bingbot | Carian Bing (+ latar AI Microsoft) | Dibenarkan (`*`) | **Allow** (eksplisit) | Verifikasi reverse-DNS + forward lookup mengikut dokumentasi Bing Webmaster. |
| OAI-SearchBot | Indeks carian ChatGPT | Dibenarkan (`*`) | **Allow** | OpenAI: asingkan daripada GPTBot; IP diterbitkan di `openai.com/searchbot.json`. |
| ChatGPT-User | Ambilan atas permintaan pengguna ChatGPT | Dibenarkan (`*`) | **Allow** | OpenAI: tindakan dimulakan pengguna; `robots.txt` mungkin tidak terpakai. IP di `openai.com/chatgpt-user.json`. |
| PerplexityBot | Indeks carian Perplexity (bukan latihan) | Dibenarkan (`*`) | **Allow** | Perplexity: IP di `perplexity.ai/perplexitybot.json`; menghormati `robots.txt`. |
| Claude-SearchBot | Indeks carian Claude | Dibenarkan (`*`) | **Allow** | Anthropic: asing daripada ClaudeBot; IP di `claude.com/crawling/bots.json`. |
| GPTBot | **Latihan** model OpenAI | Dibenarkan (`*`) ⚠️ | **Disallow** | OpenAI sendiri menyarankan corak ini: benarkan OAI-SearchBot untuk carian, larang GPTBot untuk latihan. IP di `openai.com/gptbot.json`. |
| ClaudeBot | **Latihan** model Anthropic | Dibenarkan (`*`) ⚠️ | **Disallow** | Anthropic: peraturan yang menamakan ClaudeBot secara langsung diutamakan. IP di `claude.com/crawling/bots.json`. |
| Google-Extended *(tambahan)* | Latihan/grounding AI Google di luar Search | Dibenarkan (`*`) ⚠️ | **Disallow** | Dokumentasi Google: larang token ini untuk keluar daripada latihan AI tetapi kekal dalam Google Search. Token ini tiada dalam senarai asal tugas, ditambah kerana prinsip yang sama (asingkan carian vs latihan). |

Catatan penting:

- Menghalang GPTBot/ClaudeBot/Google-Extended **tidak** menghalang kemunculan dalam ChatGPT Search, Claude search atau Google Search — setiap pasangan carian/latihan dikawal secara berasingan mengikut dokumentasi rasmi penerbit.
- Keputusan latihan ini mudah diterbalikkan oleh pemilik: tukar `Disallow: /` kepada `Allow: /` pada kumpulan berkenaan jika dasar perniagaan berubah. Audit ini tidak menghidupkan kebenaran latihan secara automatik.
- `User-agent: *` + `Allow: /` dikekalkan sebagai lapisan terakhir supaya ejen lain (termasuk Perplexity-User dan Claude-User atas permintaan pengguna, yang umumnya mengabaikan `robots.txt` kerana dimulakan pengguna) tidak terhalang.
- **Amaran user-agent:** rentetan user-agent boleh dipalsukan. Sebelum membenarkan/menyekat apa-apa di peringkat WAF, sahkan sumber menggunakan julat IP yang diterbitkan penerbit (pautan dalam jadual) bersamaan dengan reverse-DNS disahkan-maju untuk Googlebot/Bingbot. Ujian `curl` dengan user-agent palsu dalam audit ini hanya membuktikan tiada cabaran pada klien ujian — ia bukan bukti identiti bot sebenar.

### Cloudflare WAF / Bot Protection

- Tiada peraturan WAF/bot dalam repo (Worker statik sahaja). Tetapan Bot Fight Mode / Super Bot Fight Mode berada dalam dashboard Cloudflare dan **tidak dapat disahkan daripada repo**.
- Bukti live setakat ini: semua user-agent bot ujian menerima 200 tanpa cabaran. Walau bagaimanapun, Bot Fight Mode pada sesetengah pelan tidak boleh dilangkau dengan WAF custom rules (dokumentasi Perplexity) dan boleh mencabar bot walaupun `robots.txt` membenarkan.
- **Tindakan pemilik (dashboard Cloudflare):** sahkan Bot Fight Mode tidak mencabar bot carian yang disahkan; jika perlu, buat peraturan Skip/Allow yang memadankan **kedua-dua** user-agent dan julat IP rasmi penerbit (OpenAI, Anthropic, Perplexity seperti pautan di atas), diletakkan sebelum sebarang peraturan blok/cabar. Semak log zon untuk kehadiran OAI-SearchBot/Claude-SearchBot/PerplexityBot sebenar selepas deploy.

---

## 2. Google & Bing Discovery

- **Sitemap produksi** (`deploy/sitemap.xml`): 15 URL clean tanpa `.html`, kesemuanya disahkan HTTP 200 dan mempunyai fail sepadan. Termasuk homepage, `/waterproofing`, `/kos-bina-rumah-2027`, `/kalkulator-kos-rumah`, `/panduan`, `/jangan-bina-2027`, 7 panduan daerah, `/privacy`, `/terms`. `/success` tidak disenaraikan (betul — `noindex`).
- **Canonical:** setiap halaman kandungan mempunyai canonical mutlak yang sepadan dengan URL sitemap. `404.html` tiada canonical (betul).
- **Pautan dalaman:** setiap halaman mempunyai 14–39 pautan dalaman, termasuk silang pautan ke `/waterproofing`, `/kos-bina-rumah-2027`, `/kalkulator-kos-rumah` dan `/panduan`. Tiada pautan dalaman rosak ditemui dalam QA tempatan.
- **Indexability:** tiada `nosnippet`, `noindex` hanya pada `/success` dan 404. Header `X-Robots-Tag` hanya pada `/success` (melalui `_headers`) — betul, tiada tumpang tindih bercanggah.
- **Redirect:** `/index.html` → `/` (301), `/privasi*` → `/privacy` (301), `/*.html` lain → clean URL (307 automatik Worker). Tiada rantaian redirect pada URL sitemap.
- **Bing:** tiada fail pengesahan Bing atau kunci IndexNow dalam repo. Laluan lalai adalah mencukupi: Bingbot dibenarkan dalam `robots.txt`, sitemap dipaparkan dalam `robots.txt`. (Pilihan masa hadapan: daftar Bing Webmaster Tools dan serahkan sitemap yang sama; IndexNow hanya jika keperluan kemas kini segera timbul.)
- **Google Search Console:** tiada tag pengesahan dalam HTML (disahkan — tiada `google-site-verification`); pengesahan disarankan melalui DNS di peringkat domain. Selepas deploy: serahkan semula `sitemap.xml` di GSC dan uji URL keutamaan dengan URL Inspection.
- **Root `sitemap.xml` lama** (URL `.html`, tarikh 2026-01) telah diselaraskan kepada salinan sitemap produksi dalam audit ini supaya tiada risiko deploy tersalah folder. Root `robots.txt` lama juga mengandungi nama salah (“Nagasaribu Management”) — telah diselaraskan kepada fail produksi.

---

## 3. Business Entity Consistency Report

| Medan | Hasil (folder deploy) | Status |
|---|---|---|
| Nama perniagaan dipaparkan | “Binarumah” / “binarumah.site” secara konsisten di header, footer dan title | ✅ |
| Nama sah + nombor pendaftaran | `Nagasaribu Consultancy (JR0190942-A)` — 45+ kemunculan kandungan; dalam JSON-LD kini seragam 19/19 selepas pembetulan homepage | ✅ (dibetulkan) |
| E-mel | `sales@nagasaribu.online` — 58 kemunculan, tiada varian lain | ✅ |
| Telefon / WhatsApp | `+601155919344` (52), `601155919344` dalam pautan wa.me (99) — nombor sama dalam semua format | ✅ |
| Alamat | “Prima Seri Gombak, 68100 Batu Caves, Selangor” — konsisten dalam kandungan dan JSON-LD (`streetAddress: Prima Seri Gombak`) | ✅ |
| Kawasan liputan | “Selangor & Kuala Lumpur” / “Selangor dan Kuala Lumpur” di semua halaman utama | ✅ |
| Syarikat induk dipaparkan | “anak syarikat di bawah nagasaribu.online” — konsisten | ✅ |
| Waktu operasi | Isnin–Sabtu 9:00–18:00, tutup Ahad & cuti umum — konsisten kandungan & skema | ✅ |
| `sameAs` (sosial) | Senarai sama pada 18 blok JSON-LD: nagasaribu.online, TikTok `@nsm.rumah.idaman`, Facebook `tukangrumahidaman`, Instagram `nsmdesignbuild` | ✅ (pemilik sahkan akaun masih milik syarikat) |
| Nama entiti JSON-LD homepage | Sebelum: `legalName: "Nagasaribu Consultancy"` (satu-satunya berbeza, nombor dibawa oleh `taxID`). Kini: `Nagasaribu Consultancy (JR0190942-A)` menyamai 18 halaman lain | ✅ dibetulkan |
| Perkara kecil | `lang="ms"` pada HTML vs `my-MY/ms-MY` dalam skema — kedua-duanya sah; tiada tindakan | ℹ️ |

Tiada percanggahan nama, alamat atau nombor hubungan dalam folder produksi selepas pembetulan di atas.

---

## 4. Claim Verification Matrix

Prinsip audit: dakwaan tidak disahkan **tidak** ditambah atau dikuatkan dalam audit ini. “Tiada bukti dalam repo” bermaksud tiada sijil/dokumen dalam fail projek — pemilik mesti menyimpan salinan fizikal/digital sebelum dakwaan berkaitan diterbitkan.

| # | Dakwaan | Di mana dalam produksi | Bukti dalam repo | Status & tindakan |
|---|---|---|---|---|
| 1 | Pendaftaran CIDB / kelas kontraktor | **Tidak didakwa dalam produksi** (0 hasil carian `CIDB` dalam `deploy/`) | Tiada sijil CIDB dalam repo. Dakwaan lama hanya dalam fail tidak dideploy: `index.html` root (“Berlesen CIDB”, “Kelas G1–G7”), `binarumah-waterproofing/index.html`, salinan rujukan `binarumah-waterproofing/waterproofing.html` | 🔴 **Pemilik:** jangan terbitkan semula fail legacy ini sebagai laman live tanpa salinan sijil CIDB (nombor, gred, kategori, tarikh luput). Produksi semasa selamat — kekalkan. |
| 2 | Bahan diperakui SIRIM | Tidak didakwa di mana-mana dalam repo (0 hasil `SIRIM`) | Tiada | 🟢 Tiada tindakan. Jangan tambah tanpa sijil bahan berkenaan. |
| 3 | Waranti struktur (rumah baharu) | Disebut secara umum dan **bersyarat**: “Waranti tertakluk kepada skop kerja dan terma bertulis… dimuktamadkan dalam dokumen projek” (homepage FAQ, `/terms` §8). Tiada tempoh tetap dinyatakan | Tiada templat waranti dalam repo | 🟡 **Amber:** kataan semasa selamat kerana bersyarat. Pemilik perlu simpan templat waranti bertulis standard. Jangan iklankan tempoh (cth. “5 tahun”) tanpa dokumen ditandatangani. |
| 4 | Arkitek / jurutera berdaftar | Ayat proses umum: “profesional berdaftar yang dilantik mengikut skop projek”, senarai keperluan dokumen PBT (LAM/PAM/BEM) dalam panduan daerah | Tiada nombor pendaftaran, nama, atau surat lantikan dalam repo | 🟡 **Amber:** ayat semasa menerangkan proses/keperluan, bukan kredensial individu — boleh dikekalkan. Sebelum mendakwa individu bernama (cth. “Ar. …”), pemilik mesti ada bukti pendaftaran & pelantikan yang sah. |
| 5 | Pengendalian PBT | “Menye­laraskan/membantu menyelaras” dokumen & permohonan; `/terms` §6 menyatakan kelulusan PBT **tidak dijamin** | Konsisten dalam kandungan | 🟢 Kataan bersyarat dan selaras dengan terma — kekalkan. |
| 6 | Projek siap / portfolio | Kad homepage dilabel “Imej rujukan” + penafian di bawah galeri | 3 alt teks sebelum ini berbunyi “siap dibina / diserahkan kunci” — bercanggah dengan label imej rujukan | 🟡→🟢 **Dibetulkan dalam audit:** 3 alt selaras kepada “imej rujukan reka bentuk”. Jika pemilik mempunyai projek siap yang boleh disahkan (lokasi, tahun, kebenaran gambar), ia boleh ditambah kemudian dengan bukti. |
| 7 | Waranti waterproofing | “Waranti bertulis tertakluk skop dan terma kontrak”; FAQ nyatakan secara eksplisit tiada tempoh tetap tanpa dokumen projek | Tiada templat waranti dalam repo | 🟡 Seperti #3 — kataan selamat. Simpan templat; jangan tetapkan tempoh dalam iklan tanpa terma bertulis. |
| 8 | Tempoh siap waterproofing | “Biasanya siap dalam 3–5 jam” (bilik air), “siap sepantas 1 hari”, kerja besar “1–3 hari bergantung keluasan/cuaca” | Tiada rekod kerja dalam repo | 🟡 **Amber:** dakwaan tempoh tipikal dengan kata syarat (“biasanya/bergantung”). Pemilik sahkan kekal realistik dari segi operasi; kekalkan kata syarat. |
| 9 | Pemeriksaan tapak percuma | Didakwa meluas termasuk `/terms` (“percuma untuk Selangor & KL, tertakluk temu janji”) | Tiada SOP dalam repo | 🟡 **Amber:** sahkan polisi ini masih ditawarkan; jika berubah, kemas kini terma dan semua CTA serentak. |
| 10 | Pendaftaran SSM JR0190942-A | Konsisten di seluruh laman | Tiada salinan sijil SSM dalam repo | 🟢 Konsistensi dalaman baik; pemilik simpan salinan sijil (audit tidak mempunyai akses dokumen korporat). |
| 11 | Harga rujukan RM125–230/kps & RM500 | Konsisten semua halaman + penafian “anggaran, bukan sebut harga mengikat” | Jadual kos/kalkulator sepadan | 🟢 Kekalkan penafian pada setiap halaman harga (sudah ada). |
| 12 | Ulasan / rating pelanggan | **Tiada** ulasan rekaan dalam produksi | — | 🟢 Kekalkan. Jangan tambah skema `aggregateRating`/ulasan tanpa ulasan sebenar yang boleh disahkan. |

---

## 5. Page-by-Page GEO Content Recommendations

Pemerhatian umum: keempat-empat halaman keutamaan sudah mempunyai jawapan langsung berhampiran H1, H2/H3 semantikel, kandungan dalam HTML statik (bukan client-side), dan CTA WhatsApp yang jelas. Audit **tidak** menulis semula kandungan — hanya membetulkan data berstruktur supaya sepadan dengan teks kelihatan, dan menambah `llms.txt`. Perkara berikut ialah cadangan lanjutan untuk pemilik (bukan perubahan yang dibuat):

### Homepage (`/`)
- **Kekuatan:** H1 bina rumah atas tanah sendiri; perenggan pertama menyebut RM125/kps, sebut harga item-by-item, PBT, Selangor & KL. FAQ kelihatan lengkap (8 soalan).
- **Dibetulkan:** skema FAQ kini sama persis dengan FAQ kelihatan (sebelum ini parafrasa; soalan waranti skema berbunyi “Adakah jaminan struktur…” manakala kelihatan “Bagaimana waranti… dan bila CCC dikeluarkan?”). Nama sah JSON-LD diseragamkan.
- **Cadangan pemilik:** jawapan FAQ pertama yang kelihatan menyebut “Anggaran pasaran **2026**” walaupun soalan bertanya 2027 — selaraskan tahun dalam teks kelihatan jika berkenaan (skema kini menyalin teks kelihatan). Pertimbangkan satu blok “jawapan pantas” eksplisit (siapa/apa/kawasan/harga asas dalam 2–3 ayat) di bawah H1 — struktur yang sudah berjaya pada `/kos-bina-rumah-2027`.

### `/waterproofing`
- **Kekuatan:** H1 + harga RM500 + tiga bukti berhampiran atas (percuma, tanpa pecah jubin, waranti bersyarat); skop, pakej, proses 4 langkah, FAQ dan borang semuanya ada.
- **Dibetulkan (paling ketara):** skema FAQ lama mengandungi 3 soalan berbeza daripada 6 soalan kelihatan — kini diganti dengan 6 soalan/jawapan kelihatan secara verbatim. `BreadcrumbList` baharu ditambah (sebelum ini satu-satunya halaman utama tanpa breadcrumb; kekal mengikut konvensyen laman — skema sahaja, tanpa jejak kelihatan).
- **Cadangan pemilik:** tambah jejak breadcrumb kelihatan (Laman Utama › Waterproofing) agar sepadan sepenuhnya dengan skema; kekalkan kata “biasanya” pada dakwaan tempoh siap.

### `/kos-bina-rumah-2027`
- **Kekuatan:** “Ringkasan pantas” kadar RM125–230/kps hampir di atas halaman — corak jawapan langsung yang baik untuk AI; jadual mengikut keluasan, termasuk/tidak termasuk, proses, pembiayaan.
- **Dibetulkan:** FAQ skema kini 5 soalan kelihatan verbatim (sebelum ini 5 soalan berbeza — termasuk satu soalan skema “Apa yang tidak termasuk…” yang tiada dalam seksyen FAQ kelihatan, dan ketiadaan soalan “Bolehkah saya dapatkan sebut harga tanpa lawatan tapak?”).
- **Cadangan:** tiada perubahan kandungan diperlukan; kekalkan tarikh kemas kini kelihatan.

### `/kalkulator-kos-rumah`
- **Kekuatan:** penerangan cara guna + kadar rujukan berhampiran atas; had kalkulator dinyatakan jujur (bukan sebut harga). Kalkulator itu sendiri adalah JS, tetapi semua teks penerangan berada dalam HTML statik — boleh dibaca crawler.
- **Dibetulkan:** FAQ skema kini 4 soalan kelihatan verbatim (sebelum ini mengandungi soalan “Bagaimana kalkulator… mengira anggaran?” yang tiada sebagai tajuk kelihatan dan kehilangan “Mengapa julat rendah dan tinggi berbeza?”).
- **Cadangan:** tiada perubahan kandungan diperlukan.

### Discovery keseluruhan
- `llms.txt` baharu di root deploy meringkaskan entiti, perkhidmatan, julat harga rujukan, kawasan dan kontak dalam Bahasa Melayu dengan pautan canonical — membantu pembantu AI tanpa menambah dakwaan baharu.
- Panduan daerah dan `/panduan` sudah saling berpaut dengan baik. Seksyen FAQ pada blog lama juga mempunyai skema yang hampir sepadan dengan tajuk kelihatan; penjajaran verbatim penuh untuk blog boleh menjadi kerja susulan berasingan (risiko rendah kerana soalan sudah sepadan; jawapan ialah parafrasa ringkas).

---

## 6. Schema Validation

| Halaman | Jenis skema (sebelum → selepas) | Semakan |
|---|---|---|
| `/` | `HomeAndConstructionBusiness` + `FAQPage(8)` → sama, kandungan FAQ diganti verbatim kelihatan; `legalName` diseragamkan | ✅ JSON sah; entiti kini seragam 19/19 blok; tiada rating/ulasan |
| `/waterproofing` | `@graph[Service, FAQPage(3)]` → `@graph[Service, FAQPage(6 verbatim), BreadcrumbList]` | ✅ JSON sah; `provider` masih merujuk `@id` entiti homepage |
| `/kos-bina-rumah-2027` | `Article` + `BreadcrumbList` + `FAQPage(5)` → FAQ diganti 5 kelihatan verbatim | ✅ JSON sah |
| `/kalkulator-kos-rumah` | `WebPage` + `BreadcrumbList` + `FAQPage(4)` → FAQ diganti 4 kelihatan verbatim | ✅ JSON sah |
| `/panduan`, `/jangan-bina-2027`, 7× blog | `CollectionPage/Article` + `BreadcrumbList` + `FAQPage`/`ItemList` (tidak diubah) | ✅ JSON sah (semua blok dalam deploy diparsing semula) |

Catatan: tiada skema baharu selain `BreadcrumbList` waterproofing ditambah — tiada `aggregateRating`, ulasan, pensijilan atau waranti inventif. Semua URL canonical dalam skema sepadan dengan tag canonical dan sitemap. Ujian Rich Results Google disarankan semula selepas deploy (tidak boleh dijalankan dari repo).

---

## 7. QA & Deployment Status

### QA tempatan (pra-deploy) — semua lulus

Repo tidak mempunyai `package.json`, build step, linter atau suite ujian (laman statik). QA dijalankan dengan skrip pengesahan tersuai:

- ✅ Semua blok JSON-LD dalam 17 fail HTML deploy diparsing (`json.loads`) — 0 tidak sah.
- ✅ FAQ skema == FAQ kelihatan secara verbatim pada 4 halaman keutamaan (8/6/5/4 soalan).
- ✅ Satu `<h1>` dan `<title>` pada setiap halaman; tiada `nosnippet` bercanggah.
- ✅ 15 URL sitemap ↔ fail & canonical sepadan; pautan dalaman & aset selesai tanpa yang rosak.
- ✅ Imbasan dakwaan: 0 × `CIDB`/`SIRIM`/waranti bertempoh tetap dalam produksi selepas pembetulan alt.
- ✅ Semakan semula keseluruhan diff Git sebelum commit.

### Deploy

- Branch: `geo/audit-2026-12-10` (commit `3ef1582`) → digabungkan ke `main` (merge `0191be0`, sudah push). Deploy Worker dilakukan melalui workflow manual `Deploy Worker` (`workflow_dispatch`, `.github/workflows/deploy-worker.yml` menggunakan `wrangler.jsonc` root → `binarumah-waterproofing/deploy/`).
- **Status deploy (10 Dis 2026): SELESAI.** Dispatch GitHub Actions gagal HTTP 403 (token codespace tiada skop `actions:write`), tetapi pemilik kemudian memberikan token Cloudflare dan deploy manual dilaksanakan: `wrangler deploy --config wrangler.jsonc` (6 aset baharu: `robots.txt`, `llms.txt`, `index.html`, `waterproofing.html`, `kos-bina-rumah-2027.html`, `kalkulator-kos-rumah.html`), **Version ID `93fc0f90-5073-4d09-abda-03226ed5ccb0`**. Pengesahan production binarumah.site: `robots.txt` matrix baharu disiarkan, `/llms.txt` HTTP 200, 4 halaman keutamaan HTTP 200 dengan skema FAQ/Breadcrumb baharu, `/success` kekal `X-Robots-Tag: noindex, nofollow`. Token yang digunakan telah dipaparkan dalam perbualan — pemilik disarankan **roll semula token** itu selepas deploy dan simpan token deploy masa hadapan sebagai GitHub secret sahaja.
- **Pra-syarat pemilik yang masih terbuka** tertakluk dalam §4 (CIDB legacy, templat waranti, pengesahan polisi pemeriksaan percuma) — tiada satu pun menghalang deploy kerana produksi semasa tidak mengandungi dakwaan berisiko tersebut; audit tidak menambah sebarang dakwaan baharu.
- **Pengesahan pos-deploy (wajib selepas deploy):** `curl` ke `/robots.txt` (matrix baharu), `/llms.txt` (200), `/`, `/waterproofing`, `/kos-bina-rumah-2027`, `/kalkulator-kos-rumah` (200 + FAQ skema sepadan), `/success` (200 + `X-Robots-Tag: noindex`); serahkan semula sitemap di Google Search Console; semak dashboard Cloudflare untuk Bot Fight Mode (§1).

---

## Ringkasan perubahan fail

| Fail | Perubahan |
|---|---|
| `binarumah-waterproofing/deploy/robots.txt` | Matrix crawler eksplisit: 6 allow carian + 3 disallow latihan + `*` allow + sitemap |
| `binarumah-waterproofing/deploy/llms.txt` *(baharu)* | Ringkasan entiti/perkhidmatan/kawasan/kontak Bahasa Melayu untuk pembantu AI |
| `binarumah-waterproofing/deploy/index.html` | FAQ skema verbatim (8), `legalName` seragam, 3 alt portfolio selaras “imej rujukan” |
| `binarumah-waterproofing/deploy/waterproofing.html` | FAQ skema diganti 6 kelihatan, `BreadcrumbList` ditambah |
| `binarumah-waterproofing/deploy/kos-bina-rumah-2027.html` | FAQ skema diganti 5 kelihatan verbatim |
| `binarumah-waterproofing/deploy/kalkulator-kos-rumah.html` | FAQ skema diganti 4 kelihatan verbatim |
| `robots.txt`, `sitemap.xml` (root) | Diselaraskan kepada salinan produksi (root bukan sumber deploy) |
| `GEO-AUDIT.md` (baharu, root) | Laporan ini — tidak dideploy |
