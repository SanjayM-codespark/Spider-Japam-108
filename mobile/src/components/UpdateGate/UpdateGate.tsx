import React, {useCallback, useEffect, useState} from 'react';
import {AppState, Modal, StyleSheet, TouchableOpacity, View} from 'react-native';
import CustomText from '../CustomText/CustomText';
import {useTheme} from '../../context/ThemeContext';
import {checkForUpdate, openStorePage} from '../../services/appUpdate';
import {Fonts} from '../../theme/fonts';
import {ThemeColors} from '../../theme/colors';
import {t} from '../../i18n';

/**
 * Forces an update when the App Store or Google Play has a newer version.
 *
 * Only this dialog is shown, and it cannot be dismissed. Update opens the app's
 * store page, where the new version is installed.
 */
const UpdateGate: React.FC = () => {
  const {colors} = useTheme();
  const s = styles(colors);
  const [required, setRequired] = useState(false);

  const check = useCallback(async () => {
    try {
      setRequired((await checkForUpdate()) !== 'none');
    } catch {
      // The store could not say, so whatever was last known still stands.
    }
  }, []);

  useEffect(() => {
    check();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        check();
      }
    });
    return () => subscription.remove();
  }, [check]);

  if (!required) {
    return null;
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => {}}>
      <View style={s.overlay}>
        <View style={s.box}>
          <CustomText variant="subheading" style={s.title}>
            {t('Update required')}
          </CustomText>
          <CustomText
            variant="body"
            color={colors.secondaryTextColor}
            style={s.message}>
            {t('A new version of Japam108 is available. Please update to keep using the app.')}
          </CustomText>
          <TouchableOpacity
            style={s.button}
            onPress={() => {
              openStorePage().catch(() => {});
            }}
            activeOpacity={0.7}
            accessibilityRole="button">
            <CustomText variant="body" color={colors.background}>
              {t('Update')}
            </CustomText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = (colors: ThemeColors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    box: {
      backgroundColor: colors.background,
      borderRadius: 20,
      padding: 24,
    },
    title: {
      fontFamily: Fonts.bold,
    },
    message: {
      marginTop: 12,
      lineHeight: 22,
    },
    button: {
      marginTop: 24,
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: 'center',
      backgroundColor: colors.primary,
    },
  });

export default UpdateGate;
