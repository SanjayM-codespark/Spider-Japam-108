import React from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {useTheme} from '../../context/ThemeContext';
import {goldPalette} from '../../theme/gold';
import {Fonts} from '../../theme/fonts';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

/**
 * The search field of the library screens: a cream box with a gold outline and
 * a soft shadow, as in the Sacred Library design.
 *
 * Built here rather than reusing CustomInput because that one pins the light
 * palette, so it would not follow the dark theme.
 */
const LibrarySearchBar: React.FC<Props> = ({value, onChangeText, placeholder}) => {
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);
  const s = styles(palette);

  return (
    <View style={s.wrap}>
      <MaterialDesignIcons name="magnify" size={24} color={palette.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        style={s.input}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
    </View>
  );
};

const styles = (palette: ReturnType<typeof goldPalette>) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: palette.card,
      borderRadius: 18,
      borderWidth: 1.5,
      borderColor: palette.border,
      paddingHorizontal: 16,
      marginHorizontal: 20,
      marginBottom: 18,
      elevation: 3,
      shadowColor: palette.icon,
      shadowOpacity: 0.18,
      shadowRadius: 8,
      shadowOffset: {width: 0, height: 3},
    },
    input: {
      flex: 1,
      paddingVertical: 14,
      fontSize: 15,
      fontFamily: Fonts.regular,
      color: palette.text,
    },
  });

export default LibrarySearchBar;
