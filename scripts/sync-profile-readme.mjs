import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readmePath = join(repoRoot, "profile", "README.md");
const reposDir = resolve(
  process.env.KOPDIG_REPOS_DIR ?? join(repoRoot, "repos"),
);
const START = "<!-- kopdig-autosync:start -->";
const END = "<!-- kopdig-autosync:end -->";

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
      [
        "-C",
        repoDir(repo),
        "log",
        "-1",
        "--date=short",
        "--format=%h%x1f%ad%x1f%s",
      ],
      { encoding: "utf8" },
    ).trim();
    const [sha, date] = out.split("\u001f");
    return `\`${sha}\` ${date}`;
  } catch {
    return "—";
  }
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
  return /if:\s*false/.test(text) ? "nonaktif (`if: false`)" : "aktif";
}

function version(value) {
  return value ? String(value).replace(/^>=?/, "") : "—";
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
const pubspec = readText("kopdig-mobile", "pubspec.yaml");
const dartSdk = pubspec.match(/^environment:\s*\n\s*sdk:\s*(\S+)/m)?.[1] ?? "—";
const e2eCounts = ["web", "desktop", "mobile", "api"]
  .map((s) => `${s} ${countTests(s)}`)
  .join(" · ");

const rows = [
  [
    "Web",
    head("kopdig-web"),
    `Next ${version(web.dependencies?.next)} · React ${version(web.dependencies?.react)} · Bun ${version(web.engines?.bun)} · Node ${version(web.engines?.node)}`,
    `ci.yml ${workflow("kopdig-web", "ci.yml")}; deploy.yml ${workflow("kopdig-web", "deploy.yml")}`,
  ],
  [
    "Desktop",
    head("kopdig-desktop"),
    `Electron ${version(desktop.devDependencies?.electron)} · React ${version(desktop.dependencies?.react)} · Vite ${version(desktop.devDependencies?.vite)}`,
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
    `Elysia ${version(backend.dependencies?.elysia)} · Bun`,
    "Belum ada pipeline rilis yang disetujui",
  ],
  [
    "E2E",
    head("kopdig-e2e-testing"),
    e2eCounts,
    `e2e.yml ${workflow("kopdig-e2e-testing", "e2e.yml")}`,
  ],
];

const headers = ["Repo", "HEAD terbaru", "Stack / cakupan", "Pipeline"];
const allCells = [headers, ...rows];
const widths = headers.map((_, i) =>
  Math.max(...allCells.map((cells) => cells[i].length)),
);
const line = (cells) =>
  `| ${cells.map((cell, i) => cell.padEnd(widths[i])).join(" | ")} |`;
const table = [
  line(headers),
  `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
  ...rows.map(line),
].join("\n");

const block = [
  START,
  "",
  "### Snapshot repo (auto)",
  "",
  "Diperbarui otomatis setiap Senin 07.00 UTC oleh `sync-profile-readme.yml`. Sumber angka dan versi adalah checkout repo pada workflow; narasi di bawah tetap dipelihara manual.",
  "",
  table,
  "",
  END,
].join("\n");

const original = readFileSync(readmePath, "utf8");
let updated;
if (original.includes(START) && original.includes(END)) {
  updated = original.replace(new RegExp(`${START}[\\s\\S]*?${END}`), block);
} else if (original.includes("## Ringkasan Platform")) {
  updated = original.replace(
    "## Ringkasan Platform",
    `${block}\n\n## Ringkasan Platform`,
  );
} else {
  throw new Error(
    'Marker auto-sync dan anchor "## Ringkasan Platform" tidak ditemukan',
  );
}

if (updated !== original) writeFileSync(readmePath, updated);
console.log(
  updated === original ? "README sudah sesuai snapshot" : "README diperbarui",
);
