# BINARUMAH — SEO FIX 01: URL Lama Kos Rumah 20x30 (404)

- **Tarikh siasatan:** 10 Disember 2026
- **Status:** ✅ **DILULUSKAN PEMILIK & TELAH DIDELOY** (10 Dis 2026) — Cloudflare Worker Version `c2d9244e-28f0-4cfa-ac73-6f62cb847023`. Pengesahan production: kedua-dua URL lama `301 → /kalkulator-kos-rumah → 200` (1 redirect). Lihat §7.
- **Branch tempatan:** `seo/fix-20x30-404` (berasaskan `main` @ `e5260da`)
- **URL terlibat:**
  1. `https://binarumah.site/blog/kos-bina-rumah-20x30.html`
  2. `https://binarumah.site/blog/kos-bina-rumah-20x30`
- **Keputusan:** Kandungan asal **tidak dapat dipulihkan** (tiada dalam GitHub/Git history/Wayback). Cadangan dilaksanakan secara dry-run: **301 kekal kedua-dua URL → `https://binarumah.site/kalkulator-kos-rumah`**.
- **Skop perubahan:** Satu fail sahaja — `binarumah-waterproofing/deploy/_redirects` (+ laporan ini, tidak dideploy). **Tiada perubahan** kepada GTM, GA4, Cloudflare WAF, schema, sitemap atau mana-mana halaman lain (Arahan 6).

---

## 1. Status production pra-fix (live, 10 Dis 2026)

Ujian `curl -I -A "Mozilla/5.0"` dan `curl -L` ke production:

| URL | HTTP | Location | Redirect chain (`-L`) | Canonical |
|---|---|---|---|---|
| `/blog/kos-bina-rumah-20x30.html` | **404** | — | 0 redirect, kekal 404 | Tiada (halaman 404: “Halaman tidak dijumpai — binarumah.site”) |
| `/blog/kos-bina-rumah-20x30` | **404** | — | 0 redirect, kekal 404 | Tiada |
| `/blog/kos-bina-rumah-20x30/` *(varian semakan)* | **404** | — | 0 redirect, kekal 404 | Tiada |
| `/kalkulator-kos-rumah` *(sasaran)* | **200** | — | 0 redirect | ✅ `https://binarumah.site/kalkulator-kos-rumah` (self-canonical, sepadan `og:url` & sitemap) |

Catatan cache: respons 404 lama membawa `cf-cache-status: HIT` — selepas deploy fix, semak semula; jika 404 masih di-cache di edge, purge cache URL berkenaan di dashboard Cloudflare (langkah pos-deploy §6).

Rekod paparan Google: tiada akses Google Search Console dari repo (tiada tag pengesahan GSC dalam HTML — konsisten dengan `GEO-AUDIT.md` §2), jadi jumlah impressions tidak dapat disahkan secara bebas di sini. Keputusan dibuat berdasarkan kenyataan pemilik bahawa URL ini mempunyai rekod paparan, digabungkan dengan bukti live bahawa kedua-duanya kini 404 tanpa redirect — isyarat itu akan hilang sebagai 404 jika tidak dilencongkan.

## 2. Siasatan GitHub & Git history — kandungan asal 20x30

Repositori: `nagasaribumanagement-tech/binarumah.site`, 49 commit (`git log --all`), origin `main` @ `e5260da`. Semua semakan berikut **kosong/tiada hasil** untuk kandungan 20x30:

| # | Semakan | Hasil |
|---|---|---|
| 1 | `git log --all --oneline --full-history -- "**kos-bina-rumah-20x30*" "*20x30*"` | Kosong — tiada commit pernah menyentuh fail itu |
| 2 | `git log --all -S "20x30"`, `-S "20 x 30"`, `-G "20x30\|20 x 30"` | Kosong — string itu tidak pernah wujud/dipadam dalam mana-mana commit |
| 3 | `git rev-list --all --objects` → imbasan setiap blob dengan `grep -qi "20x30"` | 0 hits (satu-satunya padanan nama fail ialah `kos-bina-rumah-2027.html`, tidak berkaitan) |
| 4 | `git ls-tree -r` semua branch (`main`, `analytics/ga4-events`, `audit/2027-final-fixes`, `geo/audit-2026-12-10`, `geo/phase2-2026-12-10`, `refactor/2027-final`, `seo/title-meta-rectification` + remote) | Tiada fail `kos-bina-rumah-20x30.*` dalam mana-mana branch |
| 5 | Commit pertama `b7c6236` (“laman binarumah.site”, 27 fail) | Hanya 4 artikel panduan daerah; tiada artikel 20x30 — kandungan itu bukan sebahagian tree sejak hari pertama repo |
| 6 | Tag simpanan `backup/audit-attempt-20261209` (`d8e4a09`) & `backup/pre-2027-final-fixes` (`4106d27`), commit dangling `a661e48`, `git stash list`, `git fsck --unreachable` | Tiada fail/kandungan 20x30 |
| 7 | `git ls-remote origin` | Tiada branch/ref tersembunyi di GitHub selain heads yang sudah diketahui |
| 8 | GitHub code search berdasar (`gh api search/code?q=20x30+repo:nagasaribumanagement-tech/binarumah.site`) | `{"total_count":0,"items":[]}` |
| 9 | Wayback Machine (`archive.org/wayback/available` + CDX untuk kedua-dua URL) | `{"archived_snapshots": {}}` / `[]` — tiada snapshot pernah diarkibkan |
| 10 | `grep` working tree semasa `kos-bina-rumah-20x30\|20x30\|20 x 30` | 0 matches (termasuk `sitemap.xml` — URL ini tiada dalam sitemap semasa) |

