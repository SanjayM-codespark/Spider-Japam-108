import React, {useEffect, useRef} from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import CustomText from '../../components/CustomText/CustomText';
import {useTheme} from '../../context/ThemeContext';
import {t} from '../../i18n';

interface SplashScreenProps {
  onFinish?: () => void;
  /** Shows a spinner and stays up until the caller takes it down. */
  loading?: boolean;
}

// The splash can follow its own loading state, so the logo animates only once.
let shown = false;

const SplashScreen: React.FC<SplashScreenProps> = ({onFinish, loading}) => {
  const {colors} = useTheme();
  const fadeAnim = useRef(new Animated.Value(shown ? 1 : 0)).current;
  const scaleAnim = useRef(new Animated.Value(shown ? 1 : 0.5)).current;

  useEffect(() => {
    shown = true;
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    if (!onFinish) {
      return;
    }
    const timer = setTimeout(onFinish, 2500);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, onFinish]);

  const s = styles(colors);

  return (
    <SafeAreaView style={s.safeArea}>
      <View style={s.container}>
        <Animated.View
          style={[
            
            s.logoContainer,
            {opacity: fadeAnim, transform: [{scale: scaleAnim}]},
          ]}>
          {/* <View style={s.logoCircle}>
            <CustomText variant="heading" color={colors.primary}>
              ॐ
            </CustomText>
          </View> */}
          <Image source={require("../../assets/spiderjapam.png")} style={s.logoImage} resizeMode="contain" />
        </Animated.View>

        <Animated.View style={{opacity: fadeAnim}}>
          <CustomText variant="heading" style={s.title}>
            Japam108
          </CustomText>
          <CustomText
            variant="body"
            color={colors.secondaryTextColor}
            style={s.subtitle}>
            {t('Count your mantras with devotion')}
          </CustomText>
        </Animated.View>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : null}
      </View>
    </SafeAreaView>
  );
};

const styles = (colors: import('../../theme/colors').ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
  container: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: colors.background,
  gap: 8, // was 24
},
logoContainer: {
  marginBottom: 0, // was 16
},
    logoCircle: {
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: colors.surfaceLight,
      borderWidth: 2,
      borderColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoImage: {
  width: 80,
  height: 80,
},
    title: {
      textAlign: 'center',
    },
    subtitle: {
      textAlign: 'center',
      marginTop: 8,
    },
  });

export default SplashScreen;