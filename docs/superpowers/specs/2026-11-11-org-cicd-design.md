# Design: CI/CD Organisasi KopDig

> Status: **draft desain; keputusan review dicatat di §10**. Workflow yang ada: `kopdig-web/.github/workflows/ci.yml` dan `deploy.yml` (nonaktif), `kopdig-e2e-testing/.github/workflows/e2e.yml`, serta `.github/workflows/sync-profile-readme.yml` (org). Belum ada workflow CI/release untuk Backend, Desktop, Mobile, dan Device Hub. Belum ada branch rule aktif.
> Disusun 11 November 2026 dari percakapan brainstorming + pembacaan repository.
> Dikoreksi 30 November 2026 terhadap keadaan repo saat ini (lihat catatan "Koreksi" per bagian).

## 1. Intent dan alasan

KopDig adalah TA RPL kelas 12 yang dikerjakan berkelompok. Kegagalan yang ingin ditutup bukan
sekadar "build gagal", tapi dua kelas kegagalan yang sudah pernah terjadi dan belum tertangkap
gate manapun:

| Kelas kegagalan | Contoh nyata | Gate yang menangkap | Gate yang TIDAK menangkap |
| --- | --- | --- | --- |
| Interaksi antar-komponen saat runtime | Perubahan rate limiting bentrok dengan Redis cache; data tidak bisa di-fetch mendekati presentasi | — | unit test, typecheck, lint, build |
| Ketidaksesuaian bentuk data antar lapisan | Lint dan build hijau, beberapa page tetap error karena respons backend berubah sedikit dari yang diharapkan UI | contract/smoke check yang membandingkan respons nyata dengan schema UI | typecheck (data mock longgar), unit test |

Kondisi saat ini memperbesar risiko: dulu semua kerja langsung di `main`, jadi tidak ada versi
"yang sudah terbukti jalan" untuk kembali saat presentasi dekat. CI tidak berguna kalau tidak ada
titik kembali itu.

Karena itu tujuan CI/CD di sini bukan menambah langkah, tapi tiga hal: **gerbang sebelum masuk,
tempat uji yang jujur, dan pintu keluar darurat**.

Konteks tambahan: presentasi adalah deadline keras. Sistem harus punya "mode aman menjelang
presentasi" — tag rilis yang sudah terbukti jalan, jendela bebas deploy, dan cara cepat kembali
ke versi itu.

## 2. Goals

- Setiap perubahan melewati gate yang sesuai stack-nya sebelum masuk branch integrasi.
- Tidak ada push langsung ke `main`; perubahan masuk lewat PR yang harus lolos CI dan review.
- Idealnya artifact yang diuji adalah artifact yang dipromosikan. Untuk Web saat ini ada batasan: `API_ORIGIN` dibakukan saat build, sehingga staging/production perlu image berbeda; fase 1 mempromosikan commit yang sama, bukan byte image yang sama (lihat §7.3).
- Ada staging yang bisa diuji sebelum produksi dinyatakan hijau.
- Ada rollback yang bisa dijalankan orang, bukan prosedur teoretis.
- Web dan Backend jadi pilot; Desktop, Mobile, dan portal menyusul dengan rancangan yang sama.
- Rilis bisa direproduksi: commit/tag tertentu menghasilkan artifact yang sama.
- Kegagalan CI memberi pesan yang bisa ditindaklanjuti anggota tim, bukan hanya merah.

## 3. Non-goals (fase ini)

- Automasi deploy penuh. Deploy di-trigger manual oleh PJ.
- Runner macOS/iOS dan distribusi App Store. Dilewati sampai anggaran dan kebutuhan ada.
- Multi-environment orchestration berat (Kubernetes, service mesh).
- Monitoring/observability produksi penuh (error tracking, alerting) — dicatat sebagai fase
  berikutnya, bukan bagian dari rancangan ini.
- Integrasi payment gateway, simpan-pinjam, portal siswa, atau fitur produk lain.
- Mengubah batas scope Web (Dashboard Admin) atau mengimplementasikan POS di repo Web.

## 4. Anti-goals (gagal meski teknis jalan)

- CI hijau tetapi halaman error di browser (kasus e-letter / page error) — artinya smoke test
  tidak pernah jalan pada artifact yang benar.
