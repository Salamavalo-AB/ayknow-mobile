import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { getSpectatorUrl, getQRPayload } from '../../services/spectatorService';
import { colors, spacing, fontSize, fontWeight } from '../../theme/tokens';

interface SpectatorLaunchButtonProps {
  gameId: string;
}

export const SpectatorLaunchButton: React.FC<SpectatorLaunchButtonProps> = ({
  gameId,
}) => {
  const [visible, setVisible] = useState(false);

  const spectatorUrl = getSpectatorUrl(gameId);
  const qrPayload = getQRPayload(gameId);

  return (
    <>
      <Pressable
        style={styles.triggerButton}
        onPress={() => setVisible(true)}
        accessibilityLabel="Open spectator screen"
        accessibilityRole="button"
      >
        <Text style={styles.triggerText}>📺</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={styles.overlay}
          onPress={() => setVisible(false)}
        >
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Spectator Screen</Text>

            <View style={styles.qrContainer}>
              <QRCode value={qrPayload} size={200} />
            </View>

            <Text style={styles.urlText}>{spectatorUrl}</Text>

            <Pressable
              style={styles.closeButton}
              onPress={() => setVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  triggerButton: {
    padding: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignSelf: 'flex-end',
  },
  triggerText: {
    fontSize: fontSize.lg,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: spacing.xl,
    alignItems: 'center',
    width: '85%',
    maxWidth: 360,
  },
  modalTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  qrContainer: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 8,
    marginBottom: spacing.lg,
  },
  urlText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  closeButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  closeButtonText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.textLight,
  },
});
