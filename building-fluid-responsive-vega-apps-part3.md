# Vega Performance Series, Part 3: Optimizing for Fluidity and Responsiveness

## Introduction

In [Part 1](building-fluid-responsive-vega-apps-part1.md), we covered the key metrics for measuring fluidity and responsiveness. In [Part 2](building-fluid-responsive-vega-apps-part2.md), we identified performance issues in a degraded home screen implementation using the KPI Visualizer and Perfetto traces. Now let's fix those problems.

This article shows the optimized implementation and explains why it works.

> **Sample Code**: The examples in this series are based on the [Vega Developer Workshop for TV Apps](https://github.com/efahsl/vega-developer-workshop-for-tv-apps) repository. The README includes a hands-on workshop you can follow along with if you'd like to experiment with these patterns yourself.

---

## The Optimized Implementation

In Part 2, we identified that the degraded home screen had:
- **97% fluidity** (target: 99%+)
- **41.4ms max focus response** (target: <16ms)
- **19 instances of 3+ consecutive dropped frames**
- **~50 fps** (target: 60fps)

The root cause was blocking work and non-native animations in focus handlers, combined with an unoptimized FlatList.

### Optimized HomeScreen with Carousel

Here's the optimized version using Vega's `Carousel` component:

```tsx
import {Carousel, ItemInfo} from '@amazon-devices/kepler-ui-components';

const HomeScreen = ({navigation}) => {
  const [contentRows, setContentRows] = useState([]);
  // ... data fetching code ...

  return (
    <ScrollView style={styles.container}>
      {contentRows.map((row, rowIndex) => (
        <ContentRowComponent
          key={row.title}
          row={row}
          onItemPress={handleItemPress}
        />
      ))}
    </ScrollView>
  );
};

const ContentRowComponent = ({row, onItemPress}) => {
  const renderItem = ({item, index}) => {
    return (
      <MovieCard
        item={item}
        onPress={() => onItemPress(item)}
      />
    );
  };

  const itemInfo: ItemInfo[] = [
    {
      view: MovieCard,
      dimension: {width: ITEM_WIDTH, height: ITEM_HEIGHT},
    },
  ];

  return (
    <View style={styles.rowContainer}>
      <Text style={styles.rowHeader}>{row.title}</Text>
      <Carousel
        data={row.items}
        orientation="horizontal"
        itemDimensions={itemInfo}
        renderItem={renderItem}
        getItemForIndex={() => MovieCard}
        keyProvider={(item, index) => `${index}-${item.id}`}
        focusIndicatorType="fixed"
      />
    </View>
  );
};
```

### Optimized MovieCard with Simple Focus Handlers

```tsx
// Memoized to prevent unnecessary re-renders
const MovieCard = React.memo(({item, onPress}) => {
  const [focused, setFocused] = useState(false);

  // GOOD: Minimal focus handler - just updates state
  // No blocking work, no animations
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

**Fluidity Improvements:**

| Fix | Why It Helps |
|-----|--------------|
| Vega's `Carousel` component | Native-level performance with built-in recycling and focus management |
| `itemDimensions` prop | Eliminates dynamic measurement during scroll |
| `React.memo()` on MovieCard | Prevents re-renders when props haven't changed |
| No new object references | Stable props don't trigger unnecessary updates |

**Responsiveness Improvements:**

| Fix | Why It Helps |
|-----|--------------|
| No blocking work in handlers | Focus events complete in <2ms instead of 50ms |
| No non-native animations | JS thread stays free for input processing |
| Pre-defined styles | No inline style computation on every render |
| Simple state updates | `setFocused(true)` is fast and non-blocking |

### Results After Optimization

**Optimized Implementation Results:**
```
App Event Response Time - Focus:     0.9ms - 56.1ms (mean: 6.5ms)
Fluidity %:                          100%
Granular Fluidity %:                 100%
GWSI Animating FPS:                  53-54 fps
```

### Perfetto Trace Comparison

The improvement is clear when comparing `UIManagerBinding::dispatchEvent` durations:

| Metric | Degraded | Optimized | Improvement |
|--------|----------|-----------|-------------|
| Max event duration | 52.66ms | 6.76ms | **87% faster** |
| Avg event duration | 17.39ms | 0.61ms | **96% faster** |

| Metric | Degraded | Optimized | Improvement |
|--------|----------|-----------|-------------|
| Fluidity % | 97% | 100% | **3% improvement** |
| Max frame duration | 62.94ms | 7.54ms | **88% faster** |
| Frames over 16ms | 6 | 0 | **100% fewer** |

The optimized version achieves **100% fluidity** by keeping the JS thread free for rendering and input processing.

---

## Key Optimization Techniques

### 1. Use Vega's Carousel Instead of FlatList

For horizontal content rows, Vega's `Carousel` component (from `@amazon-devices/kepler-ui-components`) significantly outperforms `FlatList`:

```tsx
// GOOD: Use Carousel for content rows
import {Carousel} from '@amazon-devices/kepler-ui-components';

<Carousel
  data={row.items}
  orientation="horizontal"
  itemDimensions={itemInfo}
  renderItem={renderItem}
  focusIndicatorType="fixed"
/>
```

**Why Carousel is better:**
- Native-level recycling and virtualization
- Built-in TV focus management
- Optimized for D-pad navigation
- Automatic layout calculation

If you must use `FlatList`, configure it properly:

```tsx
// If you must use FlatList, optimize it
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
  renderItem={renderItem}
/>
```

### 2. Keep Focus Handlers Simple

Focus handlers should only update visual state:

```tsx
// GOOD: Simple focus handler
onFocus={() => setFocused(true)}
onBlur={() => setFocused(false)}

// BAD: Blocking work in focus handler
const handleFocus = () => {
  setFocused(true);
  simulateBlockingWork(50); // Blocks JS thread!
};
```

### 3. Use Native-Driven Animations

If you need focus animations, use `useNativeDriver: true`:

```tsx
// GOOD: Native-driven animation
Animated.spring(scaleAnim, {
  toValue: 1.05,
  useNativeDriver: true, // Runs on native thread
}).start();

// BAD: Non-native animation
Animated.spring(scaleAnim, {
  toValue: 1.05,
  useNativeDriver: false, // Blocks JS thread!
}).start();
```

### 4. Defer Heavy Work

If you need to do heavy computation on focus, defer it:

```tsx
import {InteractionManager} from 'react-native';

const handleFocus = () => {
  setFocused(true); // Immediate visual feedback
  
  // Defer heavy work until after the interaction
  InteractionManager.runAfterInteractions(() => {
    loadRecommendations();
    trackAnalytics();
  });
};
```

### 5. Memoize Components and Callbacks

Prevent unnecessary re-renders:

```tsx
// Memoize components
const MovieCard = React.memo(({item, onPress}) => {
  // ...
});

// Memoize callbacks
const handleItemPress = useCallback((item) => {
  navigation.navigate('Details', {item});
}, [navigation]);
```

### 6. Avoid Inline Style Computation

Pre-define styles in StyleSheet:

```tsx
// GOOD: Pre-defined styles
<Pressable style={[styles.card, focused && styles.cardFocused]}>

// BAD: Inline style computation
<Pressable style={getCardStyle()}> // Creates new object every render
```

---

## Summary

Building fluid and responsive apps for Fire TV requires attention to how your app *feels*, not just how fast it runs.

**Key takeaways from this series:**

1. **Use the right components**: Vega's `Carousel` is optimized for TV; prefer it over `FlatList` for content rows.

2. **Keep focus handlers simple**: Just update visual state. Defer heavy work with `InteractionManager.runAfterInteractions()`.

3. **Use native-driven animations**: Always set `useNativeDriver: true`.

4. **Memoize appropriately**: Use `React.memo()`, `useCallback()`, and `useMemo()`.

5. **Measure regularly**: Run KPI Visualizer tests throughout development.

6. **Use Perfetto for deep analysis**: When KPIs indicate problems, traces reveal the root cause.

For comprehensive optimization guidance, see [App Performance Best Practices](https://developer.amazon.com/docs/vega/latest/best_practices.html).

## Additional Resources

### Performance Measurement
- [Measure App KPIs](https://developer.amazon.com/docs/vega/latest/measure-app-kpis.html)
- [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/latest/fluidity-foreground.html)
- [Inspect Traces](https://developer.amazon.com/docs/vega/latest/inspect-traces.html)

### Optimization Guidance
- [App Performance Best Practices](https://developer.amazon.com/docs/vega/latest/best_practices.html)
- [App Performance FAQ](https://developer.amazon.com/docs/vega/latest/faq.html)

### Debugging Tools
- [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/latest/js-thread-perf.html)
- [Monitor CPU Usage](https://developer.amazon.com/docs/vega/latest/monitor-cpu-usage.html)

---

*Last updated: December 2025*
