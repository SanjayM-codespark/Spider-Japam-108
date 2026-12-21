import {useEffect, useState} from 'react';
import {
  NavigationContainerRefWithCurrent,
  StackActions,
} from '@react-navigation/native';
import {ensureNotificationPermission} from '../services/notifications';
import {onPendingTarget, startPush, takePendingTarget} from '../services/push';
import {RootStackParamList} from '../navigation/types';

// Nothing is opened over these: the person is not settled in the app yet.
const ENTRY_SCREENS = ['Splash', 'Welcome', 'Login', 'Register', 'ForgotPassword'];

/**
 * Receives push notifications and, once inside the app (with or without an
 * account), opens the page a tapped one points at.
 */
const usePushNotifications = (
  navigation: NavigationContainerRefWithCurrent<RootStackParamList>,
  screen: string | undefined,
  token: string | null,
): void => {
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    const stopWaiting = onPendingTarget(() => setTaps(count => count + 1));
    const stopPush = startPush();
    return () => {
      stopWaiting();
      stopPush();
    };
  }, []);

  useEffect(() => {
    if (token || screen === 'Counter') {
      ensureNotificationPermission().catch(() => {});
    }
  }, [token, screen]);

  useEffect(() => {
    if (!screen || ENTRY_SCREENS.includes(screen)) {
      return;
    }
    const target = takePendingTarget();
    if (target) {
      navigation.dispatch(StackActions.push(target.screen, target.params));
    }
  }, [navigation, screen, token, taps]);
};

export default usePushNotifications;