- Staging memakai mode development sehingga yang diuji bukan artifact produksi.
- Mock service aktif di image produksi.
- Deploy otomatis tanpa approval saat mendekati presentasi.
- Aturan branch dibuat ketat lalu dihindari tim karena mengganggu (mis. force-push, bypass).
- Rollback hanya ada di dokumen, tidak pernah dicoba.
- Pipeline berbeda total antar repo sehingga anggota tim harus belajar ulang tiap repo.

## 5. Constraints terverifikasi

Dibaca dari repository, bukan asumsi:

**kopdig-web**
- Branch: `development` (integrasi), `staging` (pre-release), `main` (produksi), pola
  `feat/{epic}-{ac-id}-{initials}` dan `epic/{epic}-{initials}`.
- CI ada: `.github/workflows/ci.yml` berjalan pada push/PR ke `main` dan `development` (`ci.yml:4-7`); `staging` belum dipicu CI. *Koreksi: sebelumnya tertulis termasuk `staging`.*
  Job: `pr-title` (conventional commit), `pr-checks` (actionlint, gitleaks, `bun audit --prod`),
  `unit` (cermin `bun run validate`: typecheck, lint, format:check, lint:docs, knip,
  test:coverage, build:gate, check:size, check:boot).
- Release ada: `.github/workflows/release.yml` pada tag `v*`; build image, Trivy scan
  (HIGH/CRITICAL yang punya fix), push GHCR dengan tag semver. Wajib `vars.API_ORIGIN`
  (fallback deprecated `NEXT_PUBLIC_API_URL`).
- Deploy ada tapi **dinonaktifkan**: `.github/workflows/deploy.yml` dengan `if: false`,
  mendokumentasikan prasyarat di `docs/04-team/deploy-guide.md` (VPS, user deploy non-root,
  domain+TLS, `/opt/koperasi`, secret `VPS_HOST`/`VPS_USER`/`VPS_SSH_KEY`/`VPS_PORT`,
  environment `production`).
- `src/lib/env.ts`: produksi menolak boot tanpa `API_ORIGIN`; menolak
  `NEXT_PUBLIC_ENABLE_MOCKS=true` dan `AUTH_GUARD=off` di luar development/test.
- `assertOriginMatchesBuild`: origin saat runtime harus sama dengan yang dibakukan saat build,
  sehingga **satu image melayani satu backend** (D-036).
- `src/mocks/init.ts`: MSW hanya start kalau `NODE_ENV !== 'production'`; `Dockerfile` menghapus
  `public/mockServiceWorker.js` dari image.
- `Dockerfile`: multi-stage, base image dikunci digest (bun 1.4.4, `node:26.13.1-alpine`, `Dockerfile:28`), non-root,
  `tini`, `HEALTHCHECK` ke `/api/health`.
- `/api/health` sengaja publik dan statis (liveness container).
- `src/proxy.ts`: guard rute optimistis berbasis keberadaan cookie sesi; `AUTH_GUARD=off` di dev.

**kopdig-e2e-testing**
- `.github/workflows/e2e.yml`: paths-filter, matrix Web (chromium pada branch; +firefox/webkit
  pada `main` atau `full`), Desktop mode dev/packaged, Mobile sengaja skip (hanya typecheck).
  Workflow berjalan pada push ke `development`/`staging`/`main` dan `workflow_dispatch`, bukan PR.
- `TEST_ENV` local/staging/prod; graceful degrade pada test setup untuk kredensial yang tak tersedia
  bergantung suite/config; jangan menganggap seluruh kegagalan autentikasi otomatis menjadi skip.
- Selektor login masih `TODO`; `LoginPage.login()` memperingatkan dan tidak navigasi bila env kosong.
- Hanya `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/about`, `/faq`,
  `/contact`, `/forbidden` yang bisa dibuka tanpa sesi (`access-policy.ts`); `/dashboard` dan
  `/cashier` mengarahkan ke `/login`.

**kopdig-backend, kopdig-desktop, kopdig-mobile, kopdig-software**
- Belum ada `.github/workflows/`. Backend punya `bun test` + `test:integration`,
  `typecheck`, dan migrasi Drizzle.
