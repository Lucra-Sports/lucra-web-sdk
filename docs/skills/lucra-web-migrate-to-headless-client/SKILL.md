---
name: lucra-web-migrate-to-headless-client
description: >
  Use to migrate, switch, upgrade, or move a web app from LucraClient to Lucra's preview headless
  client: code that uses LucraClient.initialize, LucraClient.getInstance, client.open,
  client.ready, client.dialog(), client.popup(), client.redirect(), client.api.*, or client.on,
  when the goal is createLucraClient from lucra-web-sdk/headless or the React wrapper
  lucra-web-sdk/react. Covers listing every LucraClient call, checking what has no headless
  equivalent before changing anything, replacing them all in one change, what a rename misses
  (error codes, login checks, unwrapped read results, one change at a time, screens over the
  page, Add Funds in a click, events), and verifying that nothing of LucraClient is left. Not for
  a new headless integration with no LucraClient code: load lucra-web-headless-client for that.
---

# Lucra Web: Migrate from LucraClient to the headless client (preview)

> **Portability:** all relative links in this skill (e.g. `../../3.0_headless_client.md`) resolve
> against the `docs/` folder of the public repo `https://github.com/Lucra-Sports/lucra-web-sdk`,
> at the tag or commit you install the SDK from. If this file is not sitting inside that docs
> folder (e.g. it was installed as a standalone agent skill), clone the public repo (shallow is
> fine) and resolve links there. Use only these published docs, never private Lucra checkouts
> that may exist elsewhere on the machine.

