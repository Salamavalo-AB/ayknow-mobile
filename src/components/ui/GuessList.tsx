import React from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import type { PlayerGuess, Player } from '../../types/player';
import { colors, spacing, fontSize, fontWeight } from '../../theme/tokens';

interface GuessListProps {
  guesses: Record<string, PlayerGuess> | undefined;
  players: Record<string, Player> | undefined;
  playerCount: number;
  scoringMode?: boolean;
  onMarkGuess?: (playerUid: string, correct: boolean) => void;
  correctAnswer?: string;
}

export const GuessList: React.FC<GuessListProps> = ({
  guesses,
  players,
  playerCount,
  scoringMode = false,
  onMarkGuess,
  correctAnswer,
}) => {
  const guessEntries = Object.entries(guesses || {});
  const guessCount = guessEntries.length;

  return (
    <View style={styles.container}>
      {scoringMode && correctAnswer && (
        <Text style={styles.correctAnswer}>Answer: {correctAnswer}</Text>
      )}
      <Text style={styles.countHeader}>
        {guessCount}/{playerCount} guesses in
      </Text>
      <FlatList
        data={guessEntries}
        keyExtractor={([playerUid]) => playerUid}
        scrollEnabled={false}
        renderItem={({ item: [playerUid, guess] }) => {
          const playerName = players?.[playerUid]?.name ?? 'Unknown';
          const isMarked = guess.correct !== null && guess.correct !== undefined;

          return (
            <View style={styles.guessRow}>
              <View style={styles.guessInfo}>
                <Text style={styles.playerName}>{playerName}</Text>
                <Text style={styles.guessText}>{guess.text}</Text>
              </View>
              {scoringMode && (
                <View style={styles.scoringButtons}>
                  {isMarked ? (
                    <Text
                      style={[
                        styles.markedIndicator,
                        guess.correct ? styles.markedCorrect : styles.markedIncorrect,
                      ]}
                    >
                      {guess.correct ? '\u2713' : '\u2717'}
                    </Text>
                  ) : (
                    <>
                      <Pressable
                        style={[styles.markButton, styles.correctButton]}
                        onPress={() => onMarkGuess?.(playerUid, true)}
                      >
                        <Text style={styles.correctButtonText}>Correct</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.markButton, styles.incorrectButton]}
                        onPress={() => onMarkGuess?.(playerUid, false)}
                      >
                        <Text style={styles.incorrectButtonText}>Incorrect</Text>
                      </Pressable>
                    </>
                  )}
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No guesses yet...</Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: spacing.md,
  },
  correctAnswer: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
  },
  countHeader: {
    fontSize: fontSize.md,
    color: colors.text,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  guessRow: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
    marginBottom: spacing.xs,
    alignItems: 'center',
  },
  guessInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginRight: spacing.md,
    minWidth: 80,
  },
  guessText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  scoringButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  markButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 4,
    marginLeft: spacing.xs,
  },
  correctButton: {
    backgroundColor: colors.success,
  },
  incorrectButton: {
    backgroundColor: colors.error,
  },
  correctButtonText: {
    fontSize: fontSize.sm,
    color: colors.textLight,
    fontWeight: fontWeight.semibold,
  },
  incorrectButtonText: {
    fontSize: fontSize.sm,
    color: colors.textLight,
    fontWeight: fontWeight.semibold,
  },
  markedIndicator: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  markedCorrect: {
    color: colors.success,
  },
  markedIncorrect: {
    color: colors.error,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
});
