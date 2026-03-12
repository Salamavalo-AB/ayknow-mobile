import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ConnectionBanner } from '../components/ui/ConnectionBanner';
import { Button } from '../components/ui/Button';
import { TextInput } from '../components/ui/TextInput';
import { Leaderboard } from '../components/ui/Leaderboard';
import { useGame } from '../contexts/GameContext';
import { usePlayer } from '../contexts/PlayerContext';
import { colors, spacing, fontSize, fontWeight } from '../theme/tokens';

export const PlayerGameScreen: React.FC = () => {
  const { publicState, submitGuess } = useGame();
  const { uid: playerUid } = usePlayer();
  const [guessText, setGuessText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentRound = publicState?.currentRound ?? 0;

  // Determine active round state
  const activeRoundIndex = currentRound > 0 ? currentRound - 1 : null;
  const activeRound =
    activeRoundIndex !== null
      ? publicState?.rounds?.[activeRoundIndex.toString()]
      : null;

  // Check if player already submitted for this round
  const hasSubmitted = !!(
    playerUid &&
    activeRound?.submittedPlayerIds?.[playerUid]
  );

  const handleSubmitGuess = async () => {
    const trimmed = guessText.trim();
    if (!trimmed) return;

    setIsSubmitting(true);
    try {
      await submitGuess(trimmed);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ConnectionBanner />
      <View style={styles.content}>
        {/* No active round yet */}
        {!activeRound && (
          <>
            <Text style={styles.title}>Game started</Text>
            <Text style={styles.subtitle}>Waiting for round to begin...</Text>
          </>
        )}

        {/* Round is listening — show guess input or submitted confirmation */}
        {activeRound?.status === 'listening' && (
          <>
            <Text style={styles.roundStatus}>
              Round {currentRound} — Listening...
            </Text>
            <View style={styles.guessSection}>
              {hasSubmitted ? (
                <Text style={styles.submittedText}>
                  Guess submitted — waiting for round to close
                </Text>
              ) : (
                <>
                  <TextInput
                    label="Your guess"
                    placeholder="What song is this?"
                    value={guessText}
                    onChangeText={setGuessText}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isSubmitting}
                  />
                  <Button
                    label={isSubmitting ? 'Submitting...' : 'Submit Guess'}
                    onPress={handleSubmitGuess}
                    disabled={isSubmitting || !guessText.trim()}
                    style={styles.button}
                  />
                </>
              )}
            </View>
          </>
        )}

        {/* Round is scoring */}
        {activeRound?.status === 'scoring' && (
          <>
            <Text style={styles.roundStatus}>
              Round {currentRound}
            </Text>
            <Text style={styles.subtitle}>Scoring in progress...</Text>
          </>
        )}

        {/* Round is revealed — show answer, result, score, leaderboard (not when game is finished) */}
        {activeRound?.status === 'revealed' && publicState?.status !== 'finished' && (
          <>
            <Text style={styles.roundStatus}>
              Round {currentRound} — Results
            </Text>
            {activeRound.reveal?.title && (
              <Text style={styles.revealAnswer}>
                {activeRound.reveal.title} — {activeRound.reveal.artist}
              </Text>
            )}
            {playerUid && (
              <Text
                style={
                  activeRound.reveal?.correctPlayerIds?.[playerUid]
                    ? styles.correctText
                    : styles.incorrectText
                }
              >
                {activeRound.reveal?.correctPlayerIds?.[playerUid]
                  ? 'Correct!'
                  : 'Incorrect'}
              </Text>
            )}
            <Text style={styles.scoreText}>
              Your score: {publicState?.players?.[playerUid ?? '']?.score ?? 0}
            </Text>
            <Leaderboard players={publicState?.players} />
          </>
        )}

        {/* Game finished — final leaderboard */}
        {publicState?.status === 'finished' && (() => {
          const sortedPlayers = Object.entries(publicState?.players || {})
            .map(([uid, data]) => ({ uid, name: data.name, score: data.score }))
            .sort((a, b) => {
              if (b.score !== a.score) return b.score - a.score;
              return a.name.localeCompare(b.name);
            });
          const playerRank = sortedPlayers.findIndex((p) => p.uid === playerUid) + 1;
          const playerScore = publicState?.players?.[playerUid ?? '']?.score ?? 0;

          return (
            <>
              <Text style={styles.title}>Game Over</Text>
              {playerRank > 0 && (
                <Text style={styles.rankText}>
                  You placed #{playerRank} with {playerScore} {playerScore === 1 ? 'point' : 'points'}!
                </Text>
              )}
              <Text style={styles.subtitle}>Thanks for playing!</Text>
              <Leaderboard players={publicState?.players} showWinner />
            </>
          );
        })()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  roundStatus: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.lg,
  },
  guessSection: {
    width: '100%',
    alignItems: 'center',
  },
  submittedText: {
    fontSize: fontSize.md,
    color: colors.success,
    fontWeight: fontWeight.semibold,
    textAlign: 'center',
  },
  revealAnswer: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  correctText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.success,
    marginBottom: spacing.sm,
  },
  incorrectText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  scoreText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  rankText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    marginTop: spacing.md,
  },
});
