import { createContext } from 'react';

export type AppTheme = 'light' | 'dark' | 'vibrant';

export interface ThemeContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
