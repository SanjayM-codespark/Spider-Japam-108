import React, {useState, useCallback, useRef} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect} from '@react-navigation/native';
import CustomText from '../../components/CustomText/CustomText';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {useTheme} from '../../context/ThemeContext';
import {useAuth} from '../../context/AuthContext';
import {Fonts} from '../../theme/fonts';
import {
  getAllNaams,
  getDailyCounts,
  getSessionsInRange,
  formatDateKey,
  Naam,
} from '../../database/database';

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

  const allLabel = activeToggle === 'timer' ? 'All sessions' : 'All mantras';
  const dropdownLabel =
    selectedNaamId === null
      ? allLabel
      : naams.find(naam => naam.id === selectedNaamId)?.name ?? 'All mantras';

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

  const CHART_HEIGHT = 110;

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
        avgLabel: 'Day',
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
        avgLabel: 'Day',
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
      const monthNames = MONTH_NAMES[month];
      const source = isTimer ? sessionTotals : dailyCounts;
      const sum = Object.entries(source)
        .filter(([date]) => date.startsWith(monthKey))
        .reduce((s, [, count]) => s + count, 0);
      items.push({date: monthNames, value: sum});
    }
    return {
      items,
      dateText: `${MONTH_NAMES[monthStart]} ${yearStart - 11} – ${MONTH_NAMES[monthStart]} ${yearStart}`,
      avgLabel: 'Month',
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

  const maxValue = Math.max(...windowData.items.map(item => item.value), 1);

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
      return {top: parts[2].replace(/^0/, ''), bottom: DAY_NAMES[new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getDay()]};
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
    const malasText = malas > 0 ? ` (${malas} Malas)` : '';
    return `${label.top}${label.bottom ? ' ' + label.bottom : ''} — ${value} beads${malasText}`;
  })();

  const isTimer = activeToggle === 'timer';

  // One bar is picked out: the one tapped, or else the most recent.
  const litBar = selectedBar ?? windowData.items.length - 1;
  const isCurrent = formatDateKey(windowEnd) === formatDateKey(new Date());
  const rangeLabel = {daily: 'Last 7 days', monthly: 'Last 30 days', yearly: 'Last 12 months'}[
    activeTab
  ];

  /** The short label under a bar: a weekday or month initial, or a date. */
  const barLabel = (dateKey: string, index: number): string => {
    const label = renderItemLabel(dateKey);
    if (activeTab === 'daily') {
      return label.bottom.charAt(0);
    }
    if (activeTab === 'yearly') {
      return label.top.charAt(0);
    }
    return index % 5 === 0 ? label.top : '';
  };

  const s = styles(colors);

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <View style={s.header}>
        <CustomText variant="heading" style={s.title}>
          {activeToggle === 'naam' ? 'Mantra Stats' : 'Meditation Stats'}
        </CustomText>

        <View style={s.toggleContainer}>
          <TouchableOpacity
            style={[s.toggleButton, activeToggle === 'naam' && s.toggleActive]}
            onPress={() => setActiveToggle('naam')}
            activeOpacity={0.8}>
            <View style={s.toggleContent}>
              <MaterialDesignIcons
                name="check"
                size={16}
                color={activeToggle === 'naam' ? '#FFFFFF' : colors.secondaryTextColor}
              />
              <CustomText
                variant="body"
                color={activeToggle === 'naam' ? '#FFFFFF' : colors.secondaryTextColor}
                style={s.toggleText}>
                Mantra
              </CustomText>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.toggleButton, activeToggle === 'timer' && s.toggleActive]}
            onPress={() => setActiveToggle('timer')}
            activeOpacity={0.8}>
            <View style={s.toggleContent}>
              <MaterialDesignIcons
                name="timer-outline"
                size={16}
                color={activeToggle === 'timer' ? '#FFFFFF' : colors.secondaryTextColor}
              />
              <CustomText
                variant="body"
                color={activeToggle === 'timer' ? '#FFFFFF' : colors.secondaryTextColor}
                style={s.toggleText}>
                Timer
              </CustomText>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.tabsContainer}>
        {(['daily', 'monthly', 'yearly'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={s.tabButton}
            onPress={() => handleTab(tab)}
            activeOpacity={0.7}>
            <CustomText
              variant="body"
              color={activeTab === tab ? colors.primary : colors.secondaryTextColor}
              style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </CustomText>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.scrollContainer}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={s.controlsRow}>
          <View style={s.dateNavigator}>
            <TouchableOpacity
              onPress={shiftBack}
              hitSlop={s.hitSlop}
              activeOpacity={0.7}>
              <MaterialDesignIcons
                name="chevron-left"
                size={26}
                color={colors.primaryTextColor}
              />
            </TouchableOpacity>
            <CustomText variant="body" style={s.dateText}>
              {windowData.dateText}
            </CustomText>
            {canGoForward ? (
              <TouchableOpacity onPress={shiftForward} hitSlop={s.hitSlop} activeOpacity={0.7}>
                <MaterialDesignIcons
                  name="chevron-right"
                  size={24}
                  color={colors.primaryTextColor}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={s.dropdownWrap}>
            <TouchableOpacity
              ref={dropdownButtonRef}
              style={s.dropdown}
              onPress={toggleDropdown}
              activeOpacity={0.7}>
              <CustomText variant="body" numberOfLines={1} style={s.dropdownText}>
                {dropdownLabel}
              </CustomText>
              <MaterialDesignIcons
                name="chevron-down"
                size={18}
                color={colors.secondaryTextColor}
              />
            </TouchableOpacity>
        </View>
        </View>

        <View style={s.summaryCard}>
          <View style={s.summaryItem}>
            <CustomText variant="caption" color={colors.secondaryTextColor} style={s.summaryLabel}>
              {isTimer ? 'TOTAL TIME' : 'TOTAL COUNT'}
            </CustomText>
            <CustomText variant="subheading" style={s.summaryValue}>
              {isTimer ? formatDuration(windowData.total) : windowData.total}
            </CustomText>
          </View>
          <View style={s.summaryItem}>
            <CustomText variant="caption" color={colors.secondaryTextColor} style={s.summaryLabel}>
              AVG / {windowData.avgLabel.toUpperCase()}
            </CustomText>
            <CustomText variant="subheading" style={s.summaryValue}>
              {isTimer ? formatDuration(windowData.avgValue) : Math.round(windowData.avgValue)}
            </CustomText>
          </View>
        </View>

        <View style={s.chartCard}>
          <View style={s.chartHeader}>
            <CustomText variant="subheading" color={colors.primary} style={s.chartTitle}>
              {activeTab === 'yearly' ? 'Monthly activity' : 'Daily activity'}
            </CustomText>
            {isCurrent ? (
              <CustomText variant="caption" color={colors.secondaryTextColor}>
                {rangeLabel}
              </CustomText>
            ) : null}
          </View>

          <View style={s.barsRow}>
            {windowData.items.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={s.barColumn}
                onPress={() => handleBarPress(index)}
                accessibilityLabel={`Show ${item.date}`}
                activeOpacity={0.8}>
                <View style={[s.barTrack, {height: CHART_HEIGHT}]}>
                  <View
                    style={[
                      s.bar,
                      {
                        width: windowData.items.length > 14 ? 5 : windowData.items.length > 7 ? 14 : 22,
                        height: Math.max(8, (item.value / maxValue) * CHART_HEIGHT),
                        backgroundColor: index === litBar ? colors.primary : colors.highlight,
                      },
                    ]}
                  />
                </View>
                <View style={s.barLabelBox}>
                  <CustomText variant="caption" color={colors.secondaryTextColor} style={s.barLabel}>
                    {barLabel(item.date, index)}
                  </CustomText>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {selectedBar !== null && tooltipText && (
            <CustomText variant="body" color={colors.primaryTextColor} style={s.tooltipText}>
              {tooltipText}
            </CustomText>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={dropdownMenu !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownMenu(null)}>
        <TouchableOpacity
          style={s.modalBackdrop}
          activeOpacity={1}
          onPress={() => setDropdownMenu(null)}>
          <View
            style={[
              s.dropdownMenu,
              {
                top: (dropdownMenu?.y ?? 0) + (dropdownMenu?.height ?? 0) + 8,
                right:
                  SCREEN_WIDTH - ((dropdownMenu?.x ?? 0) + (dropdownMenu?.width ?? 120)),
                minWidth: Math.max(dropdownMenu?.width ?? 160, 200),
              },
            ]}>
            <TouchableOpacity
              style={[
                s.dropdownOption,
                selectedNaamId === null && s.dropdownOptionSelected,
              ]}
              onPress={() => handleDropdownSelect(null)}
              activeOpacity={0.7}>
              <CustomText
                variant="body"
                color={selectedNaamId === null ? colors.primary : colors.primaryTextColor}>
                {allLabel}
              </CustomText>
            </TouchableOpacity>
            {naams.map(naam => (
              <TouchableOpacity
                key={naam.id}
                style={[
                  s.dropdownOption,
                  selectedNaamId === naam.id && s.dropdownOptionSelected,
                ]}
                onPress={() => handleDropdownSelect(naam.id)}
                activeOpacity={0.7}>
                <CustomText
                  variant="body"
                  color={selectedNaamId === naam.id ? colors.primary : colors.primaryTextColor}>
                  {naam.name}
                </CustomText>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const dLabel = (d: Date) =>
  `${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;

const styles = (colors: import('../../theme/colors').ThemeColors) =>
  StyleSheet.create({
    safeArea: {flex: 1, backgroundColor: colors.background},
    header: {paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6, gap: 14},
    title: {fontFamily: Fonts.bold, fontSize: 24, color: colors.primaryTextColor},
    toggleContainer: {flexDirection: 'row', gap: 8},
    toggleButton: {
      paddingVertical: 9,
      paddingHorizontal: 16,
      borderRadius: 999,
      backgroundColor: colors.surface,
    },
    toggleActive: {backgroundColor: colors.primary},
    toggleContent: {flexDirection: 'row', alignItems: 'center', gap: 6},
    toggleText: {fontSize: 13, fontFamily: Fonts.medium},
    tabsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tabButton: {paddingVertical: 12},
    tabText: {fontSize: 14, fontFamily: Fonts.medium},
    tabTextActive: {fontFamily: Fonts.semiBold},
    scrollContainer: {flex: 1},
    scrollContent: {paddingHorizontal: 20, paddingBottom: 24},
    controlsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
      marginBottom: 14,
    },
    dateNavigator: {flexDirection: 'row', alignItems: 'center', gap: 6},
    dateText: {fontSize: 14, fontFamily: Fonts.medium, color: colors.primaryTextColor},
    dropdownWrap: {flex: 1, alignItems: 'flex-end'},
    dropdown: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      maxWidth: '100%',
      borderRadius: 999,
      paddingVertical: 8,
      paddingHorizontal: 14,
      backgroundColor: colors.surface,
    },
    dropdownText: {flexShrink: 1, fontSize: 13, color: colors.secondaryTextColor},
    dropdownMenu: {
      position: 'absolute',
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
    dropdownOption: {paddingVertical: 12, paddingHorizontal: 16},
    dropdownOptionSelected: {backgroundColor: colors.surfaceLight},
    modalBackdrop: {flex: 1},
    summaryCard: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 18,
      marginBottom: 14,
    },
    summaryItem: {flex: 1},
    summaryLabel: {fontSize: 11},
    summaryValue: {
      fontSize: 26,
      lineHeight: 34,
      fontFamily: Fonts.bold,
      color: colors.primaryTextColor,
      marginTop: 6,
    },
    chartCard: {backgroundColor: colors.surface, borderRadius: 18, padding: 16},
    chartHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
    },
    chartTitle: {fontSize: 15},
    barsRow: {flexDirection: 'row', alignItems: 'flex-end'},
    barColumn: {flex: 1, alignItems: 'center'},
    barTrack: {justifyContent: 'flex-end'},
    bar: {borderRadius: 7},
    // Wider than a column, so a two digit date is not wrapped on the 30 day view.
    barLabelBox: {width: 20, height: 18, marginTop: 6, alignItems: 'center'},
    barLabel: {fontSize: 11},
    tooltipText: {
      fontSize: 13,
      fontFamily: Fonts.semiBold,
      textAlign: 'center',
      marginTop: 10,
    },
    hitSlop: {top: 10, bottom: 10, left: 10, right: 10},
  });

export default ReportScreen;
