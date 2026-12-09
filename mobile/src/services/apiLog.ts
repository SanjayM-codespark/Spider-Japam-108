/**
 * Logs every API call the app makes: the API (method and path), its parameters
 * and the response, in the Metro / Logcat console.
 *
 *   [API] POST /auth/login -> 200 (412ms)
 *
 * All requests go through `loggedFetch`, so nothing is missed. Passwords,
 * tokens and keys are replaced with [redacted] before anything is printed.
 *
 * Development builds only: release builds print nothing, so no one's data is
 * written to a phone's log in the stores' version of the app. Switch it off in
 * development with API_LOG_ENABLED below.
 */

const API_LOG_ENABLED = true;

const MAX_TEXT = 300;
const MAX_ITEMS = 20;
const MAX_DEPTH = 6;

// Names such as password, token, Authorization, api_key, jwt_secret.
const SENSITIVE = /pass|secret|token|authorization|api[-_]?key|jwt|cvv|(^|[_-])(otp|key|card)($|[_-])/i;

const isOn = (): boolean =>
  __DEV__ && API_LOG_ENABLED && typeof jest === 'undefined';

/** A copy that is safe to print: secrets masked and long values shortened. */
export const scrub = (value: unknown, depth = 0): unknown => {
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    return value.length > MAX_TEXT
      ? `${value.slice(0, MAX_TEXT)}... (${value.length} characters)`
      : value;
  }
  if (typeof value !== 'object') {
    return value;
  }
  if (depth >= MAX_DEPTH) {
    return '(too deep)';
  }
  if (Array.isArray(value)) {
    const items = value.slice(0, MAX_ITEMS).map(item => scrub(item, depth + 1));
    if (value.length > MAX_ITEMS) {
      items.push(`(+${value.length - MAX_ITEMS} more)`);
    }
    return items;
  }
  const copy: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    copy[key] = SENSITIVE.test(key) && item ? '[redacted]' : scrub(item, depth + 1);
  }
  return copy;
};

/** The API path without the server address or the query string. */
const pathOf = (url: string): string =>
  url.replace(/^https?:\/\/[^/]+/, '').split('?')[0] || '/';

/** What was sent: the query string and the JSON body. */
const paramsOf = (url: string, init?: RequestInit): Record<string, unknown> => {
  const params: Record<string, unknown> = {};

  const query: Record<string, string> = {};
  for (const part of (url.split('?')[1] || '').split('&')) {
    if (part) {
      const [key = '', value = ''] = part.split('=');
      query[decodeURIComponent(key)] = decodeURIComponent(value);
    }
  }
  if (Object.keys(query).length) {
    params.query = scrub(query);
  }

  if (typeof init?.body === 'string') {
    try {
      params.body = scrub(JSON.parse(init.body));
    } catch {
      params.body = scrub(init.body);
    }
  }
  return params;
};

const responseOf = async (response: Response): Promise<unknown> => {
  try {
    const text = await response.clone().text();
    try {
      return scrub(JSON.parse(text));
    } catch {
      return scrub(text);
    }
  } catch {
    return '(body could not be read)';
  }
};

/**
 * `fetch`, with the call logged. Behaves exactly like fetch, including the
 * errors it throws, and does nothing extra when logging is off.
 */
export const loggedFetch = async (url: string, init?: RequestInit): Promise<Response> => {
  if (!isOn()) {
    return fetch(url, init);
  }

  const started = Date.now();
  const name = `${(init?.method || 'GET').toUpperCase()} ${pathOf(url)}`;
  const params = paramsOf(url, init);

  try {
    const response = await fetch(url, init);
    const log = response.ok ? console.log : console.warn;
    log(`[API] ${name} -> ${response.status} (${Date.now() - started}ms)`, {
      params,
      response: await responseOf(response),
    });
    return response;
  } catch (err) {
    console.warn(`[API] ${name} failed after ${Date.now() - started}ms`, {
      params,
      error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    });
    throw err;
  }
};