**Kesimpulan siasatan:** Artikel kos 20x30 **tidak pernah wujud dalam repo ini** sekurang-kurangnya sejak commit pertama. Sumber asalnya tidak dapat dikesan (kemungkinan dirancang/dibina di luar repo ini, atau diindeks sebelum repo dimulakan) dan tiada salinan boleh dipulihkan daripada GitHub, Git history atau Wayback.

### Keputusan (ikut Arahan 2–4)

- Arahan 3 (“jika kandungan asal masih tersedia dan relevan, utamakan pemulihan”) **tidak terpakai** — kandungan tidak tersedia di mana-mana sumber yang boleh disahkan. Memulihkan bermakna mengarang artikel baharu dan mengaitkannya dengan URL lama tanpa bukti kandungan asal; itu di luar skop fix ini dan berisiko (kadar/tarikh tidak sahih).
- Arahan 4 terpakai: **301 kedua-dua URL lama → `/kalkulator-kos-rumah`**.
- Kesesuaian sasaran disahkan daripada halaman sasaran itu sendiri: kalkulator menerima input **lebar × panjang × tingkat × kadar pakej** dan mengira keluasan secara automatik (contoh dalam halaman: 30 × 50 kaki = 1,500 kps). Niat pengguna URL lama (“kos rumah 20×30”) dipenuhi secara langsung dengan memasukkan 20 × 30 kaki di kalkulator; halaman sasaran HTTP 200, self-canonical, dan sudah berada dalam sitemap (keutamaan 0.9).

## 3. Perubahan yang disediakan (dry-run, tempatan sahaja)

Fail tunggal: `binarumah-waterproofing/deploy/_redirects` — ditambah 3 baris (dua URL yang diarahkan + satu varian trailing-slash mengikut corak `/privasi/` sedia ada dalam fail yang sama):

```text
# SEO FIX 01 (2026-12-10): URL lama kos rumah 20x30 tiada dalam Git history
# (tiada fail/blobs "20x30" dalam mana-mana commit/branch/tag; tiada snapshot
# Wayback) — kandungan asal tidak dapat dipulihkan. Lencongan kekal 301 ke
# kalkulator kos sedia ada supaya isyarat Google tidak hilang sebagai 404.
/blog/kos-bina-rumah-20x30.html /kalkulator-kos-rumah 301
/blog/kos-bina-rumah-20x30 /kalkulator-kos-rumah 301
/blog/kos-bina-rumah-20x30/ /kalkulator-kos-rumah 301
```

- Mekanisme sama seperti redirect production sedia ada yang telah terbukti live (`/privasi*` → `/privacy` 301, `/index.html` → `/` 301) — `_redirects` dibaca oleh Cloudflare Workers Assets berdasarkan `wrangler.jsonc` root (`assets.directory = ./binarumah-waterproofing/deploy`). Tiada Worker code, `_headers`, workflow atau konfigurasi baharu.
- Tiada wildcard/splat — peraturan tepat (exact path) supaya tiada URL lain terjejas.
- Baris trailing-slash: ujian tempatan menunjukkan `/blog/kos-bina-rumah-20x30/` kekal 404 tanpa baris itu (Workers Assets tidak menormalkan slash untuk fail tidak wujud), jadi ia ditambah seperti `/privasi/` yang sedia ada. Jika pemilik mahu tepat dua baris sahaja, baris ketiga boleh dibuang tanpa menjejaskan dua URL utama.

## 4. Keputusan dry-run (tempatan, `wrangler dev` + `wrangler deploy --dry-run`)

Alat: `wrangler 4.173.1` melalui `npx` (repo tiada `package.json`/build step). **Tiada muat naik berlaku.**

### 4.1 `wrangler deploy --dry-run --config wrangler.jsonc`

