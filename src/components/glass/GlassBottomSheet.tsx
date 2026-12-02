import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  Pressable,
  Platform,
  Dimensions,
  ViewStyle,
  StyleProp,
  KeyboardAvoidingView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import {
  GestureDetector,
  Gesture,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import { X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GlassBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  maxHeight?: number;
}

export const GlassBottomSheet: React.FC<GlassBottomSheetProps> = ({
  visible,
  onClose,
  title,
  children,
  contentStyle,
  maxHeight = SCREEN_HEIGHT * 0.88,
}) => {
  const { colors, typography, reduceTransparency, reduceMotion, springConfig } = useTheme();
  const translateY = useSharedValue(SCREEN_HEIGHT);

  React.useEffect(() => {
    if (visible) {
      if (reduceMotion) {
        translateY.value = 0;
      } else {
        translateY.value = withSpring(0, springConfig);
      }
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}
    } else {
      translateY.value = SCREEN_HEIGHT;
    }
  }, [visible, reduceMotion, springConfig]);

  const handleDismiss = () => {
    if (reduceMotion) {
      translateY.value = SCREEN_HEIGHT;
      onClose();
    } else {
      translateY.value = withSpring(SCREEN_HEIGHT, springConfig, finished => {
        'worklet';
        if (finished) {
          runOnJS(onClose)();
        }
      });
    }
  };

  // Drag-to-dismiss gesture on handle / sheet top
  const panGesture = Gesture.Pan()
    .onUpdate(e => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd(e => {
      if (e.translationY > 120 || e.velocityY > 500) {
        runOnJS(handleDismiss)();
      } else {
        translateY.value = withSpring(0, springConfig);
      }
    });

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={handleDismiss}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={styles.modalRoot}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.overlay}
        >
          {/* Backdrop Tint */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleDismiss}
            accessibilityRole="button"
            accessibilityLabel="Close sheet"
          >
            <View style={[styles.backdrop, { backgroundColor: 'rgba(0, 0, 0, 0.55)' }]} />
          </Pressable>

          {/* Floating Sheet with Radius 32 Top Corners */}
          <GestureDetector gesture={panGesture}>
            <Animated.View
              style={[
                styles.sheetContainer,
                {
                  maxHeight,
                  backgroundColor: reduceTransparency ? colors.solidSurface : colors.solidSurface,
                  borderColor: reduceTransparency ? colors.solidBorder : colors.glassBorder,
                },
                animatedSheetStyle,
              ]}
            >
              {/* Frosted Glass Blur Layer */}
              {!reduceTransparency && Platform.OS === 'ios' && (
                <BlurView
                  intensity={75}
                  tint={colors.glassTint}
                  style={[StyleSheet.absoluteFill, { borderTopLeftRadius: 32, borderTopRightRadius: 32 }]}
                />
              )}

            {/* Specular highlight on top edge */}
            {!reduceTransparency && (
              <LinearGradient
                colors={[colors.glassBorderHighlight, 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.sheetTopHighlight}
                pointerEvents="none"
              />
            )}

            {/* Drag Handle Pill */}
            <View style={styles.handleArea}>
              <View style={[styles.dragHandle, { backgroundColor: colors.dragHandle }]} />
            </View>

            {/* Header row with title & close button */}
            {title && (
              <View style={styles.headerRow}>
                <Text style={[typography.title3, { color: colors.textPrimary }]}>{title}</Text>
                <Pressable
                  onPress={handleDismiss}
                  style={[styles.closeButton, { backgroundColor: colors.pillBackground }]}
                  accessibilityRole="button"
                  accessibilityLabel="Close modal"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <X size={18} color={colors.textSecondary} />
                </Pressable>
              </View>
            )}

            {/* Inner Content Area */}
            <View style={[styles.contentArea, contentStyle]}>{children}</View>
          </Animated.View>
        </GestureDetector>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetContainer: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.25,
    shadowRadius: 28,
    elevation: 20,
  },
  sheetTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 40,
    right: 40,
    height: 1.5,
    opacity: 0.85,
  },
  handleArea: {
    alignItems: 'center',
    paddingVertical: 10,
    width: '100%',
  },
  dragHandle: {
    width: 44,
    height: 5,
    borderRadius: 2.5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentArea: {
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
});
