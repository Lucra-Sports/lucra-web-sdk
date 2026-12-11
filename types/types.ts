export type LucraEnvironment =
  | "local"
  | "dev1"
  | "dev2"
  | "staging"
  | "sandbox"
  | "production";

// postMessage envelopes between the SDK and the web-app iframe:
// - SDK -> web-app: { type: MessageTypeToLucraClient, body, requestId? }. Every api.*
//   request carries a string requestId; fire-and-forget messages carry none.
// - web-app -> SDK: { type: LucraClientMessageType, data, requestId? }. A response or
//   apiRequestError echoes the requestId of the request it answers; events carry none.
// requestId lives on the envelope, never inside a body type.
export enum LucraClientMessageType {
  achievementsResponse = "achievementsResponse",
  activeMatchupStarted = "activeMatchupStarted",
  apiRequestError = "apiRequestError",
  autoJoinedTournaments = "autoJoinedTournaments",
  autoJoinTournamentsError = "autoJoinTournamentsError",
  claimReward = "claimReward",
  contentHeight = "contentHeight",
  deepLink = "deepLink",
  demographicComplete = "demographicComplete",
  exitLucra = "exitLucra",
  kycComplete = "kycComplete",
  locationGranted = "locationGranted",
  loginSuccess = "loginSuccess",
  logoutComplete = "logoutComplete",
  matchupAccepted = "matchupAccepted",
  matchupCanceled = "matchupCanceled",
  matchupCreated = "matchupCreated",
  matchupInviteUrl = "matchupInviteUrl",
  matchupStarted = "matchupStarted",
  navigationEvent = "navigationEvent",
  startMinigamesSessionResponse = "startMinigamesSessionResponse",
  tournamentJoined = "tournamentJoined",
  tournamentsResponse = "tournamentsResponse",
  tournamentResponse = "tournamentResponse",
  tournamentLeaderboardResponse = "tournamentLeaderboardResponse",
  joinTournamentResponse = "joinTournamentResponse",
  joinTournamentError = "joinTournamentError",
  userInfo = "userInfo",
  initialized = "initialized",
  isLoggedInResponse = "isLoggedInResponse",
  matchupResponse = "matchupResponse",
  matchupDetailsResponse = "matchupDetailsResponse",
  subscribeMatchupDetailsResponse = "subscribeMatchupDetailsResponse",
  matchupDetailsUpdated = "matchupDetailsUpdated",
  createRecreationalGameResponse = "createRecreationalGameResponse",
  acceptRecreationalGameResponse = "acceptRecreationalGameResponse",
  cancelRecreationalGameResponse = "cancelRecreationalGameResponse",
  searchMatchupsByMetadataResponse = "searchMatchupsByMetadataResponse",
  userTournamentRewardsResponse = "userTournamentRewardsResponse",
  claimTournamentRewardResponse = "claimTournamentRewardResponse",
  claimAchievementResponse = "claimAchievementResponse",
  markAchievementViewedResponse = "markAchievementViewedResponse",
  markTournamentRoundViewedResponse = "markTournamentRoundViewedResponse",
  updateUserResponse = "updateUserResponse",
  submitDemographicsResponse = "submitDemographicsResponse",
  identityTokenResponse = "identityTokenResponse",
  userMatchupsResponse = "userMatchupsResponse",
  userMatchupsByTypeStatusResponse = "userMatchupsByTypeStatusResponse",
  minigamesResponse = "minigamesResponse",
  presentMinigameResponse = "presentMinigameResponse",
  minigameClosed = "minigameClosed",
  presentationEnded = "presentationEnded",
}

