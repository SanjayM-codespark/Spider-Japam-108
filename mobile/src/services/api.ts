/**
 * Everything the mobile app needs to talk to the backend server.
 *
 * The address itself lives in one place: src/config/apiConfig.ts
 */
import {apiUrl, REQUEST_TIMEOUT_MS} from '../config/apiConfig';
import {
  Naam,
  forgetDeletedMantra,
  getActiveUser,
  getDeletedMantraIds,
  getLinkedMantraIds,
  getUnsyncedUserNaams,
  markUserNaamSynced,
  selectNaam,
  syncUserNaamsFromServer,
  upsertRemoteNaams,
} from '../database/database';
import {loggedFetch} from './apiLog';
import {
  reportServerFailure,
  reportServerStarting,
  SERVER_NOT_CONNECTED_MESSAGE,
  waitForDatabase,
} from './serverStatus';
import {getContent} from './offline/store';
import {t} from '../i18n';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A published Sacred Library entry as returned by the public library endpoint,
 * which is where the naams on the preferences screen come from.
 *
 * This is a local copy of the fields needed rather than an import from
 * services/library.ts: that module already imports this one, so importing back
 * would make the two a cycle.
 */
export interface BackendNaamContent {
  id: number;
  title: string;
  content: string | null;
  bead_count: number | null;
  is_default?: boolean;
  category_id?: number;
  category_name?: string;
}

export type ApiErrorKind = 'offline' | 'timeout' | 'server' | 'parse' | 'unknown';

export class ApiError extends Error {
  kind: ApiErrorKind;
  /** The parsed response body, when the server sent one with a failure. */
  data?: unknown;
  /** HTTP status of the response, when the request reached the server. */
  status?: number;

  constructor(kind: ApiErrorKind, message: string, data?: unknown, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.data = data;
    this.status = status;
  }
}

/**
 * Shown whenever the server answers with a failure the backend did not write a
 * message for (a 404 from a misrouted deployment, a 502 from the proxy, ...).
 * The raw "Server returned 404." is not something a user can act on, so every
 * screen gets this line instead; the server's own `message` still wins when it
 * sent one, since that one is written for the user (e.g. "Invalid email or
 * password.").
 */
export const SERVER_UNREACHABLE_MESSAGE =
  "We're having trouble connecting to the server. Please try again later.";

/** Failure text for a non-2xx response: the server's message, else the line above. */
const serverFailureMessage = (status: number, serverMessage?: string | null): string => {
  // 503 is what the backend sends while its database is not ready.
  if (status === 503) {
    reportServerStarting();
  } else if (status >= 500) {
    reportServerFailure();
  }
  // 502-504 mean the server or its database is down. The text sent with them
  // is meant for whoever runs the server, not for the app's user.
  if (status >= 502 && status <= 504) {
    return t(SERVER_NOT_CONNECTED_MESSAGE);
  }
  return serverMessage || t(SERVER_UNREACHABLE_MESSAGE);
};

/**
 * A message safe to show the user for anything a screen caught.
 *
 * ApiError already carries a written out explanation for each failure kind, so
 * those are preferred; a plain Error falls back to its own text and anything
 * else gets a generic line rather than rendering "[object Object]".
 */
export const errorMessage = (err: unknown): string => {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return t('Something went wrong.');
};

/**
 * Public app settings from the `settings` table, filled in from the admin
 * panel. Only the fields the phone needs are listed here; the endpoint also
 * returns payment and ad keys, which stay server side.
 */
export interface BackendAppSettings {
  app_name: string;
  playstore_link: string;
  app_store_link: string;
}

export interface NaamSyncResult {
  success: boolean;
  /** Human readable reason, safe to show in the UI. */
  message: string;
  kind?: ApiErrorKind;
  /** Naams coming from the admin panel, present when success is true. */
  naams?: Naam[];
}

// ---------------------------------------------------------------------------
// Core request helper
// ---------------------------------------------------------------------------

/** Retries for a 503 that goes on after the status check says all is well. */
const MAX_RETRIES_503 = 3;

