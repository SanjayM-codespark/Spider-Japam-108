/**
 * The server's own text (names, titles, help pages) in the app's language.
 *
 * The server sends the English together with the translations it has, and the
 * app picks when it draws. The English stays the value the code works with:
 * route parameters and comparisons never see a translated name.
 */
import {currentLanguage} from '../i18n';

export type Translations = Partial<
  Record<
    string,
    {
      name?: string;
      title?: string;
      content?: string;
      deity?: string;
      short_description?: string;
    }
  >
>;

// Screens are opened with a category's English name alone, so the translations
// seen in any response are kept here under that name.
const names: Record<string, Translations> = {};

export const rememberName = (
  name: string | null | undefined,
  translations: Translations | null | undefined,
): void => {
  if (name && translations) {
    names[name] = translations;
  }
};

/** A category or subcategory name as it should be shown. */
export const displayName = (name: string): string =>
  names[name]?.[currentLanguage()]?.name || name;

/** A reading's title, from a list entry or from the full reading. */
export const titleOf = (content: {
  title: string;
  translations?: Translations;
}): string => content.translations?.[currentLanguage()]?.title || content.title;

/** A reading's deity or short description. */
export const noteOf = (
  content: {
    deity?: string | null;
    short_description?: string | null;
    translations?: Translations;
  },
  field: 'deity' | 'short_description',
): string =>
  content.translations?.[currentLanguage()]?.[field] || content[field] || '';

/** A help page's title or body. */
export const helpText = (
  help: {title: string; content?: string | null; translations?: Translations},
  field: 'title' | 'content',
): string => help.translations?.[currentLanguage()]?.[field] || help[field] || '';

type NaamLike = {name: string; mantra: string; translations?: string | null};

const naamIn = (naam: NaamLike): {name?: string; mantra?: string} | undefined => {
  if (!naam.translations) {
    return undefined;
  }
  try {
    return JSON.parse(naam.translations)?.[currentLanguage()];
  } catch {
    return undefined;
  }
};

/** A naam's name in the app's language; one typed by hand is shown as it is. */
export const naamName = (naam: NaamLike): string =>
  naamIn(naam)?.name?.trim() || naam.name;

/** A naam's script in the app's language. */
export const naamMantra = (naam: NaamLike): string =>
  naamIn(naam)?.mantra?.trim() || naam.mantra;
