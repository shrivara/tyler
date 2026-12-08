import { matchesBlockedDomain, ruleId } from "./domains.mjs";

const navigation = chrome.webNavigation;
const blockedPage = chrome.runtime.getURL("blocked.html");
const webUrls = { url: [{ schemes: ["http", "https"] }] };

async function blockNavigation({ tabId, frameId, documentId, documentLifecycle, url }, requireError = false) {
  if (frameId !== 0 || (documentLifecycle && documentLifecycle !== "active")) return;

  try {
    const rules = await chrome.declarativeNetRequest.getDynamicRules();
    const domains = rules.find((rule) => rule.id === ruleId)?.condition.requestDomains ?? [];
    if (!matchesBlockedDomain(url, domains)) return;

    // The tab may have moved on while we were reading the blocklist.
    const current = await navigation.getFrame({ tabId, frameId });
    if (!current || current.url !== url || (documentId && current.documentId !== documentId)) return;
    if (requireError && !current.errorOccurred) return;
    await chrome.tabs.update(tabId, { url: blockedPage });
  } catch (error) {
    // The tab or frame can also disappear between browser API calls.
    console.debug("Tyler could not check navigation", error);
  }
}

// Network rules cannot see responses supplied directly by a service worker.
navigation.onCommitted.addListener(blockNavigation, webUrls);
navigation.onHistoryStateUpdated.addListener(blockNavigation, webUrls);

// Replace Chromium’s error page when the network rule blocks a navigation.
navigation.onErrorOccurred.addListener((details) => {
  if (details.error === "net::ERR_BLOCKED_BY_CLIENT") return blockNavigation(details, true);
}, webUrls);
