import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  GestureDetector,
  Gesture,
} from 'react-native-gesture-handler';
import {
  ChevronRight,
  Star,
  Copy,
  Trash2,
  KeyRound,
  ShieldAlert,
} from 'lucide-react-native';
import { VaultEntry } from '../../types';
import { useTheme } from '../../theme/ThemeContext';
import { useVault } from '../../security/VaultContext';

interface EntryListItemProps {
  entry: VaultEntry;
  onPress: () => void;
  isLast?: boolean;
}

export const EntryListItem: React.FC<EntryListItemProps> = ({
  entry,
  onPress,
  isLast = false,
}) => {
  const { colors, isDark, typography, springConfig, reduceMotion } = useTheme();
  const { copyToClipboardWithAutoClear, deleteEntry } = useVault();

  const translateX = useSharedValue(0);
  const rowScale = useSharedValue(1);

  const initials = entry.title
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const triggerCopy = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    copyToClipboardWithAutoClear(entry.password, `${entry.title} password`);
  };

  const triggerDelete = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
    deleteEntry(entry.id);
  };

  // Gesture handling for Swipe Left (Delete) and Swipe Right (Copy)
  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate(e => {
      if (e.translationX > 0) {
        translateX.value = Math.min(e.translationX, 120);
      } else {
        translateX.value = Math.max(e.translationX, -100);
      }
    })
    .onEnd(e => {
      if (e.translationX > 70) {
        runOnJS(triggerCopy)();
      } else if (e.translationX < -65) {
        runOnJS(triggerDelete)();
      }

      if (reduceMotion) {
        translateX.value = 0;
      } else {
        translateX.value = withSpring(0, springConfig);
      }
    });

  const animatedRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { scale: rowScale.value }],
  }));

  // Actions are completely hidden until swiped
  const leftActionStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateX.value, [10, 50], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: translateX.value > 0 ? opacity : 0,
    };
  });

  const rightActionStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateX.value, [-50, -10], [1, 0], Extrapolation.CLAMP);
    return {
      opacity: translateX.value < 0 ? opacity : 0,
    };
  });

  const handlePressIn = () => {
    if (reduceMotion) {
      rowScale.value = 0.98;
    } else {
      rowScale.value = withSpring(0.98, springConfig);
    }
  };

  const handlePressOut = () => {
    if (reduceMotion) {
      rowScale.value = 1;
    } else {
      rowScale.value = withSpring(1, springConfig);
    }
  };

  const rowBgColor = isDark ? 'rgba(21, 26, 48, 0.96)' : 'rgba(255, 255, 255, 0.96)';

  return (
    <View style={styles.swipeContainer}>
      {/* Background Swipe Actions (Only visible when swiping) */}
      <View style={styles.actionsBackground}>
        <Animated.View style={[styles.leftActionArea, { backgroundColor: colors.success }, leftActionStyle]}>
          <Copy size={20} color="#FFFFFF" />
          <Text style={styles.actionLabel}>Copy</Text>
        </Animated.View>

        <Animated.View style={[styles.rightActionArea, { backgroundColor: colors.destructive }, rightActionStyle]}>
          <Trash2 size={20} color="#FFFFFF" />
          <Text style={styles.actionLabel}>Delete</Text>
        </Animated.View>
      </View>

      {/* Foreground Row with Opaque Background */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.rowWrapper, { backgroundColor: rowBgColor }, animatedRowStyle]}>
          <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
              styles.pressableRow,
              !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${entry.title}, username ${entry.username}`}
            accessibilityHint="Double tap to view details, swipe left to delete, swipe right to copy"
          >
            {/* Colored Gradient Avatar */}
            <LinearGradient
              colors={entry.avatarColor}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{initials}</Text>
            </LinearGradient>

            {/* Info Column */}
            <View style={styles.infoCol}>
              <View style={styles.titleRow}>
                <Text style={[typography.headline, { color: colors.textPrimary }]} numberOfLines={1}>
                  {entry.title}
                </Text>
                {entry.isFavorite && (
                  <Star size={13} color={colors.warning} fill={colors.warning} style={styles.starIcon} />
                )}
                {entry.isCompromised && (
                  <ShieldAlert size={14} color={colors.destructive} style={styles.starIcon} />
                )}
              </View>

              <Text style={[typography.subhead, { color: colors.textSecondary }]} numberOfLines={1}>
                {entry.username || 'No username'}
              </Text>
            </View>

            {/* Right Tag & Chevron */}
            <View style={styles.rightCluster}>
              {entry.category === 'passkeys' && (
                <View style={[styles.tagBadge, { backgroundColor: colors.accentMuted }]}>
                  <KeyRound size={11} color={colors.accent} />
                  <Text style={[typography.caption, { color: colors.accent, marginLeft: 3 }]}>Passkey</Text>
                </View>
              )}

              <ChevronRight size={18} color={colors.textTertiary} />
            </View>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  swipeContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  actionsBackground: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftActionArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    height: '100%',
    width: '50%',
  },
  rightActionArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 20,
    height: '100%',
    width: '50%',
  },
  actionLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
    marginLeft: 6,
    marginRight: 6,
  },
  rowWrapper: {
    width: '100%',
  },
  pressableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 68,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  infoCol: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginLeft: 6,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    marginRight: 8,
  },
});
