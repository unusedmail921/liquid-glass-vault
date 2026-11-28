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
  accessibilityLabel,
  accessibilityRole = onPress ? 'button' : 'none',
}) => {
  const { colors, reduceTransparency, reduceMotion, springConfig, shadows } = useTheme();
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

  const cardContent = (
    <View
      style={[
        styles.container,
        {
          borderRadius: radius,
          backgroundColor: reduceTransparency ? colors.solidSurface : colors.glassOverlay,
          borderColor: reduceTransparency ? colors.solidBorder : colors.glassBorder,
        },
        shadows.soft,
        style,
      ]}
    >
      {/* Frosted Blur Layer */}
      {!reduceTransparency && (
        <BlurView
          intensity={blurIntensity}
          tint={colors.glassTint}
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        />
      )}

      {/* Top-Left Specular Light Catch Highlight */}
      {borderHighlight && !reduceTransparency && (
        <LinearGradient
          colors={[colors.glassBorderHighlight, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.6, y: 0.6 }}
          pointerEvents="none"
          style={[
            styles.specularHighlight,
            {
              borderRadius: radius,
              borderTopLeftRadius: radius,
            },
          ]}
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
  specularHighlight: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderTopColor: 'rgba(255, 255, 255, 0.45)',
    borderLeftColor: 'rgba(255, 255, 255, 0.35)',
    opacity: 0.9,
  },
});
