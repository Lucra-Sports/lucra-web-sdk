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

- The headless client is a preview: its API can still change. Ask the user to confirm with their
  Lucra contact that their Lucra environment supports it.
- Pin `lucra-web-sdk` to v1.26.0 or later, ideally the latest release tag:
  `"lucra-web-sdk": "github:Lucra-Sports/lucra-web-sdk#<tag>"`. Read the
  [changelog](../../CHANGELOG.md) between the app's tag and the new one.
- `lucra-web-sdk/react` needs React 19 or later. On older React, use `lucra-web-sdk/headless`
  and follow section 8 of `lucra-web-headless-client`.
- Keep the config values the app already uses: `apiKey`, `tenantId`, `env`, `locationId`, and
  `autoJoin` mean the same thing. The `apiKey` stays the web key `LucraClient` used: never put a
  server key in client code.

## Step 1: list every LucraClient use

Find the names the app gives the client: the variable that holds `LucraClient.initialize(...)`,
every `LucraClient.getInstance()`, and any module or wrapper that passes it around. Look inside
wrappers too: their callers may never touch the client directly. Then list every use of those
names, and the error checks that only matter for `LucraClient`:

```sh
# Use the app's own source folders in place of src.
grep -rnE "lucra-web-sdk|\bLucraClient\b|getInstance" src
grep -rnE "\bclient\.[A-Za-z]+" src   # repeat for each name the client has in this app
grep -rnE "LucraApiError|LucraClientNotOpen|LucraUserNotLoggedIn|['\"]Timeout['\"]|Cancelled by|in progress|toastType" src
```