export enum MessageTypeToLucraClient {
  achievementsRequest = "achievementsRequest",
  autoJoinTournamentsRequest = "autoJoinTournamentsRequest",
  availableRewards = "availableRewards",
  clientUserInfo = "clientUserInfo",
  deepLinkResponse = "deepLinkResponse",
  matchupInviteUrlResponse = "matchupInviteUrlResponse",
  enableExitLucra = "enableExitLucra",
  navigate = "navigate",
  presentation = "presentation",
  tournamentsRequest = "tournamentsRequest",
  tournamentRequest = "tournamentRequest",
  tournamentLeaderboardRequest = "tournamentLeaderboardRequest",
  joinTournamentRequest = "joinTournamentRequest",
  isLoggedInRequest = "isLoggedInRequest",
  matchupRequest = "matchupRequest",
  matchupDetailsRequest = "matchupDetailsRequest",
  subscribeMatchupDetailsRequest = "subscribeMatchupDetailsRequest",
  cancelMatchupDetailsSubscription = "cancelMatchupDetailsSubscription",
  createRecreationalGameRequest = "createRecreationalGameRequest",
  acceptRecreationalGameRequest = "acceptRecreationalGameRequest",
  cancelRecreationalGameRequest = "cancelRecreationalGameRequest",
  searchMatchupsByMetadataRequest = "searchMatchupsByMetadataRequest",
  userTournamentRewardsRequest = "userTournamentRewardsRequest",
  claimTournamentRewardRequest = "claimTournamentRewardRequest",
  claimAchievementRequest = "claimAchievementRequest",
  markAchievementViewedRequest = "markAchievementViewedRequest",
  markTournamentRoundViewedRequest = "markTournamentRoundViewedRequest",
  updateUserRequest = "updateUserRequest",
  submitDemographicsRequest = "submitDemographicsRequest",
  identityTokenRequest = "identityTokenRequest",
  userMatchupsRequest = "userMatchupsRequest",
  userMatchupsByTypeStatusRequest = "userMatchupsByTypeStatusRequest",
  minigamesRequest = "minigamesRequest",
  sdkDiagnostic = "sdkDiagnostic",
  presentMinigameRequest = "presentMinigameRequest",
}

export type LucraDeepLinkResponse = {
  url: string;
};
export type LucraNavigateRequest = {
  pathname: string;
};
// Sent by the headless client each time a screen opens, before a game starts,
// and again after Lucra restarts while a screen shows: how the screen shows, so
// Lucra can lay it out for it. As a sheet, Lucra sends contentHeight. The
// headless LucraPresentation is this union.
export type LucraPresentationBody = {
  presentation: "fullScreen" | "modal" | "sheet";
  // The screen on show. Optional for Lucra's sake: versions before v1.33.0 send none.
  screen?: LucraPresentationScreen;
  // The page's bottom safe area inset in CSS pixels, 0 when the page reports
  // none. iOS reports one only when the page's viewport meta has
  // viewport-fit=cover. A frame gets no inset of its own, so as a sheet Lucra
  // leaves this much room below its content, in its own colors.
  safeAreaInsetBottom: number;
};

// A screen the headless client shows in the page: its lucra.present method.
export type LucraPresentationScreen =
  | "login"
  | "demographics"
  | "kyc"
  | "locationGrant"
  | "withdraw"
  | "profile"
  | "wallet"
  | "minigame";
// Sent by Lucra when the screen on show ends. The headless client ignores it
// for any other screen. "exit" closes the screen like exitLucra. "completed"
// completes it, except for a screen that already completes on its own message.
// Lucra sends it before any exitLucra for the same ending, because the first of
// the two to arrive decides the result.
export type LucraPresentationEndedBody = {
  screen: LucraPresentationScreen;
  outcome: "completed" | "exit";
};

export type LucraAvailableRewards = {
  rewards: LucraReward[];
};

export type LucraUserInfoBody = SDKLucraUser;
export type LucraActiveMatchupStartedBody = { matchupId: string };
export type LucraMatchupStartedBody = { matchupId: string };
export type LucraMatchupCreatedBody = { matchupId: string };
export type LucraMatchupCanceledBody = { matchupId: string };
export type LucraMatchupAcceptedBody = { matchupId: string };
export type LucraTournamentJoinedBody = { matchupId: string };
export type LucraAutoJoinedTournamentsBody = { matchupIds: string[] };
export type LucraDeepLinkBody = { url: string };
export type LucraMatchupInviteUrlBody = { matchupId: string };
export type LucraMatchupInviteUrlTransformer = (
  matchupId: string
) => Promise<string | undefined>;
export type LucraNavigationEventBody = { url: string; page?: LucraPage };
export type LucraClaimRewardBody = { reward: LucraReward };
export type LucraLoginSuccessBody = SDKLucraUser;
export type LucraInitializedBody = { success: boolean };
// Sent by Lucra while a screen shows as a sheet, each time the height of its
// content changes: CSS pixels, including the room Lucra leaves for the bottom
// safe area. The SDK sizes the sheet to it.
export type LucraContentHeightBody = { height: number };

// Sent to the web app when something fails on the SDK's side of the bridge, so it reaches
// Lucra's error tracking instead of only the host page's console. Carries no host data.
export type LucraSdkDiagnosticBody = {
  kind: "requestTimeout";
  requestType: MessageTypeToLucraClient;
  timeoutMs: number;
  sdkVersion: string;
};

