import { Linking } from 'react-native';

/**
 * Open a Spotify track via URL scheme handoff.
 * Checks if Spotify is installed first.
 */
export const openTrack = async (spotifyUri: string): Promise<void> => {
  const canOpen = await Linking.canOpenURL(spotifyUri);

  if (!canOpen) {
    throw new Error(
      'Spotify is not installed. Please install Spotify to play music.'
    );
  }

  await Linking.openURL(spotifyUri);
  console.log(`[spotifyService] Opened Spotify track: ${spotifyUri}`);
};
