# Building Performant Apps by Using Vega Developer Tools

## Introduction

Performance is critical for delivering exceptional user experiences on Fire TV devices. The Vega App KPI Visualizer, integrated into Vega Studio, provides developers with powerful tools to measure, analyze, and optimize their app's performance. This article explores the key capabilities of the Vega Fluidity KPI tool, focusing on metrics that directly impact user experience: input responsiveness, frame rendering consistency, video playback quality, and deep debugging integration.

Whether you're building a VegaScript (React Native) app, a Vega WebView app, or optimizing video streaming experiences, the Vega App KPI Visualizer helps you identify performance bottlenecks and ensure your app meets Amazon's quality standards before release.

## What is the Vega App KPI Visualizer?

The Vega App KPI Visualizer is a comprehensive performance measurement tool built into Vega Studio (the VS Code extension for Vega development). It automatically measures key performance indicators (KPIs) that impact user experience, including:

- **App launch times** (TTFF and TTFD)
- **Memory usage** (foreground and background)
- **UI fluidity** during user interactions
- **Video playback fluidity** and responsiveness
- **Input latency** and event processing delays

The tool runs automated test scenarios on your app, collects performance data across multiple iterations, and generates detailed reports with actionable insights.

## Key Performance Metrics for TV Apps

### 1. Input Key Latency (App Event Response Time)

**What it measures:** The scheduling latency between the native UI thread and JavaScript thread for focus events (onFocus/onBlur). This metric directly reflects how quickly your app responds to remote control inputs.

**Why it matters:** On TV devices, users navigate with a remote control's D-pad. Any delay between pressing a button and seeing a visual response creates a frustrating experience. Delays over 200ms indicate JavaScript thread congestion, making the app feel sluggish and unresponsive.

**Guideline:** < 200 milliseconds

**Example from test data:**
```json
{
  "name": "App Event Response Time - Focus (scrolling)",
  "unit": "ms",
  "dataPerIteration": [
    [
      {"ts": 1763673490984445000, "value": 2.78},
      {"ts": 1763673496418437600, "value": 3.27},
      {"ts": 1763673488297268500, "value": 2.18}
    ]
  ]
}
```

In this example, the app maintains excellent response times (2-3ms), well below the 200ms threshold, ensuring users experience immediate feedback when navigating through content.

**How to optimize:**
- Minimize JavaScript thread work during user interactions
- Use React Native's `InteractionManager` to defer non-critical work
- Avoid heavy computations in focus event handlers
- Profile your app to identify JavaScript bottlenecks

### 2. Consecutive Frame Drops (UI and Video)

**What it measures:** The number of instances where your app drops 3 or more (or 5 or more) consecutive frames during UI interactions or video playback.

**Why it matters:** Consecutive dropped frames cause visible stuttering and jank. While a single dropped frame might go unnoticed, 3+ consecutive drops create noticeable interruptions that degrade the viewing experience.

**Metrics tracked:**
- **3+ Consecutive Dropped Frames**: Noticeable stuttering
- **5+ Consecutive Dropped Frames**: Significant playback disruptions

**Example from test data:**
```json
{
  "name": "3+ Consecutive Dropped Frames (scrolling)",
  "unit": "frame",
  "dataPerIteration": [[{"value": 28}], [{"value": 22}], [{"value": 28}]]
}
```

This app experienced 22-28 instances of 3+ consecutive dropped frames during scrolling, indicating opportunities for optimization.

**How to optimize:**
- Use Vega's high-performance Carousel component instead of FlatList
- Enable `enableScreens()` and `enableFreeze()` optimizations
- Reduce component re-renders with `React.memo()` and `useMemo()`
- Optimize image loading and caching strategies
- Profile with Perfetto traces to identify rendering bottlenecks

### 3. UI Fluidity Percentage

**What it measures:** The percentage of frames successfully rendered during on-screen UI interactions like scrolling and navigation. UI fluidity represents the smoothness of your app's display during intensive user interactions.

