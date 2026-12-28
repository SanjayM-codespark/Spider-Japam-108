import React, {useEffect} from 'react';
import {AppState, StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import {syncReminderNotifications} from './src/services/notifications';
import {syncNaamsOnLaunch} from './src/services/api';
import {syncWhenOnline} from './src/services/offline/sync';

function App() {
  useEffect(() => {
    syncReminderNotifications().catch(() => {});
    // Put the admin panel's naams into the database as early as possible so the
    // counter screen has one to show on a fresh install.
    syncNaamsOnLaunch();
    // With internet, fetch newer content; tried again each time the app returns.
    syncWhenOnline();
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') {
        syncWhenOnline();
      }
    });
    return () => appState?.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}

export default App;