```
✨ Read 59 files from the assets directory .../binarumah-waterproofing/deploy
Total Upload: 0.35 KiB / gzip: 0.25 KiB
--dry-run: exiting now.
```

✅ Lulus — konfigurasi & inventori aset sah, keluar tanpa deploy.

### 4.2 `wrangler dev` (127.0.0.1:8791)

Server melaporkan `Parsed 7 valid redirect rules` (sebelum: 4; +3 baharu) dan `Parsed 6 valid header rules` (tidak berubah).

| URL (tempatan) | Keputusan | Status akhir (`-L`) |
|---|---|---|
| `/blog/kos-bina-rumah-20x30.html` | `301 Location: /kalkulator-kos-rumah` | 200, 1 redirect |
| `/blog/kos-bina-rumah-20x30` | `301 Location: /kalkulator-kos-rumah` | 200, 1 redirect |
| `/blog/kos-bina-rumah-20x30/` | `301 Location: /kalkulator-kos-rumah` | 200, 1 redirect |
| `/blog/kos-bina-rumah-20x30.html?utm=old` | `301` (query dikekalkan Cloudflare) | 200, 1 redirect |
| `/kalkulator-kos-rumah` (sasaran) | 200 langsung, **0 redirect** (tiada rantaian) | 200 |
| **Regresi:** `/privasi.html`, `/privasi`, `/privasi/`, `/index.html`, `/` | Kekal 301/200 seperti production | 200, 1 redirect / 0 redirect |
| **Regresi:** `/blog/panduan-bina-rumah-klang(.html)`, `/kos-bina-rumah-2027`, `/waterproofing`, `/panduan` | Tidak berubah (200; `.html` → clean URL 307 automatik) | 200 |
| **Kawalan negatif:** `/blog/tidak-wujud-secara-rawak`, `/kos-bina-rumah-20x30` (luar `/blog`), `/blog/kos-bina-rumah-20x31` | Kekal **404** — peraturan tidak terlalu luas | 404, 0 redirect |

✅ Semua lulus: kedua-dua URL sasaran = **satu langkah 301 → 200**, tiada redirect chain, tiada regresi pada laluan aktif, URL tidak berkaitan kekal 404.

## 5. Apa yang TIDAK diubah (Arahan 6)

- ❌ GTM / GA4 / tracking (`tracking-ga4.js`, `TRACKING.md`) — tidak disentuh.
- ❌ Cloudflare WAF / Bot Fight Mode (dashboard) — tiada perubahan; tiada kod WAF dalam repo.
- ❌ Schema / JSON-LD, canonical, title/meta mana-mana halaman — tidak disentuh.
- ❌ `sitemap.xml`, `robots.txt`, `_headers`, `wrangler.jsonc`, workflow deploy — tidak disentuh (sasaran `/kalkulator-kos-rumah` sudah dalam sitemap dan self-canonical).
- ❌ Tiada artikel baharu dicipta di URL lama.

Diff penuh untuk disemak pemilik: `git diff main...seo/fix-20x30-404` (2 fail: `_redirects` + laporan ini).

## 6. Langkah selepas kelulusan pemilik (telah dilaksanakan — lihat §7 untuk bukti)

1. Pemilik luluskan keputusan 301 (atau minta buang baris trailing-slash / pilih tindakan lain).
2. `git push origin seo/fix-20x30-404` → gabung ke `main` (push/merge sahaja **tidak** deploy — workflow `.github/workflows/deploy-worker.yml` adalah `workflow_dispatch` manual sahaja sejak `556ccb5`).
3. Deploy: pemilik trigger workflow **Deploy Worker** di GitHub Actions (token Cloudflare mesti ada sebagai GitHub secret), atau jalankan `wrangler deploy --config wrangler.jsonc` dengan token deploy pemilik. (Nota sejarah: dispatch dari codespace pernah gagal 403 kerana token tiada skop `actions:write` — lihat `GEO-AUDIT.md` §7.)
4. **Pengesahan production (wajib):**
   ```bash
   curl -sI https://binarumah.site/blog/kos-bina-rumah-20x30.html   # jangka: HTTP 301, Location: /kalkulator-kos-rumah
   curl -sI https://binarumah.site/blog/kos-bina-rumah-20x30       # jangka: HTTP 301, Location: /kalkulator-kos-rumah
   curl -sL -o /dev/null -w "%{http_code} %{num_redirects} %{url_effective}\n" https://binarumah.site/blog/kos-bina-rumah-20x30.html  # jangka: 200 1 .../kalkulator-kos-rumah
   curl -sI https://binarumah.site/kalkulator-kos-rumah            # jangka: 200 (tiada regresi)
   ```
   Jika masih 404 kerana cache edge (`cf-cache-status: HIT` pra-fix), purge cache untuk kedua-dua URL lama di dashboard Cloudflare, kemudian uji semula.
