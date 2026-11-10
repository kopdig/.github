# KOPDIG

> Sistem manajemen koperasi siswa digital untuk web, desktop, dan mobile. Ketiganya berbagi backend API dan database PostgreSQL; backend menjadi source of truth untuk data dan business rule.

[![Web](https://img.shields.io/badge/Web-Next.js%2016-000?logo=next.js)](https://github.com/kopdig/kopdig-web)
[![Desktop](https://img.shields.io/badge/Desktop%20POS-Electron%2044-47848F?logo=electron)](https://github.com/kopdig/kopdig-desktop)
[![Mobile](https://img.shields.io/badge/Mobile-Flutter-02569B?logo=flutter)](https://github.com/kopdig/kopdig-mobile)
[![Backend](https://img.shields.io/badge/Backend-ElysiaJS%20%2B%20Bun-fff?logo=bun)](https://github.com/kopdig/kopdig-backend)
[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)

## Ringkasan Platform

| Platform    | Framework / Stack                                 | Bahasa     | Status                                                                                                     | Fitur utama                                                                                                                                      | Repository                                                         |
| ----------- | ------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Web         | Next.js 16 App Router + React 19 + Tailwind CSS 4 | TypeScript | Fondasi dashboard tersedia; API integration menunggu contract                                              | Dashboard Admin v1: sales/stock summary, catalog, stock movements, basic reports. Route `/cashier` adalah local prototype, bukan production POS. | [kopdig-web](https://github.com/kopdig/kopdig-web)                 |
| Desktop POS | Electron 44 + React 19 + Vite 7                   | TypeScript | Fondasi aplikasi tersedia; business feature masih dalam pengembangan                                       | Offline-first POS, local SQLite, barcode scanner, receipt printer, operasi shift                                                                 | [kopdig-desktop](https://github.com/kopdig/kopdig-desktop)         |
| Mobile      | Flutter                                           | Dart       | Struktur Flutter tersedia; fitur monitoring masih dalam pengembangan                                       | Portable stock dan report monitoring                                                                                                             | [kopdig-mobile](https://github.com/kopdig/kopdig-mobile)           |
| Backend     | ElysiaJS + Bun + PostgreSQL + Drizzle ORM         | TypeScript | API dan database schema tersedia; integration/deployment detail tetap ikuti contract dan keputusan terbaru | Auth, catalog, stock, shift, transaction, offline sync, cashbook, reports, export, audit, notification                                           | [kopdig-backend](https://github.com/kopdig/kopdig-backend)         |
| E2E         | Playwright + Bun                                  | TypeScript | Smoke test Web dan Desktop; Mobile placeholder                                                             | Web Chromium/Firefox/WebKit; Desktop Chromium/Electron dev dan packaged                                                                          | [kopdig-e2e-testing](https://github.com/kopdig/kopdig-e2e-testing) |
| Device Hub  | Vite + React 19 + TypeScript                      | TypeScript | Companion application portal                                                                               | Single entry point ke KOPDIG client dan backend health check                                                                                     | [kopdig-software](https://github.com/kopdig/kopdig-software)       |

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

Web memakai Next.js 16 App Router sebagai Dashboard Admin. Fondasi UI, dashboard, API client, auth shell, dan local prototype tersedia. PRD menetapkan Web bukan POS dan bukan authoritative data store; actual data, role, dan permission integration harus mengikuti backend contract.

### Features

- Emerald `#059669` design system, reusable UI component, serta fondasi loading/empty/error state.
- Dashboard v1: presentational sales/stock summary, catalog, stock list/movement, dan basic reports.
- Temporary UI boleh memakai synthetic fixture berlabel `Data contoh`; fixture bukan official KPI, real number, atau business rule.
- Route `/cashier` yang ada adalah old prototype/scaffold, bukan production POS. Offline-first POS, scanner, printer, dan cashier operation dimiliki Desktop.
- Auth UI tersedia, tetapi account/role contract masih perlu diselaraskan dengan backend; Web tidak mengasumsikan semua flow sudah integrated.
- Centralized API client; jangan membuat ad-hoc endpoint atau payload sebelum contract disepakati. MSW dipakai untuk development mock.
- Multi-stage Docker tersedia. Deployment/hosting belum dianggap final decision; lihat Web repository docs.

### Tech Stack

| Komponen               | Teknologi                                                   |
| ---------------------- | ----------------------------------------------------------- |
| Framework              | Next.js 16 App Router                                       |
| Runtime                | React 19 + TypeScript strict                                |
| Styling                | Tailwind CSS 4                                              |
| Client state           | Zustand 5; cart hanya state prototype kasir lokal           |
| Server state           | TanStack React Query 5                                      |
| Validation             | Zod 4 di Web application boundary                           |
| Animation/notification | Framer Motion, Sonner                                       |
| Build                  | Bun 1.3+; Node.js 24+ untuk build, image runtime Node 26    |
| Test                   | Vitest 5, Testing Library, MSW                              |
| Quality                | Oxlint, ESLint, Biome, Prettier, Knip                       |
| Container              | Docker multi-stage; deploy workflow masih menunggu decision |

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

Electron 44, React 19, TypeScript, Vite 7, dan Tailwind CSS 4 menjadi fondasi Desktop POS. Repository README menyatakan scaffold sudah terverifikasi, tetapi business feature belum ada. PRD menetapkan Desktop sebagai owner offline-first POS; jangan menyamakan fondasi yang ada dengan production-ready POS.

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

| Komponen        | Teknologi                                             |
| --------------- | ----------------------------------------------------- |
| Shell           | Electron 44                                           |
| Frontend        | React 19 + TypeScript 5.9                             |
| Build           | `electron-vite` 5 + Vite 7                            |
| Styling         | Tailwind CSS 4                                        |
| Package manager | Bun (satu-satunya package manager yang didukung repo) |

### Local Run

```bash
cd kopdig-desktop
bun install
bun run dev   # Electron + Vite dev server
```

## Mobile

Repository memakai Flutter. README masih Flutter template, sedangkan code structure sudah memiliki `core/` dan area `features/pos/`; jangan menganggap aplikasi sudah memiliki production business flow. PRD scope untuk Mobile adalah portable stock dan report monitoring.

### Tech Stack

| Komponen  | Teknologi                              |
| --------- | -------------------------------------- |
| Framework | Flutter                                |
| SDK       | Dart `^3.11.5`                         |
| State     | `flutter_bloc`, `equatable`            |
| HTTP      | `dio`                                  |
| Utilities | `intl`, `get_it`, `shared_preferences` |
| Target    | Android + iOS (repository target)      |

### Next Steps

1. Validasi stock/report monitoring scope dan current implementation status pada Mobile repository.
2. Sepakati API dan role contract sebelum data integration.
3. Lengkapi authentication flow, loading/error state, serta device testing sesuai prioritas Mobile team.

## E2E Testing

Repository terpisah berisi cross-platform Playwright smoke test. Web dan Desktop memiliki suite; Mobile sengaja masih placeholder/skip.

| Service | Browser / Engine            | Coverage                                        |
| ------- | --------------------------- | ----------------------------------------------- |
| Web     | Chromium / Firefox / WebKit | Browser matrix; dev/staging smoke Chromium saja |
| Desktop | Chromium bawaan Electron    | Mode dev dan packaged                           |
| Mobile  | n/a                         | Placeholder; skipped by design saat ini         |

### Local Run

```bash
cd kopdig-e2e-testing
bun run setup          # install + playwright install --with-deps
cp .env.example .env
bun run doctor         # cek env/config
bun run test:smoke     # smoke Web + Desktop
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

| Fitur                         | Web Dashboard                                             | Desktop POS                                   | Mobile                           |
| ----------------------------- | --------------------------------------------------------- | --------------------------------------------- | -------------------------------- |
| Sales/stock summary dashboard | Baseline UI; actual data menunggu API                     | Bukan primary focus                           | Portable monitoring sesuai scope |
| Cashier/transaction input     | Bukan final scope; `/cashier` hanya prototype             | POS owner, offline-first                      | Bukan primary PRD scope          |
| Scanner/printer/receipt       | Tidak                                                     | Desktop owner                                 | Tidak                            |
| Master product                | Dashboard/admin UI sesuai contract                        | Konsumsi POS catalog                          | Lihat bila scope/API disetujui   |
| Stock movement dan monitoring | Summary/list/report; fixture atau API data sesuai status  | POS dan stock operation sesuai implementation | Portable monitoring              |
| Shift dan reconciliation      | Read-only monitoring setelah endpoint/permission tersedia | Shift operation                               | Belum ditetapkan                 |
| Report                        | Baseline dashboard/basic report                           | POS operational flow                          | Portable monitoring              |
| Offline-first                 | Tidak                                                     | Primary Desktop scope + Backend sync          | Belum ditetapkan                 |
| E2E test                      | Ya                                                        | Ya                                            | Placeholder/skip                 |

## Development Setup

### Prerequisites

- Bun 1.3+ untuk Web; lihat repository README masing-masing untuk actual minimum version.
- Node.js 24+ untuk Web development/build; Web container saat ini memakai Node 26.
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

Web dev dapat berjalan dengan mock tanpa backend. Production memerlukan konfigurasi `API_ORIGIN` yang konsisten saat build/start; lihat Web README untuk full rule.

## Repository Structure

```text
kopdig/
├── .github/                 ← org profile
├── kopdig-backend/          ← ElysiaJS + PostgreSQL + Drizzle
│   ├── src/modules/         ← auth, users, devices, catalog, inventory, shifts, sales, sync,
│   │                         returns, cashbook, consignment, reports, settings, notifications,
│   │                         realtime, audit, payments
│   └── drizzle/             ← PostgreSQL migration
├── kopdig-web/              ← Next.js 16 + React 19 Dashboard Admin
│   ├── src/app/             ← dashboard, auth, public, dan `/cashier` prototype
│   ├── src/components/      ← layout, provider, UI component
│   └── src/features/        ← auth, dashboard, cashier prototype, landing
├── kopdig-desktop/          ← Electron POS foundation
│   └── src/                 ← main, preload/contextBridge, renderer
├── kopdig-mobile/           ← Flutter; core dan features/pos tersedia
├── kopdig-e2e-testing/      ← Playwright Web + Desktop; Mobile placeholder
└── kopdig-software/         ← Device Hub portal terpisah
```

## Roadmap

Rencana ini mengikuti platform split dan terkini PRD blocker; actual status ada di tracker masing-masing repository.

- [ ] Desktop: kembangkan offline-first POS, SQLite/sync, transaction flow, shift, scanner, printer sesuai tim priority.
- [ ] Mobile: validasi dan bangun portable stock/report monitoring; integration menunggu API contract.
- [ ] Web: selesaikan Dashboard v1 dengan labeled fixture; connect actual data setelah endpoint/schema/role disepakati.
- [ ] Web: reconciliation monitoring, Cash Book, audit, dan export hanya sesuai task/AC dan contract yang sudah disetujui.
- [ ] E2E: perluas auth, transaction, admin CRUD, dan Mobile scenario ketika aplikasi siap diuji.
- [ ] Tutup TBD: role mapping, cicilan/PII privacy, consignment formula, expiry alert, real-time definition, offline sync, backup/export, deployment.

## Tech Stack Summary

| Layer       | Technology                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------- |
| Backend     | ElysiaJS + Bun + PostgreSQL + Drizzle ORM; JWT, TypeBox, `postgres.js`                      |
| Web         | Next.js 16 + React 19 + TypeScript + Tailwind 4 + Zustand + TanStack Query                  |
| Desktop     | Electron 44 + React 19 + TypeScript 5.9 + `electron-vite` 5 + Vite 7                        |
| Mobile      | Flutter + Dart `^3.11.5`; BLoC, Dio, GetIt                                                  |
| Testing     | Vitest 5 + Testing Library (Web), Playwright (E2E), Bun test (Backend)                      |
| DevOps      | Docker multi-stage (Web), GitHub Actions/CI per repository; deployment per terkini decision |
| Lint/format | Oxlint, ESLint, Biome, Prettier, Knip (mainly Web); per-repo tooling berbeda                |
| Device Hub  | Vite + React 19 + TypeScript + Tailwind CSS 4                                               |
