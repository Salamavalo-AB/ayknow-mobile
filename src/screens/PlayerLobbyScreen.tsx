import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ConnectionBanner } from '../components/ui/ConnectionBanner';
import { useGame } from '../contexts/GameContext';
import { colors, spacing, fontSize, fontWeight } from '../theme/tokens';
import type { RootStackParamList } from '../types/navigation';

type Nav = NativeStackNavigationProp<RootStackParamList, 'PlayerLobby'>;

export const PlayerLobbyScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { gameId, publicState, joinCode } = useGame();

  const players = Object.entries(publicState?.players || {}).map(
    ([uid, data]) => ({ uid, name: data.name }),
  );

  // Navigate to PlayerGameScreen when status changes to 'playing'
  useEffect(() => {
    if (publicState?.status === 'playing' && gameId) {
      navigation.navigate('PlayerGame', { gameId });
    }
  }, [publicState?.status, gameId, navigation]);

  return (
    <View style={styles.container}>
      <ConnectionBanner />
      <View style={styles.content}>
        <Text style={styles.label}>Join Code</Text>
        <Text style={styles.joinCode}>{joinCode}</Text>

        <Text style={styles.playerCount}>
          {players.length} {players.length === 1 ? 'player' : 'players'} connected
        </Text>

        <FlatList
          data={players}
          keyExtractor={(item) => item.uid}
          renderItem={({ item }) => (
            <View style={styles.playerRow}>
              <Text style={styles.playerName}>{item.name}</Text>
            </View>
          )}
          style={styles.playerList}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No players yet...</Text>
          }
        />

        <Text style={styles.waitingText}>Waiting for host to start...</Text>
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
    padding: spacing.lg,
  },
  label: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  joinCode: {
    fontSize: 56,
    fontWeight: fontWeight.bold,
    color: colors.text,
    letterSpacing: 8,
    marginBottom: spacing.lg,
  },
  playerCount: {
    fontSize: fontSize.lg,
    color: colors.text,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  playerList: {
    width: '100%',
    maxWidth: 300,
    flexGrow: 0,
  },
  playerRow: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  playerName: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  waitingText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    marginTop: spacing.xl,
  },
});
