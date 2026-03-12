import { db, database, getGamePublicRef, getJoinCodeRef, getRoundRef } from './firebaseService';
import {
  FIREBASE_PATHS,
  JOIN_CODE_LENGTH,
  JOIN_CODE_EXPIRY_HOURS,
} from '../config/constants';
import { SONGS } from '../config/songs';
import type { Song } from '../types/game';

const MAX_JOIN_CODE_RETRIES = 5;

/**
 * Generate a random 6-digit numeric join code, padded with leading zeros.
 */
const generateRandomCode = (): string => {
  const max = Math.pow(10, JOIN_CODE_LENGTH);
  const code = Math.floor(Math.random() * max);
  return code.toString().padStart(JOIN_CODE_LENGTH, '0');
};

/**
 * Generate a unique join code by checking Firebase for collisions.
 * Retries up to MAX_JOIN_CODE_RETRIES times.
 */
export const generateJoinCode = async (): Promise<string> => {
  for (let attempt = 0; attempt < MAX_JOIN_CODE_RETRIES; attempt++) {
    const code = generateRandomCode();
    const snapshot = await getJoinCodeRef(code).once('value');

    if (!snapshot.exists() || snapshot.val()?.status !== 'active') {
      return code;
    }
    console.log(`[gameService] Join code ${code} collision, retrying (${attempt + 1}/${MAX_JOIN_CODE_RETRIES})`);
  }

  throw new Error('Failed to generate unique join code after maximum retries');
};

/**
 * Create a new game session with all required Firebase nodes.
 * Uses multi-path update for atomic write.
 */
export const createGame = async (gmUid: string): Promise<{ gameId: string; joinCode: string }> => {
  const joinCode = await generateJoinCode();

  // Generate a unique game ID using Firebase push key
  const gameId = db.ref(FIREBASE_PATHS.GAMES).push().key;
  if (!gameId) {
    throw new Error('Failed to generate game ID');
  }

  // Build songs object indexed by round number
  const songsData: Record<string, Song> = {};
  SONGS.forEach((song, index) => {
    songsData[index.toString()] = song;
  });

  // Compute expiry timestamp client-side
  const expiresAt = Date.now() + JOIN_CODE_EXPIRY_HOURS * 60 * 60 * 1000;

  // Multi-path update for atomic write
  const updates: Record<string, unknown> = {
    // Public game state
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/joinCode`]: joinCode,
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/status`]: 'lobby',
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/currentRound`]: 0,

    // Private game state
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PRIVATE}/gmUid`]: gmUid,
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PRIVATE}/${FIREBASE_PATHS.SONGS}`]: songsData,

    // Join code index
    [`${FIREBASE_PATHS.JOIN_CODES}/${joinCode}/gameId`]: gameId,
    [`${FIREBASE_PATHS.JOIN_CODES}/${joinCode}/status`]: 'active',
    [`${FIREBASE_PATHS.JOIN_CODES}/${joinCode}/expiresAt`]: expiresAt,
  };

  await db.ref().update(updates);

  console.log(`[gameService] Game created: ${gameId} with join code: ${joinCode}`);

  return { gameId, joinCode };
};

/**
 * Start the game by setting status to 'playing'.
 */
export const startGame = async (gameId: string): Promise<void> => {
  await getGamePublicRef(gameId).child('status').set('playing');
  console.log(`[gameService] Game started: ${gameId}`);
};

/**
 * Start a new round. Writes round node with 'listening' status,
 * initializes reveal as null (answer hidden), and increments currentRound.
 * Uses multi-path atomic update.
 */
export const startRound = async (
  gameId: string,
  roundIndex: number,
): Promise<void> => {
  const roundPath = `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/${FIREBASE_PATHS.ROUNDS}/${roundIndex}`;

  const updates: Record<string, unknown> = {
    [`${roundPath}/status`]: 'listening',
    [`${roundPath}/startedAt`]: database.ServerValue.TIMESTAMP,
    [`${roundPath}/${FIREBASE_PATHS.REVEAL}/title`]: null,
    [`${roundPath}/${FIREBASE_PATHS.REVEAL}/artist`]: null,
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/currentRound`]:
      roundIndex + 1,
  };

  await db.ref().update(updates);
  console.log(
    `[gameService] Round ${roundIndex + 1} started for game: ${gameId}`,
  );
};

/**
 * Close a round by setting its status to 'scoring'.
 * Players can no longer submit guesses after this.
 */
export const closeRound = async (
  gameId: string,
  roundIndex: number,
): Promise<void> => {
  await getRoundRef(gameId, roundIndex).child('status').set('scoring');
  console.log(
    `[gameService] Round ${roundIndex + 1} closed for scoring in game: ${gameId}`,
  );
};

/**
 * Reveal round results. Copies song info into public reveal node,
 * populates correctPlayerIds, and sets status to 'revealed'.
 * Uses multi-path atomic update.
 */
export const revealRound = async (
  gameId: string,
  roundIndex: number,
  song: Song,
  correctPlayerUids: string[],
): Promise<void> => {
  const roundPath = `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/${FIREBASE_PATHS.ROUNDS}/${roundIndex}`;

  const correctPlayerIds: Record<string, true> = {};
  correctPlayerUids.forEach((uid) => {
    correctPlayerIds[uid] = true;
  });

  const updates: Record<string, unknown> = {
    [`${roundPath}/${FIREBASE_PATHS.REVEAL}/title`]: song.title,
    [`${roundPath}/${FIREBASE_PATHS.REVEAL}/artist`]: song.artist,
    [`${roundPath}/${FIREBASE_PATHS.REVEAL}/correctPlayerIds`]: correctPlayerIds,
    [`${roundPath}/status`]: 'revealed',
  };

  await db.ref().update(updates);
  console.log(
    `[gameService] Round ${roundIndex + 1} revealed for game: ${gameId}`,
  );
};

/**
 * End the game. Sets game status to 'finished' and marks join code as finished.
 * Uses multi-path atomic update.
 */
export const endGame = async (
  gameId: string,
  joinCode: string,
): Promise<void> => {
  const updates: Record<string, unknown> = {
    [`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/status`]: 'finished',
    [`${FIREBASE_PATHS.JOIN_CODES}/${joinCode}/status`]: 'finished',
  };

  await db.ref().update(updates);
  console.log(`[gameService] Game ended: ${gameId}`);
};