/**
 * One API call, with its timeout. A 503 means the database is not ready and the
 * request was turned away before it did anything, so it is held until the
 * database is back and sent again. The screen stays in its loading state
 * instead of showing an error.
 */
const sendWhenReady = async ( 
  url: string,
  init: RequestInit,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<Response> => {
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response: Response;
    try {
      response = await loggedFetch(url, {...init, signal: controller.signal});
    } finally {
      clearTimeout(timer);
    }
    if (response.status !== 503 || attempt === MAX_RETRIES_503) {
      return response;
    }
    reportServerStarting();
    if ((await waitForDatabase()) === 'down') {
      return response;
    }
  }
};

/**
 * Shared GET helper: applies the request timeout and turns every failure mode
 * into an ApiError. Exported so other services (the Sacred Library) reuse the
 * same behaviour instead of repeating it.
 *
 * Every call is logged in development by loggedFetch (see apiLog.ts).
 */
export const apiRequest = async <T>(
  path: string,
  token?: string,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<T> => {
  let response: Response;
  try {
    response = await sendWhenReady(apiUrl(path), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(token ? {Authorization: `Bearer ${token}`} : {}),
      },
    }, timeoutMs);
  } catch (err) {
    // fetch only rejects on a network-level failure, which on a real device
    // almost always means the device has no internet or the server is down.
    reportServerFailure();
    const aborted = err instanceof Error && err.name === 'AbortError';
    const failure = aborted
      ? new ApiError('timeout', t('The server took too long to respond.'))
      : new ApiError(
          'offline',
          t('Server not connected. Check the internet connection and try again.'),
        );
    throw failure;
  }

  if (!response.ok) {
    // Read the body the same way the POST helper does so a written out server
    // message reaches the user; a non-JSON error page becomes null.
    let data: {message?: string} | null = null;
    try {
      data = (await response.json()) as {message?: string};
    } catch {
      data = null;
    }
    throw new ApiError('server', serverFailureMessage(response.status, data?.message), data, response.status);
  }

  try {
    const data = (await response.json()) as T;
    return data;
  } catch {
    throw new ApiError('parse', t('The server sent a response the app could not read.'));
  }
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Shared POST helper for the account endpoints (register, login). It mirrors
 * apiRequest's timeout and logging, but sends a JSON body and, unlike a GET,
 * reads the response body even on a non-2xx status: the server answers a
 * rejected register or login with a written out `message` (and `errors`), and
 * that text is what the form needs to show the user.
 *
 * An optional bearer token is attached when the endpoint is authenticated.
 * Rejects with an ApiError carrying the server's message where one is given.
 */
export const apiPost = async <T>(
  path: string,
  body?: unknown,
  token?: string,
): Promise<T> => {
  let response: Response;
  try {
    response = await sendWhenReady(apiUrl(path), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? {Authorization: `Bearer ${token}`} : {}),
      },
      body: JSON.stringify(body ?? {}),
    });
  } catch (err) {
    reportServerFailure();
    const aborted = err instanceof Error && err.name === 'AbortError';
    const failure = aborted
      ? new ApiError('timeout', t('The server took too long to respond.'))
      : new ApiError(
          'offline',
          t('Server not connected. Check the internet connection and try again.'),
        );
    throw failure;
  }

  // Parsed regardless of the status code so the server's own message can be
  // surfaced; a body that is not JSON becomes null rather than throwing.
  let data: (T & {message?: string}) | null = null;
  try {
    data = (await response.json()) as T & {message?: string};
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      'server',
      serverFailureMessage(response.status, data?.message),
      data,
      response.status,
    );
  }


  if (data === null) {
    throw new ApiError('parse', t('The server sent a response the app could not read.'));
  }

  return data;
};

/**
 * Shared DELETE helper for authenticated endpoints (e.g., delete account).
 * Mirrors apiPost's timeout, logging, and error handling.
 */