// Handle returned when a Lucra route is opened as a dialog (see client.dialog()).
export type LucraDialog = {
  close: () => void;
  onClose: (callback: () => void) => void;
};

// Message the Lucra web app posts to the opener when a deposit finishes in a
// popup (see client.popup()). The envelope is flat (no nested `data`).
export const LUCRA_POPUP_MESSAGE_TYPE = "LucraPopupMessage";

// Outcome of a deposit performed in a popup, surfaced via LucraPopup.onClose.
export type LucraPopupResult = {
  toastType: "success" | "error";
  message: string;
};

// Handle returned when a Lucra route is opened in a real popup window (see
// client.popup()). onClose receives the deposit result when one was reported
// before the popup closed, or undefined when the user dismissed it.
export type LucraPopup = {
  close: () => void;
  onClose: (callback: (result?: LucraPopupResult) => void) => void;
};

export type LucraClientConstructor = {
  apiKey: string;
  tenantId: string;
  env: LucraEnvironment;
  locationId?: string;
  autoJoin?: boolean;
};

export type LucraEventMap = {
  userInfo: LucraUserInfoBody;
  matchupCreated: LucraMatchupCreatedBody;
  activeMatchupStarted: LucraActiveMatchupStartedBody;
  matchupStarted: LucraMatchupStartedBody;
  matchupAccepted: LucraMatchupAcceptedBody;
  matchupCanceled: LucraMatchupCanceledBody;
  tournamentJoined: LucraTournamentJoinedBody;
  autoJoinedTournaments: LucraAutoJoinedTournamentsBody;
  deepLink: LucraDeepLinkBody;
  navigationEvent: LucraNavigationEventBody;
  claimReward: LucraClaimRewardBody;
  loginSuccess: LucraLoginSuccessBody;
  // Carries no payload: there is no user left to describe, and the sign-out reason is
  // the host's own. `client.user` is already null by the time listeners run.
  logoutComplete: void;
  exitLucra: void;
  kycComplete: void;
  locationGranted: void;
  demographicComplete: void;
  initialized: LucraInitializedBody;
  matchupDetailsUpdated: LucraMatchupDetails;
};

export type LucraClientSendMessage = {
  userUpdated: (data: SDKClientUser) => void;
  deepLinkResponse: (data: LucraDeepLinkResponse) => void;
  navigate: (data: LucraNavigateRequest) => void;
  availableRewards: (data: LucraAvailableRewards) => void;
};

export type LucraClientMessage = (body: {
  type: LucraClientMessageType;
  data: any;
  requestId?: string;
}) => void;

export type LucraPage =
  | "add-funds"
  | "create-matchup"
  | "demographicform"
  | "home"
  | "id-scan-complete"
  | "kyc"
  | "logout"
  | "matchup-details"
  | "profile"
  | "search"
  | "tournament-details"
  | "transactions"
  | "withdraw-funds";

export type StateFull =
  | "Alaska"
  | "Alabama"
  | "Arkansas"
  | "Arizona"
  | "California"
  | "Colorado"
  | "Connecticut"
  | "District of Columbia"
  | "Delaware"
  | "Florida"
  | "Georgia"
  | "Hawaii"
  | "Iowa"
  | "Idaho"
  | "Illinois"
  | "Indiana"
  | "Kansas"
  | "Kentucky"
  | "Louisiana"
  | "Massachusetts"
  | "Maryland"
  | "Maine"
  | "Michigan"
  | "Minnesota"
  | "Missouri"
  | "Mississippi"
  | "Montana"
  | "North Carolina"
  | "North Dakota"
  | "Nebraska"
  | "New Hampshire"
  | "New Jersey"
  | "New Mexico"
  | "Nevada"
  | "New York"
  | "Ohio"
  | "Oklahoma"
  | "Oregon"
  | "Pennsylvania"
  | "Rhode Island"
  | "South Carolina"
  | "South Dakota"
  | "Tennessee"
  | "Texas"
  | "Utah"
  | "Virginia"
  | "Vermont"
  | "Washington"
  | "Wisconsin"
  | "West Virginia"
  | "Wyoming";