- Backend memakai `RateLimiterMemory` dari `rate-limiter-flexible` (in-memory, per-process); tidak ada Redis di repository. Kasus e-letter disebut sebagai gejala masa lalu, bukan deskripsi arsitektur sekarang.
- `docs/04-team/branch-protection.md` sudah memuat target resmi: 1 approval, dismiss stale
  approval, require Code Owners, enforce untuk administrator, pada `main`, `development`, dan
  `staging`; required checks bernama `Conventional PR title`, `DevSecOps`, `Static Gates`, `Test and coverage`,
  `Build and runtime gates` (`branch-protection.md:19-23`; nama job di `ci.yml:21,39,113,156,196`).
  *Koreksi: nama lama sudah tidak ada lagi di dokumen maupun CI.* Usulan di §7.2 harus menyelaraskan dokumen itu, bukan menggantikannya diam-diam.
- `deploy.yml` (nonaktif, `if: false` di `deploy.yml:45`) sudah membangun image, `compose pull` + `up`,
  health wait, dan rollback ke tag sebelumnya (`deploy.yml:105-137`). Prune diubah menjadi
  `docker image prune -f --filter "until=24h"` (`deploy.yml:137`), sehingga image tag sebelumnya
  tetap disimpan. Belum ada `docker-compose.yml` di repo; itu tetap prasyarat rollback yang belum terpenuhi.
  *Koreksi: catatan prune lama sudah tidak berlaku.*

**Organisasi**
- `.github/profile/README.md` sudah diperbarui mengikuti arsitektur terkini dan menghapus role
  lama/kredensial statis. Supabase masih disebut hanya untuk menjelaskan bahwa ia bukan database
  backend aktif dan backend tidak memakai RLS Supabase.

## 6. Keputusan yang sudah diambil

**Dipilih pengguna**
- Deploy semua platform pada akhirnya; urutan utama Web → Backend → Desktop → Mobile.
- "Produksi" untuk Web/Backend = layanan hidup yang bisa diakses device apapun; untuk
  Desktop/Mobile = bisa diunduh dari portal `kopdig-software`.
- Runner berbayar (macOS/iOS) dilewati lebih dulu.
- Hosting: satu VPS + Docker Compose (mengikuti rekomendasi saya).
- Untuk sekarang **tidak ada automasi deploy**: CI otomatis, deploy di-trigger manual oleh PJ.
- Staging sementara boleh memakai mock; produksi tidak.
- Keputusan review: terima dua image per tag (staging/production), promosikan commit/tag; D-036 tetap backlog.
- Keputusan review: gunakan contract-shaped stub untuk staging, dengan owner/repo/version dan sinkronisasi D-030 sebagai prasyarat.
- Branch protection mengikuti `docs/04-team/branch-protection.md` apa adanya; implementasi resmi tetap menunggu koordinasi PJ.
- Smoke awal hanya public routes + redirect protected routes; perluas setelah akun uji dan auth contract siap.
- E2E tetap push-only, tanpa cross-repo PR dispatch.
- Production approval oleh PJ saja.
- Backend pada VPS yang sama; migrasi manual oleh PJ.
- Rancangan platform lain tetap disertakan.
- Tim dianggap siap memakai PR workflow.

**Panggilan saya (bukan kesepakatan pengguna)**
- GitHub Actions + GHCR + deploy SSH/Compose seperti yang sudah discaffold repo Web, tanpa
  vendor baru.
- Trivy tetap satu-satunya image scanner.
- Rilis versi memakai tag semver `v*` yang sudah dipakai `release.yml`.
- Playback desain ditulis di repo `.github` (repo organisasi) agar berlaku lintas repo.

## 7. Fase 1 — Web (disetujui untuk direncanakan)

### 7.1 Alur