Load `lucra-web-headless-client` too, and `lucra-web-react` when the app uses React. Each rename
is a row of [Coming from LucraClient](../../3.0_headless_client.md#coming-from-lucraclient). This
skill gives the order of work and what a rename alone gets wrong.

## Before you start

- The headless client is a preview: its API can still change.
- Pick the `lucra-web-sdk` tag to move to: v1.26.0 or later, ideally the latest release. Read
  the [changelog](../../CHANGELOG.md) between the app's tag and that one, for what it needs from
  the Lucra environment and for changes to types the app still uses.
- `lucra-web-sdk/react` needs React 19 or later. On older React, use `lucra-web-sdk/headless`
  and follow section 8 of `lucra-web-headless-client`.
- Keep the config values the app already uses: `apiKey`, `tenantId`, `env`, `locationId`, and
  `autoJoin` mean the same thing. The `apiKey` stays the web key `LucraClient` used: never put a
  server key in client code.

## Step 1: list every LucraClient use

Find the names the app gives the client: the variable that holds `LucraClient.initialize(...)`,
every `LucraClient.getInstance()`, and any module or wrapper that passes it around. Look inside
wrappers too: their callers may never touch the client directly, so grep every name a wrapper
exports. Follow every handle a call returns or a callback receives, such as
`const dialog = open(...)` or `(c) => c.dialog()`. Then list every use of those names, and the
error checks that only matter for `LucraClient`:

```sh
# Use the app's own source folders in place of src.
grep -rnE "lucra-web-sdk|\bLucraClient\b|getInstance|ui_tournament_details" src
grep -rnE "\bclient\.[A-Za-z]+" src   # repeat for each name the client has in this app
grep -rnE "LucraApiError|LucraClientNotOpen|LucraUserNotLoggedIn|['\"]Timeout['\"]|Cancelled by|in progress|toastType" src
grep -rnE "instanceof Lucra|\.message *[!=]=|\.message\??\.(includes|startsWith|match)\(" src
```

Read past each hit: a chain split across lines, such as `getInstance()` then
`.popup().deposit()`, shows only its first line. Also note what no grep finds, since step 3
depends on it: an `await` before a deposit, a change started in an effect, the data library's
retry settings, and layout kept free for an embedded Lucra.

For each hit, note the row of
[Coming from LucraClient](../../3.0_headless_client.md#coming-from-lucraclient) it maps to, or
that it has none. The list is also the test plan for step 4.

## Step 2: check what has no equivalent, then ask once

| `LucraClient` | What a host does instead |
| --- | --- |
| Lucra's own home, create matchup, matchup details, and tournament details screens: `home()`, `createMatchup()`, `matchupDetails()`, `tournamentDetails()`, and `deepLink()` on `open()`, `redirect()`, or `dialog()` | Draw those screens yourself with the reads and changes in [Headless client](../../3.0_headless_client.md). A hidden `open(element, undefined, { hidden: true }).home()` only starts Lucra: it becomes `createLucraClient(config)` |
| Navigation: `sendMessage.navigate()`, the `navigationEvent` event, and `redirect()` to a screen in the row above | Nothing. `redirect().profile()`, `.wallet()`, and the other screens with a row in the table become `lucra.present` calls |
| Lucra inside an element of your page: `open(element)` without `{ hidden: true }`, `show()`, `hide()`, `moveTo()` | Nothing embeds Lucra in your page. Screens cover it, or show as a modal or a sheet. A route that embedded profile, wallet, or another `lucra.present` screen can keep it as a screen the route owns: see [Screens](#screens) |
| Share links: `setMatchupDeepLinkHandler()`, the `deepLink` event, `sendMessage.deepLinkResponse()` | A headless create makes no Lucra invite link. Share your own link with the `matchupId`, as in the [end to end flow](../../2.2_gyp_headless.md#end-to-end-flow), and load it with `lucra.matchups.get()` or `watch()` |
| Closing the Add Funds window from your app: `close()` on the popup from `popup().deposit()` | Nothing. `lucra.present.dismiss()` does not close it |

Then ask the user once, before you edit anything. Show them together:

- Whether their Lucra contact confirmed that their Lucra environment supports the headless
  client, and what the target tag needs from it, from the changelog.
- The step 1 list, with the row each use maps to.
- Each use from the table above, with what a host does instead. They decide: build the
  replacement, drop the feature, or keep the whole app on `LucraClient` for now. The two clients
  cannot share a page, and nothing in the SDK stops you from creating both. Do not invent
  workarounds the docs do not describe.
- If the app showed Lucra inside its own layout, how screens should show now: `"fullScreen"` (the
  default), `"modal"`, or `"sheet"`. In every mode the dimmed page takes no clicks, so the app's
  own navigation is out of reach while a screen shows. See
  [As a modal or a sheet](../../3.0_headless_client.md#as-a-modal-or-a-sheet).
- Which routes own a screen, such as a login or profile route, and where each goes when its
  screen closes.
- If the app sends logged out users to its own login route: keep that, or let
  `lucra.withRemediation()` log them in where they are. See [Changes](#changes).
- If the app relied on Lucra's create screen to pick a tenant reward
  (`sendMessage.availableRewards()`), that it now needs its own reward picker.

Do not start step 3 until they answer.

## Step 3: replace everything in one change

Remove every `LucraClient` call in the same change that adds the headless client: the app does
not work halfway. Work through the areas below in order.

### Client module

- Pin the tag you picked in [Before you start](#before-you-start):
  `"lucra-web-sdk": "github:Lucra-Sports/lucra-web-sdk#<tag>"`.
- Create the client once with `createLucraClient(config)` at module scope, and export it. Never
  create it during render or in an effect. Import that module where the app called
  `LucraClient.getInstance()`.
- `createLucraClient` throws `INVALID_CONFIG` at once for a missing `apiKey`, `tenantId`, or
  `env`, or an `env`, `tenantId`, or `presentation` it cannot use. At module scope that stops
  the whole app: a blank page, with the reason in the console. A new checkout or worktree often
  lacks the env file the config reads.
- Delete the host element, the hidden mount, and every `await client.ready`. The client adds its
  own hidden frame, and calls wait for Lucra on their own.
- Import from `lucra-web-sdk/headless`, or everything from `lucra-web-sdk/react` in React (React
  Server Components code keeps `/headless`), never from `lucra-web-sdk` or `lucra-web-sdk/types`.
  TypeScript flags old type names. For example `SDKLucraUser` is `LucraUser`,
  `LucraClientConstructor` is `LucraClientConfig`, and `LucraPopupResult` is
  `LucraAddFundsResult`.
- React: wrap the app in `<LucraProvider client={lucra}>`.
- `lucra.destroy()` does not sign the user out. Call `lucra.auth.logout()` when your user signs
  out of your app.

### Errors

Do this before the calls, since every call site's `catch` changes. Old checks still compile and
never match. Replace every one from the step 1 list with `isLucraError(error)` and `error.code`.

| Before | After |
| --- | --- |
| The `"Timeout"` string | `TIMEOUT`, or `CONNECTION_RESET` when Lucra restarted during the call: show the old timeout text for both. Branch on `outcomeUnknown`, not the code |
| A `"Cancelled by ..."` string | For a change, `IN_PROGRESS`, with the roles reversed: the new call rejects and the first keeps running. Code that ignored the old string as harmless would now drop the user's latest action. For a replaced watch, `CANCELLED` |
| `NOT_ALLOWED` with "Another ... request is already in progress" | `IN_PROGRESS` |
| `LucraApiError` and `LucraApiErrorCode` members | `error.code`, the same strings, for example `"INSUFFICIENT_FUNDS"`. Key a map by `LucraErrorCode`, a const and type from the same import: `LucraErrorCode.INSUFFICIENT_FUNDS`. Type it `Partial<Record<LucraErrorCode, T>>`: it will not list every code |
| `LucraClientNotOpen` | Nothing: there is no open step. Connection problems are `CONNECTION_FAILED`, `CONNECTION_TIMEOUT`, and `CONNECTION_RESET`. Where the app read "closed while the request was pending" as "may have gone through", check `outcomeUnknown` |
| An `API_ERROR` saying the matchup was not found | `NOT_FOUND` |

### Auth

- `ready` was also the app's login check. Use `await lucra.auth.isLoggedIn()`. Only `false`
  means logged out. A rejection, such as `CONNECTION_FAILED`, `CONNECTION_TIMEOUT`, or
  `TIMEOUT`, means the login is unknown: show an error with a retry, not the login screen.
- In a router guard, redirect to login only on `false`. Let a rejection reach the route's error
  UI, and give every guarded route an error component with a retry.
- `lucra.auth.getState().user` (`useLucraAuth()` in React) can be `null` for a moment after
  `"loggedIn"`.
- Load user data when the status turns `"loggedIn"`, and again when the user changes (below),
  from `lucra.auth.subscribe()`, not once at startup. A startup read made while logged out
  rejects, and nothing runs it again after a login.
- Drop the previous user's cached data on a logout or a user switch, or the next user sees it.
  In `lucra.auth.subscribe()`, skip `"loading"`, which a Lucra restart passes through. Clear on
  `"loggedOut"`, and when the user differs from the last one: a different `user.id`, or any new
  user object without an `id`, as the SDK counts it. The user can change while the status stays
  `"loggedIn"`. A logout inside the profile screen arrives the same way.
- A read already sent can answer after that clear, with the previous user's data. Count your
  clears, note the count when a read starts, and drop its answer if a clear came since.
- If Lucra cannot connect, the status stays `"loading"` forever. `await lucra.whenConnected()`
  rejects with the reason.
- `lucra.auth.updateUser()` rejects with `NOT_LOGGED_IN` unless the status is already
  `"loggedIn"`. Call it only then.

### Reads

- `lucra.tournaments.list()`, `.get()`, `.leaderboard()`, and `lucra.achievements.list()` return
  the value itself, not `{ tournaments }`, `{ tournament }`, `{ ui_tournament_details }`, or
  `{ achievements }`. `get()` and `leaderboard()` can resolve `null`. TypeScript flags the old
  destructuring. In plain JavaScript it gives `undefined`, or throws a `TypeError` when the call
  resolves `null`.
- A read that needs a login used to resolve empty when nobody was logged in. It now rejects with
  `NOT_LOGGED_IN`.
- A loader that awaits a Lucra read holds navigation until it settles: up to 30 seconds to
  connect, then 15 for the answer, plus, for a read that needs a login, however long
  `"loading"` lasts. Start the read without awaiting it, or give the route a pending UI. Either
  way, whatever shows the read needs an error UI with a retry: log `error.code` there. The SDK
  already sends a read again once if Lucra restarts, so do not add your data library's
  automatic retries on top.

### Changes

- One change at a time, across `tournaments.join()`, `tournaments.autoJoin()`,
  `matchups.create()`, `.accept()`, `.cancel()`, and the claims. A second one rejects with
  `IN_PROGRESS` and sends nothing. Per feature pending flags are not enough: they update after a
  render, so a fast second click, or a click on another feature's button, calls one, which
  rejects with `IN_PROGRESS` beside the first one's success. Keep one guard for every change
  button and `present.minigame()`: check and set it in the click before the call, in a ref or
  variable, since state lands too late. Clear it when the call settles, and disable those
  buttons meanwhile.
- Every change rejects with `SCREEN_OPEN` from the moment a `lucra.present` call starts until it
  settles, even before anything shows. That includes `present.minigame()`. A pending
  `addFunds()` does not cause `SCREEN_OPEN`.
- Start changes from event handlers, not effects. An effect that runs twice gets `IN_PROGRESS`.
- For changes the user starts, replace hand written "show the KYC, demographics, or location
  dialog" handling with `lucra.withRemediation(() => lucra.tournaments.join(id))`. Put exactly
  one Lucra call inside: everything in it may run again. Close your own modal before you call
  it: a Lucra screen under your modal cannot be reached. It does not handle
  `INSUFFICIENT_FUNDS`: that still rejects.
- A click while logged out follows the step 2 answer:
  - Login in place: `withRemediation()` shows Lucra's login, then runs the change. It takes no
    `presentation`: its screens use the client's.
  - The app's own login route: check in the click. In a handler that may call `addFunds()`,
    keep that call first. On `"loggedOut"`, go to that route. On `"loading"`, set the guard,
    then `await lucra.auth.isLoggedIn()`: go there on `false`, and on a rejection show an error
    with a retry. A change started during `"loading"` waits, and `withRemediation()` would then
    show Lucra's login in place and run the change.
- `outcomeUnknown: true` means the change may have gone through. Never retry it automatically.
  Read back, or ask the user: a second create makes a second matchup with a second buy in. The
  docs name no read back for `tournaments.join()`: ask the user.
- Free for all: `lucra.matchups.accept(id)` with no `groupId`. Any `groupId`, even `""`, joins
  as a versus side.
- `sendMessage.availableRewards()` fed Lucra's create screen. Your own reward picker now passes
  the reward to `lucra.matchups.create()` as a `TENANT_REWARD` stake.

### Screens

- Every screen except `login()` needs a logged in user and rejects with `NOT_LOGGED_IN`
  otherwise. Lucra no longer shows its own login first.
- The `kycComplete`, `demographicComplete`, and `locationGranted` listeners become the call's
  `"completed"` result. For `kyc()` and `demographics()`, `"completed"` does not mean the user
  passed. Retry the change that needed it to find out.
- No global `exitLucra`: handle `{ status: "dismissed", reason: "exit" }` where each screen is
  shown.
- `login()` takes `phoneNumber` only as exactly 10 digits. Leave it out when you have none: `""`
  rejects with `INVALID_ARGUMENT`. No other screen takes a phone number.
- Keep the login button disabled until `login()` settles. A second call with no `phoneNumber`
  or the same one joins the login on show, but a different `phoneNumber` reloads Lucra's login
  page and loses the sign in. Create the client once and never destroy it while the user logs
  in: see [Keep the Lucra frame while the user logs in](../../3.0_headless_client.md#keep-the-lucra-frame-while-the-user-logs-in).
- Nothing shows while Lucra connects or loads a screen. Show your own loading UI until
  `lucra.present.getState().screen` (`useLucraPresentState()` in React) names that screen.
- Give every screen a way out. Escape and a click on the dimmed page no longer close one, and
  assume any screen may lack Lucra's exit control: that depends on the Lucra environment, not
  the SDK version.
  - A screen a route owns: tie it to the route with the call's `signal`, or with
    `useLucraScreen(screen, { onClose, onError })` in React, always with `onError`. Leaving the
    route closes it. Mount one `useLucraScreen` at a time.
  - The route renders nothing once its screen closes, so navigate in `onClose` and `onError`,
    with `replace`. After a push, Back returns to the login route, whose `login()` completes at
    once and sends the user forward.
  - Accept only in-app return paths, never the login route itself: `useLucraScreen` does not
    show the screen again when only the search changes, so nothing would show. An unchecked path
    can also send the user to another site.
  - A screen opened from a click, such as the wallet or a minigame: pass the call a `signal` and
    abort it when the route changes. A signal ends only its own call, so a late abort is safe.
  - The fix screens `withRemediation()` shows take no `signal`. While a change is in flight (the
    guard in [Changes](#changes)), call `lucra.present.dismiss()` as the URL starts to change,
    before the next route renders: `dismiss()` closes whatever shows, even a screen still
    waiting to show. With TanStack Router, do it in `router.subscribe("onBeforeNavigate", ...)`
    when `event.hrefChanged`: the event also fires on `router.invalidate()`. Elsewhere, dismiss
    where your code navigates, and in a `popstate` listener for Back. The dismissed fix makes
    `withRemediation()` reject, so the change does not run again. Its error handling still runs.
    A change still waiting on Lucra has no fix on show yet, so that dismiss misses it, and its
    fix can then show on the next route and run the change again. Note the route in the click,
    and inside the call, throw before the Lucra call when the user has left it: the change does
    not run again, though its fix can still show once. Ignore that error where you catch it.

### Add Funds

- `popup().deposit()` and the deprecated `deposit()` on `open()`, `redirect()`, or `dialog()`
  become `lucra.present.addFunds()`. Call it first in a click handler, with no `await` before it,
  or it rejects with `POPUP_BLOCKED`. The deprecated routes did not need a click, so move those
  calls into one.
- If the handler awaited a login or funds check before the deposit, decide from
  `lucra.auth.getState()` instead, with no `await`. Enable Add Funds only while the status is
  `"loggedIn"`: `addFunds()` rejects with `NOT_LOGGED_IN` when logged out, and during
  `"loading"` it opens the window before anyone knows who is logged in. When logged out, show
  `lucra.present.login()` or the app's login route, and let the user click Add Funds again after
  it. `user` can be `null` and `balance` can be missing: when the balance is unknown, start the
  change instead, with the login check in [Changes](#changes), and offer Add Funds for a new
  click if it rejects with `INSUFFICIENT_FUNDS`.
- `onClose(result)` becomes the promise's result. `status` is `"completed"`, `"failed"`,
  `"dismissed"`, or `"alreadyOpen"`, and only `"completed"` and `"failed"` carry a `message`.
  Show your success message only for `"completed"`, and `message` only as text, never as HTML.

### Live matchups

- Watch one matchup at a time, never one per list item, with one listener. A watch on another
  matchup ends the first with `CANCELLED`. A second listener on the same matchup gets the
  watch's last update at once, which can be older than a refetch and overwrite it.
- Key your cache by the id you passed, and refetch or invalidate it by that id:
  `details.matchup.id` can differ.
- Refetch the matchup after `accept()` or `cancel()` settles, whether it succeeded or failed: no
  API says whether the watch is still live. After `outcomeUnknown: true`, the change can still
  land after that refetch: read again later, or ask the user, and never repeat it on your own.

### Events

- `lucra.on` takes only the events listed under
  [Events](../../3.0_headless_client.md#events). A listener for any other `LucraClient` event
  name never fires, and in plain JavaScript raises no error. Each of those events maps to a row
  of the table.
- `lucra.on` never reports the answer to your own call. Use the promise your call returns.

## Step 4: verify

- Search again. Rerun the step 1 per-name grep with the client's old names, and these:

  ```sh
  grep -rnE "\bLucraClient\b|getInstance|from ['\"]lucra-web-sdk(/types)?['\"]|\.api\.|\.ready\b|sendMessage|isInitialized|setMatchupDeepLinkHandler|minigamesTrigger|toastType|LucraApiError|LucraUserNotLoggedIn|LucraClientNotOpen|['\"]Timeout['\"]|Cancelled by" src
  grep -rnE "\.(dialog|popup|redirect|moveTo)\(|['\"](exitLucra|loginSuccess|logoutComplete|userInfo|initialized|kycComplete|demographicComplete|locationGranted|matchupDetailsUpdated|deepLink|navigationEvent)['\"]" src
  ```

  Review each `.close()`, `.show()`, `.hide()`, and `.off()` on a Lucra object by hand. Hits from
  other libraries are fine. Also look for the old host element's id in markup and styles.
- Type check, lint, build, and run the app's tests.
- Restart the dev server with its dependency cache cleared (for Vite, `--force`), or it may serve
  the old build.
- A human runs every flow from the step 1 list in a real browser: reads before login, login, each
  screen and how it closes, Back from each screen, one change of each kind, Add Funds, a live
  matchup, and logout followed by a login as another user. Agents cannot drive the cross-origin
  Lucra frame, so ask the user to run them and report back.

## Reference

- [Coming from LucraClient](../../3.0_headless_client.md#coming-from-lucraclient)
- [Headless client (preview)](../../3.0_headless_client.md)
- [React (preview)](../../3.1_headless_react.md)
- [Limits of the preview](../../3.0_headless_client.md#limits-of-the-preview)
- [Changelog](../../CHANGELOG.md)
