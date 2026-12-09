import {Platform} from 'react-native';
import {PRIMARY, ThemeColors} from './colors';

/**
 * The cream and gold look of the Sacred Library design.
 *
 * Kept apart from the app-wide theme on purpose: this branch tries the design
 * on the screens in the mock-up first, and the other screens keep their colours
 * until it is agreed. In dark mode everything falls back to the dark theme.
 */
export interface GoldPalette {
  /** Screen background. */
  screen: string;
  /** Big page title, in gold. */
  title: string;
  /** The gold outline of cards and the search field. */
  border: string;
  /** Card and search field fill. */
  card: string;
  /** The text strip at the bottom of a card. */
  cardLabel: string;
  /** Main text: headings and card names. */
  text: string;
  /** Secondary text: counts, placeholders. */
  muted: string;
  /** Header and search icons. */
  icon: string;
  /** The selected tab and other accents. */
  accent: string;
  /** Bottom bar fill and its inactive buttons. */
  bar: string;
  barInactive: string;
}

export const LIGHT: GoldPalette = {
  screen: '#FBF6EC',
  title: '#A9822F',
  border: '#DDBE7A',
  card: '#FFFCF6',
  cardLabel: '#FBF7F0',
  text: '#3B2A1A',
  muted: '#7B6B5A',
  icon: '#9A7B3F',
  accent: PRIMARY,
  bar: '#FBF6EC',
  barInactive: '#9B8A74',
};

export const goldPalette = (isDark: boolean, colors: ThemeColors): GoldPalette =>
  isDark
    ? {
        screen: colors.background,
        title: colors.heading,
        border: colors.border,
        card: colors.surface,
        cardLabel: colors.surface,
        text: colors.primaryTextColor,
        muted: colors.secondaryTextColor,
        icon: colors.secondaryTextColor,
        accent: PRIMARY,
        bar: '#1A1A2E',
        barInactive: '#B0B0B0',
      }
    : LIGHT;

/**
 * The app theme with the cream and gold values swapped in, for screens whose
 * styles already read their colours from a ThemeColors object. In dark mode the
 * theme is returned as it is.
 */
export const goldColors = (isDark: boolean, colors: ThemeColors): ThemeColors =>
  isDark
    ? colors
    : {
        ...colors,
        background: LIGHT.screen,
        surface: LIGHT.card,
        surfaceLight: '#F6EAD0',
        border: LIGHT.border,
        primaryTextColor: LIGHT.text,
        secondaryTextColor: LIGHT.muted,
        heading: LIGHT.title,
        highlight: '#EBD7A8',
      };

/**
 * The serif face of the page title. No font file is bundled for it, so each
 * platform uses its own serif.
 */
export const TITLE_FONT = Platform.select({ios: 'Georgia', default: 'serif'});
