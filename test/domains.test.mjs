import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRules, parseDomains } from "../domains.mjs";

test("normalizes URLs and domains, skips blank lines, and removes duplicates", () => {
  assert.deepEqual(parseDomains("  YouTube.COM\r\n\nhttps://reddit.com/r/all\nyoutube.com.\nhttps://bücher.example"), [
    "youtube.com", "reddit.com", "xn--bcher-kva.example",
  ]);
});

test("rejects invalid input with a line number", () => {
  for (const entry of ["some text", "*.example.com", "ftp://example.com", "https://user@example.com", "//example.com"]) {
    assert.throws(() => parseDomains(`youtube.com\n${entry}`), /Line 2:/);
  }
});

test("blocks top-level navigation only, and clearing the list removes the rule", () => {
  assert.deepEqual(buildRules(["youtube.com"]), {
    removeRuleIds: [1],
    addRules: [{
      id: 1,
      priority: 1,
      action: { type: "block" },
      condition: { requestDomains: ["youtube.com"], resourceTypes: ["main_frame"] },
    }],
  });
  assert.deepEqual(buildRules(parseDomains("\n")), { removeRuleIds: [1], addRules: [] });
});
