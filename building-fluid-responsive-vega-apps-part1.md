# Part 1/2: Building Fluid and Responsive Apps for Fire TV with Vega Developer Tools

## Introduction

Users have come to expect apps to be smooth and responsive. When they navigate with a remote, the UI should react instantly. When they scroll through content, it should glide without stuttering. When they hit play, video should start seamlessly. Sluggish navigation, stuttering scrolls, or delayed video playback create friction that drives users away. This isn't just about raw performance metrics — it's about how the app *feels*.

In this blog, we’ll focus on two qualities that make a great app: **fluidity** and **responsiveness**.

- **Responsiveness** means the app reacts immediately when users interact with it. There's little-to-no perceptible delay between pressing a D-pad button and seeing the UI update.
- **Fluidity** means animations, scrolling, and video playback are smooth and consistent—free from stutters, jank, or dropped frames.

Building performant apps follows three steps: **measure**, **debug**, and **optimize**. This two-part series walks through that process for fluidity and responsiveness in your VegaScript (React Native) apps using Vega Studio's integrated developer tools. In Part 1, we cover how to **measure**: understanding the key metrics and running the KPI Visualizer. In [Part 2](building-fluid-responsive-vega-apps-part2.md), we tackle **debug** and **optimize**: going through code examples, using Perfetto traces to identify root causes and applying targeted optimizations.

## Understanding the Key Metrics

Before diving into tooling & examples, let's understand what we're measuring. Vega Dev Tooling provides several KPIs (Key Performance Indicators) that directly correlate with user-perceived fluidity and responsiveness.

### Responsiveness Metrics

These metrics measure how quickly your app reacts to user input.

**App Event Response Time - Focus**

**What it measures:** The scheduling latency between when a native UI event occurs (like a D-pad press) and when your JavaScript code processes it. Specifically, this tracks the delay for focus events (`onFocus`/`onBlur`) between the native UI thread and the JavaScript thread.

**Why it matters:** When users navigate with the remote, they expect immediate visual feedback. Delays over 200ms make the app feel sluggish and unresponsive. High latency here typically indicates your JavaScript thread is congested—doing too much work and unable to process incoming events quickly.

**Guideline:** < 200 milliseconds

**Key Pressed/Released Latency**

**What it measures:** The time from a key press or key release input event on the UI thread to its corresponding JavaScript callback invocation. These metrics are captured during video playback scenarios.

**Why it matters:** During video playback, users expect immediate response to playback controls (play, pause, seek, etc.). Slow key response makes the video player feel unresponsive.

**Guideline:** < 100 milliseconds

**5+ Consecutive Delayed Events**

**What it measures:** The number of instances where 5 or more consecutive focus events experience significant delay in processing.

**Why it matters:** When multiple focus events are delayed in sequence, users experience a "laggy" feel where the focus indicator trails behind their button presses. This is particularly noticeable during rapid D-pad navigation.

**Guideline:** Aim for zero instances

**Time to First Video Frame (TTFVF)**

**What it measures:** The complete end-to-end time from when a user presses "Play" to when the first video frame renders on screen. This includes input event processing, network requests, video buffering, media player initialization, and first frame rendering.

**Why it matters:** Users expect video to start immediately. Every second of delay increases frustration and the likelihood they'll abandon the content. TTFVF captures the complete user experience of starting playback.

**Guideline:** < 2500 milliseconds

**Micro KPIs for TTFVF:**
- **Time to player start**: Measures the time to create the media player instance
- **Player start to first video frame**: Measures the time from media player instance creation to when the first video frame appears

### Fluidity Metrics

These metrics measure how smooth your app's animations, scrolling, and video playback appear.

**UI Fluidity Percentage**

**What it measures:** The percentage of frames successfully rendered during on-screen UI interactions. This represents overall smoothness during scrolling, navigation, and animations.

**Why it matters:** This is your high-level indicator of UI smoothness. A fluidity percentage below 99% means users are experiencing dropped frames during interaction.

**Guideline:** > 99%

**Consecutive Dropped Frames (UI)**

**What it measures:** The number of instances where your app drops 3 or more (or 5 or more) consecutive frames during UI interactions like scrolling and navigation.

