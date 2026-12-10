import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '../../stores/uiStore';
import { useTranslation } from '../i18n/useTranslation';

export function ThemeToggle() {
  const { theme, toggleTheme } = useUiStore();
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={t.theme.toggle}
      aria-label={t.theme.toggle}
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white cursor-pointer"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
