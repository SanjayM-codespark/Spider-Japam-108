import React from 'react';
import {View, StyleSheet, Modal, TouchableOpacity} from 'react-native';
import CustomText from '../CustomText/CustomText';
import {useTheme} from '../../context/ThemeContext';
import {Fonts} from '../../theme/fonts';
import {ThemeColors} from '../../theme/colors';
import {t} from '../../i18n';

interface AlarmPermissionModalProps {
  visible: boolean;
  onOpenSettings: () => void;
}

const AlarmPermissionModal: React.FC<AlarmPermissionModalProps> = ({
  visible,
  onOpenSettings,
}) => {
  const {colors} = useTheme();
  const s = styles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={() => {}}>
      <View style={s.modalOverlay}>
        <View style={s.modalContainer}>
          <CustomText variant='subheading' style={s.modalTitle}>
            {t('Enable alarm delivery')}
          </CustomText>
          <CustomText
            variant='body'
            color={colors.secondaryTextColor}
            style={s.modalMessage}>
            {t("Japam108 needs 'Alarms & reminders' to deliver your chanting reminders on time. Tap Open Settings, turn it on, then come back to the app.")}
          </CustomText>
          <TouchableOpacity
            style={s.button}
            onPress={onOpenSettings}
            activeOpacity={0.7}
            accessibilityRole="button">
            <CustomText variant='body' color={colors.background}>
              {t('Open Settings')}
            </CustomText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = (colors: ThemeColors) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    modalContainer: {
      width: '100%',
      backgroundColor: colors.background,
      borderRadius: 20,
      padding: 24,
    },
    modalTitle: {
      fontFamily: Fonts.bold,
    },
    modalMessage: {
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

export default AlarmPermissionModal;

