import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import CustomText from '../../components/CustomText/CustomText';
import GoldTile from '../../components/GoldTile/GoldTile';
import LibrarySearchBar from '../../components/LibrarySearchBar/LibrarySearchBar';
import {useTheme} from '../../context/ThemeContext';
import {
  LibraryCategory,
  categoryInitial,
  fetchLibrary,
} from '../../services/library';
import {RootStackParamList} from '../../navigation/types';
import {errorMessage} from '../../services/api';
import {onServerRecovered} from '../../services/serverStatus';
import {Fonts} from '../../theme/fonts';
import {GoldPalette, TITLE_FONT, goldPalette} from '../../theme/gold';

type CategoryTileProps = {
  category: LibraryCategory;
  onPress: () => void;
};

/** What the items of a category are called under its name, e.g. "142 Tracks". */
const ITEM_NAMES: Record<string, string> = {
  bhajans: 'Tracks',
  mantras: 'Chants',
  namavalis: 'Recitations',
  prayers: 'Prayers',
  slokas: 'Slokas',
  stotras: 'Stotras',
};

/** "142 Tracks", "1 Track", or nothing when the server did not send a count. */
export const countLabel = (category: LibraryCategory): string => {
  const count = category.content_count;
  if (typeof count !== 'number') {
    return '';
  }
  const word = ITEM_NAMES[(category.name ?? '').trim().toLowerCase()] ?? 'Items';
  return `${count} ${count === 1 ? word.replace(/s$/, '') : word}`;
};

/**
 * One category in the grid: a gold-edged card with the category picture filling
 * the top and the name and item count on a cream strip underneath.
 *
 * If the picture file is missing the server answers with an HTML error page
 * rather than a 404 image, so `onError` swaps in the category's letter instead
 * of leaving an empty box.
 */
export const CategoryTile: React.FC<CategoryTileProps> = ({category, onPress}) => (
  <GoldTile
    name={category.name}
    imageUrl={category.image_url}
    letter={categoryInitial(category)}
    subtitle={countLabel(category)}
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

  const [categories, setCategories] = useState<LibraryCategory[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const term = search.trim();

  const load = useCallback(async (isRefresh: boolean) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const library = await fetchLibrary();
      setCategories(library.categories);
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
    return categories.filter(category => (category.name ?? '').toLowerCase().includes(needle));
  }, [categories, term]);

  const openCategory = useCallback(
    (category: LibraryCategory) => {
      navigation.navigate('Category', {categoryId: category.id, categoryName: category.name});
    },
    [navigation],
  );

  // The profile and the bell both lead to Settings, where the account and the
  // reminders live.
  const openSettings = useCallback(() => {
    navigation.navigate('Home', {screen: 'Settings'});
  }, [navigation]);

  const renderTile = useCallback(
    ({item}: {item: LibraryCategory}) => (
      <CategoryTile category={item} onPress={() => openCategory(item)} />
    ),
    [openCategory],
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
      <View style={s.header}>
        <View style={s.titleRow}>
          <CustomText color={palette.title} style={s.title} numberOfLines={1} adjustsFontSizeToFit>
            Sacred Library
          </CustomText>
          <MaterialDesignIcons name="flower-outline" size={26} color={palette.title} />
        </View>
        {/* <Pressable
          onPress={openSettings}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Profile and settings">
          <MaterialDesignIcons name="account-circle-outline" size={32} color={palette.icon} />
        </Pressable>
        <Pressable
          onPress={openSettings}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Notifications and reminders">
          <MaterialDesignIcons name="bell-outline" size={30} color={palette.icon} />
        </Pressable> */}
      </View>

      <LibrarySearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search categories..."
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
        contentContainerStyle={s.gridContent}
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
            {term ? 'Matching categories' : 'Categories'}
          </CustomText>
        }
        ListEmptyComponent={
          <CustomText variant="body" color={palette.muted} style={s.gridEmpty}>
            {term ? `No categories match "${term}".` : 'No categories are available yet.'}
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
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      marginHorizontal: 20,
      marginTop: 12,
      marginBottom: 18,
    },
    titleRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    title: {
      flexShrink: 1,
      fontSize: 26,
      lineHeight: 34,
      fontFamily: TITLE_FONT,
      fontWeight: '700',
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
      gap: 14,
    },
    section: {
      fontSize: 20,
      fontFamily: Fonts.semiBold,
      marginBottom: 14,
    },
  });

export default SacredLibraryScreen;
