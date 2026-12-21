export const APP_NAME = "PARTY GOAT";
export const THEME_COLOR = "#0e0c13";

export const MIN_PLAYERS = 3;
// Card games without a player list only need someone to read to.
export const MIN_CARD_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const MAX_PLAYER_NAME_LENGTH = 16;

export const DISCUSSION_MINUTES_OPTIONS = [0, 2, 3, 5] as const;
export const DEFAULT_DISCUSSION_MINUTES = 3;

export const DEFAULT_MAX_SPICE = 1;
export const DEFAULT_THEME = "lime";
export const MAX_SPICE = 3;
export const MAX_SELECTED_PACKS = 5;

export const MAX_ANSWER_LENGTH = 60;
export const TIMER_WARNING_SECONDS = 10;
export const TIMER_BONUS_SECONDS = 30;

export const BACKUP_FORMAT_VERSION = 1;

// Query flag on a setup URL: start the game at once if setup is complete (home "play again").
export const QUICK_START_PARAM = "go";
