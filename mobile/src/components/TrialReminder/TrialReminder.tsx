import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Animated, AppState, Easing, Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import CustomText from '../CustomText/CustomText';
import {useTheme} from '../../context/ThemeContext';
import {Fonts} from '../../theme/fonts';
import {ThemeColors} from '../../theme/colors';
import {useAuth} from '../../context/AuthContext';
import {getSetting, setSetting} from '../../database/database';
import {syncTrial, trialDaysLeft} from '../../services/trial';
import {onReminderRequest, takeReminderRequest} from '../../services/reminderRequest';
import {RootStackParamList} from '../../navigation/types';
import {t} from '../../i18n';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const REMINDED_KEY = 'trial_reminded_at';

/**
 * Once a week, and when the admin asks, tells someone who is not logged in how
 * many free days are left, in a banner that slides down from the top and leaves the screen usable.
 */
const TrialReminder: React.FC = () => {
  const {token} = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [daysLeft, setDaysLeft] = useState(0);
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
  // 0 is hidden above the screen, 1 is fully in view.
  const slide = useRef(new Animated.Value(0)).current;
  const [height, setHeight] = useState(0);
  const visible = !token && daysLeft > 0;

  const showAsked = useCallback(async () => {
    if (!takeReminderRequest() || token) {
      return;
    }
    await setSetting(REMINDED_KEY, String(Date.now()));
    setDaysLeft(await trialDaysLeft());
    // Lets the server know it was shown, so it is not repeated on the next open.
    await syncTrial();
    takeReminderRequest();
  }, [token]);

  useEffect(() => {
    showAsked().catch(() => {});
    return onReminderRequest(() => {
      showAsked().catch(() => {});
    });
  }, [showAsked]);

  const check = useCallback(async () => {
    if (token) {
      return;
    }
    const last = Number(await getSetting(REMINDED_KEY));
    // The first week is not interrupted; the count starts from the first open.
    if (last && Date.now() - last < WEEK_MS) {
      return;
    }
    await setSetting(REMINDED_KEY, String(Date.now()));
    if (last) {
      setDaysLeft(await trialDaysLeft());
    }
  }, [token]);

  useEffect(() => {
    check().catch(() => {});
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        check().catch(() => {});
      }
    });
    return () => subscription.remove();
  }, [check]);

  useEffect(() => {
    if (visible && height) {
      Animated.timing(slide, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, height, slide]);

  // Slides back up before it is removed.
  const close = (then?: () => void) => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 250,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setDaysLeft(0);
      then?.();
    });
  };

  if (!visible) {
    return null;
  }

  const s = styles(colors);
  const translateY = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [-(height || 400), 0],
  });

  return (
    <Animated.View
      onLayout={event => setHeight(event.nativeEvent.layout.height)}
      style={[s.banner, {paddingTop: insets.top + 12, transform: [{translateY}]}]}
      accessibilityLiveRegion="polite">
      <CustomText variant="subheading" style={s.title}>
        {t('Free use')}
      </CustomText>
      <CustomText variant="body" color={colors.secondaryTextColor} style={s.message}>
        {t('{0} days of free use left. Log in to unlock more features.', [daysLeft])}
      </CustomText>
      <View style={s.actions}>
        <Pressable
          style={[s.button, s.later]}
          onPress={() => close()}
          accessibilityRole="button">
          <CustomText variant="body" color={colors.secondaryTextColor}>
            {t('Later')}
          </CustomText>
        </Pressable>
        <Pressable
          style={[s.button, s.login]}
          onPress={() => close(() => navigation.navigate('Login'))}
          accessibilityRole="button">
          <CustomText variant="body" color="#FFFFFF">
            {t('Log In')}
          </CustomText>
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = (colors: ThemeColors) =>
  StyleSheet.create({
    banner: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.background,
      paddingHorizontal: 20,
      paddingBottom: 16,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      elevation: 12,
      shadowColor: '#000000',
      shadowOpacity: 0.2,
      shadowRadius: 12,
      shadowOffset: {width: 0, height: 4},
    },
    title: {
      fontFamily: Fonts.bold,
    },
    message: {
      marginTop: 4,
      lineHeight: 22,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 12,
    },
    button: {
      minWidth: 100,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: 'center',
    },
    later: {
      backgroundColor: colors.surfaceLight,
    },
    login: {
      backgroundColor: colors.primary,
    },
  });

export default TrialReminder;
