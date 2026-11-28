import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, AppState, AppStateStatus, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { ShieldCheck } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from './VaultContext';

export const PrivacyShield: React.FC = () => {
  const { colors, typography, reduceTransparency } = useTheme();
  const { lockVault, autoLockMinutes } = useVault();
  const [isBackgrounded, setIsBackgrounded] = useState<boolean>(false);

  useEffect(() => {
    let backgroundTimestamp = 0;

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'inactive' || nextAppState === 'background') {
        setIsBackgrounded(true);
        backgroundTimestamp = Date.now();
      } else if (nextAppState === 'active') {
        setIsBackgrounded(false);
        // Check auto-lock condition
        if (autoLockMinutes === 0) {
          lockVault();
        } else if (backgroundTimestamp > 0) {
          const elapsedMinutes = (Date.now() - backgroundTimestamp) / (1000 * 60);
          if (elapsedMinutes >= autoLockMinutes) {
            lockVault();
          }
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [autoLockMinutes, lockVault]);

  if (!isBackgrounded) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="auto">
      {!reduceTransparency ? (
        <BlurView
          intensity={95}
          tint={colors.glassTint}
          style={StyleSheet.absoluteFill}
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.solidSurface }]} />
      )}
      
      <View style={styles.centerContainer}>
        <View
          style={[
            styles.shieldBadge,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <ShieldCheck size={48} color={colors.accent} strokeWidth={1.8} />
          <Text style={[typography.headline, { color: colors.textPrimary, marginTop: 16 }]}>
            Liquid Glass Vault
          </Text>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 6 }]}>
            Protected by Hardware Encryption
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  shieldBadge: {
    paddingHorizontal: 32,
    paddingVertical: 36,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    width: '80%',
    maxWidth: 320,
  },
});
