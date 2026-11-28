import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { ChevronLeft } from 'lucide-react-native';
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedStyle,
  Extrapolation,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';

interface CollapsingGlassHeaderProps {
  title: string;
  scrollY: SharedValue<number>;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  subtitle?: string;
}

export const CollapsingGlassHeader: React.FC<CollapsingGlassHeaderProps> = ({
  title,
  scrollY,
  onBack,
  rightAction,
  subtitle,
}) => {
  const { colors, typography, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 24);

  // Compact header bar blur opacity based on scroll
  const compactHeaderStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [20, 60], [0, 1], Extrapolation.CLAMP);
    return {
      opacity,
    };
  });

  // Large title shrinks and fades out as user scrolls up
  const largeTitleStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, 45], [1, 0], Extrapolation.CLAMP);
    const translateY = interpolate(scrollY.value, [0, 45], [0, -10], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Compact Blurred Nav Bar (appears as user scrolls down) */}
      <Animated.View
        style={[
          styles.compactNavBar,
          {
            paddingTop: topInset,
            height: topInset + 48,
            backgroundColor: reduceTransparency ? colors.solidSurface : colors.glassOverlay,
            borderBottomColor: colors.glassBorder,
          },
          compactHeaderStyle,
        ]}
        pointerEvents="none"
      >
        {!reduceTransparency && (
          <BlurView
            intensity={60}
            tint={colors.glassTint}
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          />
        )}
        <Text
          style={[typography.headline, { color: colors.textPrimary, textAlign: 'center' }]}
          numberOfLines={1}
        >
          {title}
        </Text>
      </Animated.View>

      {/* Persistent Buttons Row (Back button & Right Action) */}
      <View
        style={[
          styles.actionsBar,
          {
            top: topInset,
            height: 48,
          },
        ]}
        pointerEvents="box-none"
      >
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={[styles.circleButton, { backgroundColor: colors.pillBackground }]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={22} color={colors.accent} strokeWidth={2.5} />
          </Pressable>
        ) : (
          <View style={styles.placeholder} />
        )}

        {rightAction && <View style={styles.rightActionWrap}>{rightAction}</View>}
      </View>

      {/* Large Title Area (iOS Large Title style) */}
      <Animated.View
        style={[
          styles.largeTitleArea,
          {
            paddingTop: topInset + 48,
          },
          largeTitleStyle,
        ]}
        pointerEvents="none"
      >
        <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>{title}</Text>
        {subtitle && (
          <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
            {subtitle}
          </Text>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
  },
  compactNavBar: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 1,
  },
  actionsBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  circleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  placeholder: {
    width: 36,
    height: 36,
  },
  rightActionWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  largeTitleArea: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
});
