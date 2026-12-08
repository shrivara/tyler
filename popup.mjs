import { buildRules, parseDomains, ruleId } from "./domains.mjs";

const form = document.querySelector("form");
const list = document.querySelector("#domains");
const button = document.querySelector("button");
const status = document.querySelector("#status");
const rules = chrome.declarativeNetRequest;

list.addEventListener("input", () => {
  status.textContent = "";
  list.removeAttribute("aria-invalid");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled) return;

  let domains;
  try {
    domains = parseDomains(list.value);
  } catch (error) {
    status.textContent = error.message;
    list.setAttribute("aria-invalid", "true");
    list.focus();
    return;
  }

  button.disabled = list.readOnly = true;
  status.textContent = "Saving…";
  try {
    await rules.updateDynamicRules(buildRules(domains));
    list.value = domains.join("\n");
    status.textContent = domains.length ? "Saved." : "Blocklist cleared.";
  } catch (error) {
    console.error(error);
    status.textContent = "Couldn’t save. Your previous list is unchanged.";
  } finally {
    button.disabled = list.readOnly = false;
  }
});

try {
  const saved = (await rules.getDynamicRules()).find((rule) => rule.id === ruleId);
  list.value = (saved?.condition.requestDomains ?? []).join("\n");
  button.disabled = list.disabled = false;
} catch (error) {
  console.error(error);
  status.textContent = "Couldn’t load the list. Reopen Tyler to try again.";
}
