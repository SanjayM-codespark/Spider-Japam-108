import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../../navigation/types';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import CustomText from '../../components/CustomText/CustomText';
import {useTabBarSpace} from '../../components/AppTabBar/AppTabBar';
import {useTheme} from '../../context/ThemeContext';
import {goldPalette} from '../../theme/gold';
import {Fonts} from '../../theme/fonts';
import {currentLanguage, t} from '../../i18n';
import {errorMessage} from '../../services/api';
import {guideSummary, guideTitle} from '../../services/poojaGuide';
import {findPosition, Position, savedPosition} from '../../services/location';
import {
  fetchPanchangam,
  Moment,
  Names,
  PanchangamDay,
  PanchangamFestival,
  Span,
} from '../../services/panchangam';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Today on this phone, as YYYY-MM-DD. */
const todayKey = (): string => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const shift = (key: string, days: number): string => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

const prettyDate = (key: string): string => {
  const [y, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

const pick = (names: Names): string => names[currentLanguage()] || names.en;

const festivalName = (festival: PanchangamFestival): string =>
  festival.translations?.[currentLanguage() as 'ta']?.name || festival.name;

const endsText = (ends: Moment): string =>
  ends ? t('until {0}', [ends.nextDay ? t('{0} (next day)', [ends.time]) : ends.time]) : '';

/** "Chennai, India", "Near Pollachi, India", or a plain label when no city is near. */
const placeLabel = (day: PanchangamDay): string => {
  const {name, country, near} = day.place;
  if (!name) {
    return t('Your location');
  }
  const city = near ? t('Near {0}', [name]) : name;
  return country ? `${city}, ${country}` : city;
};

const PanchangamScreen: React.FC = () => {
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);
  const space = useTabBarSpace();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [date, setDate] = useState(todayKey());
  const [day, setDay] = useState<PanchangamDay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  // Where the user is. The last known position is used at once, then replaced
  // by a fresh one when the phone gives it. `ready` holds the first request
  // back until the saved position has been read, so it is not sent twice.
  const [position, setPosition] = useState<Position | null>(null);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<'denied' | 'unavailable' | undefined>();

  const locate = useCallback(async () => {
    const result = await findPosition();
    setProblem(result.position && !result.problem ? undefined : result.problem);
    if (result.position) {
      setPosition(result.position);
    }
    return result;
  }, []);

  useEffect(() => {
    let active = true;
    savedPosition()
      .then(saved => active && saved && setPosition(saved))
      .finally(() => {
        if (active) {
          setReady(true);
          locate();
        }
      });
    return () => {
      active = false;
    };
  }, [locate]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    fetchPanchangam(date, position)
      .then(result => active && setDay(result))
      .catch(err => active && setError(errorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [date, attempt, position, ready]);

  const useMyLocation = async () => {
    const result = await locate();
    // Once "don't ask again" is chosen only the phone's settings can allow it.
    if (!result.position && result.problem === 'denied') {
      Linking.openSettings().catch(() => {});
    }
  };

  const go = useCallback((days: number) => setDate(current => shift(current, days)), []);

  const Row = ({label, value, note}: {label: string; value: string; note?: string}) => (
    <View style={styles.row}>
      <CustomText style={[styles.label, {color: palette.muted}]}>{label}</CustomText>
      <View style={styles.valueBox}>
        <CustomText style={[styles.value, {color: palette.text}]}>{value}</CustomText>
        {!!note && <CustomText style={[styles.note, {color: palette.muted}]}>{note}</CustomText>}
      </View>
    </View>
  );

  const Card = ({title, children}: {title: string; children: React.ReactNode}) => (
    <View style={[styles.card, {backgroundColor: palette.card, borderColor: palette.border}]}>
      <CustomText style={[styles.cardTitle, {color: palette.title}]}>{title}</CustomText>
      {children}
    </View>
  );

  const span = (s: Span) => (s.start && s.end ? `${s.start} – ${s.end}` : '–');

  return (
    <SafeAreaView style={[styles.screen, {backgroundColor: palette.screen}]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, {paddingBottom: space + 16}]}>
        <CustomText style={[styles.title, {color: palette.title}]}>{t('Panchangam')}</CustomText>

        <View style={[styles.dateBar, {backgroundColor: palette.card, borderColor: palette.border}]}>
          <Pressable
            onPress={() => go(-1)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('Previous day')}>
            <MaterialDesignIcons name="chevron-left" size={32} color={palette.icon} />
          </Pressable>
          <View style={styles.dateText}>
            <CustomText style={[styles.dateMain, {color: palette.text}]}>{prettyDate(date)}</CustomText>
            {!!day && day.date === date && (
              <CustomText style={[styles.dateSub, {color: palette.muted}]}>{pick(day.weekday)}</CustomText>
            )}
          </View>
          <Pressable
            onPress={() => go(1)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('Next day')}>
            <MaterialDesignIcons name="chevron-right" size={32} color={palette.icon} />
          </Pressable>
        </View>

        {!!day && (
          <CustomText style={[styles.placeLine, {color: palette.muted}]}>
            {placeLabel(day)}
          </CustomText>
        )}

        {!position && problem === 'denied' && (
          <Pressable
            onPress={useMyLocation}
            style={[styles.todayButton, {borderColor: palette.border}]}
            accessibilityRole="button">
            <CustomText style={[styles.todayText, {color: palette.accent}]}>
              {t('Use my location')}
            </CustomText>
          </Pressable>
        )}

        {date !== todayKey() && (
          <Pressable
            onPress={() => setDate(todayKey())}
            style={[styles.todayButton, {borderColor: palette.border}]}
            accessibilityRole="button">
            <CustomText style={[styles.todayText, {color: palette.accent}]}>{t('Today')}</CustomText>
          </Pressable>
        )}

        {loading && !day && <ActivityIndicator style={styles.gap} color={palette.accent} />}

        {!!error && (
          <View style={styles.gap}>
            <CustomText style={[styles.errorText, {color: palette.text}]}>{error}</CustomText>
            <Pressable
              onPress={() => setAttempt(n => n + 1)}
              style={[styles.todayButton, {borderColor: palette.border}]}
              accessibilityRole="button">
              <CustomText style={[styles.todayText, {color: palette.accent}]}>{t('Try again')}</CustomText>
            </Pressable>
          </View>
        )}

        {!!day && !error && day.date === date && (
          <View style={loading ? styles.dim : undefined}>
            {day.guides.length > 0 && (
              <Card title={t('Pooja and bhajans for today')}>
                {day.guides.map(guide => (
                  <Pressable
                    key={guide.id}
                    style={styles.guideRow}
                    onPress={() =>
                      navigation.navigate('PoojaGuide', {guideId: guide.id, title: guideTitle(guide)})
                    }
                    accessibilityRole="button">
                    <View style={styles.guideText}>
                      <CustomText style={[styles.value, {color: palette.text, textAlign: 'left'}]}>
                        {guideTitle(guide)}
                      </CustomText>
                      {!!guideSummary(guide) && (
                        <CustomText
                          numberOfLines={2}
                          style={[styles.note, {color: palette.muted, textAlign: 'left'}]}>
                          {guideSummary(guide)}
                        </CustomText>
                      )}
                    </View>
                    <MaterialDesignIcons name="chevron-right" size={26} color={palette.icon} />
                  </Pressable>
                ))}
              </Card>
            )}

            {day.festivals.length > 0 && (
              <Card title={t('Festivals')}>
                {day.festivals.map(festival => (
                  <View key={festival.id} style={styles.festival}>
                    <CustomText style={[styles.value, {color: palette.text}]}>
                      {festivalName(festival)}
                    </CustomText>
                    {!!festival.notes && (
                      <CustomText style={[styles.note, {color: palette.muted}]}>{festival.notes}</CustomText>
                    )}
                  </View>
                ))}
              </Card>
            )}

            <Card title={t('Panchangam')}>
              <Row
                label={t('Tithi')}
                value={`${pick(day.tithi.paksha)} · ${pick(day.tithi.name)}`}
                note={endsText(day.tithi.ends)}
              />
              <Row label={t('Nakshatra')} value={pick(day.nakshatra.name)} note={endsText(day.nakshatra.ends)} />
              <Row label={t('Yoga')} value={pick(day.yoga.name)} note={endsText(day.yoga.ends)} />
              <Row label={t('Karana')} value={pick(day.karana.name)} note={endsText(day.karana.ends)} />
              <Row label={t('Tamil date')} value={`${pick(day.tamil.month)} ${day.tamil.day}`} />
            </Card>

            <Card title={t('Sun and Moon')}>
              <Row label={t('Sunrise')} value={day.sunrise ?? '–'} />
              <Row label={t('Sunset')} value={day.sunset ?? '–'} />
              <Row label={t('Moonrise')} value={day.moonrise ?? '–'} />
              <Row label={t('Moonset')} value={day.moonset ?? '–'} />
            </Card>

            <Card title={t('Inauspicious times')}>
              <Row label={t('Rahu Kalam')} value={span(day.rahuKalam)} />
              <Row label={t('Yamagandam')} value={span(day.yamagandam)} />
              <Row label={t('Gulikai')} value={span(day.gulikai)} />
            </Card>

            {day.polar && (
              <CustomText style={[styles.place, {color: palette.muted}]}>
                {t('The Sun does not rise or set at this place today.')}
              </CustomText>
            )}
            {!position && day.place.isDefault && (
              <CustomText style={[styles.place, {color: palette.muted}]}>
                {t('Showing timings for {0}. Allow location to see your own city.', [
                  day.place.name,
                ])}
              </CustomText>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {flex: 1},
  content: {paddingHorizontal: 18, paddingTop: 12},
  title: {fontFamily: Fonts.bold, fontSize: 30, marginBottom: 12},
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  dateText: {alignItems: 'center', flex: 1},
  dateMain: {fontFamily: Fonts.bold, fontSize: 20},
  dateSub: {fontFamily: Fonts.medium, fontSize: 14, marginTop: 2},
  todayButton: {
    alignSelf: 'center',
    marginTop: 10,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  todayText: {fontFamily: Fonts.bold, fontSize: 14},
  gap: {marginTop: 28},
  dim: {opacity: 0.5},
  errorText: {fontFamily: Fonts.medium, fontSize: 15, textAlign: 'center'},
  card: {borderWidth: 1.5, borderRadius: 18, padding: 14, marginTop: 14},
  cardTitle: {fontFamily: Fonts.bold, fontSize: 17, marginBottom: 6},
  row: {flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, gap: 12},
  label: {fontFamily: Fonts.medium, fontSize: 14, flexShrink: 0},
  valueBox: {flex: 1, alignItems: 'flex-end'},
  value: {fontFamily: Fonts.bold, fontSize: 15, textAlign: 'right'},
  note: {fontFamily: Fonts.regular, fontSize: 12, textAlign: 'right', marginTop: 1},
  festival: {paddingVertical: 4},
  guideRow: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8},
  guideText: {flex: 1},
  place: {fontFamily: Fonts.regular, fontSize: 12, textAlign: 'center', marginTop: 14},
  placeLine: {fontFamily: Fonts.medium, fontSize: 13, textAlign: 'center', marginTop: 8},
});

export default PanchangamScreen;
