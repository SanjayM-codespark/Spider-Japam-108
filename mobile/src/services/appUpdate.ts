import {Linking, NativeModules, Platform} from 'react-native';

export type UpdateStatus = 'none' | 'available' | 'inProgress';

const BUNDLE_ID = 'com.spidernaamjap';
const APP_STORE_ID = '6841478854';

const STORE_APP =
  Platform.OS === 'ios'
    ? `itms-apps://apps.apple.com/app/id${APP_STORE_ID}`
    : `market://details?id=${BUNDLE_ID}`;
const STORE_WEB =
  Platform.OS === 'ios'
    ? `https://apps.apple.com/app/id${APP_STORE_ID}`
    : `https://play.google.com/store/apps/details?id=${BUNDLE_ID}`;

/**
 * Google Play's updater on Android; on iOS it only reports the installed
 * version.
 */
const native = () => NativeModules.AppUpdate;

/** Compares dotted versions numerically: 1 when a is newer, -1 when older. */
const compareVersions = (a: string, b: string): number => {
  const pa = a.split('.').map(n => parseInt(n, 10) || 0);
  const pb = b.split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) {
      return diff > 0 ? 1 : -1;
    }
  }
  return 0;
};

/**
 * The version Apple lists for the App Store. The time parameter gets past
 * Apple's CDN cache, which can otherwise hold an old version for hours.
 */
const appStoreVersion = async (): Promise<string> => {
  const res = await fetch(
    `https://itunes.apple.com/lookup?bundleId=${BUNDLE_ID}&country=in&t=${Date.now()}`,
  );
  const data = await res.json();
  const version = data?.results?.[0]?.version;
  if (typeof version !== 'string') {
    throw new Error('App Store lookup returned no version');
  }
  return version;
};

/**
 * Whether the store has a newer version. Rejects when the store cannot say, as
 * with no network or, on Android, a copy that was not installed from Play.
 */
export const checkForUpdate = async (): Promise<UpdateStatus> => {
  const module = native();
  if (!module) {
    return 'none';
  }
  if (Platform.OS === 'ios') {
    const [installed, store] = await Promise.all([
      module.version(),
      appStoreVersion(),
    ]);
    return compareVersions(store, installed) > 0 ? 'available' : 'none';
  }
  return module.check();
};

/** Opens the app's store page, in the browser if the store app is missing. */
export const openStorePage = (): Promise<void> =>
  Linking.openURL(STORE_APP).catch(() => Linking.openURL(STORE_WEB));
