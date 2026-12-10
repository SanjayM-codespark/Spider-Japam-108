/**
 * Reading a library entry in English, Tamil or Hindi.
 */
import type {LibraryContent} from './library';

/** The languages a reading can be shown in. */
export type ReadingLanguage = 'en' | 'ta' | 'hi';

/** Each language's own name, in the order the switcher shows them. */
export const READING_LANGUAGES: {code: ReadingLanguage; label: string}[] = [
  {code: 'en', label: 'English'},
  {code: 'ta', label: 'தமிழ்'},
  {code: 'hi', label: 'हिन्दी'},
];

export type Translation = {title?: string; content?: string; meaning?: string};

/** The languages this reading has text for, the main one included. */
export const readingLanguages = (content: LibraryContent): ReadingLanguage[] =>
  READING_LANGUAGES.map(({code}) => code).filter(
    code =>
      code === content.language ||
      !!content.translations?.[code]?.content?.trim(),
  );

/**
 * The reading in `language`. A title or meaning that was not given in that
 * language falls back to the main one; a language with no text at all falls
 * back entirely.
 */
export const inLanguage = (
  content: LibraryContent,
  language: ReadingLanguage | null,
): LibraryContent => {
  const other = language ? content.translations?.[language] : undefined;
  if (language === content.language || !other?.content?.trim()) {
    return content;
  }
  return {
    ...content,
    title: other.title?.trim() || content.title,
    content: other.content,
    meaning: other.meaning?.trim() || content.meaning,
  };
};
