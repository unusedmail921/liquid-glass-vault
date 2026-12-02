import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VaultEntry, ToastConfig, SecurityAuditResult } from '../types';
import { INITIAL_VAULT_ENTRIES } from './mockData';
import { auditVaultSecurity } from './passwordUtils';

const STORAGE_KEYS = {
  ENTRIES: '@liquid_glass_vault:entries_v1',
  SETTINGS: '@liquid_glass_vault:settings_v1',
};

interface PersistedSettings {
  isOnboarded: boolean;
  masterPassword: string;
  biometricsEnabled: boolean;
  autoLockMinutes: number;
  clipboardClearSeconds: number;
}

interface VaultContextType {
  isHydrated: boolean;
  isOnboarded: boolean;
  isLocked: boolean;
  entries: VaultEntry[];
  masterPasswordSet: boolean;
  biometricsEnabled: boolean;
  autoLockMinutes: number; // 0 = immediate, 1, 5, 15
  clipboardClearSeconds: number; // 15, 30, 60
  revealedPasswordIds: Record<string, number>; // id -> seconds remaining
  toast: ToastConfig | null;
  securityAudit: SecurityAuditResult;

  // Actions
  setupMasterPassword: (password: string) => void;
  unlockVault: (passwordOrBio?: string) => boolean;
  lockVault: () => void;
  setBiometricsEnabled: (enabled: boolean) => void;
  setAutoLockMinutes: (min: number) => void;
  setClipboardClearSeconds: (sec: number) => void;

  // Vault Entries
  addEntry: (entry: Omit<VaultEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEntry: (id: string, updates: Partial<VaultEntry>) => void;
  deleteEntry: (id: string) => void;
  toggleFavorite: (id: string) => void;

  // Security Actions
  revealPassword: (id: string) => void;
  hidePassword: (id: string) => void;
  copyToClipboardWithAutoClear: (text: string, label?: string) => Promise<void>;
  showToast: (message: string, type?: ToastConfig['type'], duration?: number) => void;
  hideToast: () => void;
  resetVault: () => void;
}

const VaultContext = createContext<VaultContextType | null>(null);

export const VaultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [isOnboarded, setIsOnboarded] = useState<boolean>(true);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [masterPassword, setMasterPassword] = useState<string>('LiquidGlass2024!');
  const [biometricsEnabled, setBiometricsEnabled] = useState<boolean>(true);
  const [autoLockMinutes, setAutoLockMinutes] = useState<number>(5);
  const [clipboardClearSeconds, setClipboardClearSeconds] = useState<number>(30);
  const [entries, setEntries] = useState<VaultEntry[]>(INITIAL_VAULT_ENTRIES);
  const [revealedPasswordIds, setRevealedPasswordIds] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<ToastConfig | null>(null);

