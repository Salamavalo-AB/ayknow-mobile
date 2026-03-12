import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ConnectionBanner } from '../components/ui/ConnectionBanner';
import { SpectatorLaunchButton } from '../components/ui/SpectatorLaunchButton';
import { Button } from '../components/ui/Button';
import { GuessList } from '../components/ui/GuessList';
import { Leaderboard } from '../components/ui/Leaderboard';
import { useGame } from '../contexts/GameContext';
import { colors, spacing, fontSize, fontWeight } from '../theme/tokens';
import type { RootStackParamList } from '../types/navigation';

export const GMGameScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { gameId, publicState, privateState, startRound, openSpotify, closeRound, markGuess, revealRound, resetGame } = useGame();
  const [isStartingRound, setIsStartingRound] = useState(false);
  const [isClosingRound, setIsClosingRound] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);

  const currentRound = publicState?.currentRound ?? 0;
  const playerCount = Object.keys(publicState?.players || {}).length;

  // Determine active round state
  const activeRoundIndex = currentRound > 0 ? currentRound - 1 : null;
  const activeRound =
    activeRoundIndex !== null
      ? publicState?.rounds?.[activeRoundIndex.toString()]
      : null;

  // Next round to start (0-based index)
  const nextRoundIndex = currentRound;
  const nextSong = privateState?.songs?.[nextRoundIndex.toString()];

  // Current song (for active round)
  const currentSong =
    activeRoundIndex !== null
      ? privateState?.songs?.[activeRoundIndex.toString()]
      : null;

  // Can start a new round?
  const canStartRound =
    !activeRound || activeRound.status === 'revealed';

  // Correct answer for scoring reference
  const correctAnswer =
    currentSong ? `${currentSong.title} — ${currentSong.artist}` : '';

  // Check if all guesses are marked (for Reveal Results button)
  const currentGuesses =
    activeRoundIndex !== null
      ? privateState?.guesses?.[activeRoundIndex.toString()]
      : undefined;
  const guessEntries = Object.values(currentGuesses || {});
  const allMarked =
    guessEntries.length > 0 &&
    guessEntries.every((g) => g.correct !== null && g.correct !== undefined);

  const handleStartRound = async () => {
    setIsStartingRound(true);
    try {
      await startRound();
    } finally {
      setIsStartingRound(false);
    }
  };

  const handleCloseRound = async () => {
    setIsClosingRound(true);
    try {
      await closeRound();
    } finally {
      setIsClosingRound(false);
    }
  };

  const handleMarkGuess = (playerUid: string, correct: boolean) => {
    markGuess(playerUid, correct);
  };

  const handleRevealRound = async () => {
    setIsRevealing(true);
    try {
      await revealRound();
    } finally {
      setIsRevealing(false);
    }
  };

  return (
    <View style={styles.container}>
      <ConnectionBanner />
      <ScrollView contentContainerStyle={styles.content}>
        {gameId && <SpectatorLaunchButton gameId={gameId} />}
        <Text style={styles.header}>
          {playerCount} {playerCount === 1 ? 'player' : 'players'} connected
        </Text>

        {/* Pre-round: show song preview and start button */}
        {canStartRound && nextSong && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Up Next — Round {nextRoundIndex + 1}
            </Text>
            <Text style={styles.songTitle}>{nextSong.title}</Text>
            <Text style={styles.songArtist}>{nextSong.artist}</Text>
            <Button
              label={
                isStartingRound
                  ? 'Starting...'
                  : `Start Round ${nextRoundIndex + 1}`
              }
              onPress={handleStartRound}
              disabled={isStartingRound}
              style={styles.button}
            />
          </View>
        )}

        {/* Active round: listening state */}
        {activeRound && activeRound.status === 'listening' && (
          <View style={styles.section}>
            <Text style={styles.roundStatus}>
              Round {currentRound} — Listening...
            </Text>
            {currentSong && (
              <>
                <Text style={styles.songTitle}>{currentSong.title}</Text>
                <Text style={styles.songArtist}>{currentSong.artist}</Text>
              </>
            )}
            <Button
              label="Open in Spotify"
              onPress={openSpotify}
              variant="secondary"
              style={styles.button}
            />
            <GuessList
              guesses={privateState?.guesses?.[activeRoundIndex!.toString()]}
              players={publicState?.players}
              playerCount={playerCount}
            />
            <Button
              label={isClosingRound ? 'Closing...' : 'Close Round'}
              onPress={handleCloseRound}
              disabled={isClosingRound}
              style={styles.button}
            />
          </View>
        )}

        {/* Scoring state — GM marks guesses */}
        {activeRound && activeRound.status === 'scoring' && (
          <View style={styles.section}>
            <Text style={styles.roundStatus}>
              Round {currentRound} — Scoring
            </Text>
            <GuessList
              guesses={currentGuesses}
              players={publicState?.players}
              playerCount={playerCount}
              scoringMode
              onMarkGuess={handleMarkGuess}
              correctAnswer={correctAnswer}
            />
            <Button
              label={isRevealing ? 'Revealing...' : 'Reveal Results'}
              onPress={handleRevealRound}
              disabled={!allMarked || isRevealing}
              style={styles.button}
            />
          </View>
        )}

        {/* Revealed state — show answer and leaderboard (not when game is finished) */}
        {activeRound && activeRound.status === 'revealed' && publicState?.status !== 'finished' && (
          <View style={styles.section}>
            <Text style={styles.roundStatus}>
              Round {currentRound} — Revealed
            </Text>
            {activeRound.reveal?.title && (
              <Text style={styles.revealAnswer}>
                {activeRound.reveal.title} — {activeRound.reveal.artist}
              </Text>
            )}
            <Leaderboard players={publicState?.players} />
          </View>
        )}

        {/* Game finished — final leaderboard */}
        {publicState?.status === 'finished' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Game Over</Text>
            <Leaderboard players={publicState?.players} showWinner />
            <Button
              label="New Game"
              onPress={() => {
                resetGame();
                navigation.navigate('CreateGame');
              }}
              style={styles.button}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  section: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  roundStatus: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.md,
  },
  songTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  songArtist: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  revealAnswer: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.success,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  button: {
    width: '100%',
    marginTop: spacing.md,
  },
});
