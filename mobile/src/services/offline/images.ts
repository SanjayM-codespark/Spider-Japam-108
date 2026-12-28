import type {ImageSourcePropType} from 'react-native';
import {assetUrl} from '../../config/apiConfig';
import {BUNDLED_IMAGES} from '../../assets/offline/images';

/** The copy shipped in the app when there is one, else the server's. */
export const imageSource = (path?: string | null): ImageSourcePropType | null => {
  if (path && BUNDLED_IMAGES[path]) {
    return BUNDLED_IMAGES[path];
  }
  const uri = assetUrl(path);
  return uri ? {uri} : null;
};
