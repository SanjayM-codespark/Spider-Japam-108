/**
 * @format
 */

const mockSound = {
  play: jest.fn(),
  pause: jest.fn(),
  setVolume: jest.fn(),
  setNumberOfLoops: jest.fn(),
};
let mockLoaded: (error: unknown) => void;

jest.mock('react-native-sound', () => {
  const Sound = jest.fn((_file, _base, done) => {
    mockLoaded = done;
    return mockSound;
  });
  return {__esModule: true, default: Object.assign(Sound, {setCategory: jest.fn()})};
});

import Sound from 'react-native-sound';
import {setLibraryMusic} from '../src/services/libraryMusic';

it('loads once, pauses on leaving and resumes on return', () => {
  setLibraryMusic(true);
  // Left before the file finished loading: it must stay silent.
  setLibraryMusic(false);
  mockLoaded(null);
  expect(mockSound.play).not.toHaveBeenCalled();

  setLibraryMusic(true);
  setLibraryMusic(true);
  expect(mockSound.play).toHaveBeenCalledTimes(1);

  setLibraryMusic(false);
  expect(mockSound.pause).toHaveBeenCalledTimes(1);

  setLibraryMusic(true);
  expect(mockSound.play).toHaveBeenCalledTimes(2);
  expect(Sound).toHaveBeenCalledTimes(1);
});
