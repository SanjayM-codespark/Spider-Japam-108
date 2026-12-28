/**
 * The mobile app's view of the Sacred Library, read from the copy on the phone
 * (services/offline) so it works with no internet. That copy holds only what an
 * admin has published inside an active category.
 */
import {ApiError} from './api';
import {getContent} from './offline/store';
import {seasonRank, currentSeasons, sortBySeason} from './offline/seasons';
import type {ReadingLanguage, Translation} from './readingLanguage';
import {t} from '../i18n';
import {rememberName, Translations} from './localized';

/** One subcategory in a category. */
export interface LibrarySubcategory {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  translations?: Translations;
  /** The category it sits in. Older servers do not send these two. */
  category_name?: string;
  category_translations?: Translations;
}

/** One category tile, as shown in the grid on the library screen. */
export interface LibraryCategory {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  translations?: Translations;
  /** Published entries in the category. Older servers do not send it. */
  content_count?: number;
}

/**
 * One content entry.
 *
 * `content` holds the main text and is expected to be the script the admin
 * typed, for example the Devanagari line. `title` is the transliterated name.
 */
export interface LibraryContent {
  id: number;
  title: string;
  /**
   * The language of title, content and meaning, and the same reading in the
   * other languages. Only a single reading carries these, not a list.
   */
  language?: ReadingLanguage;
  translations?: Partial<Record<ReadingLanguage, Translation>>;
  category_translations?: Translations;
  subcategory_translations?: Translations;
  category_id: number;
  category_name: string;
  category_icon: string | null;
  category_image_url: string | null;
  subcategory_id: number | null;
  subcategory_name: string | null;
  deity: string | null;
  short_description: string | null;
  content: string | null;
  meaning: string | null;
  source: string | null;
  /**
   * Beads in one round of japa, set per entry in the admin panel. Also drives
   * the counter, because the naams on the preferences screen are these entries.
   */
  bead_count: number | null;
}

export interface Library {
  categories: LibraryCategory[];
  /** The reading of the day, or null when nothing is published yet. */
  daily: LibraryContent | null;
}

/** Keeps the translated names a response carried, for the screen titles. */
const rememberNames = (contents: LibraryContent[]): LibraryContent[] => {
  contents.forEach(content => {
    rememberName(content.category_name, content.category_translations);
    rememberName(content.subcategory_name, content.subcategory_translations);
  });
  return contents;
};

/** Turns a blank optional field into an empty string, so `|| fallback` is safe. */
const text = (value: string | null | undefined): string => (value ?? '').trim();

/**
 * Categories can be saved with only an image and no emoji, so a tile falls back
 * to the first letter of the name rather than rendering an empty box.
 */
export const categoryInitial = (category: Pick<LibraryCategory, 'name' | 'icon'>): string =>
  text(category.icon) || text(category.name).charAt(0).toUpperCase();

/** What the entries of a category are called on its cards, e.g. "142 Tracks". */
const ENTRY_NAMES: Record<string, string> = {
  bhajans: 'Tracks',
  mantras: 'Chants',
  namavalis: 'Recitations',
  prayers: 'Prayers',
  slokas: 'Verses',
  stotras: 'Hymns',
};

/** "142 Tracks" or "1 Track", and nothing while the count is not known. */
export const countLabel = (categoryName: string, count: number | undefined): string => {
  if (count === undefined) {
    return '';
  }
  const word = ENTRY_NAMES[text(categoryName).toLowerCase()] ?? 'Items';
  return `${count} ${t(count === 1 ? word.replace(/s$/, '') : word)}`;
};

/** How many entries fall under each category or subcategory id. */
export const countEntries = (
  contents: LibraryContent[],
  key: 'category_id' | 'subcategory_id',
): Record<number, number> => {
  const counts: Record<number, number> = {};
  contents.forEach(content => {
    const id = content[key];
    if (id !== null) {
      counts[id] = (counts[id] ?? 0) + 1;
    }
  });
  return counts;
};

/** The same fallback for a content entry, which uses its category's icon. */
export const contentInitial = (content: LibraryContent): string =>
  text(content.category_icon) || text(content.title).charAt(0).toUpperCase();

/**
 * The library landing screen in one call: the category tiles plus the reading of
 * the day, so the screen renders without a second round trip.
 */
export const fetchLibrary = async (): Promise<Library> => {
  const {categories, contents} = await getContent();
  categories.forEach(category => rememberName(category.name, category.translations));

  // The reading of the day rotates once per day and stays put all day.
  const byId = [...contents].sort((a, b) => a.id - b.id);
  const daily = byId.length ? byId[Math.floor(Date.now() / 86400000) % byId.length] : null;

  // In a festival season the categories with the most readings for it come first.
  const seasons = currentSeasons();
  const hits: Record<number, number> = {};
  if (seasons.length) {
    contents.forEach(c => {
      if (seasonRank(seasons, c.subcategory_name, c.deity, c.title) !== null) {
        hits[c.category_id] = (hits[c.category_id] ?? 0) + 1;
      }
    });
  }
  return {
    categories: [...categories].sort((a, b) => (hits[b.id] ?? 0) - (hits[a.id] ?? 0)),
    daily,
  };
};

/** Whether any text shown for a reading, in any language, holds the term. */
const matches = (content: LibraryContent, term: string): boolean =>
  [content, ...Object.values(content.translations ?? {})].some(entry =>
    Object.values(entry ?? {}).some(
      value => typeof value === 'string' && value.toLowerCase().includes(term),
    ),
  );

/**
 * A list of published entries, for the category screen and the search box on
 * the landing screen. Both filters are optional; with neither it returns every
 * published entry.
 */
export const fetchLibraryContents = async (params: {
  categoryId?: number;
  subcategoryId?: number;
  search?: string;
} = {}): Promise<LibraryContent[]> => {
  const {categoryId, subcategoryId} = params;
  const search = text(params.search).toLowerCase();
  const found = (await getContent()).contents.filter(
    c =>
      (categoryId === undefined || c.category_id === categoryId) &&
      (subcategoryId === undefined || c.subcategory_id === subcategoryId) &&
      (!search || matches(c, search)),
  );
  // Without a search, readings for the festival season come first.
  return rememberNames(
    search ? found : sortBySeason(found, c => [c.subcategory_name, c.deity, c.title]),
  );
};

/** One entry for the detail screen. */
export const fetchLibraryContent = async (id: number): Promise<LibraryContent> => {
  const content = (await getContent()).contents.find(c => c.id === id);
  if (!content) {
    throw new ApiError('server', t('This content could not be opened.'));
  }

  return rememberNames([content])[0];
};

/**
 * The active subcategories of one category, for the grid shown after a
 * category tile is tapped.
 */
export const fetchLibrarySubcategories = async (categoryId: number): Promise<LibrarySubcategory[]> => {
  const subcategories = sortBySeason(
    (await getContent()).subcategories.filter(s => s.category_id === categoryId),
    s => [s.name],
  );
  subcategories.forEach(sub => {
    rememberName(sub.name, sub.translations);
    rememberName(sub.category_name, sub.category_translations);
  });
  return subcategories;
};
