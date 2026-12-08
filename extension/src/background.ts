/** Handle user actions and job messages; review bodies never pass through this worker. */
import { m } from "./i18n";
import { supportedUrl } from "./snapshot";

/** Show progress, success or failure on the source tab badge. */
async function badge(tabId: number, text: string, error = false) {
  await chrome.action.setBadgeText({ tabId, text }).catch(() => {});
  await chrome.action
    .setBadgeBackgroundColor({ tabId, color: error ? "#b3261e" : "#1a73e8" })
    .catch(() => {});
}
/** Fixed start page; nothing from the clicked tab is carried over. */
export const DEEP_REVIEW_URL = "https://research.google/deepreview";

/** Export a review tab, or open Deep Review when the tab cannot be exported. */
export async function exportCurrentTab(tab: chrome.tabs.Tab) {
  if (!supportedUrl(tab.url || "")) {
    await chrome.tabs.create({ url: DEEP_REVIEW_URL, active: true });
    return;
  }
  if (tab.id === undefined) return;
  // The export page uses the temporary activeTab grant from this user action.
  const url = new URL(chrome.runtime.getURL("export.html"));
  url.searchParams.set("sourceTabId", String(tab.id));
  await badge(tab.id, "…");
  await chrome.tabs.create({ url: url.href, active: false });
}
chrome.action.onClicked.addListener((tab) => {
  void exportCurrentTab(tab).catch(() => {});
});

// Accept job-control messages only from this extension's own export page.
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (
    sender.id !== chrome.runtime.id ||
    !sender.url?.startsWith(chrome.runtime.getURL("export.html"))
  )
    return;
  if (!["prepare", "badge", "show-error"].includes(message?.type)) return;
  void (async () => {
    const tabId = Number(message.sourceTabId);
    if (message.type === "show-error") {
      if (sender.tab?.id !== undefined)
        await chrome.tabs.update(sender.tab.id, { active: true });
      if (Number.isInteger(tabId)) await badge(tabId, "!", true);
      return { ok: true };
    }
    // Stop using the original grant if the source tab has navigated away.
    const source = await chrome.tabs.get(tabId);
    if (!supportedUrl(source.url || "")) throw new Error(m("sourceMoved"));
    if (message.type === "badge") {
      await badge(tabId, String(message.text || "").slice(0, 3));
      return { ok: true };
    }
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["capture.js"],
    });
    return { ok: true };
  })().then(respond, (error) =>
    respond({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    }),
  );
  return true;
});