```text
PR → development / staging / main
   ├── pr-title            (sudah ada)
   ├── pr-checks           (sudah ada: actionlint, gitleaks, bun audit)
   ├── unit / validate     (sudah ada, termasuk check:boot)
   └── check:routes        (sudah ada: standalone server tanpa Docker; cek public-route HTML dan
                            protected-route redirect; pelengkap check:boot, bukan browser console E2E)
                            Authenticated-route smoke butuh test account + auth contract (7.5)

merge ke staging
   └── workflow_dispatch: Deploy staging   (manual, PJ)
        ├── build image dari tag/commit itu, API_ORIGIN = origin staging
        ├── push GHCR tag <tag>-staging
        ├── SSH VPS: compose pull + up + healthcheck
        └── smoke terhadap URL staging

PJ menyatakan staging hijau
   └── workflow_dispatch: Deploy production (manual, PJ)
        ├── build image dari commit/tag yang SAMA, API_ORIGIN = origin produksi
        │    ← lihat 7.3: image-nya tidak identik; yang dipromosikan adalah commit/tag
        ├── push GHCR tag <tag>
        ├── environment: production (approval)
        ├── SSH VPS: compose pull + up + healthcheck
        └── smoke terhadap URL produksi

Rollback
   └── workflow_dispatch: Deploy production dengan input tag known-good sebelumnya
```

### 7.2 Branch protection (usulan, menunggu PJ)

Dokumen `docs/04-team/branch-protection.md` sudah menetapkan target yang lebih ketat dari usulan
awal saya. Supaya tidak ada dua sumber kebenaran, usulannya: **pakai dokumen itu**, lalu
lengkapi yang belum tertulis:

- Berlaku untuk `main`, `development`, dan `staging` (bukan hanya `main`/`staging`).
- Larang push langsung, wajib PR; force-push dan hapus branch dimatikan.
- `main`: 1 approval, dismiss stale approval, require Code Owners, enforce untuk administrator.
- Required checks dinamai persis seperti job yang sudah ada: `Conventional PR title`,
  `DevSecOps`, `Static Gates`, `Test and coverage`, `Build and runtime gates` — plus job smoke baru bila diadopsi.
- Squash merge; judul PR conventional commit (sudah ditegakkan `pr-title`).
- Siapa yang boleh merge, dan apakah `staging`/`development` juga wajib approval, perlu
  dikonfirmasi PJ karena dokumen itu meminta approval di ketiganya.

Keputusan review: dokumen itu dipakai apa adanya. Yang tersisa hanya konfirmasi PJ sebelum rule
diaktifkan, dan penetapan siapa boleh merge.

### 7.3 Batas jujur: satu image per backend

`assertOriginMatchesBuild` membuat origin dibakukan saat build, dan server menolak start bila
runtime memakai origin lain. Akibatnya image staging dan image produksi **tidak identik** walau
kode dan commit-nya sama — hanya `API_ORIGIN` yang berbeda.

Yang dipromosikan karena itu adalah **commit/tag**, bukan byte image. Konsekuensi jujurnya:
kode yang diuji sama, binary-nya tidak. Yang diuji di staging adalah build dari commit yang sama,
dengan satu variabel berbeda (`API_ORIGIN`) yang justru sering jadi sumber masalah kelas e-letter.
Selisih ini tidak dihilangkan di fase ini; yang dilakukan adalah mencatatnya sebagai risiko
terverifikasi dan menambahkan smoke test di staging supaya variabel itu ikut diuji.

Menghilangkan selisih sepenuhnya butuh origin yang bisa dikonfigurasi saat runtime, yaitu
perubahan arsitektur (D-036, pemilik: infra). Tidak dikerjakan di fase ini. Tradeoff-nya harus
dicatat jujur: begitu origin runtime-configurable, `/api/backend/:path*` tidak bisa lagi berupa
rewrite statis yang dibakukan saat build. Perlu lapisan proxy runtime — middleware/route handler
di Next, atau pemindahan proxy ke Caddy/Nginx per lingkungan. Hasilnya bukan "satu image untuk
semua origin", melainkan satu image dengan konfigurasi deployment yang menentukan origin.

Yang perlu diuji di staging adalah build dari commit yang sama dengan satu variabel berbeda
(`API_ORIGIN`) — variabel yang justru sering jadi sumber masalah kelas e-letter. Selisih ini
tidak dihilangkan di fase ini; yang dilakukan adalah mencatatnya sebagai risiko terverifikasi
dan menambahkan smoke test di staging supaya variabel itu ikut diuji.

### 7.4 Mock di staging

