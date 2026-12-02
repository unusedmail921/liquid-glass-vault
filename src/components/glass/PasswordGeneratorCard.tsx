import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { RefreshCw, Copy, Minus, Plus, ShieldCheck } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { GlassCard } from './GlassCard';
import { GlassSwitch } from './GlassSwitch';
import { GlassButton } from './GlassButton';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import { useTheme } from '../../theme/ThemeContext';
import { useVault } from '../../security/VaultContext';
import {
  generatePassword,
  PasswordGeneratorOptions,
  DEFAULT_GENERATOR_OPTIONS,
} from '../../security/passwordUtils';

interface PasswordGeneratorCardProps {
  onSelectPassword?: (pwd: string) => void;
  showSaveButton?: boolean;
}

export const PasswordGeneratorCard: React.FC<PasswordGeneratorCardProps> = ({
  onSelectPassword,
  showSaveButton = false,
}) => {
  const { colors, typography, springConfig, reduceMotion } = useTheme();
  const { copyToClipboardWithAutoClear } = useVault();

  const [options, setOptions] = useState<PasswordGeneratorOptions>(DEFAULT_GENERATOR_OPTIONS);
  const [password, setPassword] = useState<string>('');

  const spinAnim = useSharedValue(0);
  const cardScale = useSharedValue(1);

  const handleRegenerate = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    const newPwd = generatePassword(options);
    setPassword(newPwd);

    // 360-degree spin animation
    if (!reduceMotion) {
      spinAnim.value = 0;
      spinAnim.value = withTiming(360, { duration: 400, easing: Easing.out(Easing.cubic) });
      cardScale.value = withSequence(
        withSpring(1.02, springConfig),
        withSpring(1, springConfig)
      );
    }
  };

  useEffect(() => {
    handleRegenerate();
  }, [options]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinAnim.value}deg` }],
  }));

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const adjustLength = (delta: number) => {
    try {
      Haptics.selectionAsync();
    } catch {}
    setOptions(prev => ({
      ...prev,
      length: Math.max(8, Math.min(64, prev.length + delta)),
    }));
  };

  const handleCopy = () => {
    copyToClipboardWithAutoClear(password, 'Generated password');
  };

  return (
    <GlassCard style={styles.container}>
      {/* Live Preview Display Box */}
      <Animated.View
        style={[
          styles.previewBox,
          {
            backgroundColor: colors.inputBackground,
            borderColor: colors.glassBorder,
          },
          scaleStyle,
        ]}
      >
        <Text
          style={[
            typography.code,
            styles.passwordText,
            { color: colors.textPrimary },
          ]}
          selectable
        >
          {password}
        </Text>

        <View style={styles.previewActions}>
          {/* Spin Regenerate Button */}
          <Pressable
            onPress={handleRegenerate}
            style={styles.actionBtn}
            accessibilityRole="button"
            accessibilityLabel="Regenerate password"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Animated.View style={spinStyle}>
              <RefreshCw size={20} color={colors.accent} strokeWidth={2.2} />
            </Animated.View>
          </Pressable>

          {/* Copy Button */}
          <Pressable
            onPress={handleCopy}
            style={styles.actionBtn}
            accessibilityRole="button"
            accessibilityLabel="Copy generated password"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Copy size={20} color={colors.textSecondary} strokeWidth={2} />
          </Pressable>
        </View>
      </Animated.View>

      {/* Strength Meter */}
      <PasswordStrengthMeter password={password} />

      {/* Length Stepper Bar */}
      <View style={styles.lengthRow}>
        <View>
          <Text style={[typography.subhead, { color: colors.textPrimary }]}>Password Length</Text>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>Recommended 16+ chars</Text>
        </View>

        <View style={styles.stepperContainer}>
          <Pressable
            onPress={() => adjustLength(-1)}
            style={[styles.stepperBtn, { backgroundColor: colors.pillBackground }]}
            accessibilityRole="button"
            accessibilityLabel="Decrease password length"
          >
            <Minus size={16} color={colors.textPrimary} />
          </Pressable>

          <Text style={[typography.headline, styles.lengthValue, { color: colors.accent }]}>
            {options.length}
          </Text>

          <Pressable
            onPress={() => adjustLength(1)}
            style={[styles.stepperBtn, { backgroundColor: colors.pillBackground }]}
            accessibilityRole="button"
            accessibilityLabel="Increase password length"
          >
            <Plus size={16} color={colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Character Type Toggles */}
      <View style={styles.optionsList}>
        <View style={styles.optionRow}>
          <Text style={[typography.body, { color: colors.textPrimary }]}>Uppercase Letters (A-Z)</Text>
          <GlassSwitch
            value={options.useUppercase}
            onValueChange={val => setOptions(o => ({ ...o, useUppercase: val }))}
            accessibilityLabel="Include uppercase letters"
          />
        </View>

        <View style={styles.optionRow}>
          <Text style={[typography.body, { color: colors.textPrimary }]}>Lowercase Letters (a-z)</Text>
          <GlassSwitch
            value={options.useLowercase}
            onValueChange={val => setOptions(o => ({ ...o, useLowercase: val }))}
            accessibilityLabel="Include lowercase letters"
          />
        </View>

        <View style={styles.optionRow}>
          <Text style={[typography.body, { color: colors.textPrimary }]}>Numbers (0-9)</Text>
          <GlassSwitch
            value={options.useNumbers}
            onValueChange={val => setOptions(o => ({ ...o, useNumbers: val }))}
            accessibilityLabel="Include numbers"
          />
        </View>

        <View style={styles.optionRow}>
          <Text style={[typography.body, { color: colors.textPrimary }]}>Symbols (!@#$%^&*)</Text>
          <GlassSwitch
            value={options.useSymbols}
            onValueChange={val => setOptions(o => ({ ...o, useSymbols: val }))}
            accessibilityLabel="Include symbols"
          />
        </View>

        <View style={styles.optionRow}>
          <Text style={[typography.body, { color: colors.textPrimary }]}>Avoid Ambiguous (l, 1, O, 0)</Text>
          <GlassSwitch
            value={options.avoidAmbiguous}
            onValueChange={val => setOptions(o => ({ ...o, avoidAmbiguous: val }))}
            accessibilityLabel="Avoid ambiguous characters"
          />
        </View>
      </View>

      {/* Optional Select / Save Button */}
      {showSaveButton && onSelectPassword && (
        <View style={styles.saveBtnWrap}>
          <GlassButton
            variant="primary"
            label="Use This Password"
            icon={<ShieldCheck size={18} color="#FFFFFF" />}
            onPress={() => onSelectPassword(password)}
            fullWidth
          />
        </View>
      )}
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  previewBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
  },
  passwordText: {
    flex: 1,
    marginRight: 12,
  },
  previewActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  lengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 14,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepperBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lengthValue: {
    marginHorizontal: 16,
    minWidth: 26,
    textAlign: 'center',
  },
  optionsList: {
    marginTop: 6,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  saveBtnWrap: {
    marginTop: 18,
  },
});
