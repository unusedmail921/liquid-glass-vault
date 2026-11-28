import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { useColorScheme, AccessibilityInfo } from 'react-native';
import { darkColors, lightColors, ColorTokens, spacing, radii, typography, shadows, springConfig } from './tokens';
import { ThemeMode } from '../types';

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  colors: ColorTokens;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  shadows: typeof shadows;
  springConfig: typeof springConfig;
  setThemeMode: (mode: ThemeMode) => void;
  reduceTransparency: boolean;
  setReduceTransparency: (val: boolean) => void;
  reduceMotion: boolean;
  setReduceMotion: (val: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('dark');
  const [reduceTransparency, setReduceTransparency] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (enabled) setReduceMotion(true);
    });
    AccessibilityInfo.isReduceTransparencyEnabled?.().then(enabled => {
      if (enabled) setReduceTransparency(true);
    });
  }, []);

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const value = useMemo(() => ({
    mode,
    isDark,
    colors,
    spacing,
    radii,
    typography,
    shadows,
    springConfig,
    setThemeMode: setMode,
    reduceTransparency,
    setReduceTransparency,
    reduceMotion,
    setReduceMotion,
  }), [mode, isDark, colors, reduceTransparency, reduceMotion]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
