import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components/ui/Button';
import { ConnectionBanner } from '../components/ui/ConnectionBanner';
import { SpectatorLaunchButton } from '../components/ui/SpectatorLaunchButton';
import { useGame } from '../contexts/GameContext';
import { colors, spacing, fontSize, fontWeight } from '../theme/tokens';
import type { RootStackParamList } from '../types/navigation';

type Nav = NativeStackNavigationProp<RootStackParamList, 'GMLobby'>;

export const GMLobbyScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { gameId, publicState, joinCode, startGame } = useGame();
  const [isStarting, setIsStarting] = useState(false);

  const players = Object.entries(publicState?.players || {}).map(
    ([uid, data]) => ({ uid, name: data.name }),
  );

  // Navigate to GMGameScreen when status changes to 'playing'
  useEffect(() => {
    if (publicState?.status === 'playing' && gameId) {
      navigation.navigate('GMGame', { gameId });
    }
  }, [publicState?.status, gameId, navigation]);

  const handleStartGame = async () => {
    setIsStarting(true);
    try {
      await startGame();
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ConnectionBanner />
      <View style={styles.content}>
        {gameId && <SpectatorLaunchButton gameId={gameId} />}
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
            <Text style={styles.emptyText}>Waiting for players to join...</Text>
          }
        />

        <View style={styles.buttonContainer}>
          <Button
            label={isStarting ? 'Starting...' : 'Start Game'}
            onPress={handleStartGame}
            disabled={isStarting}
          />
        </View>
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
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
    marginTop: spacing.xl,
  },
});
