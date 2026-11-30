import assert from "node:assert/strict";

import { countListedTests, countTests, workflowStatus } from "./sync-helpers.mjs";

assert.equal(workflowStatus("on: push\n# if: false\njobs: {}"), "aktif");
assert.equal(
  workflowStatus("jobs:\n  deploy:\n    # if: false\n    if: true\n"),
  "aktif",
);
assert.equal(
  workflowStatus("jobs:\n  deploy:\n    if: false\n"),
  "nonaktif (`if: false`)",
);
assert.equal(
  workflowStatus("on: push\njobs: {}", "kopdig-e2e-testing:.github/workflows/e2e.yml"),
  "nonaktif (disabled_manually)",
);

const listed = {
  suites: [
    {
      title: "web",
      specs: [
        {
          id: "a",
          file: "x.spec.ts",
          line: 1,
          tests: [{ projectName: "chromium" }, { projectName: "firefox" }],
        },
        {
          id: "setup",
          file: "auth.setup.ts",
          line: 3,
          tests: [{ projectName: "setup" }],
        },
      ],
      suites: [
        {
          title: "nested",
          specs: [
            {
              id: "c",
              file: "y.spec.ts",
              line: 4,
              tests: [{ projectName: "chromium" }],
            },
          ],
        },
      ],
    },
  ],
};

assert.equal(countListedTests(listed), 2);

let call;
assert.equal(
  countTests("/repo", "mobile", (cmd, args, opts) => {
    call = { cmd, args, opts };
    return JSON.stringify(listed);
  }),
  2,
);
assert.equal(call.cmd, "bunx");
assert.deepEqual(call.args, [
  "playwright",
  "test",
  "--config=playwright.mobile.config.ts",
  "--list",
  "--reporter=json",
]);
assert.equal(call.opts.cwd, "/repo");

console.log("[sync-profile-readme.selftest] ok");
