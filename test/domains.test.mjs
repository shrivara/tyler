import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRules, matchesBlockedDomain, parseDomains } from "../domains.mjs";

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

test("matches top-level web URLs by hostname, regardless of path or query", () => {
  const domains = ["youtube.com"];
  for (const url of ["https://www.youtube.com/watch?v=YlW_-hdw7hs", "https://youtube.com", "https://WWW.YouTube.com.:8080/"]) {
    assert.equal(matchesBlockedDomain(url, domains), true, url);
  }
  for (const url of ["https://notyoutube.com", "https://youtube.com.example", "https://example.com/youtube.com", "ftp://youtube.com"]) {
    assert.equal(matchesBlockedDomain(url, domains), false, url);
  }
  assert.equal(matchesBlockedDomain("https://youtube.com", []), false);
});

test("blocks top-level network requests only, and clearing the list removes the rule", () => {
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
