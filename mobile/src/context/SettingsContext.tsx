import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import {getSetting, setSetting} from '../database/database';
import {playAmbientTone, stopAmbientTone} from '../services/sound';
import {AppLanguage, isAppLanguage, setCurrentLanguage} from '../i18n';

export interface Settings {
  hideNaam: boolean;
  playMusic: boolean;
  /** The flute on the Sacred Library screens. */
  libraryMusic: boolean;
  blockout: boolean;
  backgroundImage: string | null;
  themeColor: string | null;
  /** The language of the app's own text. */
  language: AppLanguage;
}

export type SettingsKey = keyof Settings;

const DEFAULT_SETTINGS: Settings = {
  hideNaam: false,
  playMusic: false,
  libraryMusic: true,
  blockout: false,
  backgroundImage: null,
  themeColor: null,
  language: 'en',
};

const SETTING_KEYS: Record<SettingsKey, string> = {
  hideNaam: 'hide_naam',
  playMusic: 'play_music',
  libraryMusic: 'library_music',
  blockout: 'blockout',
  backgroundImage: 'background_image',
  themeColor: 'theme_color',
  language: 'app_language',
};

interface SettingsContextValue {
  settings: Settings;
  set: (key: SettingsKey, value: Settings[SettingsKey]) => void;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  set: () => {},
});

export const SettingsProvider: React.FC<{children: ReactNode}> = ({children}) => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const load = async () => {
      const read = async (
        key: SettingsKey,
      ): Promise<Settings[SettingsKey]> => {
        const value = await getSetting(SETTING_KEYS[key]);
        if (key === 'backgroundImage' || key === 'themeColor') {
          return value ? value : null;
        }
        if (key === 'language') {
          return isAppLanguage(value) ? value : 'en';
        }
        // On until it is switched off, so nothing saved means on.
        if (key === 'libraryMusic') {
          return value !== '0';
        }
        return value === '1';
      };
      const values = await Promise.all([
          read('hideNaam'),
          read('playMusic'),
          read('blockout'),
          read('backgroundImage'),
          read('themeColor'),
          read('libraryMusic'),
          read('language'),
        ]);
      setSettings({
        hideNaam: values[0] as boolean,
        playMusic: values[1] as boolean,
        blockout: values[2] as boolean,
        backgroundImage: values[3] as string | null,
        themeColor: values[4] as string | null,
        libraryMusic: values[5] as boolean,
        language: values[6] as AppLanguage,
      });
    };
    load();
  }, []);

  const set = useCallback(
    (key: SettingsKey, value: Settings[SettingsKey]) => {
      setSettings(prev => ({...prev, [key]: value}));
      const stringValue =
        typeof value === 'boolean' ? (value ? '1' : '0') : value ? String(value) : '';
      setSetting(SETTING_KEYS[key], stringValue);
    },
    [],
  );

  useEffect(() => {
    if (settings.playMusic) {
      playAmbientTone();
    } else {
      stopAmbientTone();
    }
  }, [settings.playMusic]);

  // Before the children draw, so every t() below reads the new language.
  setCurrentLanguage(settings.language);

  return (
    <SettingsContext.Provider value={{settings, set}}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);