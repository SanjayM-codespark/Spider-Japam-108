import React from 'react';
import {Image, StyleSheet, View} from 'react-native';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import CustomText from '../CustomText/CustomText';
import {Colors} from '../../theme/colors';
import {Fonts} from '../../theme/fonts';
import {t} from '../../i18n';

/** The outlined pill with the flame and the streak count. */
export const StreakPill: React.FC<{streak: number}> = ({streak}) => (
  <View style={styles.pill} accessibilityLabel={t('Streak: {0} days', [streak])}>
    <MaterialDesignIcons name="fire" size={18} color="#E0561B" />
    <CustomText style={styles.pillText}>{streak}</CustomText>
  </View>
);

/**
 * The top bar of the counter: the logo on the left and
 * whatever buttons the screen needs on the right.
 */
const BrandHeader: React.FC<{
  children?: React.ReactNode;
  onLayout?: React.ComponentProps<typeof View>['onLayout'];
}> = ({children, onLayout}) => (
  <View style={styles.bar} onLayout={onLayout}>
    <View style={styles.logoWrap}>
      <Image
        source={require('../../assets/japam108_logo_clear.png')}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="Japam108"
      />
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  logoWrap: {
    flex: 1,
  },
  logo: {
    height: 48,
    width: 163,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  pillText: {
    fontFamily: Fonts.bold,
  },
});

export default BrandHeader;
