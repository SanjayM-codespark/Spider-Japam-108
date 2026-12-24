import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import CustomText from '../../components/CustomText/CustomText';
import LibraryHeader from '../../components/LibraryHeader/LibraryHeader';
import {useTheme} from '../../context/ThemeContext';
import {goldPalette} from '../../theme/gold';
import {Fonts} from '../../theme/fonts';
import {t} from '../../i18n';
import {errorMessage} from '../../services/api';
import {
  bhajanTitle,
  fetchPoojaGuide,
  guideBody,
  guideSummary,
  guideTitle,
  PoojaGuide,
} from '../../services/poojaGuide';
import {RootStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PoojaGuide'>;

/**
 * One house pooja guide, opened from the Panchangam on the day it is done:
 * what it is, what to keep ready, the steps in order, and the bhajans to sing,
 * each of which opens its words in the Sacred Library.
 */
const PoojaGuideScreen: React.FC<Props> = ({navigation, route}) => {
  const {guideId, title} = route.params;
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);

  const [guide, setGuide] = useState<PoojaGuide | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError('');
    fetchPoojaGuide(guideId)
      .then(result => active && setGuide(result))
      .catch(err => active && setError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, [guideId, attempt]);

  const body = guide ? guideBody(guide) : null;

  return (
    <SafeAreaView style={[styles.screen, {backgroundColor: palette.screen}]} edges={['top', 'bottom']}>
      <LibraryHeader title={guide ? guideTitle(guide) : title} onBack={navigation.goBack} />

      {!guide && !error && <ActivityIndicator style={styles.gap} color={palette.accent} />}

      {!!error && (
        <View style={styles.gap}>
          <CustomText style={[styles.errorText, {color: palette.text}]}>{error}</CustomText>
          <Pressable
            onPress={() => setAttempt(n => n + 1)}
            style={[styles.button, {borderColor: palette.border}]}
            accessibilityRole="button">
            <CustomText style={[styles.buttonText, {color: palette.accent}]}>{t('Try again')}</CustomText>
          </Pressable>
        </View>
      )}

      {!!guide && !!body && (
        <ScrollView contentContainerStyle={styles.content}>
          {!!guide.deity && (
            <CustomText style={[styles.deity, {color: palette.title}]}>{guide.deity}</CustomText>
          )}
          {!!guideSummary(guide) && (
            <CustomText style={[styles.summary, {color: palette.text}]}>{guideSummary(guide)}</CustomText>
          )}
          {!!guide.duration_minutes && (
            <View style={styles.timeRow}>
              <MaterialDesignIcons name="clock-outline" size={18} color={palette.icon} />
              <CustomText style={[styles.timeText, {color: palette.muted}]}>
                {t('About {0} minutes', [guide.duration_minutes])}
              </CustomText>
            </View>
          )}

          {body.materials.length > 0 && (
            <View style={[styles.card, {backgroundColor: palette.card, borderColor: palette.border}]}>
              <CustomText style={[styles.cardTitle, {color: palette.title}]}>{t('What you need')}</CustomText>
              {body.materials.map((item, index) => (
                <View key={index} style={styles.bulletRow}>
                  <CustomText style={[styles.bullet, {color: palette.accent}]}>•</CustomText>
                  <CustomText style={[styles.itemText, {color: palette.text}]}>{item}</CustomText>
                </View>
              ))}
            </View>
          )}

          <View style={[styles.card, {backgroundColor: palette.card, borderColor: palette.border}]}>
            <CustomText style={[styles.cardTitle, {color: palette.title}]}>{t('Steps')}</CustomText>
            {body.steps.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={[styles.number, {backgroundColor: palette.accent}]}>
                  <CustomText style={styles.numberText}>{index + 1}</CustomText>
                </View>
                <View style={styles.stepBody}>
                  {!!step.title && (
                    <CustomText style={[styles.stepTitle, {color: palette.text}]}>{step.title}</CustomText>
                  )}
                  {!!step.detail && (
                    <CustomText style={[styles.itemText, {color: palette.muted}]}>{step.detail}</CustomText>
                  )}
                </View>
              </View>
            ))}
          </View>

          {guide.bhajans.length > 0 && (
            <View style={[styles.card, {backgroundColor: palette.card, borderColor: palette.border}]}>
              <CustomText style={[styles.cardTitle, {color: palette.title}]}>{t('Bhajans to sing')}</CustomText>
              {guide.bhajans.map(bhajan => (
                <Pressable
                  key={bhajan.id}
                  onPress={() => navigation.navigate('Content', {contentId: bhajan.id})}
                  style={styles.bhajanRow}
                  accessibilityRole="button">
                  <MaterialDesignIcons name="music-note" size={20} color={palette.icon} />
                  <CustomText style={[styles.bhajanText, {color: palette.text}]}>
                    {bhajanTitle(bhajan)}
                  </CustomText>
                  <MaterialDesignIcons name="chevron-right" size={22} color={palette.icon} />
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {flex: 1},
  content: {paddingHorizontal: 18, paddingBottom: 32},
  gap: {marginTop: 28},
  deity: {fontFamily: Fonts.bold, fontSize: 18, marginTop: 4},
  summary: {fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22, marginTop: 8},
  timeRow: {flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10},
  timeText: {fontFamily: Fonts.medium, fontSize: 13},
  card: {borderWidth: 1.5, borderRadius: 18, padding: 14, marginTop: 16},
  cardTitle: {fontFamily: Fonts.bold, fontSize: 17, marginBottom: 8},
  bulletRow: {flexDirection: 'row', gap: 8, paddingVertical: 3},
  bullet: {fontFamily: Fonts.bold, fontSize: 16},
  itemText: {fontFamily: Fonts.regular, fontSize: 14, lineHeight: 21, flex: 1},
  stepRow: {flexDirection: 'row', gap: 12, paddingVertical: 8},
  number: {width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 1},
  numberText: {fontFamily: Fonts.bold, fontSize: 14, color: '#FFFFFF'},
  stepBody: {flex: 1},
  stepTitle: {fontFamily: Fonts.bold, fontSize: 15, marginBottom: 2},
  bhajanRow: {flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10},
  bhajanText: {fontFamily: Fonts.medium, fontSize: 15, flex: 1},
  errorText: {fontFamily: Fonts.medium, fontSize: 15, textAlign: 'center', paddingHorizontal: 24},
  button: {alignSelf: 'center', marginTop: 12, borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 6},
  buttonText: {fontFamily: Fonts.bold, fontSize: 14},
});

export default PoojaGuideScreen;