**Guideline:** > 99%

**Why it matters:** Smooth UI interactions are fundamental to the TV experience. Users expect fluid scrolling through content catalogs, responsive navigation between screens, and seamless transitions. Low fluidity percentages indicate frame drops that create visible stuttering and jank, degrading the user experience.

**Example from test data:**
```json
{
  "name": "Fluidity % (scrolling)",
  "unit": "%",
  "dataPerIteration": [[{"value": 99.78}], [{"value": 99.46}], [{"value": 99.95}]]
}
```

This app achieves excellent UI fluidity (99.46-99.95%), meeting the >99% guideline for smooth user experiences.

**Related metrics:**
- **Granular Fluidity %**: Provides frame-by-frame fluidity measurements with timestamps, allowing you to identify exactly when and where fluidity drops occur during user interactions
- **3+ Consecutive Dropped Frames**: Counts instances of noticeable stuttering
- **5+ Consecutive Dropped Frames**: Counts instances of significant disruptions

### 4. Time to First Video Frame (TTFVF)

**What it measures:** The complete end-to-end time from when a user presses the "Play" button to when the first video frame renders on screen. This includes:
- Input event processing
- Network request initiation
- Video stream buffering
- Media player initialization
- First frame rendering

**Guideline:** < 2.5 seconds

**Why it matters:** Users expect immediate video playback. Every second of delay increases the likelihood of abandonment. TTFVF captures the complete user experience, not just technical metrics.

**How to measure:** The Vega App KPI Visualizer automatically measures TTFVF when you run the "Video playback fluidity" test scenario. Ensure your test scenario's last UI interaction triggers video streaming.

**Example workflow:**
1. Launch Vega App KPI Visualizer from VS Code command palette
2. Select "Video playback fluidity" use case
3. Provide a custom test scenario that navigates to video content and presses Play
4. Review the TTFVF metric in the generated report

**How to optimize:**
- Preload video metadata during content browsing
- Use adaptive bitrate streaming to start with lower quality
- Implement predictive prefetching for likely-to-play content
- Optimize network request handling
- Profile with Perfetto traces to identify delays in the playback pipeline

### 5. Video Fluidity Percentage

**What it measures:** The percentage of time video plays at its intended frame rate during playback. Video fluidity represents how smoothly your app streams video content.

**Guideline:** > 99%

**Why it matters:** Smooth video playback is the core experience for streaming apps. Dropped frames during playback create visible artifacts and reduce perceived quality. For video streaming applications, this is often the most critical performance metric.

**Related metrics:**
- **3+ Video Consecutive Dropped Frames**: Counts instances causing noticeable interruptions in video streaming quality
- **5+ Video Consecutive Dropped Frames**: Counts instances indicating significant playback disruptions
- **Video FPS**: Actual frames per second during video playback

## Out-of-the-Box Debugging Integration

### Perfetto Integration for Deep Performance Analysis

One of the most powerful features of the Vega App KPI Visualizer is its automatic integration with Perfetto, the industry-standard trace analysis tool. Every test run automatically generates Perfetto-compatible trace files that provide microsecond-level visibility into your app's performance.

**What you get:**
- System-level traces capturing CPU, GPU, and memory activity
- App-specific events including JavaScript execution, rendering, and network calls
- Frame timing data for identifying dropped frames
- Thread activity visualization showing scheduling and blocking

**How to access Perfetto traces:**

After running a KPI test, the tool generates trace files in your project's `generated/` directory:

```
generated/kpi-visualizer-result-[timestamp]/
├── aggregated-kpi-report-.json
└── [test-name]/
    ├── iter_1_vs_trace              # Perfetto trace file
    ├── iter_1_vs_trace.log
    ├── iter_2_vs_trace
    └── iter_3_vs_trace
```

**Opening traces in Perfetto:**

