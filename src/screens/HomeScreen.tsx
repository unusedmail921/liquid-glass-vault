import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { Plus, Search, Star, ShieldCheck, KeyRound, CreditCard, FileText } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { CollapsingGlassHeader } from '../components/glass/CollapsingGlassHeader';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassInput } from '../components/glass/GlassInput';
import { CategoryChip } from '../components/vault/CategoryChip';
import { FavoriteMiniCard } from '../components/vault/FavoriteMiniCard';
import { EntryListItem } from '../components/vault/EntryListItem';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from '../security/VaultContext';
import { EntryCategory, VaultEntry } from '../types';

interface HomeScreenProps {
  onSelectEntry: (entry: VaultEntry) => void;
  onOpenAddModal: () => void;
  onLockVault: () => void;
}

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSelectEntry,
  onOpenAddModal,
  onLockVault,
}) => {
  const { colors, typography, shadows } = useTheme();
  const { entries } = useVault();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<EntryCategory>('all');

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: event => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Filtered entries
  const filteredEntries = useMemo(() => {
    return entries.filter(item => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.website && item.website.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' || item.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [entries, searchQuery, selectedCategory]);

  const favorites = useMemo(() => {
    return entries.filter(item => item.isFavorite);
  }, [entries]);

  // Category counts
  const counts = useMemo(() => {
    return {
      all: entries.length,
      logins: entries.filter(e => e.category === 'logins').length,
      cards: entries.filter(e => e.category === 'cards').length,
      notes: entries.filter(e => e.category === 'notes').length,
      passkeys: entries.filter(e => e.category === 'passkeys').length,
    };
  }, [entries]);

  const handleOpenAdd = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onOpenAddModal();
  };

  return (
    <View style={styles.container}>
      {/* Collapsing Glass Header */}
      <CollapsingGlassHeader
        title="Passwords"
        subtitle={`${entries.length} secure credentials`}
        scrollY={scrollY}
        rightAction={
          <Pressable
            onPress={handleOpenAdd}
            style={[styles.addCircleBtn, { backgroundColor: colors.accentGlass, borderColor: colors.accent }]}
            accessibilityRole="button"
            accessibilityLabel="Add new credential"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        }
      />

      <AnimatedScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Glass Search Bar */}
        <View style={styles.searchSection}>
          <GlassInput
            label="Search credentials, websites..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Search size={18} color={colors.textSecondary} />}
            allowClear
          />
        </View>

        {/* Horizontal Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          <CategoryChip
            category="all"
            label="All Items"
            count={counts.all}
            isSelected={selectedCategory === 'all'}
            onSelect={setSelectedCategory}
          />
          <CategoryChip
            category="logins"
            label="Logins"
            icon={<KeyRound size={14} color={selectedCategory === 'logins' ? '#FFF' : colors.accent} />}
            count={counts.logins}
            isSelected={selectedCategory === 'logins'}
            onSelect={setSelectedCategory}
          />
          <CategoryChip
            category="passkeys"
            label="Passkeys"
            icon={<ShieldCheck size={14} color={selectedCategory === 'passkeys' ? '#FFF' : colors.accent} />}
            count={counts.passkeys}
            isSelected={selectedCategory === 'passkeys'}
            onSelect={setSelectedCategory}
          />
          <CategoryChip
            category="cards"
            label="Payment Cards"
            icon={<CreditCard size={14} color={selectedCategory === 'cards' ? '#FFF' : colors.accent} />}
            count={counts.cards}
            isSelected={selectedCategory === 'cards'}
            onSelect={setSelectedCategory}
          />
          <CategoryChip
            category="notes"
            label="Secure Notes"
            icon={<FileText size={14} color={selectedCategory === 'notes' ? '#FFF' : colors.accent} />}
            count={counts.notes}
            isSelected={selectedCategory === 'notes'}
            onSelect={setSelectedCategory}
          />
        </ScrollView>

        {/* Favorites Section (Horizontal Mini Cards) */}
        {favorites.length > 0 && selectedCategory === 'all' && searchQuery.trim() === '' && (
          <View style={styles.favoritesSection}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleWrap}>
                <Star size={16} color={colors.warning} fill={colors.warning} />
                <Text style={[typography.headline, styles.sectionTitle, { color: colors.textPrimary }]}>
                  Favorites
                </Text>
              </View>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                {favorites.length} pinned
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.favoritesScroll}
            >
              {favorites.map(fav => (
                <FavoriteMiniCard
                  key={fav.id}
                  entry={fav}
                  onPress={() => onSelectEntry(fav)}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Grouped Vault Entries (Single blurred container for 60fps performance) */}
        <View style={styles.entriesSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[typography.headline, styles.sectionTitle, { color: colors.textPrimary }]}>
              {selectedCategory === 'all' ? 'All Passwords' : `${selectedCategory.toUpperCase()}`}
            </Text>
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              {filteredEntries.length} items
            </Text>
          </View>

          {filteredEntries.length > 0 ? (
            <GlassCard style={styles.entriesContainer} contentStyle={{ padding: 0 }} radius={24} borderHighlight>
              {filteredEntries.map((item, index) => (
                <EntryListItem
                  key={item.id}
                  entry={item}
                  isLast={index === filteredEntries.length - 1}
                  onPress={() => onSelectEntry(item)}
                />
              ))}
            </GlassCard>
          ) : (
            /* Empty State */
            <GlassCard style={styles.emptyCard} radius={24}>
              <Text style={[typography.title3, { color: colors.textPrimary, textAlign: 'center' }]}>
                No credentials found
              </Text>
              <Text
                style={[
                  typography.footnote,
                  { color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
                ]}
              >
                {searchQuery ? `No matches for "${searchQuery}"` : 'Your vault category is empty'}
              </Text>
            </GlassCard>
          )}
        </View>
      </AnimatedScrollView>

      {/* Floating Action Glow Button */}
      <Pressable
        onPress={handleOpenAdd}
        style={[
          styles.fab,
          {
            backgroundColor: colors.accent,
          },
          shadows.accentGlow,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Add new password"
      >
        <Plus size={26} color="#FFFFFF" strokeWidth={2.5} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: 110, // clearance for floating glass tab bar
    paddingHorizontal: 20,
  },
  addCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  searchSection: {
    marginBottom: 12,
  },
  categoryScroll: {
    paddingVertical: 4,
    marginBottom: 16,
  },
  favoritesSection: {
    marginBottom: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  sectionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    marginLeft: 6,
  },
  favoritesScroll: {
    paddingVertical: 4,
  },
  entriesSection: {
    marginBottom: 16,
  },
  entriesContainer: {
    overflow: 'hidden',
  },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: Platform.OS === 'ios' ? 104 : 96,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 90,
  },
});
