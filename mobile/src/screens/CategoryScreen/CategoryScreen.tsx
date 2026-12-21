import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useFocusEffect} from '@react-navigation/native';
import CustomText from '../../components/CustomText/CustomText';
import LibraryHeader from '../../components/LibraryHeader/LibraryHeader';
import AppTabBar, {useTabBarSpace} from '../../components/AppTabBar/AppTabBar';
import LibrarySearchBar from '../../components/LibrarySearchBar/LibrarySearchBar';
import GoldTile from '../../components/GoldTile/GoldTile';
import SacredContentCard from '../../components/SacredContentCard/SacredContentCard';
import {useTheme} from '../../context/ThemeContext';
import {getFavoriteContentIds, toggleFavoriteContent} from '../../database/database';
import {errorMessage} from '../../services/api';
import {onServerRecovered} from '../../services/serverStatus';
import {
  LibraryContent,
  LibrarySubcategory,
  categoryInitial,
  countEntries,
  countLabel,
  fetchLibraryContents,
  fetchLibrarySubcategories,
} from '../../services/library';
import {RootStackParamList} from '../../navigation/types';
import {t} from '../../i18n';
import {displayName, titleOf, noteOf} from '../../services/localized';

type Props = NativeStackScreenProps<RootStackParamList, 'Category'>;

type SubcategoryTileProps = {
  subcategory: LibrarySubcategory;
  subtitle: string;
  onPress: () => void;
};

const SubcategoryTile: React.FC<SubcategoryTileProps> = ({subcategory, subtitle, onPress}) => (
  <GoldTile
    name={displayName(subcategory.name)}
    imageUrl={subcategory.image_url}
    letter={categoryInitial(subcategory)}
    subtitle={subtitle}
    onPress={onPress}
  />
);

/**
 * Category screen.
 *
 * When the category has subcategories the entries are grouped behind a
 * subcategory grid, so the reader drills category -> subcategory -> content.
 * A category without subcategories keeps the original behaviour and lists its
 * entries directly, with the server-side, debounced search box.
 */
