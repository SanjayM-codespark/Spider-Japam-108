import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useTabBarSpace} from '../../components/AppTabBar/AppTabBar';
import CustomText from '../../components/CustomText/CustomText';
import GoldTile from '../../components/GoldTile/GoldTile';
import InlineIcon from '../../components/InlineIcon/InlineIcon';
import LibrarySearchBar from '../../components/LibrarySearchBar/LibrarySearchBar';
import {Lotus} from '../../components/GoldDecor/GoldDecor';
import {useSettings} from '../../context/SettingsContext';
import {useTheme} from '../../context/ThemeContext';
import {
  LibraryCategory,
  categoryInitial,
  countEntries,
  countLabel,
  fetchLibrary,
  fetchLibraryContents,
} from '../../services/library';
import {RootStackParamList} from '../../navigation/types';
import {errorMessage} from '../../services/api';
import {onServerRecovered} from '../../services/serverStatus';
import {Fonts} from '../../theme/fonts';
import {GoldPalette, goldPalette} from '../../theme/gold';
import {t} from '../../i18n';
import {displayName} from '../../services/localized';

type CategoryTileProps = {
  category: LibraryCategory;
  /** Published entries in it, once known. */
  count?: number;
  onPress: () => void;
};

/**
 * One category in the grid: a gold-edged card with the category picture and the
 * name centred underneath.
 */
export const CategoryTile: React.FC<CategoryTileProps> = ({category, count, onPress}) => (
  <GoldTile
    name={displayName(category.name)}
    imageUrl={category.image_url}
    letter={categoryInitial(category)}
    subtitle={countLabel(category.name, count ?? category.content_count)}
    onPress={onPress}
  />
);

/**
 * The Sacred Library landing screen: a search box and a two column grid of
 * categories.
 *
 * The search box filters that grid. `fetchLibrary` already returns every active
 * category, so the match runs on what is in memory and there is no request per
 * keystroke. Matching is on the category name alone, which is the one field a
 * tile shows as a label.
 *
 * Content search lives one level down, on the category screen, which is already
 * scoped to a single category.
 */
const SacredLibraryScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {colors, isDark} = useTheme();
  const palette = goldPalette(isDark, colors);
  const s = styles(palette);
  const tabBarSpace = useTabBarSpace();
  const {settings, set} = useSettings();
  const musicOn = settings.libraryMusic;

  const [categories, setCategories] = useState<LibraryCategory[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  // Counted here for a server that does not send content_count.
  const [counts, setCounts] = useState<Record<number, number> | null>(null);

  const term = search.trim();

  const load = useCallback(async (isRefresh: boolean) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const library = await fetchLibrary();
      setCategories(library.categories);
      if (library.categories.some(category => category.content_count === undefined)) {
        // Not awaited: the cards show straight away and the counts follow.
        fetchLibraryContents()
          .then(contents => setCounts(countEntries(contents, 'category_id')))
          .catch(() => {});
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      isRefresh ? setRefreshing(false) : setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  useEffect(() => onServerRecovered(() => load(true)), [load]);

  // Case insensitive, on the name only. The description is deliberately left
  // out: it is admin free text that is often a placeholder, and matching it
  // surfaced categories whose name has nothing to do with the term.
  const visibleCategories = useMemo(() => {
    if (!term) {
      return categories;
    }
    const needle = term.toLowerCase();
    return categories.filter(category => `${category.name} ${displayName(category.name)}`.toLowerCase().includes(needle));
  }, [categories, term]);

  const openCategory = useCallback(
    (category: LibraryCategory) => {
      navigation.navigate('Category', {categoryId: category.id, categoryName: category.name});
    },
    [navigation],
  );

  const renderTile = useCallback(
    ({item}: {item: LibraryCategory}) => (
      <CategoryTile
        category={item}
        count={counts ? counts[item.id] ?? 0 : undefined}
        onPress={() => openCategory(item)}
      />
    ),
    [openCategory, counts],
  );

  if (loading) {
    return (
      <SafeAreaView style={s.screen} edges={['top']}>
        <ActivityIndicator size="large" color={palette.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={s.titleRow}>
        <CustomText color={palette.title} style={s.title} numberOfLines={1}>
          {t('Sacred Library')}
        </CustomText>
        <Lotus width={40} />
        <TouchableOpacity
          style={[s.musicButton, musicOn && s.musicButtonOn]}
          onPress={() => set('libraryMusic', !musicOn)}
          activeOpacity={0.7}
          hitSlop={8}
          accessibilityRole="switch"
          accessibilityState={{checked: musicOn}}
          accessibilityLabel={t('Sacred Library music')}>
          <InlineIcon
            name={musicOn ? 'musicOn' : 'musicOff'}
            size={18}
            color={musicOn ? '#FFF8EB' : palette.accent}
          />
        </TouchableOpacity>
      </View>

      <LibrarySearchBar
        value={search}
        onChangeText={setSearch}
        placeholder={t('Search categories')}
      />

      {error ? (
        <CustomText variant="caption" color={palette.accent} style={s.error}>
          {error}
        </CustomText>
      ) : null}

      <FlatList
        data={visibleCategories}
        keyExtractor={item => String(item.id)}
        renderItem={renderTile}
        numColumns={2}
        columnWrapperStyle={s.row}
        contentContainerStyle={[s.gridContent, {paddingBottom: tabBarSpace + 16}]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={palette.accent}
          />
        }
        ListHeaderComponent={
          <CustomText color={palette.text} style={s.section}>
            {term ? t('Matching categories') : t('Categories')}
          </CustomText>
        }
        ListEmptyComponent={
          <CustomText variant="body" color={palette.muted} style={s.gridEmpty}>
            {term ? t('No categories match "{0}".', [term]) : t('No categories are available yet.')}
          </CustomText>
        }
      />
    </SafeAreaView>
  );
};

const styles = (palette: GoldPalette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: palette.screen,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginHorizontal: 20,
      marginTop: 14,
      marginBottom: 14,
    },
    title: {
      flexShrink: 1,
      fontSize: 25,
      lineHeight: 34,
      fontFamily: Fonts.bold,
    },
    // Top right: filled while the music is on, outlined while it is off.
    musicButton: {
      marginLeft: 'auto',
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: palette.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    musicButtonOn: {
      backgroundColor: palette.accent,
    },
    error: {
      marginHorizontal: 20,
      marginBottom: 12,
    },
    gridContent: {
      paddingHorizontal: 20,
      paddingBottom: 24,
    },
    gridEmpty: {
      marginTop: 8,
    },
    row: {
      justifyContent: 'space-between',
    },
    section: {
      fontSize: 19,
      fontFamily: Fonts.bold,
      marginBottom: 12,
    },
  });

export default SacredLibraryScreen;
