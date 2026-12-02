import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { useColorScheme, AccessibilityInfo } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors, ColorTokens, spacing, radii, typography, shadows, springConfig } from './tokens';
import { ThemeMode } from '../types';

const THEME_STORAGE_KEY = '@liquid_glass_vault:theme_v1';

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
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (mounted && raw) {
          const parsed = JSON.parse(raw);
          if (parsed.mode) setMode(parsed.mode);
          if (typeof parsed.reduceTransparency === 'boolean') setReduceTransparency(parsed.reduceTransparency);
          if (typeof parsed.reduceMotion === 'boolean') setReduceMotion(parsed.reduceMotion);
        }
      } catch {}

      try {
        const motionEnabled = await AccessibilityInfo.isReduceMotionEnabled();
        if (mounted && motionEnabled) setReduceMotion(true);
        const transparencyEnabled = await AccessibilityInfo.isReduceTransparencyEnabled?.();
        if (mounted && transparencyEnabled) setReduceTransparency(true);
      } catch {}

      if (mounted) setIsHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ mode, reduceTransparency, reduceMotion })
    ).catch(() => {});
  }, [mode, reduceTransparency, reduceMotion, isHydrated]);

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
