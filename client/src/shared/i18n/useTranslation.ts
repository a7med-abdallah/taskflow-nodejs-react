import { locales } from './locales';
import { useUiStore } from '../../stores/uiStore';

const INTL_LOCALES = { en: 'en-US', ar: 'ar-EG' } as const;

// format('Welcome, {name}', { name: 'Ali' }) -> 'Welcome, Ali'
export function format(template: string, params: Record<string, string | number>) {
  return Object.entries(params).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template
  );
}

export function useTranslation() {
  const { language, setLanguage, toggleLanguage } = useUiStore();
  const intlLocale = INTL_LOCALES[language];

  return {
    t: locales[language],
    format,
    language,
    isRtl: language === 'ar',
    setLanguage,
    toggleLanguage,
    formatDate: (date: string | Date) =>
      new Intl.DateTimeFormat(intlLocale, { dateStyle: 'medium' }).format(new Date(date)),
    formatNumber: (value: number) => new Intl.NumberFormat(intlLocale).format(value),
  };
}