const CategoryScreen: React.FC<Props> = ({navigation, route}) => {
  const {categoryId, categoryName} = route.params;
  const {colors} = useTheme();
  const s = styles(colors);
  const tabBarSpace = useTabBarSpace();
  const clearOfBar = {paddingBottom: tabBarSpace + 16};

  const [subcategories, setSubcategories] = useState<LibrarySubcategory[]>([]);
  const [mode, setMode] = useState<'subs' | 'contents'>('subs');
  const [contents, setContents] = useState<LibraryContent[]>([]);
  const [search, setSearch] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  // Entries per subcategory, for the line under each card.
  const [counts, setCounts] = useState<Record<number, number> | null>(null);

  const loadedTermRef = useRef<string | null>(null);
  const requestRef = useRef(0);
  const searchRef = useRef('');

  useEffect(() => {
    searchRef.current = search.trim();
  }, [search]);

  useFocusEffect(
    useCallback(() => {
      getFavoriteContentIds()
        .then(setFavoriteIds)
        .catch(() => setFavoriteIds([]));
    }, []),
  );

  const fetchFor = useCallback(
    async (term: string) => {
      const request = ++requestRef.current;
      loadedTermRef.current = term;
      setSearching(true);
      try {
        const found = await fetchLibraryContents(
          term ? {categoryId, search: term} : {categoryId},
        );
        if (requestRef.current !== request) {
          return;
        }
        setContents(found);
        setError('');
      } catch (err) {
        if (requestRef.current === request) {
          setError(errorMessage(err));
          loadedTermRef.current = null;
        }
      } finally {
        if (requestRef.current === request) {
          setSearching(false);
        }
      }
    },
    [categoryId],
  );

  const load = useCallback(
    async (isRefresh: boolean) => {
      isRefresh ? setRefreshing(true) : setLoading(true);
      try {
        let subs: LibrarySubcategory[] = [];
        try {
          subs = await fetchLibrarySubcategories(categoryId);
        } catch {
          subs = [];
        }

        if (subs.length > 0) {
          setSubcategories(subs);
          setContents([]);
          setMode('subs');
          setError('');
          // Not awaited: the cards show straight away and the counts follow.
          fetchLibraryContents({categoryId})
            .then(found => setCounts(countEntries(found, 'subcategory_id')))
            .catch(() => {});
          return;
        }

        setSubcategories([]);
        setMode('contents');
        await fetchFor(searchRef.current);
      } finally {
        isRefresh ? setRefreshing(false) : setLoading(false);
      }
    },
    [categoryId, fetchFor],
  );

  useEffect(() => {
    load(false);
  }, [load]);

  useEffect(() => onServerRecovered(() => load(true)), [load]);

  useEffect(() => {
    if (mode !== 'contents') {
      return;
    }

    const term = search.trim();

    if (!term) {
      if (loadedTermRef.current === '') {
        setSearching(false);
        return;
      }
      fetchFor('');
      return;
    }

    const timer = setTimeout(() => fetchFor(term), 300);
    return () => clearTimeout(timer);
  }, [categoryId, mode, search, fetchFor]);

  const onToggleFavorite = useCallback(async (content: LibraryContent) => {
    try {
      const saved = await toggleFavoriteContent(content.id, content.title);
      setFavoriteIds(previous =>
        saved
          ? [content.id, ...previous.filter(id => id !== content.id)]
          : previous.filter(id => id !== content.id),
      );
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  const isFavorite = useCallback((id: number) => favoriteIds.includes(id), [favoriteIds]);

  const term = search.trim();
  const visibleSubs = useMemo(() => {
    if (!term) {
      return subcategories;
    }
    const needle = term.toLowerCase();
    return subcategories.filter(sub => `${sub.name} ${displayName(sub.name)}`.toLowerCase().includes(needle));
  }, [subcategories, term]);

  const visibleContents = useMemo(() => {
    if (!term) {
      return contents;
    }
    const needle = term.toLowerCase();
    return contents.filter(
      c =>
        `${c.title} ${titleOf(c)}`.toLowerCase().includes(needle) ||
        `${c.short_description ?? ''} ${noteOf(c, 'short_description')}`
          .toLowerCase()
          .includes(needle),
    );
  }, [contents, term]);

  if (loading) {
    return (
      <SafeAreaView style={s.screen} edges={['top']}>
        <LibraryHeader title={displayName(categoryName)} onBack={navigation.goBack} />
        <ActivityIndicator size="large" color={colors.primary} style={s.spinner} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <LibraryHeader title={displayName(categoryName)} onBack={navigation.goBack} />
      <LibrarySearchBar
        value={search}
        onChangeText={setSearch}
        placeholder={t('Search {0}', [displayName(categoryName)])}
      />

      {error ? (
        <CustomText variant="caption" color={colors.error} style={s.error}>
          {error}
        </CustomText>
      ) : null}

      {mode === 'subs' ? (
        <FlatList
          data={visibleSubs}
          keyExtractor={item => String(item.id)}
          numColumns={2}
          contentContainerStyle={clearOfBar}
          columnWrapperStyle={s.column}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <CustomText color={colors.secondaryTextColor} style={s.empty}>
              {term ? t('Nothing matches "{0}".', [term]) : t('{0} has no subcategories yet.', [displayName(categoryName)])}
            </CustomText>
          }
          renderItem={({item}) => (
            <SubcategoryTile
              subcategory={item}
              subtitle={countLabel(categoryName, counts ? counts[item.id] ?? 0 : undefined)}
              onPress={() =>
                navigation.navigate('Subcategory', {
                  categoryId,
                  categoryName,
                  subcategoryId: item.id,
                  subcategoryName: item.name,
                })
              }
            />
          )}
        />
      ) : searching ? (
        <ActivityIndicator color={colors.primary} style={s.spinner} />
      ) : (
        <FlatList
          data={visibleContents}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={[visibleContents.length === 0 && s.empty, clearOfBar]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <CustomText color={colors.secondaryTextColor}>
              {term
                ? t('Nothing in {0} matches "{1}".', [displayName(categoryName), term])
                : t('{0} has nothing published yet.', [displayName(categoryName)])}
            </CustomText>
          }
          renderItem={({item}) => (
            <SacredContentCard
              content={item}
              isFavorite={isFavorite(item.id)}
              onToggleFavorite={() => onToggleFavorite(item)}
              onPress={() => navigation.navigate('Content', {contentId: item.id})}
            />
          )}
        />
      )}
      <AppTabBar
        active="Library"
        onSelect={name => navigation.popTo('Home', {screen: name})}
      />
    </SafeAreaView>
  );
};

const styles = (colors: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    spinner: {
      flex: 1,
      justifyContent: 'flex-start',
      marginTop: 40,
    },
    error: {
      marginHorizontal: 16,
      marginTop: 8,
    },
    column: {
      paddingHorizontal: 20,
      justifyContent: 'space-between',
    },
    empty: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      textAlign: 'center',
    },
  });

export default CategoryScreen;
