import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
} from 'react-native';
import { Sparkles, Star } from 'lucide-react-native';
import { GlassBottomSheet } from '../components/glass/GlassBottomSheet';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassSwitch } from '../components/glass/GlassSwitch';
import { PasswordStrengthMeter } from '../components/glass/PasswordStrengthMeter';
import { useTheme } from '../theme/ThemeContext';
import { useVault } from '../security/VaultContext';
import { VaultEntry } from '../types';
import { generatePassword } from '../security/passwordUtils';

interface AddEditEntryModalProps {
  visible: boolean;
  onClose: () => void;
  entryToEdit?: VaultEntry | null;
}

const CATEGORIES: { key: VaultEntry['category']; label: string }[] = [
  { key: 'logins', label: 'Login' },
  { key: 'cards', label: 'Card' },
  { key: 'notes', label: 'Note' },
  { key: 'passkeys', label: 'Passkey' },
];

const PRESET_GRADIENTS: [string, string][] = [
  ['#4285F4', '#34A853'],
  ['#635BFF', '#0A2540'],
  ['#FF9900', '#232F3E'],
  ['#E50914', '#221F1F'],
  ['#1DB954', '#191414'],
  ['#8338EC', '#3A0CA3'],
];

export const AddEditEntryModal: React.FC<AddEditEntryModalProps> = ({
  visible,
  onClose,
  entryToEdit,
}) => {
  const { colors, typography } = useTheme();
  const { addEntry, updateEntry } = useVault();

  const [title, setTitle] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [website, setWebsite] = useState<string>('');
  const [category, setCategory] = useState<VaultEntry['category']>('logins');
  const [notes, setNotes] = useState<string>('');
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [titleError, setTitleError] = useState<string>('');

  useEffect(() => {
    if (entryToEdit) {
      setTitle(entryToEdit.title);
      setUsername(entryToEdit.username);
      setPassword(entryToEdit.password);
      setWebsite(entryToEdit.website || '');
      setCategory(entryToEdit.category);
      setNotes(entryToEdit.notes || '');
      setIsFavorite(entryToEdit.isFavorite);
    } else {
      setTitle('');
      setUsername('');
      setPassword('');
      setWebsite('');
      setCategory('logins');
      setNotes('');
      setIsFavorite(false);
    }
    setTitleError('');
  }, [entryToEdit, visible]);

  const handleQuickGenerate = () => {
    const newPwd = generatePassword({
      length: 18,
      useUppercase: true,
      useLowercase: true,
      useNumbers: true,
      useSymbols: true,
      avoidAmbiguous: false,
    });
    setPassword(newPwd);
  };

  const handleSave = () => {
    if (!title.trim()) {
      setTitleError('Title is required');
      return;
    }

    const randomGradient = PRESET_GRADIENTS[Math.floor(Math.random() * PRESET_GRADIENTS.length)];

    if (entryToEdit) {
      updateEntry(entryToEdit.id, {
        title: title.trim(),
        username: username.trim(),
        password,
        website: website.trim(),
        category,
        notes: notes.trim(),
        isFavorite,
      });
    } else {
      addEntry({
        title: title.trim(),
        username: username.trim(),
        password,
        website: website.trim(),
        category,
        notes: notes.trim(),
        isFavorite,
        avatarColor: randomGradient,
        totpSecret: category === 'logins' ? 'JBSWY3DPEHPK3PXP' : undefined,
      });
    }

    onClose();
  };

  return (
    <GlassBottomSheet
      visible={visible}
      onClose={onClose}
      title={entryToEdit ? 'Edit Credentials' : 'New Vault Entry'}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Category Selector Pills */}
        <View style={styles.categoryRow}>
          {CATEGORIES.map(c => {
            const isSelected = category === c.key;
            return (
              <Pressable
                key={c.key}
                onPress={() => setCategory(c.key)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: isSelected ? colors.accentGlass : colors.pillBackground,
                    borderColor: isSelected ? colors.accent : colors.glassBorder,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${c.label} category`}
              >
                <Text
                  style={[
                    typography.caption,
                    {
                      color: isSelected ? '#FFFFFF' : colors.textPrimary,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <GlassInput
          label="Service / Title (e.g. GitHub)"
          value={title}
          onChangeText={t => {
            setTitle(t);
            if (titleError) setTitleError('');
          }}
          error={titleError}
          autoFocus={!entryToEdit}
        />

        <GlassInput
          label="Username or Email"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        {/* Password input with inline generator sparkle button */}
        <View style={styles.passwordInputWrap}>
          <GlassInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            isPassword
          />

          <Pressable
            onPress={handleQuickGenerate}
            style={[styles.sparkleBtn, { backgroundColor: colors.accentGlass, borderColor: colors.accent }]}
            accessibilityRole="button"
            accessibilityLabel="Generate strong password"
          >
            <Sparkles size={16} color="#FFFFFF" />
            <Text style={[typography.caption, { color: '#FFFFFF', marginLeft: 4, fontWeight: '600' }]}>
              Generate
            </Text>
          </Pressable>
        </View>

        {password.length > 0 && <PasswordStrengthMeter password={password} />}

        <GlassInput
          label="Website URL"
          value={website}
          onChangeText={setWebsite}
          autoCapitalize="none"
          keyboardType="url"
        />

        <GlassInput
          label="Secure Notes / Recovery Codes"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />

        {/* Favorite Switch */}
        <View style={styles.favoriteRow}>
          <View style={styles.favLabelGroup}>
            <Star size={18} color={colors.warning} />
            <Text style={[typography.body, { color: colors.textPrimary, marginLeft: 8 }]}>
              Mark as Favorite
            </Text>
          </View>
          <GlassSwitch
            value={isFavorite}
            onValueChange={setIsFavorite}
            accessibilityLabel="Mark as favorite"
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <GlassButton
            variant="primary"
            label={entryToEdit ? 'Save Changes' : 'Create Entry'}
            onPress={handleSave}
            fullWidth
          />
        </View>
      </ScrollView>
    </GlassBottomSheet>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 20,
  },
  categoryRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  catPill: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 9999,
    borderWidth: 1,
    marginRight: 8,
  },
  passwordInputWrap: {
    position: 'relative',
  },
  sparkleBtn: {
    position: 'absolute',
    right: 52,
    top: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    zIndex: 10,
  },
  favoriteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  favLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtons: {
    marginTop: 18,
  },
});
