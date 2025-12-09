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

In Part 2, we identified that the degraded `DetailsScreen` had dropped frames and slower focus response due to non-native animations and blocking work in focus handlers.

### The Optimized Implementation

Here's the optimized version with clean, fast focus handlers:

```tsx
const DetailsScreen = ({route, navigation}) => {
  const {banner, title, description, videoUrl} = route.params;
  const [playFocused, setPlayFocused] = useState(false);
  const [watchlistFocused, setWatchlistFocused] = useState(false);
  const [backFocused, setBackFocused] = useState(false);

  const handlePlay = () => {
    navigation.navigate('VideoPlayer', {videoUrl});
  };

  const handleAddToWatchlist = () => {
    console.log('Add to Watchlist pressed for:', title);
  };

  return (
    <ImageBackground source={{uri: banner}} style={styles.background}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          
          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.playButton, playFocused && styles.buttonFocused]}
              onPress={handlePlay}
              onFocus={() => setPlayFocused(true)}
              onBlur={() => setPlayFocused(false)}
              hasTVPreferredFocus>
              <Text style={styles.buttonText}>Play</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.watchlistButton, watchlistFocused && styles.buttonFocused]}
              onPress={handleAddToWatchlist}
              onFocus={() => setWatchlistFocused(true)}
              onBlur={() => setWatchlistFocused(false)}>
              <Text style={styles.buttonText}>Add to Watchlist</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.backButton, backFocused && styles.buttonFocused]}
              onPress={() => navigation.goBack()}
              onFocus={() => setBackFocused(true)}
              onBlur={() => setBackFocused(false)}>
              <Text style={styles.buttonText}>Back</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
};
```

### Why This Works

1. **Minimal focus handlers**: Each handler just updates a boolean state: `() => setPlayFocused(true)`. No blocking computation, no animations.

2. **No non-native animations**: The degraded version used `useNativeDriver: false` which runs animation calculations on the JS thread. The optimized version uses simple CSS-like style changes for focus indication.

3. **Pre-defined styles**: Focus styles are defined in the StyleSheet, not computed inline on every render.

4. **No unnecessary state**: Only tracking what's needed for visual feedback.

### Perfetto Trace Comparison

The improvement is dramatic when comparing `UIManagerBinding::dispatchEvent` durations in the Perfetto traces:

| Metric | Degraded | Optimized | Improvement |
|--------|----------|-----------|-------------|
| Max event duration | 101.67ms | 1.60ms | **63x faster** |
| Avg event duration | 32.06ms | 0.80ms | **40x faster** |

In the degraded trace, focus events on the Play button took over 100ms to process. In the optimized trace, the same events complete in under 2ms. This 63x improvement in event processing time is what eliminates the dropped frames and improves responsiveness.

### Results After Optimization

**Optimized Implementation (Actual Test Results):**
```
App Event Response Time - Focus:     1.3ms - 13.6ms (mean: 2.7ms)
3+ Consecutive Dropped Frames:       0 instances
5+ Consecutive Dropped Frames:       0 instances
5+ Consecutive Delayed Events:       0 instances
GWSI Animating FPS:                  62 fps
```

| Metric | Degraded | Optimized | Improvement |
|--------|----------|-----------|-------------|
| Focus Response Time (mean) | 4.1ms | 2.7ms | **34% faster** |
| Focus Response Time (max) | 14.4ms | 13.6ms | **6% faster** |
| 5+ Consecutive Dropped Frames | 12 | 0 | **100% fewer** |
| GWSI Animating FPS | 55 fps | 62 fps | **13% improvement** |

The optimized version eliminates dropped frames entirely and achieves near-60fps animation performance by keeping the JS thread free for input processing.

### Adding Animations the Right Way

If you want focus animations, use native-driven animations:

```tsx
const scaleAnim = useRef(new Animated.Value(1)).current;

const handlePlayFocus = () => {
  setPlayFocused(true);
  
  // Native driver keeps animation work off the JS thread
  Animated.spring(scaleAnim, {
    toValue: 1.05,
    useNativeDriver: true, // Critical for performance!
  }).start();
};

const handlePlayBlur = () => {
  setPlayFocused(false);
  
  Animated.spring(scaleAnim, {
    toValue: 1,
    useNativeDriver: true,
  }).start();
};
```

The key difference is `useNativeDriver: true`: this offloads animation calculations to the native UI thread, leaving the JS thread free to process the next input event.

### Deferring Heavy Work

If you need to do heavy computation (like calculating recommendations), defer it until after the interaction completes:

```tsx
import {InteractionManager} from 'react-native';

const handlePlayFocus = () => {
  setPlayFocused(true); // Immediate visual feedback
  
  // Defer heavy work until after the interaction completes
  InteractionManager.runAfterInteractions(() => {
    calculateRecommendations();
  });
};
```

**Why this works**: `InteractionManager.runAfterInteractions()` schedules work to run after the current interaction (focus change) completes, keeping the UI responsive.

For rapid navigation scenarios, consider debouncing non-essential focus work with `lodash/debounce` to avoid triggering expensive operations on every focus change.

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
