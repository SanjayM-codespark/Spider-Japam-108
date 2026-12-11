import {Linking, NativeModules, Platform} from 'react-native';

export type UpdateStatus = 'none' | 'available' | 'inProgress';

const STORE_APP = 'market://details?id=com.spidernaamjap';
const STORE_WEB =
  'https://play.google.com/store/apps/details?id=com.spidernaamjap';

/** Google Play's updater; only the Android app has it. */
const native = () =>
  Platform.OS === 'android' ? NativeModules.AppUpdate : undefined;

/**
 * Whether Google Play has a newer version. Rejects when Play cannot say, as
 * with no network or a copy that was not installed from the Play Store.
 */
export const checkForUpdate = async (): Promise<UpdateStatus> =>
  native() ? native().check() : 'none';

/** Opens the app's page in the Play Store, in the browser if there is none. */
export const openStorePage = (): Promise<void> =>
  Linking.openURL(STORE_APP).catch(() => Linking.openURL(STORE_WEB));