**Why it matters:** A single dropped frame might go unnoticed, but when frames drop consecutively, users see visible stuttering and jank. The UI appears to "hitch" or jump rather than scroll smoothly.

**Metrics tracked:**
- **3+ Consecutive Dropped Frames**: Noticeable stuttering
- **5+ Consecutive Dropped Frames**: Significant disruption

**Guideline:** Aim for zero instances of 5+ consecutive drops; minimize 3+ drops

**Video Fluidity Percentage**

**What it measures:** How smoothly video plays at its intended frame rate.

**Why it matters:** For streaming apps, smooth video playback is the core experience. Dropped frames during playback create visible artifacts, stuttering, and degraded perceived quality.

**Guideline:** > 99%

**Consecutive Dropped Frames (Video)**

**What it measures:** Instances of 3+ or 5+ frames dropped in sequence during video playback.

**Why it matters:** Consecutive frame drops during video are more noticeable than sporadic drops and significantly degrade the viewing experience.

**Guideline:** Minimize all instances

## Getting Started with Vega Developer Tools

Vega Studio (the VS Code extension for Vega development) includes the **Vega App KPI Visualizer**—a comprehensive tool that automates performance measurement across multiple test iterations and generates detailed reports.

### Prerequisites

Before measuring KPIs, ensure you have:

**TODO: Insert screenshot of Vega Studio**

1. **Vega Studio extension** (version 0.21 or later) installed in VS Code
2. **Vega Performance API** installed in your app:
   ```bash
   npm install @amazon-devices/kepler-performance-api
   ```
3. **Fully drawn markers** implemented in your app (required for accurate TTFD measurement)
4. A connected **Fire TV Stick 4K Select device** or **Vega Virtual Device** (the physical device is preferred to get the most accurate measurements)

For UI and video fluidity tests, you'll also need to [set up Appium](https://developer.amazon.com/docs/vega/0.21/appium-install.html) for automated UI interactions.

