import Sound from 'react-native-sound';

/** The screens the Sacred Library music plays on: its tab and the pages under it. */
export const LIBRARY_SCREENS = [
  'Library',
  'Category',
  'Subcategory',
  'Content',
  'Saved',
];

/** How loud the flute is, from 0 (silent) to 1 (full). */
const MUSIC_VOLUME = 0.03;

let music: Sound | null = null;
let loading = false;
// What was asked for last. Loading takes a moment, and the tab can change
// before it finishes.
let wanted = false;

/**
 * Plays or pauses the flute. It carries on across library pages and, after a
 * pause, from where it left off.
 */
export const setLibraryMusic = (on: boolean): void => {
  if (on === wanted) {
    return;
  }
  wanted = on;

  if (music) {
    if (on) {
      music.play();
    } else {
      music.pause();
    }
    return;
  }
  if (!on || loading) {
    return;
  }
  loading = true;

  Sound.setCategory('Playback');
  const sound = new Sound('library_flute.mp3', Sound.MAIN_BUNDLE, error => {
    loading = false;
    if (error) {
      return;
    }
    sound.setNumberOfLoops(-1);
    sound.setVolume(MUSIC_VOLUME);
    music = sound;
    if (wanted) {
      sound.play();
    }
  });
};
