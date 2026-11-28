'use client';

import { useEffect } from 'react';
import { MonitorIcon, MoonIcon, SunIcon } from '@/components/ui/icons';
import { strings } from '@/lib/strings';
import { isTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme-script';

const NEXT_THEME: Record<Theme, Theme> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
};

function applyTheme(theme: Theme): void {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  const root = document.documentElement;
  root.dataset['theme'] = theme;
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';
}

function currentTheme(): Theme {
  const value = document.documentElement.dataset['theme'];
  return isTheme(value) ? value : 'system';
}

/**
 * Cycles light → dark → system. The DOM is the source of truth (set by the
 * pre-paint bootstrap), so this control has no state and cannot cause a
 * hydration mismatch. Icons switch in CSS from `html[data-theme]`.
 */
export function ThemeToggle() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      if (document.documentElement.dataset['theme'] === 'system') {
        applyTheme('system');
      }
    };

    media.addEventListener('change', onSystemChange);
    return () => media.removeEventListener('change', onSystemChange);
  }, []);

  function cycleTheme() {
    const next = NEXT_THEME[currentTheme()];
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
  }

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="icon-button theme-toggle"
      aria-label={strings.theme.toggle}
      title={strings.theme.toggle}
    >
      <SunIcon className="theme-icon theme-icon-light" />
      <MoonIcon className="theme-icon theme-icon-dark" />
      <MonitorIcon className="theme-icon theme-icon-system" />
    </button>
  );
}
