import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import CustomText from '../CustomText/CustomText';
import {useTheme} from '../../context/ThemeContext';
import {TITLE_FONT, goldPalette} from '../../theme/gold';

type Props = {
  /** Shown next to the back arrow, e.g. the category or content name. */
  title: string;
  onBack: () => void;
};

/**
 * The `<  Name  (lotus)` bar at the top of the category and content screens: a
 * gold serif title, as on the Sacred Library screen.
 *
 * The app hides the native header everywhere, so each screen draws its own.
 */
const LibraryHeader: React.FC<Props> = ({title, onBack}) => {
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={onBack}
        style={styles.back}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Go back">
        <MaterialDesignIcons name="chevron-left" size={32} color={palette.icon} />
      </Pressable>
      <CustomText
        color={palette.title}
        numberOfLines={1}
        style={styles.title}>
        {title}
      </CustomText>
      <MaterialDesignIcons name="flower-outline" size={26} color={palette.title} />
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  back: {
    padding: 2,
  },
  title: {
    flexShrink: 1,
    fontFamily: TITLE_FONT,
    fontWeight: '700',
    fontSize: 26,
    lineHeight: 34,
  },
});

export default LibraryHeader;