Image produksi menolak mock, dan MSW worker dibuang dari image. Keputusan review: **staging
memakai stub contract-shaped terpisah** sebagai `API_ORIGIN`; MSW browser tidak dinyalakan.
Stub harus punya owner/repo/versi dan sinkron dengan D-030 (satuan uang, error envelope), atau
smoke test hanya mengesahkan simulasi. Prasyarat tercatat di §10.

### 7.5 Smoke test artifact (penutup celah kelas kegagalan #1 dan #2)

Smoke pada PR punya biaya dan bentuk implementasi terbuka: build image kedua butuh waktu/cache;
server standalone bergaya `check:boot` lebih ringan dan tanpa Docker, tetapi bukan uji image Docker.
Pilih sesuai sasaran gate; jangan menggandakan boot check tanpa nilai tambahan.

**Pilihan fase 1**: bentuk `check:routes` sudah diimplementasikan di `kopdig-web` (`ci.yml:244-245`) —
`scripts/check-route-smoke.ts` memakai server standalone hasil `build:gate` (tanpa Docker,
tanpa browser), menambahkan job CI `Check standalone routes` setelah `check:boot`. Batasnya
sengaja tercatat: ia memeriksa status HTTP, content-type HTML, dan redirect, bukan console
error/page error yang hanya bisa diukur di browser (itu tetap tugas repo E2E).

Syarat minimum untuk smoke pasca-deploy, dijalankan terhadap hasil build nyata (bukan dev server):

- Test public route satu per satu; protected route `/dashboard` dan `/cashier` memerlukan
  session cookie. Tanpa test account, hanya bisa assert redirect ke `/login`, bukan page content.
- Nol unhandled `pageerror`; console error dicatat dan fail hanya untuk error yang belum
  dikategorikan/disetujui (Next/React bisa mengeluarkan error yang diharapkan di flow tertentu).
- `/api/health` mengembalikan `status: "ok"` sebagai container liveness saja; endpoint ini tidak
  membuktikan backend reachable.
- Jangan gate `/api/backend/*` dengan mock yang belum disepakati. Sebelum backend/mock staging
  siap, hasilnya tidak membuktikan kontrak runtime; setelah siap, assert status/shape response
  sesuai contract yang disepakati.
- Gagal dengan pesan yang menyebut route dan penyebab, bukan hanya exit code.

Ini pelengkap `check:boot` yang sudah ada, bukan penggantinya. E2E sekarang push-only di repo
terpisah, sehingga belum menjadi PR gate untuk Web. Menjadikannya PR gate perlu keputusan dan
mekanisme cross-repo tersendiri.

### 7.6 Mode aman menjelang presentasi

- Tag rilis dicatat sebagai "known good".
- Deploy hanya lewat workflow_dispatch dengan input tag eksplisit.
- Jendela bebas deploy dapat dinyatakan lewat konvensi commit/docs (mis. `chore(release): freeze`)
  — bukan aturan teknis yang sulit ditegakkan.
- Rollback = deploy ulang tag known-good sebelumnya, dan **harus pernah dicoba** sebelum
  presentasi. Syaratnya: image tag itu masih ada di VPS, dan Compose bisa diarahkan ulang ke tag
  tersebut. Script deploy saat ini memakai `docker image prune -f --filter "until=24h"` (`deploy.yml:137`),
  bukan `prune -f` tanpa batas; jangan sampai tag known-good ikut terhapus. Belum ada `docker-compose.yml`
  di repo; itu prasyarat rollback, bukan detail implementasi.

### 7.7 Artefak dan naming

- Image: `ghcr.io/<org>/kopdig-web:<tag>` dan `:<tag>-staging`.
- Karena `API_ORIGIN` dibakukan saat build, kedua image di-build terpisah pada saat deploy;
  yang dijamin sama adalah commit/tag sumber, bukan byte image.
- Laporan smoke dan artifact kegagalan CI di-upload dengan retensi (pola yang sudah dipakai
  repo E2E: upload hanya saat `failure()`).

### 7.8 Approval environment

`environment: production` dengan protection meminta approval dari PJ. Keputusan review: PJ adalah
satu-satunya approver; ia sekaligus pemicu dan pemberi izin. Ini mempercepat deploy manual, tetapi
tidak memberi penahan kedua.

