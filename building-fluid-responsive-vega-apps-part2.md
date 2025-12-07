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

Running the KPI Visualizer on both implementations reveals the dramatic difference that proper optimization makes.

**Degraded Implementation (Actual Test Results):**
```
App Event Response Time - Focus:     0.6ms - 64.5ms (mean: 5.6ms)
3+ Consecutive Dropped Frames:       30 instances
5+ Consecutive Dropped Frames:       30 instances
5+ Consecutive Delayed Events:       0 instances
GWSI Average FPS:                    10.8 - 11.8 fps
```

The degraded version shows severe issues:
- **64.5ms max focus response time** from the blocking focus handlers
- **30 consecutive dropped frames** during navigation
- **Only ~11 FPS average** instead of the target 60 FPS

**Optimized Implementation (Actual Test Results):**
```
App Event Response Time - Focus:     1.1ms - 7.6ms (mean: 3.9ms)
3+ Consecutive Dropped Frames:       16 instances
5+ Consecutive Dropped Frames:       15 instances
5+ Consecutive Delayed Events:       0 instances
GWSI Average FPS:                    30.1 fps
```

The optimized version shows significant improvements:

| Metric | Degraded | Optimized | Improvement |
|--------|----------|-----------|-------------|
| Focus Response Time (max) | 64.5ms | 7.6ms | **88% faster** |
| Focus Response Time (mean) | 5.6ms | 3.9ms | **30% faster** |
| 3+ Consecutive Dropped Frames | 30 | 16 | **47% fewer** |
| 5+ Consecutive Dropped Frames | 30 | 15 | **50% fewer** |
| GWSI Average FPS | 11 fps | 30 fps | **173% improvement** |

The key insight: the blocking focus handlers (50ms+ of synchronous work per focus event) were the primary culprit. Users navigating through content would feel the degraded version as sluggish and unresponsive, while the optimized version responds immediately to D-pad input.

### Identifying Issues with Perfetto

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

**What to look for in the degraded trace:**

1. **Toolkit/Render thread**: Look for extended events that indicate rendering delays. In our degraded test, you'd see the render thread waiting on the JS thread during focus events.

2. **JS Thread blocks**: Search for long continuous execution blocks. Our 50ms blocking loop in `handleFocus` appears as a solid block on the JS thread track, directly correlating with each D-pad navigation event.

3. **Frame timing**: Examine the frame presentation timeline. You'll see gaps where frames should have been rendered but weren't—these are the dropped frames reported in the KPI results.

**Adding custom traces for deeper analysis:**

If you need more granular visibility, use React Native's Systrace API to add custom trace markers:

```tsx
import {Systrace} from 'react-native';

const handleFocus = () => {
  Systrace.beginEvent('MovieCard:onFocus');
  
  // Your focus handling code
  setFocused(true);
  
  Systrace.endEvent();
};
```

These custom traces appear in Perfetto alongside system traces, helping you pinpoint exactly which functions are consuming time.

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

In React Native for Vega, user input events flow from the native layer to the JavaScript thread for processing. When the JS thread is busy with other work, incoming events queue up, creating perceptible delays. Common causes include:

1. **Busy JavaScript Thread**: Heavy computations, synchronous operations, or unnecessary component re-rendering
2. **Starved JS Thread**: High CPU usage from other apps and processes in the OS, or background task interference

Here's a details screen with buttons that respond to focus events:

```tsx
const DetailsScreen = ({route, navigation}) => {
  const {banner, title, description, videoUrl} = route.params;
  const [playFocused, setPlayFocused] = useState(false);
  const [watchlistFocused, setWatchlistFocused] = useState(false);
  const [backFocused, setBackFocused] = useState(false);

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

          <Pressable
            style={[styles.button, backFocused && styles.buttonFocused]}
            onPress={() => navigation.goBack()}
            onFocus={() => setBackFocused(true)}
            onBlur={() => setBackFocused(false)}>
            <Text style={styles.buttonText}>Back</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
};
```

This implementation is clean: focus handlers just update boolean state. But what happens when we add "features" that do heavy work?

### Introducing Latency Problems

Here's a degraded version that demonstrates realistic anti-patterns developers commonly introduce. These aren't artificial busy-wait loops: they're actual operations you might find in production code.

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

The degraded version introduces realistic anti-patterns:
- **Filtering and sorting large arrays** (2000 items) on every focus event
- **String operations and text matching** for "similar content" features
- **Creating new object references** with spread operators and computed properties
- **Non-native animations** (`useNativeDriver: false`) that run on the JS thread
- **Inline style computation** that runs on every render

### Measuring the Impact

The KPI Visualizer's App Event Response Time metric directly reveals input latency issues. Using the UI Fluidity test, we can see how blocking work in focus handlers impacts responsiveness.

> **Note**: The metrics below are placeholder values that will be updated with actual test results. Run the KPI Visualizer with both implementations to capture real data.

**Optimized Implementation (Placeholder: To Be Updated):**
```
App Event Response Time - Focus:     [X.X]ms - [X.X]ms (mean: [X.X]ms)
5+ Consecutive Delayed Events:       [X] instances
JS Thread State:                     Minimal blocking, responsive to input
```