For each hit, note the row of
[Coming from LucraClient](../../3.0_headless_client.md#coming-from-lucraclient) it maps to, or
that it has none. The list is also the test plan for step 4.

## Step 2: check what has no equivalent, then ask once

| `LucraClient` | What a host does instead |
| --- | --- |
| Lucra's own home, create matchup, matchup details, and tournament details screens: `home()`, `createMatchup()`, `matchupDetails()`, `tournamentDetails()`, and `deepLink()` on `open()`, `redirect()`, or `dialog()` | Draw those screens yourself with the reads and changes in [Headless client](../../3.0_headless_client.md) |
| Navigation: `sendMessage.navigate()`, the `navigationEvent` event, and `redirect()` to a screen in the row above | Nothing. `redirect().profile()`, `.wallet()`, and the other screens with a row in the table become `lucra.present` calls |
| Lucra inside an element of your page: `open(element)` without `{ hidden: true }`, `show()`, `hide()`, `moveTo()` | Nothing embeds Lucra in your page. Screens cover it, or show as a modal or a sheet |
| Share links: `setMatchupDeepLinkHandler()`, the `deepLink` event, `sendMessage.deepLinkResponse()` | A headless create makes no Lucra invite link. Share your own link with the `matchupId`, as in the [end to end flow](../../2.2_gyp_headless.md#end-to-end-flow), and load it with `lucra.matchups.get()` or `watch()` |
| Closing the Add Funds window from your app: `close()` on the popup from `popup().deposit()` | Nothing. `lucra.present.dismiss()` does not close it |

Then ask the user once, before you edit anything. Show them together:

- The step 1 list, with the row each use maps to.
- Each use from the table above, with what a host does instead. They decide: build the
  replacement, drop the feature, or keep the whole app on `LucraClient` for now. The two clients
  cannot share a page, and nothing in the SDK stops you from creating both. Do not invent
  workarounds the docs do not describe.
- If the app showed Lucra inside its own layout, how screens should show now: `"fullScreen"` (the
  default), `"modal"`, or `"sheet"`. See
  [As a modal or a sheet](../../3.0_headless_client.md#as-a-modal-or-a-sheet).
- If the app relied on Lucra's create screen to pick a tenant reward
  (`sendMessage.availableRewards()`), that it now needs its own reward picker.

Do not start step 3 until they answer.

## Step 3: replace everything in one change

Remove every `LucraClient` call in the same change that adds the headless client: the app does
not work halfway. Work through the areas below in order.

### Client module

- Create the client once with `createLucraClient(config)` at module scope, and export it. Never
  create it during render or in an effect. Import that module where the app called
  `LucraClient.getInstance()`.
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
| The `"Timeout"` string | `TIMEOUT`. Check `outcomeUnknown` before you retry |
| A `"Cancelled by ..."` string | For a change, `IN_PROGRESS`, with the roles reversed: the new call rejects and the first keeps running. Code that ignored the old string as harmless would now drop the user's latest action. For a replaced watch, `CANCELLED` |
| `NOT_ALLOWED` with "Another ... request is already in progress" | `IN_PROGRESS` |
| `LucraApiError` and `LucraApiErrorCode` members | `error.code`, the same strings, for example `"INSUFFICIENT_FUNDS"` |
| `LucraClientNotOpen` | Nothing: there is no open step. Connection problems are `CONNECTION_FAILED`, `CONNECTION_TIMEOUT`, and `CONNECTION_RESET` |
| An `API_ERROR` saying the matchup was not found | `NOT_FOUND` |

### Auth

- `ready` was also the app's login check. Use `await lucra.auth.isLoggedIn()`. It can reject:
  `CONNECTION_FAILED` or `CONNECTION_TIMEOUT` means Lucra is unreachable, not that the user is
  logged out. Show an error then, not the login screen, which would fail too.
- `lucra.auth.getState().user` (`useLucraAuth()` in React) can be `null` for a moment after
  `"loggedIn"`.
- Load user data when the status turns `"loggedIn"`, from `lucra.auth.subscribe()`, not once at
  startup. A startup read made while logged out rejects, and nothing runs it again after a login.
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
- A loader that awaits a Lucra read holds navigation until it settles: start the read without
  awaiting it, or render your own loading state. The SDK already sends a read again once if
  Lucra restarts, so do not add your data library's retries on top.

### Changes

- One change at a time, across `tournaments.join()`, `tournaments.autoJoin()`,
  `matchups.create()`, `.accept()`, `.cancel()`, and the claims. A second one rejects with
  `IN_PROGRESS` and sends nothing. Per feature pending flags still work, but expect
  `IN_PROGRESS` while another feature's change runs.
- Every change rejects with `SCREEN_OPEN` from the moment a `lucra.present` call starts until it
  settles, even before anything shows. That includes `present.minigame()`. A pending
  `addFunds()` does not cause `SCREEN_OPEN`.
- Start changes from event handlers, not effects. An effect that runs twice gets `IN_PROGRESS`.
- For changes the user starts, replace hand written "show the KYC, demographics, or location
  dialog" handling with `lucra.withRemediation(() => lucra.tournaments.join(id))`. Put exactly
  one Lucra call inside: everything in it may run again. Close your own modal before you call
  it: a Lucra screen under your modal cannot be reached. It does not handle
  `INSUFFICIENT_FUNDS`: that still rejects.
- `outcomeUnknown: true` means the change may have gone through. Never retry it automatically.
  Read back, or ask the user: a second create makes a second matchup with a second buy in.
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
- Keep the login button disabled until `login()` settles. A second call reloads Lucra's login
  page and loses what the user typed.
- Nothing shows while Lucra connects or loads a screen. Show your own loading UI until
  `lucra.present.getState().screen` (`useLucraPresentState()` in React) names that screen.
- Escape and a click on the dimmed page no longer close a screen, and some screens lack an exit
  control. Tie each screen to its route with the call's `signal`, or with
  `useLucraScreen(screen, { onClose, onError })` in React, always with `onError`. Use
  `lucra.present.dismiss()` only for a screen no route owns: it closes whatever shows, so a
  global dismiss on navigation also closes the screen the new route just opened. Mount one
  `useLucraScreen` at a time.

### Add Funds

- `popup().deposit()` and the deprecated `deposit()` on `open()`, `redirect()`, or `dialog()`
  become `lucra.present.addFunds()`. Call it first in a click handler, with no `await` before it,
  or it rejects with `POPUP_BLOCKED`. The deprecated routes did not need a click, so move those
  calls into one.
- If the handler awaited a login or funds check before the deposit, decide from
  `lucra.auth.getState()` instead, with no `await`. Enable Add Funds only while the status is
  `"loggedIn"`: `addFunds()` rejects with `NOT_LOGGED_IN` when logged out, and during
  `"loading"` it opens the window before anyone knows who is logged in. When logged out, show
  `lucra.present.login()`, and let the user click Add Funds again after it. `user` can be
  `null` and `balance` can be missing: when the balance is unknown, start the change instead,
  and offer Add Funds for a new click if it rejects with `INSUFFICIENT_FUNDS`.
- `onClose(result)` becomes the promise's result. `status` is `"completed"`, `"failed"`,
  `"dismissed"`, or `"alreadyOpen"`, and only `"completed"` and `"failed"` carry a `message`.
  Show your success message only for `"completed"`, and `message` only as text, never as HTML.

### Live matchups

- Watch one matchup at a time, never one per list item. A watch on another matchup ends the
  first with `CANCELLED`.
- Key your cache by the id you passed: `details.matchup.id` can differ.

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
  grep -rnE "\.(dialog|popup|redirect|moveTo|off)\(|['\"](exitLucra|loginSuccess|logoutComplete|userInfo|initialized|kycComplete|demographicComplete|locationGranted|matchupDetailsUpdated|deepLink|navigationEvent)['\"]" src
  ```

  Review each `.close()`, `.show()`, and `.hide()` on a Lucra object by hand. Hits from other
  libraries are fine. Also look for the old host element's id in markup and styles.
- Type check, lint, build, and run the app's tests.
- Restart the dev server with its dependency cache cleared (for Vite, `--force`), or it may serve
  the old build.
- A human runs every flow from the step 1 list in a real browser: reads before login, login, each
  screen and how it closes, one change of each kind, Add Funds, a live matchup, and logout.
  Agents cannot drive the cross-origin Lucra frame, so ask the user to run them and report back.

## Reference

- [Coming from LucraClient](../../3.0_headless_client.md#coming-from-lucraclient)
- [Headless client (preview)](../../3.0_headless_client.md)
- [React (preview)](../../3.1_headless_react.md)
- [Limits of the preview](../../3.0_headless_client.md#limits-of-the-preview)
- [Changelog](../../CHANGELOG.md)
