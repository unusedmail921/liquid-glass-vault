import React from 'react';
import { StyleSheet, Text, Pressable, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { EntryCategory } from '../../types';

interface CategoryChipProps {
  category: EntryCategory;
  label: string;
  icon?: React.ReactNode;
  count?: number;
  isSelected: boolean;
  onSelect: (cat: EntryCategory) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const CategoryChip: React.FC<CategoryChipProps> = ({
  category,
  label,
  icon,
  count,
  isSelected,
  onSelect,
}) => {
  const { colors, typography, springConfig, reduceMotion } = useTheme();
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (reduceMotion) {
      scale.value = 0.94;
    } else {
      scale.value = withSpring(0.94, springConfig);
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  };

  const handlePressOut = () => {
    if (reduceMotion) {
      scale.value = 1;
    } else {
      scale.value = withSpring(1, springConfig);
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={() => onSelect(category)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.touchTarget, animatedStyle]}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${label} category, ${count !== undefined ? `${count} items` : ''}`}
    >
      <View
        style={[
          styles.chip,
          {
            backgroundColor: isSelected ? colors.accentGlass : colors.pillBackground,
            borderColor: isSelected ? colors.accent : colors.glassBorder,
          },
        ]}
      >
        {icon && <View style={styles.iconWrap}>{icon}</View>}
        <Text
          style={[
            typography.subhead,
            styles.label,
            {
              color: isSelected ? '#FFFFFF' : colors.textPrimary,
              fontWeight: isSelected ? '600' : '400',
            },
          ]}
        >
          {label}
        </Text>
        {count !== undefined && (
          <View
            style={[
              styles.countPill,
              { backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.25)' : colors.inputBackground },
            ]}
          >
            <Text
              style={[
                typography.caption,
                { color: isSelected ? '#FFFFFF' : colors.textSecondary, fontWeight: '600' },
              ]}
            >
              {count}
            </Text>
          </View>
        )}
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  touchTarget: {
    marginRight: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9999, // fully rounded pill
    borderWidth: 1,
  },
  iconWrap: {
    marginRight: 6,
  },
  label: {
    marginRight: 6,
  },
  countPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 9999,
  },
});
