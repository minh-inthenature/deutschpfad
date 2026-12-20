import React, { createContext, useCallback, useContext, useLayoutEffect, useState } from 'react';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

export type ThemeMode = 'polished' | 'dark' | 'spiderverse' | 'warm-forest';

export const THEME_NAMES: Record<ThemeMode, string> = {
  polished: 'Polished',
  dark: 'Dark',
  spiderverse: 'Spider-Verse Dark',
  'warm-forest': 'Warm Forest',
};

export const NEXT_THEME: Record<ThemeMode, ThemeMode> = {
  polished: 'dark',
  dark: 'spiderverse',
  spiderverse: 'warm-forest',
  'warm-forest': 'polished',
};

const THEME_BAR_COLOR: Record<ThemeMode, string> = {
  polished: '#FAF8F5',
  dark: '#14171D',
  spiderverse: '#050505',
  'warm-forest': '#0F1412',
};

const THEME_STORAGE_KEY = 'deutschpfad_theme_mode';

export function getSavedThemeMode(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'dark' || raw === 'spiderverse' || raw === 'warm-forest' ? raw : 'polished';
  } catch {
    return 'polished';
  }
}

async function syncAndroidStatusBar(mode: ThemeMode): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const dark = mode !== 'polished';
  const android = Capacitor.getPlatform() === 'android';
  try {
    if (android) {
      await SystemBars.setStyle({
        bar: SystemBarType.StatusBar,
        style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
      });
    } else {
      await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light });
    }
  } catch {
    // The web theme remains usable without a system bar plugin.
  }
  if (android) {
    // Older Android releases use the native color. Edge-to-edge releases show the app's safe-area surface.
    await StatusBar.setBackgroundColor({ color: THEME_BAR_COLOR[mode] }).catch(() => {});
  }
}

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'polished',
  setTheme: () => {},
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => getSavedThemeMode());

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.removeProperty('--initial-theme-background');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_BAR_COLOR[theme]);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
    void syncAndroidStatusBar(theme);
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => NEXT_THEME[prev]);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
