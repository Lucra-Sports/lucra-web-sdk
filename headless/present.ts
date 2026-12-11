import {
  LUCRA_POPUP_MESSAGE_TYPE,
  LucraClientMessageType,
  MessageTypeToLucraClient,
  type LucraContentHeightBody,
  type LucraMinigameClosedBody,
  type LucraPresentMinigameBody,
  type LucraPresentMinigameResponse,
  type LucraPresentationBody,
  type LucraPresentationEndedBody,
} from "../types/types.js";
import type { Activity } from "./api.js";
import type { Auth } from "./auth.js";
import { LucraError, LucraErrorCode, invalid, isLucraError } from "./errors.js";
import { createEmitter } from "./events.js";
import { walletOriginFor, WALLET_RESULTS_PARAMS } from "../popup.js";
import {
  PRESENTATIONS,
  PRESENTATION_HINT,
  type Frame,
  type Overlay,
  type Popup,
} from "./frame.js";
import type { Session } from "./session.js";
import type {
  LucraAddFundsResult,
  LucraDismissReason,
  LucraLoginOptions,
  LucraLoginResult,
  LucraMinigameInput,
  LucraMinigameResult,
  LucraPresentOptions,
  LucraPresentResult,
  LucraPresentation,
  LucraUser,
} from "./types.js";
import { HOME_PATH, buildUrl, navigateTarget, type UrlContext } from "./url.js";

export type Present = {
  login(options?: LucraLoginOptions): Promise<LucraLoginResult>;
  addFunds(): Promise<LucraAddFundsResult>;
  minigame(input: LucraMinigameInput): Promise<LucraMinigameResult>;
  demographics(options?: LucraPresentOptions): Promise<LucraPresentResult>;
  kyc(options?: LucraPresentOptions): Promise<LucraPresentResult>;
  locationGrant(options?: LucraPresentOptions): Promise<LucraPresentResult>;
  withdraw(options?: LucraPresentOptions): Promise<LucraPresentResult>;
  profile(options?: LucraPresentOptions): Promise<LucraPresentResult>;
  wallet(options?: LucraPresentOptions): Promise<LucraPresentResult>;
  dismiss(): void;
  // The current state. The same object is returned until something changes.
  getState(): LucraPresentState;
  // Calls the listener now with the current state, then on every change.
  subscribe(listener: (state: LucraPresentState) => void): () => void;
  destroy(): void;
};

// The lucra.present screens that show in the page and need no input, so
// lucra.present[screen]() works for each. Add Funds opens its own window.
export type LucraScreen = Exclude<
  keyof Present,
  "addFunds" | "minigame" | "dismiss" | "getState" | "subscribe" | "destroy"
>;

// The screen on show in the page, or null. A screen still waiting to show,
// and the Add Funds window, are never reported.
export type LucraPresentState = { readonly screen: LucraScreen | "minigame" | null };

type Dismissed = { status: "dismissed"; reason: LucraDismissReason };

type Current = {
  dismiss: (reason: LucraDismissReason) => void;
  // The calls still waiting on the screen. A call with no signal never leaves.
  waiting: number;
  // Set for a login: its phone number and the screen's result, so another
  // login can join it.
  login?: { phoneNumber: string | undefined; result: Promise<unknown> };
};

type Screen<TResult> = {
  name: LucraScreen | "minigame";
  needsLogin: boolean;
  // Resolves with a result to skip the screen entirely, or null to show it.
  skip?: () => Promise<TResult | null>;
  // Loads Lucra's page for the screen. It runs once the waits are over, while
  // nothing shows, and the screen opens once it resolves. Unlike start, a
  // dismissal does not wait for it.
  load?: () => Promise<void>;
  // A change that puts the screen on Lucra's page. It runs once the waits are
  // over, while nothing shows, and the screen opens once it resolves. Dismissed
  // while it runs, the call still waits for it, because it may have changed
  // something. Then it rejects with its error, or resolves dismissed.
  start?: () => Promise<void>;
  // Close with "restarted" when Lucra restarts while the screen shows, because
  // what it shows cannot survive the reload.
  endsOnRestart?: boolean;
  // Tells Lucra which screen to show. Runs once the overlay is visible.
  show?: () => void;
  // The Lucra message that means this screen finished, and the result it gives,
  // or null when the message is for something else.
  completeOn?: LucraClientMessageType;
  completed?: (data: unknown) => TResult | null;
  // Send Lucra back to its blank home route when the screen closes.
  goHomeAfter: boolean;
};

