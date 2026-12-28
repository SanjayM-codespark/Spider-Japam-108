/**
 * Covers the Sacred Library service: how it filters and searches the
 * copy kept on the phone, and how it reports a missing entry.
 */
import {
  categoryInitial,
  contentInitial,
  fetchLibrary,
  fetchLibraryContent,
  fetchLibraryContents,
  LibraryCategory,
  LibraryContent,
} from '../src/services/library';
import {ApiError} from '../src/services/api';

const category: LibraryCategory = {
  id: 8,
  name: 'Namavalis',
  description: null,
  icon: '📿',
  image_url: null,
};

const content: LibraryContent = {
  id: 12,
  title: 'Shiva Ashtottara Shatanamavali',
  category_id: 8,
  category_name: 'Namavalis',
  category_icon: '📿',
  category_image_url: null,
  subcategory_id: null,
  subcategory_name: null,
  deity: 'Lord Shiva',
  short_description: '108 Names',
  content: 'ॐ नमः शिवाय',
  meaning: 'Salutations to Lord Shiva',
  source: null,
  bead_count: 108,
};

/** What the phone holds. */
let mockContents: LibraryContent[] = [];
jest.mock('../src/services/offline/store', () => ({
  getContent: jest.fn(async () => ({
    categories: [{...category, id: 8}],
    subcategories: [{id: 3, category_id: 8, name: 'Short', description: null, icon: null, image_url: null}],
    contents: mockContents,
  })),
}));
jest.mock('../src/services/offline/seasons', () => ({
  currentSeasons: () => [],
  seasonRank: () => null,
  sortBySeason: (rows: unknown[]) => rows,
}));

const other: LibraryContent = {
  ...content,
  id: 13,
  title: 'Gayatri Mantra',
  category_id: 2,
  subcategory_id: 5,
  deity: 'Savitur',
  content: 'ॐ भूर्',
  meaning: null,
  translations: {ta: {title: 'காயத்ரி'}},
};

beforeEach(() => {
  mockContents = [content, other];
});

describe('fetchLibrary', () => {
  it('reads the categories and a reading of the day from the phone', async () => {
    const result = await fetchLibrary();

    expect(result.categories).toEqual([category]);
    expect(mockContents).toContain(result.daily);
  });

  it('has no daily reading when nothing is stored', async () => {
    mockContents = [];

    expect((await fetchLibrary()).daily).toBeNull();
  });
});

describe('fetchLibraryContents', () => {
  it('returns everything when neither filter is set', async () => {
    expect(await fetchLibraryContents()).toEqual([content, other]);
    expect(await fetchLibraryContents({search: '   '})).toEqual([content, other]);
  });

  it('filters by category and by subcategory', async () => {
    expect(await fetchLibraryContents({categoryId: 8})).toEqual([content]);
    expect(await fetchLibraryContents({subcategoryId: 5})).toEqual([other]);
  });

  it('searches without regard to case, in every language', async () => {
    expect(await fetchLibraryContents({search: 'SHIVA'})).toEqual([content]);
    expect(await fetchLibraryContents({search: 'காயத்ரி'})).toEqual([other]);
    expect(await fetchLibraryContents({categoryId: 8, search: 'savitur'})).toEqual([]);
  });
});

describe('fetchLibraryContent', () => {
  it('reads one entry by id', async () => {
    expect(await fetchLibraryContent(12)).toEqual(content);
  });

  it('raises a readable error for an entry the phone does not have', async () => {
    await expect(fetchLibraryContent(99)).rejects.toBeInstanceOf(ApiError);
  });
});

describe('label fallbacks', () => {
  it('uses the category icon when there is one', () => {
    expect(categoryInitial(category)).toBe('📿');
  });

  it('falls back to the first letter when a category has no icon', () => {
    expect(categoryInitial({...category, icon: null})).toBe('N');
    expect(categoryInitial({...category, icon: '   '})).toBe('N');
  });

  it('falls back to the title when the entry has no category icon', () => {
    expect(contentInitial(content)).toBe('📿');
    expect(contentInitial({...content, category_icon: null})).toBe('S');
  });
});
