export type GameStatus = 'lobby' | 'playing' | 'finished';
export type RoundStatus = 'listening' | 'scoring' | 'revealed';

export interface RoundState {
  status: RoundStatus;
  startedAt: number;
  submittedPlayerIds?: Record<string, true>;
  reveal?: {
    title: string | null;
    artist: string | null;
    correctPlayerIds?: Record<string, true>;
  };
}

export interface GamePublicState {
  joinCode: string;
  status: GameStatus;
  currentRound: number;
  players?: Record<string, { name: string; score: number; joinedAt: number }>;
  rounds?: Record<string, RoundState>;
}

export interface Song {
  spotifyUri: string;
  title: string;
  artist: string;
}

export interface GamePrivateState {
  gmUid: string;
  songs?: Record<string, Song>;
  guesses?: Record<string, Record<string, import('./player').PlayerGuess>>;
}

export interface GameState {
  public: GamePublicState;
  private?: GamePrivateState;
}
