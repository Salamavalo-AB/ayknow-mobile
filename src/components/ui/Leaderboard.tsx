import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, fontWeight } from '../../theme/tokens';

interface LeaderboardProps {
  players: Record<string, { name: string; score: number; joinedAt: number }> | undefined;
  showWinner?: boolean;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ players, showWinner }) => {
  const sorted = Object.entries(players || {})
    .map(([uid, data]) => ({ uid, name: data.name, score: data.score }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.name.localeCompare(b.name);
    });

  if (sorted.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {showWinner ? 'Final Standings' : 'Leaderboard'}
      </Text>
      {sorted.map((player, index) => (
        <View
          key={player.uid}
          style={[styles.row, index === 0 && styles.topRow]}
        >
          <Text style={[styles.position, index === 0 && styles.topText]}>
            {index === 0 && showWinner ? '\u{1F3C6}' : `${index + 1}.`}
          </Text>
          <Text
            style={[styles.name, index === 0 && styles.topText]}
            numberOfLines={1}
          >
            {player.name}
          </Text>
          <Text style={[styles.score, index === 0 && styles.topText]}>
            {player.score}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: spacing.md,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topRow: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderBottomWidth: 0,
    marginBottom: spacing.xs,
  },
  position: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textSecondary,
    width: 32,
  },
  name: {
    fontSize: fontSize.md,
    color: colors.text,
    flex: 1,
  },
  score: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.textSecondary,
  },
  topText: {
    color: colors.primary,
  },
});