export type StateCode =
  | "AK"
  | "AL"
  | "AR"
  | "AZ"
  | "CA"
  | "CO"
  | "CT"
  | "DC"
  | "DE"
  | "FL"
  | "GA"
  | "HI"
  | "IA"
  | "ID"
  | "IL"
  | "IN"
  | "KS"
  | "KY"
  | "LA"
  | "MA"
  | "MD"
  | "ME"
  | "MI"
  | "MN"
  | "MO"
  | "MS"
  | "MT"
  | "NC"
  | "ND"
  | "NE"
  | "NH"
  | "NJ"
  | "NM"
  | "NV"
  | "NY"
  | "OH"
  | "OK"
  | "OR"
  | "PA"
  | "RI"
  | "SC"
  | "SD"
  | "TN"
  | "TX"
  | "UT"
  | "VA"
  | "VT"
  | "WA"
  | "WI"
  | "WV"
  | "WY";

enum account_status_types_enum {
  // For free to play sports, a status that indicates they have passed an age assurance check and are verified to play.
  AGE_ASSURED_VERIFIED = "AGE_ASSURED_VERIFIED",
  // User blocked by an admin
  BLOCKED = "BLOCKED",
  // User account has been closed
  CLOSED = "CLOSED",
  // User account has been marked to be closed once contests complete
  CLOSED_PENDING = "CLOSED_PENDING",
  // User should be hidden from any client services
  HIDDEN = "HIDDEN",
  // User suspended by an admin
  SUSPENDED = "SUSPENDED",
  // User has not attempted verification or needs to re-verify
  UNVERIFIED = "UNVERIFIED",
  // User needs to scan his/her ID for verification
  USER_SCAN_REQUIRED = "USER_SCAN_REQUIRED",
  // There was an error when attempting to verify user
  VERIFICATION_ERROR = "VERIFICATION_ERROR",
  // User has attempted verification and failed
  VERIFICATION_FAILED = "VERIFICATION_FAILED",
  // User is awaiting a KYC user scan result
  VERIFICATION_SCAN_PENDING = "VERIFICATION_SCAN_PENDING",
  // User has been verified
  VERIFIED = "VERIFIED",
}

export type SDKLucraAddress = {
  address?: string;
  addressCont?: string;
  city?: string;
  state?: StateCode;
  zip?: string;
};

export type SDKLucraUser = {
  id?: string;
  username?: string;
  avatarURL?: string;
  phoneNumber?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  address?: SDKLucraAddress;
  balance?: number;
  accountStatus?: account_status_types_enum;
  metadata?: Record<string, string> | null;
};

export type SDKClientUser = {
  username?: string;
  avatarURL?: string;
  phoneNumber?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  address?: SDKLucraAddress;
  metadata?: Record<string, string> | null;
};

export type LucraReward = {
  rewardId: string;
  title: string;
  descriptor: string;
  iconUrl: string;
  bannerIconUrl: string;
  disclaimer: string;
  metadata: unknown;
};

export type LucraAchievement = {
  id: string;
  isEarned: boolean;
  earnedAt?: string | null;
  claimedAt?: string | null;
  viewedAt?: string | null;
  currentProgress: number;
  currentValue: number;
  targetValue: number;
  achievement?: {
    id: string;
    title: string;
    description?: string | null;
    iconUrl?: string | null;
    gameId?: string | null;
    criteriaConfig: unknown;
    criteriaType: string;
    catalogReward?: {
      id: string;
      title: string;
      iconUrl?: string | null;
      descriptor?: string | null;
    } | null;
  } | null;
};

export type LucraAchievementsResponse = {
  achievements: LucraAchievement[];
};

export type LucraClaimAchievementBody = { userAchievementId: string };
export type LucraClaimAchievementResult = LucraClaimAchievementBody;
export type LucraMarkAchievementViewedBody = { userAchievementId: string };
export type LucraMarkAchievementViewedResult = LucraMarkAchievementViewedBody;
export type LucraUpdateUserBody = SDKClientUser;
// Empty: the details are not sent back.
export type LucraUpdateUserResult = Record<string, never>;
// What Lucra's demographics form collects.
export type LucraSubmitDemographicsBody = {
  dobDay: number;
  dobMonth: number;
  dobYear: number;
  email: string;
  zip?: string;
  firstName?: string;
  lastName?: string;
};
// Empty: the demographics are not sent back.
export type LucraSubmitDemographicsResult = Record<string, never>;
// `expiresIn` is the token's life in seconds when it was minted. `expiresAt` is for display only.
export type LucraIdentityTokenResponse = {
  token: string;
  expiresIn: number;
  expiresAt: string;
};

