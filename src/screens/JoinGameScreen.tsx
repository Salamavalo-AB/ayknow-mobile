import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components/ui/Button';
import { TextInput } from '../components/ui/TextInput';
import { useGame } from '../contexts/GameContext';
import { usePlayer } from '../contexts/PlayerContext';
import { joinGame as joinGameService } from '../services/playerService';
import { colors, spacing, fontSize } from '../theme/tokens';
import type { RootStackParamList } from '../types/navigation';

type Nav = NativeStackNavigationProp<RootStackParamList, 'JoinGame'>;

export const JoinGameScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const { joinGame } = useGame();
  const { uid, setDisplayName } = usePlayer();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = async () => {
    // Client-side validation
    setNameError(undefined);
    setGeneralError(null);

    if (!name.trim()) {
      setNameError('Please enter your name.');
      return;
    }

    if (!uid) {
      setGeneralError('Not authenticated. Please restart the app.');
      return;
    }

    setIsJoining(true);

    try {
      const gameId = await joinGameService(code.trim(), uid, name.trim());
      setDisplayName(name.trim());
      joinGame(gameId, code.trim());
      navigation.navigate('PlayerLobby', { gameId });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to join game';
      setGeneralError(message);
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join Game</Text>

      <View style={styles.form}>
        <TextInput
          label="Join Code"
          value={code}
          onChangeText={setCode}
          placeholder="Enter 6-digit code"
          keyboardType="number-pad"
          maxLength={6}
        />

        <View style={styles.spacer} />

        <TextInput
          label="Your Name"
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          error={nameError}
        />

        {generalError && (
          <Text style={styles.errorText}>{generalError}</Text>
        )}

        <View style={styles.buttonContainer}>
          {isJoining ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : (
            <Button label="Join" onPress={handleJoin} disabled={isJoining} />
          )}
        </View>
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
    fontSize: fontSize.xl,
    color: colors.text,
    marginBottom: spacing.xl,
  },
  form: {
    width: '100%',
    maxWidth: 300,
  },
  spacer: {
    height: spacing.md,
  },
  errorText: {
    fontSize: fontSize.sm,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  buttonContainer: {
    marginTop: spacing.xl,
  },
});
