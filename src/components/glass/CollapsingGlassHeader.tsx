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
}

export const CollapsingGlassHeader: React.FC<CollapsingGlassHeaderProps> = ({
  title,
  scrollY,
  onBack,
  rightAction,
}) => {
  const { colors, typography, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 24);

  // Compact header bar blur opacity based on scroll
  const compactHeaderStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [25, 65], [0, 1], Extrapolation.CLAMP);
    return {
      opacity,
    };
  });

  // Compact title fades in smoothly when user scrolls past large title
  const compactTitleStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [35, 75], [0, 1], Extrapolation.CLAMP);
    const translateY = interpolate(scrollY.value, [35, 75], [6, 0], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Compact Blurred Nav Bar Background (fades in as user scrolls) */}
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
            intensity={65}
            tint={colors.glassTint}
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          />
        )}
      </Animated.View>

      {/* Nav Content Row (Back Button, Centered Title, Right Action) */}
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
        {/* Back Button or spacer */}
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

        {/* Centered Compact Title (animated on scroll) */}
        <Animated.View style={[styles.titleCenterWrap, compactTitleStyle]} pointerEvents="none">
          <Text
            style={[typography.headline, { color: colors.textPrimary, textAlign: 'center' }]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </Animated.View>

        {/* Right Action (e.g. + button) */}
        {rightAction ? (
          <View style={styles.rightActionWrap}>{rightAction}</View>
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  compactNavBar: {
    ...StyleSheet.absoluteFill,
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
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  placeholder: {
    width: 38,
    height: 38,
  },
  titleCenterWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  rightActionWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
