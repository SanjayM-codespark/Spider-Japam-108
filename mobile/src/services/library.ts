/**
 * The mobile app's view of the Sacred Library.
 *
 * Every call here is a public, unauthenticated read. The backend only serves
 * content that an admin has published inside a category that is still active,
 * so there is no draft filtering to do on the phone and no token to attach.
 */
import {apiRequest, ApiError} from './api';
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
 * Builds a query string, skipping empty values so the endpoint sees no
 * parameter at all rather than an empty one.
 */
const query = (params: {categoryId?: number; subcategoryId?: number; search?: string}): string => {
  const parts: string[] = [];
  if (params.categoryId !== undefined) {
    parts.push(`category_id=${encodeURIComponent(String(params.categoryId))}`);
  }
  if (params.subcategoryId !== undefined) {
    parts.push(`subcategory_id=${encodeURIComponent(String(params.subcategoryId))}`);
  }
  const search = text(params.search);
  if (search) {
    parts.push(`q=${encodeURIComponent(search)}`);
  }
  return parts.length ? `?${parts.join('&')}` : '';
};

/**
 * The library landing screen in one call: the category tiles plus the reading of
 * the day, so the screen renders without a second round trip.
 */
export const fetchLibrary = async (): Promise<Library> => {
  const data = await apiRequest<{
    success: boolean;
    categories?: LibraryCategory[];
    daily?: LibraryContent | null;
    message?: string;
  }>('/library');

  if (!data.success) {
    throw new ApiError('server', data.message || t('The server rejected the request.'));
  }

  const categories = data.categories ?? [];
  categories.forEach(category => rememberName(category.name, category.translations));
  return {categories, daily: data.daily ?? null};
};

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
  const data = await apiRequest<{
    success: boolean;
    contents?: LibraryContent[];
    message?: string;
  }>(`/library/contents${query(params)}`);

  if (!data.success) {
    throw new ApiError('server', data.message || t('The server rejected the request.'));
  }

  return rememberNames(data.contents ?? []);
};

/**
 * One entry for the detail screen. A draft, an entry in an inactive category
 * and an unknown id all come back as a 404, so a draft cannot be opened by
 * guessing its id.
 */
export const fetchLibraryContent = async (id: number): Promise<LibraryContent> => {
  const data = await apiRequest<{
    success: boolean;
    content?: LibraryContent;
    message?: string;
  }>(`/library/contents/${encodeURIComponent(String(id))}`);

  if (!data.success || !data.content) {
    throw new ApiError('server', data.message || t('This content could not be opened.'));
  }

  return rememberNames([data.content])[0];
};

/**
 * The active subcategories of one category, for the grid shown after a
 * category tile is tapped.
 */
export const fetchLibrarySubcategories = async (categoryId: number): Promise<LibrarySubcategory[]> => {
  const data = await apiRequest<{
    success: boolean;
    subcategories?: LibrarySubcategory[];
    message?: string;
  }>(`/library/subcategories?category_id=${encodeURIComponent(String(categoryId))}`);

  if (!data.success) {
    throw new ApiError('server', data.message || t('The server rejected the request.'));
  }

  const subcategories = data.subcategories ?? [];
  subcategories.forEach(sub => {
    rememberName(sub.name, sub.translations);
    rememberName(sub.category_name, sub.category_translations);
  });
  return subcategories;
};
