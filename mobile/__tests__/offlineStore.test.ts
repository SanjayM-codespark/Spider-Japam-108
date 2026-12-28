/** Which copy of the content the phone uses, and what a refresh may replace. */
const mockSettings: Record<string, string> = {};
jest.mock('../src/database/database', () => ({
  getSetting: jest.fn(async (key: string) => mockSettings[key] ?? null),
  setSetting: jest.fn(async (key: string, value: string) => {
    mockSettings[key] = value;
  }),
}));
const mockRequest = jest.fn();
jest.mock('../src/services/api', () => ({apiRequest: mockRequest}));

const newer = {
  version: 'newer',
  generatedAt: '2999-01-01T00:00:00.000Z',
  categories: [{id: 1}],
  contents: [{id: 1}],
};

const freshStore = () => {
  let store!: typeof import('../src/services/offline/store');
  jest.isolateModules(() => {
    store = require('../src/services/offline/store');
  });
  return store;
};

beforeEach(() => {
  delete mockSettings.offline_bundle;
  mockRequest.mockReset();
});

it('starts with the content shipped in the app', async () => {
  const content = await freshStore().getContent();

  expect(content.contents.length).toBeGreaterThan(0);
  expect(content.categories.length).toBeGreaterThan(0);
});

it('keeps a newer download across restarts', async () => {
  mockRequest.mockResolvedValue({success: true, bundle: newer});

  expect(await freshStore().refreshContent()).toBe(true);
  expect((await freshStore().getContent()).version).toBe('newer');
});

it('leaves the content alone when the server has nothing new or sends nothing', async () => {
  const store = freshStore();
  mockRequest.mockResolvedValueOnce({success: true, unchanged: true});
  expect(await store.refreshContent()).toBe(false);
  mockRequest.mockResolvedValueOnce({success: true, bundle: {...newer, contents: []}});
  expect(await store.refreshContent()).toBe(false);
  expect(mockSettings.offline_bundle).toBeUndefined();
});

it('falls back to the shipped copy when the download is damaged', async () => {
  mockSettings.offline_bundle = '{not json';

  expect((await freshStore().getContent()).contents.length).toBeGreaterThan(0);
});
