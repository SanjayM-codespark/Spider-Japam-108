import React, {useEffect, useState} from 'react';
import {Keyboard, Pressable, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {useTheme} from '../../context/ThemeContext';
import {goldPalette} from '../../theme/gold';
import {Fonts} from '../../theme/fonts';
import type {TabParamList} from '../../navigation/types';
import {t} from '../../i18n';

type IconName = React.ComponentProps<typeof MaterialDesignIcons>['name'];

export type TabName = keyof TabParamList;

const BAR_HEIGHT = 66;
/** Space between the bar and the sides and foot of the screen. */
const SIDE_GAP = 14;
const BOTTOM_GAP = 8;

/**
 * How much of the foot of a screen the floating bar covers. A screen pads its
 * content by this much so the last of it can be scrolled clear of the bar.
 */
export const useTabBarSpace = (): number =>
  BAR_HEIGHT + BOTTOM_GAP + useSafeAreaInsets().bottom;

const TABS: {name: TabName; label: string; active: IconName; inactive: IconName}[] = [
  {name: 'Counter', label: 'Counter', active: 'om', inactive: 'om'},
  {name: 'Report', label: 'Reports', active: 'chart-box', inactive: 'chart-box-outline'},
  {
    name: 'Library',
    label: 'Sacred Library',
    active: 'book-open-variant',
    inactive: 'book-open-variant-outline',
  },
  {
    name: 'Panchangam',
    label: 'Panchangam',
    active: 'calendar-month',
    inactive: 'calendar-month-outline',
  },
  {name: 'Settings', label: 'Settings', active: 'cog', inactive: 'cog-outline'},
];

type Props = {
  active: TabName;
  onSelect: (name: TabName) => void;
  /** Overrides the cream fill, for the counter's colour themes. */
  backgroundColor?: string;
};

/**
 * The pill floating at the foot of the screen: five gold buttons, the selected
 * one in maroon. The tab navigator draws it, and so do the library pages that sit
 * above the tabs, so both look the same.
 */
const AppTabBar: React.FC<Props> = ({active, onSelect, backgroundColor}) => {
  const insets = useSafeAreaInsets();
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // The keyboard would otherwise push the bar up over the content.
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (keyboardOpen) {
    return null;
  }

  return (
    <View
      style={[
        styles.bar,
        {
          bottom: insets.bottom + BOTTOM_GAP,
          backgroundColor: backgroundColor ?? palette.bar,
          borderColor: palette.border,
        },
      ]}>
      {TABS.map(tab => {
        const focused = tab.name === active;
        const color = focused ? palette.accent : palette.barInactive;
        return (
          <Pressable
            key={tab.name}
            // The longest name needs more room, or it is cut off in bold.
            style={[styles.tab, (tab.name === 'Library' || tab.name === 'Panchangam') && styles.wideTab]}
            onPress={() => onSelect(tab.name)}
            accessibilityRole="tab"
            accessibilityState={{selected: focused}}
            accessibilityLabel={t(tab.label)}>
            <MaterialDesignIcons
              name={focused ? tab.active : tab.inactive}
              size={28}
              color={color}
            />
            <Text
              style={[styles.label, {color}, focused && styles.labelActive]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}>
              {t(tab.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    start: SIDE_GAP,
    end: SIDE_GAP,
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderRadius: BAR_HEIGHT / 2,
    elevation: 12,
    shadowColor: '#7A5A1E',
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 5},
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  wideTab: {
    flex: 1.4,
  },
  label: {
    fontFamily: Fonts.medium,
    fontSize: 11,
  },
  labelActive: {
    fontFamily: Fonts.bold,
  },
});

export default AppTabBar;
