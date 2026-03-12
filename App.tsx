import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlayerProvider } from './src/contexts/PlayerContext';
import { GameProvider } from './src/contexts/GameContext';
import { RoleSelectScreen } from './src/screens/RoleSelectScreen';
import { CreateGameScreen } from './src/screens/CreateGameScreen';
import { GMLobbyScreen } from './src/screens/GMLobbyScreen';
import { GMGameScreen } from './src/screens/GMGameScreen';
import { JoinGameScreen } from './src/screens/JoinGameScreen';
import { PlayerLobbyScreen } from './src/screens/PlayerLobbyScreen';
import { PlayerGameScreen } from './src/screens/PlayerGameScreen';
import type { RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <PlayerProvider>
      <GameProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="RoleSelect"
            screenOptions={{ headerShown: false }}
          >
            <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
            <Stack.Screen name="CreateGame" component={CreateGameScreen} />
            <Stack.Screen name="GMLobby" component={GMLobbyScreen} />
            <Stack.Screen name="GMGame" component={GMGameScreen} />
            <Stack.Screen name="JoinGame" component={JoinGameScreen} />
            <Stack.Screen name="PlayerLobby" component={PlayerLobbyScreen} />
            <Stack.Screen name="PlayerGame" component={PlayerGameScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </GameProvider>
    </PlayerProvider>
  );
}
