// postMessage envelopes between the SDK and the web-app iframe:
// - SDK -> web-app: { type: MessageTypeToLucraClient, body, requestId? }. Every api.*
//   request carries a string requestId; fire-and-forget messages carry none.
// - web-app -> SDK: { type: LucraClientMessageType, data, requestId? }. A response or
//   apiRequestError echoes the requestId of the request it answers; events carry none.
// requestId lives on the envelope, never inside a body type.
export var LucraClientMessageType;
(function (LucraClientMessageType) {
    LucraClientMessageType["achievementsResponse"] = "achievementsResponse";
    LucraClientMessageType["activeMatchupStarted"] = "activeMatchupStarted";
    LucraClientMessageType["apiRequestError"] = "apiRequestError";
    LucraClientMessageType["autoJoinedTournaments"] = "autoJoinedTournaments";
    LucraClientMessageType["autoJoinTournamentsError"] = "autoJoinTournamentsError";
    LucraClientMessageType["claimReward"] = "claimReward";
    LucraClientMessageType["contentHeight"] = "contentHeight";
    LucraClientMessageType["deepLink"] = "deepLink";
    LucraClientMessageType["demographicComplete"] = "demographicComplete";
    LucraClientMessageType["exitLucra"] = "exitLucra";
    LucraClientMessageType["kycComplete"] = "kycComplete";
    LucraClientMessageType["locationGranted"] = "locationGranted";
    LucraClientMessageType["loginSuccess"] = "loginSuccess";
    LucraClientMessageType["logoutComplete"] = "logoutComplete";
    LucraClientMessageType["matchupAccepted"] = "matchupAccepted";
    LucraClientMessageType["matchupCanceled"] = "matchupCanceled";
    LucraClientMessageType["matchupCreated"] = "matchupCreated";
    LucraClientMessageType["matchupInviteUrl"] = "matchupInviteUrl";
    LucraClientMessageType["matchupStarted"] = "matchupStarted";
    LucraClientMessageType["navigationEvent"] = "navigationEvent";
    LucraClientMessageType["startMinigamesSessionResponse"] = "startMinigamesSessionResponse";
    LucraClientMessageType["tournamentJoined"] = "tournamentJoined";
    LucraClientMessageType["tournamentsResponse"] = "tournamentsResponse";
    LucraClientMessageType["tournamentResponse"] = "tournamentResponse";
    LucraClientMessageType["tournamentLeaderboardResponse"] = "tournamentLeaderboardResponse";
    LucraClientMessageType["joinTournamentResponse"] = "joinTournamentResponse";
    LucraClientMessageType["joinTournamentError"] = "joinTournamentError";
    LucraClientMessageType["userInfo"] = "userInfo";
    LucraClientMessageType["initialized"] = "initialized";
    LucraClientMessageType["isLoggedInResponse"] = "isLoggedInResponse";
    LucraClientMessageType["matchupResponse"] = "matchupResponse";
    LucraClientMessageType["matchupDetailsResponse"] = "matchupDetailsResponse";
    LucraClientMessageType["subscribeMatchupDetailsResponse"] = "subscribeMatchupDetailsResponse";
    LucraClientMessageType["matchupDetailsUpdated"] = "matchupDetailsUpdated";
    LucraClientMessageType["createRecreationalGameResponse"] = "createRecreationalGameResponse";
    LucraClientMessageType["acceptRecreationalGameResponse"] = "acceptRecreationalGameResponse";
    LucraClientMessageType["cancelRecreationalGameResponse"] = "cancelRecreationalGameResponse";
    LucraClientMessageType["searchMatchupsByMetadataResponse"] = "searchMatchupsByMetadataResponse";
    LucraClientMessageType["userTournamentRewardsResponse"] = "userTournamentRewardsResponse";
    LucraClientMessageType["claimTournamentRewardResponse"] = "claimTournamentRewardResponse";
    LucraClientMessageType["claimAchievementResponse"] = "claimAchievementResponse";
    LucraClientMessageType["markAchievementViewedResponse"] = "markAchievementViewedResponse";
    LucraClientMessageType["markTournamentRoundViewedResponse"] = "markTournamentRoundViewedResponse";
    LucraClientMessageType["updateUserResponse"] = "updateUserResponse";
    LucraClientMessageType["submitDemographicsResponse"] = "submitDemographicsResponse";
    LucraClientMessageType["identityTokenResponse"] = "identityTokenResponse";
    LucraClientMessageType["userMatchupsResponse"] = "userMatchupsResponse";
    LucraClientMessageType["userMatchupsByTypeStatusResponse"] = "userMatchupsByTypeStatusResponse";
    LucraClientMessageType["minigamesResponse"] = "minigamesResponse";
    LucraClientMessageType["presentMinigameResponse"] = "presentMinigameResponse";
    LucraClientMessageType["minigameClosed"] = "minigameClosed";
    LucraClientMessageType["presentationEnded"] = "presentationEnded";
})(LucraClientMessageType || (LucraClientMessageType = {}));
export var MessageTypeToLucraClient;
(function (MessageTypeToLucraClient) {
    MessageTypeToLucraClient["achievementsRequest"] = "achievementsRequest";
    MessageTypeToLucraClient["autoJoinTournamentsRequest"] = "autoJoinTournamentsRequest";
    MessageTypeToLucraClient["availableRewards"] = "availableRewards";
    MessageTypeToLucraClient["clientUserInfo"] = "clientUserInfo";
    MessageTypeToLucraClient["deepLinkResponse"] = "deepLinkResponse";
    MessageTypeToLucraClient["matchupInviteUrlResponse"] = "matchupInviteUrlResponse";
    MessageTypeToLucraClient["enableExitLucra"] = "enableExitLucra";
    MessageTypeToLucraClient["navigate"] = "navigate";
    MessageTypeToLucraClient["presentation"] = "presentation";
    MessageTypeToLucraClient["tournamentsRequest"] = "tournamentsRequest";
    MessageTypeToLucraClient["tournamentRequest"] = "tournamentRequest";
    MessageTypeToLucraClient["tournamentLeaderboardRequest"] = "tournamentLeaderboardRequest";
    MessageTypeToLucraClient["joinTournamentRequest"] = "joinTournamentRequest";
    MessageTypeToLucraClient["isLoggedInRequest"] = "isLoggedInRequest";
    MessageTypeToLucraClient["matchupRequest"] = "matchupRequest";
    MessageTypeToLucraClient["matchupDetailsRequest"] = "matchupDetailsRequest";
    MessageTypeToLucraClient["subscribeMatchupDetailsRequest"] = "subscribeMatchupDetailsRequest";
    MessageTypeToLucraClient["cancelMatchupDetailsSubscription"] = "cancelMatchupDetailsSubscription";
    MessageTypeToLucraClient["createRecreationalGameRequest"] = "createRecreationalGameRequest";
    MessageTypeToLucraClient["acceptRecreationalGameRequest"] = "acceptRecreationalGameRequest";
    MessageTypeToLucraClient["cancelRecreationalGameRequest"] = "cancelRecreationalGameRequest";
    MessageTypeToLucraClient["searchMatchupsByMetadataRequest"] = "searchMatchupsByMetadataRequest";
    MessageTypeToLucraClient["userTournamentRewardsRequest"] = "userTournamentRewardsRequest";
    MessageTypeToLucraClient["claimTournamentRewardRequest"] = "claimTournamentRewardRequest";
    MessageTypeToLucraClient["claimAchievementRequest"] = "claimAchievementRequest";
    MessageTypeToLucraClient["markAchievementViewedRequest"] = "markAchievementViewedRequest";
    MessageTypeToLucraClient["markTournamentRoundViewedRequest"] = "markTournamentRoundViewedRequest";
    MessageTypeToLucraClient["updateUserRequest"] = "updateUserRequest";
    MessageTypeToLucraClient["submitDemographicsRequest"] = "submitDemographicsRequest";
    MessageTypeToLucraClient["identityTokenRequest"] = "identityTokenRequest";
    MessageTypeToLucraClient["userMatchupsRequest"] = "userMatchupsRequest";
    MessageTypeToLucraClient["userMatchupsByTypeStatusRequest"] = "userMatchupsByTypeStatusRequest";
    MessageTypeToLucraClient["minigamesRequest"] = "minigamesRequest";
    MessageTypeToLucraClient["sdkDiagnostic"] = "sdkDiagnostic";
    MessageTypeToLucraClient["presentMinigameRequest"] = "presentMinigameRequest";
})(MessageTypeToLucraClient || (MessageTypeToLucraClient = {}));
// Message the Lucra web app posts to the opener when a deposit finishes in a
// popup (see client.popup()). The envelope is flat (no nested `data`).
export const LUCRA_POPUP_MESSAGE_TYPE = "LucraPopupMessage";
var account_status_types_enum;
(function (account_status_types_enum) {
    // For free to play sports, a status that indicates they have passed an age assurance check and are verified to play.
    account_status_types_enum["AGE_ASSURED_VERIFIED"] = "AGE_ASSURED_VERIFIED";
    // User blocked by an admin
    account_status_types_enum["BLOCKED"] = "BLOCKED";
    // User account has been closed
    account_status_types_enum["CLOSED"] = "CLOSED";
    // User account has been marked to be closed once contests complete
    account_status_types_enum["CLOSED_PENDING"] = "CLOSED_PENDING";
    // User should be hidden from any client services
    account_status_types_enum["HIDDEN"] = "HIDDEN";
    // User suspended by an admin
    account_status_types_enum["SUSPENDED"] = "SUSPENDED";
    // User has not attempted verification or needs to re-verify
    account_status_types_enum["UNVERIFIED"] = "UNVERIFIED";
    // User needs to scan his/her ID for verification
    account_status_types_enum["USER_SCAN_REQUIRED"] = "USER_SCAN_REQUIRED";
    // There was an error when attempting to verify user
    account_status_types_enum["VERIFICATION_ERROR"] = "VERIFICATION_ERROR";
    // User has attempted verification and failed
    account_status_types_enum["VERIFICATION_FAILED"] = "VERIFICATION_FAILED";
    // User is awaiting a KYC user scan result
    account_status_types_enum["VERIFICATION_SCAN_PENDING"] = "VERIFICATION_SCAN_PENDING";
    // User has been verified
    account_status_types_enum["VERIFIED"] = "VERIFIED";
})(account_status_types_enum || (account_status_types_enum = {}));
// Error codes the web-app can surface for a failed API call. The web-app posts
// an error message carrying one of these codes and the SDK rejects the matching
// API promise with a LucraApiError so clients can react to the specific failure.
// The codes are not specific to one call; docs/2.0_headless.md lists which calls
// surface them.
export var LucraApiErrorCode;
(function (LucraApiErrorCode) {
    LucraApiErrorCode["unverified"] = "UNVERIFIED";
    LucraApiErrorCode["insufficientFunds"] = "INSUFFICIENT_FUNDS";
    LucraApiErrorCode["demographicInformationMissing"] = "DEMOGRAPHIC_INFORMATION_MISSING";
    LucraApiErrorCode["locationError"] = "LOCATION_ERROR";
    // The web-app has no cached geo token, usually because the iframe was never
    // granted browser geolocation permission. The client should present the
    // location-grant page via `dialog().locationGrant()` so a user gesture inside
    // the iframe can unlock location access, then retry the call.
    LucraApiErrorCode["locationNeeded"] = "LOCATION_NEEDED";
    // The user or the matchup's state does not permit the action, for example a
    // blocked account, a matchup that is no longer open, or a cancel by someone
    // other than the creator. Terminal: show `message`, do not retry.
    LucraApiErrorCode["notAllowed"] = "NOT_ALLOWED";
    // Create input failed validation before any network call. Terminal: `message`
    // names the invalid field; fix the input instead of retrying.
    LucraApiErrorCode["invalidAtStake"] = "INVALID_AT_STAKE";
    LucraApiErrorCode["invalidRewardType"] = "INVALID_REWARD_TYPE";
    LucraApiErrorCode["invalidPlayStyle"] = "INVALID_PLAY_STYLE";
    // A join of a tournament the user already played, refused: the previous attempt
    // is not finished yet (clears once it finishes), or every attempt is used. Do
    // not retry as is.
    LucraApiErrorCode["attemptNotFinished"] = "ATTEMPT_NOT_FINISHED";
    LucraApiErrorCode["noAttemptsRemaining"] = "NO_ATTEMPTS_REMAINING";
    // Catch-all for a failure with no more specific code: an API or network
    // error, or a rejection the web-app cannot classify. `message` carries the
    // detail returned by the API when there is one.
    LucraApiErrorCode["apiError"] = "API_ERROR";
})(LucraApiErrorCode || (LucraApiErrorCode = {}));
