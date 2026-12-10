// ---------------------------------------------------------------------------
// Change these two to recolour the app. Every light shade is made from them.
// ---------------------------------------------------------------------------

/** The app colour: buttons, highlights and section titles. */
export const PRIMARY = '#A30F12';

/** The light shade: cards, search boxes, the bottom bar and the like. */
export const SHADE = '#FFF8EB';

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

/** The cream, gold and maroon look of the devotional design. */
export const lightColors: ThemeColors = {
  primary: PRIMARY,
  secondary: SHADE,
  primaryTextColor: '#3A100C',
  secondaryTextColor: '#765A48',
  background: '#FDF6E9',
  surface: SHADE,
  // Deeper than a card, so a small button or field still shows on one.
  surfaceLight: '#F8EBD0',
  // The gold outline of cards and fields.
  border: '#EACD96',
  highlight: '#EFD9A9',
  tint: '#F8E7D2',
  heading: '#A66E1C',
  success: '#4CAF50',
  error: PRIMARY,
  warning: '#FFB74D',
};

/** For the few screens that do not follow the light and dark theme. */
export const Colors = lightColors;
