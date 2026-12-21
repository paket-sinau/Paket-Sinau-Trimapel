import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type AppThemeId = 'langit' | 'mint' | 'senja' | 'samudra' | 'berry' | 'kertas';

export interface AppThemeOption {
  id: AppThemeId;
  name: string;
  tagline: string;
  swatches: [string, string, string];
  gradientFrom: string;
  gradientTo: string;
}

export const APP_THEMES: AppThemeOption[] = [
  {
    id: 'langit',
    name: 'Langit Pastel',
    tagline: 'Biru langit & lavender segar',
    swatches: ['#0ea5e9', '#8b5cf6', '#f0f9ff'],
    gradientFrom: '#0ea5e9',
    gradientTo: '#8b5cf6',
  },
  {
    id: 'mint',
    name: 'Mint Segar',
    tagline: 'Hijau mint & teal sejuk',
    swatches: ['#10b981', '#0d9488', '#ecfdf5'],
    gradientFrom: '#10b981',
    gradientTo: '#0d9488',
  },
  {
    id: 'senja',
    name: 'Senja Hangat',
    tagline: 'Amber hangat & coral ceria',
    swatches: ['#f59e0b', '#f97316', '#fffbeb'],
    gradientFrom: '#f59e0b',
    gradientTo: '#ea580c',
  },
  {
    id: 'samudra',
    name: 'Samudra Fokus',
    tagline: 'Biru kobalt & sian tenang',
    swatches: ['#2563eb', '#0891b2', '#eff6ff'],
    gradientFrom: '#2563eb',
    gradientTo: '#0891b2',
  },
  {
    id: 'berry',
    name: 'Berry Ceria',
    tagline: 'Rose lembut & indigo manis',
    swatches: ['#ec4899', '#6366f1', '#fdf2f8'],
    gradientFrom: '#ec4899',
    gradientTo: '#6366f1',
  },
  {
    id: 'kertas',
    name: 'Kertas Fokus',
    tagline: 'Putih bersih & slate kontras',
    swatches: ['#334155', '#0284c7', '#f8fafc'],
    gradientFrom: '#1e293b',
    gradientTo: '#0369a1',
  },
];

const GLOBAL_THEME_STORAGE_KEY = 'siindo_theme';

function isValidThemeId(val: unknown): val is AppThemeId {
  return APP_THEMES.some((t) => t.id === val);
}

function readStoredTheme(userId?: string | null): AppThemeId {
  try {
    if (userId) {
      const userVal = window.localStorage.getItem(`${GLOBAL_THEME_STORAGE_KEY}:${userId}`);
      if (isValidThemeId(userVal)) return userVal;
    }
    const globalVal = window.localStorage.getItem(GLOBAL_THEME_STORAGE_KEY);
    if (isValidThemeId(globalVal)) return globalVal;
  } catch {
    // Ignore storage read errors in restricted environments
  }
  return 'langit';
}

interface ThemeContextValue {
  themeId: AppThemeId;
  theme: AppThemeOption;
  setThemeId: (next: AppThemeId) => void;
  themes: AppThemeOption[];
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  userId,
  children,
}: {
  userId?: string | null;
  children: React.ReactNode;
}) {
  const [themeId, setThemeIdState] = useState<AppThemeId>(() => readStoredTheme(userId));

  useEffect(() => {
    setThemeIdState(readStoredTheme(userId));
  }, [userId]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId);
    try {
      window.localStorage.setItem(GLOBAL_THEME_STORAGE_KEY, themeId);
      if (userId) {
        window.localStorage.setItem(`${GLOBAL_THEME_STORAGE_KEY}:${userId}`, themeId);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [themeId, userId]);

  const setThemeId = useCallback((next: AppThemeId) => {
    setThemeIdState(next);
  }, []);

  const theme = useMemo(
    () => APP_THEMES.find((t) => t.id === themeId) ?? APP_THEMES[0],
    [themeId]
  );

  const value = useMemo(
    () => ({
      themeId,
      theme,
      setThemeId,
      themes: APP_THEMES,
    }),
    [themeId, theme, setThemeId]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      themeId: 'langit',
      theme: APP_THEMES[0],
      setThemeId: () => undefined,
      themes: APP_THEMES,
    };
  }
  return ctx;
}
