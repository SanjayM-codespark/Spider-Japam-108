import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import CustomText from '../CustomText/CustomText';
import InlineIcon from '../InlineIcon/InlineIcon';
import MarqueeText from '../MarqueeText/MarqueeText';
import {useTheme} from '../../context/ThemeContext';
import {goldPalette} from '../../theme/gold';
import {Fonts} from '../../theme/fonts';
import {LibraryContent} from '../../services/library';
import {t} from '../../i18n';
import {titleOf, noteOf} from '../../services/localized';

type Props = {
  content: LibraryContent;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
};

/** Trims a possibly missing field so it never renders as a blank line. */
const line = (value: string | null | undefined): string => (value ?? '').trim();

/**
 * One published entry as a card: title, deity, short description and a heart.
 *
 * The heart sits in its own Pressable so saving an entry does not also open it.
 */
const SacredContentCard: React.FC<Props> = ({
  content,
  isFavorite,
  onPress,
  onToggleFavorite,
}) => {
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);
  const s = styles(palette);
  const deity = line(noteOf(content, 'deity'));
  const description = line(noteOf(content, 'short_description'));

  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [s.card, pressed && s.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={titleOf(content)}>
      <View style={s.body}>
        <MarqueeText variant="subheading" color={palette.text} style={s.title}>
          {titleOf(content)}
        </MarqueeText>
        {deity ? (
          <CustomText
            variant="caption"
            color={palette.muted}
            numberOfLines={1}
            style={s.meta}>
            {deity}
          </CustomText>
        ) : null}
        {description ? (
          <CustomText variant="caption" color={palette.muted} numberOfLines={2}>
            {description}
          </CustomText>
        ) : null}
      </View>

      <Pressable
        onPress={onToggleFavorite}
        hitSlop={12}
        style={s.heart}
        accessibilityRole="button"
        accessibilityLabel={isFavorite ? t('Remove from saved') : t('Save this reading')}>
        <InlineIcon
          name={isFavorite ? 'heart' : 'heartOutline'}
          size={22}
          color={palette.accent}
        />
      </Pressable>
    </Pressable>
  );
};

const styles = (palette: import('../../theme/gold').GoldPalette) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: palette.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.border,
      paddingVertical: 12,
      paddingHorizontal: 18,
      marginHorizontal: 20,
      marginBottom: 12,
      elevation: 3,
      shadowColor: palette.icon,
      shadowOpacity: 0.18,
      shadowRadius: 8,
      shadowOffset: {width: 0, height: 3},
    },
    cardPressed: {
      opacity: 0.7,
    },
    body: {
      flex: 1,
      gap: 4,
    },
    title: {
      fontFamily: Fonts.bold,
      fontSize: 17,
    },
    meta: {
      marginBottom: 2,
    },
    heart: {
      padding: 4,
    },
  });

export default SacredContentCard;
