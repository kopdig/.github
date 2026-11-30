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
