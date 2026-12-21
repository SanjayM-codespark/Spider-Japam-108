import {Platform} from 'react-native';
import notifee, {
  AndroidImportance,
  AndroidStyle,
  Event,
  EventType,
} from '@notifee/react-native';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  setBackgroundMessageHandler,
  subscribeToTopic,
} from '@react-native-firebase/messaging';
import {RootStackParamList} from '../navigation/types';
import {requestReminder} from './reminderRequest';

/**
 * Push notifications written in the admin panel, delivered by Firebase.
 *
 * Android only for now. Without android/app/google-services.json Firebase is
 * not configured, and everything here quietly does nothing.
 */

const TOPIC = 'all-users';
/** Must match the channel the server sends to and mobile/firebase.json. */
const CHANNEL_ID = 'announcements';

type Screen = 'Category' | 'Subcategory' | 'Content';

export type PushTarget = {
  [Name in Screen]: {screen: Name; params: RootStackParamList[Name]};
}[Screen];

type Data = Record<string, unknown> | undefined;

/**
 * The library page a notification points at: the content if one was chosen,
 * else the subcategory's titles, else the category. Null just opens the app.
 */
export const parseTarget = (data: Data): PushTarget | null => {
  const id = (value: unknown) => {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : null;
  };
  const categoryId = id(data?.categoryId);
  const subcategoryId = id(data?.subcategoryId);
  const contentId = id(data?.contentId);

  if (contentId) {
    return {screen: 'Content', params: {contentId}};
  }
  if (!categoryId) {
    return null;
  }
  const categoryName = String(data?.categoryName ?? '');
  if (subcategoryId) {
    return {
      screen: 'Subcategory',
      params: {
        categoryId,
        categoryName,
        subcategoryId,
        subcategoryName: String(data?.subcategoryName ?? ''),
      },
    };
  }
  return {screen: 'Category', params: {categoryId, categoryName}};
};

// A tapped notification waits here until the app is signed in and ready to
// show the page, which on a cold start is a few seconds later.
let pending: PushTarget | null = null;
const listeners = new Set<() => void>();

export const openFromNotification = (data: Data): void => {
  if (data?.reminder === 'trial') {
    requestReminder();
    return;
  }
  const target = parseTarget(data);
  if (target) {
    pending = target;
    listeners.forEach(listener => listener());
  }
};

export const takePendingTarget = (): PushTarget | null => {
  const target = pending;
  pending = null;
  return target;
};

export const onPendingTarget = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const handlePress = ({type, detail}: Event) => {
  if (type === EventType.PRESS) {
    openFromNotification(detail.notification?.data);
  }
};

/** For index.js: handlers that must exist while no screen does. */
export const registerPushBackground = (): void => {
  if (Platform.OS !== 'android') {
    return;
  }
  notifee.onBackgroundEvent(async event => handlePress(event));
  try {
    // Android draws these itself; Firebase only wants a handler to exist.
    setBackgroundMessageHandler(getMessaging(), async () => {});
  } catch {
    // Firebase is not configured in this build.
  }
};

/** A topic for this install alone, so one phone can be reminded. */
export const subscribeDevice = (deviceId: string): void => {
  if (Platform.OS !== 'android') {
    return;
  }
  const topic = `device-${deviceId.replace(/[^a-zA-Z0-9_.~-]/g, '-')}`;
  try {
    subscribeToTopic(getMessaging(), topic).catch(() => {});
  } catch {
    // Firebase is not configured in this build.
  }
};

/** Subscribes and listens. Returns what stops the listening. */
export const startPush = (): (() => void) => {
  if (Platform.OS !== 'android') {
    return () => {};
  }

  const channel = notifee
    .createChannel({
      id: CHANNEL_ID,
      name: 'Announcements',
      importance: AndroidImportance.HIGH,
    })
    .catch(() => {});

  const stops: (() => void)[] = [notifee.onForegroundEvent(handlePress)];
  const stop = () => stops.forEach(off => off());

  // The app was opened by tapping one that arrived while it was on screen.
  notifee
    .getInitialNotification()
    .then(initial => openFromNotification(initial?.notification.data))
    .catch(() => {});

  try {
    const messaging = getMessaging();
    subscribeToTopic(messaging, TOPIC).catch(() => {});

    // Tapped with the app closed, then tapped with it in the background.
    getInitialNotification(messaging)
      .then(message => openFromNotification(message?.data))
      .catch(() => {});
    stops.push(
      onNotificationOpenedApp(messaging, message =>
        openFromNotification(message.data),
      ),
    );

    // Android shows nothing for one that arrives while the app is open, so it
    // is drawn here.
    stops.push(
      onMessage(messaging, async message => {
        // With the app open the reminder is its own banner, not a notification.
        if (message.data?.reminder === 'trial') {
          requestReminder();
          return;
        }
        const {title, body, android} = message.notification ?? {};
        const picture = android?.imageUrl;
        await channel;
        await notifee.displayNotification({
          title,
          body,
          data: message.data as Record<string, string> | undefined,
          android: {
            channelId: CHANNEL_ID,
            pressAction: {id: 'default'},
            ...(picture && {
              largeIcon: picture,
              style: {type: AndroidStyle.BIGPICTURE, picture},
            }),
          },
        });
      }),
    );
  } catch {
    // Firebase is not configured in this build.
  }

  return stop;
};
