import React from 'react';
import {Modal, Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import CustomText from '../CustomText/CustomText';
import InlineIcon from '../InlineIcon/InlineIcon';
import {useTheme} from '../../context/ThemeContext';
import type {ThemeColors} from '../../theme/colors';
import {Fonts} from '../../theme/fonts';
import {t, APP_LANGUAGES, AppLanguage} from '../../i18n';

type Props = {
  visible: boolean;
  value: AppLanguage;
  onSelect: (language: AppLanguage) => void;
  onClose: () => void;
};

/**
 * The language picker: one card per language, each with a letter of its script,
 * its own name, and its English name for whoever cannot read the script.
 */
const LanguageSheet: React.FC<Props> = ({visible, value, onSelect, onClose}) => {
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
  const s = styles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={s.backdrop}>
        {/* Tapping outside the sheet closes it. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel={t('Close popup')}
        />
        <View style={[s.sheet, {paddingBottom: 16 + insets.bottom}]}>
          <View style={s.handle} />
          <CustomText style={s.title}>{t('Language')}</CustomText>
          <CustomText variant="caption" color={colors.secondaryTextColor} style={s.subtitle}>
            {t('Choose the app language')}
          </CustomText>

          {APP_LANGUAGES.map(language => {
            const selected = language.code === value;
            return (
              <Pressable
                key={language.code}
                style={({pressed}) => [
                  s.option,
                  selected && s.optionSelected,
                  pressed && s.optionPressed,
                ]}
                onPress={() => {
                  onClose();
                  if (!selected) {
                    onSelect(language.code);
                  }
                }}
                accessibilityRole="radio"
                accessibilityState={{checked: selected}}
                accessibilityLabel={language.english}>
                <View style={[s.mark, selected && s.markSelected]}>
                  <CustomText style={[s.markText, selected && s.markTextSelected]}>
                    {language.mark}
                  </CustomText>
                </View>
                <View style={s.names}>
                  <CustomText color={colors.primaryTextColor} style={s.name}>
                    {language.label}
                  </CustomText>
                  <CustomText variant="caption" color={colors.secondaryTextColor}>
                    {language.code === 'en' ? t('Default') : language.english}
                  </CustomText>
                </View>
                <View style={[s.radio, selected && s.radioSelected]}>
                  {selected ? <InlineIcon name="check" size={14} color="#FFFFFF" /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Modal>
  );
};

const styles = (colors: ThemeColors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    handle: {
      alignSelf: 'center',
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      marginBottom: 16,
    },
    // The lines stretch: sized to their content, Android can drop the last word
    // of Indic text.
    title: {
      color: colors.heading,
      fontSize: 20,
      lineHeight: 28,
      fontFamily: Fonts.bold,
      alignSelf: 'stretch',
    },
    subtitle: {
      alignSelf: 'stretch',
      marginBottom: 14,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: colors.border,
      marginBottom: 10,
    },
    optionSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.surfaceLight,
    },
    optionPressed: {
      opacity: 0.7,
    },
    mark: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surfaceLight,
      borderWidth: 1,
      borderColor: colors.border,
    },
    markSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    markText: {
      color: colors.heading,
      fontSize: 17,
      lineHeight: 24,
      alignSelf: 'stretch',
      textAlign: 'center',
    },
    markTextSelected: {
      color: '#FFFFFF',
    },
    names: {
      flex: 1,
    },
    name: {
      fontSize: 16,
      lineHeight: 23,
      fontFamily: Fonts.semiBold,
    },
    radio: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
  });

export default LanguageSheet;
