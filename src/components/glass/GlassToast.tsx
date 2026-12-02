import React, { useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { CheckCircle2, AlertCircle, Info, XCircle } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useVault } from '../../security/VaultContext';

export const GlassToast: React.FC = () => {
  const { colors, typography, reduceTransparency, reduceMotion, springConfig } = useTheme();
  const { toast, hideToast } = useVault();
  const insets = useSafeAreaInsets();

  const topOffset = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 20) + 8;
  const translateY = useSharedValue(-100);

  useEffect(() => {
    if (toast) {
      if (reduceMotion) {
        translateY.value = topOffset;
      } else {
        translateY.value = withSpring(topOffset, springConfig);
      }

      const timer = setTimeout(() => {
        if (reduceMotion) {
          translateY.value = -100;
          hideToast();
        } else {
          translateY.value = withTiming(-100, { duration: 250 }, finished => {
            'worklet';
            if (finished) {
              runOnJS(hideToast)();
            }
          });
        }
      }, toast.duration || 3000);

      return () => clearTimeout(timer);
    } else {
      translateY.value = -100;
    }
  }, [toast, topOffset, reduceMotion, springConfig, hideToast]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 size={18} color={colors.success} />;
      case 'warning':
        return <AlertCircle size={18} color={colors.warning} />;
      case 'error':
        return <XCircle size={18} color={colors.destructive} />;
      case 'info':
      default:
        return <Info size={18} color={colors.accent} />;
    }
  };

  return (
    <Animated.View
      style={[styles.container, animatedStyle]}
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View
        style={[
          styles.pill,
          {
            backgroundColor: reduceTransparency ? colors.solidSurface : colors.glassOverlay,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        {!reduceTransparency && (
          <BlurView
            intensity={55}
            tint={colors.glassTint}
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          />
        )}

        <View style={styles.iconWrap}>{getIcon()}</View>

        <Text
          style={[typography.footnote, styles.messageText, { color: colors.textPrimary }]}
          numberOfLines={2}
        >
          {toast.message}
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    top: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 9999, // small glass pill
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
    maxWidth: 380,
  },
  iconWrap: {
    marginRight: 8,
  },
  messageText: {
    fontWeight: '500',
  },
});
