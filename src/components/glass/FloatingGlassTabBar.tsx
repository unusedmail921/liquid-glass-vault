import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { KeyRound, ShieldAlert, Cpu, Settings } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';

export type TabKey = 'vault' | 'generator' | 'audit' | 'settings';

interface TabItem {
  key: TabKey;
  label: string;
  icon: (color: string, focused: boolean) => React.ReactNode;
}

interface FloatingGlassTabBarProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  badgeCount?: number; // e.g. number of weak passwords on security audit
}

const TABS: TabItem[] = [
  {
    key: 'vault',
    label: 'Vault',
    icon: (color) => <KeyRound size={20} color={color} strokeWidth={2.2} />,
  },
  {
    key: 'generator',
    label: 'Generator',
    icon: (color) => <Cpu size={20} color={color} strokeWidth={2.2} />,
  },
  {
    key: 'audit',
    label: 'Security',
    icon: (color) => <ShieldAlert size={20} color={color} strokeWidth={2.2} />,
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: (color) => <Settings size={20} color={color} strokeWidth={2.2} />,
  },
];

export const FloatingGlassTabBar: React.FC<FloatingGlassTabBarProps> = ({
  activeTab,
  onTabChange,
  badgeCount = 0,
}) => {
  const { isDark, colors, typography, reduceTransparency, reduceMotion, springConfig, shadows } = useTheme();
  const { width } = useWindowDimensions();

  const tabWidth = (Math.min(width - 40, 390) - 12) / TABS.length;
  const activeIndex = TABS.findIndex(t => t.key === activeTab);

  const indicatorOffset = useSharedValue(activeIndex * tabWidth);

  React.useEffect(() => {
    const target = activeIndex * tabWidth;
    if (reduceMotion) {
      indicatorOffset.value = target;
    } else {
      indicatorOffset.value = withSpring(target, springConfig);
    }
  }, [activeIndex, tabWidth, reduceMotion, springConfig]);

  const animatedHighlightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorOffset.value }],
    width: tabWidth,
  }));

  const handleSelect = (tab: TabKey) => {
    if (tab === activeTab) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onTabChange(tab);
  };

  const dockBg = reduceTransparency
    ? colors.solidSurface
    : isDark
    ? 'rgba(14, 18, 38, 0.88)'
    : 'rgba(255, 255, 255, 0.90)';

  return (
    <View style={styles.floatingWrapper} pointerEvents="box-none">
      <View
        style={[
          styles.barContainer,
          {
            backgroundColor: dockBg,
            borderColor: reduceTransparency ? colors.solidBorder : colors.glassBorder,
          },
          Platform.OS === 'ios' ? shadows.soft : undefined,
        ]}
      >
        {/* BlurView */}
        {!reduceTransparency && (
          <BlurView
            intensity={65}
            tint={colors.glassTint}
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          />
        )}

        {/* Top-edge specular glass reflection */}
        {!reduceTransparency && (
          <LinearGradient
            colors={[colors.glassBorderHighlight, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.specularBar}
            pointerEvents="none"
          />
        )}

        {/* Sliding Highlight Pill */}
        <Animated.View style={[styles.slidingPill, animatedHighlightStyle]}>
          <LinearGradient
            colors={[colors.accentGlass, colors.accentMuted]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.pillGradient}
          />
        </Animated.View>

        {/* Tab Buttons */}
        <View style={styles.tabsRow}>
          {TABS.map(tab => {
            const isFocused = tab.key === activeTab;
            const iconColor = isFocused ? colors.accent : colors.textSecondary;
            const labelColor = isFocused ? colors.textPrimary : colors.textTertiary;

            return (
              <Pressable
                key={tab.key}
                onPress={() => handleSelect(tab.key)}
                style={[styles.tabButton, { width: tabWidth }]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={`${tab.label} tab`}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              >
                <View style={styles.iconContainer}>
                  {tab.icon(iconColor, isFocused)}
                  {tab.key === 'audit' && badgeCount > 0 && (
                    <View style={[styles.badge, { backgroundColor: colors.destructive }]}>
                      <Text style={styles.badgeText}>{badgeCount}</Text>
                    </View>
                  )}
                </View>

                <Text
                  style={[
                    typography.caption,
                    styles.tabLabel,
                    {
                      color: labelColor,
                      fontWeight: isFocused ? '600' : '400',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingWrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  barContainer: {
    width: '92%',
    maxWidth: 390,
    height: 64,
    borderRadius: 9999, // fully rounded pill
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    padding: 6,
    justifyContent: 'center',
  },
  specularBar: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1.5,
    opacity: 0.8,
  },
  slidingPill: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 6,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  pillGradient: {
    ...StyleSheet.absoluteFill,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
    height: '100%',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    minWidth: 44,
    minHeight: 44,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 1,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
