import { useCallback, useSyncExternalStore } from 'react';
import type { EuropeMapTheme } from '@nas-planetek/components';
import { THEME_KEY } from './themeScript';

export type Theme = EuropeMapTheme;

const readTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

// Vir resnice je atribut data-theme na <html>, ki ga nastavi skripta zgoraj
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
};

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, (): Theme => 'light');

  const toggleTheme = useCallback(() => {
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Brez shranjevanja izbira velja samo do osvežitve strani
    }
  }, []);

  return { theme, toggleTheme };
}
