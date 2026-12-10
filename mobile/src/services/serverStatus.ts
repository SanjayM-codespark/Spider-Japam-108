/**
 * Whether the backend and its database are usable.
 *
 * This file imports nothing from services/api.ts, because api.ts reports its
 * failures here and importing back would make the two a cycle.
 */
import {apiUrl, REQUEST_TIMEOUT_MS} from '../config/apiConfig';
import {loggedFetch} from './apiLog';

export const SERVER_NOT_CONNECTED_MESSAGE =
  'Server not connected. Please try again later.';

/**
 * `starting` is a server that answers but whose database is not ready yet,
 * which it is for a few seconds after the host wakes it. `down` is a server
 * that cannot be reached or answers with a failure.
 */
export type ServerState = 'up' | 'starting' | 'down';

/** Asks the backend's status endpoint. */
export const checkServer = async (): Promise<ServerState> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await loggedFetch(apiUrl('/'), {
      headers: {Accept: 'application/json'},
      signal: controller.signal,
    });
    if (!response.ok) {
      return 'down';
    }
    const data = (await response.json()) as {success?: boolean; database?: string};
    if (data.success !== true) {
      return 'down';
    }
    return data.database === 'unavailable' ? 'starting' : 'up';
  } catch {
    return 'down';
  } finally {
    clearTimeout(timer);
  }
};

/** How often a held request asks whether the database is ready. */
const DATABASE_POLL_MS = 2000;
let databaseWait: Promise<ServerState> | null = null;

/**
 * Resolves once the server stops reporting that its database is starting, with
 * the state it moved to. Requests waiting at the same time share one poll.
 */
export const waitForDatabase = (): Promise<ServerState> => {
  if (!databaseWait) {
    databaseWait = (async () => {
      let state: ServerState;
      do {
        await new Promise<void>(resolve => setTimeout(resolve, DATABASE_POLL_MS));
        state = await checkServer();
      } while (state === 'starting');
      databaseWait = null;
      return state;
    })();
  }
  return databaseWait;
};

type Listener = () => void;

const subscribe = (listeners: Set<Listener>) => (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const failureListeners = new Set<Listener>();
const recoveryListeners = new Set<Listener>();
const startingListeners = new Set<Listener>();

/** Called by the request helpers when a request fails on the server's side. */
export const reportServerFailure = () => failureListeners.forEach(l => l());
export const onServerFailure = subscribe(failureListeners);

/** Called when the server turns a request away because it is still starting. */
export const reportServerStarting = () => startingListeners.forEach(l => l());
export const onServerStarting = subscribe(startingListeners);

/** Fired when the server is usable again, so screens can reload. */
export const reportServerRecovered = () => recoveryListeners.forEach(l => l());
export const onServerRecovered = subscribe(recoveryListeners);
