import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRules } from "../domains.mjs";

const blockedPage = "chrome-extension://tyler/blocked.html";
const url = "https://www.youtube.com/watch?v=YlW_-hdw7hs";
const event = { tabId: 3, frameId: 0, url, documentId: "current" };
const clientBlock = { ...event, error: "net::ERR_BLOCKED_BY_CLIENT" };
const listeners = {};
const redirects = [];
let frame;

globalThis.chrome = {
  runtime: { getURL: () => blockedPage },
  webNavigation: {
    ...Object.fromEntries(["onCommitted", "onHistoryStateUpdated", "onErrorOccurred"].map((name) => [
      name, { addListener: (listener) => { listeners[name] = listener; } },
    ])),
    getFrame: async () => frame,
  },
  declarativeNetRequest: { getDynamicRules: async () => buildRules(["youtube.com"]).addRules },
  tabs: { update: async (tabId, options) => { redirects.push([tabId, options.url]); } },
};

await import("../background.mjs");

function setFrame(properties = {}) {
  redirects.length = 0;
  frame = { url, documentId: event.documentId, ...properties };
}

test("cached, same-page, and network-blocked navigations show the same page", async () => {
  for (const name of ["onCommitted", "onHistoryStateUpdated", "onErrorOccurred"]) {
    setFrame({ errorOccurred: name === "onErrorOccurred" });
    await listeners[name](name === "onErrorOccurred" ? clientBlock : event);
    assert.deepEqual(redirects, [[event.tabId, blockedPage]], name);
  }
});

test("ignores unrelated errors, subframes, and replaced documents", async () => {
  setFrame({ errorOccurred: true });
  await listeners.onErrorOccurred({ ...event, error: "net::ERR_INTERNET_DISCONNECTED" });
  await listeners.onErrorOccurred({ ...clientBlock, frameId: 1 });
  await listeners.onErrorOccurred({ ...clientBlock, url: "https://example.com/" });
  assert.deepEqual(redirects, []);

  setFrame({ documentId: "replacement", errorOccurred: true });
  await listeners.onErrorOccurred(clientBlock);
  assert.deepEqual(redirects, []);

  setFrame({ errorOccurred: false });
  await listeners.onErrorOccurred(clientBlock);
  assert.deepEqual(redirects, []);
});
