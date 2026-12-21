import React, {useEffect, useState} from 'react';
import {Image, Pressable, StyleSheet, View} from 'react-native';
import CustomText from '../CustomText/CustomText';
import MarqueeText from '../MarqueeText/MarqueeText';
import {useTheme} from '../../context/ThemeContext';
import {assetUrl} from '../../config/apiConfig';
import {Fonts} from '../../theme/fonts';
import {GoldPalette, goldPalette} from '../../theme/gold';

type Props = {
  name: string;
  /** Path the server sent for the picture; may be empty. */
  imageUrl: string | null | undefined;
  /** Shown instead of a picture when there is none or it fails to load. */
  letter: string;
  /** A second line under the name, e.g. "142 Tracks". */
  subtitle?: string;
  onPress: () => void;
};

/**
 * A gold-edged card: the picture sits inside a thin cream frame with the name
 * centred below it. Used for categories and subcategories so both grids look
 * the same.
 *
 * If the picture file is missing the server answers with an HTML error page
 * rather than a 404 image, so `onError` swaps in the letter instead of leaving
 * an empty box.
 */
const GoldTile: React.FC<Props> = ({name, imageUrl, letter, subtitle, onPress}) => {
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);
  const s = styles(palette);
  const [imageFailed, setImageFailed] = useState(false);

  const image = assetUrl(imageUrl);
  const showImage = Boolean(image) && !imageFailed;

  // A tile is reused when the same item is refreshed, so a picture that failed
  // once would stay a placeholder forever. Reset when the URL changes.
  useEffect(() => {
    setImageFailed(false);
  }, [image]);

  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [s.tile, pressed && s.pressed]}
      accessibilityRole="button"
      accessibilityLabel={name}>
      {showImage ? (
        <Image
          source={{uri: image as string}}
          style={s.image}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <View style={s.placeholder}>
          <CustomText variant="heading" color={palette.muted}>
            {letter}
          </CustomText>
        </View>
      )}
      <View style={s.label}>
        <MarqueeText color={palette.text} style={s.name} centered>
          {name}
        </MarqueeText>
        {subtitle ? (
          <CustomText color={palette.muted} style={s.count}>
            {subtitle}
          </CustomText>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = (palette: GoldPalette) =>
  StyleSheet.create({
    tile: {
      flex: 1,
      // A lone tile in a two column row would otherwise stretch across it.
      maxWidth: '48.5%',
      backgroundColor: palette.cardLabel,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.border,
      padding: 4,
      marginBottom: 14,
      elevation: 3,
      shadowColor: palette.icon,
      shadowOpacity: 0.25,
      shadowRadius: 6,
      shadowOffset: {width: 0, height: 3},
    },
    pressed: {
      opacity: 0.75,
    },
    image: {
      width: '100%',
      aspectRatio: 1.2,
      borderRadius: 12,
    },
    placeholder: {
      aspectRatio: 1.2,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.card,
    },
    label: {
      paddingHorizontal: 6,
      paddingVertical: 6,
      minHeight: 38,
      // Fill the rest of the tile: in a two column row both tiles are as tall as
      // the taller one, so a one-line name must stretch instead of leaving a gap.
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: {
      fontSize: 15,
      lineHeight: 20,
      fontFamily: Fonts.bold,
      textAlign: 'center',
    },
    count: {
      fontSize: 12,
      lineHeight: 17,
      fontFamily: Fonts.medium,
      textAlign: 'center',
      // Sized to its content, Android drops the last word of an Indic count:
      // it measures with Montserrat and draws with the system font.
      alignSelf: 'stretch',
    },
  });

export default GoldTile;
