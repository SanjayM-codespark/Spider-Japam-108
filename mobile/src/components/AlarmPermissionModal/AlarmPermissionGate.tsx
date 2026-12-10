import React, {useEffect, useRef, useState} from 'react';
import {AppState, Linking, Platform} from 'react-native';
import notifee, {AndroidNotificationSetting} from '@notifee/react-native';
import AlarmPermissionModal from './AlarmPermissionModal';

/** True unless Android says 'Alarms & reminders' is switched off for the app. */
const alarmsAllowed = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }
  try {
    const settings = await notifee.getNotificationSettings();
    return settings.android.alarm !== AndroidNotificationSetting.DISABLED;
  } catch (e) {
    // A check that fails must not lock the user out of the app.
    console.log('[AlarmPermissionGate] check failed:', e);
    return true;
  }
};

const openSettings = async (): Promise<void> => {
  try {
    await notifee.openAlarmPermissionSettings();
  } catch {
    await Linking.openSettings();
  }
};

interface Props {
  /** `wasBlocked` is true when the user had to turn the permission on. */
  onGranted?: (wasBlocked: boolean) => void;
}

/**
 * Holds the app behind the alarm permission popup until it is granted. It checks
 * when it appears and again each time the user comes back to the app, which is
 * how a return from the system settings is noticed.
 */
const AlarmPermissionGate: React.FC<Props> = ({onGranted}) => {
  const [visible, setVisible] = useState(false);
  const blocked = useRef(false);
  const reported = useRef(false);
  const callback = useRef(onGranted);
  callback.current = onGranted;

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const allowed = await alarmsAllowed();
      if (!mounted) {
        return;
      }
      setVisible(!allowed);
      if (!allowed) {
        blocked.current = true;
        reported.current = false;
      } else if (!reported.current) {
        reported.current = true;
        callback.current?.(blocked.current);
        blocked.current = false;
      }
    };
    check();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        check();
      }
    });
    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  return <AlarmPermissionModal visible={visible} onOpenSettings={openSettings} />;
};

export default AlarmPermissionGate;
