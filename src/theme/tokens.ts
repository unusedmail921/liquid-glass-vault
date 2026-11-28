/**
 * iOS-style Glass UI (Liquid Glass / glassmorphism) Design System Tokens
 * Spacing on 8pt grid, 20px screen padding, 12-16px gaps
 * Large titles, soft wide shadows, hairline borders with specular reflection
 */

export interface ColorTokens {
  background: string;
  backgroundGradient: [string, string, string];
  blobColors: [string, string, string, string];
  
  // Glass Surfaces
  glassOverlay: string;
  glassBorder: string;
  glassBorderHighlight: string;
  glassTint: 'systemThinMaterial' | 'dark' | 'light';
  blurIntensity: number;
  
  // Solid fallback for "Reduce Transparency"
  solidSurface: string;
  solidBorder: string;

  // Typography & Content
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  
  // Accents & Semantics
  accent: string;
  accentMuted: string;
  accentGlass: string;
  destructive: string;
  destructiveGlass: string;
  success: string;
  successGlass: string;
  warning: string;
  warningGlass: string;

  // UI Elements
  separator: string;
  cardBackground: string;
  inputBackground: string;
  pillBackground: string;
  dragHandle: string;
}

export const darkColors: ColorTokens = {
  background: '#070913',
  backgroundGradient: ['#070913', '#0F1226', '#140D2B'],
  blobColors: ['#3A1C71', '#4A00E0', '#0072B5', '#2C3E50'],
  
  glassOverlay: 'rgba(255, 255, 255, 0.08)',
  glassBorder: 'rgba(255, 255, 255, 0.22)',
  glassBorderHighlight: 'rgba(255, 255, 255, 0.50)',
  glassTint: 'dark',
  blurIntensity: 60,

  solidSurface: 'rgba(22, 25, 43, 0.96)',
  solidBorder: 'rgba(255, 255, 255, 0.15)',

  textPrimary: 'rgba(255, 255, 255, 0.94)',
  textSecondary: 'rgba(255, 255, 255, 0.62)',
  textTertiary: 'rgba(255, 255, 255, 0.38)',
  textInverse: '#000000',

  accent: '#0A84FF',
  accentMuted: 'rgba(10, 132, 255, 0.20)',
  accentGlass: 'rgba(10, 132, 255, 0.35)',
  destructive: '#FF453A',
  destructiveGlass: 'rgba(255, 69, 58, 0.28)',
  success: '#30D158',
  successGlass: 'rgba(48, 209, 88, 0.25)',
  warning: '#FF9F0A',
  warningGlass: 'rgba(255, 159, 10, 0.25)',

  separator: 'rgba(255, 255, 255, 0.12)',
  cardBackground: 'rgba(255, 255, 255, 0.06)',
  inputBackground: 'rgba(255, 255, 255, 0.07)',
  pillBackground: 'rgba(255, 255, 255, 0.10)',
  dragHandle: 'rgba(255, 255, 255, 0.30)',
};

export const lightColors: ColorTokens = {
  background: '#F0F4FC',
  backgroundGradient: ['#EBF3FE', '#F6EFFC', '#FCEFF3'],
  blobColors: ['#C3DAFE', '#E9D8FD', '#FED7E2', '#BEE3F8'],

  glassOverlay: 'rgba(255, 255, 255, 0.52)',
  glassBorder: 'rgba(255, 255, 255, 0.45)',
  glassBorderHighlight: 'rgba(255, 255, 255, 0.85)',
  glassTint: 'light',
  blurIntensity: 50,

  solidSurface: 'rgba(255, 255, 255, 0.95)',
  solidBorder: 'rgba(0, 0, 0, 0.08)',

  textPrimary: 'rgba(15, 23, 42, 0.92)',
  textSecondary: 'rgba(30, 41, 59, 0.65)',
  textTertiary: 'rgba(71, 85, 105, 0.45)',
  textInverse: '#FFFFFF',

  accent: '#007AFF',
  accentMuted: 'rgba(0, 122, 255, 0.15)',
  accentGlass: 'rgba(0, 122, 255, 0.25)',
  destructive: '#FF3B30',
  destructiveGlass: 'rgba(255, 59, 48, 0.20)',
  success: '#34C759',
  successGlass: 'rgba(52, 199, 89, 0.20)',
  warning: '#FF9500',
  warningGlass: 'rgba(255, 149, 0, 0.20)',

  separator: 'rgba(0, 0, 0, 0.08)',
  cardBackground: 'rgba(255, 255, 255, 0.40)',
  inputBackground: 'rgba(255, 255, 255, 0.60)',
  pillBackground: 'rgba(255, 255, 255, 0.60)',
  dragHandle: 'rgba(0, 0, 0, 0.25)',
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  screenPadding: 20,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
  cardGap: 14,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 20,
  card: 24,
  sheet: 32,
  pill: 9999,
} as const;

export const typography = {
  largeTitle: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700' as const,
    letterSpacing: 0.37,
  },
  title1: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    letterSpacing: 0.36,
  },
  title2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600' as const,
    letterSpacing: 0.35,
  },
  title3: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600' as const,
    letterSpacing: 0.38,
  },
  headline: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.41,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400' as const,
    letterSpacing: -0.32,
  },
  callout: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400' as const,
    letterSpacing: -0.24,
  },
  subhead: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500' as const,
    letterSpacing: -0.15,
  },
  footnote: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
    letterSpacing: -0.08,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
    letterSpacing: 0,
  },
  code: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500' as const,
    fontFamily: 'Courier',
    letterSpacing: 1.5,
  },
} as const;

export const shadows = {
  soft: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
  subtle: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  accentGlow: {
    shadowColor: '#0A84FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
} as const;

export const springConfig = {
  damping: 15,
  stiffness: 150,
  mass: 1,
} as const;
