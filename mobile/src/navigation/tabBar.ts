import {ViewStyle} from 'react-native';
import {PRIMARY, lightColors} from '../theme/colors';
import {goldPalette} from '../theme/gold';

export const TAB_BAR_HEIGHT = 68;

/** Space between the bar and the sides of the screen. */
const SIDE_GAP = 16;

/** Space between the bar and the system navigation under it. */
const BOTTOM_GAP = 10;

/** How much of the bottom of a screen the floating bar covers. */
export const tabBarSpace = (insetBottom: number): number =>
  TAB_BAR_HEIGHT + BOTTOM_GAP + insetBottom;

/**
 * The floating tab bar: a cream pill with a gold outline that hovers above the
 * screen, as in the Sacred Library design. A screen that sets its own
 * tabBarStyle replaces the navigator's one entirely, so both build it from
 * here.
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
  paddingTop: 8,
  paddingBottom: 10,
  borderRadius: 30,
  backgroundColor,
  borderColor,
  borderWidth: 1.5,
  borderTopWidth: 1.5,
  borderTopColor: borderColor,
  elevation: 10,
  shadowColor: '#7A5A1E',
  shadowOpacity: 0.25,
  shadowRadius: 14,
  shadowOffset: {width: 0, height: 5},
});

/** The bar's colours, including those of its buttons. */
export const TAB_BAR_COLORS = {
  light: {
    background: goldPalette(false, lightColors).bar,
    border: goldPalette(false, lightColors).border,
    active: PRIMARY,
    inactive: goldPalette(false, lightColors).barInactive,
  },
  dark: {background: '#1A1A2E', border: '#2A2A4A', active: PRIMARY, inactive: '#B0B0B0'},
};
