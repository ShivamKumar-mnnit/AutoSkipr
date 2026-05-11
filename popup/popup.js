const skipAdToggle = document.getElementById("skipAdToggle");
const autoDismissToggle = document.getElementById("autoDismissToggle");
const statusText = document.getElementById("statusText");

const DEFAULTS = { skipAd: true, autoDismiss: true };

function setStatus(msg, color = "#444") {
  statusText.textContent = msg;
  statusText.style.color = color;
  setTimeout(() => {
    statusText.textContent = "Ready";
    statusText.style.color = "#444";
  }, 1500);
}

// Load saved states from storage
chrome.storage.sync.get(DEFAULTS, (data) => {
  skipAdToggle.checked = data.skipAd;
  autoDismissToggle.checked = data.autoDismiss;
});

// Persist and broadcast on change
skipAdToggle.addEventListener("change", () => {
  const value = skipAdToggle.checked;
  chrome.storage.sync.set({ skipAd: value });
  broadcastToActiveTabs({ type: "SET_SKIP_AD", value });
  setStatus(value ? "Skip Ad enabled" : "Skip Ad disabled", value ? "#1db954" : "#e05252");
});

autoDismissToggle.addEventListener("change", () => {
  const value = autoDismissToggle.checked;
  chrome.storage.sync.set({ autoDismiss: value });
  broadcastToActiveTabs({ type: "SET_AUTO_DISMISS", value });
  setStatus(value ? "Auto Dismiss enabled" : "Auto Dismiss disabled", value ? "#1db954" : "#e05252");
});

function broadcastToActiveTabs(message) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, message).catch(() => {});
    }
  });
}
