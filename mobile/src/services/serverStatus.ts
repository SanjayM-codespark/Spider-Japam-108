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
 * Asks the backend's status endpoint. False when the server cannot be reached,
 * answers with a failure, or says its database is unavailable.
 */
export const checkServer = async (): Promise<boolean> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await loggedFetch(apiUrl('/'), {
      headers: {Accept: 'application/json'},
      signal: controller.signal,
    });
    if (!response.ok) {
      return false;
    }
    const data = (await response.json()) as {success?: boolean; database?: string};
    return data.success === true && data.database !== 'unavailable';
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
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

/** Called by the request helpers when a request fails on the server's side. */
export const reportServerFailure = () => failureListeners.forEach(l => l());
export const onServerFailure = subscribe(failureListeners);

/** Fired when the server is usable again, so screens can reload. */
export const reportServerRecovered = () => recoveryListeners.forEach(l => l());
export const onServerRecovered = subscribe(recoveryListeners);
