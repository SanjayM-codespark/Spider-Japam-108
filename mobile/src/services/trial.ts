/**
 * The free period: the app works without an account for a number of days from
 * when it was first installed on the device. The server keeps the install date
 * and the number of days; the phone keeps the date they run out, for offline.
 */
import {NativeModules, Platform} from 'react-native';
import {getSetting, setSetting} from '../database/database';
import {apiPost} from './api';
import {subscribeDevice} from './push';
import {requestReminder} from './reminderRequest';

const DEFAULT_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const ENDS_KEY = 'trial_ends_at';
const DEVICE_KEY = 'device_id';

/**
 * Android's own id survives a reinstall. Elsewhere, or in a build without it, a
 * random one is made and kept with the app's data.
 */
const deviceId = async (): Promise<string> => {
  if (Platform.OS === 'android' && NativeModules.AppUpdate?.deviceId) {
    const id = await NativeModules.AppUpdate.deviceId();
    if (id) {
      return `android:${id}`;
    }
  }
  let id = await getSetting(DEVICE_KEY);
  if (!id) {
    id = `app:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    await setSetting(DEVICE_KEY, id);
  }
  return id;
};

/** Tells the server about this device and takes its answer on the free days. */
export const syncTrial = async (token?: string): Promise<void> => {
  try {
    const id = await deviceId();
    subscribeDevice(id);
    const data = await apiPost<{
      success: boolean;
      trial?: {ends_at: string};
      remind?: boolean;
    }>('/devices/register', {device_id: id, platform: Platform.OS}, token);
    const endsAt = Date.parse(data.trial?.ends_at ?? '');
    if (!Number.isNaN(endsAt)) {
      await setSetting(ENDS_KEY, String(endsAt));
    }
    if (data.remind) {
      requestReminder();
    }
  } catch {
    // Offline or an older server: the date already kept stands.
  }
};

/** Whole or part days of free use left; 0 once it has ended. */
export const trialDaysLeft = async (): Promise<number> => {
  let endsAt = Number(await getSetting(ENDS_KEY));
  if (!endsAt) {
    // Never reached the server yet.
    endsAt = Date.now() + DEFAULT_DAYS * DAY_MS;
    await setSetting(ENDS_KEY, String(endsAt));
  }
  return Math.max(0, Math.ceil((endsAt - Date.now()) / DAY_MS));
};
