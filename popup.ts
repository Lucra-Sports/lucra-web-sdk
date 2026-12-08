import type { LucraEnvironment, LucraPopup, LucraPopupResult } from "./types/types.js";

// Internal handle: LucraPopup plus a resolve() the client calls when the web app
// reports a deposit result, so the result rides along to onClose before close().
export type LucraPopupHandle = LucraPopup & {
  resolve: (result: LucraPopupResult) => void;
};

// Name reused for the popup so a second popup() reuses the same window slot.
const POPUP_WINDOW_NAME = "lucrasports:deposit:popup";
export const POPUP_WIDTH = 430;
export const POPUP_HEIGHT = 800;

// A record, so adding a LucraEnvironment without listing it here fails the build.
const WALLET_ORIGINS: Record<LucraEnvironment, string> = {
  local: "http://localhost:3005",
  dev1: "https://wallet.dev1.lucrasports.com",
  dev2: "https://wallet.dev2.lucrasports.com",
  staging: "https://wallet.staging.lucrasports.com",
  sandbox: "https://wallet.sandbox.lucrasports.com",
  production: "https://wallet.lucrasports.com",
};

// Origin of the Lucra wallet page the Add Funds popup can move to.
export function walletOriginFor(env: LucraEnvironment): string {
  return WALLET_ORIGINS[env];
}

// Query parameters on the Add Funds popup URL. They tell the Lucra app that
// this SDK reads the wallet page's results.
export const WALLET_RESULTS_PARAMS = { walletResults: "1" } as const;

// What the wallet page posts to its opener, and the result each settled deposit
// maps to. The messages match what the Lucra app reports for the same deposit.
const WALLET_MESSAGE_TYPE = "lucra-wallet";
const DEPOSIT_RESULTS = new Map<unknown, string>([
  ["success", "Funds deposit successful"],
  ["pending", "Funds deposit pending"],
]);

// Centered popup window features, mirroring lucra-web-app's openAddFundsPopup.
function popupFeatures(): string {
  const left = window.screenX + (window.innerWidth - POPUP_WIDTH) / 2;
  const top = window.screenY + (window.innerHeight - POPUP_HEIGHT) / 2;
  return `left=${left},top=${top},width=${POPUP_WIDTH},height=${POPUP_HEIGHT},resizable,scrollbars=yes,status=1`;
}

// Opens `url` in a real popup window and returns a handle. The popup
// self-closes when the web app finishes a deposit.
// pollMs is overridable so tests can poll faster than the 500ms default.
export function createPopup(
  url: string,
  walletOrigin: string,
  pollMs = 500
): LucraPopupHandle {
  return trackPopup(openPopupWindow(url), walletOrigin, pollMs);
}

// Opens `url` in the centered popup window. window.open returns null when the
// browser blocks the popup, which happens unless this runs inside a user
// gesture (e.g. a click handler) -- surface that as a clear error rather than
// silently doing nothing.
export function openPopupWindow(url: string): Window {
  const win = window.open(url, POPUP_WINDOW_NAME, popupFeatures());
  if (!win) {
    throw new Error(
      "Unable to open the Lucra popup. Popups must be opened from a user gesture (e.g. a click handler) and may be blocked by the browser."
    );
  }
  return win;
}

// Wraps an open popup window in a handle. Polling window.closed covers the web
// app closing it after a deposit and the user dismissing it.
//
// The Lucra app can replace the popup's page with the wallet page, which then
// reports to this page from `walletOrigin`. Only a message from the tracked
// window counts, and only from that origin: a payment provider's page loads in
// the same window during a card or bank deposit.
export function trackPopup(
  win: Window,
  walletOrigin: string,
  pollMs = 500
): LucraPopupHandle {
  const onCloseCallbacks = new Set<(result?: LucraPopupResult) => void>();
  let closed = false;
  let result: LucraPopupResult | undefined;
  let interval: ReturnType<typeof setInterval> | undefined;

  const popup: LucraPopupHandle = {
    close: () => {
      if (closed) return;
      closed = true;
      if (interval) clearInterval(interval);
      // destroy() can run where the page is already gone.
      if (typeof window !== "undefined") {
        window.removeEventListener("message", onWalletMessage);
      }
      try {
        win.close();
      } catch (e) {
        console.error("Error closing the Lucra popup", e);
      }
      onCloseCallbacks.forEach((callback) => callback(result));
      onCloseCallbacks.clear();
    },
    onClose: (callback: (result?: LucraPopupResult) => void) => {
      onCloseCallbacks.add(callback);
    },
    resolve: (value: LucraPopupResult) => {
      result = value;
      popup.close();
    },
  };

  function onWalletMessage(event: MessageEvent) {
    if (event.source !== win || event.origin !== walletOrigin) return;
    const data = event.data;
    if (!data || typeof data !== "object" || data.type !== WALLET_MESSAGE_TYPE) return;
    if (data.event === "exit" || data.event === "transactionHistory") {
      popup.close();
      return;
    }
    if (data.event !== "transaction" || data.action !== "DEPOSIT") return;
    // A failed or canceled deposit has no entry: the window stays open.
    const message = DEPOSIT_RESULTS.get(data.status);
    if (message) popup.resolve({ toastType: "success", message });
  }
  window.addEventListener("message", onWalletMessage);

  interval = setInterval(() => {
    if (win.closed) popup.close();
  }, pollMs);

  return popup;
}
