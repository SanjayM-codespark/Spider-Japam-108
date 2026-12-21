import {TRANSLATIONS} from './translations';

export type AppLanguage = 'en' | 'ta' | 'hi' | 'ml' | 'te';

/** Each language under its own name, in the order the picker lists them. */
export const APP_LANGUAGES: {
  code: AppLanguage;
  label: string;
  english: string;
  /** A letter of the script, for the picker. */
  mark: string;
}[] = [
  {code: 'en', label: 'English', english: 'English', mark: 'A'},
  {code: 'ta', label: 'தமிழ்', english: 'Tamil', mark: 'அ'},
  {code: 'hi', label: 'हिन्दी', english: 'Hindi', mark: 'अ'},
  {code: 'ml', label: 'മലയാളം', english: 'Malayalam', mark: 'അ'},
  {code: 'te', label: 'తెలుగు', english: 'Telugu', mark: 'అ'},
];

const COLUMN = {ta: 0, hi: 1, ml: 2, te: 3} as const;

let current: AppLanguage = 'en';

export const currentLanguage = (): AppLanguage => current;

export const isAppLanguage = (value: unknown): value is AppLanguage =>
  APP_LANGUAGES.some(language => language.code === value);

/** Set by SettingsProvider; the navigator then redraws the app. */
export const setCurrentLanguage = (language: AppLanguage): void => {
  current = language;
};

/**
 * The text in the chosen language, or the English given when there is no
 * translation. {0}, {1} are replaced by `values`.
 */
export const t = (english: string, values: unknown[] = []): string =>
  tIn(current, english, values);

/** As `t`, in a language other than the app's. */
export const tIn = (
  language: AppLanguage,
  english: string,
  values: unknown[] = [],
): string => {
  const found =
    language === 'en' || !Object.prototype.hasOwnProperty.call(TRANSLATIONS, english)
      ? english
      : TRANSLATIONS[english][COLUMN[language]];
  return found.replace(/\{(\d+)\}/g, (_, index) => String(values[Number(index)]));
};
