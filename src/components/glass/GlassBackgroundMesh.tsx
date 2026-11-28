import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions, AppState, AppStateStatus } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const GlassBackgroundMesh: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { colors, reduceMotion } = useTheme();

  // Shared values for drifting motion of 4 color blobs
  const blob1X = useSharedValue(0);
  const blob1Y = useSharedValue(0);

  const blob2X = useSharedValue(0);
  const blob2Y = useSharedValue(0);

  const blob3X = useSharedValue(0);
  const blob3Y = useSharedValue(0);

  const blob4X = useSharedValue(0);
  const blob4Y = useSharedValue(0);

  const startAnimations = () => {
    if (reduceMotion) return;

    // Blob 1: Gentle drift ~22s
    blob1X.value = withRepeat(
      withSequence(
        withTiming(60, { duration: 11000, easing: Easing.inOut(Easing.sin) }),
        withTiming(-40, { duration: 11000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    blob1Y.value = withRepeat(
      withSequence(
        withTiming(50, { duration: 13000, easing: Easing.inOut(Easing.sin) }),
        withTiming(-30, { duration: 9000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    // Blob 2: Drift ~26s
    blob2X.value = withRepeat(
      withSequence(
        withTiming(-70, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
        withTiming(50, { duration: 12000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    blob2Y.value = withRepeat(
      withSequence(
        withTiming(-60, { duration: 12000, easing: Easing.inOut(Easing.sin) }),
        withTiming(40, { duration: 14000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    // Blob 3: Drift ~20s
    blob3X.value = withRepeat(
      withSequence(
        withTiming(50, { duration: 10000, easing: Easing.inOut(Easing.sin) }),
        withTiming(-50, { duration: 10000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    blob3Y.value = withRepeat(
      withSequence(
        withTiming(-45, { duration: 9000, easing: Easing.inOut(Easing.sin) }),
        withTiming(45, { duration: 11000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    // Blob 4: Drift ~28s
    blob4X.value = withRepeat(
      withSequence(
        withTiming(-40, { duration: 15000, easing: Easing.inOut(Easing.sin) }),
        withTiming(60, { duration: 13000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    blob4Y.value = withRepeat(
      withSequence(
        withTiming(50, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
        withTiming(-40, { duration: 14000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  };

  const stopAnimations = () => {
    cancelAnimation(blob1X);
    cancelAnimation(blob1Y);
    cancelAnimation(blob2X);
    cancelAnimation(blob2Y);
    cancelAnimation(blob3X);
    cancelAnimation(blob3Y);
    cancelAnimation(blob4X);
    cancelAnimation(blob4Y);
  };

  useEffect(() => {
    startAnimations();

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        startAnimations();
      } else {
        stopAnimations();
      }
    });

    return () => {
      stopAnimations();
      subscription.remove();
    };
  }, [reduceMotion]);

  const styleBlob1 = useAnimatedStyle(() => ({
    transform: [{ translateX: blob1X.value }, { translateY: blob1Y.value }],
  }));
  const styleBlob2 = useAnimatedStyle(() => ({
    transform: [{ translateX: blob2X.value }, { translateY: blob2Y.value }],
  }));
  const styleBlob3 = useAnimatedStyle(() => ({
    transform: [{ translateX: blob3X.value }, { translateY: blob3Y.value }],
  }));
  const styleBlob4 = useAnimatedStyle(() => ({
    transform: [{ translateX: blob4X.value }, { translateY: blob4Y.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Base Canvas Linear Gradient */}
      <LinearGradient
        colors={colors.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Floating Organic Blurred Color Blobs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Blob 1: Top Left Violet/Indigo */}
        <Animated.View
          style={[
            styles.blob,
            styles.blobTopLeft,
            { backgroundColor: colors.blobColors[0] },
            styleBlob1,
          ]}
        />

        {/* Blob 2: Top Right Cyan/Teal */}
        <Animated.View
          style={[
            styles.blob,
            styles.blobTopRight,
            { backgroundColor: colors.blobColors[1] },
            styleBlob2,
          ]}
        />

        {/* Blob 3: Center Left Magenta/Rose */}
        <Animated.View
          style={[
            styles.blob,
            styles.blobCenterLeft,
            { backgroundColor: colors.blobColors[2] },
            styleBlob3,
          ]}
        />

        {/* Blob 4: Bottom Right Royal Blue */}
        <Animated.View
          style={[
            styles.blob,
            styles.blobBottomRight,
            { backgroundColor: colors.blobColors[3] },
            styleBlob4,
          ]}
        />
      </View>

      {/* Foreground Content */}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.45,
    filter: 'blur(75px)', // for web or modern renderer
  },
  blobTopLeft: {
    width: SCREEN_WIDTH * 0.75,
    height: SCREEN_WIDTH * 0.75,
    top: -SCREEN_WIDTH * 0.15,
    left: -SCREEN_WIDTH * 0.15,
  },
  blobTopRight: {
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_WIDTH * 0.8,
    top: SCREEN_HEIGHT * 0.15,
    right: -SCREEN_WIDTH * 0.25,
  },
  blobCenterLeft: {
    width: SCREEN_WIDTH * 0.7,
    height: SCREEN_WIDTH * 0.7,
    top: SCREEN_HEIGHT * 0.45,
    left: -SCREEN_WIDTH * 0.2,
  },
  blobBottomRight: {
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_WIDTH * 0.9,
    bottom: -SCREEN_WIDTH * 0.2,
    right: -SCREEN_WIDTH * 0.15,
  },
});