With clean, simple focus handlers, the app responds in single-digit milliseconds: users experience immediate feedback when navigating.

**Degraded Implementation (Placeholder: To Be Updated):**
```
App Event Response Time - Focus:     [X.X]ms - [XXX.X]ms (mean: [XX.X]ms)
5+ Consecutive Delayed Events:       [X] instances
JS Thread State:                     Extended "Running" blocks during focus events
```

The degraded version should show significantly higher maximum focus response times due to the blocking work in each focus handler. When navigating between Play (~100ms), Watchlist (~80ms), and Back (~50ms) buttons, users will experience noticeable lag.

| Metric | Optimized | Degraded | Expected Impact |
|--------|-----------|----------|-----------------|
| Focus Response Time (max) | < 10ms | 50-150ms | **5-15x slower** |
| Focus Response Time (mean) | < 5ms | 20-50ms | **4-10x slower** |
| 5+ Consecutive Delayed Events | 0 | Multiple | **Visible lag** |

The guideline is to keep input latency under 200ms, but for a truly responsive feel, aim for under 50ms consistently. The actual impact depends on catalog size and device performance: processing 2000 items with filtering, sorting, and object creation can easily block the JS thread for 50-150ms per focus event.

### Analyzing with Perfetto and Thread State Visualization

The Perfetto trace and Vega Studio's Thread State Visualization make the cause obvious. Looking at the JS Thread track:

1. **Long synchronous blocks**: Each focus event shows extended "Running" state blocks corresponding to the data processing work:
   - Play button focus: filtering/sorting 2000 items, creating recommendation objects
   - Watchlist button focus: string operations and nested loops for similarity matching
   - Back button focus: reduce operations aggregating catalog statistics

2. **Event queue backup**: You can see input events arriving while the thread is blocked, queuing up and processing late. This is visible as gaps between when D-pad events occur and when focus changes.

3. **Animation jank**: The non-native animations (`useNativeDriver: false`) run on the JS thread, competing with event processing and adding to the blocking time.

4. **Thread state patterns**: In the Thread State Visualization, you'll see the JS Thread spending excessive time in "Running" state during navigation, rather than quickly returning to "Sleeping" or "Idle" after processing each focus event.

For detailed guidance on using Thread State Visualization, see [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/latest/js-thread-perf.html).

### The Fix

**1. Keep focus handlers simple: just update visual state**

```tsx
// OPTIMIZED: Focus handler does minimal work
const handlePlayFocus = () => {
  setPlayFocused(true); // Just update visual state
};

const handleWatchlistFocus = () => {
  setWatchlistFocused(true);
};

const handleBackFocus = () => {
  setBackFocused(true);
};
```

**2. Defer heavy computation using InteractionManager:**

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

**4. Eliminate unnecessary state updates:**

```tsx
// AVOID: Multiple state updates causing cascading re-renders
setFocusCount(prev => prev + 1);
setLastFocusTime(Date.now());
setRecommendations(items);

// BETTER: Only update what's needed for visual feedback
setPlayFocused(true);
```

**5. Use debouncing or throttling for rapid navigation:**

If users might rapidly navigate through many items, debounce non-essential focus work:

```tsx
import debounce from 'lodash/debounce';

// Debounced search: process after typing ends
const debouncedSearch = useCallback(
  debounce((query) => {
    fetchSearchResults(query);
  }, 300),
  []
);

// Throttled scroll handler: update position periodically
const throttledScroll = useCallback(
  throttle(() => {
    // Handle scroll
  }, 100),
  []
);
```

**6. Use TVEventHandler for optimized input handling:**

