import type { UILanguage } from '../shared/types';
import { en, type TranslationKey } from './en';
import { ta } from './ta';
import { si } from './si';

export type { TranslationKey };

export const TRANSLATIONS: Record<UILanguage, Record<TranslationKey, string>> = {
  en,
  ta,
  si,
};

export const LANGUAGE_LABELS: Record<UILanguage, { native: string; english: string }> = {
  en: { native: 'English', english: 'English' },
  ta: { native: 'தமிழ்', english: 'Tamil' },
  si: { native: 'සිංහල', english: 'Sinhala' },
};

export function translate(lang: UILanguage, key: TranslationKey): string {
  return TRANSLATIONS[lang]?.[key] ?? en[key] ?? key;
}

export function getTranslationStats() {
  const enKeys = Object.keys(en);
  const taKeys = Object.keys(ta);
  const siKeys = Object.keys(si);
  return {
    enCount: enKeys.length,
    taCount: taKeys.length,
    siCount: siKeys.length,
    missingInTa: enKeys.filter((k) => !(k in ta) || !ta[k as TranslationKey]?.trim()),
    missingInSi: enKeys.filter((k) => !(k in si) || !si[k as TranslationKey]?.trim()),
  };
}
