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

**Degraded Implementation:**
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

Users navigating through content may feel this a bit sluggish and unresponsive.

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
2. Drag and drop the `iter_x_vs_trace` file onto the page
3. Or in VS Code with Vega Studio, click the trace file to open it directly

**What to look for in the trace:**

1. **JS Thread blocks**: Search for long continuous execution blocks. The 50ms blocking loop in `handleFocus` appears as a solid block on the JS thread track, directly correlating with each D-pad navigation event.

2. **Toolkit/Render thread**: Look for extended events that indicate rendering delays. You'll see the render thread waiting on the JS thread during focus events.

3. **Frame timing**: Examine the frame presentation timeline. You'll see gaps where frames should have been rendered but weren't: these are the dropped frames reported in the KPI results.

**Root cause identified**: Synchronous computation in focus handlers blocking the JS thread during D-pad navigation.

---


## Example 2: Investigating Key Pressed/Released Latency

Key pressed/released latency (the delay between pressing a remote button and seeing a response) is one of the most noticeable aspects of app responsiveness. Let's examine how non-native animations and blocking work in focus handlers cause latency and dropped frames.

### Understanding the Problem

In React Native for Vega, user input events flow from the native layer to the JavaScript thread for processing. When the JS thread is busy with other work, incoming events queue up, creating perceptible delays. Common causes include:

1. **Non-native animations**: Using `useNativeDriver: false` forces animation calculations to run on the JS thread instead of the native UI thread
2. **Blocking work in focus handlers**: Synchronous operations like storage reads, entitlement checks, or data processing
3. **Inline style computation**: Creating new style objects on every render

### The Degraded Implementation

Here's a details screen with anti-patterns that cause latency and dropped frames during button navigation:

```tsx
const DetailsScreenDegraded = ({route, navigation}) => {
  const {banner, title, description, videoUrl} = route.params;
  const [playFocused, setPlayFocused] = useState(false);
  const [watchlistFocused, setWatchlistFocused] = useState(false);
  const [backFocused, setBackFocused] = useState(false);

  // Animation values for non-native animations
  const playScaleAnim = useRef(new Animated.Value(1)).current;
  const playOpacityAnim = useRef(new Animated.Value(1)).current;
  const watchlistScaleAnim = useRef(new Animated.Value(1)).current;
  const backScaleAnim = useRef(new Animated.Value(1)).current;

  /**
   * ANTI-PATTERN: Non-native animations + blocking work in focus handler
   * 
   * Real scenario: Developer wants a "premium" focus animation with
   * scale + opacity changes, and checks entitlements on focus.
   */
  const handlePlayFocus = () => {
    setPlayFocused(true);

    // BAD: Simulating synchronous entitlement check
    // In real apps, this might be reading from AsyncStorage synchronously
    simulateBlockingWork(100);

    // BAD: Non-native animations - runs on JS thread, blocking input processing
    Animated.parallel([
      Animated.spring(playScaleAnim, {
        toValue: 1.1,
        useNativeDriver: false, // Blocks JS thread!
        friction: 8,
        tension: 100,
      }),
      Animated.timing(playOpacityAnim, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: false, // Blocks JS thread!
      }),
    ]).start();
  };

  const handlePlayBlur = () => {
    setPlayFocused(false);
    // BAD: More non-native animations on blur
    Animated.parallel([
      Animated.spring(playScaleAnim, {
        toValue: 1,
        useNativeDriver: false,
        friction: 8,
      }),
      Animated.timing(playOpacityAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  // Watchlist button has similar anti-patterns
  const handleWatchlistFocus = () => {
    setWatchlistFocused(true);
    simulateBlockingWork(40); // BAD: Blocking check if already in watchlist
    Animated.spring(watchlistScaleAnim, {
      toValue: 1.1,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  // Back button also has blocking work
  const handleBackFocus = () => {
    setBackFocused(true);
    simulateBlockingWork(30); // BAD: Blocking "save state" check
    Animated.spring(backScaleAnim, {
      toValue: 1.1,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  // ANTI-PATTERN: Inline style computation on every render
  const getButtonStyle = (isFocused, baseStyle) => [
    styles.button,
    baseStyle,
    isFocused && styles.buttonFocused,
    isFocused && {
      shadowColor: '#fff',
      shadowOffset: {width: 0, height: 0},
      shadowOpacity: 0.8,
      shadowRadius: 10,
    },
  ];

  return (
    <ImageBackground source={{uri: banner}} style={styles.background}>
      <View style={styles.buttonContainer}>
        <Animated.View style={{
          transform: [{scale: playScaleAnim}],
          opacity: playOpacityAnim,
        }}>
          <Pressable
            style={getButtonStyle(playFocused, styles.playButton)}
            onFocus={handlePlayFocus}
            onBlur={handlePlayBlur}
            hasTVPreferredFocus>
            <Text style={styles.buttonText}>Play</Text>
          </Pressable>
        </Animated.View>
        {/* Similar for Watchlist and Back buttons */}
      </View>
    </ImageBackground>
  );
};
```

**Anti-patterns in this code:**
- **Non-native animations** (`useNativeDriver: false`) on every focus/blur event
- **Blocking work** simulating entitlement checks or storage reads
- **Multiple parallel animations** competing for JS thread time
- **Inline style computation** creating new objects on every render

### Measuring the Impact

Running the KPI Visualizer while navigating between the Play, Watchlist, and Back buttons reveals the performance impact:

**Degraded Implementation (Actual Test Results):**
```
App Event Response Time - Focus:     1.3ms - 14.4ms (mean: 4.1ms)
3+ Consecutive Dropped Frames:       30-31 instances
5+ Consecutive Dropped Frames:       12 instances
5+ Consecutive Delayed Events:       0 instances
GWSI Animating FPS:                  55 fps
```

The results show:
- **Higher mean focus response time** (4.1ms) due to JS thread contention
- **12 instances of 5+ consecutive dropped frames** during button navigation
- **55 FPS animating** instead of the target 60 FPS

While these numbers may seem acceptable, they represent a 34% slower focus response and noticeable frame drops compared to an optimized implementation.

### Analyzing with Perfetto

Opening the Perfetto trace reveals exactly what's happening. The key metric to examine is `UIManagerBinding::dispatchEvent`, which shows how long each focus event takes to process:

**Degraded trace analysis:**
| Event Type | Duration | Count |
|------------|----------|-------|
| Play button focus | ~101ms | 12 events |
| Watchlist button focus | ~41ms | 8 events |
| Back button focus | ~30ms | varies |

The trace shows `UIManagerBinding::dispatchEvent` taking up to **101.67ms** for Play button focus events. This directly corresponds to the 100ms blocking work in `handlePlayFocus()`. Similarly, Watchlist events show ~41ms durations (matching the 40ms blocking work), and Back button events show ~30ms.

**What to look for in the trace:**

1. **`UIManagerBinding::dispatchEvent` duration**: This slice shows how long each focus/blur event takes to process. In the degraded implementation, you'll see events taking 30-100ms instead of the expected 1-2ms.

2. **Blocking patterns**: The blocking work appears as solid execution blocks within the dispatchEvent slice. The JS thread cannot process any other events during this time.

3. **Animation overhead**: Non-native animations add additional work on top of the blocking computation, further extending event processing time.

**Root cause identified**: Synchronous blocking work (100ms, 40ms, 30ms) in focus handlers, combined with non-native animations, causing `UIManagerBinding::dispatchEvent` to take 50-100x longer than necessary.

For detailed guidance on trace analysis, see [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/latest/js-thread-perf.html).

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
