import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { ShieldCheck, HardDrive, KeyRound, AlertTriangle, ArrowRight, Lock } from 'lucide-react-native';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { PasswordStrengthMeter } from '../components/glass/PasswordStrengthMeter';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from '../security/VaultContext';
import { evaluatePasswordStrength } from '../security/passwordUtils';

export const OnboardingScreen: React.FC = () => {
  const { colors, typography } = useTheme();
  const { setupMasterPassword } = useVault();

  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [masterPassword, setMasterPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');

  const slides = [
    {
      icon: <HardDrive size={52} color={colors.accent} strokeWidth={1.8} />,
      title: '100% Offline Vault',
      subtitle: 'Your credentials never touch any cloud server. Your data resides exclusively on your local device.',
    },
    {
      icon: <ShieldCheck size={52} color={colors.success} strokeWidth={1.8} />,
      title: 'Hardware-Grade Encryption',
      subtitle: 'Encrypted with zero-knowledge AES-256 GCM using keys derived from your Master Password.',
    },
    {
      icon: <KeyRound size={52} color={colors.warning} strokeWidth={1.8} />,
      title: 'Zero Account Tracking',
      subtitle: 'No email signup, no telemetry, no tracking IDs. You have total and uncompromised privacy.',
    },
  ];

  const handleNextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      setCurrentSlide(3); // Go to Master Password Setup step
    }
  };

  const handleFinishSetup = () => {
    if (masterPassword.length < 8) {
      setPasswordError('Master password must be at least 8 characters');
      return;
    }
    if (masterPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    const strength = evaluatePasswordStrength(masterPassword);
    if (strength.score < 2) {
      Alert.alert(
        'Weak Master Password',
        'Your master password protects all your vault secrets. Are you sure you want to proceed with a weak password?',
        [
          { text: 'Improve Password', style: 'cancel' },
          {
            text: 'Proceed Anyway',
            style: 'destructive',
            onPress: () => setupMasterPassword(masterPassword),
          },
        ]
      );
      return;
    }

    setupMasterPassword(masterPassword);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerArea}>
        <View style={[styles.logoPill, { backgroundColor: colors.accentGlass, borderColor: colors.accent }]}>
          <Lock size={28} color={colors.accent} strokeWidth={2.2} />
        </View>
        <Text style={[typography.largeTitle, { color: colors.textPrimary, marginTop: 14 }]}>
          Liquid Glass
        </Text>
        <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: 4 }]}>
          Next-Generation Encrypted Vault
        </Text>
      </View>

      {currentSlide < 3 ? (
        /* Slides 0, 1, 2: Interactive Feature Showcase */
        <GlassCard style={styles.slideCard} radius={32}>
          <View style={styles.iconWrap}>{slides[currentSlide].icon}</View>

          <Text style={[typography.title2, styles.slideTitle, { color: colors.textPrimary }]}>
            {slides[currentSlide].title}
          </Text>

          <Text style={[typography.body, styles.slideSubtitle, { color: colors.textSecondary }]}>
            {slides[currentSlide].subtitle}
          </Text>

          {/* Carousel Indicator Dots */}
          <View style={styles.dotsRow}>
            {slides.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor: index === currentSlide ? colors.accent : colors.dragHandle,
                    width: index === currentSlide ? 22 : 8,
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.slideActions}>
            <GlassButton
              variant="primary"
              label={currentSlide === slides.length - 1 ? 'Setup Master Password' : 'Continue'}
              icon={<ArrowRight size={18} color="#FFFFFF" />}
              iconPosition="right"
              onPress={handleNextSlide}
              fullWidth
            />
          </View>
        </GlassCard>
      ) : (
        /* Slide 3: Master Password Setup */
        <GlassCard style={styles.setupCard} radius={32}>
          <Text style={[typography.title2, { color: colors.textPrimary }]}>
            Create Master Key
          </Text>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4, marginBottom: 16 }]}>
            This key encrypts your entire vault. Memorize it securely.
          </Text>

          {/* Warning Banner */}
          <View style={[styles.warningBanner, { backgroundColor: colors.destructiveGlass }]}>
            <AlertTriangle size={20} color={colors.destructive} style={{ marginRight: 10 }} />
            <Text style={[typography.caption, { color: '#FFFFFF', flex: 1 }]}>
              <Text style={{ fontWeight: '700' }}>Crucial Warning: </Text>
              Your master password cannot be recovered or reset by anyone if lost.
            </Text>
          </View>

          <GlassInput
            label="Master Password"
            value={masterPassword}
            onChangeText={t => {
              setMasterPassword(t);
              if (passwordError) setPasswordError('');
            }}
            isPassword
            error={passwordError}
          />

          <PasswordStrengthMeter password={masterPassword} />

          <GlassInput
            label="Confirm Master Password"
            value={confirmPassword}
            onChangeText={t => {
              setConfirmPassword(t);
              if (passwordError) setPasswordError('');
            }}
            isPassword
          />

          <View style={styles.setupActions}>
            <GlassButton
              variant="primary"
              label="Initialize Secure Vault"
              onPress={handleFinishSetup}
              fullWidth
            />
          </View>
        </GlassCard>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === 'ios' ? 60 : 40,
  },
  headerArea: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoPill: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  slideCard: {
    padding: 28,
    alignItems: 'center',
  },
  iconWrap: {
    marginVertical: 20,
  },
  slideTitle: {
    textAlign: 'center',
    marginTop: 10,
  },
  slideSubtitle: {
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  slideActions: {
    width: '100%',
  },
  setupCard: {
    padding: 24,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 69, 58, 0.4)',
  },
  setupActions: {
    marginTop: 20,
  },
});
