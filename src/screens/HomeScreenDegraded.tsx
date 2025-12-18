/**
 * DEGRADED HomeScreen - For Performance Testing
 *
 * This file demonstrates common anti-patterns that impact BOTH:
 * - UI Fluidity (dropped frames during scrolling/navigation)
 * - Key Pressed/Released Latency (slow response to D-pad input)
 *
 * Anti-patterns included:
 *
 * FLUIDITY ISSUES:
 * 1. Using FlatList instead of Carousel without optimization props
 * 2. Missing getItemLayout - forces measurement of each item
 * 3. Anonymous functions in renderItem - no memoization possible
 * 4. Missing React.memo on child components
 *
 * RESPONSIVENESS ISSUES:
 * 5. Blocking computation in focus handlers (simulating entitlement checks)
 * 6. Non-native animations (useNativeDriver: false)
 * 7. Inline style computation on every render
 */

import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  findNodeHandle,
  ScrollView,
  FlatList,
  Animated,
} from 'react-native';
import {FocusManager} from '@amazon-devices/react-native-kepler';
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

const HomeScreenDegraded = ({navigation}: Props) => {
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
        rows.push({
          title: 'Trending Now',
          items: trendingItems,
        });
      }

      const categoryMap = new Map<string, MovieItem[]>();
      movies.forEach(item => {
        if (!categoryMap.has(item.category)) {
          categoryMap.set(item.category, []);
        }
        categoryMap.get(item.category)!.push(item);
      });

      categoryMap.forEach((items, category) => {
        rows.push({
          title: category,
          items: items,
        });
      });

      setContentRows(rows);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  // ANTI-PATTERN: Function recreated on every render (not memoized)
  const handleItemPress = (item: MovieItem) => {
    navigation.navigate('Details', {
      banner: item.images.poster_16x9,
      title: item.title,
      description: item.description,
      videoUrl: item.sources[0]?.url || '',
    });
  };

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
        <ContentRowComponentDegraded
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

// ANTI-PATTERN: Component not wrapped in React.memo
const ContentRowComponentDegraded = ({
  row,
  isFirstRow,
  firstItemRef,
  onItemPress,
}: ContentRowProps) => {
  return (
    <View style={styles.rowContainer}>
      <Text style={styles.rowHeader}>{row.title}</Text>
      {/* ANTI-PATTERN: Using FlatList without optimization props */}
      <FlatList
        data={row.items}
        horizontal
        showsHorizontalScrollIndicator={false}
        // MISSING: getItemLayout - forces measurement of each item
        // MISSING: windowSize optimization
        // MISSING: initialNumToRender
        // MISSING: maxToRenderPerBatch
        renderItem={({item, index}) => (
          // ANTI-PATTERN: Inline component - no memoization possible
          <MovieCardDegraded
            item={item}
            ref={isFirstRow && index === 0 ? firstItemRef : null}
            onPress={() => onItemPress(item)} // ANTI-PATTERN: Anonymous function
            // ANTI-PATTERN: New object reference every render
            extraData={{timestamp: Date.now(), renderCount: Math.random()}}
          />
        )}
        // ANTI-PATTERN: Anonymous function for keyExtractor
        keyExtractor={(item) => item.id}
      />
    </View>
  );
};

interface MovieCardProps {
  item: MovieItem;
  onPress: () => void;
  extraData?: any;
}

/**
 * Simulates blocking work that might happen in a real app:
 * - Checking user entitlements/subscriptions
 * - Reading from local storage synchronously
 * - Processing analytics data
 */
const simulateBlockingWork = (duration: number) => {
  const start = Date.now();
  let result = 0;
  while (Date.now() - start < duration) {
    // Intensive computation to ensure JS thread is truly blocked
    for (let i = 0; i < 1000; i++) {
      result += Math.sqrt(i) * Math.sin(i);
    }
  }
  // Prevent optimization from removing the loop
  if (result === -999999) console.log(result);
};

// ANTI-PATTERN: Component not wrapped in React.memo
const MovieCardDegraded = React.forwardRef<View, MovieCardProps>(
  ({item, onPress, extraData}, ref) => {
    const [focused, setFocused] = useState(false);

    // Animation value for non-native animation
    const scaleAnim = useRef(new Animated.Value(1)).current;

    /**
     * ANTI-PATTERN: Blocking work + non-native animation in focus handler
     *
     * Real scenario: Developer checks if user has access to content on focus,
     * and adds a "premium" scale animation for visual feedback.
     */
    const handleFocus = () => {
      setFocused(true);

      // BAD: Simulating synchronous entitlement/subscription check (50ms)
      // In real apps, this might be reading from AsyncStorage synchronously
      simulateBlockingWork(50);

      // BAD: Non-native animation - runs on JS thread, blocking input processing
      Animated.spring(scaleAnim, {
        toValue: 1.05,
        useNativeDriver: false, // Blocks JS thread!
        friction: 8,
        tension: 100,
      }).start();
    };

    const handleBlur = () => {
      setFocused(false);

      // BAD: More blocking work on blur (20ms)
      simulateBlockingWork(20);

      // BAD: Non-native animation on blur
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: false,
        friction: 8,
      }).start();
    };

    // ANTI-PATTERN: Inline style computation on every render
    const getCardStyle = () => [
      styles.card,
      focused && styles.cardFocused,
      focused && {
        shadowColor: '#fff',
        shadowOffset: {width: 0, height: 0},
        shadowOpacity: 0.5,
        shadowRadius: 8,
      },
    ];

    return (
      <Animated.View style={{transform: [{scale: scaleAnim}]}}>
        <Pressable
          ref={ref}
          style={getCardStyle()}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPress={onPress}>
          <Image
            source={{uri: item.images.thumbnail_450x253}}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        </Pressable>
      </Animated.View>
    );
  },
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

export default HomeScreenDegraded;
