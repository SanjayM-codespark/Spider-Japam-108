/**
 * A failed startup sync must not be remembered, or a fresh install stays
 * without a mantra until the preferences screen is opened.
 */
jest.mock('../src/database/database', () => ({
  upsertRemoteNaams: jest.fn(async () => []),
  selectNaam: jest.fn(async () => undefined),
}));

const {syncNaamsOnLaunch} = require('../src/services/api');

it('retries after a failure and keeps the first success', async () => {
  const fetchMock = jest
    .fn()
    .mockRejectedValueOnce(new Error('network down'))
    .mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({success: true, contents: []}),
    });
  (globalThis as any).fetch = fetchMock;
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});

  expect((await syncNaamsOnLaunch()).success).toBe(false);
  expect((await syncNaamsOnLaunch()).success).toBe(true);
  await syncNaamsOnLaunch();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
