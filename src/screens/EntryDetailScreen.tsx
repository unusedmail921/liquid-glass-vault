import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Copy,
  Eye,
  EyeOff,
  Globe,
  User,
  KeyRound,
  FileText,
  Clock,
  Edit3,
  Trash2,
  Star,
  ShieldCheck,
  ShieldAlert,
  ChevronLeft,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { PasswordStrengthMeter } from '../components/glass/PasswordStrengthMeter';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from '../security/VaultContext';
import { VaultEntry } from '../types';

interface EntryDetailScreenProps {
  entry: VaultEntry;
  onBack: () => void;
  onEdit: (entry: VaultEntry) => void;
}

export const EntryDetailScreen: React.FC<EntryDetailScreenProps> = ({
  entry,
  onBack,
  onEdit,
}) => {
  const { colors, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, Platform.OS === 'ios' ? 44 : 24);

  const {
    revealedPasswordIds,
    revealPassword,
    hidePassword,
    copyToClipboardWithAutoClear,
    deleteEntry,
    toggleFavorite,
  } = useVault();

  // TOTP simulation
  const [totpCode, setTotpCode] = useState<string>('842 190');
  const [totpSecondsLeft, setTotpSecondsLeft] = useState<number>(24);

  useEffect(() => {
    const interval = setInterval(() => {
      setTotpSecondsLeft(prev => {
        if (prev <= 1) {
          const newCode = `${Math.floor(100 + Math.random() * 900)} ${Math.floor(100 + Math.random() * 900)}`;
          setTotpCode(newCode);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const isPasswordRevealed = (revealedPasswordIds[entry.id] || 0) > 0;
  const revealSecondsRemaining = revealedPasswordIds[entry.id] || 0;

  const handleToggleReveal = () => {
    if (isPasswordRevealed) {
      hidePassword(entry.id);
    } else {
      revealPassword(entry.id);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Credentials',
      `Are you sure you want to delete ${entry.title}? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteEntry(entry.id);
            onBack();
          },
        },
      ]
    );
  };

  const initials = entry.title
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.container}>
      {/* Top Floating Back Button */}
      <View style={[styles.topBar, { top: topInset }]} pointerEvents="box-none">
        <Pressable
          onPress={onBack}
          style={[styles.backCircleBtn, { backgroundColor: colors.pillBackground }]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ChevronLeft size={22} color={colors.accent} strokeWidth={2.5} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: topInset + 54 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Big Service Avatar with Gradient Glow */}
        <View style={styles.avatarSection}>
          <LinearGradient
            colors={entry.avatarColor}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bigAvatar}
          >
            <Text style={styles.bigAvatarText}>{initials}</Text>
          </LinearGradient>

          <Text style={[typography.title1, styles.entryTitle, { color: colors.textPrimary }]}>
            {entry.title}
          </Text>

          <View style={styles.badgeRow}>
            <View style={[styles.categoryBadge, { backgroundColor: colors.accentGlass }]}>
              <Text style={[typography.caption, { color: colors.accent, fontWeight: '700' }]}>
                {entry.category.toUpperCase()}
              </Text>
            </View>

            {entry.isFavorite && (
              <Pressable
                onPress={() => toggleFavorite(entry.id)}
                style={[styles.favoriteBadge, { backgroundColor: colors.warningGlass }]}
              >
                <Star size={12} color={colors.warning} fill={colors.warning} />
                <Text style={[typography.caption, { color: colors.warning, marginLeft: 4, fontWeight: '600' }]}>
                  Favorite
                </Text>
              </Pressable>
            )}

            {entry.isCompromised && (
              <View style={[styles.favoriteBadge, { backgroundColor: colors.destructiveGlass }]}>
                <ShieldAlert size={12} color={colors.destructive} />
                <Text style={[typography.caption, { color: colors.destructive, marginLeft: 4, fontWeight: '600' }]}>
                  Compromised
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Grouped Glass Card: Account Credentials */}
        <GlassCard style={styles.groupedCard} radius={24} borderHighlight>
          {/* Username Row */}
          <Pressable
            onPress={() => copyToClipboardWithAutoClear(entry.username, 'Username')}
            style={styles.fieldRow}
            accessibilityRole="button"
            accessibilityLabel={`Username: ${entry.username}. Tap to copy.`}
          >
            <View style={styles.iconColumn}>
              <User size={18} color={colors.accent} />
            </View>
            <View style={styles.fieldInfo}>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Username / Email</Text>
              <Text style={[typography.body, { color: colors.textPrimary, fontWeight: '500' }]}>
                {entry.username || 'None'}
              </Text>
            </View>
            <Copy size={16} color={colors.textTertiary} />
          </Pressable>

          <View style={[styles.separator, { backgroundColor: colors.separator }]} />

          {/* Password Row */}
          <View style={styles.passwordFieldRow}>
            <Pressable
              onPress={() => copyToClipboardWithAutoClear(entry.password, 'Password')}
              onLongPress={handleToggleReveal}
              style={styles.passwordPressable}
              accessibilityRole="button"
              accessibilityLabel="Password field. Tap to copy, long press to reveal."
            >
              <View style={styles.iconColumn}>
                <KeyRound size={18} color={colors.accent} />
              </View>
              <View style={styles.fieldInfo}>
                <View style={styles.labelCountdownRow}>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Password</Text>
                  {isPasswordRevealed && (
                    <Text style={[typography.caption, { color: colors.warning, fontWeight: '700', marginLeft: 8 }]}>
                      Hides in {revealSecondsRemaining}s
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    typography.code,
                    {
                      color: colors.textPrimary,
                      fontWeight: '600',
                      letterSpacing: isPasswordRevealed ? 1 : 3,
                    },
                  ]}
                >
                  {isPasswordRevealed ? entry.password : '••••••••••••••••'}
                </Text>
              </View>
            </Pressable>

            <View style={styles.passwordActions}>
              <Pressable
                onPress={handleToggleReveal}
                style={styles.miniBtn}
                accessibilityRole="button"
                accessibilityLabel={isPasswordRevealed ? 'Hide password' : 'Show password for 10 seconds'}
              >
                {isPasswordRevealed ? (
                  <EyeOff size={18} color={colors.warning} />
                ) : (
                  <Eye size={18} color={colors.textSecondary} />
                )}
              </Pressable>

              <Pressable
                onPress={() => copyToClipboardWithAutoClear(entry.password, 'Password')}
                style={styles.miniBtn}
                accessibilityRole="button"
                accessibilityLabel="Copy password"
              >
                <Copy size={18} color={colors.accent} />
              </Pressable>
            </View>
          </View>

          {/* Strength Meter */}
          <View style={{ marginTop: 8 }}>
            <PasswordStrengthMeter password={entry.password} />
          </View>

          {entry.website && (
            <>
              <View style={[styles.separator, { backgroundColor: colors.separator }]} />
              <Pressable
                onPress={() => copyToClipboardWithAutoClear(entry.website!, 'Website URL')}
                style={styles.fieldRow}
                accessibilityRole="button"
                accessibilityLabel={`Website: ${entry.website}. Tap to copy.`}
              >
                <View style={styles.iconColumn}>
                  <Globe size={18} color={colors.accent} />
                </View>
                <View style={styles.fieldInfo}>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Website</Text>
                  <Text
                    style={[typography.body, { color: colors.accent, fontWeight: '500' }]}
                    numberOfLines={1}
                  >
                    {entry.website}
                  </Text>
                </View>
                <Copy size={16} color={colors.textTertiary} />
              </Pressable>
            </>
          )}
        </GlassCard>

        {/* Grouped Glass Card: TOTP Two-Factor Authenticator */}
        {entry.totpSecret && (
          <GlassCard style={styles.groupedCard} radius={24} borderHighlight>
            <View style={styles.totpHeader}>
              <View style={styles.totpLeft}>
                <ShieldCheck size={20} color={colors.success} />
                <Text style={[typography.headline, { color: colors.textPrimary, marginLeft: 8 }]}>
                  One-Time Passcode (2FA)
                </Text>
              </View>
              <View style={[styles.countdownPill, { backgroundColor: colors.accentGlass }]}>
                <Clock size={12} color={colors.accent} />
                <Text style={[typography.caption, { color: colors.accent, marginLeft: 4, fontWeight: '700' }]}>
                  {totpSecondsLeft}s
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => copyToClipboardWithAutoClear(totpCode.replace(' ', ''), '2FA Code')}
              style={styles.totpDisplay}
              accessibilityRole="button"
              accessibilityLabel={`2FA code ${totpCode}. Tap to copy.`}
            >
              <Text style={[typography.largeTitle, styles.totpCodeText, { color: colors.textPrimary }]}>
                {totpCode}
              </Text>
              <Copy size={18} color={colors.accent} style={{ marginLeft: 12 }} />
            </Pressable>
          </GlassCard>
        )}

        {/* Notes & Metadata Card */}
        {entry.notes && (
          <GlassCard style={styles.groupedCard} radius={24}>
            <View style={styles.notesRow}>
              <View style={styles.iconColumn}>
                <FileText size={18} color={colors.textSecondary} />
              </View>
              <View style={styles.fieldInfo}>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Secure Notes</Text>
                <Text style={[typography.body, { color: colors.textPrimary, marginTop: 4, lineHeight: 22 }]}>
                  {entry.notes}
                </Text>
              </View>
            </View>
          </GlassCard>
        )}

        {/* Timestamps */}
        <View style={styles.metaSection}>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>
            Created on {new Date(entry.createdAt).toLocaleDateString()} • Updated {new Date(entry.updatedAt).toLocaleDateString()}
          </Text>
        </View>

        {/* Action Buttons: Edit and Delete */}
        <View style={styles.bottomActions}>
          <View style={styles.editBtnWrap}>
            <GlassButton
              variant="secondary"
              label="Edit Credentials"
              icon={<Edit3 size={18} color={colors.textPrimary} />}
              onPress={() => onEdit(entry)}
              fullWidth
            />
          </View>

          <View style={styles.deleteBtnWrap}>
            <GlassButton
              variant="destructive"
              label="Delete Entry"
              icon={<Trash2 size={18} color="#FFFFFF" />}
              onPress={handleDelete}
              fullWidth
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    position: 'absolute',
    left: 16,
    zIndex: 100,
    height: 48,
    justifyContent: 'center',
  },
  backCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 60,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  bigAvatar: {
    width: 84,
    height: 84,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 8,
  },
  bigAvatarText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 1,
  },
  entryTitle: {
    marginTop: 14,
    textAlign: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  favoriteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    marginLeft: 6,
  },
  groupedCard: {
    marginVertical: 8,
    padding: 16,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  passwordFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  passwordPressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelCountdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconColumn: {
    width: 32,
    alignItems: 'flex-start',
  },
  fieldInfo: {
    flex: 1,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 8,
    marginLeft: 32,
  },
  totpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totpLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
  },
  totpDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
    paddingVertical: 8,
  },
  totpCodeText: {
    letterSpacing: 4,
    fontWeight: '700',
  },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  metaSection: {
    alignItems: 'center',
    marginVertical: 14,
  },
  bottomActions: {
    marginTop: 10,
  },
  editBtnWrap: {
    marginBottom: 10,
  },
  deleteBtnWrap: {},
});
