import en from '../locales/en.js';
import ar from '../locales/ar.js';

const dictionaries = { en, ar };

export const SUPPORTED_LANGS = ['en', 'ar'];

// "ar-EG,ar;q=0.9,en;q=0.8" -> "ar"
export function resolveLang(headerValue) {
  if (!headerValue) return 'en';
  const primary = headerValue.split(',')[0].trim().slice(0, 2).toLowerCase();
  return SUPPORTED_LANGS.includes(primary) ? primary : 'en';
}

// lookup(en, 'auth.invalidToken') -> 'Invalid token...'
function lookup(dict, key) {
  let value = dict;
  for (const part of key.split('.')) {
    value = value?.[part];
  }
  return typeof value === 'string' ? value : undefined;
}

// Translate a key (falls back to English, then to the key itself)
// t('ar', 'common.routeNotFound', { path: '/x' })
export function t(lang, key, params = {}) {
  const dict = dictionaries[lang] ?? dictionaries.en;
  const template = lookup(dict, key) ?? lookup(dictionaries.en, key) ?? key;

  return Object.entries(params).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
    template
  );
}
