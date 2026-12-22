/**
 * A naam made from a library reading carries the reading's name and script in
 * every language it has, so the counter and the mantra list follow the app's
 * language instead of the language the reading was opened in.
 */
import {
  getNaamsNeedingTranslations,
  setNaamTranslations,
} from '../database/database';
import {fetchLibraryContent, type LibraryContent} from './library';
import {inLanguage, READING_LANGUAGES} from './readingLanguage';

const clean = (value: string | null | undefined): string => (value ?? '').trim();

/** The name and script of a reading in each language, as the JSON a naam stores. */
export const buildNaamTranslations = (content: LibraryContent): string => {
  const result: Record<string, {name: string; mantra: string}> = {};
  for (const {code} of READING_LANGUAGES) {
    const reading = inLanguage(content, code);
    result[code] = {
      name: clean(reading.title) || clean(reading.deity),
      mantra: clean(reading.content),
    };
  }
  return JSON.stringify(result);
};

/**
 * Fills in the naams that were made before translations were kept. Needs the
 * server, so a failure is left for the next time. Returns true when a naam
 * changed, so the caller can read the list again.
 */
export const fillNaamTranslations = async (): Promise<boolean> => {
  const pending = await getNaamsNeedingTranslations();
  let changed = false;
  let next = 0;

  // A few at a time: the admin panel's mantras are dozens of readings.
  const worker = async () => {
    while (next < pending.length) {
      const {id, contentId} = pending[next++];
      try {
        const content = await fetchLibraryContent(contentId);
        await setNaamTranslations(id, buildNaamTranslations(content));
        changed = true;
      } catch {
        // Offline or the reading was removed: the naam keeps the text it has.
      }
    }
  };
  await Promise.all(Array.from({length: Math.min(6, pending.length)}, worker));
  return changed;
};
