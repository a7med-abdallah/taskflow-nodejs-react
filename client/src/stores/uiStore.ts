import { create } from 'zustand';
import type { Language } from '../shared/i18n/locales';

export type Theme = 'light' | 'dark';

const LANG_KEY = 'taskflow_lang';
const THEME_KEY = 'taskflow_theme';

function getInitialLanguage(): Language {
  const saved = localStorage.getItem(LANG_KEY);
  return saved === 'ar' || saved === 'en' ? saved : 'en';
}

function getInitialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyLanguageToDom(lang: Language) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

function applyThemeToDom(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

// Apply saved preferences BEFORE React renders (avoids a flash of wrong theme/direction)
const initialLang = getInitialLanguage();
const initialTheme = getInitialTheme();
applyLanguageToDom(initialLang);
applyThemeToDom(initialTheme);

interface UiState {
  language: Language;
  theme: Theme;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

// Global because it's used by all pages AND outside React (http.ts sends Accept-Language)
export const useUiStore = create<UiState>((set, get) => ({
  language: initialLang,
  theme: initialTheme,
  setLanguage: (language) => {
    localStorage.setItem(LANG_KEY, language);
    applyLanguageToDom(language);
    set({ language });
  },
  toggleLanguage: () => {
    get().setLanguage(get().language === 'en' ? 'ar' : 'en');
  },
  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    applyThemeToDom(theme);
    set({ theme });
  },
  toggleTheme: () => {
    get().setTheme(get().theme === 'light' ? 'dark' : 'light');
  },
}));
