# Vega Performance Series, Part 2: Investigating Performance Issues

## Introduction

In [Part 1](building-fluid-responsive-vega-apps-part1.md), we covered the key metrics for measuring fluidity and responsiveness in Vega apps: UI fluidity, key pressed/released latency, and how to use the KPI Visualizer. Now let's put that knowledge into practice.

This article walks through real examples of identifying performance issues. We'll examine degraded implementations to see exactly how common anti-patterns impact the metrics, then use Perfetto traces to diagnose root causes. In [Part 3](building-fluid-responsive-vega-apps-part3.md), we'll cover the fixes and optimization techniques.

> **Sample Code**: The examples in this series are based on the [Vega Developer Workshop for TV Apps](https://github.com/efahsl/vega-developer-workshop-for-tv-apps?tab=readme-ov-file) repository. The README includes a hands-on workshop you can follow along with if you'd like to experiment with these patterns yourself.

---

## Example 1: Investigating UI Fluidity Issues

Let's walk through a real example of identifying UI fluidity issues. We'll use a sample video streaming app with a home screen that displays content in horizontally scrolling rows: a common pattern for TV apps.

### The Degraded Implementation

Here's a content row implementation with common anti-patterns that cause UI fluidity issues:

```tsx
import {FlatList} from 'react-native';

const ContentRowComponentDegraded = ({row, onItemPress}) => {
  // Problem 1: No memoization on renderItem - creates new function every render
  // Problem 2: Using FlatList without optimization props
  // Problem 3: Heavy computation in render path
  
  return (
    <View style={styles.rowContainer}>
      <Text style={styles.rowHeader}>{row.title}</Text>
      <FlatList
        data={row.items}
        horizontal
        showsHorizontalScrollIndicator={false}
        // Missing: getItemLayout - forces measurement of each item
        // Missing: windowSize optimization
        // Missing: initialNumToRender
        renderItem={({item, index}) => (
          // Problem 4: Inline component definition - no memoization possible
          <MovieCardDegraded 
            item={item} 
            onPress={() => onItemPress(item)}
            // Problem 5: Passing new object reference every render
            extraData={{timestamp: Date.now()}}
          />
        )}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
};


const MovieCardDegraded = ({item, onPress, extraData}) => {
  const [focused, setFocused] = useState(false);

  // Problem 6: Expensive computation on every focus change
  const handleFocus = () => {
    // Simulating expensive work that blocks the JS thread
    const start = Date.now();
    while (Date.now() - start < 50) {
      // Blocking loop - 50ms of wasted time per focus event
    }
    setFocused(true);
  };

  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onFocus={handleFocus}
      onBlur={() => setFocused(false)}
      onPress={onPress}>
      <Image
        source={{uri: item.images.thumbnail_450x253}}
        style={styles.thumbnail}
        resizeMode="cover"
      />
    </Pressable>
  );
};
```

**Anti-patterns in this code:**
- Using `FlatList` without optimization props (`getItemLayout`, `windowSize`, `initialNumToRender`)
- Inline `renderItem` function that creates new references every render
- Blocking computation (50ms) in focus handlers
- Passing new object references as props (`extraData={{timestamp: Date.now()}}`)

### Measuring the Impact

Running the KPI Visualizer on this implementation reveals severe issues:

**Degraded Implementation (Actual Test Results):**
```
App Event Response Time - Focus:     0.6ms - 64.5ms (mean: 5.6ms)
3+ Consecutive Dropped Frames:       30 instances
5+ Consecutive Dropped Frames:       30 instances
5+ Consecutive Delayed Events:       0 instances
GWSI Average FPS:                    10.8 - 11.8 fps
```

The results show:
- **64.5ms max focus response time** from the blocking focus handlers
- **30 instances of consecutive dropped frames** during navigation
- **Only ~11 FPS average** instead of the target 60 FPS

Users navigating through content would feel this as sluggish and unresponsive.

### Analyzing with Perfetto

Every KPI Visualizer test automatically generates Perfetto trace files. These traces provide microsecond-level visibility into what your app was doing during the test.

**Locating trace files:**
```
output/2025-12-03_14-47-18/
├── iter_1_vs_trace    # Perfetto trace for iteration 1
├── iter_2_vs_trace    # Perfetto trace for iteration 2
└── iter_3_vs_trace    # Perfetto trace for iteration 3
```

**Opening traces:**
1. Go to [Perfetto UI](https://ui.perfetto.dev)
2. Drag and drop the `iter_*_vs_trace` file onto the page
3. Or in VS Code with Vega Studio, click the trace file to open it directly

**What to look for in the trace:**

1. **JS Thread blocks**: Search for long continuous execution blocks. The 50ms blocking loop in `handleFocus` appears as a solid block on the JS thread track, directly correlating with each D-pad navigation event.

2. **Toolkit/Render thread**: Look for extended events that indicate rendering delays. You'll see the render thread waiting on the JS thread during focus events.

3. **Frame timing**: Examine the frame presentation timeline. You'll see gaps where frames should have been rendered but weren't: these are the dropped frames reported in the KPI results.

**Root cause identified**: Synchronous computation in focus handlers blocking the JS thread during D-pad navigation.

---


## Example 2: Investigating Key Pressed/Released Latency

Key pressed/released latency (the delay between pressing a remote button and seeing a response) is one of the most noticeable aspects of app responsiveness. Let's examine how JavaScript thread congestion causes latency issues.

### Understanding the Problem

In React Native for Vega, user input events flow from the native layer to the JavaScript thread for processing. When the JS thread is busy with other work, incoming events queue up, creating perceptible delays. Common causes include:

1. **Busy JavaScript Thread**: Heavy computations, synchronous operations, or unnecessary component re-rendering
2. **Starved JS Thread**: High CPU usage from other apps and processes in the OS, or background task interference

### The Degraded Implementation

Here's a details screen with anti-patterns that cause latency issues. While you may see many of these patterns in real apps, some degraded patterns shown are simulated. 

```tsx
// Simulated content catalog (2000 items) - represents data from an API
const MOCK_CATALOG = generateMockCatalog(); // Array of movie objects with metadata

const DetailsScreenDegraded = ({route, navigation}) => {
  const {banner, title, description, videoUrl} = route.params;
  const [playFocused, setPlayFocused] = useState(false);
  const [watchlistFocused, setWatchlistFocused] = useState(false);
  const [backFocused, setBackFocused] = useState(false);
  
  // State that gets recalculated on focus events
  const [recommendations, setRecommendations] = useState([]);
  const [similarTitles, setSimilarTitles] = useState([]);
  
  // Animation values for non-native animations
  const scaleAnim = useRef(new Animated.Value(1)).current;

  /**
   * ANTI-PATTERN 1: Heavy data processing in focus handler
   * 
   * Real scenario: Developer wants to show "recommended" content when user
   * focuses on Play, so they filter and sort the entire catalog synchronously.
   */
  const handlePlayFocus = () => {
    setPlayFocused(true);
    
    // BAD: Filtering entire catalog on every focus event
    const filtered = MOCK_CATALOG.filter(item => 
      item.genre === 'Action' && item.rating > 3.5 && item.releaseYear >= 2018
    );
    
    // BAD: Sorting after filtering with complex comparator
    const sorted = filtered.sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      if (b.releaseYear !== a.releaseYear) return b.releaseYear - a.releaseYear;
      return a.name.localeCompare(b.name);
    });
    
    // BAD: Creating new objects with computed properties
    const withScores = sorted.slice(0, 20).map(item => ({
      ...item,
      relevanceScore: item.rating * 0.6 + (item.releaseYear - 2015) * 0.4,
      displayTitle: item.name.toUpperCase(),
      formattedDuration: `${Math.floor(item.duration / 60)}h ${item.duration % 60}m`,
    }));
    
    setRecommendations(withScores);
    
    // BAD: Non-native animation triggered on focus
    Animated.spring(scaleAnim, {
      toValue: 1.05,
      useNativeDriver: false, // Runs on JS thread!
    }).start();
  };


  /**
   * ANTI-PATTERN 2: String-heavy operations in focus handler
   * 
   * Real scenario: Developer wants to find "similar titles" using
   * text similarity matching when user focuses on Watchlist.
   */
  const handleWatchlistFocus = () => {
    setWatchlistFocused(true);
    
    // BAD: Text processing on every focus
    const currentDescription = description.toLowerCase();
    const words = currentDescription.split(/\s+/).filter(w => w.length > 3);
    
    const withSimilarity = MOCK_CATALOG.map(item => {
      const itemWords = item.description.toLowerCase().split(/\s+/);
      let matchCount = 0;
      
      // BAD: Nested loop for word matching
      for (const word of words) {
        if (itemWords.some(iw => iw.includes(word))) {
          matchCount++;
        }
      }
      
      return { ...item, similarityScore: matchCount / words.length };
    });
    
    const sorted = withSimilarity
      .filter(item => item.similarityScore > 0.1)
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, 15);
    
    setSimilarTitles(sorted);
  };

  /**
   * ANTI-PATTERN 3: Unnecessary computation on navigation focus
   * 
   * Real scenario: Developer validates data or computes statistics
   * before allowing back navigation.
   */
  const handleBackFocus = () => {
    setBackFocused(true);
    
    // BAD: Processing data that doesn't need to happen on focus
    const stats = MOCK_CATALOG.reduce((acc, item) => {
      acc.totalItems++;
      acc.totalRating += item.rating;
      acc.byGenre[item.genre] = (acc.byGenre[item.genre] || 0) + 1;
      return acc;
    }, {totalItems: 0, totalRating: 0, byGenre: {}});
    
    console.log('Catalog stats:', stats);
  };

  return (
    // ... JSX with inline style computation (another anti-pattern)
  );
};
```

**Anti-patterns in this code:**
- **Filtering and sorting large arrays** (2000 items) on every focus event
- **String operations and text matching** for "similar content" features
- **Creating new object references** with spread operators and computed properties
- **Non-native animations** (`useNativeDriver: false`) that run on the JS thread

### Measuring the Impact

The KPI Visualizer's App Event Response Time metric directly reveals latency issues:

> **Note**: The metrics below are placeholder values that will be updated with actual test results. Run the KPI Visualizer with both implementations to capture real data.

**Degraded Implementation (Placeholder: To Be Updated):**
```
App Event Response Time - Focus:     [X.X]ms - [XXX.X]ms (mean: [XX.X]ms)
5+ Consecutive Delayed Events:       [X] instances
JS Thread State:                     Extended "Running" blocks during focus events
```

The degraded version should show significantly higher maximum focus response times due to the blocking work in each focus handler. When navigating between Play (~100ms), Watchlist (~80ms), and Back (~50ms) buttons, users will experience noticeable lag.

| Metric | Expected Optimized | Expected Degraded | Impact |
|--------|-------------------|-------------------|--------|
| Focus Response Time (max) | < 10ms | 50-150ms | **5-15x slower** |
| Focus Response Time (mean) | < 5ms | 20-50ms | **4-10x slower** |
| 5+ Consecutive Delayed Events | 0 | Multiple | **Visible lag** |

The guideline is to keep key pressed/released latency under 100ms (and focus response under 200ms), but for a truly responsive feel, aim for under 50ms consistently.


### Analyzing with Perfetto and Thread State Visualization

The Perfetto trace and Vega Studio's Thread State Visualization make the cause obvious. Looking at the JS Thread track:

1. **Long synchronous blocks**: Each focus event shows extended "Running" state blocks corresponding to the data processing work:
   - Play button focus: filtering/sorting 2000 items, creating recommendation objects
   - Watchlist button focus: string operations and nested loops for similarity matching
   - Back button focus: reduce operations aggregating catalog statistics

2. **Event queue backup**: You can see input events arriving while the thread is blocked, queuing up and processing late. This is visible as gaps between when D-pad events occur and when focus changes.

3. **Animation jank**: The non-native animations (`useNativeDriver: false`) run on the JS thread, competing with event processing and adding to the blocking time.

4. **Thread state patterns**: In the Thread State Visualization, you'll see the JS Thread spending excessive time in "Running" state during navigation, rather than quickly returning to "Sleeping" or "Idle" after processing each focus event.

**Root cause identified**: Heavy computation and non-native animations in focus handlers blocking the JS thread.

For detailed guidance on using Thread State Visualization, see [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/latest/js-thread-perf.html).

---

## Deep Debugging with Perfetto

When KPI reports indicate problems but the cause isn't obvious, Perfetto traces provide the detailed visibility needed for root cause analysis.

### Key Tracks to Examine

#### Toolkit/Render Thread

The `Toolkit/Render` thread track shows UI rendering activity. Look for:
- **Extended render events**: Long bars indicate frames taking too long to render
- **Gaps in rendering**: Missing frames correlate with dropped frame KPIs
- **Frame size information**: Verify frame dimensions match your target display resolution

#### JavaScript Thread

When investigating latency or UI jank:

1. **Long task blocks**: Look for continuous execution blocks exceeding 50ms. These indicate synchronous work blocking event processing.

2. **Event queue delays**: Compare when input events arrive versus when they're processed. Large gaps indicate thread congestion.

3. **Garbage collection pauses**: Frequent or long GC pauses suggest memory pressure. Look for `GC` markers in the trace.

#### Frame Timing

For fluidity issues:

1. **Frame duration**: Each frame should complete within ~16.6ms for 60fps. Frames exceeding this threshold are candidates for drops.

2. **Consecutive long frames**: Multiple long frames in sequence correlate with the "consecutive dropped frames" KPI.

3. **Correlation with JS work**: Often you'll see long frames coinciding with heavy JS thread activity: this points to the root cause.

### Common Causes of Jank

Based on Perfetto analysis, these are frequent culprits:

| Issue | What to Look For in Perfetto |
|-------|------------------------------|
| Blocking focus handlers | Long JS thread blocks during navigation |
| Frame overdraw | Multiple render passes for same pixels |
| Frame size mismatch | Frame dimensions ≠ display resolution |
| Non-native animations | Animation work on JS thread |
| Excessive re-renders | Repeated component render calls |

For more on trace analysis: see [Inspect Traces](https://developer.amazon.com/docs/vega/0.21/inspect-traces.html), [Investigate JavaScript Thread Performance](https://developer.integ.amazon.com/docs/vega/latest/js-thread-perf.html#use-vega-studio-performance-extension), and [Identify UI Rendering Issues](https://developer.amazon.com/docs/vega/0.21/ui-rendering.html).

---

## What's Next

Now that you know how to identify and diagnose performance issues, head over to [Part 3: Optimizing for Fluidity and Responsiveness](building-fluid-responsive-vega-apps-part3.md) where we'll cover:

- Fixes for the UI fluidity issues identified in Example 1
- Fixes for the key pressed/released latency issues identified in Example 2
- Best practices for keeping your app performant

## Additional Resources

### Performance Measurement
- [Measure App KPIs](https://developer.amazon.com/docs/vega/0.21/measure-app-kpis.html)
- [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/0.21/fluidity-foreground.html)
- [Inspect Traces](https://developer.amazon.com/docs/vega/0.21/inspect-traces.html)

### Debugging Tools
- [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/0.21/js-thread-perf.html)
- [Monitor CPU Usage](https://developer.amazon.com/docs/vega/0.21/monitor-cpu-usage.html)

---

*Last updated: December 2025*
