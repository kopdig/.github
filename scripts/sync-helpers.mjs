import { execFileSync } from "node:child_process";

// ponytail: regex line-scan, not YAML parse. Ceiling: `if: false` inside a
// multiline string would false-positive. Upgrade path: YAML parser if needed.
export function workflowStatus(text) {
  const active = text
    .split("\n")
    .filter((line) => !/^\s*#/.test(line))
    .join("\n");
  return /^\s*if:\s*false\s*$/m.test(active)
    ? "nonaktif (`if: false`)"
    : "aktif";
}

// Playwright repeats a spec once per project; spec.id is stable across them.
// auth.setup.ts is a setup spec, not an E2E case (old regex counted none).
export function countListedTests(json) {
  const specs = [];
  const walk = (suite) => {
    specs.push(...(suite.specs ?? []));
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of json.suites ?? []) walk(suite);
  return new Set(
    specs
      .filter(
        (spec) =>
          !spec.tests?.every((test) => test.projectName === "setup"),
      )
      .map((spec) => spec.id ?? `${spec.file}:${spec.line}`),
  ).size;
}

export function countTests(e2eDir, surface, run = execFileSync) {
  const output = run(
    "bunx",
    [
      "playwright",
      "test",
      `--config=playwright.${surface}.config.ts`,
      "--list",
      "--reporter=json",
    ],
    { cwd: e2eDir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  return countListedTests(JSON.parse(output));
}
