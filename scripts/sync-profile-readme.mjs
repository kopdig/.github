import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { workflowStatus } from "./workflow-status.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readmePath = join(repoRoot, "profile", "README.md");
const reposDir = resolve(
  process.env.KOPDIG_REPOS_DIR ?? join(repoRoot, "repos"),
);
const marker = (name, end) =>
  `<!-- kopdig-autosync:${name}:${end ? "end" : "start"} -->`;

const repoDir = (name) => join(reposDir, name);

function readText(repo, rel) {
  const path = join(repoDir(repo), rel);
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

function readJson(repo, rel = "package.json") {
  try {
    return JSON.parse(readText(repo, rel));
  } catch {
    return {};
  }
}

function head(repo) {
  if (!existsSync(repoDir(repo))) return "—";
  try {
    const out = execFileSync(
      "git",
      ["-C", repoDir(repo), "log", "-1", "--date=short", "--format=%h%x1f%ad"],
      { encoding: "utf8" },
    ).trim();
    const [sha, date] = out.split("\u001f");
    return `\`${sha}\` ${date}`;
  } catch {
    return "—";
  }
}

function dirs(repo, rel) {
  const path = join(repoDir(repo), rel);
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function walkTs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walkTs(path);
    return entry.name.endsWith(".ts") ? [path] : [];
  });
}