const PHONE_NUMBER = /^[0-9]{10}$/;
const MINIGAME_MODES: readonly unknown[] = ["practice", "1v1", "free_for_all", "tournament"];

const isText = (value: unknown): value is string => typeof value === "string" && value !== "";

// No phone number, or the same one, asks for the same login.
const sameLogin = (phoneNumber: string | undefined, made: { phoneNumber: string | undefined }) =>
  phoneNumber === undefined || phoneNumber === made.phoneNumber;

export function createPresent(options: {
  session: Session;
  auth: Auth;
  frame: Frame;
  urls: UrlContext;
  activity: Activity;
  whenWriteSettled: () => Promise<void>;
  // Sends the minigame start through the one write slot.
  startMinigame: (body: LucraPresentMinigameBody) => Promise<LucraPresentMinigameResponse>;
  // The client's presentation, for calls that pass none.
  presentation: LucraPresentation;
}): Present {
  const { session, auth, frame, urls, activity, whenWriteSettled, startMinigame } = options;
  // The latest screen call, on show or waiting to show.
  let current: Current | null = null;
  // Set while Lucra's page is its login page, with the phone number it was
  // loaded with. A login opens on it as it is: a reload would lose a login the
  // user started there, for example in Auth0's popup, which answers only the
  // page that opened it. `restarting` is true until the restart that loaded
  // it starts.
  let loginPage: { phoneNumber: string | undefined; restarting: boolean } | null = null;
  // The Add Funds window, while it is open.
  let popup: Popup | null = null;
  let destroyed = false;
  let state: LucraPresentState = { screen: null };
  // A game may be on Lucra's page with nothing showing it.
  let gameOutOfSight = false;
  const changes = createEmitter<{ change: LucraPresentState }>();

  const setScreen = (screen: LucraPresentState["screen"]) => {
    if (state.screen === screen) return;
    state = { screen };
    changes.emit("change", state);
  };

  const navigate = (path: string) => {
    // Lucra leaves its login page.
    loginPage = null;
    session.post(MessageTypeToLucraClient.navigate, {
      pathname: navigateTarget(urls, path),
    });
  };

  const goHome = () => {
    if (session.status() === "connected") navigate(HOME_PATH);
  };

  // Sends Lucra home so a game nobody can see does not keep running. Not while
  // a call is current: that call navigates Lucra itself, and a home navigation
  // would land after it. If that call ends without showing, it runs this again.
  const hideGame = () => {
    if (!gameOutOfSight || current || session.status() !== "connected") return;
    gameOutOfSight = false;
    navigate(HOME_PATH);
  };

  // A call waiting on a screen. Its signal ends only its own wait while another
  // call still waits. The last call's signal dismisses the screen, as a lone
  // call's always has.
  const wait = <T>(
    handle: Current,
    result: Promise<T>,
    signal: AbortSignal | undefined
  ): Promise<T | Dismissed> => {
    handle.waiting += 1;
    if (!signal) return result;
    return new Promise((resolve, reject) => {
      const stop = () => signal.removeEventListener("abort", onAbort);
      const onAbort = () => {
        // Once the screen has ended, its result stands.
        if (current !== handle || handle.waiting === 1) {
          handle.dismiss("aborted");
          return;
        }
        handle.waiting -= 1;
        stop();
        resolve({ status: "dismissed", reason: "aborted" });
      };
      signal.addEventListener("abort", onAbort);
      // A state listener may have aborted it while the old screen closed.
      if (signal.aborted) onAbort();
      result.then(
        (value) => {
          stop();
          resolve(value);
        },
        (error: unknown) => {
          stop();
          reject(error);
        }
      );
    });
  };

  const present = <TResult>(
    screen: Screen<TResult>,
    // Only login passes a phone number.
    callOptions: LucraLoginOptions | undefined
  ): Promise<TResult | Dismissed> => {
    const signal = callOptions?.signal;
    const presentation = callOptions?.presentation;
    const phoneNumber = callOptions?.phoneNumber;
    if (destroyed) return Promise.reject(new LucraError(LucraErrorCode.DESTROYED));
    // Checked before anything changes, so a bad value cannot leave a screen
    // marked open. Not instanceof: the signal can come from another window.
    if (
      signal != null &&
      (typeof signal.addEventListener !== "function" ||
        typeof signal.removeEventListener !== "function" ||
        typeof signal.aborted !== "boolean")
    ) {
      return Promise.reject(
        new LucraError(LucraErrorCode.INVALID_ARGUMENT, undefined, {
          hint: "signal must be an AbortSignal.",
        })
      );
    }
    if (presentation !== undefined && !PRESENTATIONS.includes(presentation)) {
      return invalid(PRESENTATION_HINT);
    }
    // Aborted already: show nothing, and leave any screen on show alone.
    if (signal?.aborted) {
      return Promise.resolve({ status: "dismissed", reason: "aborted" });
    }
    // A login while a login is current joins it instead of reloading Lucra
    // under the user, unless it asks for another phone number. Only the latest
    // call is current, so a login that ended or was replaced is never joined.
    const open = screen.name === "login" ? current : null;
    if (open?.login && sameLogin(phoneNumber, open.login)) {
      return wait(open, open.login.result as Promise<TResult | Dismissed>, signal);
    }
    // A new screen replaces the one on show. A loop, because a state listener
    // told the old screen closed may start another screen.
    while (current) current.dismiss("replaced");
    // Set before the first await, so a write started right after is refused.
    activity.screenOpen = true;

    // This call's entry in `current`, set as the call starts below.
    let handle!: Current;
    const result = new Promise<TResult | Dismissed>((resolve, reject) => {
      let overlay: Overlay | null = null;
      let done = false;
      // True while screen.start runs. A dismissal then waits for its answer.
      let starting = false;
      let dismissedWhileStarting: LucraDismissReason | null = null;
      const cleanups: (() => void)[] = [];

      const finish = (
        outcome: { result: TResult | Dismissed } | { error: unknown }
      ) => {
        if (done) return;
        done = true;
        for (const cleanup of cleanups) cleanup();
        if (current === handle) {
          current = null;
          activity.screenOpen = false;
        }
        if (overlay) {
          overlay.close();
          setScreen(null);
          if (screen.goHomeAfter) goHome();
        } else {
          hideGame();
        }
        // Only a dismissal can end the call while it starts. The start's
        // answer settles it.
        if (starting) return;
        if ("error" in outcome) reject(outcome.error);
        else resolve(outcome.result);
      };

      handle = {
        dismiss: (reason: LucraDismissReason) => {
          // The first reason wins.
          if (starting) dismissedWhileStarting ??= reason;
          finish({ result: { status: "dismissed", reason } });
        },
        waiting: 0,
      };
      current = handle;

      (async () => {
        await session.whenConnected();
        if (screen.needsLogin) await auth.whenLoggedIn();
        const skipped = screen.skip ? await screen.skip() : null;
        if (skipped !== null) {
          finish({ result: skipped });
          return;
        }
        // A pending write is navigating Lucra. Showing a screen navigates it too.
        await whenWriteSettled();
        // Dismissed, replaced, or aborted while waiting.
        if (done) return;

        if (screen.load) {
          await screen.load();
          // Dismissed, replaced, or aborted while Lucra loaded.
          if (done) return;
        }

        // The call's own presentation, or the client's.
        const shownAs = presentation ?? options.presentation;
        // Lucra lays the screen out for its presentation. As a sheet it leaves
        // room for the page's bottom inset, measured each time it is sent.
        const tellPresentation = () => {
          const body: LucraPresentationBody = {
            presentation: shownAs,
            screen: screen.name,
            safeAreaInsetBottom: frame.safeAreaInsetBottom(),
          };
          session.post(MessageTypeToLucraClient.presentation, body);
        };

        if (screen.start) {
          // Before Lucra puts the screen on its page.
          tellPresentation();
          starting = true;
          try {
            await screen.start();
          } catch (error) {
            starting = false;
            if (dismissedWhileStarting === null) throw error;
            hideGame();
            reject(error);
            return;
          }
          starting = false;
          const reason = dismissedWhileStarting;
          if (reason !== null) {
            // Lucra put the screen on its page after all, with nothing showing it.
            gameOutOfSight = true;
            hideGame();
            resolve({ status: "dismissed", reason });
            return;
          }
        }

        const opened = frame.openOverlay(shownAs);
        overlay = opened;
        // This screen takes over Lucra's page.
        gameOutOfSight = false;
        setScreen(screen.name);
        // A listener told about the screen may have closed it already.
        if (done) return;
        // The SDK draws no exit. The user leaves with Lucra's own control.
        cleanups.push(
          session.on(LucraClientMessageType.exitLucra, () => handle.dismiss("exit"))
        );
        if (screen.needsLogin) {
          // The user signed out from inside the screen.
          cleanups.push(
            session.on(LucraClientMessageType.logoutComplete, () =>
              handle.dismiss("loggedOut")
            )
          );
        }
        const { completeOn, completed } = screen;
        if (completeOn && completed) {
          cleanups.push(
            session.on(completeOn, (data) => {
              const result = completed(data);
              if (result !== null) finish({ result });
            })
          );
        }
        // Lucra says how the screen ended. A screen with its own completion
        // message keeps taking its result from it, because that result carries
        // data, so here it only exits.
        cleanups.push(
          session.on(LucraClientMessageType.presentationEnded, (data) => {
            const ended = data as Partial<LucraPresentationEndedBody> | null;
            if (ended?.screen !== screen.name) return;
            if (ended.outcome === "exit") handle.dismiss("exit");
            else if (ended.outcome === "completed" && !completeOn) {
              const result = completed?.(data) ?? null;
              if (result !== null) finish({ result });
            }
          })
        );
        // Lucra sends its content's height each time it changes. Only a sheet
        // uses it.
        cleanups.push(
          session.on(LucraClientMessageType.contentHeight, (data) => {
            const height = (data as Partial<LucraContentHeightBody> | null)?.height;
            if (typeof height === "number" && Number.isFinite(height) && height > 0) {
              opened.setContentHeight(height);
            }
          })
        );
        // Lucra forgets the presentation and its exit control each time it
        // restarts.
        const tellLucra = () => {
          tellPresentation();
          session.post(MessageTypeToLucraClient.enableExitLucra, true);
        };
        cleanups.push(session.onConnected(tellLucra));
        tellLucra();
        // Lucra may start over while the screen shows: the page can reload
        // itself. If it cannot start again, the screen will never come back,
        // so close it with the reason. finish does nothing once this screen
        // is done, so a late failure cannot touch it.
        const closeIfLucraFails = () => {
          session.whenConnected().catch((error: unknown) => finish({ error }));
        };
        cleanups.push(
          session.on(LucraClientMessageType.initialized, () => {
            if (screen.endsOnRestart) handle.dismiss("restarted");
            else closeIfLucraFails();
          })
        );
        screen.show?.();
        closeIfLucraFails();
      })().catch((error: unknown) => finish({ error }));
    });
    if (screen.name === "login") handle.login = { phoneNumber, result };
    return wait(handle, result, signal);
  };

  const page =
    (name: LucraScreen, path: string, completeOn?: LucraClientMessageType) =>
    (pageOptions?: LucraPresentOptions): Promise<LucraPresentResult> =>
      present<LucraPresentResult>(
        {
          name,
          needsLogin: true,
          show: () => navigate(path),
          completeOn,
          completed: () => ({ status: "completed" }),
          goHomeAfter: true,
        },
        pageOptions
      );

  // An answer to a start that no longer waits for it, for example after a
  // timeout. The game it started shows nowhere.
  const unsubscribeLateStart = session.on(LucraClientMessageType.presentMinigameResponse, () => {
    gameOutOfSight = true;
    hideGame();
  });

  // Lucra restarting reloads its page, so no game is left on it. The minigame
  // start's catch skips CONNECTION_RESET for the same reason: it runs after
  // this listener and would mark the game again.
  const unsubscribeRestart = session.on(LucraClientMessageType.initialized, () => {
    gameOutOfSight = false;
    // Only the start of login's own restart keeps its page. A reload Lucra
    // makes itself may land elsewhere or drop the login hint, and loses any
    // login in progress anyway.
    if (loginPage?.restarting) loginPage.restarting = false;
    else loginPage = null;
  });

  // Lucra leaves its login page after a login: loginOnly sends it to its blank
  // home route. A logout leaves it too.
  const leaveLoginPage = () => {
    loginPage = null;
  };
  const unsubscribeLoginSuccess = session.on(LucraClientMessageType.loginSuccess, leaveLoginPage);
  const unsubscribeLogout = session.on(LucraClientMessageType.logoutComplete, leaveLoginPage);

  const unsubscribePopup = session.on(LUCRA_POPUP_MESSAGE_TYPE, (data) => {
    const result = data as { toastType?: unknown; message?: unknown } | null;
    if (
      (result?.toastType === "success" || result?.toastType === "error") &&
      typeof result.message === "string"
    ) {
      popup?.resolve({ toastType: result.toastType, message: result.message });
    }
  });

  return {
    login(loginOptions) {
      const phoneNumber = loginOptions?.phoneNumber;
      if (phoneNumber !== undefined && !PHONE_NUMBER.test(phoneNumber)) {
        return Promise.reject(
          new LucraError(LucraErrorCode.INVALID_ARGUMENT, "The phone number must be 10 digits", {
            hint: "phoneNumber must be exactly 10 digits. Omit it when you have none.",
          })
        );
      }
      return present<LucraLoginResult>({
        name: "login",
        needsLogin: false,
        // Already logged in: there is nothing to show.
        skip: async () => {
          try {
            await auth.whenLoggedIn();
          } catch (error) {
            if (isLucraError(error) && error.code === LucraErrorCode.NOT_LOGGED_IN) {
              return null;
            }
            throw error;
          }
          return {
            status: "completed",
            user: (auth.getState().user ?? {}) as LucraUser,
          };
        },
        // Restarts Lucra at its login page. The screen opens once Lucra has
        // started there, so the user never sees the page reload. `loginOnly`
        // makes it return to its blank home route after the login instead of
        // its own home screen. Skips the restart while Lucra is still on that page.
        load: () => {
          if (loginPage && sameLogin(phoneNumber, loginPage)) return session.whenConnected();
          session.restart(
            buildUrl(urls, "", {
              login: "true",
              loginOnly: "true",
              loginHint: phoneNumber,
            })
          );
          loginPage = { phoneNumber, restarting: true };
          // A page that never started holds no login, so the next login
          // loads it again instead of waiting on it.
          return session.whenConnected().catch((error: unknown) => {
            loginPage = null;
            throw error;
          });
        },
        completeOn: LucraClientMessageType.loginSuccess,
        completed: (data) => ({
          status: "completed",
          user: (data ?? {}) as LucraUser,
        }),
        goHomeAfter: false,
      }, loginOptions);
    },

    addFunds() {
      // No await before the popup opens: the browser only allows a popup
      // during the click that asked for it.
      if (destroyed) return Promise.reject(new LucraError(LucraErrorCode.DESTROYED));
      if (session.status() === "failed" || session.status() === "destroyed") {
        // Always rejects here, with CONNECTION_FAILED, UNSUPPORTED_ENVIRONMENT,
        // or DESTROYED, so the .then never runs.
        return session.whenConnected().then(() => ({ status: "dismissed" as const }));
      }
      if (auth.getState().status === "loggedOut") {
        return Promise.reject(new LucraError(LucraErrorCode.NOT_LOGGED_IN));
      }
      // The window is already open. Bring it forward instead of opening another:
      // closing it and opening another right away can hand back the window that
      // is closing. The first call alone reports the deposit. A window the user
      // closed since the last poll is not open: focus() closes its handle, which
      // ends the first call, and a new window opens below.
      if (popup?.focus()) return Promise.resolve({ status: "alreadyOpen" });
      let handle: Popup;
      try {
        handle = frame.openPopup(
          buildUrl(urls, "app/add-funds", WALLET_RESULTS_PARAMS),
          walletOriginFor(urls.config.env)
        );
      } catch (cause) {
        return Promise.reject(
          new LucraError(LucraErrorCode.POPUP_BLOCKED, undefined, { cause })
        );
      }
      const result = new Promise<LucraAddFundsResult>((resolve) => {
        handle.onClose((closed) => {
          if (popup === handle) popup = null;
          if (!closed) resolve({ status: "dismissed" });
          else if (closed.toastType === "success") {
            resolve({ status: "completed", message: closed.message });
          } else {
            resolve({ status: "failed", message: closed.message });
          }
        });
      });
      popup = handle;
      return result;
    },

    minigame(input) {
      // Checked before anything changes, so a bad value leaves the screen on
      // show alone. The signal and presentation are checked with the other screens'.
      if (typeof input !== "object" || input === null) {
        return invalid("lucra.present.minigame() takes { gameId, mode }.");
      }
      const { gameId, mode, amount, matchupId, joinCode, signal, presentation } = input;
      if (!isText(gameId)) return invalid("gameId must be a non empty string.");
      if (!MINIGAME_MODES.includes(mode)) {
        return invalid('mode must be "practice", "1v1", "free_for_all", or "tournament".');
      }
      if (
        amount !== undefined &&
        !(typeof amount === "number" && Number.isFinite(amount) && amount >= 0)
      ) {
        return invalid("amount must be a number of 0 or more. Leave it out for practice.");
      }
      if (matchupId !== undefined && !isText(matchupId)) {
        return invalid("matchupId must be a non empty string. Leave it out when you have none.");
      }
      if (mode === "tournament" && matchupId === undefined) {
        return invalid("matchupId is required for tournament mode. It must be the tournament id.");
      }
      if (mode !== "tournament" && matchupId !== undefined) {
        return invalid('matchupId is only for mode "tournament". Leave it out for other modes.');
      }
      if (joinCode !== undefined && typeof joinCode !== "string") {
        return invalid("joinCode must be a string.");
      }
      if (mode !== "tournament" && joinCode !== undefined) {
        return invalid('joinCode is only for mode "tournament". Leave it out for other modes.');
      }
      // Only the fields given. The signal and presentation are not part of it.
      const body: LucraPresentMinigameBody = { gameId, mode };
      if (amount !== undefined) body.amount = amount;
      if (matchupId !== undefined) body.matchupId = matchupId;
      if (joinCode !== undefined) body.joinCode = joinCode;

      let started: LucraPresentMinigameResponse | undefined;
      return present<Extract<LucraMinigameResult, { status: "completed" }>>(
        {
          name: "minigame",
          needsLogin: true,
          // Lucra starts the session and puts the game on its page.
          start: async () => {
            try {
              const answer = (await startMinigame(body)) as Partial<LucraPresentMinigameResponse> | null;
              if (!isText(answer?.sessionId)) {
                throw new LucraError(LucraErrorCode.API_ERROR, undefined, {
                  outcomeUnknown: true,
                  hint: "Lucra's answer had no sessionId. Read lucra.matchups.list() before you try again.",
                });
              }
              started = {
                sessionId: answer.sessionId,
                matchupId: isText(answer.matchupId) ? answer.matchupId : null,
              };
            } catch (error) {
              // The game may be on Lucra's page all the same. Not after a
              // restart: the reload took it.
              if (
                isLucraError(error) &&
                error.outcomeUnknown &&
                error.code !== LucraErrorCode.CONNECTION_RESET
              ) {
                gameOutOfSight = true;
              }
              throw error;
            }
          },
          endsOnRestart: true,
          completeOn: LucraClientMessageType.minigameClosed,
          completed: (data) => {
            const sessionId = (data as Partial<LucraMinigameClosedBody> | null)?.sessionId;
            if (!started || sessionId !== started.sessionId) return null;
            return { status: "completed", sessionId, matchupId: started.matchupId };
          },
          // So the game does not keep running out of sight.
          goHomeAfter: true,
        },
        { signal, presentation }
      ).then((result): LucraMinigameResult => {
        if (result.status === "completed") return result;
        return {
          ...result,
          sessionId: started?.sessionId ?? null,
          matchupId: started?.matchupId ?? null,
        };
      });
    },

    demographics: page(
      "demographics",
      "app/demographicform",
      LucraClientMessageType.demographicComplete
    ),
    kyc: page("kyc", "app/kyc", LucraClientMessageType.kycComplete),
    locationGrant: page(
      "locationGrant",
      "app/location-grant",
      LucraClientMessageType.locationGranted
    ),
    withdraw: page("withdraw", "app/withdraw-funds"),
    profile: page("profile", "app/profile"),
    wallet: page("wallet", "app/wallet"),

    dismiss() {
      current?.dismiss("dismissed");
    },

    getState: () => state,

    subscribe(listener) {
      // Always the current state: a listener can change it while others are
      // still being told about the change before.
      const unsubscribe = changes.on("change", () => listener(state));
      try {
        listener(state);
      } catch (e) {
        console.error("Lucra present listener threw an error", e);
      }
      return unsubscribe;
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      // Closing the screen on show takes the state back to null first.
      current?.dismiss("destroyed");
      popup?.close();
      unsubscribePopup();
      unsubscribeLateStart();
      unsubscribeRestart();
      unsubscribeLoginSuccess();
      unsubscribeLogout();
      changes.clear();
    },
  };
}
