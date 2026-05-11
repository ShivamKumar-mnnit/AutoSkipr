// Runs in MAIN world (page context) at document_start — no CSP restriction applies.
// Overrides the browser Notification API before any page script can call it.

const _origRequest = Notification.requestPermission.bind(Notification);
const _origQuery = navigator.permissions.query.bind(navigator.permissions);

function applyOverride() {
  Notification.requestPermission = function (callback) {
    if (typeof callback === "function") callback("denied");
    return Promise.resolve("denied");
  };
  navigator.permissions.query = function (descriptor) {
    if (descriptor && descriptor.name === "notifications") {
      return Promise.resolve({ state: "denied", onchange: null });
    }
    return _origQuery(descriptor);
  };
}

function removeOverride() {
  Notification.requestPermission = _origRequest;
  navigator.permissions.query = _origQuery;
}

// Apply immediately so no page script sneaks in before the bridge sends state.
applyOverride();

// Receive toggle updates from bridge.js (isolated world → MAIN world via postMessage)
window.addEventListener("message", (e) => {
  if (!e.data || e.data.__autoskipr !== true) return;
  if (e.data.type === "SET_AUTO_DISMISS") {
    e.data.value ? applyOverride() : removeOverride();
  }
});
