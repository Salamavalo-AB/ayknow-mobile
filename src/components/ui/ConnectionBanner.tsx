import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getConnectionRef } from '../../services/firebaseService';
import { colors, spacing, fontSize } from '../../theme/tokens';

export const ConnectionBanner: React.FC = () => {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const ref = getConnectionRef();
    const callback = ref.on('value', (snapshot) => {
      setIsConnected(snapshot.val() === true);
    });

    return () => {
      ref.off('value', callback);
    };
  }, []);

  if (isConnected) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>Connecting...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.warning,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  text: {
    fontSize: fontSize.sm,
    color: colors.text,
    fontWeight: '600',
  },
});
