/**
 * The phone's approximate position, for the Panchangam.
 *
 * Only coarse (city level) location is asked for, and only while the app is
 * open. The last position is kept on the phone so the screen opens at once and
 * still works with no signal. Nothing here is sent anywhere except the
 * latitude and longitude of the Panchangam request.
 */
import {PermissionsAndroid, Platform} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {getSetting, setSetting} from '../database/database';

export type Position = {lat: number; lon: number};
export type LocationResult = {
  position: Position | null;
  /** Why there is none: the user said no, or no fix could be had. */
  problem?: 'denied' | 'unavailable';
};

const SAVED = 'last_position';
const TIMEOUT_MS = 12000;
// A fix up to an hour old is as good as a new one for a city.
const MAX_AGE_MS = 60 * 60 * 1000;

/** The phone's time zone, such as "America/Chicago", if it can say. */
export const deviceTimeZone = (): string | undefined => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
};

export const savedPosition = async (): Promise<Position | null> => {
  try {
    const value = JSON.parse((await getSetting(SAVED)) || 'null');
    return typeof value?.lat === 'number' && typeof value?.lon === 'number' ? value : null;
  } catch {
    return null;
  }
};

const allowed = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  return new Promise(resolve => {
    Geolocation.requestAuthorization(
      () => resolve(true),
      () => resolve(false),
    );
  });
};

const currentFix = (): Promise<Position> =>
  new Promise((resolve, reject) =>
    Geolocation.getCurrentPosition(
      ({coords}) => resolve({lat: coords.latitude, lon: coords.longitude}),
      reject,
      {enableHighAccuracy: false, timeout: TIMEOUT_MS, maximumAge: MAX_AGE_MS},
    ),
  );

/** Asks for permission if needed, then reads the position. Never throws. */
export const findPosition = async (): Promise<LocationResult> => {
  try {
    if (!(await allowed())) {
      return {position: null, problem: 'denied'};
    }
    const position = await currentFix();
    await setSetting(SAVED, JSON.stringify(position)).catch(() => {});
    return {position};
  } catch {
    // Location switched off, indoors with no fix, or no answer in time.
    return {position: await savedPosition(), problem: 'unavailable'};
  }
};