// A reward the user won in a tournament. matchupId is the tournament it was won in.
export type LucraUserTournamentReward = {
  rewardId: string;
  matchupId: string;
  matchupTitle: string;
  // 0 when the user did not place.
  place: number;
  viewedAt?: string | null;
  claimedAt?: string | null;
  reward: {
    type: string;
    title: string;
    disclaimer?: string | null;
    iconUrl?: string | null;
    bannerIconUrl?: string | null;
    config: unknown;
  };
};

// Wire body of userTournamentRewardsRequest.
export type LucraUserTournamentRewardsInput = {
  matchupId?: string;
  viewed?: boolean;
  claimed?: boolean;
};

export type LucraUserTournamentRewardsResponse = {
  rewards: LucraUserTournamentReward[];
};

export type LucraClaimTournamentRewardBody = { rewardId: string };
export type LucraClaimTournamentRewardResult = LucraClaimTournamentRewardBody;

// ---------------------------------------------------------------------------
// Tournament wire shapes.
//
// These mirror the raw GraphQL types returned by lucra-web-app verbatim
// (snake_case where the schema is snake_case, camelCase only where the schema
// itself is). lucra-web-app performs no mapping; consumers reshape into their
// own view models.
// ---------------------------------------------------------------------------

// List item: mirrors RecommendedPoolTournamentCard (get_recommended_pool_tournaments).
export type LucraTournament = {
  matchupId: string;
  canJoinTournament?: boolean | null;
  // Whether the logged in user has joined.
  isUserPresent?: boolean | null;
  matchup?: {
    starts_at?: string | null;
    expires_at?: string | null;
    pool_tournament_details?: {
      game_id?: string | null;
      title: string;
      buy_in_amount: number;
      icon_url?: string | null;
      type: string;
      // How many times a user may play, the first play included.
      max_attempts?: number | null;
    } | null;
    pool_payout_reward_structures: {
      place: number;
      value?: number | null;
      type: string;
    }[];
    pool_tournament_leaderboard_aggregate: {
      aggregate?: { count: number } | null;
    };
  } | null;
};

export type LucraTournamentsResponse = {
  tournaments: LucraTournament[];
};

// Leaderboard: mirrors UITournamentLeaderboard / UITournamentLeaderboardRow.
export type LucraLeaderboardRow = {
  name: string;
  payout?: string | null;
  points?: string | null;
  rank?: number | null;
  userId: string;
};

export type LucraLeaderboardColumn = {
  label: string;
  name: string;
};

export type LucraLeaderboardPagination = {
  limit: number;
  offset: number;
  total_count: number;
};

export type LucraTournamentLeaderboard = {
  columns: LucraLeaderboardColumn[];
  pagination: LucraLeaderboardPagination;
  rows: LucraLeaderboardRow[];
};

export type LucraTournamentLeaderboardInput = {
  matchupId: string;
  limit?: number;
  offset?: number;
};

// Mirrors UITournamentByIdResponse: one raw (unmasked) ui_tournament_details
// page. The consumer's infinite query merges leaderboard rows across pages,
// exactly like the app's UITournamentLeaderboardInfiniteQueryOptions select.
export type LucraTournamentLeaderboardResponse = {
  ui_tournament_details: LucraTournamentDetail | null;
};

// Detail: mirrors UITournament (ui_tournament_details) and its nested types.
export type LucraTournamentTimer = {
  caption: string;
  state: string;
};

export type LucraTournamentGame = {
  game_id?: string | null;
  minigame_enabled: boolean;
};

export type LucraTournamentHowToPlayStep = {
  step: number;
  text: string;
};

export type LucraTournamentConfirmationTerm = {
  description: string;
  title: string;
};

export type LucraTournamentNotice = {
  affected_fields: string[];
  message: string;
  type: string;
};

export type LucraTournamentAttemptScores = {
  attempt: number;
  is_best?: boolean | null;
  score?: number | null;
};

export type LucraTournamentAttemptData = {
  attempts_remaining?: number | null;
  can_join_tournament: boolean;
  icon_type?: string | null;
  is_replayable: boolean;
  modal_title_text?: string | null;
  play_again_recommendation_text?: string | null;
  play_again_recommendation_title?: string | null;
  present_to_user: boolean;
  rank_variation?: number | null;
  remaining_attempts_text?: string | null;
  scores: LucraTournamentAttemptScores[];
  user_present: boolean;
};