function countTests(surface) {
  return walkTs(
    join(repoDir("kopdig-e2e-testing"), "src", "tests", surface),
  ).reduce(
    (total, file) =>
      total + (readFileSync(file, "utf8").match(/\btest\(/g) ?? []).length,
    0,
  );
}

function workflow(repo, file) {
  const text = readText(repo, join(".github", "workflows", file));
  if (!text) return "tidak ada";
  return workflowStatus(text);
}

function version(value) {
  return value ? String(value).replace(/^[~^>=]+/, "") : "—";
}

function major(value) {
  return version(value).split(".")[0];
}

function majorMinor(value) {
  return version(value).match(/^\d+(?:\.\d+)?/)?.[0] ?? version(value);
}

function pubspecVersion(text, name) {
  return text.match(new RegExp(`^\\s{2}${name}:\\s*(\\S+)`, "m"))?.[1] ?? "—";
}

function table(headers, rows) {
  const cells = [headers, ...rows];
  const widths = headers.map((_, i) =>
    Math.max(...cells.map((row) => row[i].length)),
  );
  const line = (row) =>
    `| ${row.map((cell, i) => cell.padEnd(widths[i])).join(" | ")} |`;
  return [
    line(headers),
    `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
    ...rows.map(line),
  ].join("\n");
}

const required = [
  "kopdig-web",
  "kopdig-desktop",
  "kopdig-mobile",
  "kopdig-backend",
  "kopdig-e2e-testing",
];
const missing = required.filter((repo) => !existsSync(repoDir(repo)));
if (missing.length > 0) {
  throw new Error(`Repo tidak ditemukan di ${reposDir}: ${missing.join(", ")}`);
}

const web = readJson("kopdig-web");
const desktop = readJson("kopdig-desktop");
const backend = readJson("kopdig-backend");
const e2e = readJson("kopdig-e2e-testing");
const pubspec = readText("kopdig-mobile", "pubspec.yaml");
const dartSdk = pubspecVersion(pubspec, "sdk");
const counts = {
  web: countTests("web"),
  desktop: countTests("desktop"),
  mobile: countTests("mobile"),
  api: countTests("api"),
};
const dep = (pkg, name, scope = "dependencies") => pkg[scope]?.[name];

const blocks = {
  badges: () =>
    [
      `[![Web](https://img.shields.io/badge/Web-Next.js%20${major(dep(web, "next"))}-000?logo=next.js)](https://github.com/kopdig/kopdig-web)`,
      `[![Desktop](https://img.shields.io/badge/Desktop%20POS-Electron%20${major(dep(desktop, "electron", "devDependencies"))}-47848F?logo=electron)](https://github.com/kopdig/kopdig-desktop)`,
      `[![Mobile](https://img.shields.io/badge/Mobile-Flutter-02569B?logo=flutter)](https://github.com/kopdig/kopdig-mobile)`,
      `[![Backend](https://img.shields.io/badge/Backend-ElysiaJS%20%2B%20Bun-fff?logo=bun)](https://github.com/kopdig/kopdig-backend)`,
      `[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)`,
    ].join("\n"),

  platform: () =>
    table(
      [
        "Platform",
        "Framework / Stack",
        "Bahasa",
        "Status",
        "Fitur utama",
        "Repository",
      ],
      [
        [
          "Web",
          `Next.js ${major(dep(web, "next"))} App Router + React ${major(dep(web, "react"))} + Tailwind CSS ${major(dep(web, "tailwindcss", "devDependencies"))}`,
          "TypeScript",
          "Dashboard, auth, dan public page tersedia; data live belum terhubung",
          "Dashboard eksekutif berlabel `Data contoh`; landing, auth shell, halaman publik. Prototipe `/cashier` sudah dihapus.",
          "[kopdig-web](https://github.com/kopdig/kopdig-web)",
        ],
        [
          "Desktop POS",
          `Electron ${major(dep(desktop, "electron", "devDependencies"))} + React ${major(dep(desktop, "react"))} + Vite ${major(dep(desktop, "vite", "devDependencies"))}`,
          "TypeScript",
          "Alur lokal tersedia: login, shift, kasir, pembayaran, scanner; API layer masih kosong",
          "Target offline-first dengan SQLite lokal, barcode, receipt printer; integrasi backend menunggu contract",
          "[kopdig-desktop](https://github.com/kopdig/kopdig-desktop)",
        ],
        [
          "Mobile",
          `Flutter + Dart ${majorMinor(dartSdk)}`,
          "Dart",
          "Layer-first: BLoC, service, screen auth/OTP/POS; scope monitoring PRD belum divalidasi",
          "Splash, login, OTP, POS; target portable stock dan report monitoring",
          "[kopdig-mobile](https://github.com/kopdig/kopdig-mobile)",
        ],
        [
          "Backend",
          "ElysiaJS + Bun + PostgreSQL + Drizzle ORM",
          "TypeScript",
          "API dan database schema tersedia; integration/deployment detail tetap ikuti contract dan keputusan terbaru",
          "Auth, catalog, stock, shift, transaction, offline sync, cashbook, reports, export, audit, notification",
          "[kopdig-backend](https://github.com/kopdig/kopdig-backend)",
        ],
        [
          "E2E",
          "Playwright + Bun",
          "TypeScript",
          "Suite Web, Desktop, Flutter-web, dan health API aktif",
          `${counts.web} kasus Web (Chromium/Firefox/WebKit + mobile viewport), ${counts.desktop} Desktop, ${counts.mobile} Mobile-web, ${counts.api} API health; native Flutter opt-in`,
          "[kopdig-e2e-testing](https://github.com/kopdig/kopdig-e2e-testing)",
        ],
        [
          "Device Hub",
          "Vite 8 + React 19 + TypeScript",
          "TypeScript",
          "Companion portal; hygiene repository belum beres",
          "Single entry point ke KOPDIG client dan backend health check",
          "[kopdig-software](https://github.com/kopdig/kopdig-software)",
        ],
      ],
    ),

  snapshot: () =>
    [
      "### Snapshot repo (auto)",
      "",
      "Diperbarui otomatis setiap Senin 07.00 UTC oleh `sync-profile-readme.yml`. Sumber angka dan versi adalah checkout repo pada workflow; narasi di bawah tetap dipelihara manual.",
      "",
      table(
        ["Repo", "HEAD terbaru", "Stack / cakupan", "Pipeline"],
        [
          [
            "Web",
            head("kopdig-web"),
            `Next ${version(dep(web, "next"))} · React ${version(dep(web, "react"))} · Bun ${version(web.engines?.bun)} · Node ${version(web.engines?.node)}`,
            `ci.yml ${workflow("kopdig-web", "ci.yml")}; deploy.yml ${workflow("kopdig-web", "deploy.yml")}`,
          ],
          [
            "Desktop",
            head("kopdig-desktop"),
            `Electron ${version(dep(desktop, "electron", "devDependencies"))} · React ${version(dep(desktop, "react"))} · Vite ${version(dep(desktop, "vite", "devDependencies"))}`,
            "Belum ada pipeline rilis yang disetujui",
          ],
          [
            "Mobile",
            head("kopdig-mobile"),
            `Flutter · Dart ${version(dartSdk)}`,
            "Belum ada pipeline rilis yang disetujui",
          ],
          [
            "Backend",
            head("kopdig-backend"),
            `Elysia ${version(dep(backend, "elysia"))} · Bun`,
            "Belum ada pipeline rilis yang disetujui",
          ],
          [
            "E2E",
            head("kopdig-e2e-testing"),
            `web ${counts.web} · desktop ${counts.desktop} · mobile ${counts.mobile} · api ${counts.api}`,
            `e2e.yml ${workflow("kopdig-e2e-testing", "e2e.yml")}`,
          ],
        ],
      ),
    ].join("\n"),

  webStack: () =>
    table(
      ["Komponen", "Teknologi"],
      [
        [
          "Framework",
          `Next.js ${major(dep(web, "next"))} App Router (\`standalone\`)`,
        ],
        ["Runtime", `React ${major(dep(web, "react"))} + TypeScript strict`],
        [
          "Styling",
          `Tailwind CSS ${major(dep(web, "tailwindcss", "devDependencies"))}`,
        ],
        [
          "Client state",
          `Zustand ${major(dep(web, "zustand"))} (tanpa cart POS di repo ini)`,
        ],
        [
          "Server state",
          `TanStack React Query ${major(dep(web, "@tanstack/react-query"))}`,
        ],
        [
          "Validation",
          `Zod ${major(dep(web, "zod"))} di Web application boundary`,
        ],
        [
          "Animation/notification",
          `Framer Motion ${major(dep(web, "framer-motion"))}, Sonner ${major(dep(web, "sonner"))}`,
        ],
        [
          "Build",
          `Bun ${version(web.engines?.bun)}+; Node.js ${version(web.engines?.node)}+; image runtime Node ${version(web.engines?.node)}`,
        ],
        [
          "Test",
          `Vitest ${major(dep(web, "vitest", "devDependencies"))}, Testing Library, MSW, happy-dom`,
        ],
        [
          "Quality",
          `Oxlint ${major(dep(web, "oxlint", "devDependencies"))}, ESLint ${major(dep(web, "eslint", "devDependencies"))}, Biome ${major(dep(web, "@biomejs/biome", "devDependencies"))}, Prettier ${major(dep(web, "prettier", "devDependencies"))}, Knip ${major(dep(web, "knip", "devDependencies"))}, Husky ${major(dep(web, "husky", "devDependencies"))} + lint-staged`,
        ],
        [
          "Container",
          "Docker multi-stage; deploy workflow masih menunggu decision",
        ],
      ],
    ),

  desktopStack: () =>
    table(
      ["Komponen", "Teknologi"],
      [
        [
          "Shell",
          `Electron ${major(dep(desktop, "electron", "devDependencies"))}`,
        ],
        [
          "Frontend",
          `React ${major(dep(desktop, "react"))} + TypeScript ${majorMinor(dep(desktop, "typescript", "devDependencies"))}`,
        ],
        [
          "Build",
          `\`electron-vite\` ${major(dep(desktop, "electron-vite", "devDependencies"))} + Vite ${major(dep(desktop, "vite", "devDependencies"))}`,
        ],
        [
          "Styling",
          `Tailwind CSS ${major(dep(desktop, "tailwindcss", "devDependencies"))}`,
        ],
        [
          "Package manager",
          "Bun (satu-satunya package manager yang didukung repo)",
        ],
      ],
    ),

  mobileStack: () =>
    table(
      ["Komponen", "Teknologi"],
      [
        ["Framework", "Flutter"],
        ["SDK", `Dart ${version(dartSdk)}`],
        [
          "State",
          `flutter_bloc ${version(pubspecVersion(pubspec, "flutter_bloc"))}, equatable ${version(pubspecVersion(pubspec, "equatable"))}`,
        ],
        ["HTTP", `dio ${version(pubspecVersion(pubspec, "dio"))}`],
        [
          "Utilities",
          `intl ${version(pubspecVersion(pubspec, "intl"))}, get_it ${version(pubspecVersion(pubspec, "get_it"))}, shared_preferences ${version(pubspecVersion(pubspec, "shared_preferences"))}`,
        ],
        ["Target", "Android + iOS (repository target)"],
      ],
    ),

  e2e: () =>
    table(
      ["Service", "Browser / Engine", "Coverage"],
      [
        [
          "Web",
          "Chromium / Firefox / WebKit",
          `${counts.web} kasus; mobile viewport; dev/staging smoke Chromium`,
        ],
        [
          "Desktop",
          "Chromium bawaan Electron",
          `${counts.desktop} kasus; mode dev dan packaged`,
        ],
        [
          "Mobile",
          "Pixel 7 (Flutter-web)",
          `${counts.mobile} \`test(\` di \`src/tests/mobile\`; native runner opt-in`,
        ],
        [
          "Backend",
          "HTTP",
          `${counts.api} \`/health\` smoke opt-in; full API suite ada di repo backend`,
        ],
      ],
    ),

  ci: () =>
    [
      "Rancangan organisasi ada di [CI/CD design](https://github.com/kopdig/.github/blob/main/docs/superpowers/specs/2026-11-11-org-cicd-design.md), status **draft**: keputusan review sudah dicatat, tapi sebagian besar prasyarat belum terpenuhi dan workflow organisasi belum dibuat.",
      "",
      `- Web: \`ci.yml\` ${workflow("kopdig-web", "ci.yml")} pada push/PR ke \`main\` dan \`development\`; \`release.yml\` ${workflow("kopdig-web", "release.yml")} untuk tag \`v*\` dengan \`RELEASE_ENABLED=true\`; \`deploy.yml\` ${workflow("kopdig-web", "deploy.yml")} sampai D-025. Branch \`staging\` bukan pemicu CI saat ini.`,
      `- E2E: \`e2e.yml\` ${workflow("kopdig-e2e-testing", "e2e.yml")} pada push ke \`development\`/\`staging\`/\`main\`, jadwal nightly, dan \`workflow_dispatch\`; tidak ada dispatch lintas-repo pada PR.`,
      "- Backend, Desktop, Mobile, Device Hub: belum ada pipeline rilis yang disetujui di rancangan ini.",
      "- Prasyarat fase 1: VPS + secret deploy, stub `API_ORIGIN` untuk staging, branch protection, dan prosedur migrasi manual backend. Jangan anggap staging/produksi sudah aktif.",
    ].join("\n"),

  tree: () =>
    [
      "```text",
      "kopdig/",
      "├── .github/                 ← org profile",
      "├── kopdig-backend/          ← ElysiaJS + PostgreSQL + Drizzle",
      `│   ├── src/modules/         ← ${dirs("kopdig-backend", "src/modules").join(", ")}`,
      "│   └── drizzle/             ← PostgreSQL migration",
      "├── kopdig-web/              ← Next.js 16 + React 19 Dashboard Admin",
      `│   ├── src/app/             ← ${dirs("kopdig-web", "src/app").join(", ")}`,
      "│   ├── src/components/      ← layout, provider, UI component",
      `│   └── src/features/        ← ${dirs("kopdig-web", "src/features").join(", ")}`,
      "├── kopdig-desktop/          ← Electron POS (login, shift, kasir, pembayaran lokal)",
      "│   └── src/                 ← main, preload/contextBridge, renderer",
      "├── kopdig-mobile/           ← Flutter; lib/bloc, cores, presentations",
      "├── kopdig-e2e-testing/      ← Playwright Web, Desktop, Mobile-web, API health",
      "└── kopdig-software/         ← Device Hub portal terpisah",
      "```",
    ].join("\n"),

  techSummary: () =>
    table(
      ["Layer", "Technology"],
      [
        [
          "Backend",
          `ElysiaJS ${major(dep(backend, "elysia"))} + Bun + PostgreSQL + Drizzle ORM; JWT, TypeBox, \`postgres.js\``,
        ],
        [
          "Web",
          `Next.js ${major(dep(web, "next"))} + React ${major(dep(web, "react"))} + TypeScript + Tailwind ${major(dep(web, "tailwindcss", "devDependencies"))} + Zustand ${major(dep(web, "zustand"))} + TanStack Query ${major(dep(web, "@tanstack/react-query"))}`,
        ],
        [
          "Desktop",
          `Electron ${major(dep(desktop, "electron", "devDependencies"))} + React ${major(dep(desktop, "react"))} + TypeScript ${majorMinor(dep(desktop, "typescript", "devDependencies"))} + \`electron-vite\` ${major(dep(desktop, "electron-vite", "devDependencies"))} + Vite ${major(dep(desktop, "vite", "devDependencies"))}`,
        ],
        ["Mobile", `Flutter + Dart ${version(dartSdk)}; BLoC, Dio, GetIt`],
        [
          "Testing",
          `Vitest ${major(dep(web, "vitest", "devDependencies"))} + Testing Library (Web), Playwright ${major(dep(e2e, "@playwright/test", "devDependencies"))} (E2E), Bun test (Backend)`,
        ],
        [
          "DevOps",
          "Docker multi-stage (Web), GitHub Actions/CI per repository; deployment per terkini decision",
        ],
        [
          "Lint/format",
          "Oxlint, ESLint, Biome, Prettier, Knip (mainly Web); per-repo tooling berbeda",
        ],
        ["Device Hub", "Vite 8 + React 19 + TypeScript + Tailwind CSS 4"],
      ],
    ),
};

let text = readFileSync(readmePath, "utf8");
for (const [name, generate] of Object.entries(blocks)) {
  const start = marker(name, false);
  const end = marker(name, true);
  const startAt = text.indexOf(start);
  const endAt = text.indexOf(end, startAt + start.length);
  if (startAt < 0 || endAt < 0) {
    throw new Error(`Marker ${name} belum ada di ${readmePath}`);
  }
  text =
    text.slice(0, startAt + start.length) +
    "\n" +
    generate() +
    "\n" +
    text.slice(endAt);
}

writeFileSync(readmePath, text);
console.log("README disinkronkan");
