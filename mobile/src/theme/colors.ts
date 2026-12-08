// ---------------------------------------------------------------------------
// Change these two to recolour the app. Every light shade is made from them.
// ---------------------------------------------------------------------------

/** The app colour: buttons, highlights and section titles. */
export const PRIMARY = '#c61e1d';

/** The light shade: cards, search boxes, the bottom bar and the like. */
export const SHADE = '#fcfafa';

export interface ThemeColors {
  primary: string;
  secondary: string;
  primaryTextColor: string;
  secondaryTextColor: string;
  background: string;
  surface: string;
  surfaceLight: string;
  border: string;
  success: string;
  error: string;
  warning: string;
  /** Section headings. */
  heading: string;
  /** A mid shade, such as a bead count badge or an idle chart bar. */
  highlight: string;
  /** Background of the selected item. */
  tint: string;
}

export const darkColors: ThemeColors = {
  primary: PRIMARY,
  secondary: '#1A1A2E',
  primaryTextColor: '#FFFFFF',
  secondaryTextColor: '#B0B0B0',
  background: '#0F0F23',
  surface: '#1A1A2E',
  surfaceLight: '#252542',
  border: '#2A2A4A',
  success: '#4CAF50',
  error: PRIMARY,
  warning: '#FFB74D',
  heading: '#D4AC5A',
  highlight: '#2F2B45',
  tint: '#33202F',
};

/** Mix two #RRGGBB colours; `amount` is how much of `other` to take. */
const mix = (base: string, other: string, amount: number): string =>
  '#' +
  [1, 3, 5]
    .map(i => {
      const from = parseInt(base.slice(i, i + 2), 16);
      const to = parseInt(other.slice(i, i + 2), 16);
      return Math.round(from + (to - from) * amount)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')
    .toUpperCase();

export const lightColors: ThemeColors = {
  primary: PRIMARY,
  secondary: SHADE,
  primaryTextColor: '#1A1A2E',
  secondaryTextColor: '#6B6B8D',
  background: '#FFFFFF',
  surface: SHADE,
  // Paler, so a small button or field still shows on a card.
  surfaceLight: mix(SHADE, '#FFFFFF', 0.45),
  // Deeper, so lines, badges and the selected item still show on a card.
  border: mix(SHADE, PRIMARY, 0.1),
  highlight: mix(SHADE, PRIMARY, 0.14),
  tint: mix(SHADE, PRIMARY, 0.1),
  heading: PRIMARY,
  success: '#4CAF50',
  error: PRIMARY,
  warning: '#FFB74D',
};

/** For the few screens that do not follow the light and dark theme. */
export const Colors = lightColors;