export const apiDelete = async <T>(
  path: string,
  token?: string,
): Promise<T> => {
  let response: Response;
  try {
    response = await sendWhenReady(apiUrl(path), {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        ...(token ? {Authorization: `Bearer ${token}`} : {}),
      },
    });
  } catch (err) {
    reportServerFailure();
    const aborted = err instanceof Error && err.name === 'AbortError';
    const failure = aborted
      ? new ApiError('timeout', t('The server took too long to respond.'))
      : new ApiError(
          'offline',
          t('Server not connected. Check the internet connection and try again.'),
        );
    throw failure;
  }

  let data: (T & {message?: string}) | null = null;
  try {
    data = (await response.json()) as T & {message?: string};
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      'server',
      serverFailureMessage(response.status, data?.message),
      data,
      response.status,
    );
  }


  if (data === null) {
    throw new ApiError('parse', t('The server sent a response the app could not read.'));
  }

  return data;
};

/**
 * Shared PUT helper for authenticated endpoints (e.g., update profile).
 * Mirrors apiPost's timeout, logging, and error handling.
 */
export const apiPut = async <T>(
  path: string,
  body?: unknown,
  token?: string,
): Promise<T> => {
  let response: Response;
  try {
    response = await sendWhenReady(apiUrl(path), {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? {Authorization: `Bearer ${token}`} : {}),
      },
      body: JSON.stringify(body ?? {}),
    });
  } catch (err) {
    reportServerFailure();
    const aborted = err instanceof Error && err.name === 'AbortError';
    const failure = aborted
      ? new ApiError('timeout', t('The server took too long to respond.'))
      : new ApiError(
          'offline',
          t('Server not connected. Check the internet connection and try again.'),
        );
    throw failure;
  }

  let data: (T & {message?: string}) | null = null;
  try {
    data = (await response.json()) as T & {message?: string};
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      'server',
      serverFailureMessage(response.status, data?.message),
      data,
      response.status,
    );
  }


  if (data === null) {
    throw new ApiError('parse', t('The server sent a response the app could not read.'));
  }

  return data;
};

/**
 * Fetch the public app settings (app name and store links) managed in the
 * admin panel. Used to build the invite message, so the link and the app name
 * can be corrected from the panel without shipping an app update.
 *
 * Read from the phone's copy; callers fall back to the constants in
 * src/config/appLinks.ts for a blank value.
 */
export const fetchAppSettings = async (): Promise<BackendAppSettings> =>
  (await getContent()).settings;

/**
 * Fetch the published Sacred Library entries the admin panel manages, which are
 * the naams offered on the preferences screen.
 *
 * Read from the phone's copy (services/offline), which holds only published
 * entries inside active categories.
 */
export const fetchNaamsFromBackend = async (): Promise<BackendNaamContent[]> =>
  (await getContent()).contents as unknown as BackendNaamContent[];

/**
 * Load the naams from the backend and return them in the same shape the
 * Naam Preferences screen already renders, so the screen keeps its design and
 * only changes where the data comes from.
 *
 * The rows are also written to the local SQLite `naam` table because the rest
 * of the app (counter, reports, streaks) keeps its own state there: which naam
 * is selected, how many beads were counted, the daily log. Writing keeps that
 * local state attached to the right naam instead of re-creating it.
 *
 * Backend naams are stored with is_default = 1, which is what the screen uses
 * to treat them as admin naams that cannot be edited or deleted on the phone.
 * Naams the user created themselves (remote_id IS NULL) are left untouched.
 *
 * The goals are all zero because the admin panel has no goal fields for content;
 * the preferences screen hides that row for these rows rather than showing
 * empty goals.
 *
 * If nothing is selected yet, the first synced naam is selected, so the counter
 * always has something to count.
 */
