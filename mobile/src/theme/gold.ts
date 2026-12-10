import {PRIMARY, ThemeColors} from './colors';

/**
 * The extra colour roles of the cream and gold design that ThemeColors has no
 * name for. In dark mode everything falls back to the dark theme.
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
  screen: '#FDF6E9',
  title: '#A66E1C',
  border: '#EACD96',
  card: '#FFF8EB',
  cardLabel: '#FFF6E5',
  text: '#3A100C',
  muted: '#765A48',
  icon: '#A66E1C',
  accent: PRIMARY,
  bar: '#FEF8EC',
  barInactive: '#8F6530',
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
