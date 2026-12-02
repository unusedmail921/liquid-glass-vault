import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../glass/GlassCard';
import { VaultEntry } from '../../types';
import { useTheme } from '../../theme/ThemeContext';

interface FavoriteMiniCardProps {
  entry: VaultEntry;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const FavoriteMiniCard: React.FC<FavoriteMiniCardProps> = ({ entry, onPress }) => {
  const { colors, typography, springConfig, reduceMotion } = useTheme();
  const scale = useSharedValue(1);

  const initials = entry.title
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handlePressIn = () => {
    if (reduceMotion) {
      scale.value = 0.95;
    } else {
      scale.value = withSpring(0.95, springConfig);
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
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.container, animatedStyle]}
      accessibilityRole="button"
      accessibilityLabel={`Favorite ${entry.title}`}
    >
      <GlassCard style={styles.card} contentStyle={styles.cardContent} radius={20} borderHighlight>
        <LinearGradient
          colors={entry.avatarColor}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatar}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </LinearGradient>

        <Text
          style={[typography.subhead, styles.title, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {entry.title}
        </Text>

        <Text
          style={[typography.caption, styles.subtitle, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {entry.username || 'Passkey'}
        </Text>
      </GlassCard>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 12,
    width: 124,
  },
  card: {
    borderRadius: 20,
  },
  cardContent: {
    padding: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  title: {
    fontWeight: '600',
    textAlign: 'center',
    width: '100%',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 2,
    width: '100%',
  },
});
