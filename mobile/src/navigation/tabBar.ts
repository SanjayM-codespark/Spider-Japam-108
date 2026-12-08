import {ViewStyle} from 'react-native';
import {PRIMARY, lightColors} from '../theme/colors';

export const TAB_BAR_HEIGHT = 62;

/** Space between the bar and the sides of the screen. */
const SIDE_GAP = 16;

/** Space between the bar and the system navigation under it. */
const BOTTOM_GAP = 10;

/** How much of the bottom of a screen the floating bar covers. */
export const tabBarSpace = (insetBottom: number): number =>
  TAB_BAR_HEIGHT + BOTTOM_GAP + insetBottom;

/**
 * The floating tab bar. A screen that sets its own tabBarStyle replaces the
 * navigator's one entirely, so both build it from here.
 */
export const floatingTabBarStyle = (
  insetBottom: number,
  backgroundColor: string,
  borderColor: string,
): ViewStyle => ({
  position: 'absolute',
  // start/end rather than left/right, which the library's own style would beat.
  start: SIDE_GAP,
  end: SIDE_GAP,
  bottom: insetBottom + BOTTOM_GAP,
  height: TAB_BAR_HEIGHT,
  paddingTop: 7,
  paddingBottom: 7,
  borderRadius: TAB_BAR_HEIGHT / 2,
  backgroundColor,
  borderColor,
  borderWidth: 1,
  borderTopWidth: 1,
  borderTopColor: borderColor,
  elevation: 8,
  shadowColor: '#000000',
  shadowOpacity: 0.12,
  shadowRadius: 12,
  shadowOffset: {width: 0, height: 4},
});

/** The bar's colours, including those of its buttons. */
export const TAB_BAR_COLORS = {
  light: {
    background: lightColors.surface,
    border: lightColors.border,
    active: PRIMARY,
    inactive: lightColors.secondaryTextColor,
  },
  dark: {background: '#1A1A2E', border: '#2A2A4A', active: PRIMARY, inactive: '#B0B0B0'},
};
