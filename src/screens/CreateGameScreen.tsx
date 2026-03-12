import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components/ui/Button';
import { useGame } from '../contexts/GameContext';
import { colors, spacing, fontSize, fontWeight } from '../theme/tokens';
import type { RootStackParamList } from '../types/navigation';

type Nav = NativeStackNavigationProp<RootStackParamList, 'CreateGame'>;

export const CreateGameScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { gameId, joinCode, isCreating, error, createGame } = useGame();

  useEffect(() => {
    if (!gameId && !isCreating && !error) {
      createGame();
    }
  }, [gameId, isCreating, error, createGame]);

  const handleGoToLobby = () => {
    if (gameId) {
      navigation.navigate('GMLobby', { gameId });
    }
  };

  const handleRetry = () => {
    createGame();
  };

  // Loading state
  if (isCreating) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Creating game...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <View style={styles.buttonContainer}>
          <Button label="Retry" onPress={handleRetry} />
        </View>
      </View>
    );
  }

  // Success state
  if (joinCode && gameId) {
    return (
      <View style={styles.container}>
        <Text style={styles.subtitle}>Your Join Code</Text>
        <Text style={styles.joinCode}>{joinCode}</Text>
        <Text style={styles.hint}>Share this code with your players</Text>
        <View style={styles.buttonContainer}>
          <Button label="Go to Lobby" onPress={handleGoToLobby} />
        </View>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  subtitle: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  joinCode: {
    fontSize: 72,
    fontWeight: fontWeight.bold,
    color: colors.text,
    letterSpacing: 8,
    marginBottom: spacing.md,
  },
  hint: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  loadingText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  errorText: {
    fontSize: fontSize.md,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});
