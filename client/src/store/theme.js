// Light / dark theme, remembered per device and applied to <html>.
import { useSyncExternalStore } from 'react';

const KEY = 'tb-theme';
let theme = localStorage.getItem(KEY) || 'dark';
const listeners = new Set();

function apply() {
  document.documentElement.className = theme;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#0A0A0C' : '#F2F2F4');
}
apply();

export function setTheme(next) {
  if (next !== 'dark' && next !== 'light') return;
  theme = next;
  localStorage.setItem(KEY, theme);
  apply();
  listeners.forEach((l) => l());
}
export const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useTheme = () => useSyncExternalStore(subscribe, () => theme);
