import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components/ui/Button';
import { usePlayer } from '../contexts/PlayerContext';
import { colors, spacing, fontSize, fontWeight } from '../theme/tokens';
import type { RootStackParamList } from '../types/navigation';

type Nav = NativeStackNavigationProp<RootStackParamList, 'RoleSelect'>;

export const RoleSelectScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { setRole, isAuthReady } = usePlayer();

  const handleCreateGame = () => {
    setRole('gm');
    navigation.navigate('CreateGame');
  };

  const handleJoinGame = () => {
    setRole('player');
    navigation.navigate('JoinGame');
  };

  if (!isAuthReady) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Connecting...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ayknow</Text>
      <Text style={styles.subtitle}>Guess That Song!</Text>
      <View style={styles.buttonContainer}>
        <Button label="Create Game (GM)" onPress={handleCreateGame} />
        <View style={styles.spacer} />
        <Button
          label="Join Game (Player)"
          onPress={handleJoinGame}
          variant="secondary"
        />
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  title: {
    fontSize: fontSize.hero,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  spacer: {
    height: spacing.md,
  },
  loading: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
});
