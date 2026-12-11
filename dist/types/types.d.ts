export type LucraEnvironment = "local" | "dev1" | "dev2" | "staging" | "sandbox" | "production";
export declare enum LucraClientMessageType {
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
    presentationEnded = "presentationEnded"
}
export declare enum MessageTypeToLucraClient {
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
    presentMinigameRequest = "presentMinigameRequest"
}
export type LucraDeepLinkResponse = {
    url: string;
};
export type LucraNavigateRequest = {
    pathname: string;
};
export type LucraPresentationBody = {
    presentation: "fullScreen" | "modal" | "sheet";
    screen?: LucraPresentationScreen;
    safeAreaInsetBottom: number;
};
export type LucraPresentationScreen = "login" | "demographics" | "kyc" | "locationGrant" | "withdraw" | "profile" | "wallet" | "minigame";
export type LucraPresentationEndedBody = {
    screen: LucraPresentationScreen;
    outcome: "completed" | "exit";
};
export type LucraAvailableRewards = {
    rewards: LucraReward[];
};
export type LucraUserInfoBody = SDKLucraUser;
export type LucraActiveMatchupStartedBody = {
    matchupId: string;
};
export type LucraMatchupStartedBody = {
    matchupId: string;
};
export type LucraMatchupCreatedBody = {
    matchupId: string;
};
export type LucraMatchupCanceledBody = {
    matchupId: string;
};
export type LucraMatchupAcceptedBody = {
    matchupId: string;
};
export type LucraTournamentJoinedBody = {
    matchupId: string;
};
export type LucraAutoJoinedTournamentsBody = {
    matchupIds: string[];
};
export type LucraDeepLinkBody = {
    url: string;
};
export type LucraMatchupInviteUrlBody = {
    matchupId: string;
};
export type LucraMatchupInviteUrlTransformer = (matchupId: string) => Promise<string | undefined>;
export type LucraNavigationEventBody = {
    url: string;
    page?: LucraPage;
};
export type LucraClaimRewardBody = {
    reward: LucraReward;
};
export type LucraLoginSuccessBody = SDKLucraUser;
export type LucraInitializedBody = {
    success: boolean;
};
export type LucraContentHeightBody = {
    height: number;
};
export type LucraSdkDiagnosticBody = {
    kind: "requestTimeout";
    requestType: MessageTypeToLucraClient;
    timeoutMs: number;
    sdkVersion: string;
};
export type LucraDialog = {
    close: () => void;
    onClose: (callback: () => void) => void;
};
export declare const LUCRA_POPUP_MESSAGE_TYPE = "LucraPopupMessage";
export type LucraPopupResult = {
    toastType: "success" | "error";
    message: string;
};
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
export type LucraPage = "add-funds" | "create-matchup" | "demographicform" | "home" | "id-scan-complete" | "kyc" | "logout" | "matchup-details" | "profile" | "search" | "tournament-details" | "transactions" | "withdraw-funds";
export type StateFull = "Alaska" | "Alabama" | "Arkansas" | "Arizona" | "California" | "Colorado" | "Connecticut" | "District of Columbia" | "Delaware" | "Florida" | "Georgia" | "Hawaii" | "Iowa" | "Idaho" | "Illinois" | "Indiana" | "Kansas" | "Kentucky" | "Louisiana" | "Massachusetts" | "Maryland" | "Maine" | "Michigan" | "Minnesota" | "Missouri" | "Mississippi" | "Montana" | "North Carolina" | "North Dakota" | "Nebraska" | "New Hampshire" | "New Jersey" | "New Mexico" | "Nevada" | "New York" | "Ohio" | "Oklahoma" | "Oregon" | "Pennsylvania" | "Rhode Island" | "South Carolina" | "South Dakota" | "Tennessee" | "Texas" | "Utah" | "Virginia" | "Vermont" | "Washington" | "Wisconsin" | "West Virginia" | "Wyoming";
export type StateCode = "AK" | "AL" | "AR" | "AZ" | "CA" | "CO" | "CT" | "DC" | "DE" | "FL" | "GA" | "HI" | "IA" | "ID" | "IL" | "IN" | "KS" | "KY" | "LA" | "MA" | "MD" | "ME" | "MI" | "MN" | "MO" | "MS" | "MT" | "NC" | "ND" | "NE" | "NH" | "NJ" | "NM" | "NV" | "NY" | "OH" | "OK" | "OR" | "PA" | "RI" | "SC" | "SD" | "TN" | "TX" | "UT" | "VA" | "VT" | "WA" | "WI" | "WV" | "WY";
declare enum account_status_types_enum {
    AGE_ASSURED_VERIFIED = "AGE_ASSURED_VERIFIED",
    BLOCKED = "BLOCKED",
    CLOSED = "CLOSED",
    CLOSED_PENDING = "CLOSED_PENDING",
    HIDDEN = "HIDDEN",
    SUSPENDED = "SUSPENDED",
    UNVERIFIED = "UNVERIFIED",
    USER_SCAN_REQUIRED = "USER_SCAN_REQUIRED",
    VERIFICATION_ERROR = "VERIFICATION_ERROR",
    VERIFICATION_FAILED = "VERIFICATION_FAILED",
    VERIFICATION_SCAN_PENDING = "VERIFICATION_SCAN_PENDING",
    VERIFIED = "VERIFIED"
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
export type LucraClaimAchievementBody = {
    userAchievementId: string;
};
export type LucraClaimAchievementResult = LucraClaimAchievementBody;
export type LucraMarkAchievementViewedBody = {
    userAchievementId: string;
};
export type LucraMarkAchievementViewedResult = LucraMarkAchievementViewedBody;
export type LucraUpdateUserBody = SDKClientUser;
export type LucraUpdateUserResult = Record<string, never>;
export type LucraSubmitDemographicsBody = {
    dobDay: number;
    dobMonth: number;
    dobYear: number;
    email: string;
    zip?: string;
    firstName?: string;
    lastName?: string;
};
export type LucraSubmitDemographicsResult = Record<string, never>;
export type LucraIdentityTokenResponse = {
    token: string;
    expiresIn: number;
    expiresAt: string;
};
export type LucraUserTournamentReward = {
    rewardId: string;
    matchupId: string;
    matchupTitle: string;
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
export type LucraUserTournamentRewardsInput = {
    matchupId?: string;
    viewed?: boolean;
    claimed?: boolean;
};
export type LucraUserTournamentRewardsResponse = {
    rewards: LucraUserTournamentReward[];
};
export type LucraClaimTournamentRewardBody = {
    rewardId: string;
};
export type LucraClaimTournamentRewardResult = LucraClaimTournamentRewardBody;
export type LucraTournament = {
    matchupId: string;
    canJoinTournament?: boolean | null;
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
            max_attempts?: number | null;
        } | null;
        pool_payout_reward_structures: {
            place: number;
            value?: number | null;
            type: string;
        }[];
        pool_tournament_leaderboard_aggregate: {
            aggregate?: {
                count: number;
            } | null;
        };
    } | null;
};
export type LucraTournamentsResponse = {
    tournaments: LucraTournament[];
};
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
export type LucraTournamentLeaderboardResponse = {
    ui_tournament_details: LucraTournamentDetail | null;
};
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
export type LucraJoinTournamentBody = {
    matchupId: string;
    joinCode?: string;
};
export type LucraMarkTournamentRoundViewedBody = {
    matchupId: string;
    attempt: number;
};
export type LucraMarkTournamentRoundViewedResult = LucraMarkTournamentRoundViewedBody;
export type LucraPlayStyle = "GROUP_VS_GROUP" | "FREE_FOR_ALL";
export type LucraMatchupStatus = "OPEN" | "CONFIRMED" | "LOCKED" | "PENDING_OUTCOMES" | "ON_HOLD" | "DISPUTE" | "CLOSED" | "CLOSED_TIE" | "CANCELED_BY_OWNER" | "CANCELED_DISPUTE" | "CANCELED_GAME_CANCELED" | "CANCELED_NOT_ACCEPTED" | "CANCELED_PLAYER_INACTIVE" | "CANCELED_THROUGH_API" | "CANCELED_TIMEOUT";
export type LucraCashStake = {
    type: "CASH";
    amount: number;
};
export type LucraAtStake = LucraCashStake | {
    type: "TENANT_REWARD";
    reward: LucraReward;
};
export type LucraRecreationalGame = {
    gameId: string;
    name: string;
    iconUrl?: string;
};
export type LucraMatchupParticipantGroup = {
    id: string;
    userIds: string[];
};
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
export type LucraRecreationalGameResult = {
    matchupId: string;
    matchup: LucraMatchup | null;
};
export type LucraCancelRecreationalGameResult = {
    matchupId: string;
};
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
    tournament_details?: {
        position: string;
        starts_at?: string | null;
    } | null;
};
export type LucraUserMatchupsPage = {
    matchups: LucraUserMatchup[];
    empty_cta_label: string;
    empty_image_id: string;
    empty_message: string;
    empty_title: string;
    limit: number;
    offset: number;
    sort?: number | null;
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
    matchup_types: {
        type: LucraUserMatchupType;
        label: string;
    }[];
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
export type LucraAcceptRecreationalGameBody = {
    matchupId: string;
    playStyle: LucraPlayStyle;
    teamId?: string;
};
export declare enum LucraApiErrorCode {
    unverified = "UNVERIFIED",
    insufficientFunds = "INSUFFICIENT_FUNDS",
    demographicInformationMissing = "DEMOGRAPHIC_INFORMATION_MISSING",
    locationError = "LOCATION_ERROR",
    locationNeeded = "LOCATION_NEEDED",
    notAllowed = "NOT_ALLOWED",
    invalidAtStake = "INVALID_AT_STAKE",
    invalidRewardType = "INVALID_REWARD_TYPE",
    invalidPlayStyle = "INVALID_PLAY_STYLE",
    attemptNotFinished = "ATTEMPT_NOT_FINISHED",
    noAttemptsRemaining = "NO_ATTEMPTS_REMAINING",
    apiError = "API_ERROR"
}
export type LucraApiErrorBody = {
    code: LucraApiErrorCode;
    message?: string;
};
export type LucraApiRequestErrorBody = LucraApiErrorBody & {
    requestType: MessageTypeToLucraClient;
};
export type LucraIsLoggedInRequestBody = {
    awaitsPending?: boolean;
};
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
export type LucraMinigameOption = {
    mode: LucraMinigameMode;
    amount: number | null;
    groupSize: number | null;
};
export type LucraMinigame = {
    gameId: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
    videoUrl: string | null;
    options: LucraMinigameOption[];
};
export type LucraMinigamesResponse = {
    minigames: LucraMinigame[];
};
export type LucraPresentMinigameBody = {
    gameId: string;
    mode: LucraMinigameMode;
    amount?: number;
    matchupId?: string;
    joinCode?: string;
};
export type LucraPresentMinigameResponse = {
    sessionId: string;
    matchupId: string | null;
};
export type LucraMinigameClosedBody = {
    sessionId: string;
};
export type LucraStartMinigamesSessionResponse = {
    iframe_url: string;
    matchup_id?: string | null;
    session_id: string;
};
export {};
