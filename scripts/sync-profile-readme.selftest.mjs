import assert from "node:assert/strict";

import { workflowStatus } from "./workflow-status.mjs";

assert.equal(workflowStatus("on: push\n# if: false\njobs: {}"), "aktif");
assert.equal(
  workflowStatus("jobs:\n  deploy:\n    # if: false\n    if: true\n"),
  "aktif",
);
assert.equal(
  workflowStatus("jobs:\n  deploy:\n    if: false\n"),
  "nonaktif (`if: false`)",
);

console.log("[sync-profile-readme.selftest] ok");
