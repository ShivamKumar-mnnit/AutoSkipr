// AutoSkipr service worker
// Injects the content script into existing YouTube tabs when the extension
// is first installed or updated, so users don't need to reload the page.

chrome.runtime.onInstalled.addListener(async () => {
  const tabs = await chrome.tabs.query({
    url: ["https://www.youtube.com/*", "https://m.youtube.com/*"],
  });

  for (const tab of tabs) {
    if (!tab.id) continue;
    chrome.scripting
      .executeScript({ target: { tabId: tab.id }, files: ["content/content.js"] })
      .catch(() => {});
  }
});
