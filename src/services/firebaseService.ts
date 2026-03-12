import database from '@react-native-firebase/database';
import { FIREBASE_PATHS } from '../config/constants';

export const db = database();

export const getGameRef = (gameId: string) =>
  db.ref(`${FIREBASE_PATHS.GAMES}/${gameId}`);

export const getGamePublicRef = (gameId: string) =>
  db.ref(`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}`);

export const getGamePrivateRef = (gameId: string) =>
  db.ref(`${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PRIVATE}`);

export const getJoinCodeRef = (code: string) =>
  db.ref(`${FIREBASE_PATHS.JOIN_CODES}/${code}`);

export const getPlayersRef = (gameId: string) =>
  db.ref(
    `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/${FIREBASE_PATHS.PLAYERS}`
  );

export const getRoundRef = (gameId: string, roundIndex: number) =>
  db.ref(
    `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PUBLIC}/${FIREBASE_PATHS.ROUNDS}/${roundIndex}`
  );

export const getGuessesRef = (gameId: string, roundIndex: number) =>
  db.ref(
    `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PRIVATE}/${FIREBASE_PATHS.GUESSES}/${roundIndex}`
  );

export const getSongsRef = (gameId: string) =>
  db.ref(
    `${FIREBASE_PATHS.GAMES}/${gameId}/${FIREBASE_PATHS.PRIVATE}/${FIREBASE_PATHS.SONGS}`
  );

export const getConnectionRef = () => db.ref('.info/connected');

export { database };
