import { Languages } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';

export function LanguageToggle() {
  const { language, toggleLanguage } = useTranslation();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
    >
      <Languages className="h-3.5 w-3.5 text-indigo-500" />
      <span>{language === 'en' ? 'العربية' : 'EN'}</span>
    </button>
  );
}