export type LucraTournamentCatalogReward = {
  banner_icon_url?: string | null;
  config: unknown;
  descriptor?: string | null;
  disclaimer?: string | null;
  icon_url?: string | null;
  id: string;
  title: string;
  type: string;
};

export type LucraTournamentEarnedReward = {
  id: string;
  place: number;
  reward: LucraTournamentCatalogReward;
};

export type LucraTournamentPayoutReward = {
  amount_label?: string | null;
  catalog_reward?: LucraTournamentCatalogReward | null;
  end_place?: number | null;
  place?: number | null;
  place_label?: string | null;
  position_label?: string | null;
  reward_label?: string | null;
  value?: number | null;
};

export type LucraTournamentPayoutStructure = {
  description: string;
  is_percentage_payout: boolean;
  jackpot_amount?: string | null;
  jackpot_descriptor?: string | null;
  label_description?: string | null;
  label_title?: string | null;
  no_payout: boolean;
  rewards: LucraTournamentPayoutReward[];
  show_amount: boolean;
  title: string;
};

export type LucraTournamentDetail = {
  attempt_data?: LucraTournamentAttemptData | null;
  buy_in_amount?: number | null;
  buy_in_amount_numeric?: number | string | null;
  description?: string | null;
  earned_rewards: LucraTournamentEarnedReward[];
  expires_at?: string | null;
  free_buy_in: boolean;
  game?: LucraTournamentGame | null;
  how_to_play?: LucraTournamentHowToPlayStep[] | null;
  image_url?: string | null;
  is_completed: boolean;
  is_expired: boolean;
  is_not_started: boolean;
  is_private: boolean;
  leaderboard?: LucraTournamentLeaderboard | null;
  max_participants?: number | null;
  notices: LucraTournamentNotice[];
  payout_structure?: LucraTournamentPayoutStructure | null;
  reward_type?: string | null;
  starts_at?: string | null;
  status: string;
  terms: LucraTournamentConfirmationTerm[];
  timer?: LucraTournamentTimer | null;
  title: string;
  total_participants?: number | null;
  user_leaderboard_row?: LucraLeaderboardRow | null;
  visibility_level?: string | null;
};

export type LucraTournamentResponse = {
  tournament: LucraTournamentDetail | null;
};

export type LucraJoinTournamentResponse = {
  matchupId: string;
};

// Wire-only body of joinTournamentRequest, not exported from index.ts. joinCode is
// the code a private tournament asks for, sent only when given.
export type LucraJoinTournamentBody = {
  matchupId: string;
  joinCode?: string;
};

// Marks a finished attempt's result seen, so attempt_data.present_to_user clears.
// attempt is the attempt's number, as in attempt_data.scores.
export type LucraMarkTournamentRoundViewedBody = { matchupId: string; attempt: number };
export type LucraMarkTournamentRoundViewedResult = LucraMarkTournamentRoundViewedBody;

// ---------------------------------------------------------------------------
// Games You Play (recreational game) matchups.
//
// Unlike the tournament shapes above, lucra-web-app maps these into camelCase
// models. Only RECREATIONAL_GAME matchups are returned.
// ---------------------------------------------------------------------------

export type LucraPlayStyle = "GROUP_VS_GROUP" | "FREE_FOR_ALL";

export type LucraMatchupStatus =
  | "OPEN"
  | "CONFIRMED"
  | "LOCKED"
  | "PENDING_OUTCOMES"
  | "ON_HOLD"
  | "DISPUTE"
  | "CLOSED"
  | "CLOSED_TIE"
  | "CANCELED_BY_OWNER"
  | "CANCELED_DISPUTE"
  | "CANCELED_GAME_CANCELED"
  | "CANCELED_NOT_ACCEPTED"
  | "CANCELED_PLAYER_INACTIVE"
  | "CANCELED_THROUGH_API"
  | "CANCELED_TIMEOUT";

export type LucraCashStake = { type: "CASH"; amount: number };

// What a matchup is played for. `reward` reuses LucraReward (the availableRewards item).
export type LucraAtStake =
  | LucraCashStake
  | { type: "TENANT_REWARD"; reward: LucraReward };

export type LucraRecreationalGame = {
  gameId: string;
  name: string;
  iconUrl?: string;
};

export type LucraMatchupParticipantGroup = { id: string; userIds: string[] };

export type LucraMatchup = {
  id: string;
  status: LucraMatchupStatus;
  playStyle: LucraPlayStyle;
  isPublic: boolean;
  createdAt?: string;
  creatorId: string;
  winningGroupId?: string;
  game: LucraRecreationalGame;
  atStake: LucraAtStake;
  participantGroups: LucraMatchupParticipantGroup[];
};

