import React from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  Platform,
  Pressable,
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

interface GlassCardProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  radius?: number;
  onPress?: () => void;
  onLongPress?: () => void;
  interactive?: boolean;
  borderHighlight?: boolean;
  useNativeBlur?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'none';
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  contentStyle,
  intensity,
  radius = 24,
  onPress,
  onLongPress,
  interactive = !!onPress,
  borderHighlight = true,
  useNativeBlur = Platform.OS === 'ios',
  accessibilityLabel,
  accessibilityRole = onPress ? 'button' : 'none',
}) => {
  const { isDark, colors, reduceTransparency, reduceMotion, springConfig, shadows } = useTheme();
  const scale = useSharedValue(1);

  const blurIntensity = intensity ?? colors.blurIntensity;

  const handlePressIn = () => {
    if (!interactive) return;
    if (reduceMotion) {
      scale.value = 0.98;
    } else {
      scale.value = withSpring(0.98, springConfig);
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  };

  const handlePressOut = () => {
    if (!interactive) return;
    if (reduceMotion) {
      scale.value = 1;
    } else {
      scale.value = withSpring(1, springConfig);
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const androidGlassFallback = isDark
    ? 'rgba(22, 26, 48, 0.72)'
    : 'rgba(255, 255, 255, 0.75)';

  const cardBg = reduceTransparency
    ? colors.solidSurface
    : useNativeBlur
    ? colors.glassOverlay
    : androidGlassFallback;

  const cardContent = (
    <View
      style={[
        styles.container,
        {
          borderRadius: radius,
          backgroundColor: cardBg,
          borderColor: reduceTransparency ? colors.solidBorder : colors.glassBorder,
        },
        // Only apply shadow on iOS; Android elevation draws a grey box inside translucent views
        Platform.OS === 'ios' ? shadows.soft : undefined,
        style,
      ]}
    >
      {/* Native Frosted Blur Layer (iOS, or when explicitly enabled) */}
      {!reduceTransparency && useNativeBlur && (
        <BlurView
          intensity={blurIntensity}
          tint={colors.glassTint}
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        />
      )}

      {/* Top-Left Specular Liquid Glass Sheen */}
      {borderHighlight && !reduceTransparency && (
        <LinearGradient
          colors={[
            isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.55)',
            isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.12)',
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.85, y: 0.85 }}
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        />
      )}

      {/* Inner Children Content */}
      <View style={[styles.innerContent, contentStyle]}>{children}</View>
    </View>
  );

  if (interactive) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={animatedStyle}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole}
      >
        {cardContent}
      </AnimatedPressable>
    );
  }

  return cardContent;
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  innerContent: {
    padding: 16,
    position: 'relative',
    zIndex: 1,
  },
});
