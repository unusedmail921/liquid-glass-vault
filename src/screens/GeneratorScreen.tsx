import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { RefreshCw, Copy, Layers, Key } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CollapsingGlassHeader } from '../components/glass/CollapsingGlassHeader';
import { GlassCard } from '../components/glass/GlassCard';
import { PasswordGeneratorCard } from '../components/glass/PasswordGeneratorCard';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from '../security/VaultContext';
import { generatePassphrase } from '../security/passwordUtils';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export const GeneratorScreen: React.FC = () => {
  const { colors, typography } = useTheme();
  const { copyToClipboardWithAutoClear } = useVault();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 24);

  const [mode, setMode] = useState<'random' | 'passphrase'>('random');
  const [passphraseWords, setPassphraseWords] = useState<number>(4);
  const [passphrase, setPassphrase] = useState<string>(() => generatePassphrase(4));
  const [history, setHistory] = useState<string[]>([
    'vK9#mQ2$pL9*wZ4!',
    'glacier-pulse-horizon-amber',
    '8jK!29#zXmQ@vP1',
  ]);

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: event => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const handleRegeneratePassphrase = () => {
    const newPhrase = generatePassphrase(passphraseWords);
    setPassphrase(newPhrase);
    setHistory(prev => [newPhrase, ...prev.slice(0, 4)]);
  };

  const handleCopyPassphrase = () => {
    copyToClipboardWithAutoClear(passphrase, 'Passphrase');
  };

  return (
    <View style={styles.container}>
      <CollapsingGlassHeader
        title="Generator"
        scrollY={scrollY}
      />

      <AnimatedScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scrollContent, { paddingTop: topInset + 54 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Large Title Area (In Scroll Flow - Zero Overlap) */}
        <View style={styles.largeTitleArea}>
          <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>Generator</Text>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
            Cryptographically random keys
          </Text>
        </View>

        {/* Mode Selector Pill */}
        <View
          style={[
            styles.modeSelector,
            {
              backgroundColor: colors.inputBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <Pressable
            onPress={() => setMode('random')}
            style={[
              styles.modeTab,
              mode === 'random' && { backgroundColor: colors.accentGlass, borderColor: colors.accent },
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'random' }}
          >
            <Key size={16} color={mode === 'random' ? '#FFF' : colors.textSecondary} />
            <Text
              style={[
                typography.subhead,
                styles.modeLabel,
                { color: mode === 'random' ? '#FFF' : colors.textSecondary, fontWeight: mode === 'random' ? '600' : '400' },
              ]}
            >
              Random Password
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMode('passphrase')}
            style={[
              styles.modeTab,
              mode === 'passphrase' && { backgroundColor: colors.accentGlass, borderColor: colors.accent },
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'passphrase' }}
          >
            <Layers size={16} color={mode === 'passphrase' ? '#FFF' : colors.textSecondary} />
            <Text
              style={[
                typography.subhead,
                styles.modeLabel,
                { color: mode === 'passphrase' ? '#FFF' : colors.textSecondary, fontWeight: mode === 'passphrase' ? '600' : '400' },
              ]}
            >
              Memorable Passphrase
            </Text>
          </Pressable>
        </View>

        {mode === 'random' ? (
          /* Random Password Mode Card */
          <PasswordGeneratorCard />
        ) : (
          /* Memorable Passphrase Mode Card */
          <GlassCard style={styles.passphraseCard} radius={24} borderHighlight>
            <View
              style={[
                styles.passphrasePreviewBox,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Text
                style={[typography.code, styles.passphraseText, { color: colors.textPrimary }]}
                selectable
              >
                {passphrase}
              </Text>

              <View style={styles.actionsRow}>
                <Pressable
                  onPress={handleRegeneratePassphrase}
                  style={styles.iconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Regenerate passphrase"
                >
                  <RefreshCw size={20} color={colors.accent} strokeWidth={2.2} />
                </Pressable>

                <Pressable
                  onPress={handleCopyPassphrase}
                  style={styles.iconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Copy passphrase"
                >
                  <Copy size={20} color={colors.textSecondary} strokeWidth={2} />
                </Pressable>
              </View>
            </View>

            <View style={styles.wordsRow}>
              <Text style={[typography.subhead, { color: colors.textPrimary }]}>Number of Words</Text>
              <View style={styles.wordsSelector}>
                {[3, 4, 5, 6].map(count => (
                  <Pressable
                    key={count}
                    onPress={() => {
                      setPassphraseWords(count);
                      setPassphrase(generatePassphrase(count));
                    }}
                    style={[
                      styles.wordCountBtn,
                      {
                        backgroundColor: passphraseWords === count ? colors.accentGlass : colors.pillBackground,
                        borderColor: passphraseWords === count ? colors.accent : colors.glassBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: passphraseWords === count ? '#FFFFFF' : colors.textPrimary,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      {count}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </GlassCard>
        )}

        {/* Recently Generated History */}
        <View style={styles.historySection}>
          <Text style={[typography.headline, styles.sectionTitle, { color: colors.textPrimary }]}>
            Recently Generated
          </Text>

          <GlassCard style={styles.historyCard} radius={24}>
            {history.map((item, idx) => (
              <View
                key={idx}
                style={[
                  styles.historyRow,
                  idx < history.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
                ]}
              >
                <Text
                  style={[typography.code, styles.historyText, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {item}
                </Text>
                <Pressable
                  onPress={() => copyToClipboardWithAutoClear(item, 'Password from history')}
                  style={styles.copyMiniBtn}
                  accessibilityRole="button"
                  accessibilityLabel={`Copy password ${item}`}
                >
                  <Copy size={16} color={colors.accent} />
                </Pressable>
              </View>
            ))}
          </GlassCard>
        </View>
      </AnimatedScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 150,
    paddingHorizontal: 20,
  },
  largeTitleArea: {
    paddingBottom: 16,
  },
  modeSelector: {
    flexDirection: 'row',
    borderRadius: 9999,
    padding: 4,
    borderWidth: 1,
    marginBottom: 16,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  modeLabel: {
    marginLeft: 6,
  },
  passphraseCard: {
    padding: 16,
    marginVertical: 8,
  },
  passphrasePreviewBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
  },
  passphraseText: {
    flex: 1,
    fontSize: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  wordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingHorizontal: 4,
  },
  wordsSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wordCountBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  historySection: {
    marginTop: 20,
  },
  sectionTitle: {
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  historyCard: {
    padding: 8,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  historyText: {
    flex: 1,
    fontSize: 14,
    marginRight: 10,
  },
  copyMiniBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
