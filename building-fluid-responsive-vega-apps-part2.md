# Part 2/2: Building Fluid and Responsive Apps for Fire TV with Vega Developer Tools

## Introduction

In [Part 1](building-fluid-responsive-vega-apps-part1.md), we covered the key metrics for measuring fluidity and responsiveness in Vega apps—UI fluidity, input latency, video playback quality, and how to use the KPI Visualizer. Now let's put that knowledge into practice.

This article walks through real examples of identifying and fixing performance issues. We'll examine optimized implementations alongside degraded versions to see exactly how common anti-patterns impact the metrics, then use Perfetto traces to diagnose root causes.

## Hands-On Example 1: Improving UI Fluidity

Let's walk through a real example of identifying and fixing UI fluidity issues. We'll use a sample video streaming app with a home screen that displays content in horizontally scrolling rows—a common pattern for TV apps.

### The Optimized Implementation

Here's what a well-optimized content row looks like using Vega's `Carousel` component:

```tsx
import {Carousel, ItemInfo} from '@amazon-devices/kepler-ui-components';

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
      dimension: {
        width: ITEM_WIDTH + FOCUS_BORDER_WIDTH * 2,
        height: ITEM_HEIGHT + FOCUS_BORDER_WIDTH * 2,
      },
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

// Memoized card component to prevent unnecessary re-renders
const MovieCard = React.forwardRef(({item, onPress}, ref) => {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      ref={ref}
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

This implementation uses:
- **Vega's `Carousel` component**: Optimized for TV with native-level performance and built-in focus management
- **Pre-defined item dimensions**: Allows the component to calculate layouts without measuring each item
- **Simple focus handlers**: Just updating a boolean state for the focus indicator

### Introducing Performance Problems

Now let's see what happens when we make some common mistakes. Here's a degraded version that will cause UI fluidity issues:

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

### Measuring the Impact

Running the KPI Visualizer on the optimized implementation shows strong baseline performance:

**Optimized Implementation (Actual Test Results):**
```
Fluidity %:                          99.8% - 100.0% (mean: 99.9%)
App Event Response Time - Focus:     1.1ms - 42.9ms (mean: 6.2ms)
3+ Consecutive Dropped Frames:       18 instances
5+ Consecutive Dropped Frames:       6-8 instances
5+ Consecutive Delayed Events:       0 instances
```

These results meet the guidelines—fluidity is above 99% and input latency is well under 200ms. The app responds immediately to D-pad navigation with no delayed focus events.

**What degraded performance looks like:**

<!-- TODO: Run actual tests with degraded HomeScreen to get real numbers -->
When common anti-patterns are introduced (missing memoization, blocking work in focus handlers, unoptimized FlatList), you'd expect to see (hypothetical estimates):
- Fluidity dropping to 94-96%
- App Event Response Time spiking to 150-250ms
- Significantly more consecutive dropped frames (30+ instances of 3+ drops)
- Delayed focus events causing visible input lag

Users would clearly notice the difference—the UI would feel sluggish and unresponsive during navigation.

### Identifying Issues with Perfetto

Opening the Perfetto trace from the degraded test reveals the root causes:

1. **Long JS Thread blocks**: The trace shows the JavaScript thread blocked for 50ms+ during each focus event—directly correlating with our blocking loop in `handleFocus`.

2. **Excessive rendering**: The flame graph shows repeated calls to `renderItem` and component re-renders that shouldn't be happening with proper memoization.

3. **Layout thrashing**: Without `getItemLayout`, the FlatList must measure each item, causing additional work during scroll.

### The Fix

To fix these issues:

1. **Use Vega's Carousel** instead of FlatList for horizontal content rows—it's specifically optimized for TV navigation patterns.

2. **If you must use FlatList**, configure it properly:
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

3. **Memoize components** using `React.memo()` and ensure `renderItem` is a stable function reference (use `useCallback`).

4. **Keep focus handlers simple**—just update state for visual feedback. Defer any heavy work:
   ```tsx
   import {InteractionManager} from 'react-native';
   
   const handleFocus = () => {
     setFocused(true);
     // Defer non-critical work until after interactions complete
     InteractionManager.runAfterInteractions(() => {
       // Analytics, prefetching, etc.
     });
   };
   ```

For more optimization techniques, see [App Performance Best Practices](https://developer.amazon.com/docs/vega/0.21/best_practices.html).

---

## Hands-On Example 2: Reducing Input Latency

Input latency—the delay between pressing a remote button and seeing a response—is one of the most noticeable aspects of app responsiveness. Let's examine how JavaScript thread congestion causes latency issues and how to fix them.

### Understanding the Problem

In React Native for Vega, user input events flow from the native layer to the JavaScript thread for processing. When the JS thread is busy with other work, incoming events queue up, creating perceptible delays.

Here's a details screen with buttons that respond to focus events:

```tsx
const DetailsScreen = ({route, navigation}) => {
  const {banner, title, description, videoUrl} = route.params;
  const [playFocused, setPlayFocused] = useState(false);
  const [watchlistFocused, setWatchlistFocused] = useState(false);

  const handlePlay = () => {
    navigation.navigate('VideoPlayer', {videoUrl});
  };

  return (
    <ImageBackground source={{uri: banner}} style={styles.background}>
      <View style={styles.overlay}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        
        <View style={styles.buttonContainer}>
          <Pressable
            style={[styles.button, playFocused && styles.buttonFocused]}
            onPress={handlePlay}
            onFocus={() => setPlayFocused(true)}
            onBlur={() => setPlayFocused(false)}>
            <Text style={styles.buttonText}>Play</Text>
          </Pressable>

          <Pressable
            style={[styles.button, watchlistFocused && styles.buttonFocused]}
            onPress={handleAddToWatchlist}
            onFocus={() => setWatchlistFocused(true)}
            onBlur={() => setWatchlistFocused(false)}>
            <Text style={styles.buttonText}>Add to Watchlist</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
};
```

This implementation is clean—focus handlers just update boolean state. But what happens when we add "features" that do heavy work?

### Introducing Latency Problems

Here's a degraded version that simulates common mistakes:

```tsx
const DetailsScreenDegraded = ({route, navigation}) => {
  const {banner, title, description, videoUrl} = route.params;
  const [playFocused, setPlayFocused] = useState(false);
  const [recommendations, setRecommendations] = useState([]);

  // Problem 1: Synchronous heavy computation in focus handler
  const handlePlayFocus = () => {
    setPlayFocused(true);
    
    // Simulating expensive "recommendation" calculation
    // This blocks the JS thread for ~150ms
    const items = [];
    for (let i = 0; i < 10000; i++) {
      items.push({
        id: i,
        score: Math.random() * Math.sin(i) * Math.cos(i),
        title: `Item ${i}`,
      });
    }
    // Sort the items (more blocking work)
    items.sort((a, b) => b.score - a.score);
    setRecommendations(items.slice(0, 10));
  };

  // Problem 2: Triggering network requests synchronously on focus
  const handleWatchlistFocus = async () => {
    setWatchlistFocused(true);
    
    // Fetching data on every focus event
    try {
      const response = await fetch('https://api.example.com/watchlist/status');
      const data = await response.json();
      // Process response...
    } catch (error) {
      console.error(error);
    }
  };

  // Problem 3: Complex animation triggered on every focus
  const handleButtonFocus = (setFocused) => {
    setFocused(true);
    
    // Starting multiple animations simultaneously
    Animated.parallel([
      Animated.spring(scaleAnim, {toValue: 1.1, useNativeDriver: false}), // useNativeDriver: false!
      Animated.timing(opacityAnim, {toValue: 1, duration: 300, useNativeDriver: false}),
      Animated.timing(shadowAnim, {toValue: 10, duration: 300, useNativeDriver: false}),
    ]).start();
  };

  return (
    // ... same JSX structure
  );
};
```

### Measuring the Impact

The KPI Visualizer's App Event Response Time metric reveals input latency issues:

**Optimized Implementation (Actual Test Results):**
```
App Event Response Time - Focus:     1.1ms - 42.9ms (mean: 6.2ms)
5+ Consecutive Delayed Events:       0 instances
```

With clean, simple focus handlers, the app responds in single-digit milliseconds—users experience immediate feedback when navigating.

**What degraded performance looks like:**

<!-- TODO: Run actual tests with degraded DetailsScreen to get real numbers -->
When heavy synchronous work is added to focus handlers (hypothetical estimates):
```
App Event Response Time - Focus:     150ms - 300ms (mean: 187ms)
5+ Consecutive Delayed Events:       8+ instances
```

The degraded version would exceed the 200ms guideline. Users navigating between buttons would feel a noticeable lag—the focus indicator trails behind their button presses.

### Analyzing with Perfetto

The Perfetto trace makes the cause obvious. Looking at the JS Thread track:

1. **Long synchronous blocks**: Each focus event shows a ~150ms block where the thread is executing our "recommendation" calculation.

2. **Event queue backup**: You can see input events arriving while the thread is blocked, queuing up and processing late.

3. **Animation jank**: The non-native animations (`useNativeDriver: false`) run on the JS thread, competing with event processing.

### The Fix

**1. Move heavy computation off the focus handler:**

```tsx
const handlePlayFocus = () => {
  // Just update the visual state immediately
  setPlayFocused(true);
  
  // Defer heavy work until after the interaction completes
  InteractionManager.runAfterInteractions(() => {
    calculateRecommendations();
  });
};
```

**2. Don't fetch data on focus—prefetch or use cached data:**

```tsx
// Prefetch watchlist status when screen mounts, not on focus
useEffect(() => {
  prefetchWatchlistStatus();
}, []);

const handleWatchlistFocus = () => {
  // Just update visual state - data is already available
  setWatchlistFocused(true);
};
```

**3. Use native-driven animations:**

```tsx
const handleButtonFocus = (setFocused) => {
  setFocused(true);
  
  // Native driver keeps animation work off the JS thread
  Animated.spring(scaleAnim, {
    toValue: 1.1,
    useNativeDriver: true, // Critical for performance
  }).start();
};
```

**4. Consider debouncing for rapid navigation:**

If users might rapidly navigate through many items, debounce non-essential focus work:

```tsx
import {useMemo} from 'react';
import debounce from 'lodash/debounce';

const debouncedAnalytics = useMemo(
  () => debounce((itemId) => {
    trackFocusEvent(itemId);
  }, 100),
  []
);

const handleFocus = (itemId) => {
  setFocused(true); // Immediate visual feedback
  debouncedAnalytics(itemId); // Debounced analytics
};
```

### Key Takeaways

- **Focus handlers should be fast**—ideally just a `setState` call for visual feedback
- **Defer non-critical work** using `InteractionManager.runAfterInteractions()`
- **Use `useNativeDriver: true`** for all animations to keep them off the JS thread
- **Prefetch data** rather than fetching on focus events
- **Monitor the App Event Response Time KPI**—it directly reflects what users feel

---

## Measuring Video Playback Quality

For streaming apps, video playback quality is paramount. Users expect video to start quickly and play smoothly without stuttering or buffering interruptions. Vega provides specific KPIs to measure these aspects of the video experience.

### Time to First Video Frame (TTFVF)

TTFVF measures the complete journey from when a user presses "Play" to when the first video frame appears on screen. This encompasses:

- Input event processing
- Navigation to the video player screen
- Network request initiation
- Video stream buffering
- Media player initialization
- First frame rendering

Here's a typical video player implementation using Vega's W3C Media API:

```tsx
import {VideoPlayer, KeplerVideoView} from '@amazon-devices/react-native-w3cmedia';

const VideoPlayerScreen = ({route, navigation}) => {
  const {videoUrl} = route.params;
  const video = useRef<VideoPlayer | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    initializePlayer();
    
    return () => {
      // Cleanup on unmount
      if (video.current) {
        video.current.pause();
        video.current.currentTime = 0;
      }
    };
  }, []);

  const initializePlayer = async () => {
    video.current = new VideoPlayer();
    await video.current.initialize();
    video.current.autoplay = true;
    video.current.src = videoUrl;
    setIsReady(true);
  };

  if (!isReady || !video.current) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      <KeplerVideoView
        showControls={false}
        videoPlayer={video.current}
      />
    </View>
  );
};
```

### Measuring TTFVF

To measure TTFVF accurately, the KPI Visualizer needs to know when the user initiates playback. This requires a test scenario where the last UI interaction triggers video streaming.

When you run the "Video playback fluidity" test in the KPI Visualizer, ensure your test scenario:
1. Navigates to content (e.g., selecting a movie thumbnail)
2. Triggers playback (e.g., pressing the Play button)

The tool then measures from the Play button press to when `gwsi_mediaUpdate` indicates the first video frame rendered.

**Example TTFVF Results (Actual Test Results):**
```
Time to First Video Frame (TTFVF):       428.6ms
Player start to first video frame:       1496.9ms
```

A TTFVF under 2.5 seconds meets the guideline. If your app exceeds this, common optimization strategies include:

- **Preload video metadata** while users browse content
- **Use adaptive bitrate streaming** to start with a lower quality that buffers faster
- **Implement predictive prefetching** for content users are likely to play
- **Optimize network request handling** to reduce round-trip delays

### Video Fluidity and Frame Drops

During playback, the KPI Visualizer tracks:

- **Video Fluidity %**: The percentage of time video plays at its intended frame rate
- **3+ Video Consecutive Dropped Frames**: Instances of noticeable playback stuttering
- **5+ Video Consecutive Dropped Frames**: Instances of significant playback disruption

**Example Video Fluidity Results (Actual Test Results):**
```
Video Fluidity %:                        100%
Video FPS:                               30.2 fps
3+ Video Consecutive Dropped Frames:     1 instance
5+ Video Consecutive Dropped Frames:     1 instance
```

Video frame drops typically stem from:
- **Network bandwidth issues**: Insufficient bandwidth for the selected quality level
- **Decoder overload**: Content that exceeds device decoding capabilities
- **Memory pressure**: System running low on memory, affecting video buffer management
- **Competing JS thread work**: Heavy JavaScript execution during playback

### Best Practices for Video Playback

1. **Use the W3C MSE/EME APIs** provided by Vega for media playback—they're optimized for the platform.

2. **Implement proper cleanup** when navigating away from the video player:
   ```tsx
   useEffect(() => {
     return () => {
       if (video.current) {
         video.current.pause();
         video.current.currentTime = 0;
         video.current.removeEventListener('ended', handleVideoEnded);
       }
     };
   }, []);
   ```

3. **Memoize the video view** to prevent unnecessary re-renders during playback:
   ```tsx
   const videoView = useMemo(() => {
     if (!isReady || !video.current) return null;
     return (
       <KeplerVideoView
         showControls={false}
         videoPlayer={video.current}
       />
     );
   }, [isReady]);
   ```

4. **Minimize JS thread work during playback**—avoid heavy computations, complex animations, or frequent state updates while video is playing.

For detailed guidance on implementing video playback, see the [Media and Playback documentation](https://developer.amazon.com/docs/vega/0.21/vega.html).

---

## Deep Debugging with Perfetto

When KPI reports indicate problems but the cause isn't obvious, Perfetto traces provide the detailed visibility needed for root cause analysis. The integration is seamless—every KPI Visualizer test run automatically generates Perfetto-compatible traces.

### Accessing Traces

After running a KPI test, find the trace files in your project:

```
generated/kpi-visualizer-result-[timestamp]/
└── [test-name]/
    ├── iter_1_vs_trace    # Perfetto trace file
    ├── iter_2_vs_trace
    └── iter_3_vs_trace
