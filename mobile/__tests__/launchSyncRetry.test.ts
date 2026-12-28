/**
 * A failed startup sync must not be remembered, or a fresh install stays
 * without a mantra until the preferences screen is opened.
 */
const mockUpsert = jest.fn(async () => []);
jest.mock('../src/database/database', () => ({
  upsertRemoteNaams: mockUpsert,
  selectNaam: jest.fn(async () => undefined),
}));
jest.mock('../src/services/offline/store', () => ({
  getContent: jest.fn(async () => ({contents: []})),
}));

const {syncNaamsOnLaunch} = require('../src/services/api');

it('retries after a failure and keeps the first success', async () => {
  mockUpsert.mockRejectedValueOnce(new Error('database busy'));

  expect((await syncNaamsOnLaunch()).success).toBe(false);
  expect((await syncNaamsOnLaunch()).success).toBe(true);
  await syncNaamsOnLaunch();
  expect(mockUpsert).toHaveBeenCalledTimes(2);
});