export const syncNaamsFromBackend = async (): Promise<NaamSyncResult> => {
  try {
    const remoteNaams = await fetchNaamsFromBackend();

    // Filter to only include Mantra category contents
    const mantraNaams = remoteNaams.filter(n => n.category_name === 'Mantras');

    const naams = await upsertRemoteNaams(
      mantraNaams.map(remote => ({
        remoteId: remote.id,
        name: remote.title,
        mantra: remote.content || '',
        beadCount: remote.bead_count ?? 108,
        dailyGoal: 0,
        weeklyGoal: 0,
        monthlyGoal: 0,
        yearlyGoal: 0,
      })),
    );

    if (naams.length > 0 && !naams.some(naam => naam.is_selected === 1)) {
      // Prefer the default content if one exists, otherwise fall back to first admin naam
      const defaultNaam = naams.find(n => {
        const remote = n.user_id == null && mantraNaams.find(r => r.id === n.remote_id);
        return !!remote && remote.is_default === true;
      });
      const fallback = defaultNaam ?? naams.find(naam => naam.remote_id !== null && naam.user_id == null) ?? naams[0];
      await selectNaam(fallback.id);
      return {
        success: true,
        message: `Loaded ${mantraNaams.length} mantra(s) from the server.`,
        naams: naams.map(naam =>
          naam.id === fallback.id ? {...naam, is_selected: 1} : naam,
        ),
      };
    }

    return {
      success: true,
      message: `Loaded ${mantraNaams.length} mantra(s) from the server.`,
      naams,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof ApiError ? err.message : t('Something went wrong.'),
      kind: err instanceof ApiError ? err.kind : 'unknown',
    };
  }
};

let launchSync: Promise<NaamSyncResult> | null = null;

/**
 * Run the backend sync once per app launch and hand the same promise to every
 * caller.
 *
 * The app kicks this off at startup so the naams are already in the local
 * table by the time the counter screen reads them. Screens that need the naams
 * await this instead of firing their own request, which keeps a fresh install
 * from showing an empty counter and avoids a request on every tab switch.
 *
 * Only a successful run is kept. A failed one is dropped so the next caller
 * tries again instead of getting the same failure until the app restarts.
 */
export const syncNaamsOnLaunch = (): Promise<NaamSyncResult> => {
  if (!launchSync) {
    launchSync = syncNaamsFromBackend().then(result => {
      if (!result.success) {
        launchSync = null;
      }
      return result;
    });
  }
  return launchSync;
};

// --- User Naams Sync ---

