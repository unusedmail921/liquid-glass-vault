import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { evaluatePasswordStrength, PasswordStrength } from '../../security/passwordUtils';

interface PasswordStrengthMeterProps {
  password: string;
  showLabels?: boolean;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  showLabels = true,
}) => {
  const { colors, typography, springConfig, reduceMotion } = useTheme();
  const strength: PasswordStrength = evaluatePasswordStrength(password);

  // Score 0 to 4 maps to width 10% to 100%
  const targetPercent = password ? Math.max(10, ((strength.score + 1) / 5) * 100) : 0;
  const progressWidth = useSharedValue(targetPercent);

  React.useEffect(() => {
    if (reduceMotion) {
      progressWidth.value = targetPercent;
    } else {
      progressWidth.value = withSpring(targetPercent, springConfig);
    }
  }, [targetPercent, reduceMotion, springConfig]);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const getGradientColors = (): [string, string] => {
    switch (strength.score) {
      case 0:
        return ['#FF453A', '#FF6961'];
      case 1:
        return ['#FF9F0A', '#FFB340'];
      case 2:
        return ['#FFD60A', '#FFE047'];
      case 3:
        return ['#30D158', '#5CE67E'];
      case 4:
      default:
        return ['#0A84FF', '#30D158']; // Bulletproof cyan-green gradient
    }
  };

  return (
    <View style={styles.container}>
      {/* Track Container */}
      <View
        style={[
          styles.track,
          {
            backgroundColor: colors.inputBackground,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        <Animated.View style={[styles.bar, animatedBarStyle]}>
          <LinearGradient
            colors={getGradientColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>

      {/* Strength Label and Entropy Feedback */}
      {showLabels && (
        <View style={styles.labelRow}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Strength:{' '}
            <Text style={{ color: strength.color, fontWeight: '700' }}>
              {password ? strength.label : 'None'}
            </Text>
          </Text>

          {password.length > 0 && (
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              {strength.entropy} bits entropy
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 6,
  },
  track: {
    height: 8,
    borderRadius: 9999,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  bar: {
    height: '100%',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 2,
  },
});
