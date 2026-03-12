import { db, database } from './firebaseService';
import { FIREBASE_PATHS } from '../config/constants';

/**
 * Mark a player's guess as correct or incorrect.
 * Uses multi-path atomic update to write correct status and
 * atomically increment score if correct.
 */
export const markGuess = async (
  gameId: string,
  roundIndex: number,
  playerUid: string,
  correct: boolean,
): Promise<void> => {
  const updates: Record<string, unknown> = {
    // Always write the correct status to the guess
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PRIVATE}/${FIREBASE_PATHS.GUESSES}/${roundIndex}/${playerUid}/correct`]: correct,
  };

  // Only increment score if correct
  if (correct) {
    updates[
      `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/${FIREBASE_PATHS.PLAYERS}/${playerUid}/score`
    ] = database.ServerValue.increment(1);
  }

  await db.ref().update(updates);
  console.log(
    `[scoringService] Marked ${playerUid} as ${correct ? 'correct' : 'incorrect'} for round ${roundIndex}`,
  );
};