5. Google Search Console: *URL Inspection* pada kedua-dua URL lama (jangka: “Page with redirect” / dialihkan secara kekal ke kalkulator) dan pada `/kalkulator-kos-rumah`; pantau laporan *Pages* — 404 lama sepatutnya beralih kepada redirect, impressions/kedudukan tertumpu pada halaman kalkulator. Sitemap tidak perlu diubah (URL lama tidak patut dimasukkan ke sitemap; sasaran sudah ada).
6. **Rollback jika perlu:** buang 3 baris SEO FIX 01 daripada `_redirects` dan deploy semula — peraturan sedia ada (`/privasi*`, `/index.html`) tidak berubah dalam fix ini.

⚠️ **Amaran masa depan:** Jika pemilik kemudian menulis artikel 20x30 yang sebenar di URL lama, **buang baris redirect ini dahulu** sebelum menambah fail artikel — peraturan `_redirects` akan mengatasi fail statik pada path yang sama.

---

## 7. Rekod deploy & pengesahan production (10 Disember 2026)

1. Pemilik meluluskan deploy (“lulus deploy”) selepas dry-run §4.
2. Branch `seo/fix-20x30-404` (`9b51592`) di-push, digabungkan ke `main` (merge `8921b4c`, sudah push ke origin).
3. Dispatch workflow `Deploy Worker` melalui GitHub API ditolak **HTTP 403** (`Resource not accessible by integration`) — token codespace tiada skop `actions:write`, sama seperti insiden dalam `GEO-AUDIT.md` §7. Deploy dilaksanakan terus dengan `wrangler deploy --config wrangler.jsonc` menggunakan sesi OAuth Wrangler pemilik (account `3125856f917dc7d1d6407a79588cff42`, skop `workers:write` — account yang sama seperti dalam workflow). Output: 59 fail dibaca, upload siap, **Version ID `c2d9244e-28f0-4cfa-ac73-6f62cb847023`** pada `binarumah-site`. (Mesej “No updated asset files to upload” tidak menjejaskan hasil: `_redirects` diproses sebagai konfigurasi routing Workers Assets semasa deploy, bukan aset statik — dibuktikan oleh ujian production di bawah.)
4. **Pengesahan production pos-deploy (live `binarumah.site`, `curl -I` dan `curl -L`):**

   | URL | Keputusan live | Status akhir |
   |---|---|---|
   | `/blog/kos-bina-rumah-20x30.html` | `301 Location: /kalkulator-kos-rumah` | 200, 1 redirect |
   | `/blog/kos-bina-rumah-20x30` | `301 Location: /kalkulator-kos-rumah` | 200, 1 redirect |
   | `/blog/kos-bina-rumah-20x30/` | `301 Location: /kalkulator-kos-rumah` | 200, 1 redirect |
   | `/kalkulator-kos-rumah` | 200 langsung, canonical `https://binarumah.site/kalkulator-kos-rumah` | 200, 0 redirect |
   | Regresi: `/`, `/waterproofing`, `/kos-bina-rumah-2027`, `/panduan`, `/jangan-bina-2027`, blog Klang/Shah Alam, `/privacy`, `/terms` | Tidak berubah | 200, 0 redirect |
   | Regresi: `/index.html` → `/`, `/privasi*` → `/privacy`, `…klang.html` → clean URL | Tidak berubah | 200, 1 redirect |
   | Kawalan: `/blog/rawak-tidak-wujud-404` | Kekal 404 (peraturan tidak terlalu luas) | 404, 0 redirect |

5. Tiada purge cache diperlukan: URL lama terus menjawab 301 pada ujian pertama pos-deploy (bukan lagi 404 ter-cache).
6. **Tindakan pemilik yang tertinggal (dashboard, tidak boleh dari repo):** Google Search Console → *URL Inspection* pada kedua-dua URL lama + `/kalkulator-kos-rumah`, dan pantau laporan *Pages* (404 beralih ke “Page with redirect”; isyarat tertumpu pada kalkulator). Sitemap tidak diubah — sasaran sudah disenaraikan.

---

## Ringkasan perubahan fail

| Fail | Perubahan |
|---|---|
| `binarumah-waterproofing/deploy/_redirects` | +3 baris 301 (`/blog/kos-bina-rumah-20x30.html`, `/blog/kos-bina-rumah-20x30`, `/blog/kos-bina-rumah-20x30/`) → `/kalkulator-kos-rumah` |
| `SEO-FIX-01-REPORT.md` *(baharu, root)* | Laporan ini — tidak dideploy (di luar folder `deploy/`) |
