export const FIREBASE_PATHS = {
  GAMES: 'games',
  JOIN_CODES: 'joinCodes',
  PUBLIC: 'public',
  PRIVATE: 'private',
  PLAYERS: 'players',
  ROUNDS: 'rounds',
  SONGS: 'songs',
  GUESSES: 'guesses',
  REVEAL: 'reveal',
} as const;

export const JOIN_CODE_LENGTH = 6;
export const MAX_ROUNDS = 5;
export const JOIN_CODE_EXPIRY_HOURS = 4;
