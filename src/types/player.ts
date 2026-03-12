export interface Player {
  name: string;
  score: number;
  joinedAt: number;
}

export type PlayerRole = 'gm' | 'player' | null;

export interface PlayerGuess {
  text: string;
  submittedAt: number;
  correct: boolean | null;
}
