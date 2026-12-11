import {useEffect, useState} from 'react';
import {AppState} from 'react-native';
import {useSettings} from '../context/SettingsContext';
import {LIBRARY_SCREENS, setLibraryMusic} from '../services/libraryMusic';

/**
 * Plays the flute while a library screen is showing and the app is in front,
 * unless it is switched off in Settings.
 */
export default function useLibraryMusic(screen: string | undefined) {
  const [inFront, setInFront] = useState(true);
  const enabled = useSettings().settings.libraryMusic;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state =>
      setInFront(state === 'active'),
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    setLibraryMusic(
      enabled && inFront && LIBRARY_SCREENS.includes(screen ?? ''),
    );
  }, [screen, inFront, enabled]);
}
