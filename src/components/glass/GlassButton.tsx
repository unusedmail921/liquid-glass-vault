import React from 'react';
import {
  StyleSheet,
  Text,
  Pressable,
  ViewStyle,
  TextStyle,
  StyleProp,
  Platform,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';

export type GlassButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost';
export type GlassButtonSize = 'sm' | 'md' | 'lg';

interface GlassButtonProps {
  label: string;
  onPress: () => void;
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  fullWidth?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const GlassButton: React.FC<GlassButtonProps> = ({
  label,
  onPress,
  variant = 'secondary',
  size = 'md',
  icon,
  iconPosition = 'left',
  disabled = false,
  style,
  labelStyle,
  accessibilityLabel,
  accessibilityHint,
  fullWidth = false,
}) => {
  const { colors, typography, reduceTransparency, reduceMotion, springConfig, shadows } = useTheme();
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (disabled) return;
    if (reduceMotion) {
      scale.value = 0.96;
    } else {
      scale.value = withSpring(0.96, springConfig);
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  };

  const handlePressOut = () => {
    if (disabled) return;
    if (reduceMotion) {
      scale.value = 1;
    } else {
      scale.value = withSpring(1, springConfig);
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: disabled ? 0.45 : 1,
  }));

  // Variant Visual Tokens
  let bgColor: string;
  let borderColor: string;
  let textColor: string;
  let hasGlow = false;

  switch (variant) {
    case 'primary':
      bgColor = reduceTransparency ? colors.accent : colors.accentGlass;
      borderColor = 'rgba(255, 255, 255, 0.4)';
      textColor = '#FFFFFF';
      hasGlow = true;
      break;
    case 'destructive':
      bgColor = reduceTransparency ? colors.destructive : colors.destructiveGlass;
      borderColor = 'rgba(255, 69, 58, 0.45)';
      textColor = '#FFFFFF';
      break;
    case 'ghost':
      bgColor = 'transparent';
      borderColor = 'transparent';
      textColor = colors.textPrimary;
      break;
    case 'secondary':
    default:
      bgColor = reduceTransparency ? colors.solidSurface : colors.cardBackground;
      borderColor = colors.glassBorder;
      textColor = colors.textPrimary;
      break;
  }

  // Sizing Tokens
  const sizeStyles = {
    sm: { paddingVertical: 8, paddingHorizontal: 16, minHeight: 44, fontSize: typography.footnote },
    md: { paddingVertical: 12, paddingHorizontal: 20, minHeight: 48, fontSize: typography.subhead },
    lg: { paddingVertical: 16, paddingHorizontal: 24, minHeight: 56, fontSize: typography.headline },
  }[size];

  return (
    <AnimatedPressable
      onPress={disabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={[
        styles.touchTarget,
        fullWidth && styles.fullWidth,
        animatedStyle,
      ]}
    >
      <View
        style={[
          styles.pillContainer,
          sizeStyles,
          {
            backgroundColor: bgColor,
            borderColor,
          },
          hasGlow && shadows.accentGlow,
          style,
        ]}
      >
        {/* Glass blur underneath unless reduceTransparency or ghost */}
        {!reduceTransparency && variant !== 'ghost' && (
          <BlurView
            intensity={45}
            tint={colors.glassTint}
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          />
        )}

        {/* Specular Edge Gradient on primary buttons */}
        {variant === 'primary' && !reduceTransparency && (
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.55)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        )}

        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
          <Text
            style={[
              sizeStyles.fontSize,
              styles.labelText,
              { color: textColor },
              labelStyle,
            ]}
          >
            {label}
          </Text>
          {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
        </View>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  touchTarget: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  pillContainer: {
    borderRadius: 9999,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  labelText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