### 7.9 Dokumentasi yang perlu diperbarui saat fase 1 dikerjakan

- `docs/04-team/deploy-guide.md` — dari SCAFFOLD menjadi prosedur nyata, termasuk rollback dan
  larangan prune image yang masih jadi jalan keluar darurat.
- `docs/04-team/branch-protection.md` — dilengkapi nama required check dan siapa yang boleh merge.
- `docs/05-decisions/open-decisions.md` — D-025 (hosting), D-036 (image per lingkungan),
  D-028 (contract API) diperbarui statusnya bila sudah tervalidasi.
- `CONTRIBUTING.md` / `docs/04-team/git-workflow.md` — aturan branch dan siapa yang men-trigger.

## 8. Fase 2+ — rancangan platform lain (belum disetujui, disertakan agar tidak hilang)

Urutan dan isi di bawah adalah rencana, bukan keputusan. Tiap fase butuh persetujuan terpisah.

### 8.1 Backend (kopdig-backend)

Belum ada workflow. Usulan minimum:

- CI pada PR: `bun run typecheck`, `bun test`, `bun run test:integration`, secret scan,
  dependency audit.
- Migrasi Drizzle diperlakukan sebagai gate: CI menjalankan migrasi pada database ephemeral
  (service container PostgreSQL) dan menolak PR yang tidak bisa migrate.
- Release image backend pada tag, push GHCR, Trivy.
- Deploy manual ke VPS yang sama dengan pola Web: compose pull + up + healthcheck.
- Expand-and-contract untuk migrasi: kolom/tabel baru dibuat dulu, aplikasi di-deploy, yang lama
  dibuang kemudian, supaya image lama tetap bisa jalan saat rollback.
- Karena e-letter rusak pada interaksi runtime antar-komponen: staging backend wajib memakai
  konfigurasi (rate limit, cache/state, env) yang sama dengan produksi, dan ada test yang
  benar-benar melewati jalur itu. Batas jujur: rate limiter backend sekarang `RateLimiterMemory`
  per-process; kalau produksi nanti berjalan lebih dari satu replica, "konfigurasi sama" tidak
  cukup lagi karena state tidak dibagi.

### 8.2 Desktop (kopdig-desktop)

- CI pada PR: `typecheck` (node + web), `lint`, `build`.
- Release pada tag: installer multi-OS (Windows, Linux); packaging tool belum dipilih/terpasang.
  `electron-builder` hanya salah satu opsi, bukan dependency repository saat ini. Signing certificate,
  SmartScreen/Gatekeeper warnings, dan pengelolaan secret perlu keputusan; macOS/iOS dilewati
  sampai runner berbayar tersedia.
- Artifact masuk GitHub Releases; portal `kopdig-software` menampilkan daftar unduhan.
- Smoke test memakai suite Desktop yang sudah ada di repo E2E (mode dev dan packaged).

### 8.3 Mobile (kopdig-mobile)

- CI pada PR: `flutter analyze` + `flutter test`.
- Release pada tag: APK/AAB (Android) sebagai internal distribution lewat portal; store
  submission belum masuk fase ini.
- Menutup `mobile-check` yang sekarang hanya typecheck di repo E2E.

### 8.4 E2E (kopdig-e2e-testing)

- Pertahankan graceful degrade pada `auth.setup.ts` (skip saat kredensial/base URL kosong) supaya
  clone baru tetap bisa jalan; jangan memperluas skip ke suite lain.
- Catat bahwa E2E berjalan pada push ke branch (bukan PR); menambahkannya ke PR adalah keputusan
  biaya waktu yang perlu dibahas, bukan asumsi.
- Setelah staging Web ada: jalankan suite Web Chromium terhadap URL staging sebagai gate pasca-deploy.
- Lengkapi selektor `LoginPage` yang masih `TODO` dan tambah skenario auth/transaction/admin CRUD
  sesuai ketersediaan contract.
- Mobile tetap skip sampai aplikasi Flutter punya alur yang bisa diuji.

### 8.5 Device Hub (kopdig-software)