For TV-specific input handling, use the [TVEventHandler](https://developer.amazon.com/docs/react-native-vega/0.72/using_tveventhandler.html) API which is optimized for D-pad navigation patterns.

### Key Takeaways

- **Focus handlers should be fast**: ideally just a `setState` call for visual feedback
- **Defer non-critical work** using `InteractionManager.runAfterInteractions()`
- **Use `useNativeDriver: true`** for all animations to keep them off the JS thread
- **Avoid unnecessary state updates** that cause cascading re-renders
- **Use debouncing/throttling** for delayed execution of non-essential work
- **Monitor the App Event Response Time KPI**: it directly reflects what users feel
- **Use Thread State Visualization** to identify when the JS Thread is blocked

For more optimization techniques, see [App Performance Best Practices](https://developer.amazon.com/docs/vega/latest/best_practices.html) and [App Performance FAQ](https://developer.amazon.com/docs/vega/latest/faq.html).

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

When KPI reports indicate problems but the cause isn't obvious, Perfetto traces provide the detailed visibility needed for root cause analysis. Perfetto is an open-source tracing system that records system traces with minimal performance impact. Every KPI Visualizer test run automatically generates Perfetto-compatible traces.

### Accessing Traces

After running a KPI test, find the trace files in your output directory:

```
output/[timestamp]/
├── iter_1_vs_trace              # Perfetto trace file
├── iter_2_vs_trace
├── iter_3_vs_trace
├── iter_*_trace_*-converted.json  # JS CPU Profiler (Vega Studio compatible)
└── iter_*_trace_*-original.json   # JS CPU Profiler (Chrome DevTools compatible)
```

**Opening traces:**

Option 1: **Perfetto UI** (recommended for system-level analysis)
1. Go to [ui.perfetto.dev](https://ui.perfetto.dev)
2. Click "Open trace file" or drag and drop the `iter_*_vs_trace` file

Option 2: **Vega Studio** (integrated in VS Code)
1. Navigate to the output directory in VS Code
2. Click the trace file—it opens directly in Perfetto UI within VS Code

### Key Tracks to Examine

#### Toolkit/Render Thread

The `Toolkit/Render` thread track shows UI rendering activity. Look for:
- **Extended render events**: Long bars indicate frames taking too long to render
- **Gaps in rendering**: Missing frames correlate with dropped frame KPIs
- **Frame size information**: Verify frame dimensions match your target display resolution

**Common issue: Frame size mismatch**

If frame dimensions don't match the display resolution, the GPU must rescale pixels, wasting rendering time. In Perfetto, check the frame width/height in render events and ensure they match your target device.

#### JavaScript Thread

When investigating input latency or UI jank:

1. **Long task blocks**: Look for continuous execution blocks exceeding 50ms. These indicate synchronous work blocking event processing.

2. **Event queue delays**: Compare when input events arrive versus when they're processed. Large gaps indicate thread congestion.

3. **Garbage collection pauses**: Frequent or long GC pauses suggest memory pressure. Look for `GC` markers in the trace.

#### Frame Timing

For fluidity issues:

1. **Frame duration**: Each frame should complete within ~16.6ms for 60fps. Frames exceeding this threshold are candidates for drops.

2. **Consecutive long frames**: Multiple long frames in sequence correlate with the "consecutive dropped frames" KPI.

3. **Correlation with JS work**: Often you'll see long frames coinciding with heavy JS thread activity—this points to the root cause.

### Adding Custom Traces with Systrace

For deeper visibility into specific code paths, add custom trace markers using React Native's Systrace API:

```tsx
import {Systrace} from 'react-native';

const FocusableElement = ({onFocus, children, ...props}) => {
  const [isFocused, setIsFocused] = useState(false);
  
  const focusHandler = () => {
    Systrace.beginEvent('FocusableElement:onFocus');
    
    setIsFocused(true);
    onFocus?.();
    
    Systrace.endEvent();
  };

  return (
    <Pressable onFocus={focusHandler} {...props}>
      {children}
    </Pressable>
  );
};
```

**Important**: Ensure every `Systrace.beginEvent()` has a corresponding `Systrace.endEvent()`. If traces appear incomplete in Perfetto, check that early returns or exceptions don't prevent `endEvent()` from executing.

Custom traces appear in Perfetto alongside system traces, making it easy to correlate your code execution with frame timing and other system events.

### Example: Tracing a Fluidity Issue

Let's walk through analyzing the UI fluidity problem from Example 1:

**Symptom**: KPI report shows 30 instances of 5+ consecutive dropped frames and 64.5ms max focus response time.

**Investigation steps**:

1. **Open the trace** from a failing iteration in Perfetto UI.

2. **Find the navigation period** by searching for input events or looking at the timeline during the test duration.

3. **Examine the Toolkit/Render thread** to identify where frame drops occur.

4. **Check the JS thread** at those timestamps. In our degraded test, you'd see repeated ~50ms blocks coinciding with each focus event.

5. **Drill into the blocks** using Perfetto's search (type your custom trace name like `MovieCard:onFocus` in the search bar). The flame graph reveals the blocking `while` loop in our `handleFocus` function.

6. **Correlate with frame drops**: The long JS blocks directly precede gaps in the frame presentation timeline.

**Root cause identified**: Synchronous computation in focus handlers blocking the JS thread during D-pad navigation.

### Common Causes of Jank

Based on Perfetto analysis, these are frequent culprits:

| Issue | What to Look For | Fix |
|-------|------------------|-----|
| Blocking focus handlers | Long JS thread blocks during navigation | Use `InteractionManager.runAfterInteractions()` |
| Frame overdraw | Multiple render passes for same pixels | Reduce nested views, use `removeClippedSubviews` |
| Frame size mismatch | Frame dimensions ≠ display resolution | Match image/view sizes to display |
| Non-native animations | Animation work on JS thread | Set `useNativeDriver: true` |
| Excessive re-renders | Repeated component render calls | Use `React.memo()`, `useCallback()`, `useMemo()` |

### Recording Traces Manually

You can also record traces outside of KPI tests using Activity Monitor:

```bash
# Start recording
vega exec perf record --app-name com.your.app.id

# Or use Activity Monitor for more control
vega exec perf activity-monitor --app-name com.your.app.id
```

This is useful for investigating issues that don't occur during automated test scenarios.

For more on trace analysis, see [Inspect Traces](https://developer.amazon.com/docs/vega/0.21/inspect-traces.html), [Identify UI Rendering Issues](https://developer.amazon.com/docs/vega/0.21/ui-rendering.html), and [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/0.21/js-thread-perf.html).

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
