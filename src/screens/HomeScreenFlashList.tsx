import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  findNodeHandle,
  ScrollView,
} from 'react-native';
import {FocusManager} from '@amazon-devices/react-native-kepler';
import {FlashList} from '@amazon-devices/shopify__flash-list';
import type {NativeStackScreenProps} from '@amazon-devices/react-navigation__native-stack';
import type {RootStackParamList} from '../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

interface MovieItem {
  id: string;
  title: string;
  description: string;
  category: string;
  trending: boolean;
  images: {
    thumbnail_450x253: string;
    poster_16x9: string;
  };
  sources: Array<{
    type: string;
    url: string;
  }>;
}

interface ContentRow {
  title: string;
  items: MovieItem[];
}

const ITEM_WIDTH = 400;
const ITEM_HEIGHT = 225;
const FOCUS_BORDER_WIDTH = 4;
const ITEM_TOTAL_WIDTH = ITEM_WIDTH + FOCUS_BORDER_WIDTH * 2 + 10; // Including margin

/**
 * OPTIMIZED HomeScreen using FlashList
 * 
 * FlashList best practices applied:
 * - estimatedItemSize for pre-rendering optimization
 * - React.memo on MovieCard to enable recycling
 * - No key prop on item components (FlashList handles this)
 * - useCallback for stable function references
 */
const HomeScreenFlashList = ({navigation}: Props) => {
  const [contentRows, setContentRows] = useState<ContentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const firstItemRef = useRef(null);

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    if (contentRows.length > 0 && firstItemRef.current) {
      const handle = findNodeHandle(firstItemRef.current);
      if (handle) {
        FocusManager.focus(handle);
      }
    }
  }, [contentRows]);

  const fetchMovies = async () => {
    try {
      const response = await fetch(
        'https://raw.githubusercontent.com/efahsl/scrap-tv-feed/refs/heads/main/catalog-fullUrls-720p.json',
      );
      const data = await response.json();
      const movies: MovieItem[] = data.items || [];

      const rows: ContentRow[] = [];

      const trendingItems = movies.filter(item => item.trending === true);
      if (trendingItems.length > 0) {
        rows.push({title: 'Trending Now', items: trendingItems});
      }

      const categoryMap = new Map<string, MovieItem[]>();
      movies.forEach(item => {
        if (!categoryMap.has(item.category)) {
          categoryMap.set(item.category, []);
        }
        categoryMap.get(item.category)!.push(item);
      });

      categoryMap.forEach((items, category) => {
        rows.push({title: category, items: items});
      });

      setContentRows(rows);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemPress = useCallback(
    (item: MovieItem) => {
      navigation.navigate('Details', {
        banner: item.images.poster_16x9,
        title: item.title,
        description: item.description,
        videoUrl: item.sources[0]?.url || '',
      });
    },
    [navigation],
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {contentRows.map((row, rowIndex) => (
        <ContentRowComponent
          key={row.title}
          row={row}
          isFirstRow={rowIndex === 0}
          firstItemRef={rowIndex === 0 ? firstItemRef : null}
          onItemPress={handleItemPress}
        />
      ))}
    </ScrollView>
  );
};

interface ContentRowProps {
  row: ContentRow;
  isFirstRow: boolean;
  firstItemRef: React.RefObject<any> | null;
  onItemPress: (item: MovieItem) => void;
}

const ContentRowComponent = React.memo(
  ({row, isFirstRow, firstItemRef, onItemPress}: ContentRowProps) => {
    const renderItem = useCallback(
      ({item, index}: {item: MovieItem; index: number}) => {
        return (
          <MovieCard
            item={item}
            ref={isFirstRow && index === 0 ? firstItemRef : null}
            onPress={onItemPress}
          />
        );
      },
      [isFirstRow, firstItemRef, onItemPress],
    );

    // FlashList keyExtractor - stable function
    const keyExtractor = useCallback(
      (item: MovieItem) => item.id,
      [],
    );

    return (
      <View style={styles.rowContainer}>
        <Text style={styles.rowHeader}>{row.title}</Text>
        <FlashList
          data={row.items}
          horizontal
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={ITEM_TOTAL_WIDTH}
          showsHorizontalScrollIndicator={false}
          drawDistance={ITEM_TOTAL_WIDTH * 2}
        />
      </View>
    );
  },
);

interface MovieCardProps {
  item: MovieItem;
  onPress: (item: MovieItem) => void;
}

/**
 * Memoized MovieCard for FlashList recycling
 * 
 * Best practices:
 * - No useState for properties that change during recycling
 * - Simple focus handler (just state update)
 * - No key prop (FlashList manages this)
 */
const MovieCard = React.memo(
  React.forwardRef<View, MovieCardProps>(({item, onPress}, ref) => {
    const [focused, setFocused] = useState(false);

    const handlePress = useCallback(() => {
      onPress(item);
    }, [onPress, item]);

    return (
      <Pressable
        ref={ref}
        style={[styles.card, focused && styles.cardFocused]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPress={handlePress}>
        <Image
          source={{uri: item.images.thumbnail_450x253}}
          style={styles.thumbnail}
          resizeMode="cover"
        />
      </Pressable>
    );
  }),
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 60,
  },
  rowContainer: {
    marginBottom: 40,
    paddingLeft: 60,
    height: ITEM_HEIGHT + FOCUS_BORDER_WIDTH * 2 + 80, // Fixed height for FlashList
  },
  rowHeader: {
    color: '#fff',
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  card: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderWidth: FOCUS_BORDER_WIDTH,
    borderColor: 'transparent',
    marginRight: 10,
  },
  cardFocused: {
    borderColor: '#fff',
    borderWidth: FOCUS_BORDER_WIDTH,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  loadingText: {
    color: '#fff',
    fontSize: 32,
  },
});

export default HomeScreenFlashList;
