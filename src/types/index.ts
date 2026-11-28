export type ThemeMode = 'system' | 'dark' | 'light';

export type EntryCategory = 'all' | 'logins' | 'cards' | 'notes' | 'passkeys';

export interface VaultEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  website?: string;
  category: 'logins' | 'cards' | 'notes' | 'passkeys';
  notes?: string;
  isFavorite: boolean;
  avatarColor: [string, string];
  iconName?: string;
  createdAt: string;
  updatedAt: string;
  totpSecret?: string;
  isCompromised?: boolean;
  isReused?: boolean;
}

export interface SecurityAuditResult {
  score: number;
  weakCount: number;
  reusedCount: number;
  oldPasswordCount: number;
  missing2faCount: number;
  totalEntries: number;
  issues: {
    entryId: string;
    type: 'weak' | 'reused' | 'old' | 'no-2fa';
    severity: 'high' | 'medium' | 'low';
    message: string;
  }[];
}

export interface ToastConfig {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'warning' | 'error';
  duration?: number;
}
