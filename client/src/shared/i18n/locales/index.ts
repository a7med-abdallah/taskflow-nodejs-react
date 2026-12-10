import { en } from './en';
import { ar } from './ar';

export type Language = 'en' | 'ar';
export const locales = { en, ar } as const;
