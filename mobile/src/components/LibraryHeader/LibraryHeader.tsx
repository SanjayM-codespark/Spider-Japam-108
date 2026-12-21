import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import CustomText from '../CustomText/CustomText';
import {Lotus} from '../GoldDecor/GoldDecor';
import MarqueeText from '../MarqueeText/MarqueeText';
import {useTheme} from '../../context/ThemeContext';
import {goldPalette} from '../../theme/gold';
import {Fonts} from '../../theme/fonts';
import {t} from '../../i18n';

type Props = {
  /** Shown next to the back arrow, e.g. the category or content name. */
  title: string;
  onBack: () => void;
  /** The title of a single reading: maroon, with no lotus after it. */
  reading?: boolean;
};

/**
 * The `<  Name  (lotus)` bar at the top of the category and content screens: a
 * gold serif title, as on the Sacred Library screen.
 *
 * The app hides the native header everywhere, so each screen draws its own.
 */
const LibraryHeader: React.FC<Props> = ({title, onBack, reading}) => {
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={onBack}
        style={styles.back}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={t('Go back')}>
        <MaterialDesignIcons name="chevron-left" size={32} color={palette.icon} />
      </Pressable>
      {reading ? (
        // A long title scrolls sideways instead of being cut off.
        <MarqueeText
          color={palette.text}
          style={[styles.title, styles.readingTitle]}
          containerStyle={styles.marquee}>
          {title}
        </MarqueeText>
      ) : (
        <>
          <CustomText
            color={palette.title}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            // Android drops the last word of an Indic title sized to its
            // text, so those take the whole row.
            style={[styles.title, /[\u0900-\u0D7F]/.test(title) && styles.wide]}>
            {title}
          </CustomText>
          <Lotus width={34} />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  back: {
    padding: 2,
  },
  title: {
    flexShrink: 1,
    fontFamily: Fonts.bold,
    fontSize: 25,
    lineHeight: 34,
  },
  wide: {
    flex: 1,
  },
  readingTitle: {
    fontSize: 20,
  },
  marquee: {
    flex: 1,
  },
});

export default LibraryHeader;
