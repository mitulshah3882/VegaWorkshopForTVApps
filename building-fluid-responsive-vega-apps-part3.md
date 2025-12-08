# Vega Performance Series, Part 3: Optimizing for Fluidity and Responsiveness

## Introduction

In [Part 1](building-fluid-responsive-vega-apps-part1.md), we covered the key metrics for measuring fluidity and responsiveness. In [Part 2](building-fluid-responsive-vega-apps-part2.md), we walked through real examples of identifying performance issues using the KPI Visualizer and Perfetto traces. Now let's fix those problems.

This article covers the optimization techniques for the issues identified in Part 2. We'll show the optimized implementations and explain why they work.

> **Sample Code**: The examples in this series are based on the [Vega Developer Workshop for TV Apps](https://github.com/efahsl/vega-developer-workshop-for-tv-apps?tab=readme-ov-file) repository. The README includes a hands-on workshop you can follow along with if you'd like to experiment with these patterns yourself.

---

## Fixing UI Fluidity Issues (Example 1)

In Part 2, we identified that the degraded `ContentRowComponent` had severe UI fluidity issues: 30 instances of 5+ consecutive dropped frames and only ~11 FPS during navigation. The root cause was blocking focus handlers and improper list configuration.

### The Optimized Implementation

Here's the optimized version using Vega's `Carousel` component (version 3.0.0):

```tsx
import {Carousel, CarouselRenderInfo} from '@amzn/kepler-ui-components';

const ContentRowComponent = ({row, onItemPress}) => {
  // Data adapter functions for Carousel 3.0.0
  const getItem = useCallback((index: number) => {
    if (index >= 0 && index < row.items.length) {
      return row.items[index];
    }
    return undefined;
  }, [row.items]);

  const getItemCount = useCallback(() => row.items.length, [row.items]);

  const getItemKey = useCallback(
    (info: CarouselRenderInfo) => `${info.index}-${info.item.id}`,
    []
  );

  const notifyDataError = useCallback((error: any) => false, []);

  const renderItem = useCallback(({item, index}: CarouselRenderInfo) => {
    return (
      <MovieCard
        item={item}
        onPress={() => onItemPress(item)}
      />
    );
  }, [onItemPress]);

  return (
    <View style={styles.rowContainer}>
      <Text style={styles.rowHeader}>{row.title}</Text>
      <Carousel
        orientation="horizontal"
        dataAdapter={{
          getItem,
          getItemCount,
          getItemKey,
          notifyDataError,
        }}
        renderItem={renderItem}
        selectionStrategy="anchored"
        hasPreferredFocus={false}
        renderedItemsCount={10}
        numOffsetItems={2}
      />
    </View>
  );
};


// Memoized card component to prevent unnecessary re-renders
const MovieCard = React.memo(({item, onPress}) => {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={onPress}>
      <Image
        source={{uri: item.images.thumbnail_450x253}}
        style={styles.thumbnail}
        resizeMode="cover"
      />
    </Pressable>
  );
});
```

### Why This Works

1. **Vega's `Carousel` component**: Optimized for TV with native-level performance, built-in recycling, and focus management. It's specifically designed for horizontal content rows.

2. **Automatic layout calculation**: Carousel 3.0.0 determines item layouts automatically, eliminating the need for manual dimension configuration.

3. **Data adapter pattern**: The `dataAdapter` prop provides efficient data access through `getItem` and `getItemCount`, enabling better memory management for large lists.

4. **Memoized callbacks**: Using `useCallback` ensures function references stay stable across renders.

5. **Memoized card component**: `React.memo()` prevents re-renders when props haven't changed.

6. **Simple focus handlers**: Just updating a boolean state for the focus indicator: no blocking computation.

### Alternative: Optimized FlatList

If you must use `FlatList` instead of `Carousel`, configure it properly:

```tsx
<FlatList
  data={row.items}
  horizontal
  getItemLayout={(data, index) => ({
    length: ITEM_WIDTH,
    offset: ITEM_WIDTH * index,
    index,
  })}
  windowSize={5}
  initialNumToRender={5}
  maxToRenderPerBatch={5}
  renderItem={renderItem} // Memoized function reference
/>
```

**Key optimizations:**
- `getItemLayout`: Eliminates the need to measure each item dynamically
- `windowSize`: Limits how many items are rendered outside the viewport
- `initialNumToRender`: Controls initial render batch size
- `maxToRenderPerBatch`: Limits items rendered per frame

### Results After Optimization

**Optimized Implementation (Actual Test Results):**
```
App Event Response Time - Focus:     1.1ms - 7.6ms (mean: 3.9ms)
3+ Consecutive Dropped Frames:       16 instances
5+ Consecutive Dropped Frames:       15 instances
5+ Consecutive Delayed Events:       0 instances
GWSI Average FPS:                    30.1 fps
```

| Metric | Degraded | Optimized | Improvement |
|--------|----------|-----------|-------------|
| Focus Response Time (max) | 64.5ms | 7.6ms | **88% faster** |
| Focus Response Time (mean) | 5.6ms | 3.9ms | **30% faster** |
| 3+ Consecutive Dropped Frames | 30 | 16 | **47% fewer** |
| 5+ Consecutive Dropped Frames | 30 | 15 | **50% fewer** |
| GWSI Average FPS | 11 fps | 30 fps | **173% improvement** |

---


## Fixing Key Pressed/Released Latency Issues (Example 2)

In Part 2, we identified that the degraded `DetailsScreen` had high latency due to heavy computation in focus handlers: filtering/sorting 2000 items, string operations, and non-native animations.

### The Optimized Implementation

Here's the optimized version with clean, fast focus handlers:

```tsx
const DetailsScreen = ({route, navigation}) => {
  const {banner, title, description, videoUrl} = route.params;
  const [playFocused, setPlayFocused] = useState(false);
  const [watchlistFocused, setWatchlistFocused] = useState(false);
  const [backFocused, setBackFocused] = useState(false);

  // Animation value for native-driven animations
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // OPTIMIZED: Focus handlers do minimal work
  const handlePlayFocus = useCallback(() => {
    setPlayFocused(true);
    
    // Native driver keeps animation work off the JS thread
    Animated.spring(scaleAnim, {
      toValue: 1.05,
      useNativeDriver: true, // Critical for performance
    }).start();
  }, [scaleAnim]);

  const handlePlayBlur = useCallback(() => {
    setPlayFocused(false);
    
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handleWatchlistFocus = useCallback(() => {
    setWatchlistFocused(true);
  }, []);

  const handleWatchlistBlur = useCallback(() => {
    setWatchlistFocused(false);
  }, []);

  const handleBackFocus = useCallback(() => {
    setBackFocused(true);
  }, []);

  const handleBackBlur = useCallback(() => {
    setBackFocused(false);
  }, []);

  const handlePlay = useCallback(() => {
    navigation.navigate('VideoPlayer', {videoUrl});
  }, [navigation, videoUrl]);

  return (
    <ImageBackground source={{uri: banner}} style={styles.background}>
      <View style={styles.overlay}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        
        <View style={styles.buttonContainer}>
          <Animated.View style={{transform: [{scale: scaleAnim}]}}>
            <Pressable
              style={[styles.button, playFocused && styles.buttonFocused]}
              onPress={handlePlay}
              onFocus={handlePlayFocus}
              onBlur={handlePlayBlur}>
              <Text style={styles.buttonText}>Play</Text>
            </Pressable>
          </Animated.View>

          <Pressable
            style={[styles.button, watchlistFocused && styles.buttonFocused]}
            onPress={handleAddToWatchlist}
            onFocus={handleWatchlistFocus}
            onBlur={handleWatchlistBlur}>
            <Text style={styles.buttonText}>Add to Watchlist</Text>
          </Pressable>

          <Pressable
            style={[styles.button, backFocused && styles.buttonFocused]}
            onPress={() => navigation.goBack()}
            onFocus={handleBackFocus}
            onBlur={handleBackBlur}>
            <Text style={styles.buttonText}>Back</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
};
```


### Why This Works

1. **Minimal focus handlers**: Each handler just updates a boolean state for visual feedback. No heavy computation.

2. **Native-driven animations**: `useNativeDriver: true` keeps animation work off the JS thread entirely.

3. **Memoized callbacks**: Using `useCallback` ensures stable function references.

4. **No unnecessary state updates**: Only updating what's needed for visual feedback.

### Deferring Heavy Work

If you need to do heavy computation (like calculating recommendations), defer it until after the interaction completes:

```tsx
import {InteractionManager} from 'react-native';

const handlePlayFocus = useCallback(() => {
  setPlayFocused(true); // Immediate visual feedback
  
  // Defer heavy work until after the interaction completes
  InteractionManager.runAfterInteractions(() => {
    calculateRecommendations();
  });
}, []);

const calculateRecommendations = () => {
  // Now this heavy work doesn't block the focus event
  const filtered = MOCK_CATALOG.filter(item => 
    item.genre === 'Action' && item.rating > 3.5
  );
  const sorted = filtered.sort((a, b) => b.rating - a.rating);
  setRecommendations(sorted.slice(0, 20));
};
```

**Why this works**: `InteractionManager.runAfterInteractions()` schedules work to run after the current interaction (focus change) completes, keeping the UI responsive.

### Using Debouncing for Rapid Navigation

If users might rapidly navigate through many items, debounce non-essential focus work:

```tsx
import debounce from 'lodash/debounce';

const debouncedCalculateRecommendations = useCallback(
  debounce(() => {
    calculateRecommendations();
  }, 300),
  []
);

const handleFocus = (item) => {
  setFocused(true); // Immediate visual feedback
  debouncedCalculateRecommendations(); // Deferred, debounced computation
};
```

---

## Summary

Building fluid and responsive apps for Fire TV requires attention to how your app *feels*, not just how fast it runs.

**Key takeaways from this series:**

1. **Use the right components**: Vega's `Carousel` (from `@amzn/kepler-ui-components`) is optimized for TV with native recycling and focus management; prefer it over generic `FlatList` for content rows.

2. **Keep focus handlers simple**: Just update visual state. Defer heavy work with `InteractionManager.runAfterInteractions()`.

3. **Use native-driven animations**: Always set `useNativeDriver: true` to keep animation work off the JS thread.

4. **Memoize appropriately**: Use `React.memo()`, `useCallback()`, and `useMemo()` to prevent unnecessary re-renders.

5. **Measure regularly**: Run KPI Visualizer tests throughout development, not just before release. Test with release builds for accurate performance data.

6. **Use Perfetto for deep analysis**: When KPIs indicate problems, traces reveal the root cause at microsecond granularity.

For comprehensive optimization guidance, see [App Performance Best Practices](https://developer.amazon.com/docs/vega/latest/best_practices.html).

## Additional Resources

### Performance Measurement
- [Measure App KPIs](https://developer.amazon.com/docs/vega/0.21/measure-app-kpis.html)
- [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/0.21/fluidity-foreground.html)
- [Inspect Traces](https://developer.amazon.com/docs/vega/0.21/inspect-traces.html)

### Optimization Guidance
- [App Performance Best Practices](https://developer.amazon.com/docs/vega/latest/best_practices.html)
- [App Performance FAQ](https://developer.amazon.com/docs/vega/0.21/faq.html)

### Debugging Tools
- [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/0.21/js-thread-perf.html)
- [Monitor CPU Usage](https://developer.amazon.com/docs/vega/0.21/monitor-cpu-usage.html)

---

*Last updated: December 2025*
