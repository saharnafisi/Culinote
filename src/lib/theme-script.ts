/**
 * Pre-paint theme bootstrap.
 *
 * Runs synchronously in `<head>` before first paint so the `.dark` class,
 * `data-theme` attribute, and `color-scheme` are set from the persisted choice
 * or the system preference. This is the only inline script in the app; see
 * `docs/09-engineering-standards.md` §15.
 */
export const themeInitScript = `(function(){try{var r=document.documentElement;var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'&&t!=='system'){t='system';}r.dataset.theme=t;var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export const THEME_STORAGE_KEY = 'theme';

export type Theme = 'light' | 'dark' | 'system';

export function isTheme(value: string | null | undefined): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system';
}