For complete setup instructions, see [Measure App KPIs](https://developer.amazon.com/docs/vega/0.21/measure-app-kpis.html).

### Running the KPI Visualizer

The KPI Visualizer can be launched from VS Code or the command line:

**TODO: Insert screenshots using both tools**

**From VS Code:**
1. Open the command palette (`Cmd+Shift+P` on Mac, `Ctrl+Shift+P` on Linux)
2. Enter `Vega: Launch App KPI Visualizer`
3. Select your test scenario (cool start, warm start, UI fluidity, video fluidity, etc.)

**From CLI:**
```bash
# Check environment readiness
kepler exec perf doctor --app-name com.example.myapp.main

# Run KPI visualizer for app launch metrics
kepler exec perf kpi-visualizer --app-name com.example.myapp.main --kpi cool-start-latency

# Run KPI visualizer for UI fluidity (requires test scenario)
kepler exec perf kpi-visualizer --app-name com.example.myapp.main --kpi ui-fluidity --test-scenario ui_fluidity_test.py
```

The tool runs multiple iterations (3 by default) and generates a report with statistical analysis including min, mean, max, and confidence intervals.

For detailed instructions on running tests and interpreting results, see [Measure App KPIs](https://developer.amazon.com/docs/vega/0.21/measure-app-kpis.html) and [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/0.21/fluidity-foreground.html).

### Perfetto Integration

One of the most powerful features of the Vega tooling is automatic **Perfetto trace generation**. Every KPI test run produces Perfetto-compatible trace files that provide microsecond-level visibility into your app's behavior.

**TODO: Insert screenshot opening up Perfetto Browser in Studio**

These traces capture:
- CPU, GPU, and memory activity at the system level
- JavaScript execution, rendering, and network calls
- Frame timing data for identifying exactly when and why frames dropped
- Thread activity showing scheduling and blocking

#### Adding Custom Traces to Your App

While Vega automatically captures system-level traces, adding custom trace points to your code enables much deeper debugging. Without custom traces, you'll see *that* something is slow, but not *which specific function* is causing the problem.

Use React Native's `Systrace` API to instrument key areas of your code:

```tsx
import {Systrace} from 'react-native';

const FocusableElement = ({onFocus, children, ...props}) => {
  const [isFocused, setIsFocused] = useState(false);

  const focusHandler = () => {
    Systrace.beginEvent('MyApp:FocusableElement:onFocus');
    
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

**Where to add traces:**
- Focus and blur handlers (for navigation performance)
- Data fetching and processing functions
- Render methods of complex components
- Any code you suspect might be slow

**Important:** Every `Systrace.beginEvent()` must have a corresponding `Systrace.endEvent()`. If traces appear incomplete in Perfetto, check that early returns or exceptions don't prevent `endEvent()` from executing.

After adding traces, rebuild your app with a Release configuration and run your KPI tests. Your custom traces will appear in Perfetto alongside system traces, making it easy to correlate your code execution with frame timing.

For detailed guidance on recording and analyzing traces, see [Inspect Traces](https://developer.amazon.com/docs/vega/latest/inspect-traces.html).

#### Locating Trace Files

After running a KPI test, trace files are saved in your project's `generated/` directory:

```
generated/kpi-visualizer-result-[timestamp]/
├── aggregated-kpi-report.json
└── [test-name]/
    ├── iter_1_vs_trace    # Perfetto trace file
    ├── iter_1_vs_trace.log
    └── ...
```

You can open these traces directly in Vega Studio by clicking on a trace file or in [Perfetto UI](https://ui.perfetto.dev).

We'll explore how to use Perfetto for debugging in [Part 2](building-fluid-responsive-vega-apps-part2.md).

### Example: App Launch Metrics

Here's what a well-optimized app's launch metrics look like (actual test results from a sample video streaming app):

**TODO: Insert screenshot**

```
Cool Start Latency Results (3 iterations):

Application launch to first frame (TTFF):    30.9ms - 61.1ms (mean: 46.0ms)
Application launch to fully drawn (TTFD):    104.5ms - 115.3ms (mean: 109.9ms)
JavaScript bundle load time:                 47.4ms - 55.4ms (mean: 51.4ms)
Network calls time:                          105.8ms - 194.4ms (mean: 150.1ms)
```

These results are excellent (though only realistic for a sample app). TTFF is well under the 1.5s guideline, and TTFD is well under the 8s guideline. The app launches quickly and becomes interactive almost immediately. The micro KPIs (JS bundle load time, network calls time) help identify where time is spent during launch, making it easier to target optimizations.

## KPI Summary Table

| Metric | What It Measures | Guideline | Sample App Results |
|--------|------------------|-----------|-------------------|
| TTFF (Cool Start) | Time to first frame | < 1.5s | 46ms ✓ |
| TTFD (Cool Start) | Time to fully drawn | < 8.0s | 110ms ✓ |
| App Event Response Time - Focus | Input-to-response latency (UI) | < 200ms | 6.2ms ✓ |
| Key Pressed/Released Latency | Input-to-response latency (Video) | < 100ms | - |
| UI Fluidity % | Frame rendering success rate | > 99% | 99.9% ✓ |
| Consecutive Dropped Frames | Instances of visible stuttering | Minimize | 18 (3+), 7 (5+) |
| 5+ Consecutive Delayed Events | Instances of delayed focus events | 0 | 0 ✓ |
| TTFVF | Play button to first video frame | < 2.5s | 429ms ✓ |
| Video Fluidity % | Video playback smoothness | > 99% | 100% ✓ |

## What's Next

Now that you understand the key metrics and how to measure them, head over to [Part 2: Hands-On Examples](building-fluid-responsive-vega-apps-part2.md) where we'll:

- Walk through improving UI fluidity with optimized vs. degraded implementations
- Examine how to reduce input latency by keeping focus handlers fast
- Measure video playback quality and optimize TTFVF
- Use Perfetto traces for deep debugging

## Additional Resources

### Performance Measurement
- [Measure App KPIs](https://developer.amazon.com/docs/vega/0.21/measure-app-kpis.html)
- [Measure Fluidity and Foreground Memory](https://developer.amazon.com/docs/vega/0.21/fluidity-foreground.html)
- [Inspect Traces](https://developer.amazon.com/docs/vega/0.21/inspect-traces.html)

### Optimization Guidance
- [App Performance Best Practices](https://developer.amazon.com/docs/vega/0.21/best_practices.html)
- [App Performance FAQ](https://developer.amazon.com/docs/vega/0.21/faq.html)

---

*Last updated: December 2025*
