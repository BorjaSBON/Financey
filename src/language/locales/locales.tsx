import { LanguageES } from './es/translation';
import { LanguageEN } from './en/translation';
import { LanguagePT } from './pt/translation';
import { LanguageIT } from './it/translation';
import { LanguageFR } from './fr/translation';

export const Languages = {
    es: LanguageES,
    en: LanguageEN,
    pt: LanguagePT,
    it: LanguageIT,
    fr: LanguageFR,
} as const;

export type LanguageName = keyof typeof Languages;
export type LanguagePreference = LanguageName;