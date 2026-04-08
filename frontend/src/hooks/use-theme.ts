import { useEffect, useState } from 'react';
import { useThemeStore, type Theme } from '../stores/theme-store';

export function useTheme() {
  const { theme, setTheme, toggleTheme } = useThemeStore();
  const [effectiveTheme, setEffectiveTheme] = useState<'light' | 'dark'>(() => {
    if (theme !== 'system') return theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme !== 'system') {
      setEffectiveTheme(theme);
      return;
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setEffectiveTheme(e.matches ? 'dark' : 'light');
    };

    setEffectiveTheme(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  return { theme, effectiveTheme, setTheme, toggleTheme } as {
    theme: Theme;
    effectiveTheme: 'light' | 'dark';
    setTheme: (t: Theme) => void;
    toggleTheme: () => void;
  };
}