export interface UserNaam {
  id: number;
  user_id: number;
  name: string;
  mantra: string;
  bead_count: number;
  daily_goal: number;
  weekly_goal: number;
  monthly_goal: number;
  yearly_goal: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export const fetchUserNaams = async (token: string): Promise<UserNaam[]> => {
  const data = await apiRequest<{
    success: boolean;
    mantras?: UserNaam[];
    message?: string;
  }>('/auth/mantras', token);

  if (!data.success) {
    throw new ApiError('server', data.message || 'Failed to fetch user mantras.');
  }

  return data.mantras ?? [];
};

export const createUserNaam = async (token: string, input: {
  name: string;
  mantra: string;
  bead_count: number;
  daily_goal: number;
  weekly_goal: number;
  monthly_goal: number;
  yearly_goal: number;
  is_default?: boolean;
}): Promise<UserNaam> => {
  const data = await apiPost<{
    success: boolean;
    mantra?: UserNaam;
    message?: string;
  }>('/auth/mantras', input, token);

  if (!data.success || !data.mantra) {
    throw new ApiError('server', data.message || 'Failed to create user mantra.');
  }

  return data.mantra;
};

export const updateUserNaam = async (token: string, id: number, input: {
  name?: string;
  mantra?: string;
  bead_count?: number;
  daily_goal?: number;
  weekly_goal?: number;
  monthly_goal?: number;
  yearly_goal?: number;
  is_default?: boolean;
}): Promise<UserNaam> => {
  const data = await apiPut<{
    success: boolean;
    message?: string;
  }>(`/auth/mantras/${id}`, input, token);

  if (!data.success) {
    throw new ApiError('server', data.message || 'Failed to update user mantra.');
  }

  return { id, ...input } as UserNaam;
};

export const deleteUserNaam = async (token: string, id: number): Promise<void> => {
  const data = await apiDelete<{
    success: boolean;
    message?: string;
  }>(`/auth/mantras/${id}`, token);

  if (!data.success) {
    throw new ApiError('server', data.message || 'Failed to delete user mantra.');
  }
};

export const setUserNaamDefault = async (token: string, id: number): Promise<void> => {
  const data = await apiPut<{
    success: boolean;
    message?: string;
  }>(`/auth/mantras/${id}/default`, {}, token);

  if (!data.success) {
    throw new ApiError('server', data.message || 'Failed to set default mantra.');
  }
};

export interface UserNaamSyncResult {
  success: boolean;
  message: string;
  kind?: ApiErrorKind;
  naams?: UserNaam[];
}

/** Sends what changed on the phone, then takes what the server has. */
const exchangeUserNaams = async (token: string): Promise<UserNaam[]> => {
  const userId = getActiveUser();
  if (!userId) {
    return [];
  }
  let remote = await fetchUserNaams(token);

  for (const id of await getDeletedMantraIds(userId)) {
    try {
      if (remote.some(entry => entry.id === id)) {
        await deleteUserNaam(token, id);
      }
      await forgetDeletedMantra(userId, id);
    } catch {
      // Kept, and tried again next time.
    }
  }

  const linked = new Set(await getLinkedMantraIds(userId));
  for (const naam of await getUnsyncedUserNaams()) {
    const input = {
      name: naam.name,
      mantra: naam.mantra,
      bead_count: naam.bead_count,
      daily_goal: naam.daily_goal,
      weekly_goal: naam.weekly_goal,
      monthly_goal: naam.monthly_goal,
      yearly_goal: naam.yearly_goal,
    };
    try {
      // The server may already have it: an earlier send whose answer was never
      // recorded. Linking to it avoids a second copy.
      const match =
        remote.find(entry => entry.id === naam.remote_id) ??
        remote.find(
          entry =>
            !linked.has(entry.id) &&
            entry.name === naam.name &&
            (entry.mantra ?? '') === naam.mantra,
        );
      let id: number;
      if (match) {
        await updateUserNaam(token, match.id, input);
        id = match.id;
      } else {
        id = (await createUserNaam(token, input)).id;
      }
      linked.add(id);
      await markUserNaamSynced(naam, id);
    } catch {
      // One that cannot be sent does not hold back the others.
    }
  }

  remote = await fetchUserNaams(token);
  const deleted = new Set(await getDeletedMantraIds(userId));
  remote = remote.filter(entry => !deleted.has(entry.id));
  // Someone else may have signed in while this was running.
  if (getActiveUser() === userId) {
    await syncUserNaamsFromServer(userId, remote);
  }
  return remote;
};

// One exchange at a time, or two could send the same new mantra twice.
let exchanging: Promise<unknown> = Promise.resolve();

export const syncUserNaams = (token: string): Promise<UserNaamSyncResult> => {
  const result = exchanging.then(async (): Promise<UserNaamSyncResult> => {
    try {
      const naams = await exchangeUserNaams(token);
      return {success: true, message: `Synced ${naams.length} user mantra(s).`, naams};
    } catch (err) {
      return {
        success: false,
        message: err instanceof ApiError ? err.message : t('Something went wrong.'),
        kind: err instanceof ApiError ? err.kind : 'unknown',
      };
    }
  });
  exchanging = result;
  return result;
};

export const forgotPassword = async (email: string): Promise<{ success: boolean; message: string }> => {
  const data = await apiPost<{
    success: boolean;
    message?: string;
  }>('/auth/forgot-password', { email });

  if (!data.success) {
    throw new ApiError('server', data.message || 'Failed to send reset email.');
  }

  return { success: true, message: data.message || 'A password reset link has been sent to your email.' };
};

export const resetPassword = async (token: string, password: string): Promise<{ success: boolean; message: string }> => {
  const data = await apiPost<{
    success: boolean;
    message?: string;
  }>('/auth/reset-password', { token, password });

  if (!data.success) {
    throw new ApiError('server', data.message || 'Failed to reset password.');
  }

  return { success: true, message: data.message || 'Password has been reset.' };
};
