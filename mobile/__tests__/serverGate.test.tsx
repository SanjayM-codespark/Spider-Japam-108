/**
 * @format
 */
import React from 'react';
import {Text} from 'react-native';
import ReactTestRenderer, {act} from 'react-test-renderer';
import ServerGate from '../src/components/ServerGate/ServerGate';
import {
  onServerRecovered,
  reportServerFailure,
  reportServerStarting,
} from '../src/services/serverStatus';
import {apiPost, apiRequest} from '../src/services/api';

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

describe('a request made while the database starts', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it.each([
    ['GET', () => apiRequest('/library/contents')],
    ['POST', () => apiPost('/auth/login', {})],
  ])('waits and sends the %s again instead of failing', async (_, call) => {
    let ready = false;
    (globalThis as any).fetch = jest.fn((url: string) => {
      if (url.endsWith('/api/')) {
        return answer(ready ? 'connected' : 'unavailable');
      }
      return Promise.resolve({
        ok: ready,
        status: ready ? 200 : 503,
        json: () => Promise.resolve({success: ready}),
      });
    });

    const result = jest.fn();
    call().then(result, result);

    // Still held after a long outage: no error reaches the screen.
    for (let i = 0; i < 20; i++) {
      await act(async () => {
        await jest.advanceTimersByTimeAsync(2000);
      });
    }
    expect(result).not.toHaveBeenCalled();

    ready = true;
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2000);
    });
    expect(result).toHaveBeenCalledWith({success: true});
  });
});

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

  it('shows the splash, not an error, while the database starts', async () => {
    fetchMock.mockImplementation(() => answer('unavailable'));
    tree = await render();
    expect(shows(tree, 'Japam108')).toBe(true);
    expect(shows(tree, 'Server not connected')).toBe(false);
  });

  it('shows the error screen if the server fails while the app is open', async () => {
    fetchMock.mockImplementation(() => answer('connected'));
    tree = await render();

    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await act(async () => reportServerFailure());
    expect(shows(tree, 'Server not connected')).toBe(true);
  });

  it('shows loading over the open app until the database is ready', async () => {
    fetchMock.mockImplementation(() => answer('connected'));
    tree = await render();
    const recovered = jest.fn();
    const unsubscribe = onServerRecovered(recovered);

    await act(async () => reportServerStarting());
    expect(shows(tree, 'Loading...')).toBe(true);
    expect(shows(tree, 'Server not connected')).toBe(false);

    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(shows(tree, 'Loading...')).toBe(false);
    expect(recovered).toHaveBeenCalled();
    unsubscribe();
  });
});
