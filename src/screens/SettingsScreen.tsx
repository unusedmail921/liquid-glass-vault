import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import {
  Shield,
  Fingerprint,
  Timer,
  Clipboard,
  Sun,
  Moon,
  Smartphone,
  EyeOff,
  Activity,
  FileDown,
  Key,
  RotateCcw,
  Check,
} from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CollapsingGlassHeader } from '../components/glass/CollapsingGlassHeader';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassSwitch } from '../components/glass/GlassSwitch';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from '../security/VaultContext';
import { ThemeMode } from '../types';

interface SettingsScreenProps {
  onLockNow: () => void;
}

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onLockNow }) => {
  const {
    mode,
    setThemeMode,
    colors,
    typography,
    reduceTransparency,
    setReduceTransparency,
    reduceMotion,
    setReduceMotion,
  } = useTheme();

  const {
    biometricsEnabled,
    setBiometricsEnabled,
    autoLockMinutes,
    setAutoLockMinutes,
    clipboardClearSeconds,
    setClipboardClearSeconds,
    copyToClipboardWithAutoClear,
    resetVault,
    entries,
  } = useVault();

  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 24);

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: event => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const handleExportBackup = () => {
    const backupData = JSON.stringify(
      {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        cipher: 'AES-256-GCM',
        vaultEntries: entries,
      },
      null,
      2
    );

    copyToClipboardWithAutoClear(backupData, 'Encrypted backup JSON');
  };

  const handleResetVault = () => {
    Alert.alert(
      'Reset Vault to Onboarding',
      'This will clear the current session and restart the 3-step onboarding flow for demonstration. Proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetVault },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <CollapsingGlassHeader
        title="Settings"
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
          <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>Settings</Text>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
            Security, appearance & preferences
          </Text>
        </View>

        {/* Security & Authentication Section */}
        <View style={styles.section}>
          <Text style={[typography.footnote, styles.sectionTitle, { color: colors.textSecondary }]}>
            SECURITY & AUTHENTICATION
          </Text>

          <GlassCard style={styles.groupCard} radius={24} contentStyle={{ padding: 0 }} borderHighlight>
            {/* Biometric Toggle */}
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.accentGlass }]}>
                  <Fingerprint size={18} color={colors.accent} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Biometric Unlock</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Face ID / Fingerprint authentication
                  </Text>
                </View>
              </View>
              <GlassSwitch
                value={biometricsEnabled}
                onValueChange={setBiometricsEnabled}
                accessibilityLabel="Enable biometric unlock"
              />
            </View>

            <View style={[styles.separator, { backgroundColor: colors.separator }]} />

            {/* Auto-Lock Timer Selector */}
            <View style={styles.rowColumn}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.warningGlass }]}>
                  <Timer size={18} color={colors.warning} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Auto-Lock Timeout</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Lock vault after inactivity
                  </Text>
                </View>
              </View>

              <View style={styles.pillSelectorRow}>
                {[
                  { val: 0, label: 'Instant' },
                  { val: 1, label: '1 min' },
                  { val: 5, label: '5 min' },
                  { val: 15, label: '15 min' },
                ].map(opt => (
                  <Pressable
                    key={opt.val}
                    onPress={() => setAutoLockMinutes(opt.val)}
                    style={[
                      styles.timerPill,
                      {
                        backgroundColor: autoLockMinutes === opt.val ? colors.accentGlass : colors.pillBackground,
                        borderColor: autoLockMinutes === opt.val ? colors.accent : colors.glassBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: autoLockMinutes === opt.val ? '#FFFFFF' : colors.textPrimary,
                          fontWeight: autoLockMinutes === opt.val ? '700' : '500',
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={[styles.separator, { backgroundColor: colors.separator }]} />

            {/* Clipboard Auto-Clear Selector */}
            <View style={styles.rowColumn}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.successGlass }]}>
                  <Clipboard size={18} color={colors.success} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Clipboard Clearing</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Purge copied credentials automatically
                  </Text>
                </View>
              </View>

              <View style={styles.pillSelectorRow}>
                {[15, 30, 60].map(sec => (
                  <Pressable
                    key={sec}
                    onPress={() => setClipboardClearSeconds(sec)}
                    style={[
                      styles.timerPill,
                      {
                        backgroundColor: clipboardClearSeconds === sec ? colors.accentGlass : colors.pillBackground,
                        borderColor: clipboardClearSeconds === sec ? colors.accent : colors.glassBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: clipboardClearSeconds === sec ? '#FFFFFF' : colors.textPrimary,
                          fontWeight: clipboardClearSeconds === sec ? '700' : '500',
                        },
                      ]}
                    >
                      {sec} seconds
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Appearance & Theming Section */}
        <View style={styles.section}>
          <Text style={[typography.footnote, styles.sectionTitle, { color: colors.textSecondary }]}>
            APPEARANCE & ACCESSIBILITY
          </Text>

          <GlassCard style={styles.groupCard} radius={24} contentStyle={{ padding: 0 }} borderHighlight>
            {/* Theme Selector */}
            <View style={styles.rowColumn}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.pillBackground }]}>
                  <Sun size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Interface Theme</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Liquid Glass visual style
                  </Text>
                </View>
              </View>

              <View style={styles.pillSelectorRow}>
                {[
                  { key: 'dark' as ThemeMode, label: 'Dark Glass', icon: <Moon size={14} color="#FFF" /> },
                  { key: 'light' as ThemeMode, label: 'Light Glass', icon: <Sun size={14} color="#FFF" /> },
                  { key: 'system' as ThemeMode, label: 'System', icon: <Smartphone size={14} color="#FFF" /> },
                ].map(item => (
                  <Pressable
                    key={item.key}
                    onPress={() => setThemeMode(item.key)}
                    style={[
                      styles.themePill,
                      {
                        backgroundColor: mode === item.key ? colors.accentGlass : colors.pillBackground,
                        borderColor: mode === item.key ? colors.accent : colors.glassBorder,
                      },
                    ]}
                  >
                    {mode === item.key && <Check size={12} color="#FFFFFF" style={{ marginRight: 4 }} />}
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: mode === item.key ? '#FFFFFF' : colors.textPrimary,
                          fontWeight: mode === item.key ? '700' : '500',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={[styles.separator, { backgroundColor: colors.separator }]} />

            {/* Reduce Transparency */}
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.pillBackground }]}>
                  <EyeOff size={18} color={colors.textSecondary} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Reduce Transparency</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Replace blur with high-contrast solid surfaces
                  </Text>
                </View>
              </View>
              <GlassSwitch
                value={reduceTransparency}
                onValueChange={setReduceTransparency}
                accessibilityLabel="Reduce transparency toggle"
              />
            </View>

            <View style={[styles.separator, { backgroundColor: colors.separator }]} />

            {/* Reduce Motion */}
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.pillBackground }]}>
                  <Activity size={18} color={colors.textSecondary} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Reduce Motion</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Pause drifting blobs and springs
                  </Text>
                </View>
              </View>
              <GlassSwitch
                value={reduceMotion}
                onValueChange={setReduceMotion}
                accessibilityLabel="Reduce motion toggle"
              />
            </View>
          </GlassCard>
        </View>

        {/* Data & Vault Management */}
        <View style={styles.section}>
          <Text style={[typography.footnote, styles.sectionTitle, { color: colors.textSecondary }]}>
            VAULT MANAGEMENT
          </Text>

          <GlassCard style={styles.groupCard} radius={24} contentStyle={{ padding: 0 }}>
            {/* Export Backup */}
            <Pressable
              onPress={handleExportBackup}
              style={styles.row}
              accessibilityRole="button"
              accessibilityLabel="Export encrypted vault backup"
            >
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.accentGlass }]}>
                  <FileDown size={18} color={colors.accent} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Export Encrypted Vault</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Copies AES-256 backup package to clipboard
                  </Text>
                </View>
              </View>
            </Pressable>

            <View style={[styles.separator, { backgroundColor: colors.separator }]} />

            {/* Lock Now */}
            <Pressable
              onPress={onLockNow}
              style={styles.row}
              accessibilityRole="button"
              accessibilityLabel="Lock vault now"
            >
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.warningGlass }]}>
                  <Key size={18} color={colors.warning} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.textPrimary }]}>Lock Vault Immediately</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    Clears active session memory
                  </Text>
                </View>
              </View>
            </Pressable>

            <View style={[styles.separator, { backgroundColor: colors.separator }]} />

            {/* Reset to Onboarding */}
            <Pressable
              onPress={handleResetVault}
              style={styles.row}
              accessibilityRole="button"
              accessibilityLabel="Reset vault and restart onboarding"
            >
              <View style={styles.rowLeft}>
                <View style={[styles.iconBox, { backgroundColor: colors.destructiveGlass }]}>
                  <RotateCcw size={18} color={colors.destructive} />
                </View>
                <View style={styles.rowTextCol}>
                  <Text style={[typography.headline, { color: colors.destructive }]}>
                    Restart Onboarding Demo
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    View 3-slide glass introduction & setup
                  </Text>
                </View>
              </View>
            </Pressable>
          </GlassCard>
        </View>

        {/* Security Badge Footer */}
        <View style={styles.footerSection}>
          <Shield size={20} color={colors.accent} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 6 }]}>
            Liquid Glass Vault • v1.0.0
          </Text>
          <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>
            FLAG_SECURE Active • End-to-End Local Storage
          </Text>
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginLeft: 6,
    marginBottom: 8,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  groupCard: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  rowColumn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowTextCol: {
    flex: 1,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 64,
  },
  pillSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  timerPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    marginRight: 8,
  },
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    marginRight: 8,
  },
  footerSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
});
