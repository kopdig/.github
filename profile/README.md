# KOPDIG

> Sistem manajemen koperasi siswa digital untuk web, desktop, dan mobile. Ketiganya berbagi backend API dan database PostgreSQL; backend menjadi source of truth untuk data dan business rule.

<!-- kopdig-autosync:badges:start -->

[![Web](https://img.shields.io/badge/Web-Next.js%2016-000?logo=next.js)](https://github.com/kopdig/kopdig-web)
[![Desktop](https://img.shields.io/badge/Desktop%20POS-Electron%2044-47848F?logo=electron)](https://github.com/kopdig/kopdig-desktop)
[![Mobile](https://img.shields.io/badge/Mobile-Flutter-02569B?logo=flutter)](https://github.com/kopdig/kopdig-mobile)
[![Backend](https://img.shields.io/badge/Backend-ElysiaJS%20%2B%20Bun-fff?logo=bun)](https://github.com/kopdig/kopdig-backend)
[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)
<!-- kopdig-autosync:badges:end -->

<!-- kopdig-autosync:snapshot:start -->

### Snapshot repo (auto)

Diperbarui otomatis setiap Senin 07.00 UTC oleh `sync-profile-readme.yml`. Sumber angka dan versi adalah checkout repo pada workflow; narasi di bawah tetap dipelihara manual.

| Repo    | HEAD terbaru         | Stack / cakupan                                       | Pipeline                                        |
| ------- | -------------------- | ----------------------------------------------------- | ----------------------------------------------- |
| Web     | `fe79473` 2026-11-30 | Next 16.4.6 · React 19.3.1 · Bun 1.4.4 · Node 26.13.1 | ci.yml aktif; deploy.yml nonaktif (`if: false`) |
| Desktop | `67d1e21` 2026-11-22 | Electron 44.5.1 · React 19.3.0 · Vite 7               | Belum ada pipeline rilis yang disetujui         |
| Mobile  | `06266b5` 2026-11-12 | Flutter · Dart 3.11.5                                 | Belum ada pipeline rilis yang disetujui         |
| Backend | `37f6c96` 2026-11-07 | Elysia 1.4.30 · Bun                                   | Belum ada pipeline rilis yang disetujui         |
| E2E     | `b8c827b` 2026-11-26 | web 16 · desktop 11 · mobile 5 · api 1                | e2e.yml nonaktif (disabled_manually)            |

<!-- kopdig-autosync:snapshot:end -->

## Ringkasan Platform

<!-- kopdig-autosync:platform:start -->

| Platform    | Framework / Stack                                 | Bahasa     | Status                                                                                                     | Fitur utama                                                                                                             | Repository                                                         |
| ----------- | ------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Web         | Next.js 16 App Router + React 19 + Tailwind CSS 4 | TypeScript | Dashboard, auth, dan public page tersedia; data live belum terhubung                                       | Dashboard eksekutif berlabel `Data contoh`; landing, auth shell, halaman publik. Prototipe `/cashier` sudah dihapus.    | [kopdig-web](https://github.com/kopdig/kopdig-web)                 |
| Desktop POS | Electron 44 + React 19 + Vite 7                   | TypeScript | Alur lokal tersedia: login, shift, kasir, pembayaran, scanner; API layer masih kosong                      | Target offline-first dengan SQLite lokal, barcode, receipt printer; integrasi backend menunggu contract                 | [kopdig-desktop](https://github.com/kopdig/kopdig-desktop)         |
| Mobile      | Flutter + Dart 3.11                               | Dart       | Layer-first: BLoC, service, screen auth/OTP/POS; scope monitoring PRD belum divalidasi                     | Splash, login, OTP, POS; target portable stock dan report monitoring                                                    | [kopdig-mobile](https://github.com/kopdig/kopdig-mobile)           |
| Backend     | ElysiaJS + Bun + PostgreSQL + Drizzle ORM         | TypeScript | API dan database schema tersedia; integration/deployment detail tetap ikuti contract dan keputusan terbaru | Auth, catalog, stock, shift, transaction, offline sync, cashbook, reports, export, audit, notification                  | [kopdig-backend](https://github.com/kopdig/kopdig-backend)         |
| E2E         | Playwright + Bun                                  | TypeScript | Suite Web, Desktop, Flutter-web, dan health API aktif                                                      | 16 kasus Web (Chromium/Firefox/WebKit + mobile viewport), 11 Desktop, 5 Mobile-web, 1 API health; native Flutter opt-in | [kopdig-e2e-testing](https://github.com/kopdig/kopdig-e2e-testing) |
| Device Hub  | Vite 8 + React 19 + TypeScript                    | TypeScript | Companion portal; remote belum ada; WIP belum di-commit                                                    | Single entry point ke KOPDIG client dan backend health check                                                            | [kopdig-software](https://github.com/kopdig/kopdig-software)       |

<!-- kopdig-autosync:platform:end -->

## Tentang KOPDIG

KOPDIG (Koperasi Digital) mendukung operasional koperasi siswa: sales, inventory, cash, dan reporting. Produk ditujukan untuk internal user. Tidak ada student account atau self-checkout; pembelian biasa tidak menyimpan nama, NIK, atau NIS siswa.

### Core Deliverable

- Shared backend dan PostgreSQL menjadi data source untuk Web, Desktop, dan Mobile.
- Role pada backend saat ini: `superadmin`, `admin`, dan `petugas`. Role matrix final untuk Web mengikuti keputusan PRD dan backend contract.
- Desktop POS menangani transaction, tunai/QRIS, shift, scanner, printer, dan operasi offline-first.
- Backend mencatat transaction, stock change, cash movement, dan audit; menyediakan reports, export, serta offline sync untuk client.
- Web berfokus pada Dashboard Admin, bukan operasi POS offline atau perangkat kasir.
- Web memakai accent color emerald `#059669`; detail design token lihat `DESIGN.md` pada repository Web.

### MVP Boundaries

| Termasuk menurut PRD terbaru                                                         | Tidak termasuk / bukan MVP commitment                                      |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Offline-first Desktop POS, transaksi tunai/QRIS, open/close shift dan reconciliation | Student account dan self-checkout                                          |
| Master produk, pricing, stock, stock movement, void/return mengikuti approval flow   | Direct integration ke school accounting system                             |
| Digital Cash Book, append-only audit, financial dan stock reports                    | Simpan-pinjam koperasi, marketplace, pembelian mandiri                     |
| Web Dashboard Admin: sales/stock summary, catalog/stock movement, basic reports      | Detailed visual analytics dan low-stock notification sebagai Must Have     |
| Export `.xlsx`/`.csv`, consignment, expiry alert berstatus Should Have               | Cicilan seragam belum diputuskan; jangan anggap feature aktif/termasuk MVP |

PRD terbaru diterima 22 Oktober 2026. [DOCX sumber](https://github.com/kopdig/kopdig-web/blob/main/docs/01-prd/prd-aplikasi-koperasi-siswa.docx) menjadi bukti requirement jika berbeda dari [transcription](https://github.com/kopdig/kopdig-web/blob/main/docs/01-prd/prd-aplikasi-koperasi-siswa.md) atau [summary](https://github.com/kopdig/kopdig-web/blob/main/docs/01-prd/prd-aplikasi-koperasi-siswa-summary.md). Pembagian implementation per platform ada di [Feature Catalog](https://github.com/kopdig/kopdig-web/blob/main/docs/01-prd/feature-catalog.md) dan [Web Scope](https://github.com/kopdig/kopdig-web/blob/main/docs/01-prd/web-scope.md).

## Backend

Backend ElysiaJS + Bun memakai PostgreSQL native melalui Drizzle ORM dan `postgres.js`; Supabase bukan active database backend. Backend menyediakan business logic, auth, role authorization, transaction, shared data integrity, audit, dan API untuk client. Hosting/deployment harus diverifikasi melalui keputusan terbaru; rancangan hosting dalam PRD tidak membuktikan service sudah aktif.

### Modules

| Modul           | Fungsi                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `auth`          | Username/password login, access JWT, refresh-token rotation, logout, login protection, dan password reset dengan superadmin approval + OTP |
| `users`         | Account CRUD, role `superadmin`/`admin`/`petugas`, activation dan deactivation                                                             |
| `devices`       | Registry, activation/deactivation POS device, dan last-seen tracking                                                                       |
| `catalog`       | Category, consignor, product, barcode, price history, archive/restore                                                                      |
| `inventory`     | Stock receipt, batch/expiry, FEFO consumption, stock opname, adjustment, dan stock movement                                                |
| `shifts`        | Open/close shift, expected/counted cash, variance, admin verification, dan shift report                                                    |
| `sales`         | Transaction, server-generated receipt number, tunai/QRIS, discount, change, dan idempotency                                                |
| `sync`          | Catalog sync dan batch replay untuk offline transaction                                                                                    |
| `returns`       | Void/return request dan approval flow; stock restore dan refund entry                                                                      |
| `cashbook`      | Cash book, running balance, expense, adjustment, dan summary                                                                               |
| `consignment`   | Consignment payable, payout, dan consignment stock return                                                                                  |
| `reports`       | Dashboard, sales, stock, consignment, audit report, dan CSV/XLSX export                                                                    |
| `settings`      | Store name, receipt footer, dan consignment margin bounds                                                                                  |
| `notifications` | Low-stock/expiry notification dan per-user read state                                                                                      |
| `realtime`      | SSE event stream berbasis PostgreSQL `LISTEN/NOTIFY`                                                                                       |
| `audit`         | Append-only audit viewer; readable oleh authorized role, tidak client-writable                                                             |
| `payments`      | QRIS reconciliation webhook dengan HMAC verification dan event idempotency                                                                 |

### Database Schema

Tabel utama PostgreSQL (Drizzle migration di `drizzle/`):

```text
users, refresh_tokens, password_reset_requests, devices
categories, consignors, products, product_price_history
stock_receipts, stock_receipt_items, stock_batches, stock_movements
stock_opnames, stock_opname_items, shifts, transactions, transaction_items
transaction_item_batches, void_returns, cash_ledger, consignment_payouts
notifications, notification_reads, audit_logs, settings, document_sequences
qris_webhook_events
```

### Product Columns

| Field                      | Database type           | Meaning                                                                                   |
| -------------------------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| `id`                       | UUID                    | Primary key                                                                               |
| `sku`                      | `varchar(60)`           | Product code                                                                              |
| `barcode`                  | `varchar(80)` nullable  | Barcode; uniqueness mengikuti database constraint                                         |
| `name`                     | `varchar(160)`          | Product name                                                                              |
| `category_id`              | UUID nullable           | Category                                                                                  |
| `cost_price`, `sell_price` | INTEGER                 | Price disimpan sebagai integer minor units (internal rupiah/cents), bukan `NUMERIC(14,2)` |
| `stock_qty`, `min_stock`   | INTEGER                 | Stock quantity dan minimum threshold                                                      |
| `track_expiry`             | BOOLEAN                 | Apakah product batch melacak expiry                                                       |
| `is_consignment`           | BOOLEAN                 | Flag barang titipan                                                                       |
| `consignor_id`             | UUID nullable           | Related consignor                                                                         |
| `margin_percent`           | `numeric(5,2)` nullable | Consignment margin; bounds dikonfigurasi lewat settings                                   |
| `is_archived`              | BOOLEAN                 | Product archived flag                                                                     |

Expiry dan batch stock quantity disimpan pada `stock_batches`, bukan kolom `expiry_date` dan `stock` di produk. Periksa migration terkini sebelum mengandalkan schema detail.

### Security

- Password disimpan sebagai Argon2id hash; access token JWT dan refresh token berotasi (SHA-256 hash saat disimpan).
- Authorization ditegakkan backend per route/operation memakai current role; menyembunyikan UI control bukan security boundary.
- Tidak memakai Supabase RLS. Database access dikelola server backend melalui PostgreSQL connection.
- Audit, stock movement, cash book, dan transaction row dirancang append-only/immutable pada application flow; audit tidak dapat ditulis langsung oleh user.
- Login/reset dilindungi lockout dan rate limiting; password reset butuh superadmin approval.
- QRIS webhook memverifikasi HMAC-SHA256 dan event idempotency.
- Backend menyediakan optional PostgreSQL backup (`pg_dump`) dengan retention dan guarded `pg_restore` CLI.

### Development Credentials

Tidak ada daftar username/password bersama untuk deployment. Local seed memakai `SEED_SUPERADMIN_USERNAME` dan `SEED_SUPERADMIN_PASSWORD` dari `.env`; kelola local credential sendiri dan jangan publikasikan production credential.

## Web

Web memakai Next.js 16 App Router sebagai Dashboard Admin. Route yang tersedia: landing, splash, dashboard eksekutif, auth/public page, dan `/api/health`. Prototipe kasir lama sudah dihapus. Web bukan POS dan bukan authoritative data store; data live, sesi BFF, role, dan permission integration masih terbuka (D-028).

### Features

- Emerald `#059669` design system, reusable UI component, serta fondasi loading/empty/error state.
- Dashboard v1: statistik penjualan/stok dan sales trend berlabel `Data contoh`; belum ada catalog, stock list/movement, atau report screen.
- Fixture tidak boleh disajikan sebagai KPI, angka nyata, atau business rule.
- Auth UI (login, register, forgot/reset password, OTP, forbidden) tersedia; integrasi session/BFF dan permission belum final.
- Centralized API client; jangan membuat ad-hoc endpoint atau payload sebelum contract disepakati. MSW bootstrap tersedia tetapi belum punya handler/data mock.
- Multi-stage Docker tersedia; `API_ORIGIN` dibakukan saat build dan divalidasi saat start. Deploy workflow sengaja dinonaktifkan sampai D-025 selesai.

### Tech Stack

<!-- kopdig-autosync:webStack:start -->

| Komponen               | Teknologi                                                               |
| ---------------------- | ----------------------------------------------------------------------- |
| Framework              | Next.js 16 App Router (`standalone`)                                    |
| Runtime                | React 19 + TypeScript strict                                            |
| Styling                | Tailwind CSS 4                                                          |
| Client state           | Zustand 5 (tanpa cart POS di repo ini)                                  |
| Server state           | TanStack React Query 5                                                  |
| Validation             | Zod 4 di Web application boundary                                       |
| Animation/notification | Framer Motion 14, Sonner 2                                              |
| Build                  | Bun 1.4.4+; Node.js 26.13.1+; image runtime Node 26.13.1                |
| Test                   | Vitest 5, Testing Library, MSW, happy-dom                               |
| Quality                | Oxlint 1, ESLint 10, Biome 2, Prettier 3, Knip 6, Husky 9 + lint-staged |
| Container              | Docker multi-stage; deploy workflow masih menunggu decision             |

<!-- kopdig-autosync:webStack:end -->

### Local Run

```bash
cd kopdig-web
bun install
bun run dev
# → http://localhost:3000
```

### Quality gate

```bash
bun run validate   # typecheck + lint + format + docs + knip + coverage + build + size + boot checks
bun run audit:fast # oxlint + typecheck
```

## Desktop

Electron 44, React 19, TypeScript, Vite 7 (via `electron-vite`), dan Tailwind CSS 4 menjadi fondasi Desktop POS. Renderer sudah memuat alur login, open shift, kasir, pembayaran tunai/QRIS, dan modal scanner barcode secara lokal. Layer API service (`src/renderer/src/services/`) masih kosong dan belum ada IPC channel terdaftar. PRD menetapkan Desktop sebagai owner offline-first POS; jangan menyamakan fondasi yang ada dengan production-ready POS.

### Process Architecture

```text
Electron Main Process (src/main/)
        ↓
Preload / IPC Bridge (src/preload/)   ← contextBridge, satu-satunya Node/Electron surface
        ↓
React Renderer (src/renderer/)        ← UI; tidak akses DB atau privileged API langsung
        ↓
API Service Layer (src/renderer/src/services/)  ← boundary reserved, belum diimplementasi
        ↓
Backend API (ElysiaJS)
        ↓
PostgreSQL (shared data); local/offline SQLite adalah POS requirement yang masih dibangun
```

### Security Settings

- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`
- Renderer tidak mengakses database atau Node/Electron privileged API secara langsung.
- Belum ada registered IPC channel; tambahkan hanya bila desktop-native capability memang membutuhkannya.

### Tech Stack

<!-- kopdig-autosync:desktopStack:start -->

| Komponen        | Teknologi                                             |
| --------------- | ----------------------------------------------------- |
| Shell           | Electron 44                                           |
| Frontend        | React 19 + TypeScript 5.9                             |
| Build           | `electron-vite` 5 + Vite 7                            |
| Styling         | Tailwind CSS 4                                        |
| Package manager | Bun (satu-satunya package manager yang didukung repo) |

<!-- kopdig-autosync:desktopStack:end -->

### Local Run

```bash
cd kopdig-desktop
bun install
bun run dev   # Electron + Vite dev server
```

## Mobile

Repository memakai Flutter dengan layout layer-first (`lib/bloc`, `lib/configs`, `lib/cores`, `lib/presentations`, `lib/utilities`). Layar yang ada: splash, login, forgot password, OTP, dan POS. Jangan menganggap aplikasi sudah memiliki production business flow. PRD scope untuk Mobile adalah portable stock dan report monitoring.

### Tech Stack

<!-- kopdig-autosync:mobileStack:start -->

| Komponen  | Teknologi                                           |
| --------- | --------------------------------------------------- |
| Framework | Flutter                                             |
| SDK       | Dart 3.11.5                                         |
| State     | flutter_bloc 9.1.1, equatable 3.0.0                 |
| HTTP      | dio 5.11.1                                          |
| Utilities | intl 0.20.3, get_it 9.3.0, shared_preferences 2.5.6 |
| Target    | Android + iOS (repository target)                   |

<!-- kopdig-autosync:mobileStack:end -->

### Next Steps

1. Validasi stock/report monitoring scope pada Mobile repository; layar POS saat ini belum tentu sesuai PRD.
2. Sepakati API dan role contract sebelum data integration.
3. Lengkapi authentication flow, loading/error state, serta device testing sesuai prioritas Mobile team.

## E2E Testing

Repository terpisah berisi cross-platform Playwright suite. Web, Desktop, Mobile (Flutter-web canvas smoke), dan API health memiliki suite; native Flutter `integration_test` masih opt-in.

<!-- kopdig-autosync:e2e:start -->

| Service | Browser / Engine            | Coverage                                                     |
| ------- | --------------------------- | ------------------------------------------------------------ |
| Web     | Chromium / Firefox / WebKit | 16 kasus; mobile viewport; dev/staging smoke Chromium        |
| Desktop | Chromium bawaan Electron    | 11 kasus; mode dev dan packaged                              |
| Mobile  | Pixel 7 (Flutter-web)       | 5 `test(` di `src/tests/mobile`; native runner opt-in        |
| Backend | HTTP                        | 1 `/health` smoke opt-in; full API suite ada di repo backend |

<!-- kopdig-autosync:e2e:end -->

### Local Run

```bash
cd kopdig-e2e-testing
bun run setup          # install + playwright install --with-deps
cp .env.example .env
bun run doctor         # cek env/config
bun run test:smoke     # smoke Web + Desktop
bun run test:mobile    # build Flutter web dari ../kopdig-mobile lalu smoke
```

### User Flows

Flow berikut menggambarkan product responsibility split menurut PRD; bukan klaim bahwa semua screen atau integration sudah selesai.

### Kasir (Desktop POS)

```text
Login petugas
     ↓
Open shift dan catat opening cash
     ↓
Cari/scan produk dan tambahkan item ke transaction
     ↓
Pilih payment method tunai atau QRIS
     ↓
Konfirmasi transaction dan cetak receipt
     ↓
Operasi offline → sync transaction ke backend
     ↓
Close shift; catat counted cash dan variance
```

### Stock Manager

```text
Admin kelola catalog dan pricing melalui authorized client
     ↓
Catat stock receipt, batch, atau stock opname
     ↓
Backend catat stock movement dan audit entry
     ↓
Dashboard tampilkan summary/movement; actual correction tunduk pada role dan API
```

### Cash / Report Manager

```text
Authorized user buka report dan Digital Cash Book sesuai backend permission
     ↓
Pantau balance, expense, shift, dan available cash variance
     ↓
Admin review/approve process yang butuh approval
     ↓
Export CSV/XLSX bila endpoint, dataset, dan access right sudah tersedia
```

### Principal

PRD terbaru yang dirujuk repository Web mencantumkan `superadmin`, `admin`, dan `petugas`, bukan terpisah `kepala sekolah` role. Read-only access untuk kepala sekolah tidak boleh diasumsikan aktif sebelum ada role dan permission decision.

## Security and Authentication

### Role Matrix

Backend kini mendefinisikan tiga role. Hak akses bergantung pada route dan backend check; tabel ini high-level summary, bukan full permission specification.

| Peran        | Kasir/POS                                                 | Produk & stock           | Cash/Reports                                             | User management                   |
| ------------ | --------------------------------------------------------- | ------------------------ | -------------------------------------------------------- | --------------------------------- |
| `superadmin` | Backend operation sesuai permission                       | Admin                    | Admin                                                    | Kelola account dan reset approval |
| `admin`      | Access sesuai route                                       | Kelola data sesuai route | Report, verification, dan cash sesuai route              | Bukan superadmin                  |
| `petugas`    | Cashier/shift operation sesuai route; data shift dibatasi | Read sesuai permission   | Data/report yang diizinkan, termasuk scope shift sendiri | Tidak                             |

Web menunggu role mapping dan final API contract; jangan menyimpulkan UI matrix dari nama role saja.

### Auth Model

- Login memakai username/password; backend tidak butuh student account atau student email.
- Access token JWT dan refresh token berotasi; backend mengaudit sensitive auth event.
- Password reset dimulai sebagai request dan butuh superadmin verification/approval; tidak ada self-registration menurut backend.
- Web cookie/session handling dan bearer token untuk client lain harus mengikuti actual client-backend contract; jangan anggap Supabase configuration lama masih berlaku.

### Database/API Access Policy

| Area              | Current enforcement                                      | Catatan                                                                   |
| ----------------- | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| Auth dan account  | Backend Elysia + role `superadmin`/`admin`/`petugas`     | Tidak memakai Supabase Auth/RLS                                           |
| Product/category  | Backend route dan role guard                             | Web tampilkan control sesuai contract, tetapi backend tetap authoritative |
| Shift/transaction | Backend route, user/device scope, dan client idempotency | Open/close/view shift mengikuti route rule; bukan RLS policy              |
| Cash book/ledger  | Backend kelola entry dan balance                         | Bukan tabel `ledger_entries` lama; actual table bernama `cash_ledger`     |
| Audit             | Append-only log dibaca authorized role                   | Client tidak mengubah/menghapus audit                                     |

## Feature Comparison per Platform

| Fitur                         | Web Dashboard                                              | Desktop POS                                     | Mobile                                       |
| ----------------------------- | ---------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------- |
| Sales/stock summary dashboard | Baseline UI berlabel `Data contoh`; data live menunggu API | Bukan primary focus                             | Portable monitoring sesuai scope             |
| Cashier/transaction input     | Prototipe lama sudah dihapus; bukan scope Web              | UI kasir lokal; POS owner, target offline-first | Screen POS ada, scope PRD belum diverifikasi |
| Scanner/printer/receipt       | Tidak                                                      | Scanner UI ada; printer/sync belum terhubung    | Tidak                                        |
| Master product                | Belum ada screen; menunggu contract                        | Konsumsi POS catalog; API layer masih kosong    | Lihat bila scope/API disetujui               |
| Stock movement dan monitoring | Belum ada screen dedicated                                 | POS dan stock operation sesuai implementation   | Portable monitoring                          |
| Shift dan reconciliation      | Belum ada; menunggu endpoint/permission                    | Open shift lokal; close/reconcile menyusul      | Belum ditetapkan                             |
| Report                        | Dashboard eksekutif saja                                   | POS operational flow                            | Portable monitoring                          |
| Offline-first                 | Tidak                                                      | Primary Desktop scope + Backend sync            | Belum ditetapkan                             |
| E2E test                      | Ya                                                         | Ya                                              | Flutter-web smoke; native opt-in             |

## Development Setup

### Prerequisites

- Bun 1.4.4+ dan Node.js 26.13.1+ untuk Web; E2E memakai versi yang sama.
- Local/reachable PostgreSQL untuk menjalankan Backend; Supabase project bukan active backend prerequisite.
- Docker opsional untuk build Web image.
- Flutter SDK opsional untuk develop Mobile.
- Playwright browser/dependency untuk E2E, disiapkan lewat E2E setup command.

### Environment Variables

Nama backend env mengikuti `.env.example` pada Backend repository; jangan commit secret ke profile document atau repository.

**Backend** (`.env`, ringkas):

```env
PORT=3000
DATABASE_URL=postgres://postgres@127.0.0.1:5432/kopdig
JWT_SECRET=replace-with-a-long-random-secret
SEED_SUPERADMIN_USERNAME=superadmin
SEED_SUPERADMIN_PASSWORD=replace-for-local-development
```

Backend juga memiliki env untuk CORS, rate limiting, QRIS webhook, background job, notification, dan optional backup. Pakai `.env.example` sebagai full list dan jangan memakai sample value di luar local.

**Web** (`.env.local`, ringkas):

```env
API_ORIGIN=http://localhost:8080
NEXT_PUBLIC_ENABLE_MOCKS=true
AUTH_GUARD=off
```

Web dev dapat berjalan tanpa backend, tetapi handler MSW belum ada. Production memerlukan konfigurasi `API_ORIGIN` yang konsisten saat build/start; lihat Web README untuk full rule.

## CI/CD Status

<!-- kopdig-autosync:ci:start -->

Rancangan organisasi ada di [CI/CD design](https://github.com/kopdig/.github/blob/main/docs/superpowers/specs/2026-11-11-org-cicd-design.md), status **draft**: keputusan review sudah dicatat, tapi sebagian besar prasyarat belum terpenuhi. Workflow sync profil (`sync-profile-readme.yml`) sudah aktif; pipeline rilis organisasi belum disetujui.

- Web: `ci.yml` aktif pada push/PR ke `main` dan `development`; `release.yml` aktif untuk tag `v*` dengan `RELEASE_ENABLED=true`; `deploy.yml` nonaktif (`if: false`) sampai D-025. Branch `staging` bukan pemicu CI saat ini.
- E2E: `e2e.yml` nonaktif (disabled_manually). Saat aktif: push ke `development`/`staging`/`main`, jadwal nightly ke staging, dan `workflow_dispatch`. Saat ini tidak berjalan di GitHub (disabled manual); tidak ada dispatch lintas-repo pada PR.
- Backend, Desktop, Mobile, Device Hub: belum ada pipeline rilis yang disetujui di rancangan ini.
- Prasyarat fase 1: VPS + secret deploy, stub `API_ORIGIN` untuk staging, branch protection, dan prosedur migrasi manual backend. Jangan anggap staging/produksi sudah aktif.

<!-- kopdig-autosync:ci:end -->

## Repository Structure

<!-- kopdig-autosync:tree:start -->

```text
kopdig/
├── .github/                 ← org profile
├── kopdig-backend/          ← ElysiaJS + PostgreSQL + Drizzle
│   ├── src/modules/         ← audit, auth, cashbook, catalog, consignment, devices, inventory, notifications, payments, realtime, reports, returns, sales, settings, shifts, sync, users
│   └── drizzle/             ← PostgreSQL migration
├── kopdig-web/              ← Next.js 16 + React 19 Dashboard Admin
│   ├── src/app/             ← (auth), (dashboard), (public), api, splash
│   ├── src/components/      ← layout, provider, UI component
│   └── src/features/        ← auth, dashboard, landing
├── kopdig-desktop/          ← Electron POS (login, shift, kasir, pembayaran lokal)
│   └── src/                 ← main, preload/contextBridge, renderer
├── kopdig-mobile/           ← Flutter; lib/bloc, cores, presentations
├── kopdig-e2e-testing/      ← Playwright Web, Desktop, Mobile-web, API health
└── kopdig-software/         ← Device Hub portal terpisah
```

<!-- kopdig-autosync:tree:end -->

## Roadmap

Rencana ini mengikuti platform split dan terkini PRD blocker; actual status ada di tracker masing-masing repository.

- [ ] Desktop: kembangkan offline-first POS, SQLite/sync, transaction flow, shift, scanner, printer sesuai tim priority.
- [ ] Mobile: validasi dan bangun portable stock/report monitoring; integration menunggu API contract.
- [ ] Web: bangun catalog, stock movement, dan report screen; ganti fixture dashboard dengan data live setelah endpoint/schema/role disepakati.
- [ ] Web: reconciliation monitoring, Cash Book, audit, dan export hanya sesuai task/AC dan contract yang sudah disetujui.
- [ ] E2E: perluas auth, transaction, admin CRUD, dan Mobile scenario ketika aplikasi siap diuji.
- [ ] Tutup TBD: role mapping, cicilan/PII privacy, consignment formula, expiry alert, real-time definition, offline sync, backup/export, deployment.

## Tech Stack Summary

<!-- kopdig-autosync:techSummary:start -->

| Layer       | Technology                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------- |
| Backend     | ElysiaJS 1 + Bun + PostgreSQL + Drizzle ORM; JWT, TypeBox, `postgres.js`                    |
| Web         | Next.js 16 + React 19 + TypeScript + Tailwind 4 + Zustand 5 + TanStack Query 5              |
| Desktop     | Electron 44 + React 19 + TypeScript 5.9 + `electron-vite` 5 + Vite 7                        |
| Mobile      | Flutter + Dart 3.11.5; BLoC, Dio, GetIt                                                     |
| Testing     | Vitest 5 + Testing Library (Web), Playwright 1 (E2E), Bun test (Backend)                    |
| DevOps      | Docker multi-stage (Web), GitHub Actions/CI per repository; deployment per terkini decision |
| Lint/format | Oxlint, ESLint, Biome, Prettier, Knip (mainly Web); per-repo tooling berbeda                |
| Device Hub  | Vite 8 + React 19 + TypeScript + Tailwind CSS 4                                             |

<!-- kopdig-autosync:techSummary:end -->
