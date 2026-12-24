import React, {useEffect, useRef, useState} from 'react';
import {AppState, StatusBar} from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
  InitialState,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {RootStackParamList} from './types';
import {
  SplashScreen,
  WelcomeScreen,
  LoginScreen,
  RegisterScreen,
  ForgotPasswordScreen,
  NaamPreferencesScreen,
  CategoryScreen,
  SubcategoryScreen,
  ContentScreen,
  SavedScreen,
  AboutScreen,
  HelpScreen,
  PoojaGuideScreen,
} from '../screens';
import BottomTabNavigator from './BottomTabNavigator';
import {SettingsProvider, useSettings} from '../context/SettingsContext';
import {ThemeProvider, useTheme} from '../context/ThemeContext';
import useLibraryMusic from '../hooks/useLibraryMusic';
import usePushNotifications from '../hooks/usePushNotifications';
import UpdateGate from '../components/UpdateGate/UpdateGate';
import {AuthProvider, useAuth} from '../context/AuthContext';
import {ToastProvider} from '../context/ToastContext';
import ServerGate from '../components/ServerGate/ServerGate';
import AlarmPermissionGate from '../components/AlarmPermissionModal/AlarmPermissionGate';
import {syncReminderNotifications} from '../services/notifications';
import {syncTrial, trialDaysLeft} from '../services/trial';
import TrialReminder from '../components/TrialReminder/TrialReminder';
import {getSetting, setSetting} from '../database/database';

const Stack = createNativeStackNavigator<RootStackParamList>();

// A ref to the root navigator so a sign-out from anywhere (the Settings screen
// sits inside the tab navigator) can reset the whole stack back to the start.
const navigationRef = createNavigationContainerRef<RootStackParamList>();

// Keeps the system status bar icons readable: white icons on the dark theme,
// dark icons on the light theme. Without this the native theme's
// windowLightStatusBar stays true, so the icons are always dark and vanish
// against the dark background.
const ThemedStatusBar: React.FC = () => {
  const {isDark} = useTheme();
  return <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />;
};

const WELCOMED_KEY = 'welcomed';

// Screens a guest whose free days are over may still be on.
const SIGNED_OUT_SCREENS = ['Splash', 'Login', 'Register', 'ForgotPassword', 'Help'];

// Routes on the restored session: an account goes straight to Home, and so does
// a guest with free days left, after the welcome screen the first time. Login is
// asked for once they are over. The token comes from the auth context's ready
// promise because the state update it follows may not have rendered yet.
function SplashWrapper({navigation}: any) {
  const {ready} = useAuth();
  const onFinish = async () => {
    const token = await ready;
    if (token) {
      navigation.replace('Home');
      return;
    }
    await syncTrial();
    if ((await trialDaysLeft()) === 0) {
      navigation.replace('Login');
      return;
    }
    navigation.replace((await getSetting(WELCOMED_KEY)) ? 'Home' : 'Welcome');
  };
  return <SplashScreen onFinish={onFinish} />;
}

// Onboarding goes straight into the app; no account is needed to start.
function WelcomeWrapper({navigation}: any) {
  const onGetStarted = () => {
    setSetting(WELCOMED_KEY, '1').catch(() => {});
    navigation.replace('Home');
  };
  return <WelcomeScreen onGetStarted={onGetStarted} />;
}

// Home also asks for the alarm permission, for anyone already signed in and for
// a permission turned off later. Reminders are scheduled again once it is
// granted, so they use the exact alarm.
function HomeWrapper() {
  const onGranted = (wasBlocked: boolean) => {
    if (wasBlocked) {
      syncReminderNotifications().catch(() => {});
    }
  };
  return (
    <>
      <BottomTabNavigator />
      <AlarmPermissionGate onGranted={onGranted} />
      <TrialReminder />
    </>
  );
}

// Renders the navigator and reacts to a sign-out, so no screen has to know where
// "logged out" belongs.
const RootNavigator: React.FC = () => {
  const {token, restoring} = useAuth();
  const hadToken = useRef(false);
  const [screen, setScreen] = useState<string>();
  const readScreen = () => setScreen(navigationRef.getCurrentRoute()?.name);
  // A new language remounts the navigator so every screen redraws; the last
  // navigation state puts the user back where they were.
  const {settings} = useSettings();
  const lastState = useRef<InitialState | undefined>(undefined);
  const lastLanguage = useRef(settings.language);
  useLibraryMusic(screen);
  usePushNotifications(navigationRef, screen, token);

  // Reminders already scheduled still carry the old language's words.
  useEffect(() => {
    if (lastLanguage.current !== settings.language) {
      lastLanguage.current = settings.language;
      syncReminderNotifications().catch(() => {});
    }
  }, [settings.language]);

  useEffect(() => {
    if (token) {
      hadToken.current = true;
      return;
    }
    // Only reset on a sign-out (a token that went away), never on first launch
    // where there was never a session.
    if (hadToken.current) {
      hadToken.current = false;
      // Back to using the app as a guest, or to logging in if that has ended.
      trialDaysLeft().then(days => {
        if (navigationRef.isReady()) {
          navigationRef.reset({index: 0, routes: [{name: days > 0 ? 'Home' : 'Login'}]});
        }
      });
    }
  }, [token]);

  // Links the device to the account that signs in.
  useEffect(() => {
    if (token) {
      syncTrial(token);
    }
  }, [token]);

  // The free days can run out, or be changed by the admin, while the app is
  // open or in the background.
  const [wakes, setWakes] = useState(0);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        syncTrial().then(() => setWakes(count => count + 1));
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (restoring || token || !screen || SIGNED_OUT_SCREENS.includes(screen)) {
      return;
    }
    trialDaysLeft().then(days => {
      if (days === 0 && navigationRef.isReady()) {
        navigationRef.reset({index: 0, routes: [{name: 'Login'}]});
      }
    });
  }, [restoring, token, screen, wakes]);

  return (
    <>
      <ThemedStatusBar />
      <NavigationContainer
        key={settings.language}
        ref={navigationRef}
        initialState={lastState.current}
        onReady={readScreen}
        onStateChange={state => {
          lastState.current = state;
          readScreen();
        }}>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{
            headerShown: false,
            animation: 'fade',
          }}>
          <Stack.Screen name="Splash" component={SplashWrapper} />
          <Stack.Screen name="Welcome" component={WelcomeWrapper} />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="Home"
            component={HomeWrapper}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="NaamPreferences"
            component={NaamPreferencesScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="Category"
            component={CategoryScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="Subcategory"
            component={SubcategoryScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="Content"
            component={ContentScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="PoojaGuide"
            component={PoojaGuideScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="Saved"
            component={SavedScreen}
            options={{animation: 'slide_from_right'}}
          />
          {/* Settings > About & Legal */}
          <Stack.Screen
            name="About"
            component={AboutScreen}
            options={{animation: 'slide_from_right'}}
          />
          <Stack.Screen
            name="Help"
            component={HelpScreen}
            options={{animation: 'slide_from_right'}}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
};

const AppNavigator: React.FC = () => {
  return (
    <SettingsProvider>
      <ThemeProvider>
        {/* Outside ServerGate: an update is forced even with the server down. */}
        <UpdateGate />
        <ServerGate>
          <AuthProvider>
            <ToastProvider>
              <RootNavigator />
            </ToastProvider>
          </AuthProvider>
        </ServerGate>
      </ThemeProvider>
    </SettingsProvider>
  );
};

export default AppNavigator;