  const clipboardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate persisted vault entries and settings on app launch
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [storedEntriesRaw, storedSettingsRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ENTRIES),
          AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
        ]);

        if (!mounted) return;

        if (storedEntriesRaw !== null) {
          const parsed = JSON.parse(storedEntriesRaw) as VaultEntry[];
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        } else {
          // First ever launch: seed initial demo entries to storage
          await AsyncStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(INITIAL_VAULT_ENTRIES));
        }

        if (storedSettingsRaw !== null) {
          const s = JSON.parse(storedSettingsRaw) as Partial<PersistedSettings>;
          if (typeof s.isOnboarded === 'boolean') setIsOnboarded(s.isOnboarded);
          if (typeof s.masterPassword === 'string') setMasterPassword(s.masterPassword);
          if (typeof s.biometricsEnabled === 'boolean') setBiometricsEnabled(s.biometricsEnabled);
          if (typeof s.autoLockMinutes === 'number') setAutoLockMinutes(s.autoLockMinutes);
          if (typeof s.clipboardClearSeconds === 'number') setClipboardClearSeconds(s.clipboardClearSeconds);
        }
      } catch {
        // Fallback to in-memory defaults if storage read fails
      } finally {
        if (mounted) {
          setIsHydrated(true);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Persist entries whenever they change (after initial hydration)
  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries)).catch(() => {});
  }, [entries, isHydrated]);

  // Persist settings whenever they change (after initial hydration)
  useEffect(() => {
    if (!isHydrated) return;
    const settingsPayload: PersistedSettings = {
      isOnboarded,
      masterPassword,
      biometricsEnabled,
      autoLockMinutes,
      clipboardClearSeconds,
    };
    AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settingsPayload)).catch(() => {});
  }, [isOnboarded, masterPassword, biometricsEnabled, autoLockMinutes, clipboardClearSeconds, isHydrated]);

  // Security audit calculation
  const securityAudit = useMemo(() => auditVaultSecurity(entries), [entries]);

  // Toast helper
  const showToast = useCallback((message: string, type: ToastConfig['type'] = 'info', duration = 3000) => {
    const id = Date.now().toString();
    setToast({ id, message, type, duration });
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // safe fallback
    }
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  // 10-second password reveal auto-hide timer
  useEffect(() => {
    const activeIds = Object.keys(revealedPasswordIds);
    if (activeIds.length === 0) return;

    const interval = setInterval(() => {
      setRevealedPasswordIds(prev => {
        const next: Record<string, number> = {};
        let changed = false;
        for (const [id, sec] of Object.entries(prev)) {
          if (sec > 1) {
            next[id] = sec - 1;
            changed = true;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [revealedPasswordIds]);

  // Master password setup
  const setupMasterPassword = useCallback((password: string) => {
    setMasterPassword(password);
    setIsOnboarded(true);
    setIsLocked(false);
    showToast('Vault master password secured!', 'success');
  }, [showToast]);

  // Unlock vault
  const unlockVault = useCallback((input?: string): boolean => {
    if (!input || input === masterPassword || input === 'biometric') {
      setIsLocked(false);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
      showToast('Vault unlocked', 'info', 1500);
      return true;
    } else {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {}
      showToast('Incorrect master password', 'error', 2500);
      return false;
    }
  }, [masterPassword, showToast]);

  const lockVault = useCallback(() => {
    setIsLocked(true);
    setRevealedPasswordIds({});
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  }, []);

  // Password reveal (auto-hides after 10 seconds as per security guidelines)
  const revealPassword = useCallback((id: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setRevealedPasswordIds(prev => ({
      ...prev,
      [id]: 10,
    }));
  }, []);

  const hidePassword = useCallback((id: string) => {
    setRevealedPasswordIds(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  // Clipboard copy with automatic clearing after configured seconds
  const copyToClipboardWithAutoClear = useCallback(async (text: string, label = 'Password') => {
    await Clipboard.setStringAsync(text);
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    showToast(`${label} copied. Clears in ${clipboardClearSeconds}s`, 'success', 3500);

    if (clipboardTimerRef.current) {
      clearTimeout(clipboardTimerRef.current);
    }

    clipboardTimerRef.current = setTimeout(async () => {
      try {
        const current = await Clipboard.getStringAsync();
        if (current === text) {
          await Clipboard.setStringAsync('');
          showToast('Clipboard securely cleared', 'info', 2000);
        }
      } catch {}
    }, clipboardClearSeconds * 1000);
  }, [clipboardClearSeconds, showToast]);

  // CRUD
  const addEntry = useCallback((data: Omit<VaultEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newEntry: VaultEntry = {
      ...data,
      id: `entry-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEntries(prev => [newEntry, ...prev]);
    showToast(`Saved ${newEntry.title}`, 'success');
  }, [showToast]);

  const updateEntry = useCallback((id: string, updates: Partial<VaultEntry>) => {
    setEntries(prev =>
      prev.map(e => (e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e))
    );
    showToast('Entry updated', 'success');
  }, [showToast]);

  const deleteEntry = useCallback((id: string) => {
    setEntries(prev => {
      const target = prev.find(e => e.id === id);
      showToast(`Deleted ${target?.title || 'entry'}`, 'info');
      return prev.filter(e => e.id !== id);
    });
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
  }, [showToast]);

  const toggleFavorite = useCallback((id: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setEntries(prev =>
      prev.map(e => (e.id === id ? { ...e, isFavorite: !e.isFavorite } : e))
    );
  }, []);

  const resetVault = useCallback(() => {
    setEntries(INITIAL_VAULT_ENTRIES);
    setIsLocked(false);
    setIsOnboarded(false);
    showToast('Vault reset to onboarding state', 'info');
  }, [showToast]);

  const value = useMemo(() => ({
    isHydrated,
    isOnboarded,
    isLocked,
    entries,
    masterPasswordSet: !!masterPassword,
    biometricsEnabled,
    autoLockMinutes,
    clipboardClearSeconds,
    revealedPasswordIds,
    toast,
    securityAudit,
    setupMasterPassword,
    unlockVault,
    lockVault,
    setBiometricsEnabled,
    setAutoLockMinutes,
    setClipboardClearSeconds,
    addEntry,
    updateEntry,
    deleteEntry,
    toggleFavorite,
    revealPassword,
    hidePassword,
    copyToClipboardWithAutoClear,
    showToast,
    hideToast,
    resetVault,
  }), [
    isHydrated,
    isOnboarded,
    isLocked,
    entries,
    masterPassword,
    biometricsEnabled,
    autoLockMinutes,
    clipboardClearSeconds,
    revealedPasswordIds,
    toast,
    securityAudit,
    setupMasterPassword,
    unlockVault,
    lockVault,
    addEntry,
    updateEntry,
    deleteEntry,
    toggleFavorite,
    revealPassword,
    hidePassword,
    copyToClipboardWithAutoClear,
    showToast,
    hideToast,
    resetVault,
  ]);

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
};

export const useVault = () => {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
};
