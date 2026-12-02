import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Fingerprint, Lock, KeyRound } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import { GlassCard } from './GlassCard';
import { GlassInput } from './GlassInput';
import { GlassButton } from './GlassButton';
import { useTheme } from '../../theme/ThemeContext';
import { useVault } from '../../security/VaultContext';

export const LockScreen: React.FC = () => {
  const { colors, typography, reduceTransparency, reduceMotion } = useTheme();
  const { unlockVault, biometricsEnabled, showToast } = useVault();

  const [passwordInput, setPasswordInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [biometricAvailable, setBiometricAvailable] = useState<boolean>(false);

  // Pulse animation for biometric button
  const pulseScale = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.6);

  // Shake animation for incorrect password
  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (!reduceMotion) {
      // Continuous gentle pulse animation on biometric button
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );

      ringScale.value = withRepeat(
        withTiming(1.6, { duration: 2200, easing: Easing.out(Easing.quad) }),
        -1,
        false
      );

      ringOpacity.value = withRepeat(
        withTiming(0, { duration: 2200, easing: Easing.out(Easing.quad) }),
        -1,
        false
      );
    }
  }, [reduceMotion]);

  const animatedPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const animatedRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const animatedShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = () => {
    if (!reduceMotion) {
      shakeX.value = withSequence(
        withTiming(-14, { duration: 60 }),
        withTiming(14, { duration: 60 }),
        withTiming(-10, { duration: 60 }),
        withTiming(10, { duration: 60 }),
        withTiming(0, { duration: 60 })
      );
    }
  };

  const handlePasswordSubmit = () => {
    if (!passwordInput) {
      setErrorMessage('Please enter master password');
      triggerShake();
      return;
    }

    const success = unlockVault(passwordInput);
    if (!success) {
      setErrorMessage('Invalid master password');
      triggerShake();
    } else {
      setPasswordInput('');
      setErrorMessage('');
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        setBiometricAvailable(hasHardware && isEnrolled);
      } catch {
        setBiometricAvailable(false);
      }
    })();
  }, []);

  const handleBiometricPress = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        setErrorMessage('No biometrics enrolled on this device. Use master password.');
        showToast('No biometrics enrolled on this device', 'warning', 2500);
        triggerShake();
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Liquid Glass Vault',
        cancelLabel: 'Use Password',
        disableDeviceFallback: true,
      });

      if (result.success) {
        setErrorMessage('');
        unlockVault('biometric');
      } else if (result.error !== 'user_cancel' && result.error !== 'system_cancel' && result.error !== 'app_cancel') {
        setErrorMessage('Biometric authentication failed');
        triggerShake();
      }
    } catch {
      setErrorMessage('Biometric authentication unavailable');
      triggerShake();
    }
  };

  return (
    <View style={styles.fullScreen}>
      {/* Full-Screen Frosted Glass Blurred Background */}
      {!reduceTransparency ? (
        <BlurView
          intensity={85}
          tint={colors.glassTint}
          style={StyleSheet.absoluteFill}
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.solidSurface }]} />
      )}

      {/* Centered Glass Card */}
      <View style={styles.centerContainer}>
        <Animated.View style={[styles.cardWrapper, animatedShakeStyle]}>
          <GlassCard style={styles.lockCard} radius={32}>
            {/* Header Badge */}
            <View style={styles.badgeHeader}>
              <View style={[styles.iconCircle, { backgroundColor: colors.accentGlass }]}>
                <Lock size={30} color={colors.accent} strokeWidth={2.2} />
              </View>
              <Text style={[typography.title2, { color: colors.textPrimary, marginTop: 14 }]}>
                Vault Locked
              </Text>
              <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
                Authenticate with biometric or master key
              </Text>
            </View>

            {/* Large Biometric Button with Glowing Pulse (only when enrolled on device) */}
            {biometricsEnabled && biometricAvailable && (
              <View style={styles.biometricSection}>
                <View style={styles.pulseContainer}>
                  {/* Expanding Ring */}
                  <Animated.View
                    style={[
                      styles.pulseRing,
                      { borderColor: colors.accent },
                      animatedRingStyle,
                    ]}
                  />

                  {/* Pulsing Button */}
                  <Animated.View style={animatedPulseStyle}>
                    <Pressable
                      onPress={handleBiometricPress}
                      style={[
                        styles.biometricButton,
                        {
                          backgroundColor: colors.accentGlass,
                          borderColor: colors.accent,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Unlock with Biometrics"
                      accessibilityHint="Double tap to authenticate with Face ID or Fingerprint"
                    >
                      <Fingerprint size={42} color={colors.accent} strokeWidth={1.8} />
                    </Pressable>
                  </Animated.View>
                </View>

                <Text style={[typography.caption, { color: colors.accent, marginTop: 12 }]}>
                  Tap to scan biometric
                </Text>
              </View>
            )}

            {/* Master Password Field */}
            <View style={styles.inputSection}>
              <GlassInput
                label="Master Password"
                value={passwordInput}
                onChangeText={text => {
                  setPasswordInput(text);
                  if (errorMessage) setErrorMessage('');
                }}
                isPassword
                leftIcon={<KeyRound size={18} color={colors.textSecondary} />}
                error={errorMessage}
                onSubmitEditing={handlePasswordSubmit}
                returnKeyType="done"
              />

              <View style={styles.unlockBtnWrap}>
                <GlassButton
                  variant="primary"
                  label="Unlock Vault"
                  onPress={handlePasswordSubmit}
                  fullWidth
                />
              </View>
            </View>
          </GlassCard>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    ...StyleSheet.absoluteFill,
    zIndex: 999,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 380,
  },
  lockCard: {
    padding: 24,
  },
  badgeHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  biometricSection: {
    alignItems: 'center',
    marginVertical: 12,
  },
  pulseContainer: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
  },
  biometricButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    shadowColor: '#0A84FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  inputSection: {
    marginTop: 12,
  },
  unlockBtnWrap: {
    marginTop: 14,
  },
});
