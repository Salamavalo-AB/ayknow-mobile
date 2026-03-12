import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import { getGamePublicRef, getGamePrivateRef } from '../services/firebaseService';
import { createGame as createGameService, startGame as startGameService, startRound as startRoundService, closeRound as closeRoundService, revealRound as revealRoundService, endGame as endGameService } from '../services/gameService';
import { markGuess as markGuessService } from '../services/scoringService';
import { submitGuess as submitGuessService } from '../services/playerService';
import { openTrack } from '../services/spotifyService';
import { getCurrentUid } from '../services/authService';
import type { GamePublicState, GamePrivateState } from '../types/game';
import type { FirebaseDatabaseTypes } from '@react-native-firebase/database';

interface GameContextValue {
  gameId: string | null;
  joinCode: string | null;
  publicState: GamePublicState | null;
  privateState: GamePrivateState | null;
  isCreating: boolean;
  error: string | null;
  createGame: () => Promise<void>;
  startGame: () => Promise<void>;
  startRound: () => Promise<void>;
  openSpotify: () => Promise<void>;
  submitGuess: (guessText: string) => Promise<void>;
  closeRound: () => Promise<void>;
  markGuess: (playerUid: string, correct: boolean) => Promise<void>;
  revealRound: () => Promise<void>;
  joinGame: (gameId: string, joinCode: string) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextValue | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gameId, setGameId] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [publicState, setPublicState] = useState<GamePublicState | null>(null);
  const [privateState, setPrivateState] = useState<GamePrivateState | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const publicListenerRef = useRef<FirebaseDatabaseTypes.Reference | null>(null);
  const privateListenerRef = useRef<FirebaseDatabaseTypes.Reference | null>(null);

  const unsubscribeListeners = useCallback(() => {
    if (publicListenerRef.current) {
      publicListenerRef.current.off('value');
      publicListenerRef.current = null;
    }
    if (privateListenerRef.current) {
      privateListenerRef.current.off('value');
      privateListenerRef.current = null;
    }
  }, []);

  const subscribePublicOnly = useCallback((id: string) => {
    unsubscribeListeners();

    const publicRef = getGamePublicRef(id);
    publicListenerRef.current = publicRef;
    publicRef.on('value', (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setPublicState(data as GamePublicState);
      }
    });
  }, [unsubscribeListeners]);

  const subscribeToGame = useCallback((id: string) => {
    subscribePublicOnly(id);

    const privateRef = getGamePrivateRef(id);
    privateListenerRef.current = privateRef;
    privateRef.on('value', (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setPrivateState(data as GamePrivateState);
      }
    });
  }, [subscribePublicOnly]);

  const createGame = useCallback(async () => {
    const uid = getCurrentUid();
    if (!uid) {
      setError('Not authenticated. Please restart the app.');
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      const result = await createGameService(uid);
      setGameId(result.gameId);
      setJoinCode(result.joinCode);
      subscribeToGame(result.gameId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create game';
      setError(message);
      console.error('[GameContext] createGame failed:', err);
    } finally {
      setIsCreating(false);
    }
  }, [subscribeToGame]);

  const startGame = useCallback(async () => {
    if (!gameId) {
      setError('No active game to start.');
      return;
    }

    try {
      await startGameService(gameId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start game';
      setError(message);
      console.error('[GameContext] startGame failed:', err);
    }
  }, [gameId]);

  const startRound = useCallback(async () => {
    if (!gameId || !publicState) {
      setError('No active game to start round.');
      return;
    }

    const roundIndex = publicState.currentRound;

    try {
      await startRoundService(gameId, roundIndex);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start round';
      setError(message);
      console.error('[GameContext] startRound failed:', err);
    }
  }, [gameId, publicState]);

  const openSpotify = useCallback(async () => {
    if (!publicState || !privateState?.songs) {
      setError('No song data available.');
      return;
    }

    // After round started, currentRound is roundIndex + 1, so song index is currentRound - 1
    const songIndex = publicState.currentRound - 1;
    const song = privateState.songs[songIndex.toString()];

    if (!song?.spotifyUri) {
      setError('No Spotify URI for this round.');
      return;
    }

    try {
      await openTrack(song.spotifyUri);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to open Spotify';
      Alert.alert('Spotify Error', message);
    }
  }, [publicState, privateState]);

  const submitGuess = useCallback(async (guessText: string) => {
    if (!gameId || !publicState) {
      setError('No active game.');
      return;
    }

    const playerUid = getCurrentUid();
    if (!playerUid) {
      setError('Not authenticated. Please restart the app.');
      return;
    }

    const roundIndex = publicState.currentRound - 1;

    try {
      await submitGuessService(gameId, roundIndex, playerUid, guessText);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit guess';
      setError(message);
      console.error('[GameContext] submitGuess failed:', err);
    }
  }, [gameId, publicState]);

  const closeRound = useCallback(async () => {
    if (!gameId || !publicState) {
      setError('No active game.');
      return;
    }

    const roundIndex = publicState.currentRound - 1;

    try {
      await closeRoundService(gameId, roundIndex);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to close round';
      setError(message);
      console.error('[GameContext] closeRound failed:', err);
    }
  }, [gameId, publicState]);

  const markGuess = useCallback(async (playerUid: string, correct: boolean) => {
    if (!gameId || !publicState) {
      setError('No active game.');
      return;
    }

    const roundIndex = publicState.currentRound - 1;

    try {
      await markGuessService(gameId, roundIndex, playerUid, correct);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to mark guess';
      setError(message);
      console.error('[GameContext] markGuess failed:', err);
    }
  }, [gameId, publicState]);

  const revealRound = useCallback(async () => {
    if (!gameId || !publicState || !privateState?.songs || !privateState?.guesses) {
      setError('No active game or missing data for reveal.');
      return;
    }

    const roundIndex = publicState.currentRound - 1;
    const song = privateState.songs[roundIndex.toString()];
    const guesses = privateState.guesses[roundIndex.toString()] || {};

    if (!song) {
      setError('No song data for this round.');
      return;
    }

    const correctPlayerUids = Object.entries(guesses)
      .filter(([, g]) => g.correct === true)
      .map(([uid]) => uid);

    try {
      await revealRoundService(gameId, roundIndex, song, correctPlayerUids);

      // Check if this is the final round
      const totalSongs = Object.keys(privateState.songs).length;
      const isFinalRound = roundIndex >= totalSongs - 1;

      if (isFinalRound && joinCode) {
        await endGameService(gameId, joinCode);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reveal round';
      setError(message);
      console.error('[GameContext] revealRound failed:', err);
    }
  }, [gameId, joinCode, publicState, privateState]);

  const joinGame = useCallback((id: string, code: string) => {
    setGameId(id);
    setJoinCode(code);
    setError(null);
    subscribePublicOnly(id);
  }, [subscribePublicOnly]);

  const resetGame = useCallback(() => {
    unsubscribeListeners();
    setGameId(null);
    setJoinCode(null);
    setPublicState(null);
    setPrivateState(null);
    setError(null);
  }, [unsubscribeListeners]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      unsubscribeListeners();
    };
  }, [unsubscribeListeners]);

  return (
    <GameContext.Provider
      value={{
        gameId,
        joinCode,
        publicState,
        privateState,
        isCreating,
        error,
        createGame,
        startGame,
        startRound,
        openSpotify,
        submitGuess,
        closeRound,
        markGuess,
        revealRound,
        joinGame,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = (): GameContextValue => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