export type LucraMatchupParticipant = {
  userId: string;
  username: string;
  avatarUrl?: string;
  individualPayout?: number;
};

export type LucraMatchupGroup = {
  id: string;
  outcome?: "WIN" | "LOSS" | "TIE";
  score?: number;
  participants: LucraMatchupParticipant[];
};

export type LucraMatchupParticipantScore = {
  userId?: string;
  username?: string;
  avatarUrl?: string;
  place?: number;
  score?: number;
  finishedAt?: string;
  groupId?: string;
};

export type LucraMatchupDetails = {
  matchup: LucraMatchup;
  groups: LucraMatchupGroup[];
  participantScores: LucraMatchupParticipantScore[];
};

export type LucraCreateRecreationalGameInput = {
  gameTypeId: string;
  atStake: LucraAtStake;
  playStyle: LucraPlayStyle;
};

// matchup is null only when the read after a successful create or accept failed. The write succeeded.
export type LucraRecreationalGameResult = {
  matchupId: string;
  matchup: LucraMatchup | null;
};

export type LucraCancelRecreationalGameResult = {
  matchupId: string;
};

// Every filter is optional. One left out is not applied.
export type LucraSearchMatchupsByMetadataInput = {
  gameId?: string;
  locationId?: string;
  matchupId?: string;
  matchupMetadata?: Record<string, unknown>;
};

export type LucraSearchMatchupsByMetadataResponse = {
  matchupIds: string[];
};

export type LucraUserMatchupType = "GAMES" | "SPORTS" | "TOURNAMENTS";

export type LucraUserMatchupStatus = "IN_PROGRESS" | "PENDING" | "RESULTS" | "UPCOMING";

// One of the logged in user's matchups.
export type LucraUserMatchup = {
  id: string;
  created_at?: string | null;
  game_id?: string | null;
  image_url?: string | null;
  name: string;
  status: LucraUserMatchupStatus;
  type: LucraUserMatchupType;
  buy_in_amount?: number | null;
  user_payout?: number | null;
  reward?: unknown;
  game_details?: {
    outcome?: "LOSS" | "TIE" | "WIN" | null;
    subtype: LucraPlayStyle;
    subtype_label: string;
  } | null;
  tournament_details?: { position: string; starts_at?: string | null } | null;
};

// One page of the user's matchups of one type and status. The empty_* fields are the
// text and image Lucra shows when the page has no matchups.
export type LucraUserMatchupsPage = {
  matchups: LucraUserMatchup[];
  empty_cta_label: string;
  empty_image_id: string;
  empty_message: string;
  empty_title: string;
  limit: number;
  offset: number;
  sort?: number | null;
  // A plain string in Lucra's API, unlike a matchup's status.
  status: string;
  status_label: string;
  total_matchups: number;
  type: LucraUserMatchupType;
  type_label: string;
};

export type LucraUserMatchupsGroup = LucraUserMatchupsPage & {
  total_matchups_played: number;
  total_matchups_won: number;
  total_money_won: number;
};

export type LucraUserMatchups = {
  matchup_types: { type: LucraUserMatchupType; label: string }[];
  total_matchups_played: number;
  total_matchups_won: number;
  total_money_won: number;
  user_matchups_by_type_status: LucraUserMatchupsGroup[];
};

export type LucraUserMatchupsInput = {
  limit: number;
};

export type LucraUserMatchupsByTypeStatusInput = {
  type: LucraUserMatchupType;
  status: LucraUserMatchupStatus;
  limit: number;
  offset: number;
};

// Wire-only body of acceptRecreationalGameRequest, not exported from index.ts. teamId is
// the group to join for GROUP_VS_GROUP.
export type LucraAcceptRecreationalGameBody = {
  matchupId: string;
  playStyle: LucraPlayStyle;
  teamId?: string;
};