1. **Option 1: Direct file access**
   - Navigate to the trace file (e.g., `iter_1_vs_trace`)
   - The file is already in Perfetto format
   - Upload to [ui.perfetto.dev](https://ui.perfetto.dev) or use Perfetto locally

2. **Option 2: Analyze with MCP tools**
   - Use Vega's built-in Perfetto analysis tools
   - Query specific KPIs and events programmatically
   - Extract custom metrics for your use case

**Example Perfetto analysis:**

```typescript
// Using the Vega DevTools MCP to analyze traces
{
  "traceFilePath": "generated/kpi-visualizer-result-2025-10-20_16-21-9/scrolling/iter_1_vs_trace",
  "queryType": "kpi_analysis",
  "kpiType": "all"
}
```

**What to look for in Perfetto traces:**
- **Long-running JavaScript tasks**: Identify functions blocking the JS thread
- **Frame drops**: Correlate dropped frames with specific app activities
- **Network timing**: Analyze request/response patterns and delays
- **Memory allocations**: Spot memory pressure during critical operations
- **Thread scheduling**: Understand CPU contention and thread priorities

**Common debugging scenarios:**

1. **High input latency**: Look for JavaScript thread blocking during focus events
2. **Frame drops during scrolling**: Identify expensive render operations or layout thrashing
3. **Slow video startup**: Trace the complete path from button press to first frame
4. **Memory spikes**: Correlate memory allocations with specific user actions

### Chrome DevTools Integration for WebView Apps

For developers building WebView-based Vega apps, the Vega Studio extension provides seamless integration with Chrome DevTools, enabling familiar web debugging workflows on Fire TV devices.

**What you can do:**
- Inspect HTML elements and CSS styles in real-time
- Debug JavaScript with breakpoints and step-through execution
- Monitor network requests and responses
- Profile JavaScript performance
- Analyze memory usage and detect leaks
- View console logs and errors

**How to access Chrome DevTools:**

1. **Launch your WebView app** on a Fire TV device or Vega Virtual Device
2. **Open Vega Studio sidebar** in VS Code
3. **Click "Chrome Dev Tools"** button
4. **Select "WebView"** from the runtime dropdown
5. **Start debugging** with full Chrome DevTools functionality

**Key features for performance optimization:**

- **Performance profiler**: Record and analyze JavaScript execution, rendering, and painting
- **Memory profiler**: Take heap snapshots to identify memory leaks
- **Network panel**: Analyze request timing, payload sizes, and caching behavior
- **Coverage tool**: Identify unused JavaScript and CSS code
- **Lighthouse audits**: Get automated performance recommendations

**Best practices:**
- Use the Performance profiler to identify expensive JavaScript operations
- Monitor memory usage during typical user flows to detect leaks
- Analyze network waterfall charts to optimize resource loading
- Use breakpoints strategically to understand execution flow without impacting performance measurements

## Running the Vega App KPI Visualizer

### Prerequisites

Before you use the Vega App KPI Visualizer, make sure you:

1. **Install Visual Studio Code** and the **Vega Studio extension** (version 0.21 or later)
2. **Install the Vega Performance API module** in your app:
   ```bash
   npm install @amazon-devices/kepler-performance-api
   ```
3. **Set up your development environment**:
   - Connect a Fire TV device via ADB, or
   - Launch the Vega Virtual Device
   - Ensure your device is properly configured and accessible
4. **Build your app** in the appropriate variant:
   - Use debug builds during development for faster iteration
   - **Always test with release builds** before submission to measure actual production performance
5. **Implement fully drawn markers** in your app (see code example below) to accurately measure Time to Fully Drawn (TTFD)
6. **For UI and video fluidity tests**: Prepare custom test scenarios that replicate real user interactions (see [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/0.21/fluidity-foreground.html) for guidance)

### Implementing Fully Drawn Markers

To accurately measure TTFD (Time to Fully Drawn), your app must signal when it's ready for user interaction:

```typescript
import { useReportFullyDrawn } from '@amazon-devices/kepler-performance-api';
import { useKeplerAppStateManager } from '@amazon-devices/react-native-kepler';
import React, { useCallback, useEffect, useState } from 'react';

export const App = () => {
  const reportFullyDrawnCallback = useReportFullyDrawn();
  const keplerAppStateManager = useKeplerAppStateManager();
  const [appState, setAppState] = useState(
    keplerAppStateManager.getCurrentState()
  );

  // Report fully drawn after first render (cold start)
  useEffect(() => {
    reportFullyDrawnCallback();
  }, [reportFullyDrawnCallback]);

  // Report fully drawn on warm start (background to foreground)
  const handleAppStateChange = useCallback((stateChange: any) => {
    if (
      appState.match(/^(inactive|background)$/) &&
      stateChange === 'active'
    ) {
      reportFullyDrawnCallback();
    }
    if (stateChange.match(/^(inactive|background|active|unknown)$/)) {
      setAppState(stateChange);
    }
  }, [appState, reportFullyDrawnCallback]);

  useEffect(() => {
    const changeSubscription = keplerAppStateManager.addAppStateListener(
      'change',
      handleAppStateChange
    );
    return () => {
      changeSubscription.remove();
    };
  }, [handleAppStateChange, keplerAppStateManager]);

  return (
    <NavigationContainer>
      {/* Your app content */}
    </NavigationContainer>
  );
};
```

### Running Tests from VS Code

1. **Open the command palette**: `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
2. **Enter**: `Vega: Launch App KPI Visualizer`
3. **Select a use case**:
   - Cool start TTFF and TTFD
   - Warm start TTFF and TTFD
   - Foreground memory
   - Background memory
   - UI fluidity (with optional custom test scenario)
   - Video playback fluidity (requires custom test scenario)

4. **For UI and video fluidity tests**: Create custom test scenarios that replicate real user interactions
5. **Wait for completion**: The tool runs 3 iterations by default
6. **Review results**: KPI report opens automatically in VS Code

### Running Tests from CLI

```bash
# Check if your environment is ready
kepler exec perf doctor --app-name com.example.myapp.main

# Run KPI visualizer (default: cool start TTFF/TTFD)
kepler exec perf kpi-visualizer --app-name com.example.myapp.main

# Specify number of iterations
kepler exec perf kpi-visualizer --app-name com.example.myapp.main --iterations 5

# Measure specific KPIs
kepler exec perf kpi-visualizer --app-name com.example.myapp.main --kpi ui-fluidity

# View all options
kepler exec perf kpi-visualizer --help
```

## Understanding Your Performance Report

### Report Structure

The Vega App KPI Visualizer generates a comprehensive JSON report with the following structure:

```json
{
  "testMetadata": {
    "perfCliVersion": "0.21.0",
    "appName": "com.example.myapp.main",
    "testName": "scrolling",
    "device": { /* device info */ },
    "iterations": 3,
    "testDuration": 30,
    "testCreationDate": "2025-11-20T16:21:09.237Z"
  },
  "kpis": [
    {
      "name": "App Event Response Time - Focus (scrolling)",
      "unit": "ms",
      "dataPerIteration": [ /* per-iteration measurements */ ],
      "goal": null,
      "displayLevel": "SUMMARY"
    }
    /* ... more KPIs */
  ]
}
```

### KPI Health Indicators

Reports use color-coded health indicators:
- **Green**: Meets or exceeds guidelines (excellent performance)
- **Yellow**: Approaching threshold (needs attention)
- **Red**: Exceeds threshold (requires optimization)
- **Unknown**: Unable to calculate (missing data or test failure)

### Interpreting Results

**Example: Excellent UI Fluidity**
```json
{
  "name": "Fluidity % (scrolling)",
  "unit": "%",
  "dataPerIteration": [[{"value": 99.78}], [{"value": 99.46}], [{"value": 99.95}]]
}
```
- **P90 value**: 99.78%
- **Health**: Green (exceeds 99% guideline)
- **Action**: No optimization needed

**Example: High Input Latency**
```json
{
  "name": "App Event Response Time - Focus",
  "unit": "ms",
  "dataPerIteration": [[{"value": 245.3}], [{"value": 238.7}], [{"value": 251.2}]]
}
```
- **P90 value**: 245.3ms
- **Health**: Red (exceeds 200ms guideline)
- **Action**: Profile JavaScript thread, reduce work in focus handlers

## Best Practices for Performance Optimization

The Vega App KPI Visualizer helps you identify performance issues, but fixing them requires following React Native and Vega-specific best practices. For comprehensive guidance on optimizing your Vega app, see the [App Performance Best Practices](https://developer.amazon.com/docs/vega/0.21/best_practices.html) documentation.

### Key Optimization Areas

**1. Avoiding Re-renders and Re-definitions**
- Use `React.memo()` to prevent unnecessary component re-renders
- Leverage `useCallback()` and `useMemo()` to memoize functions and values
- Implement `React.lazy()` and `<Suspense>` for code splitting
- Follow the [Rules of React](https://react.dev/reference/rules) and consider using `eslint-plugin-react-compiler`

**2. Optimizing List Performance**
- Use Vega's high-performance `Carousel` component for TV-optimized lists
- Configure `FlatList` with `getItemLayout`, `windowSize`, and `initialNumToRender`
- Consider Shopify's `FlashList` for better performance than standard `FlatList`
- Memoize list item components and avoid anonymous functions in `renderItem`

**3. Image Optimization**
- React Native for Vega includes built-in image caching (no need for `react-native-fast-image`)
- Use appropriately sized images for different contexts (thumbnails vs. full-size)
- Implement proper image cleanup to prevent memory leaks

**4. Focus Management**
- Keep `onFocus` and `onBlur` handlers simple and fast
- Use conditional styling instead of complex UI updates
- Consider debouncing animations that trigger on focus changes
- Use native animations with `useNativeDriver: true` to keep work off the JS thread

**5. Bundle Size Reduction**
- Use `react-native-bundle-visualizer` to identify large dependencies
- Import only needed functions (e.g., `import debounce from 'lodash/debounce'` instead of `import { debounce } from 'lodash'`)
- Remove unused dependencies and dead code

**6. Memory Management**
- Clean up event listeners and subscriptions in `useEffect` cleanup functions
- Avoid closure scope leaks that retain references to large objects
- Monitor memory usage with the Memory Monitor tool
- Stay within memory limits: < 400 MiB foreground, < 150 MiB background

**7. Testing Strategy**
- Test early and often during development, not just before release
- Establish performance baselines for your app
- Track performance trends across builds
- **Always test with release builds** before submission (debug builds have significantly worse performance)
- Test on real Fire TV devices, not just virtual devices

**8. Custom Test Scenarios**
- Create test scenarios that match real user behavior
- For UI fluidity: replicate common navigation patterns
- For video fluidity: ensure the test triggers actual video playback
- Use the Vega App KPI Visualizer's custom scenario feature for accurate measurements

For detailed code examples and additional optimization techniques, refer to the [App Performance Best Practices](https://developer.amazon.com/docs/vega/0.21/best_practices.html) documentation.

## Common Performance Issues and Solutions

### Issue: High Input Latency (>200ms)

**Symptoms:**
- Delayed response to remote control inputs
- Focus indicators lag behind button presses
- App feels sluggish during navigation

**Solutions:**
- Profile JavaScript thread with Perfetto
- Move heavy computations off the main thread
- Use `InteractionManager.runAfterInteractions()` for non-critical work
- Optimize focus event handlers
- Reduce component re-renders with `React.memo()`

### Issue: Frequent Frame Drops During Scrolling

**Symptoms:**
- Stuttering or jank during content browsing
- High "3+ Consecutive Dropped Frames" count
- Low fluidity percentage (<99%)

**Solutions:**
- Use Vega Carousel instead of FlatList
- Enable `enableScreens()` and `enableFreeze()` optimizations
- Optimize image loading (use appropriate sizes, implement caching)
- Reduce layout complexity
- Profile rendering with Perfetto to identify expensive operations

### Issue: Slow Video Startup (TTFVF >2.5s)

**Symptoms:**
- Long delay between pressing Play and video starting
- Users experience "loading" state for extended periods

**Solutions:**
- Preload video metadata during content browsing
- Implement predictive prefetching
- Use adaptive bitrate streaming (start with lower quality)
- Optimize network request handling
- Profile the complete playback pipeline with Perfetto

### Issue: High Memory Usage

**Symptoms:**
- App exceeds 400 MiB foreground memory guideline
- Memory warnings or crashes
- Degraded performance over time

**Solutions:**
- Profile memory usage with Chrome DevTools (for WebView apps)
- Implement proper image caching and cleanup
- Avoid memory leaks in event listeners and subscriptions
- Use `React.memo()` and `useMemo()` to prevent unnecessary object creation
- Monitor memory trends across test iterations

## Conclusion

The Vega App KPI Visualizer provides Fire TV developers with enterprise-grade performance measurement and debugging tools. By focusing on user-perceived metrics like input latency, frame consistency, and video responsiveness—and providing deep integration with Perfetto and Chrome DevTools—the tool enables you to build apps that meet Amazon's quality standards and delight users.

**Key takeaways:**
- Measure performance early and often during development
- Focus on fluidity metrics that directly impact user experience
- Use Perfetto traces for deep root cause analysis
- Leverage Chrome DevTools for WebView app debugging
- Test with release builds before submission
- Aim for <200ms input latency, >99% UI and video fluidity, and <2.5s video startup
- Follow Vega-specific best practices for optimization

By incorporating the Vega App KPI Visualizer into your development workflow and following performance best practices, you can confidently deliver performant, responsive apps that provide exceptional experiences on Fire TV devices.

## Additional Resources

### Performance Measurement and Analysis
- [Vega Developer Portal](https://developer.amazon.com/docs/vega/0.21/vega.html)
- [Measure App KPIs Documentation](https://developer.amazon.com/docs/vega/0.21/measure-app-kpis.html)
- [Improve App Performance Overview](https://developer.amazon.com/docs/vega/0.21/improve-performance-overview.html)
- [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/0.21/fluidity-foreground.html)
- [Perfetto Trace Analysis](https://perfetto.dev/)

### Optimization and Best Practices
- [App Performance Best Practices](https://developer.amazon.com/docs/vega/0.21/best_practices.html)
- [App Performance FAQ](https://developer.amazon.com/docs/vega/0.21/faq.html)
- [Identify UI Rendering Issues](https://developer.amazon.com/docs/vega/0.21/ui-rendering.html)
- [Investigate JavaScript Thread Performance](https://developer.amazon.com/docs/vega/0.21/js-thread-perf.html)

### Debugging Tools
- [Debugging WebView Apps with Vega Studio](https://developer.amazon.com/docs/vega/0.21/debugging-webview-apps-with-vega-studio.html)
- [Use Chrome DevTools for App Profiling](https://developer.amazon.com/docs/vega/0.21/chrome-devtools.html)
- [Monitor CPU Usage](https://developer.amazon.com/docs/vega/0.21/monitor-cpu-usage.html)
- [Monitor and Record Memory](https://developer.amazon.com/docs/vega/0.21/monitor-record-app-memory.html)

### API References
- [Vega Performance API Reference](https://developer.amazon.com/docs/vega/0.21/kepler-performance-api.html)
- [SplashScreen Manager](https://developer.amazon.com/docs/react-native-vega/0.72/splashscreenmanager.html)

---

*Last updated: November 21, 2025*
*Version: 1.0*
