import { getJoinCodeRef, getPlayersRef, getRoundRef, db, database } from './firebaseService';
import { FIREBASE_PATHS } from '../config/constants';

/**
 * Join a game by code. Validates the code, writes a player node, returns gameId.
 */
export const joinGame = async (
  joinCode: string,
  playerUid: string,
  displayName: string,
): Promise<string> => {
  if (!joinCode) {
    throw new Error('Invalid join code. Please check and try again.');
  }

  // Look up the join code
  const snapshot = await getJoinCodeRef(joinCode).once('value');

  if (!snapshot.exists()) {
    throw new Error('Invalid join code. Please check and try again.');
  }

  const codeData = snapshot.val();

  if (codeData.status !== 'active') {
    throw new Error('This game has ended. Please ask the host for a new code.');
  }

  const { gameId } = codeData;

  // Write player node to public/players/{playerUid}
  await getPlayersRef(gameId).child(playerUid).set({
    name: displayName,
    score: 0,
    joinedAt: database.ServerValue.TIMESTAMP,
  });

  return gameId;
};

/**
 * Submit a guess for the current round.
 * Validates round is in 'listening' state, then atomically writes
 * the guess to private and submittedPlayerIds to public.
 */
export const submitGuess = async (
  gameId: string,
  roundIndex: number,
  playerUid: string,
  guessText: string,
): Promise<void> => {
  // Validate round is still accepting guesses
  const roundSnapshot = await getRoundRef(gameId, roundIndex)
    .child('status')
    .once('value');
  const roundStatus = roundSnapshot.val();

  if (roundStatus !== 'listening') {
    throw new Error('Round is closed — guesses are no longer accepted');
  }

  // Multi-path atomic update: guess data (private) + submittedPlayerIds (public)
  const guessPath = `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PRIVATE}/${FIREBASE_PATHS.GUESSES}/${roundIndex}/${playerUid}`;
  const submittedPath = `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/${FIREBASE_PATHS.ROUNDS}/${roundIndex}/submittedPlayerIds/${playerUid}`;

  const updates: Record<string, unknown> = {
    [`${guessPath}/text`]: guessText,
    [`${guessPath}/submittedAt`]: database.ServerValue.TIMESTAMP,
    [`${guessPath}/correct`]: null,
    [submittedPath]: true,
  };

  await db.ref().update(updates);
  console.log(`[playerService] Guess submitted by ${playerUid} for round ${roundIndex}`);
};
