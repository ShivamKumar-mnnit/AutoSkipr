// Runs only on YouTube. Detects and clicks the skip-ad button.

let skipAdEnabled = true;

chrome.storage.sync.get({ skipAd: true }, (data) => {
  skipAdEnabled = data.skipAd;
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "SET_SKIP_AD") skipAdEnabled = msg.value;
});

// Known class-name selectors (YouTube rotates these, so we layer fallbacks)
const CLASS_SELECTORS = [
  ".ytp-skip-ad-button",
  ".ytp-ad-skip-button",
  ".ytp-ad-skip-button-modern",
  "[class*='skip-ad']",
  "[class*='skip_ad']",
];

function trySkip() {
  if (!skipAdEnabled) return;

  // 1. Try known class selectors
  for (const sel of CLASS_SELECTORS) {
    const btn = document.querySelector(sel);
    if (btn) { btn.click(); return; }
  }

  // 2. Fallback: search inside the YouTube player for any button/div whose
  //    text or aria-label contains "skip" (case-insensitive).
  //    This survives class-name rotations.
  const player = document.querySelector("#movie_player, .html5-video-player");
  if (!player) return;

  const candidates = player.querySelectorAll(
    'button, [role="button"], div[class*="skip"], span[class*="skip"]'
  );
  for (const el of candidates) {
    const label = (
      el.textContent + " " +
      (el.getAttribute("aria-label") || "")
    ).toLowerCase();
    if (label.includes("skip")) {
      el.click();
      return;
    }
  }
}

// MutationObserver fires immediately when the button enters the DOM
const observer = new MutationObserver(trySkip);
observer.observe(document.documentElement, { childList: true, subtree: true });

// Poll every 300 ms as a safety net
setInterval(trySkip, 300);
