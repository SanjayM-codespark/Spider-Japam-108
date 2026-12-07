/**
 * @format
 */
import React from 'react';
import {Text} from 'react-native';
import ReactTestRenderer, {act} from 'react-test-renderer';
import ServerGate from '../src/components/ServerGate/ServerGate';
import {reportServerFailure} from '../src/services/serverStatus';

jest.mock('../src/context/ThemeContext', () => ({
  useTheme: () => ({colors: require('../src/theme/colors').lightColors}),
}));

const answer = (database: string) =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({success: true, database}),
  });

const render = async () => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <ServerGate>
        <Text>app content</Text>
      </ServerGate>,
    );
  });
  return tree;
};

const shows = (tree: ReactTestRenderer.ReactTestRenderer, value: string) =>
  JSON.stringify(tree.toJSON()).includes(value);

describe('ServerGate', () => {
  let tree: ReactTestRenderer.ReactTestRenderer;
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    fetchMock.mockReset();
    (globalThis as any).fetch = fetchMock;
  });

  afterEach(async () => {
    await act(async () => tree.unmount());
    jest.useRealTimers();
  });

  it('opens the app when the server and database are up', async () => {
    fetchMock.mockImplementation(() => answer('connected'));
    tree = await render();
    expect(shows(tree, 'app content')).toBe(true);
    expect(shows(tree, 'Server not connected')).toBe(false);
  });

  it('keeps the app closed when the server cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    tree = await render();
    expect(shows(tree, 'app content')).toBe(false);
    expect(shows(tree, 'Server not connected')).toBe(true);
  });

  it('opens by itself once the database comes back', async () => {
    fetchMock.mockImplementation(() => answer('unavailable'));
    tree = await render();
    expect(shows(tree, 'app content')).toBe(false);

    fetchMock.mockImplementation(() => answer('connected'));
    await act(async () => {
      jest.advanceTimersByTime(10000);
    });
    expect(shows(tree, 'app content')).toBe(true);
  });

  it('shows the error screen if the server fails while the app is open', async () => {
    fetchMock.mockImplementation(() => answer('connected'));
    tree = await render();

    fetchMock.mockImplementation(() => answer('unavailable'));
    await act(async () => reportServerFailure());
    expect(shows(tree, 'Server not connected')).toBe(true);
  });
});
