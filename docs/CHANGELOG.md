# CHANGELOG

## [v1.33.0]

### Added

- **Preview:** the `presentation` message carries `screen`, the screen on show: the name of its `lucra.present` method, or `"minigame"`. New optional field `LucraPresentationBody.screen` and new type `LucraPresentationScreen`. A Lucra that does not read it is unaffected.
- **Preview:** new message type `presentationEnded`, which Lucra sends to say how the screen on show ended, and new type `LucraPresentationEndedBody` (`{ screen, outcome }`). The headless client ignores one for another screen. With `outcome: "exit"`, the screen closes as it does with Lucra's exit control, `{ status: "dismissed", reason: "exit" }`. With `outcome: "completed"`, `lucra.present.withdraw()`, `profile()`, and `wallet()` resolve `{ status: "completed" }`. The other screens keep taking their result from Lucra's existing messages, so a login still carries its `user` and a game its `sessionId`. `withdraw()` can now resolve `"completed"` when the withdrawal settles, on a Lucra environment that reports it. Where Lucra does not send `presentationEnded`, every screen works as before. See [Showing a Lucra screen](3.0_headless_client.md#showing-a-lucra-screen).

## [v1.32.0]

### Added

- **Preview:** `lucra.matchups.setShareUrlHandler(handler)` on the headless client, the equivalent of `setMatchupDeepLinkHandler()`, sets the link Lucra shows when a Lucra screen shares a matchup. It returns a function that removes the handler. New type `LucraShareUrlHandler` from `lucra-web-sdk/headless`. Without a handler, the share screen now shows Lucra's own link at once instead of after about 4 seconds. It needs no newer Lucra. See [Share links](3.0_headless_client.md#share-links).

### Changed

- `client.popup().deposit()` and, in **Preview**, `lucra.present.addFunds()` now also take the deposit result from Lucra's wallet page. Lucra can move the Add Funds window to that page so that Apple Pay shows in place, without a second window. A deposit that succeeds or is pending closes the window and reports `{ toastType: "success", message }` to `onClose`, which `addFunds()` resolves as `"completed"`. When the user leaves the wallet page, the window closes with no result, which `addFunds()` resolves as `"dismissed"`. A deposit that fails or is canceled there leaves the window open and reports nothing. The SDK takes these results only from the window it opened, and only from the wallet origin of the client's `env`. Your code does not change. A window that stays on the Lucra app works as before. See [Popups](1.3_lucraflows.md#popups) and [Add Funds](3.0_headless_client.md#add-funds).

## [v1.31.0]

### Added

- Tournament replays. `LucraApiErrorCode` has two new codes for a join of a tournament the user already played: `ATTEMPT_NOT_FINISHED` (`attemptNotFinished`), when their previous attempt is not finished yet, and `NO_ATTEMPTS_REMAINING` (`noAttemptsRemaining`), when they have used every attempt it allows. `client.api.joinTournament()` rejects with them as a `LucraApiError`. An older Lucra sends `API_ERROR` instead. See [Replays](2.1_tournaments_headless.md#replays).
- **Preview:** the headless client passes both codes through as `LucraError` codes, with `outcomeUnknown: false`, from `lucra.tournaments.join()` and from a tournament `lucra.present.minigame()`. See [Tournament replays](3.0_headless_client.md#tournament-replays).
- `LucraTournament` declares `isUserPresent`, whether the logged in user has joined, and `matchup.pool_tournament_details.max_attempts`, how many times a user may play. Both are optional: an older Lucra does not send them. See [Listing tournaments](2.1_tournaments_headless.md#listing-tournaments).
- `client.api.markTournamentRoundViewed(tournamentId, attempt)` marks a finished attempt's result seen, so `attempt_data.present_to_user` clears. It resolves with nothing and is safe to repeat. New message types `markTournamentRoundViewedRequest` and `markTournamentRoundViewedResponse`. New types `LucraMarkTournamentRoundViewedBody` and `LucraMarkTournamentRoundViewedResult` from `lucra-web-sdk/types`. Where Lucra does not answer it yet, it rejects with `"Timeout"` after 15 seconds. See [Replays](2.1_tournaments_headless.md#replays).
- **Preview:** `lucra.tournaments.markRoundViewed(tournamentId, attempt)` on the headless client marks it too. Like `auth.updateUser()`, it is sent at once for the logged in user, and rejects with `NOT_LOGGED_IN` otherwise. It is not one of the one at a time changes. `attempt` must be a whole number. Where Lucra does not answer it yet, it rejects with `TIMEOUT` after 15 seconds. See [Reading data](3.0_headless_client.md#reading-data).
- `client.api.joinTournament(tournamentId, { joinCode })` joins a private tournament with its code. The code is sent only when given, so a call without it sends what it did before. An older Lucra ignores `joinCode`, so a private tournament still refuses the join. New type `LucraJoinTournamentBody` from `lucra-web-sdk/types`. See [Joining a tournament](2.1_tournaments_headless.md#joining-a-tournament).
- **Preview:** `lucra.tournaments.join(tournamentId, { joinCode })` and `lucra.present.minigame({ gameId, mode: "tournament", matchupId, joinCode })` on the headless client take the same code. In `present.minigame()`, a `joinCode` that is not a string, or one with a mode other than `"tournament"`, rejects with `INVALID_ARGUMENT`. `LucraMinigameInput` and `LucraPresentMinigameBody` have a new `joinCode` field. See [Changing things](3.0_headless_client.md#changing-things) and [Minigames](3.0_headless_client.md#minigames).

### Fixed

- **Preview:** a second `lucra.present.login()` while a login screen waits or shows, with no `phoneNumber` or the same one, now joins that screen and settles with its result instead of reloading Lucra. The reload left a sign-in popup the user had open on a blank `/authorize/resume` page, and the login was lost. This covers `lucra.withRemediation()` calls that need login and `useLucraScreen("login")` running again. After the user leaves login, the next `login()` with no `phoneNumber` or the same one reopens the same page without a reload, so a sign-in in progress can still finish. A different `phoneNumber` still reloads Lucra. See [Keep the Lucra frame while the user logs in](3.0_headless_client.md#keep-the-lucra-frame-while-the-user-logs-in).
- `open(element, phoneNumber).login()` on `LucraClient` no longer reloads the iframe when it is still on the login page from an earlier `login()` with the same phone number and options. The reload left a sign-in popup the user had open on a blank `/authorize/resume` page. Such a repeat no longer fires `initialized`, so do not wait for it. A different phone number still reloads. See [Keep the iframe while the user logs in](1.2_initialize_client.md#keep-the-iframe-while-the-user-logs-in).
- Docs: [Joining a tournament](2.1_tournaments_headless.md#joining-a-tournament) no longer says that a successful `api.joinTournament()` fires `tournamentJoined`. That event fires only when the user joins in Lucra's own screens. The resolved promise is the signal for your own call.

## [v1.30.0]

### Added

- **Preview:** for the special case where your own server must know which Lucra user is calling (most integrations do not need it), `lucra.auth.getIdentityToken()` on the headless client resolves to an identity token: a JWT that Lucra signs for the logged in user, for the page to send to its own server as `Authorization: Bearer`. The SDK keeps the token in memory while more than 60 seconds of its life remain. Pass `{ forceRefresh: true }` once after your server answers `401`. It never returns a token for a user other than the one logged in when it was called: if another user is logged in by the time it asks Lucra, or the user changes or Lucra restarts after it asked, it rejects with `CONNECTION_RESET`, or `NOT_LOGGED_IN` when nobody is logged in, and is safe to call again. Your server must verify the token, including its `embed_origin` claim. New message types `identityTokenRequest` and `identityTokenResponse`. New type `LucraIdentityTokenResponse` from `lucra-web-sdk/types`. Where Lucra does not answer it yet, it rejects with `TIMEOUT` after 15 seconds. See [Proving the user to your server](3.0_headless_client.md#proving-the-user-to-your-server).

## [v1.29.0]

### Added

- **Preview:** `lucra.auth.submitDemographics(input)` on the headless client sends the date of birth, email, and optionally the zip and name that the host collected in its own form, and resolves once Lucra has saved them. New message types `submitDemographicsRequest` and `submitDemographicsResponse`. New types `LucraSubmitDemographicsInput` from `lucra-web-sdk/headless`, and `LucraSubmitDemographicsBody` and `LucraSubmitDemographicsResult` from `lucra-web-sdk/types`. Like `updateUser`, it does not wait for a login, is safe to repeat, and is not one of the one at a time changes. Where Lucra does not answer it yet, it rejects with `TIMEOUT` after 15 seconds. See [Submitting the user's demographics](3.0_headless_client.md#submitting-the-users-demographics).

## [v1.28.0]

### Added

- **Preview:** the `presentation` message carries `safeAreaInsetBottom`, the page's bottom safe area inset in CSS pixels, 0 when the page reports none. New field `LucraPresentationBody.safeAreaInsetBottom`.

### Changed

- **Preview:** a sheet no longer pads below Lucra's screen with a black strip. Lucra leaves the room for the page's bottom safe area, such as the iPhone home indicator, in its own colors, and the height it reports includes it. iOS reports that area only when your page's viewport meta tag includes `viewport-fit=cover`; without it, Lucra leaves room for the iPhone home indicator on any touch screen. It needs a lucra-web-app that leaves this room: an older one shows the screen flush with the bottom edge. See [As a modal or a sheet](3.0_headless_client.md#as-a-modal-or-a-sheet).

## [v1.27.0]

### Added

- **Preview:** new message types `presentation`, which the headless client sends each time a screen opens, before a game starts, and again after Lucra restarts, and `contentHeight`, which Lucra sends while a screen shows as a sheet. New types `LucraPresentationBody` and `LucraContentHeightBody`.

### Changed

- **Preview:** `presentation: "sheet"` is now a panel up from the bottom edge at every width, up to 430px wide, as tall as the height Lucra reports for the screen, and never closer than 96px to the top. On a wide window it is no longer a panel at the right edge. If no height arrives within a second, it shows at that maximum, and a later height still resizes it. It needs a lucra-web-app that reports heights: an older one shows the dimmed page for a second, then the screen at full height. See [As a modal or a sheet](3.0_headless_client.md#as-a-modal-or-a-sheet).

## [v1.26.0]

### Fixed

- **Preview:** `lucra.present.login()` now opens its screen once Lucra has loaded its login page, so the user no longer sees an empty login form, a loader, and then the form again with the phone number. A login whose page cannot load rejects with `CONNECTION_FAILED` or `CONNECTION_TIMEOUT` without showing. See [Showing a Lucra screen](3.0_headless_client.md#showing-a-lucra-screen).

## [v1.25.0]

### Added

- **Preview:** the headless client passes Lucra's `claimReward` event to `lucra.on`, with `{ reward }`, when the user taps Redeem on a reward they won in a Lucra screen. Give the user the reward yourself, only after your server confirms the win: the event comes from the browser and proves nothing. See [Events](3.0_headless_client.md#events).
- **Preview:** `lucra.matchups.create()` and `client.api.createRecreationalGame()` take a reward stake, `{ type: "TENANT_REWARD", reward }`, as well as cash. Until Lucra supports it, a reward stake rejects with `INVALID_REWARD_TYPE`. See [Creating a game](2.2_gyp_headless.md#creating-a-game).

### Changed

- `LucraCreateRecreationalGameInput.atStake` is now `LucraAtStake` instead of `LucraCashStake`. TypeScript code that reads `atStake.amount` from a value of this type must check `atStake.type === "CASH"` first.

## [v1.24.0]

### Added

- **Preview:** `useMatchupWatch(matchupId, { onUpdate, onError })` calls `onUpdate` with each update, the first included, and `onError` when the watch fails, so an app can write the details into its own data library as they arrive. New functions on each render do not start the watch again. Calls without options work as before. New type `LucraMatchupWatchOptions`. See [useMatchupWatch](3.1_headless_react.md#usematchupwatch).
- **Preview:** `lucra-web-sdk/react` also exports everything from `lucra-web-sdk/headless`, so a React app imports `createLucraClient`, `isLucraError`, and the types from the same place as the hooks. Both entry points share one client and one `LucraError`. `lucra-web-sdk/headless` is unchanged, and React Server Components code keeps importing it. See [React](3.1_headless_react.md#setup).
- **Preview:** a new agent skill, `lucra-web-react`, covers React apps on `lucra-web-sdk/react`. The starting point and headless client skills route to it. See [Agent Skills](0.0_README.md#agent-skills).
## [v1.23.0]

### Added

- **Preview:** `lucra.minigames.list()` on the headless client lists the tenant's minigames, each with the modes and amounts `lucra.present.minigame()` accepts for it. It works logged out. New message types `minigamesRequest` and `minigamesResponse`. New types `LucraMinigame` and `LucraMinigameOption`. Where Lucra does not answer it yet, it rejects with `TIMEOUT`. See [Minigames](3.0_headless_client.md#minigames).
- **Preview:** `lucra-web-sdk/react` connects the headless client to React: `LucraProvider`, `useLucra`, `useLucraAuth`, `useLucraPresentState`, `useLucraScreen`, and `useMatchupWatch`. React 19 or later is an optional peer dependency. With npm, an app that has React 18 or older installed now gets a peer dependency conflict when it installs the SDK. See [React](3.1_headless_react.md).

### Changed

- **Preview:** the headless client now tells Lucra it is the headless client, with `sdkClient=headless` on every URL it loads. Lucra uses it to give the screens it presents their own exit, and to report closing KYC or demographics as dismissed. `LucraClient` sends nothing and is unchanged.

## [v1.22.0]

### Added

- **Preview:** Lucra screens can show in a panel over the dimmed page instead of covering it. `"modal"` is a panel in the middle of the page, and covers the page on a narrow window. `"sheet"` is a panel at the right edge, or up from the bottom on a narrow window. Set `presentation` in the `createLucraClient` config for every screen, or pass `presentation` to one `lucra.present` call, next to `signal`, for that screen only. Add Funds takes none. The default, `"fullScreen"`, covers the page as before. New type `LucraPresentation`. `LucraPresentOptions` and `LucraMinigameInput` have a new `presentation` field. See [As a modal or a sheet](3.0_headless_client.md#as-a-modal-or-a-sheet).

### Changed

- **Preview:** the `container` option of `createLucraClient` is removed. Lucra screens show full screen, as a modal, or as a sheet: set `presentation` on the client or on a call. JavaScript code that still passes `container` has it ignored, and screens cover the page. To close a screen that has no exit control, call `lucra.present.dismiss()` or abort the call's `signal`. See [Limits of the preview](3.0_headless_client.md#limits-of-the-preview).

## [v1.21.0]

### Added

- **Preview:** `lucra.auth.updateUser(details)` on the headless client sends what you know about the user to Lucra, and resolves once Lucra has saved it. New message types `updateUserRequest` and `updateUserResponse`. New type `LucraUpdateUserInput`. Unlike other calls, it does not wait for a login. It is safe to repeat and is not one of the one at a time changes. See [Updating the user's details](3.0_headless_client.md#updating-the-users-details).

## [v1.20.0]

### Changed

- **Preview:** `lucra.present.minigame()` checks `matchupId` against `mode`. Code that passes a `matchupId` with a mode other than `"tournament"`, or uses `"tournament"` without one, now rejects with `INVALID_ARGUMENT` before anything is sent.

### Fixed

- **Preview:** the `lucra.present.minigame` docs were corrected. `matchupId` is only for tournament mode, where it is the tournament id. Tournament mode joins the tournament and takes its buy in, so do not also call `lucra.tournaments.join()`. `UNVERIFIED` is sent for a minigame start. See [Minigames](3.0_headless_client.md#minigames).
- **Preview:** after Lucra restarts, the SDK no longer sends Lucra home for a minigame the restart already removed. A start interrupted by a restart no longer marks a game as left running.
- **Preview:** since v1.19.0, a read that needs a logged in user and is sent again after Lucra restarts rejects with `NOT_LOGGED_IN` when the user is logged out by then. It used to reject with `CONNECTION_RESET`. Handle both if your code branches on the code. See [Reading data](3.0_headless_client.md#reading-data).

## [v1.19.0]

### Added

- **Preview:** the type `LucraScreen` from `lucra-web-sdk/headless` names the `lucra.present` screens that show in the page: every one except `addFunds`. `lucra.present[screen]()` type checks for any `screen` of this type. See [Showing a Lucra screen](3.0_headless_client.md#showing-a-lucra-screen).
- **Preview:** `LucraError` has two new fields. `source` is `"lucra"` when Lucra reported the error for your call, and `"sdk"` when the SDK raised it. `hint` is guidance for the developer, never shown to users, and is `null` when there is none. The type `LucraErrorSource` names the values of `source`. See [Errors](3.0_headless_client.md#errors).
- **Preview:** every `lucra.present` screen takes `{ signal }`, an `AbortSignal`. Aborting it closes only the screen that call opened, so a route's cleanup cannot close a screen that replaced it. A value that is not an `AbortSignal` rejects with `INVALID_ARGUMENT`. New types `LucraDismissReason`, `LucraPresentOptions`, and `LucraLoginOptions`. See [Closing only your own screen](3.0_headless_client.md#closing-only-your-own-screen).
- **Preview:** `lucra.present.getState()` and `lucra.present.subscribe(listener)` tell you which screen is on show, as `{ screen }` with a `LucraScreen` or `null`. They behave like `lucra.auth.getState()` and `lucra.auth.subscribe()`, so they work with React's `useSyncExternalStore`. A screen still waiting to show and the Add Funds window are not reported. New type `LucraPresentState`. See [Reacting to the screen on show](3.0_headless_client.md#reacting-to-the-screen-on-show).
- **Preview:** `lucra.present.minigame({ gameId, mode, amount, matchupId, signal })` starts a minigame session, and Lucra shows the game in its own frame until it closes. New message types `presentMinigameRequest`, `presentMinigameResponse`, and `minigameClosed`. New types `LucraMinigameInput`, `LucraMinigameMode`, and `LucraMinigameResult`. See [Minigames](3.0_headless_client.md#minigames).
- **Preview:** `lucra.withRemediation(call)` runs a call, and when it fails with something the user can fix in Lucra, Lucra shows what the user needs, then the call runs again. Pass it one Lucra call, because all of it may run again. It resolves with the call's result, or rejects with the error the call failed with, usually a `LucraError`. Some errors still reach you, such as `INSUFFICIENT_FUNDS` today. What Lucra shows can change between releases. Code that does not call it works as before. See [Changing things](3.0_headless_client.md#changing-things).

### Changed

- **Preview:** two result types changed shape, so code that switches over every status, or builds these results by hand, needs updating. A dismissed screen result now has a required `reason`: `"exit"`, `"dismissed"`, `"replaced"`, `"loggedOut"`, `"destroyed"`, `"aborted"`, or `"restarted"`. Add Funds is not a screen, and its `"dismissed"` result has none. `LucraAddFundsResult` has a new status, `"alreadyOpen"`: while the Add Funds window is open, another `lucra.present.addFunds()` tries to bring that window to the front and resolves `{ status: "alreadyOpen" }` at once. It used to share the first call's result, so one deposit could show two success messages. The first call still resolves when the window closes. See [Add Funds](3.0_headless_client.md#add-funds).
- **Preview:** every default `LucraError` message the SDK raises is now plain text written for end users. What the developer needs, such as which config value to check or that `addFunds()` must run in a click handler, moved to `hint`. This includes the detail for `INVALID_CONFIG`, `INVALID_ARGUMENT`, a replaced watch's `CANCELLED`, and a login Lucra never confirmed. When `createLucraClient` throws, it logs the code and the hint to the console. A phone number that is not 10 digits has its own message. An error Lucra reported keeps Lucra's own message.
- **Preview:** a read that is waiting when Lucra restarts, for example when `lucra.present.login()` shows, is now sent again once Lucra is back, within its usual 15 seconds. Writes are unchanged. A read that needs a logged in user rejects with `NOT_LOGGED_IN` when the user is logged out by the time Lucra is back. It used to reject with `CONNECTION_RESET`. See [Reading data](3.0_headless_client.md#reading-data).

### Fixed

- **Preview:** showing the login screen with `lucra.present.login()` no longer adds a browser history entry, so Back works on the first press.

## [v1.18.0]

### Added

- **Preview:** `lucra.achievements.markViewed(userAchievementId)` on the headless client marks an earned achievement viewed, and `LucraAchievement` now declares `viewedAt`. It is safe to repeat and is not one of the one at a time changes. See [Reading data](3.0_headless_client.md#reading-data).

### Changed

- Docs: [Reading data](3.0_headless_client.md#reading-data) now says that `limit` must be 1 to 50 in `lucra.matchups.list()` and `lucra.matchups.listByTypeStatus()`, and that `offset` must be 0 or more in `lucra.matchups.listByTypeStatus()`.

## [v1.17.0]

### Added

- **Preview:** six new calls on the headless client. Where Lucra does not answer one yet, it rejects with `TIMEOUT`. See [Reading data](3.0_headless_client.md#reading-data) and [Changing things](3.0_headless_client.md#changing-things).
  - `lucra.matchups.searchByMetadata(filters)`: the ids of the user's matchups that match `gameId`, `locationId`, `matchupId`, and `matchupMetadata`.
  - `lucra.matchups.list({ limit })` and `lucra.matchups.listByTypeStatus({ type, status, limit, offset })`: the user's matchups, grouped by type and status or one page at a time.
  - `lucra.rewards.list(filters)`: the rewards the user won in tournaments. Lucra marks unviewed rewards as viewed when it returns them.
  - `lucra.rewards.claim(rewardId)` and `lucra.achievements.claim(userAchievementId)`: claim a tournament reward or an earned achievement. They run one at a time with the other changes.
  - New types from `lucra-web-sdk/headless`: `LucraSearchMatchupsByMetadataInput`, `LucraUserMatchups`, `LucraUserMatchupsGroup`, `LucraUserMatchupsPage`, `LucraUserMatchup`, `LucraUserMatchupType`, `LucraUserMatchupStatus`, `LucraUserMatchupsInput`, `LucraUserMatchupsByTypeStatusInput`, and `LucraUserTournamentReward`.

## [v1.16.0]

### Breaking

- Convert to Credit is removed. `sendMessage.enableConvertToCredit()`, `sendMessage.convertToCreditResponse()`, the `convertToCredit` event, the exported types `LucraConvertToCreditBody` and `LucraConvertToCreditResponse`, and the enum members `LucraClientMessageType.convertToCredit`, `MessageTypeToLucraClient.convertToCreditResponse`, and `MessageTypeToLucraClient.enableConvertToCredit` no longer exist, and the Convert to Credit guide is gone. Remove those calls and any `convertToCredit` listener. There is no replacement.

### Added

- **Preview:** a headless client, `createLucraClient`, exported from `lucra-web-sdk/headless`. It is for apps that show Lucra data in their own screens. Calls wait for Lucra on their own, every failure is a `LucraError` with a `code`, and `lucra.present` shows the few Lucra screens an app cannot rebuild, such as login and Add Funds. Those screens cover the page, or show inside an element you pass as `container`, and the user leaves them with Lucra's own exit control where a screen has one, or the app closes them with `lucra.present.dismiss()`. `LucraClient` is unaffected by it. The two cannot be used on the same page. The headless client's API can still change while it is a preview. See [Headless client](3.0_headless_client.md).
- An agent skill for the preview headless client, [`lucra-web-headless-client`](skills/lucra-web-headless-client/SKILL.md). It covers setup, how calls wait and fail, screens and containers, Add Funds, Games You Play writes, React, and troubleshooting by error code. The `lucra-web-starting-point` and `lucra-web-headless` skills cover `LucraClient` and send headless client work to it.

## [v1.15.0]

### Added

- `client.ready` now waits out an auth state that has not settled yet instead of rejecting on it. The SDK's login check carries the new exported body type `LucraIsLoggedInRequestBody` (`{ awaitsPending?: boolean }`), which tells the Lucra app this SDK understands an interim answer, and `LucraIsLoggedInResponse` gained an optional `pending` flag meaning "auth has not settled yet, I will answer again on this request". An interim answer leaves `ready` pending and restarts its 15 second budget, and only a final answer settles it. Extensions stop 60 seconds after the login check was sent: past that absolute deadline an interim no longer extends anything and `ready` rejects with the string `"Timeout"` exactly as it would have before, so a Lucra app stuck reporting `pending` can never hang the promise. The longest `ready` can wait is therefore those 60 seconds plus the 15 second budget already running. A genuinely signed-out user still rejects promptly with `LucraUserNotLoggedIn`, so the login-and-retry recovery is unchanged. The capability is negotiated per request: the Lucra app sends `pending` only to an SDK that asked for it, so an SDK that predates this release still receives the final answer only. See [Headless on Web](2.0_headless.md#lucrausernotloggedin).

- A `logoutComplete` event, fired once Lucra has really signed the user out, so a sign-out can be sequenced without guessing how long it takes. `logout()` has always been a bare navigation that returns immediately, which left teardown code to pick a delay and hope. Await the event instead: `client.on('logoutComplete', () => LucraClient.destroy())` before `client.logout()`, with no sleep anywhere. It carries no payload, and it fires for a sign-out the user started inside Lucra's own UI too, so it is the one place to react to a sign-out however it began. It needs a Lucra app build that sends it; against an older one the event never arrives and `ready` falls back to asking after 15 seconds, the same answer it would have cached before. See [Lucra Event Listener](1.6_lucra_event_listener.md#available-events).
- `client.isLoggedIn()`, which resolves `true` or `false` instead of making you await `ready` and catch `LucraUserNotLoggedIn` to read the same thing. It waits out an unsettled auth state and a sign-out in flight exactly as `ready` does, and rejects with `LucraClientNotOpen` before `open()` or after `close()`. It shares `ready`'s single login check rather than issuing one of its own, so the two can never disagree. See [Headless on Web](2.0_headless.md#lifecycle-and-gating).

- `login({ loginOnly: true })` on `open()`, which presents the login screen and then leaves the Lucra app where it is instead of carrying the user on to a destination afterwards. A headless integration reveals its hidden iframe only to show login and hides it again on `loginSuccess`, and without this the app had already navigated and rendered by the time that event arrived, so the user saw a Lucra screen in between. The SDK does not touch the iframe's visibility for this: call `hide()` on `loginSuccess` exactly as before. `login()` with no argument is unchanged, and a Lucra app that predates the flag ignores it and behaves as it does today, so adopting it ahead of that deploy is safe. See [Headless on Web](2.0_headless.md#lifecycle-and-gating).
- `SDK_VERSION`, the running SDK version, exported from the package entry point so an integration can log which SDK it ships. Every Lucra iframe URL now carries it as an `sdkVersion` query param, which the Lucra app attaches to its error reports, so a support request can be matched to the SDK version that produced it. Additive: no breaking API change.

### Changed

- **Behavior change:** `client.logout()` now invalidates the SDK's cached auth state. `client.user` becomes `null` as soon as you call it, and `client.ready` goes back to unsettled, staying pending until `logoutComplete` arrives and then rejecting with `LucraUserNotLoggedIn`. Previously `logout()` reset nothing, so a re-awaited `ready` handed back the resolution cached from before the sign-out and reported the user as still signed in forever. `logout()` still returns the client, so chaining is unchanged. Teardown written against the old behavior keeps working, but two shapes change: a loop that polls `ready` waiting for it to start rejecting used to spin forever and now terminates, and code that reads `client.user` right after `logout()` now reads `null`. The pending window is deliberate — the Lucra app would answer "still signed in" from the session it is tearing down — so anything gating UI on `ready` should show its signed-out state on the `logoutComplete` event rather than on `ready` settling.
- Docs: [Initializing the LucraClient](1.2_initialize_client.md#when-your-user-signs-out) now says to call `client.logout()` when your user signs out of your app. `destroy()`, which the guide used to suggest on logout, does not sign the user out of Lucra, so the next user on that device opened Lucra as the previous one. [Headless on Web](2.0_headless.md#lifecycle-and-gating) lists `client.logout()`. No API change.

### Fixed

- `client.ready` is no longer stale after a sign-out. It was assigned only on construction, on `close()`, and on `loginSuccess`, so nothing rebuilt it on the way out: once it had resolved for a signed-in user it kept resolving for the rest of the page session, with no signal that the user had left. Both `logout()` and `logoutComplete` now rebuild it, so a re-await reports the session the user actually has.
- `client.ready` no longer rejects with `LucraUserNotLoggedIn` for a user whose session is still being restored. A single transient "not logged in" answer used to be cached as a final one, so a host following our guidance presented a login screen to a user who was already signed in. It takes a Lucra app build that answers `pending` to take effect; against an older one the behavior is what it was.

## [v1.14.0]

### Added

- `LucraApiErrorCode` members for recreational game matchups: `notAllowed` (`NOT_ALLOWED`), rejected when the user or the matchup's state does not permit the action, and `invalidAtStake` (`INVALID_AT_STAKE`), `invalidRewardType` (`INVALID_REWARD_TYPE`), `invalidPlayStyle` (`INVALID_PLAY_STYLE`), rejected when create input fails validation. All four are terminal: show `message`, do not retry. See [Headless on Web: Errors](2.0_headless.md#lucraapierror-by-code).
- Request correlation: every `api.*` request carries a `requestId` that the Lucra app echoes on its response, so each call settles with its own response. No API change. See [API functions](2.0_headless.md#api-functions).
- A failed read (`api.achievements/tournaments/tournament/tournamentLeaderboard`) now rejects with a typed `LucraApiError` (`API_ERROR`, `message` carries the detail) instead of the 15s `"Timeout"`. See [Headless on Web: Errors](2.0_headless.md#lucraapierror-by-code).
- `api.matchup(matchupId)`, which resolves with a Games You Play (recreational game) matchup as a `LucraMatchup` (status, play style, game, stake, participant group ids), with the new exported types `LucraMatchup`, `LucraMatchupStatus`, `LucraPlayStyle`, `LucraAtStake`, `LucraRecreationalGame`, and `LucraMatchupParticipantGroup`. Works before login: like `api.tournaments()`, it awaits initialization internally. An unknown id rejects with `LucraApiError` (`API_ERROR`, `"Recreational game matchup not found"`). See [Games You Play Headless](2.2_gyp_headless.md#reading-a-matchup).
- `api.matchupDetails(matchupId)`, which resolves with a Games You Play matchup's `LucraMatchupDetails`: the `LucraMatchup`, every group with its standing, score, and participants (including what each user receives if their group wins), and per-player scores ordered by place. Adds the exported types `LucraMatchupDetails`, `LucraMatchupGroup`, `LucraMatchupParticipant`, and `LucraMatchupParticipantScore`. Works before login and rejects an unknown id like `api.matchup`. Participant fields are other users' data: do not log them. See [Games You Play Headless](2.2_gyp_headless.md#matchup-details).
- `api.subscribeToMatchupDetails(matchupId)`, which resolves with a Games You Play matchup's current `LucraMatchupDetails` and then delivers each change as a `matchupDetailsUpdated` event (typed in `LucraEventMap`), and `api.cancelMatchupDetailsSubscription()`, which stops it and never throws. One subscription at a time: subscribing again replaces it, and a pending subscribe rejects with a benign `"Cancelled by ..."` string when replaced or cancelled. Works before login, ends on `close()`, and resubscribes on its own after an iframe reload. See [Games You Play Headless](2.2_gyp_headless.md#live-details).
- `api.createRecreationalGame(input)`, which creates a Games You Play matchup for the logged-in user and resolves with `{ matchupId, matchup }`, with the new exported types `LucraCreateRecreationalGameInput`, `LucraCashStake`, and `LucraRecreationalGameResult`. The stake is cash only: `atStake` is `{ type: "CASH", amount }`, and any other type rejects with `INVALID_REWARD_TYPE`. `matchup` is `null` when the read after a successful create failed: the matchup exists, do not retry. Needs a login (call after `await client.ready`) and has the standard 15s timeout. While one create is pending, a second call rejects at once with `NOT_ALLOWED` (`"Another createRecreationalGame request is already in progress"`) and posts nothing, so disable your create button while a call is pending. `"Timeout"` and most `API_ERROR`s mean the outcome is unknown ([Games You Play Headless](2.2_gyp_headless.md#write-outcomes-definite-or-unknown) lists the definite ones): never retry automatically. No headless call lists a user's matchups, so ask the user before creating again. The buy-in prechecks run funds (cash), then demographics (always required), then location, with no KYC check. Rejects with `LucraApiError` (`INSUFFICIENT_FUNDS`, `DEMOGRAPHIC_INFORMATION_MISSING`, `LOCATION_NEEDED`, `LOCATION_ERROR`, `NOT_ALLOWED`, `INVALID_*`, `API_ERROR`). See [Games You Play Headless](2.2_gyp_headless.md#creating-a-game).
- `api.acceptVersusRecreationalGame(matchupId, teamId)`, which joins the logged-in user to one team of a Games You Play versus matchup and resolves with `{ matchupId, matchup }` (`LucraRecreationalGameResult`). `teamId` comes from `matchup.participantGroups[].id` or `details.groups[].id`. `matchup` is `null` when the read after a successful accept failed: the user joined, do not retry. Needs a login (call after `await client.ready`) and has the standard 15s timeout. While one accept is pending, a second call rejects at once with `NOT_ALLOWED` (`"Another acceptRecreationalGame request is already in progress"`) and posts nothing. `"Timeout"` and most `API_ERROR`s mean the outcome is unknown ([Games You Play Headless](2.2_gyp_headless.md#write-outcomes-definite-or-unknown) lists the definite ones): never retry automatically, read the matchup first. The buy-in prechecks match create: funds (cash), then demographics (always required), then location, with no KYC check. Rejects with `LucraApiError` (`INSUFFICIENT_FUNDS`, `DEMOGRAPHIC_INFORMATION_MISSING`, `LOCATION_NEEDED`, `LOCATION_ERROR`, `NOT_ALLOWED`, `API_ERROR`). See [Games You Play Headless](2.2_gyp_headless.md#accepting-a-versus-game).
- `api.acceptFreeForAllRecreationalGame(matchupId)`, which joins the logged-in user to a Games You Play free-for-all matchup and resolves with `{ matchupId, matchup }` (`LucraRecreationalGameResult`). It has no team argument. Calling it on a versus matchup rejects with `NOT_ALLOWED`, and `acceptVersusRecreationalGame` rejects the same way on a free-for-all matchup. It shares the versus accept's in-flight slot, so while either accept is pending the other rejects at once with `NOT_ALLOWED` (`"Another acceptRecreationalGame request is already in progress"`) and posts nothing. Needs a login (call after `await client.ready`) and has the standard 15s timeout. Everything else matches the versus accept. See [Games You Play Headless](2.2_gyp_headless.md#accepting-a-free-for-all-game).
- `api.cancelRecreationalGame(matchupId)`, which cancels a Games You Play matchup the logged-in user created, while its `status` is `OPEN`, and resolves with `{ matchupId }` (the new exported type `LucraCancelRecreationalGameResult`). Only the creator can cancel, and canceling refunds the stakes. It rejects with `NOT_ALLOWED` for a non-creator or a matchup that is not `OPEN`, and with `API_ERROR` (`"Recreational game matchup not found"`) for an unknown id. Needs a login (call after `await client.ready`) and has the standard 15s timeout. A second cancel while one is pending rejects at once with `NOT_ALLOWED`. A `"Timeout"`, any other `API_ERROR`, or a close while pending has an unknown outcome: read the matchup's status with `api.matchup` before retrying. See [Games You Play Headless](2.2_gyp_headless.md#canceling-a-game).
- Docs: [Games You Play Headless](2.2_gyp_headless.md), a guide to rendering, creating, accepting, and canceling GYP matchups headlessly, with the auth model, timeouts and concurrency, error codes and remediation, which write rejections leave the outcome unknown, and an end-to-end create, share, accept, watch, and cancel flow. [Headless on Web](2.0_headless.md#when-to-use-headless-vs-lucra-flows) no longer lists matchup creation as Lucra-UI only; gameplay still runs in Lucra UI.

### Changed

- `api.joinTournament()`'s precheck now requires demographic information instead of identity verification: it no longer rejects with `UNVERIFIED`. The checks run funds (paid tournaments), then demographics (always required, `DEMOGRAPHIC_INFORMATION_MISSING`, remediate with `client.dialog().demographic()`), then location. `UNVERIFIED` stays in `LucraApiErrorCode` for compatibility but is not returned by the headless prechecks: KYC moves to withdrawal flows. See [Headless on Web: Errors](2.0_headless.md#lucraapierror-by-code).
- `close()` now rejects every pending `api.*` request, and a `ready` still pending, with `LucraClientNotOpen` instead of leaving them to time out or hang. The message says the client was closed while the request was pending. A write that was already running may still complete in the Lucra app, so check before retrying a write.
- An `api.*` message that cannot be posted to the iframe (for example a payload that cannot be cloned) now rejects that call with the error at once instead of timing out.
- Reads (`api.achievements/tournaments/tournament/tournamentLeaderboard`) run concurrently and no longer cancel each other: a second call no longer rejects the first with `"Cancelled by new <name> request"`, and each call has its own 15s timeout. The writes (`joinTournament`, `autoJoinTournaments`) stay single-flight. See [Cancellation](2.0_headless.md#cancellation).

## [v1.13.0]

### Added

- `currentValue` and `targetValue` on `LucraAchievement`, the raw progress toward an achievement and its goal (e.g. `261` of `700`). Render `currentValue / targetValue` as text; `currentProgress` stays the floored percentage for progress bar fill. See [Achievements](2.0_headless.md#achievements).
- `LucraClientNotOpen` error (exported), for methods that need the Lucra iframe but run before `open()` or after `close()`. See [Headless on Web: Errors](2.0_headless.md#lucraclientnotopen).

### Breaking

- `hide()`, `show()`, `moveTo()`, and `sendMessage.userUpdated/navigate/enableConvertToCredit/availableRewards` now throw `LucraClientNotOpen` before `open()` or after `close()` instead of silently doing nothing. The replies `sendMessage.deepLinkResponse/convertToCreditResponse` stay lenient.
- The methods returned by `redirect()` and `dialog()`, and `logout()`, now throw `LucraClientNotOpen` instead of `Error`. The message keeps its prefix and `instanceof Error` is still true.
- `api.achievements/tournament/tournamentLeaderboard/joinTournament/autoJoinTournaments` reject with `LucraClientNotOpen` immediately instead of the 15s `"Timeout"`, and `api.tournaments()` rejects with it instead of waiting indefinitely when there is no iframe. See [Headless on Web](2.0_headless.md#api-functions).

### Deprecated

- `moveTo()`: re-parenting the iframe reloads it, losing page state and any in-flight request. Keep the iframe in one persistent container ([mounted at startup](1.2_initialize_client.md#mount-the-iframe-at-startup-recommended)) and use `show()`/`hide()`, or present routes with `dialog()`. It keeps working, logs a one-time console warning, and will be removed in a future major version. See [Visibility and Placement](1.3_lucraflows.md#visibility-and-placement).
- `deposit()` on `open()`, `redirect()`, and `dialog()`: Add Funds must run in a top-level popup because Apple Pay does not run in a cross-origin iframe. Open `wallet()` or `profile()` instead: from there the Lucra app opens Add Funds in a popup on its own. It keeps working, logs a one-time console warning, and will be removed in a future major version. See [Lucra Flows](1.3_lucraflows.md#open-lucra).

### Fixed

- `on('exitLucra')` now enables the in-app exit control whenever it is registered: before `open()`, before the Lucra app finished loading, or across an iframe reload. The SDK re-sends it each time the iframe reports `initialized` or `loginSuccess`, so it also survives Auth0 popup login. Hosts that registered it before `open()` or before the Lucra app loaded now actually see the exit control (the back arrow, and the wallet X exits instead of going home), which previously never appeared. See [Exiting Lucra](1.5_exiting_lucra.md).

## [v1.12.0]

### Added

- `autoJoinedTournaments` event (payload `{ matchupIds: string[] }`), fired after Lucra enrolls the user in the free tournaments they were eligible for but not already in. An empty list is a normal result, not an error. It does not fire when the enrollment was skipped or failed. See [Lucra Event Listener](1.6_lucra_event_listener.md#available-events).
- `autoJoin` constructor property (default `true`). Lucra enrolls an authenticated user in eligible free tournaments automatically, once per sign-in. Pass `autoJoin: false` to turn that off and choose the moment yourself. See [autoJoin](1.2_initialize_client.md#autojoin).
- `api.autoJoinTournaments()`, which enrolls the user on demand and resolves with `{ matchupIds }`. Reports through the same `autoJoinedTournaments` event as the automatic trigger. A skipped or failed call rejects with a typed `LucraApiError` (`LOCATION_NEEDED`, `DEMOGRAPHIC_INFORMATION_MISSING`, `LOCATION_ERROR`, `API_ERROR`) instead of timing out. See [Async API](1.6_lucra_event_listener.md#async-api).

## [v1.11.0]

### Added

- `LucraApiErrorCode.apiError` (`API_ERROR`), a catch-all code for a failure with no more specific reason. The web-app now reports every failed `api.joinTournament()` with a typed `LucraApiError`; previously only geolocation failures were reported, so an API error left the call to reject with the 15s timeout string instead. `message` carries the underlying detail. See [Handling join errors](1.6_lucra_event_listener.md#handling-join-errors).

## [v1.10.0]

### Added

- `locationGrant()` navigation on `open()`, `redirect()`, and `dialog()` that opens the `app/location-grant` page: `client.dialog().locationGrant()`. The page asks the user to allow location access, which browsers only grant an iframe from a user gesture inside it.
- `LOCATION_NEEDED` `LucraApiErrorCode` (`LucraApiErrorCode.locationNeeded`), rejected when Lucra has no location for the user yet. Present the location page with `client.dialog().locationGrant()`, then retry. See [Handling join errors](1.6_lucra_event_listener.md#handling-join-errors).
- `locationGranted` event (payload `void`) fired once Lucra has the user's location. It carries no location detail: `client.on('locationGranted', () => dialog.close())`. See [Lucra Event Listener](1.6_lucra_event_listener.md).

## [v1.9.0]

### Changed

- `api.tournaments()` can now be called before the user is logged in. It awaits iframe initialization internally (instead of requiring `await client.ready`, which also asserts login) and resolves with the tournament list for logged-out users. The detail and leaderboard reads (`api.tournament()`, `api.tournamentLeaderboard()`) still require a logged-in user. See [Async API](1.6_lucra_event_listener.md#async-api).

## [v1.8.0]

### Added

- `demographic()` navigation on `open()`, `redirect()`, and `dialog()` that opens the `app/demographicform` demographic-collection flow: `client.open(element).demographic()`, `client.dialog().demographic()`.
- `demographicComplete` event (payload `void`) fired when the user finishes the demographic collection flow. Lucra does not navigate away on completion, so the embedding app reacts — typically by closing the dialog it opened the flow in: `client.on('demographicComplete', () => dialog.close())`. See [Lucra Event Listener](1.6_lucra_event_listener.md).

## [v1.7.0]

### Added

- `kyc()` navigation on `open()`, `redirect()`, and `dialog()` that opens the `app/kyc` identity-verification flow: `client.open(element).kyc()`, `client.dialog().kyc()`.
- `kycComplete` event (payload `void`) fired when the user finishes the KYC flow. Lucra does not navigate away on completion, so the embedding app reacts — typically by closing the dialog it opened KYC in: `client.on('kycComplete', () => dialog.close())`. See [Lucra Event Listener](1.6_lucra_event_listener.md).

## [v1.6.0]

### Added

- `popup()` navigation that opens the deposit flow in a real browser popup window instead of an iframe, required because Apple Pay does not run inside a cross-origin iframe. Scoped to deposit only: `client.popup().deposit()`. Must be called from a user gesture. Returns a `LucraPopup` handle (`close()`, `onClose(result?)`) whose `onClose` receives a `LucraPopupResult` (`{ toastType, message }`) when the deposit reports an outcome, or `undefined` when dismissed. See [Popups](1.3_lucraflows.md#popups). New types: `LucraPopup`, `LucraPopupResult`

## [v1.5.0]

### Added

- `api.joinTournament()` now rejects with a typed `LucraApiError` when a join is blocked, so client apps can react to the reason. `LucraApiError` carries a `code` (`LucraApiErrorCode`): `UNVERIFIED`, `INSUFFICIENT_FUNDS`, `DEMOGRAPHIC_INFORMATION_MISSING`, or `LOCATION_ERROR`. See [Handling join errors](1.6_lucra_event_listener.md#handling-join-errors).
- New exports: `LucraApiError`, `LucraApiErrorCode`, `LucraApiErrorBody`

## [v1.4.0]

### Added

- `dialog()` navigation that opens any route as a fullscreen overlay without reloading the iframe (it styles the host element in place and navigates via message). Returns a `LucraDialog` handle (`close()`, `onClose(cb)`) and closes on the in-app close, `Escape`, or `close()`. New type: `LucraDialog`
- `wallet()` navigation method on `open()`, `redirect()`, and `dialog()` for the `app/wallet` route

## [v1.3.0]

### Added

- `api.tournaments()` method returning recommended pool tournaments
- `api.tournament(matchupId)` method returning a single tournament's full detail
- `api.tournamentLeaderboard(matchupId, pagination?)` method returning a paginated leaderboard page
- `api.joinTournament(tournamentId)` method to join a tournament by id
- New tournament types: `LucraTournament`, `LucraTournamentDetail`, `LucraTournamentResponse`, `LucraTournamentLeaderboard`, `LucraTournamentLeaderboardInput`, `LucraTournamentLeaderboardResponse`, `LucraLeaderboardRow`, `LucraLeaderboardColumn`, `LucraLeaderboardPagination`, `LucraTournamentPayoutStructure`, `LucraTournamentPayoutReward`, `LucraTournamentCatalogReward`, `LucraTournamentEarnedReward`, `LucraTournamentAttemptData`, `LucraTournamentAttemptScores`, `LucraTournamentTimer`, `LucraTournamentGame`, `LucraTournamentHowToPlayStep`, `LucraTournamentConfirmationTerm`, `LucraTournamentNotice`, `LucraJoinTournamentResponse`

## [v1.2.0]

### Added

- `api.achievements()` method returning the current user's achievements
- `initialized` event fired when the Lucra iframe finishes initializing
- `ready` Promise, `isInitialized` boolean, and `user` getter on the client
- Type: `LucraAchievement`

## [v1.1.0]

### Added

- `hide()` method to make the Lucra iframe invisible without removing it from the DOM
- `show()` method to restore the Lucra iframe to visible
- `moveTo(element)` method to move the Lucra iframe to a different parent element without reloading
  - Correction (v1.4.0): re-parenting an iframe reloads its contents, so `moveTo` reloads the Lucra page. Use [`dialog()`](1.3_lucraflows.md#dialogs) to present a route as an overlay without reloading.
- `open()` now accepts an optional third argument `options?: { hidden?: boolean }` to start the experience in a hidden state

## [v1.0.0]

### Added

- `LucraClient` is now a singleton managed via `LucraClient.initialize(config)`, `LucraClient.getInstance()`, and `LucraClient.destroy()`
- Event-based listener API via `on(type, listener)` and `off(type, listener)` replaces the callback-based `onMessage` constructor option
- Simplified constructor type `LucraV1ClientConstructor` (`apiKey`, `tenantId`, `env`, `locationId`) with no `onMessage` required
- `setMatchupDeepLinkHandler(transformer)` method to configure matchup invite URL generation

**Migration guide:**

```typescript
// Before
import { LucraClient } from "lucra-web-sdk";
const client = new LucraClient({
  apiKey: "...",
  tenantId: "...",
  env: "production",
  onMessage: {
    matchupCreated: (data) => {},
    // ...all handlers required
  },
});

// After
import { LucraClient } from "lucra-web-sdk";
const client = LucraClient.initialize({ apiKey: "...", tenantId: "...", env: "production" });
client.on("matchupCreated", (data) => {});
client.on("exitLucra", () => {});
```

## [v0.21.1]

- `createMatchup` updated for a better flow

## [v0.21.0]

- `apiKey` is a new required parameter used for SDK initialization
- `tenantId` remains a required parameter; both must be provided when instantiating `LucraClient`
- Corrected reference from `external_id` to `externalId` in README.md as it relates to metadata

## [v0.20.2]

Added validation for metadata to ensure key/value pairs are of type string.

## [v0.20.1]

Removed deprecation warning for `deepLinkHandler`

## [v0.20.0]

### Added

- New `matchupDeepLinkHandler` setter to configure how matchup invite URLs are generated for sharing. This provides a cleaner API specifically for matchup invitations.
- New `matchupInviteUrl` message type in `LucraClientMessageType` enum for specific matchup invitation handling
- New `LucraMatchupInviteUrlBody` type containing the `matchupId` for invite URL generation

- `deepLinkHandler` setter is not preferred for matchup invitations. Please migrate to `matchupDeepLinkHandler` for better clarity when handling matchup invitations. The old method will continue to work but matchup invitations should be handled with the new approach.

### Matchup Invitation - Migration Guide

**Before:**

```typescript
lucraClient.deepLinkHandler = ({ url }) => {
  // Had to parse the Lucra URL to extract matchupId
  const lucraUrl = new URL(url);
  const matchupId = lucraUrl.pathname.split("/").pop();

  const shareUrl = `${window.location.origin}?matchupId=${matchupId}`;
  lucraClient.sendMessage.deepLinkResponse({ url: shareUrl });
};
```

**After (Recommended):**

```typescript
lucraClient.matchupDeepLinkHandler = (matchupId) => {
  // Receive matchupId directly, just return the URL
  return Promise.resolve(`${window.location.origin}?matchupId=${matchupId}`);
};
```

**Key Benefits:**

- Receive `matchupId` string directly without URL parsing
- Simply return the URL string - response sent automatically
- No need to manually call `deepLinkResponse()`
- More explicit method name for matchup invitations
- Cleaner, more maintainable code
- Better TypeScript support

See README.md for complete migration guide and usage examples.

## [v0.19.0]

### Updated

- The `sendMessage.userUpdated` method can now include valid JSON as part of the `metadata` property on the payload. This `metadata` will be returned on the user object (see SDKLucraUser/SDKClientUser types).

## [v0.18.0]

### Updated

- LucraClient now allows registering a custom `activeMatchupStarted` handler to know when (non-creator) matchup participants have seen the matchup start in real time while viewing the matchup details page

## [v0.17.0]

### Updated

- LucraClient now allows registering a custom `exitLucraHandler` to know when a user has attempted to exit the Lucra experience

## [v0.16.0]

### Updated

- LucraClient constructor now accepts `locationId` to set the location without having to navigate to `home`
- LucraClient constructor has deprecated `useTestUsers` as its now no longer needed to log in with test users
- Calling `.open` on the LucraClient when it's already open will perform a `redirect` instead of incorrectly adding another iframe
- New `loginSuccess` callback that receives the user info. Wait for this callback to fire before sending any messages to LucraClient

## [v0.15.1]

### Updated

- allow payment on iframe

## [v0.15.0]

### Updated

- `matchupStarted` new onMessage event that fires when the matchup owner starts a GYP matchup

## [v0.14.0]

### Updated

- `logout` method now available on the LucraClient

## [v0.13.1]

#### Updated

- `LucraClientConstructor` now allows for using test users via `useTestUsers` property

## [v0.13.0]

### Updated

- `availableRewards` message to send to Lucra if Free To Play is enabled
- `claimReward` message from Lucra if a user is redeeming a Free To Play reward
- `matchupDetails` navigation method no longers accepts a `teamInviteId` as the updated models allow for the user to select their team

## [v0.12.3]

- add support for passing a 10-digit phone number to prefill and auto-send verification SMS

## [v0.12.1]

### Updated

- `redirect` method to redirect an already opened LucraClient

## [v0.12.0]

### Updated

- `home` now accepts a `locationId` parameter to skip the location picker
- all types now come from `/types/types.js`

## [v0.11.2]

### Updated

- `navigationEvent` event with the full url that can be used in the future for deepLinking

## [v0.11.1]

### Updated

- `tournamentJoined` event
- `tournamentDetails` open method

## [v0.11.0]

### Updated

- Fixed imports for non-Bun packages

## [v0.10.13]

### Updated

- Update to `exports`

## [v0.10.12]

### Updated

- Update to `exports`

## [v0.10.11]

### Updated

- Update to `exports`

## [v0.10.10]

### Updated

- Update to `exports`

## [v0.10.9]

### Updated

- Update to `exports`

## [v0.10.8]

### Updated

- `exports` in package.json

## [v0.10.7]

### Updated

- Expose typescript types

## [v0.10.6]

### Updated

- Expose typescript types

## [v0.10.5]

### Updated

- Update the `dist` folder

## [v0.10.4]

### Updated

- Deep linking not setting the `parentUrl`

## [v0.10.3]

### Added

- Updated iframe permissions to allow accelerometer, bluetooth, and gyroscope access

## [v0.10.2]

### Added

- `hideNavigation` param if there is a `gameId` present when calling the LucraClient's `createMatchup` method

## [v0.10.1]

### Updated

- `deepLink` body is now a full URL that can should be passed into the `open.deepLink` method

## [v0.10.0]

### Updated

- New `set` methods for registering handler functions after instantiation of LucraClient
- iframe now allows for `web-share`

## [v0.9.0]

### Updated

- `deepLink` message now accepted

## [v0.8.3]

### Updated

- `theme` optional on `LucraConvertToCreditResponse`

## [v0.8.2]

### Updated

- `LucraConvertToCreditResponse` updated

## [v0.8.1]

### Updated

- new `matchupDetails` method to navigate to an existing matchup to accept

## [v0.8.0]

### Updated

- updates to the `.open` method

## [v0.7.3]

### Updated

- new `enableConvertToCredit` message to send to Lucra

## [v0.7.2]

### Updated

- new `convertToCredit` messages that support withdrawing funds as credit
- `open` now has typed methods for where to open Lucra

## [v0.6.1]

### Updated

- fix typo

## [v0.6.0]

### Updated

- LucraSports -> LucraClient

## [v0.5.2]

### Updated

- remove hostUrl from the constructor

## [v0.5.1]

### Updated

- remove need for hostUrl in the constructor
- fix too early of setting up event listener

## [0.5.0]

### Updated

- `.open` method now contains the `destination` instead of the constructor, allowing you to determine where to open LucraSports at a later time

## [0.4.0]

### Changed

- updated to all the supported events and bugfixes

## [0.3.0]

### Changed

- constructor takes new parameters for Lucra url

## [v0.2.4]

### Added

- `matchupCanceled` and `matchupCompleted` events

## [v0.2.3]

### Added

- default `matchupId` parameter to navigate directly to the wager page

### Fixed

- `login` event should the Lucra User Id as the parameter

## [v0.2.2]

### Fixed

- Include dist folder for releases

## [v0.2.1]

### Fixed

- Include dist folder for releases

## [v0.2.0]

### Fixed

- Include dist folder for releases

## [v0.1.0]

### Added

### Fixed

### Updated

## [v0.0.1]

### Added

- Initial package

### Fixed

### Updated
