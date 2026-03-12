/**
 * Spectator URL and QR payload generation.
 * Stateless service — no Firebase interaction.
 */

const SPECTATOR_BASE_URL = 'https://ayknow-spectator.example.com';

export const getSpectatorUrl = (gameId: string): string => {
  return `${SPECTATOR_BASE_URL}?gameId=${encodeURIComponent(gameId)}`;
};

export const getQRPayload = (gameId: string): string => {
  return getSpectatorUrl(gameId);
};
