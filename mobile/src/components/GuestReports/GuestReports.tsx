import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import CustomText from '../CustomText/CustomText';
import {Lotus} from '../GoldDecor/GoldDecor';
import {useTheme} from '../../context/ThemeContext';
import {RootStackParamList} from '../../navigation/types';
import {t} from '../../i18n';

/** What the Reports tab shows until someone logs in. */
const GuestReports: React.FC = () => {
  const {colors} = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={[styles.screen, {backgroundColor: colors.background}]}>
      <Lotus width={64} />
      <CustomText variant="heading" color={colors.heading} style={styles.text}>
        {t('Reports')}
      </CustomText>
      <CustomText variant="body" color={colors.secondaryTextColor} style={styles.text}>
        {t('Log in to see your reports.')}
      </CustomText>
      <TouchableOpacity
        style={[styles.button, {backgroundColor: colors.primary}]}
        onPress={() => navigation.navigate('Login')}
        accessibilityRole="button">
        <CustomText variant="subheading" color="#FFFFFF" style={styles.text}>
          {t('Log In')}
        </CustomText>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  // Stretched: sized to its content, Android can cut off Indic text.
  text: {
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  button: {
    alignSelf: 'stretch',
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
});

export default GuestReports;