- Blocker hygiene: repo belum punya `git remote origin`, dan ada WIP belum di-commit. Ini harus dibereskan sebelum CI/release dari repo ini bisa berarti.
- CI pada PR: `typecheck`, `build`.
- Deploy portal statis ke VPS yang sama (Caddy/Nginx) saat rilis.
- Portal membaca daftar artifact rilis; belum ada keputusan apakah cukup GitHub Releases atau
  perlu feed khusus.

### 8.6 Level organisasi (opsional, setelah Web+Backend jalan)

- Reusable workflow / composite action bersama untuk langkah yang berulang (setup Bun, cache,
  secret scan, smoke test) supaya pipeline antar repo konsisten.
- Satu tempat melihat status semua repo (GitHub Projects atau status badge).
- Catatan: jangan dibuat sebelum ada minimal dua repo dengan pipeline yang sudah jalan, agar
  abstraksinya berbentuk dari kebutuhan nyata.

## 9. Yang dibiarkan kepada pelaksana

- Isi file workflow yang tepat (nama job, pin SHA action, timeout, permission, concurrency).
- Bentuk script smoke test dan cara menjalankan server hasil build di CI.
- Penamaan tag image dan retensi artifact.
- Urutan langkah dan cara memperbarui dokumen tanpa membuat PR besar yang sulit direview.

## 10. Keputusan review (11 Nov 2026) + prasyarat eksekusi

Keputusan berikut sudah dipilih pada review; eksekusi fase 1 tidak boleh dimulai sebelum
prasyarat teknis/organisasinya terpenuhi.

1. **Image per lingkungan (D-036)**: terima dua image per tag. Staging dan produksi dibuild
   terpisah saat deploy dari commit/tag yang sama; yang dipromosikan adalah commit/tag. D-036
   tetap dicatat sebagai backlog arsitektur, tidak dikerjakan di fase ini.
2. **Mock staging (D-028/D-030)**: pakai contract-shaped stub sebagai `API_ORIGIN` image staging.
   Prasyarat: stub punya owner, repo/versi, dan pemeliharaan contract (satuan uang, error
   envelope) sebelum smoke test Web dijalankan terhadapnya.
3. **Branch protection**: pakai `docs/04-team/branch-protection.md` apa adanya — 1 approval,
   Code Owners, dismiss stale approval, enforce untuk administrator, pada `main`, `development`,
   `staging`; required checks `Conventional PR title`, `DevSecOps`, `Static Gates`, `Test and coverage`, `Build and runtime gates` (+ job smoke
   bila diadopsi). Prasyarat: konfirmasi PJ sebelum rule diaktifkan, dan keputusan siapa yang
   boleh merge.
4. **Smoke auth**: fase 1 cukup assert public route + redirect ke `/login`. Untuk mencakup halaman
   terproteksi dibutuhkan akun uji dan contract cookie/`/auth/me` (D-028).
5. **E2E**: tetap push-only. Tidak ada cross-repo PR dispatch di fase ini.
6. **Approval produksi**: PJ satu-satunya approver pada `environment: production`.
7. **Deploy backend**: VPS yang sama dengan Web, migrasi manual oleh PJ. Prasyarat: prosedur
   migrasi manual terdokumentasi dan expand-and-contract ditegakkan agar rollback aman.

**Prasyarat lintas fase (belum terpenuhi)**

8. **VPS dan secret deploy** (D-025): `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_PORT`,
   environment `production`, dan `vars.API_ORIGIN` belum ada. `docker-compose.yml` juga belum
   ada di repo — itu prasyarat rollback, bukan detail implementasi.
9. **Smoke pada PR**: *sudah terpenuhi* — `check:routes` (`ci.yml:244-245`) memakai standalone
   server tanpa Docker sebagai pelengkap `check:boot`, bukan build image kedua. Batas kemampuan
   tercatat di §7.5.
10. **`kopdig-software` readiness**: repo belum punya `git remote origin`; ada WIP belum di-commit
    (modified dan untracked, per cek `git status` 30 Nov 2026). `dist/` dan `node_modules/` tidak ter-commit
    (sudah di `.gitignore`; *koreksi: sebelumnya tertulis ter-commit*). Branch naming berbeda dari Web (`main ← development ← feature/*`
    vs `feat/{epic}-{ac-id}-{initials}`). Bereskan sebelum fase 8.5.
