import { useSyncExternalStore } from 'react';
import type { EuropeMapTheme } from '@nas-planetek/components';

export type Theme = EuropeMapTheme;

const query = () => window.matchMedia('(prefers-color-scheme: dark)');
const readTheme = (): Theme => (query().matches ? 'dark' : 'light');

const subscribe = (onChange: () => void) => {
  const media = query();
  const handleChange = () => {
    document.documentElement.dataset.theme = readTheme();
    onChange();
  };

  media.addEventListener('change', handleChange);
  return () => media.removeEventListener('change', handleChange);
};

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, (): Theme => 'light');
  return { theme };
}
