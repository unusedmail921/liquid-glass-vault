import { VaultEntry, SecurityAuditResult } from '../types';

export interface PasswordGeneratorOptions {
  length: number;
  useUppercase: boolean;
  useLowercase: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
  avoidAmbiguous: boolean;
}

export const DEFAULT_GENERATOR_OPTIONS: PasswordGeneratorOptions = {
  length: 16,
  useUppercase: true,
  useLowercase: true,
  useNumbers: true,
  useSymbols: true,
  avoidAmbiguous: false,
};

const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const AMBIGUOUS_CHARS = /[il1Lo0O]/g;

export const generatePassword = (options: PasswordGeneratorOptions = DEFAULT_GENERATOR_OPTIONS): string => {
  let charPool = '';
  if (options.useUppercase) charPool += UPPERCASE_CHARS;
  if (options.useLowercase) charPool += LOWERCASE_CHARS;
  if (options.useNumbers) charPool += NUMBER_CHARS;
  if (options.useSymbols) charPool += SYMBOL_CHARS;

  if (options.avoidAmbiguous) {
    charPool = charPool.replace(AMBIGUOUS_CHARS, '');
  }

  if (charPool.length === 0) {
    charPool = LOWERCASE_CHARS + NUMBER_CHARS;
  }

  let password = '';
  // Ensure at least one of each selected set
  const guaranteed: string[] = [];
  if (options.useUppercase) guaranteed.push(UPPERCASE_CHARS[Math.floor(Math.random() * UPPERCASE_CHARS.length)]);
  if (options.useLowercase) guaranteed.push(LOWERCASE_CHARS[Math.floor(Math.random() * LOWERCASE_CHARS.length)]);
  if (options.useNumbers) guaranteed.push(NUMBER_CHARS[Math.floor(Math.random() * NUMBER_CHARS.length)]);
  if (options.useSymbols) guaranteed.push(SYMBOL_CHARS[Math.floor(Math.random() * SYMBOL_CHARS.length)]);

  for (let i = guaranteed.length; i < options.length; i++) {
    const randomIndex = Math.floor(Math.random() * charPool.length);
    password += charPool[randomIndex];
  }

  // Shuffle together
  const allChars = [...guaranteed, ...password.split('')];
  for (let i = allChars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allChars[i], allChars[j]] = [allChars[j], allChars[i]];
  }

  return allChars.slice(0, options.length).join('');
};

export const generatePassphrase = (wordCount = 4, separator = '-'): string => {
  const wordList = [
    'amber', 'breeze', 'cedar', 'drift', 'echo', 'frost', 'glow', 'haven',
    'iris', 'jade', 'kite', 'lunar', 'mesa', 'nova', 'ocean', 'pulse',
    'quartz', 'river', 'solar', 'tide', 'umbra', 'vivid', 'wave', 'zenith',
    'beacon', 'canyon', 'dusk', 'ember', 'glacier', 'meadow', 'orbit', 'summit'
  ];
  const selected: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    const word = wordList[Math.floor(Math.random() * wordList.length)];
    selected.push(word);
  }
  return selected.join(separator);
};

export interface PasswordStrength {
  score: number; // 0 to 4
  entropy: number;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Bulletproof';
  color: string;
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
}

export const evaluatePasswordStrength = (password: string): PasswordStrength => {
  if (!password) {
    return {
      score: 0,
      entropy: 0,
      label: 'Very Weak',
      color: '#FF453A',
      hasMinLength: false,
      hasUppercase: false,
      hasLowercase: false,
      hasNumbers: false,
      hasSymbols: false,
    };
  }

  const length = password.length;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[^A-Za-z0-9]/.test(password);
  const hasMinLength = length >= 12;

  let poolSize = 0;
  if (hasLowercase) poolSize += 26;
  if (hasUppercase) poolSize += 26;
  if (hasNumbers) poolSize += 10;
  if (hasSymbols) poolSize += 33;
  if (poolSize === 0) poolSize = 10;

  const entropy = Math.round(length * Math.log2(poolSize));

  let score = 0;
  if (entropy < 36 || length < 8) {
    score = 0;
  } else if (entropy < 56 || length < 10) {
    score = 1;
  } else if (entropy < 70 || length < 12) {
    score = 2;
  } else if (entropy < 90 || length < 16) {
    score = 3;
  } else {
    score = 4;
  }

  const labels: PasswordStrength['label'][] = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Bulletproof'];
  const colors = ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#0A84FF'];

  return {
    score,
    entropy,
    label: labels[score],
    color: colors[score],
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumbers,
    hasSymbols,
  };
};

export const auditVaultSecurity = (entries: VaultEntry[]): SecurityAuditResult => {
  let weakCount = 0;
  let oldPasswordCount = 0;
  let missing2faCount = 0;

  const passwordCounts: Record<string, number> = {};
  entries.forEach(entry => {
    if (entry.password) {
      passwordCounts[entry.password] = (passwordCounts[entry.password] || 0) + 1;
    }
  });

  const reusedPasswords = new Set(
    Object.keys(passwordCounts).filter(p => passwordCounts[p] > 1)
  );

  const issues: SecurityAuditResult['issues'] = [];
  const now = Date.now();
  const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;

  entries.forEach(entry => {
    const strength = evaluatePasswordStrength(entry.password);
    if (strength.score <= 1) {
      weakCount++;
      issues.push({
        entryId: entry.id,
        type: 'weak',
        severity: 'high',
        message: `${entry.title} has a weak password (${strength.label}).`,
      });
    }

    if (entry.password && reusedPasswords.has(entry.password)) {
      issues.push({
        entryId: entry.id,
        type: 'reused',
        severity: 'high',
        message: `${entry.title} reuses a password across ${passwordCounts[entry.password]} services.`,
      });
    }

    const updatedDate = new Date(entry.updatedAt).getTime();
    if (now - updatedDate > ninetyDaysMs) {
      oldPasswordCount++;
      issues.push({
        entryId: entry.id,
        type: 'old',
        severity: 'medium',
        message: `${entry.title} password hasn't been changed in over 90 days.`,
      });
    }

    if (!entry.totpSecret && entry.category === 'logins') {
      missing2faCount++;
      issues.push({
        entryId: entry.id,
        type: 'no-2fa',
        severity: 'low',
        message: `${entry.title} does not have two-factor authentication (2FA) configured.`,
      });
    }
  });

  const reusedCount = reusedPasswords.size;
  const totalEntries = entries.length;

  // Compute a 0-100 overall score
  let score = 100;
  if (totalEntries > 0) {
    score -= (weakCount / totalEntries) * 40;
    score -= (reusedCount / totalEntries) * 35;
    score -= (oldPasswordCount / totalEntries) * 15;
    score -= (missing2faCount / totalEntries) * 10;
  }
  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score,
    weakCount,
    reusedCount,
    oldPasswordCount,
    missing2faCount,
    totalEntries,
    issues,
  };
};
