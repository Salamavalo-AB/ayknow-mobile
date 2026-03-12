export type RootStackParamList = {
  RoleSelect: undefined;
  CreateGame: undefined;
  GMLobby: { gameId: string };
  GMGame: { gameId: string };
  JoinGame: undefined;
  PlayerLobby: { gameId: string };
  PlayerGame: { gameId: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
