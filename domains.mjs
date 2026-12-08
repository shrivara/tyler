const domainPattern = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function parseDomains(input) {
  const domains = new Set();
  for (const [index, line] of input.split(/\r?\n/).entries()) {
    const entry = line.trim();
    if (!entry) continue;

    let domain;
    try {
      if (/[\s\\]/.test(entry) || entry.startsWith("/")) throw new Error();
      const url = new URL(entry.includes("://") ? entry : `https://${entry}`);
      if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw new Error();
      domain = url.hostname.replace(/\.$/, "");
      if (domain.length > 253 || !domainPattern.test(domain)) throw new Error();
    } catch {
      throw new Error(`Line ${index + 1}: enter a domain or web URL.`);
    }
    domains.add(domain);
  }
  return [...domains];
}

export const ruleId = 1;

export function matchesBlockedDomain(url, domains) {
  const { protocol, hostname } = new URL(url);
  if (protocol !== "http:" && protocol !== "https:") return false;
  const host = hostname.replace(/\.$/, "");
  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function buildRules(domains) {
  return {
    removeRuleIds: [ruleId],
    addRules: domains.length ? [{
      id: ruleId,
      priority: 1,
      action: { type: "block" },
      condition: { requestDomains: domains, resourceTypes: ["main_frame"] },
    }] : [],
  };
}
