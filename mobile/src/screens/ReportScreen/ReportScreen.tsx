import React, {useState, useCallback, useRef} from 'react';
import {naamName} from '../../services/localized';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import {useTabBarSpace} from '../../components/AppTabBar/AppTabBar';
import CustomText from '../../components/CustomText/CustomText';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {useTheme} from '../../context/ThemeContext';
import GuestReports from '../../components/GuestReports/GuestReports';
import {useAuth} from '../../context/AuthContext';
import {Fonts} from '../../theme/fonts';
import {Lotus, TempleSkyline} from '../../components/GoldDecor/GoldDecor';
import TrendChart from '../../components/TrendChart/TrendChart';
import {
  getAllNaams,
  getDailyCounts,
  getSessionsInRange,
  formatDateKey,
  Naam,
} from '../../database/database';
import {t} from '../../i18n';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SCREEN_WIDTH = Dimensions.get('window').width;

const formatDuration = (seconds: number) => {
  const s = Math.round(seconds);
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
};

const addDays = (date: Date, n: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + n);
  return next;
};

const addMonths = (date: Date, n: number) => {
  const next = new Date(date);
  next.setMonth(next.getMonth() + n);
  return next;
};

const ReportScreen: React.FC = () => {
  const {colors} = useTheme();
  const tabBarSpace = useTabBarSpace();
  const {height: windowHeight} = useWindowDimensions();
  // The figures are read from this phone's database for the signed-in user. The
  // user id is what the report reloads on when another account signs in.
  const {user} = useAuth();
  const userId = user?.id ?? null;
  const [activeToggle, setActiveToggle] = useState<'naam' | 'timer'>('naam');
  const [activeTab, setActiveTab] = useState<'daily' | 'monthly' | 'yearly'>('daily');
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [naams, setNaams] = useState<Naam[]>([]);
  const [selectedNaamId, setSelectedNaamId] = useState<number | null>(null);
  const [windowEnd, setWindowEnd] = useState<Date>(() => new Date());
  const [dropdownMenu, setDropdownMenu] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const dropdownButtonRef = useRef<any>(null);
  const [dailyCounts, setDailyCounts] = useState<{[date: string]: number}>({});
  const [sessionTotals, setSessionTotals] = useState<{[date: string]: number}>({});

  const loadData = useCallback(async () => {
    const data = await getAllNaams();
    setNaams(data);

    const today = new Date();
    const startDate = formatDateKey(addDays(today, -364));
    const endDate = formatDateKey(today);

    // Both reads are scoped to the signed-in user inside the database layer, and
    // by the local naam id when one mantra is chosen. Sessions recorded without a
    // mantra only ever appear under "All mantras".
    const [countRows, sessionRows] = await Promise.all([
      getDailyCounts(startDate, endDate, selectedNaamId),
      getSessionsInRange(startDate, endDate, selectedNaamId),
    ]);

    const map: {[date: string]: number} = {};
    countRows.forEach(row => {
      map[row.date] = Number(row.count);
    });
    setDailyCounts(map);

    const sessionMap: {[date: string]: number} = {};
    sessionRows.forEach(row => {
      sessionMap[row.date] = Number(row.total_seconds);
    });
    setSessionTotals(sessionMap);
    setSelectedBar(null);
  }, [selectedNaamId, userId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const allLabel = activeToggle === 'timer' ? t('All sessions') : t('All mantras');
  const dropdownLabel =
    selectedNaamId === null
      ? allLabel
      : (() => {
          const found = naams.find(naam => naam.id === selectedNaamId);
          return found ? naamName(found) : undefined;
        })() ?? t('All mantras');

  const handleDropdownSelect = (naamId: number | null) => {
    setSelectedNaamId(naamId);
    setDropdownMenu(null);
  };

  const toggleDropdown = () => {
    if (dropdownMenu) {
      setDropdownMenu(null);
      return;
    }
    dropdownButtonRef.current?.measureInWindow(
      (x: number, y: number, width: number, height: number) => {
        setDropdownMenu({x, y, width, height});
      },
    );
  };

  const windowData = (() => {
    const isTimer = activeToggle === 'timer';
    const valueFor = (key: string) =>
      isTimer ? sessionTotals[key] ?? 0 : dailyCounts[key] ?? 0;
    if (activeTab === 'daily') {
      const days = 7;
      const start = addDays(windowEnd, -(days - 1));
      const items: {date: string; value: number}[] = [];
      for (let i = 0; i < days; i++) {
        const d = addDays(start, i);
        const key = formatDateKey(d);
        items.push({date: key, value: valueFor(key)});
      }
      return {
        items,
        dateText: `${dLabel(start)} – ${dLabel(windowEnd)}`,
        avgLabel: t('Day'),
        avgValue:
          items.reduce((sum, item) => sum + item.value, 0) / days,
        total: items.reduce((sum, item) => sum + item.value, 0),
      };
    }
    if (activeTab === 'monthly') {
      const days = 30;
      const start = addDays(windowEnd, -(days - 1));
      const items: {date: string; value: number}[] = [];
      for (let i = 0; i < days; i++) {
        const d = addDays(start, i);
        const key = formatDateKey(d);
        items.push({date: key, value: valueFor(key)});
      }
      return {
        items,
        dateText: `${dLabel(start)} – ${dLabel(windowEnd)}`,
        avgLabel: t('Day'),
        avgValue:
          items.reduce((sum, item) => sum + item.value, 0) / days,
        total: items.reduce((sum, item) => sum + item.value, 0),
      };
    }
    const months = 12;
    const monthStart = windowEnd.getMonth();
    const yearStart = windowEnd.getFullYear();
    const items: {date: string; value: number}[] = [];
    for (let i = 0; i < months; i++) {
      const month = (monthStart - (months - 1 - i) + 12) % 12;
      const year = yearStart - (monthStart - month < 0 ? 1 : 0);
      const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
      const monthNames = t(MONTH_NAMES[month]);
      const source = isTimer ? sessionTotals : dailyCounts;
      const sum = Object.entries(source)
        .filter(([date]) => date.startsWith(monthKey))
        .reduce((s, [, count]) => s + count, 0);
      items.push({date: monthNames, value: sum});
    }
    return {
      items,
      dateText: `${t(MONTH_NAMES[monthStart])} ${yearStart - 11} – ${t(MONTH_NAMES[monthStart])} ${yearStart}`,
      avgLabel: t('Month'),
      avgValue:
        items.reduce((sum, item) => sum + item.value, 0) / months,
      total: items.reduce((sum, item) => sum + item.value, 0),
    };
  })();

  const canGoForward = (() => {
    const today = new Date();
    if (activeTab === 'yearly') {
      const endKey = `${windowEnd.getFullYear()}-${String(windowEnd.getMonth() + 1).padStart(2, '0')}`;
      const nowKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      return endKey < nowKey;
    }
    return activeTab === 'daily'
      ? addDays(windowEnd, 7) <= today
      : addDays(windowEnd, 30) <= today;
  })();

  const shiftBack = () => {
    setWindowEnd(prev =>
      activeTab === 'yearly' ? addMonths(prev, -12) : addDays(prev, activeTab === 'daily' ? -7 : -30),
    );
  };

  const shiftForward = () => {
    setWindowEnd(prev =>
      activeTab === 'yearly' ? addMonths(prev, 12) : addDays(prev, activeTab === 'daily' ? 7 : 30),
    );
  };

  const handleTab = (tab: 'daily' | 'monthly' | 'yearly') => {
    setActiveTab(tab);
  };

  const handleBarPress = (index: number) => {
    setSelectedBar(index);
  };

  const renderItemLabel = (dateKey: string): {top: string; bottom: string} => {
    if (activeTab === 'yearly') {
      return {top: dateKey, bottom: ''};
    }
    const parts = dateKey.split('-');
    if (parts.length === 3) {
      return {top: parts[2].replace(/^0/, ''), bottom: t(DAY_NAMES[new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getDay()])};
    }
    return {top: dateKey, bottom: ''};
  };

  const tooltipText = (() => {
    if (selectedBar === null || !windowData.items[selectedBar]) {
      return null;
    }
    const item = windowData.items[selectedBar];
    const label = renderItemLabel(item.date);
    const value = item.value;
    if (activeToggle === 'timer') {
      return `${label.top}${label.bottom ? ' ' + label.bottom : ''} — ${formatDuration(value)}`;
    }
    const malas = selectedNaamId
      ? Math.floor(value / (naams.find(n => n.id === selectedNaamId)?.bead_count ?? 108))
      : Math.floor(value / 108);
    const malasText = malas > 0 ? ` (${t('{0} Malas', [malas])})` : '';
    return `${label.top}${label.bottom ? ' ' + label.bottom : ''} — ${t('{0} beads', [value])}${malasText}`;
  })();

  const isTimer = activeToggle === 'timer';

  const chartPoints = windowData.items.map(item => {
    const label = renderItemLabel(item.date);
    return {top: label.top, bottom: label.bottom, value: item.value};
  });

  const s = styles(colors);

  // The list opens under its button and ends above the floating tab bar,
  // scrolling when there are more mantras than fit.
  const menuTop = (dropdownMenu?.y ?? 0) + (dropdownMenu?.height ?? 0) + 6;
  const menuMaxHeight = Math.min(360, windowHeight - menuTop - tabBarSpace - 8);

  const renderToggle = (value: 'naam' | 'timer', label: string) => {
    const active = activeToggle === value;
    return (
      <TouchableOpacity
        style={[s.toggleButton, active && s.toggleActive]}
        onPress={() => setActiveToggle(value)}
        accessibilityRole="button"
        accessibilityState={{selected: active}}
        activeOpacity={0.8}>
        <MaterialDesignIcons
          name={active ? 'check' : 'circle-outline'}
          size={14}
          color={active ? '#FFFFFF' : colors.heading}
        />
        <CustomText color={active ? '#FFFFFF' : colors.primaryTextColor} style={s.toggleText}>
          {label}
        </CustomText>
      </TouchableOpacity>
    );
  };

  const renderStat = (label: string, value: string | number, icon: React.ReactNode) => (
    <View style={s.statCard}>
      <View style={s.statText}>
        <CustomText numberOfLines={2} adjustsFontSizeToFit style={s.statLabel}>
          {label}
        </CustomText>
        <CustomText numberOfLines={1} adjustsFontSizeToFit style={s.statValue}>
          {value}
        </CustomText>
      </View>
      {icon}
    </View>
  );

  const statIcon = (name: 'chart-bar' | 'timer-outline' | 'calendar-month-outline') => (
    <MaterialDesignIcons name={name} size={36} color={colors.heading} />
  );

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <TempleSkyline width={SCREEN_WIDTH} lift={tabBarSpace - 12} />

      <View style={s.header}>
        <CustomText numberOfLines={1} adjustsFontSizeToFit style={s.title}>
          {isTimer ? t('Meditation Stats') : t('Mantra Stats')}
        </CustomText>
        <View style={s.toggleContainer}>
          {renderToggle('naam', t('Mantra'))}
          {renderToggle('timer', t('Timer'))}
        </View>
      </View>

      <View style={s.tabsContainer}>
        {(['daily', 'monthly', 'yearly'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[s.tabButton, activeTab === tab && s.tabButtonActive]}
            onPress={() => handleTab(tab)}
            activeOpacity={0.7}>
            <CustomText
              numberOfLines={1}
              adjustsFontSizeToFit
              color={activeTab === tab ? colors.primary : colors.primaryTextColor}
              style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {t(tab.charAt(0).toUpperCase() + tab.slice(1))}
            </CustomText>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.scrollContainer}
        contentContainerStyle={[s.scrollContent, {paddingBottom: tabBarSpace + 16}]}
        showsVerticalScrollIndicator={false}>
        <View style={s.controlsRow}>
          <View style={s.dateNavigator}>
            <TouchableOpacity
              onPress={shiftBack}
              hitSlop={s.hitSlop}
              accessibilityLabel={t('Earlier')}
              activeOpacity={0.7}>
              <MaterialDesignIcons name="chevron-left" size={28} color={colors.primaryTextColor} />
            </TouchableOpacity>
            <CustomText numberOfLines={1} adjustsFontSizeToFit style={s.dateText}>
              {windowData.dateText}
            </CustomText>
            {canGoForward ? (
              <TouchableOpacity
                onPress={shiftForward}
                hitSlop={s.hitSlop}
                accessibilityLabel={t('Later')}
                activeOpacity={0.7}>
                <MaterialDesignIcons name="chevron-right" size={28} color={colors.primaryTextColor} />
              </TouchableOpacity>
            ) : null}
          </View>

          <TouchableOpacity
            ref={dropdownButtonRef}
            style={s.dropdown}
            onPress={toggleDropdown}
            activeOpacity={0.7}>
            <MaterialDesignIcons name="filter-variant" size={20} color={colors.heading} />
            <CustomText numberOfLines={1} style={s.dropdownText}>
              {dropdownLabel}
            </CustomText>
            <MaterialDesignIcons name="chevron-down" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={s.statsRow}>
          {renderStat(
            isTimer ? t('Total Time') : t('Total Count'),
            isTimer ? formatDuration(windowData.total) : windowData.total,
            isTimer ? statIcon('timer-outline') : <Lotus width={40} />,
          )}
          {renderStat(
            t('Avg/{0}', [windowData.avgLabel]),
            isTimer ? formatDuration(windowData.avgValue) : Math.round(windowData.avgValue),
            statIcon(isTimer ? 'calendar-month-outline' : 'chart-bar'),
          )}
        </View>

        <TrendChart
          points={chartPoints}
          selected={selectedBar}
          onSelect={handleBarPress}
          formatTick={value => (isTimer ? formatDuration(value) : String(value))}
          colors={colors}
        />

        {selectedBar !== null && tooltipText && (
          <CustomText style={s.tooltipText}>{tooltipText}</CustomText>
        )}
      </ScrollView>

      <Modal
        visible={dropdownMenu !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownMenu(null)}>
        {/* A sibling of the menu, not its parent, so the list can scroll. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setDropdownMenu(null)}
          accessibilityLabel={t('Close list')}
        />
        <View style={[s.dropdownMenu, {top: menuTop, maxHeight: menuMaxHeight}]}>
          <ScrollView bounces={false}>
            {[{id: null, name: allLabel}, ...naams].map(option => {
              const selected = selectedNaamId === option.id;
              return (
                <TouchableOpacity
                  key={option.id ?? 'all'}
                  style={[s.dropdownOption, selected && s.dropdownOptionSelected]}
                  onPress={() => handleDropdownSelect(option.id)}
                  accessibilityRole="button"
                  accessibilityState={{selected}}
                  activeOpacity={0.7}>
                  <CustomText
                    color={selected ? colors.primary : colors.primaryTextColor}
                    style={[s.optionText, selected && s.optionTextSelected]}>
                    {'mantra' in option ? naamName(option) : option.name}
                  </CustomText>
                  {selected ? (
                    <MaterialDesignIcons name="check" size={18} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const dLabel = (d: Date) =>
  `${d.getDate()} ${t(MONTH_NAMES[d.getMonth()])}`;

const styles = (colors: import('../../theme/colors').ThemeColors) =>
  StyleSheet.create({
    safeArea: {flex: 1, backgroundColor: colors.background},
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 8,
    },
    title: {
      flex: 1,
      fontFamily: Fonts.bold,
      fontSize: 25,
      color: colors.primaryTextColor,
    },
    toggleContainer: {flexDirection: 'row', gap: 6},
    toggleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingVertical: 7,
      paddingHorizontal: 11,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    toggleActive: {backgroundColor: colors.primary, borderColor: colors.primary},
    toggleText: {fontSize: 12, fontFamily: Fonts.medium},
    tabsContainer: {
      flexDirection: 'row',
      marginHorizontal: 18,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tabButton: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 3,
      borderBottomColor: 'transparent',
    },
    tabButtonActive: {borderBottomColor: colors.primary},
    tabText: {fontSize: 15, fontFamily: Fonts.medium},
    tabTextActive: {fontFamily: Fonts.bold},
    scrollContainer: {flex: 1},
    scrollContent: {paddingHorizontal: 18, paddingBottom: 24},
    controlsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 10,
      marginVertical: 16,
    },
    dateNavigator: {flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6},
    dateText: {flexShrink: 1, fontSize: 14, fontFamily: Fonts.medium},
    dropdown: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      width: '46%',
      minHeight: 52,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 10,
      backgroundColor: colors.surface,
    },
    dropdownText: {flex: 1, fontSize: 13, color: colors.primaryTextColor},
    dropdownMenu: {
      position: 'absolute',
      // Lines up with the right edge of the button.
      right: 18,
      width: 270,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      paddingVertical: 4,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 6,
    },
    dropdownOption: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    dropdownOptionSelected: {backgroundColor: colors.surfaceLight},
    optionText: {flex: 1, fontSize: 14, lineHeight: 20, fontFamily: Fonts.medium},
    optionTextSelected: {fontFamily: Fonts.bold},
    statsRow: {flexDirection: 'row', gap: 12, marginBottom: 18},
    statCard: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      elevation: 3,
      shadowColor: colors.heading,
      shadowOpacity: 0.2,
      shadowRadius: 6,
      shadowOffset: {width: 0, height: 3},
    },
    statText: {flex: 1},
    statLabel: {fontSize: 13, color: colors.primaryTextColor},
    statValue: {
      fontSize: 28,
      lineHeight: 36,
      fontFamily: Fonts.bold,
      color: colors.primaryTextColor,
    },
    tooltipText: {
      fontSize: 13,
      fontFamily: Fonts.semiBold,
      textAlign: 'center',
      marginTop: 10,
      color: colors.primaryTextColor,
    },
    hitSlop: {top: 10, bottom: 10, left: 10, right: 10},
  });

/** Reports are for accounts; a guest is asked to log in. */
const Reports: React.FC = () => {
  const {user} = useAuth();
  return user ? <ReportScreen /> : <GuestReports />;
};

export default Reports;
