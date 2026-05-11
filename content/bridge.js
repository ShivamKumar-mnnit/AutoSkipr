// Isolated world — has access to chrome APIs.
// Reads storage and relays toggle state to the MAIN world (notification_override.js)
// via window.postMessage, and to youtube.js via chrome.runtime messages.

const DEFAULTS = { skipAd: true, autoDismiss: true };

function relay(type, value) {
  window.postMessage({ __autoskipr: true, type, value }, "*");
}

// Send initial state to MAIN world once storage is read
chrome.storage.sync.get(DEFAULTS, (data) => {
  relay("SET_AUTO_DISMISS", data.autoDismiss);
  relay("SET_SKIP_AD", data.skipAd);
});

// Forward real-time popup messages to the MAIN world
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "SET_AUTO_DISMISS" || msg.type === "SET_SKIP_AD") {
    relay(msg.type, msg.value);
  }
});