// Error codes the web-app can surface for a failed API call. The web-app posts
// an error message carrying one of these codes and the SDK rejects the matching
// API promise with a LucraApiError so clients can react to the specific failure.
// The codes are not specific to one call; docs/2.0_headless.md lists which calls
// surface them.
export enum LucraApiErrorCode {
  unverified = "UNVERIFIED",
  insufficientFunds = "INSUFFICIENT_FUNDS",
  demographicInformationMissing = "DEMOGRAPHIC_INFORMATION_MISSING",
  locationError = "LOCATION_ERROR",
  // The web-app has no cached geo token, usually because the iframe was never
  // granted browser geolocation permission. The client should present the
  // location-grant page via `dialog().locationGrant()` so a user gesture inside
  // the iframe can unlock location access, then retry the call.
  locationNeeded = "LOCATION_NEEDED",
  // The user or the matchup's state does not permit the action, for example a
  // blocked account, a matchup that is no longer open, or a cancel by someone
  // other than the creator. Terminal: show `message`, do not retry.
  notAllowed = "NOT_ALLOWED",
  // Create input failed validation before any network call. Terminal: `message`
  // names the invalid field; fix the input instead of retrying.
  invalidAtStake = "INVALID_AT_STAKE",
  invalidRewardType = "INVALID_REWARD_TYPE",
  invalidPlayStyle = "INVALID_PLAY_STYLE",
  // A join of a tournament the user already played, refused: the previous attempt
  // is not finished yet (clears once it finishes), or every attempt is used. Do
  // not retry as is.
  attemptNotFinished = "ATTEMPT_NOT_FINISHED",
  noAttemptsRemaining = "NO_ATTEMPTS_REMAINING",
  // Catch-all for a failure with no more specific code: an API or network
  // error, or a rejection the web-app cannot classify. `message` carries the
  // detail returned by the API when there is one.
  apiError = "API_ERROR",
}

export type LucraApiErrorBody = {
  code: LucraApiErrorCode;
  message?: string;
};

// Data of an apiRequestError message: the failure plus the request type it answers, so
// the SDK can reject the matching api.* call.
export type LucraApiRequestErrorBody = LucraApiErrorBody & {
  requestType: MessageTypeToLucraClient;
};

// Body of an isLoggedInRequest. `awaitsPending` declares that this SDK understands an
// interim `pending` answer, so the web-app may defer instead of answering a transient
// `isLoggedIn: false`. It is a per-request capability negotiation: the web-app deploys
// independently of the SDK version a client pins, and an already-shipped SDK sends no
// body at all, so it must never be handed an answer it would read as a final logged-out.
export type LucraIsLoggedInRequestBody = {
  awaitsPending?: boolean;
};

// `pending: true` means auth has not settled yet (a session still being restored, say),
// and the web-app will answer again on the same requestId once it has. The web-app only
// sets it on a request that carried `awaitsPending`, so an older SDK never sees it.
export type LucraIsLoggedInResponse = {
  isLoggedIn: boolean;
  pending?: boolean;
};

export type LucraMinigamesTriggerInput = {
  game_id: string;
  game_mode: "practice" | "1v1" | "free_for_all" | "tournament";
  amount?: number;
  matchup_id?: string;
};

export type LucraMinigameMode = LucraMinigamesTriggerInput["game_mode"];

// One way to start a minigame: a mode, with the amount for "1v1" and "free_for_all".
export type LucraMinigameOption = {
  mode: LucraMinigameMode;
  // The stake to pass as `amount`. null for "practice" and "tournament".
  amount: number | null;
  // How many players a "free_for_all" battle has. null for the other modes.
  groupSize: number | null;
};

// A minigame the tenant offers. It is the same for every user.
export type LucraMinigame = {
  gameId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  // What lucra.present.minigame() accepts for this game, in the order Lucra shows
  // them: practice first, then each mode with its amounts from lowest to highest.
  options: LucraMinigameOption[];
};

export type LucraMinigamesResponse = {
  minigames: LucraMinigame[];
};

// Asks Lucra to start a minigame session and show the game on its own page.
export type LucraPresentMinigameBody = {
  gameId: string;
  mode: LucraMinigameMode;
  // The stake. Ignored for practice (always 0) and for tournament (the tournament's buy in).
  amount?: number;
  // Only for mode "tournament", where it is the tournament id and is required.
  // Lucra refuses it with any other mode.
  matchupId?: string;
  // Only for mode "tournament": the code a private tournament asks for.
  joinCode?: string;
};

// Sent with the request's requestId once the session has started and the game is on
// Lucra's page. A refusal comes back as apiRequestError instead.
export type LucraPresentMinigameResponse = {
  sessionId: string;
  matchupId: string | null;
};

// Sent when the game closes itself.
export type LucraMinigameClosedBody = {
  sessionId: string;
};

export type LucraStartMinigamesSessionResponse = {
  iframe_url: string;
  matchup_id?: string | null;
  session_id: string;
};
