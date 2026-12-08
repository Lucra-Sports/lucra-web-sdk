import { describe, it, expect, afterEach, mock } from "bun:test";
import { trackPopup, walletOrigin } from "./popup.ts";

const WALLET = "https://wallet.sandbox.lucrasports.com";
const SUCCESS = { type: "lucra-wallet", event: "transaction", action: "DEPOSIT", status: "success" };

type Listener = (event: { source: unknown; origin: string; data: unknown }) => void;

// bun test has no DOM. The fake page keeps the message listeners so a test can
// send an event the way a window would.
function installPage() {
  const listeners = new Set<Listener>();
  const original = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    addEventListener: (type: string, listener: Listener) => {
      if (type === "message") listeners.add(listener);
    },
    removeEventListener: (type: string, listener: Listener) => {
      if (type === "message") listeners.delete(listener);
    },
  };
  return {
    listeners,
    send(source: unknown, origin: string, data: unknown) {
      for (const listener of [...listeners]) listener({ source, origin, data });
    },
    restore() {
      (globalThis as { window?: unknown }).window = original;
    },
  };
}

function fakeWindow() {
  const win = {
    closed: false,
    close: mock(() => {
      win.closed = true;
    }),
  };
  return win;
}

function setup() {
  const page = installPage();
  const win = fakeWindow();
  // A long poll, so only a message or close() ends the popup in these tests.
  const popup = trackPopup(win as unknown as Window, WALLET, 60_000);
  const onClose = mock((_result?: unknown) => {});
  popup.onClose(onClose);
  return { page, win, popup, onClose };
}

describe("walletOrigin", () => {
  it("names the wallet host of each environment", () => {
    expect(walletOrigin("production")).toBe("https://wallet.lucrasports.com");
    expect(walletOrigin("sandbox")).toBe("https://wallet.sandbox.lucrasports.com");
    expect(walletOrigin("staging")).toBe("https://wallet.staging.lucrasports.com");
    expect(walletOrigin("dev1")).toBe("https://wallet.dev1.lucrasports.com");
    expect(walletOrigin("dev2")).toBe("https://wallet.dev2.lucrasports.com");
    expect(walletOrigin("local")).toBe("http://localhost:3005");
  });
});

describe("trackPopup: results from the wallet", () => {
  let restore: (() => void) | undefined;
  afterEach(() => {
    restore?.();
    restore = undefined;
  });

  it("resolves a successful deposit and closes the window", () => {
    const { page, win, onClose } = setup();
    restore = page.restore;

    page.send(win, WALLET, SUCCESS);

    expect(win.close).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({
      toastType: "success",
      message: "Funds deposit successful",
    });
  });

  it("resolves a pending deposit as a success", () => {
    const { page, win, onClose } = setup();
    restore = page.restore;

    page.send(win, WALLET, { ...SUCCESS, status: "pending" });

    expect(win.close).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith({
      toastType: "success",
      message: "Funds deposit pending",
    });
  });

  it("leaves the window open on a failed or canceled deposit", () => {
    const { page, win, onClose } = setup();
    restore = page.restore;

    page.send(win, WALLET, { ...SUCCESS, status: "failed" });
    page.send(win, WALLET, { ...SUCCESS, status: "canceled" });

    expect(win.close).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes with no result on exit and on transactionHistory", () => {
    for (const event of ["exit", "transactionHistory"]) {
      const { page, win, onClose } = setup();

      page.send(win, WALLET, { type: "lucra-wallet", event });

      expect(win.close).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledWith(undefined);
      page.restore();
    }
  });

  it("ignores a message from another window", () => {
    const { page, win, onClose } = setup();
    restore = page.restore;

    page.send(fakeWindow(), WALLET, SUCCESS);
    page.send(null, WALLET, SUCCESS);

    expect(win.close).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("ignores a message from another origin, such as a payment provider page in the same window", () => {
    const { page, win, onClose } = setup();
    restore = page.restore;

    page.send(win, "https://provider.example.com", SUCCESS);
    page.send(win, "https://wallet.lucrasports.com", SUCCESS);
    page.send(win, "https://wallet.sandbox.lucrasports.com.example.com", SUCCESS);

    expect(win.close).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("ignores other shapes", () => {
    const { page, win, onClose } = setup();
    restore = page.restore;

    page.send(win, WALLET, null);
    page.send(win, WALLET, "lucra-wallet");
    page.send(win, WALLET, { type: "LucraPopupMessage", toastType: "success", message: "x" });
    page.send(win, WALLET, { type: "lucra-wallet" });
    page.send(win, WALLET, { type: "lucra-wallet", event: "unknown" });
    page.send(win, WALLET, { ...SUCCESS, action: "WITHDRAWAL" });
    page.send(win, WALLET, { ...SUCCESS, status: "toString" });
    page.send(win, WALLET, { ...SUCCESS, status: undefined });

    expect(win.close).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("stops listening when the popup closes", () => {
    const { page, win, popup, onClose } = setup();
    restore = page.restore;
    expect(page.listeners.size).toBe(1);

    popup.close();

    expect(page.listeners.size).toBe(0);
    page.send(win, WALLET, SUCCESS);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith(undefined);
  });

  it("stops listening when the user closes the window", async () => {
    const page = installPage();
    restore = page.restore;
    const win = fakeWindow();
    trackPopup(win as unknown as Window, WALLET, 5);

    win.closed = true;
    await new Promise((resolve) => setTimeout(resolve, 30));

    expect(page.listeners.size).toBe(0);
  });
});