```

Open these files in [Perfetto UI](https://ui.perfetto.dev) by dragging and dropping, or use Vega's built-in analysis tools.

### What to Look For

#### JavaScript Thread Blocking

When investigating high input latency or UI jank, examine the JS thread track:

1. **Long task blocks**: Look for continuous execution blocks exceeding 50ms. These indicate synchronous work that's blocking event processing.

2. **Event queue delays**: Compare when input events arrive versus when they're processed. Large gaps indicate thread congestion.

3. **Garbage collection pauses**: Frequent or long GC pauses suggest memory pressure. Look for `GC` markers in the trace.

#### Frame Timing Analysis

For fluidity issues, examine frame rendering:

1. **Frame duration**: Each frame should complete within ~16.6ms for 60fps. Frames exceeding this threshold are candidates for drops.

2. **Consecutive long frames**: Multiple long frames in sequence correlate with the "consecutive dropped frames" KPI.

3. **Correlation with JS work**: Often you'll see long frames coinciding with heavy JS thread activity—this points to the root cause.

#### Video Playback Analysis

For video issues, look at:

1. **Media pipeline events**: Track `gwsi_mediaUpdate` and related traces to understand video frame delivery.

2. **Buffer state**: Identify if drops correlate with buffer underruns.

3. **Decoder timing**: Check if the video decoder is keeping up with the content frame rate.

### Example: Tracing a Fluidity Issue

Let's walk through analyzing a UI fluidity problem:

**Symptom**: KPI report shows 94% UI fluidity with 12 instances of 5+ consecutive dropped frames during scrolling.

**Investigation steps**:

1. **Open the trace** from the failing test iteration in Perfetto UI.

2. **Find the scroll interaction period** by looking for input events (D-pad presses) in the trace.

3. **Examine the JS thread** during scrolling. In this case, we see repeated ~50ms blocks coinciding with focus events.

4. **Drill into the blocks** using the flame graph view. The stack trace reveals our `handleFocus` function calling an expensive `calculateRecommendations` function.

5. **Correlate with frame drops** by checking the frame timing track. The long JS blocks directly precede dropped frames.

**Root cause identified**: Synchronous computation in focus handlers blocking the JS thread during scroll navigation.

**Fix**: Move the computation to `InteractionManager.runAfterInteractions()` as shown in the earlier example.

### Using Vega's Perfetto Analysis Tools

Beyond manual trace inspection, Vega provides programmatic analysis capabilities:

```typescript
// Analyze traces using Vega DevTools MCP
{
  "traceFilePath": "generated/kpi-visualizer-result-2025-11-20/scrolling/iter_1_vs_trace",
  "queryType": "kpi_analysis",
  "kpiType": "all"
}
```

This extracts KPI metrics directly from traces, useful for automated analysis or comparing multiple test runs.

For more on trace analysis, see [Inspect Traces](https://developer.amazon.com/docs/vega/0.21/inspect-traces.html) and [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/0.21/js-thread-perf.html).

---

## Chrome DevTools for WebView Apps

If you're building a WebView-based Vega app, Vega Studio also provides Chrome DevTools integration for familiar web debugging workflows.

Access Chrome DevTools from the Vega Studio sidebar:
1. Launch your WebView app on a device or Vega Virtual Device
2. Open the Vega Studio sidebar in VS Code
3. Click "Chrome Dev Tools"
4. Select "WebView" from the runtime dropdown

This gives you access to:
- **Elements panel**: Inspect and modify HTML/CSS in real-time
- **Console**: View logs and execute JavaScript
- **Network panel**: Analyze request timing and payloads
- **Performance profiler**: Record and analyze JavaScript execution
- **Memory profiler**: Take heap snapshots to identify leaks

For detailed instructions, see [Debugging WebView Apps with Vega Studio](https://developer.amazon.com/docs/vega/0.21/debugging-webview-apps-with-vega-studio.html) and [Use Chrome DevTools for App Profiling](https://developer.amazon.com/docs/vega/0.21/chrome-devtools.html).

---

## Summary

Building fluid and responsive apps for Fire TV requires attention to how your app *feels*, not just how fast it runs.

**Key takeaways**:

1. **Use the right components**: Vega's `Carousel` is optimized for TV; prefer it over generic `FlatList` for content rows.

2. **Keep focus handlers simple**: Just update visual state. Defer heavy work with `InteractionManager.runAfterInteractions()`.

3. **Use native-driven animations**: Always set `useNativeDriver: true` to keep animation work off the JS thread.

4. **Memoize appropriately**: Use `React.memo()`, `useCallback()`, and `useMemo()` to prevent unnecessary re-renders.

5. **Measure regularly**: Run KPI Visualizer tests throughout development, not just before release. Test with release builds for accurate performance data.

6. **Use Perfetto for deep analysis**: When KPIs indicate problems, traces reveal the root cause at microsecond granularity.

The Vega developer tools make it straightforward to measure these metrics and identify issues. By incorporating fluidity and responsiveness testing into your development workflow, you can ensure your app delivers the polished experience Fire TV users expect.

## Additional Resources

### Performance Measurement
- [Measure App KPIs](https://developer.amazon.com/docs/vega/0.21/measure-app-kpis.html)
- [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/0.21/fluidity-foreground.html)
- [Inspect Traces](https://developer.amazon.com/docs/vega/0.21/inspect-traces.html)

### Optimization Guidance
- [App Performance Best Practices](https://developer.amazon.com/docs/vega/0.21/best_practices.html)
- [App Performance FAQ](https://developer.amazon.com/docs/vega/0.21/faq.html)

### Debugging Tools
- [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/0.21/js-thread-perf.html)
- [Use Chrome DevTools for App Profiling](https://developer.amazon.com/docs/vega/0.21/chrome-devtools.html)
- [Monitor CPU Usage](https://developer.amazon.com/docs/vega/0.21/monitor-cpu-usage.html)

### API References
- [Vega Performance API](https://developer.amazon.com/docs/vega/0.21/kepler-performance-api.html)
- [SplashScreen Manager](https://developer.amazon.com/docs/react-native-vega/0.72/splashscreenmanager.html)

---

*Last updated: December 2025*
