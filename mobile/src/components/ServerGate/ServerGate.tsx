import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  AppState,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import CustomText from '../CustomText/CustomText';
import {useTheme} from '../../context/ThemeContext';
import {ThemeColors} from '../../theme/colors';
import {Fonts} from '../../theme/fonts';
import {
  checkServer,
  onServerFailure,
  onServerStarting,
  reportServerRecovered,
  ServerState,
} from '../../services/serverStatus';
import SplashScreen from '../../screens/SplashScreen/SplashScreen';
import {t} from '../../i18n';

/** How often the server is tried again while the error screen is up. */
const RETRY_EVERY_MS = 10000;
/** The database is usually ready within seconds, so ask again sooner. */
const STARTING_RETRY_MS = 2000;

/**
 * Keeps the app closed until the server answers, and covers it again if the
 * server stops working later. While the server's database is still starting it
 * shows the splash screen, or a spinner over the open app, instead of an error.
 *
 * Once the app has opened its screens stay mounted underneath the error screen,
 * so the user returns to where they were when the connection comes back.
 */
const ServerGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {colors} = useTheme();
  const s = styles(colors);

  const [status, setStatus] = useState<'checking' | ServerState>('checking');
  const [opened, setOpened] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const busy = useRef(false);
  const wasDown = useRef(false);
  const mounted = useRef(true);

  const check = useCallback(async () => {
    if (busy.current) {
      return;
    }
    busy.current = true;
    setRetrying(true);
    const result = await checkServer();
    busy.current = false;
    if (!mounted.current) {
      return;
    }
    setRetrying(false);
    setStatus(result);
    if (result === 'up') {
      setOpened(true);
      if (wasDown.current) {
        reportServerRecovered();
      }
    }
    wasDown.current = result !== 'up';
  }, []);

  useEffect(() => {
    mounted.current = true;
    check();
    // A failed request only triggers a fresh check, so one slow or broken
    // endpoint does not close the app while the server itself is fine.
    const unsubscribe = onServerFailure(check);
    // The timer below does the next check, so this does not ask at once.
    const unsubscribeStarting = onServerStarting(() => {
      wasDown.current = true;
      setStatus('starting');
    });
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') {
        check();
      }
    });
    return () => {
      mounted.current = false;
      unsubscribe();
      unsubscribeStarting();
      appState?.remove();
    };
  }, [check]);

  useEffect(() => {
    if (status !== 'down' && status !== 'starting') {
      return;
    }
    const timer = setInterval(
      check,
      status === 'starting' ? STARTING_RETRY_MS : RETRY_EVERY_MS,
    );
    return () => clearInterval(timer);
  }, [status, check]);

  const errorScreen = (
    <View style={s.screen}>
      <CustomText variant="subheading" color={colors.primaryTextColor} style={s.title}>
        {t('Server not connected')}
      </CustomText>
      <CustomText color={colors.secondaryTextColor} style={s.message}>
        {t('We cannot connect to the server right now. Check your internet connection and try again.')}
      </CustomText>
      <Pressable
        onPress={check}
        disabled={retrying}
        style={[s.button, retrying && s.buttonBusy]}
        accessibilityRole="button">
        <CustomText color="#FFFFFF" style={s.buttonText}>
          {retrying ? t('Retrying...') : t('Retry')}
        </CustomText>
      </Pressable>
    </View>
  );

  if (!opened) {
    return status === 'down' ? errorScreen : <SplashScreen loading />;
  }

  return (
    <>
      {children}
      <Modal visible={status === 'down'} animationType="fade" onRequestClose={() => {}}>
        {errorScreen}
      </Modal>
      <Modal
        visible={status === 'starting'}
        transparent
        animationType="fade"
        onRequestClose={() => {}}>
        <View style={s.dim}>
          <View style={s.loadingCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <CustomText color={colors.primaryTextColor} style={s.message}>
              {t('Loading...')}
            </CustomText>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
      backgroundColor: colors.background,
    },
    title: {
      textAlign: 'center',
    },
    dim: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.35)',
    },
    loadingCard: {
      alignItems: 'center',
      paddingVertical: 24,
      paddingHorizontal: 40,
      borderRadius: 18,
      backgroundColor: colors.background,
    },
    message: {
      marginTop: 12,
      textAlign: 'center',
      lineHeight: 22,
    },
    button: {
      marginTop: 24,
      paddingVertical: 14,
      paddingHorizontal: 48,
      borderRadius: 14,
      backgroundColor: colors.primary,
    },
    buttonBusy: {
      opacity: 0.6,
    },
    buttonText: {
      fontFamily: Fonts.semiBold,
    },
  });

export default ServerGate;
