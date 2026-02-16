---
theme: seriph
title: "VibeWriting: How I Used AI to Write a 3-Part Article Series"
info: |
  ## VibeWriting
  Presentation by Mitul Shah
class: text-center
drawings:
  persist: false
transition: slide-left
mdc: true
---

<img src="/assets/amazon-developer-logo.png" class="absolute top-6 left-6 h-8" />

# <span class="vibe">VibeWriting</span>

<div class="white-text text-xl mt-2">How I Used AI to Write Technical App Performance Articles</div>
<br>
<div class="white-text">Mitul Shah</div>
<br>
<div class="white-text opacity-60">February 23, 2026</div>

<style>
.vibe { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.white-text { color: #FFFFFF !important; -webkit-text-fill-color: #FFFFFF !important; opacity: 1 !important; }
.slidev-layout h1 { border-bottom: none !important; }
</style>

---

# What I <span class="orange">VibeWrote</span>

<div class="text-sm opacity-70 mb-4">A published 3-part article series on building fluid Fire TV apps</div>

<div class="relative h-[380px] w-full">
  <img src="/assets/screenshots-for-slide/intro.png" class="screenshot" style="position: absolute; top: 0; left: 0; width: 320px; transform: rotate(-3deg); z-index: 1;" />
  <img src="/assets/screenshots-for-slide/anti-patterns.png" v-click class="screenshot" style="position: absolute; top: 10px; left: 270px; width: 280px; transform: rotate(1deg); z-index: 2;" />
  <img src="/assets/screenshots-for-slide/measuring-impact.png" v-click class="screenshot" style="position: absolute; top: 20px; left: 520px; width: 300px; transform: rotate(2deg); z-index: 3;" />
  <img src="/assets/screenshots-for-slide/results.png" v-click class="screenshot" style="position: absolute; top: 140px; left: 100px; width: 290px; transform: rotate(-1deg); z-index: 4;" />
  <img src="/assets/screenshots-for-slide/why-this-works.png" v-click class="screenshot" style="position: absolute; top: 150px; left: 390px; width: 310px; transform: rotate(1.5deg); z-index: 5;" />
</div>

<div class="text-center text-xs opacity-50 mt-2" v-click>
  3 articles · real code examples · real performance data · real Perfetto traces
</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.screenshot { border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); border: 1px solid rgba(252,76,2,0.3); transition: transform 0.3s ease; }
.screenshot:hover { transform: scale(1.05) rotate(0deg) !important; z-index: 10 !important; }
</style>

---
clicks: 3
---

# What is <span class="orange">VibeWriting</span>?

<div class="text-sm opacity-60 mb-4">VibeCoding, but for written content. You steer, AI writes.</div>

<ChatConversation :messages="vibeDemo" :step="$clicks + 1" />

<div class="grid grid-cols-3 gap-3 mt-3" v-click="3">
  <div class="bg-[#1a2332] rounded-lg p-3 text-center text-xs">
    <div class="text-lg mb-1">📖</div>
    <div class="text-orange font-bold">Reads your docs</div>
    <div class="opacity-60">Internal wikis, APIs, external references</div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-3 text-center text-xs">
    <div class="text-lg mb-1">⚡</div>
    <div class="text-orange font-bold">Runs your tools</div>
    <div class="opacity-60">CLI commands, tests, data analysis</div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-3 text-center text-xs">
    <div class="text-lg mb-1">✍️</div>
    <div class="text-orange font-bold">Writes with real data</div>
    <div class="opacity-60">Not hypothetical, not hallucinated</div>
  </div>
</div>
<div class="grid grid-cols-2 gap-3 mt-3 mx-auto max-w-[66%]" v-click="3">
  <div class="bg-[#1a2332] rounded-lg p-3 text-center text-xs">
    <div class="text-lg mb-1">🔍</div>
    <div class="text-orange font-bold">Reviews its own work</div>
    <div class="opacity-60">Catches inaccuracies against source data</div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-3 text-center text-xs">
    <div class="text-lg mb-1">🧠</div>
    <div class="text-orange font-bold">Learns your standards</div>
    <div class="opacity-60">Steering docs and AGENTS.md keep it on track</div>
  </div>
</div>

<script setup>
const vibeDemo = [
  { role: 'user', text: 'I need to write a technical article on [topic]. Here are my notes and some doc links. Do not make up fake data — we will test and generate real data as we go.' },
  { role: 'tool', label: 'AI', text: '📖 Read internal docs · 🔍 Explored codebase · ⚡ Ran tools · 🔬 Analyzed results' },
  { role: 'ai', text: 'Here is a draft with real code examples, real measurements, and citations from your docs. What would you like to change?' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.text-orange { color: #FC4C02; }
</style>

---
layout: section
---

# My <span class="orange">VibeWriting</span> Journey

<div class="text-lg opacity-70 mt-4">~10 Kiro sessions from notes to published articles</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
h1 { border-bottom: none !important; }
</style>

---

# My <span class="orange">Toolkit</span> <span class="text-sm opacity-50 italic">(aka prereqs)</span>

<div class="text-sm opacity-70 mb-4">What I used to VibeWrite the article series</div>

<div class="grid grid-cols-3 gap-3">
  <div class="bg-[#1a2332] rounded-lg p-3 text-xs">
    <div class="text-orange font-bold mb-2">AI Agent</div>
    <div class="opacity-80 space-y-1">
      <div>🤖 Kiro (IDE)</div>
      <div>🧠 Claude Opus 4.5</div>
    </div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-3 text-xs">
    <div class="text-orange font-bold mb-2">MCP Servers</div>
    <div class="opacity-80 space-y-1">
      <div>📖 builder-mcp (ReadInternalWebsites)</div>
      <div>🌐 fetch (external URLs)</div>
      <div>🔬 amazon-devices-buildertools-mcp<br><span class="opacity-50">(analyze_perfetto_traces, read_document)</span></div>
    </div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-3 text-xs">
    <div class="text-orange font-bold mb-2">Dev Tooling</div>
    <div class="opacity-80 space-y-1">
      <div>📐 Vega Dev Tools (KPI Visualizer, Perfetto)</div>
      <div>📱 Fire TV device (Callie)</div>
      <div>🤖 Appium (UI automation)</div>
    </div>
  </div>
</div>

<div class="bg-[#1a2332] rounded-lg p-3 mt-3 text-xs">
  <div class="text-orange font-bold mb-2">Context & Steering</div>
  <div class="opacity-80 space-y-1">
    <div>📄 react_native_for_vega_get_started.md (Vega steering doc) &nbsp;·&nbsp; 📦  VegaWorkshopForTVApps (sample app workspace)</div>
    <div>📋 AGENTS.md (project context and goals)</div>
  </div>
</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.text-orange { color: #FC4C02; }
</style>

---
clicks: 5
---

# Phase 1: <span class="orange">Setting Direction</span>

<div class="text-sm opacity-70 mb-3">Give AI a mission brief, not just "write an article"</div>

<ChatConversation :messages="phase1Messages" :step="$clicks + 1" />

<div class="mt-2 text-xs opacity-50" v-click="5">
  💡 AI asked 5 clarifying questions before writing a single word. The answers shaped everything that followed.
</div>

<script setup>
const phase1Messages = [
  { role: 'user', text: 'I need to write an article for 3P Fire TV developers. The subject is: <em>"a blog about building fluid and responsive apps by using Vega Developer Tools"</em> covering input key latency, consecutive frame drops, TTFVF, and Perfetto integration. Here are 5 doc URLs and an internal strategy doc. Ask me any questions.' },
  { role: 'ai', text: '1. Use the sample app in this workspace or reference GitHub?<br>2. Audience technical level?<br>3. Article length preference?<br>4. Playback KPIs are "In Progress" — include them?<br>5. Start fresh or build on existing doc?' },
  { role: 'user', text: 'Use the sample app here. 200-300 level. Start fresh. Skip playback KPIs — <strong>do not make up fake data, we will test and generate real data as we go.</strong> I also want examples where we intentionally degrade KPIs and then fix them as part of the article.' },
  { role: 'tool', label: 'Kiro', text: '🔍 Searched workspace — exploring sample app structure, components, screens...' },
  { role: 'ai', text: 'Got it. Focusing on fluidity and responsiveness with real degraded vs optimized examples. Exploring the codebase now...' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 6
---

# Phase 2: <span class="orange">AI Reads Your Docs</span>

<div class="text-sm opacity-70 mb-3">I fed in yet-to-be-published documentation that needed to be referenced in the article</div>

<ChatConversation :compact="true" :messages="phase2Messages" :step="$clicks + 1" />

<div class="mt-2 text-xs opacity-50" v-click="6">
  💡 MCP tools let AI ingest internal docs, external references, and cross-check accuracy — without copy-pasting.
</div>

<script setup>
const phase2Messages = [
  { role: 'user', text: 'Here is an internal strategy doc on our performance gaps and KPI roadmap. Also read each Vega doc below for KPI definitions. Use ReadInternalWebsites — these docs are not yet public.' },
  { role: 'tool', label: 'ReadInternalWebsites', text: '📖 .../measure-app-kpis.html · .../fluidity-foreground.html<br>📄 Vega Apps Performance.md (internal strategy doc)<br><em>+ more docs referenced throughout the conversation</em>' },
  { role: 'ai', text: 'Found the official metrics. Two different guidelines:<br>• <strong>App Event Response Time - Focus</strong>: &lt; 200ms<br>• <strong>Key Pressed/Released Latency</strong>: &lt; 100ms' },
  { role: 'user', text: 'PM recommended framing the intro based on the Apple WWDC 2018 talk on Designing Fluid Interfaces.' },
  { role: 'tool', label: 'fetch', text: '🌐 developer.apple.com/videos/play/wwdc2018/803/ (transcript)' },
  { role: 'ai', text: 'Key insight: interfaces should feel like an extension of your mind. Here are 3 intro options incorporating that framing...' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 8
---

# Phase 3: <span class="orange">Iterating Together</span>

<div class="text-sm opacity-70 mb-3">PM feedback, scope changes, and structural decisions through conversation</div>

<ChatConversation :compact="true" :messages="phase3Messages" :step="$clicks + 1" />

<script setup>
const phase3Messages = [
  { role: 'user', text: 'PM feedback: "Would suggest categorizing the metrics under responsiveness and smoothness. Because we started with that."' },
  { role: 'ai', text: 'Here is what the section would look like reorganized under Responsiveness and Fluidity categories...' },
  { role: 'user', text: 'Anywhere in the article where you have used hypothetical results or numbers, please mark it as TODO so I know to redo tests later.' },
  { role: 'ai', text: 'Marked all hypothetical data with TODO labels. Real data (TTFF: 46ms, TTFD: 110ms, UI Fluidity: 99.9%) left unmarked.' },
  { role: 'user', text: 'For playback KPIs, PM clarified: "You will get an ability to measure input key latency for both video and UI." So it is not a separate KPI — remove the Coming Soon placeholder.' },
  { role: 'ai', text: 'Removed the Playback KPIs (Coming Soon) section. Key latency metrics already cover both UI and video scenarios.' },
  { role: 'user', text: 'PM says: "Try to focus on building performant apps using the measure, debug, and fix approach." Let us split into 3 articles: part1.md (educate and measure), part2.md (investigate degraded patterns), part3.md (optimize)' },
  { role: 'ai', text: 'Done. Split into 3 parts. 945 lines total.' }
]
</script>

<div class="mt-2 text-xs opacity-50" v-click="8">
  💡 Iterate, don't one-shot. The final 3-part structure was not in the original plan — it evolved through PM feedback, scope changes, and conversation.
</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 3
---

# Phase 3b: <span class="orange">You Are the Expert</span>

<div class="text-sm opacity-70 mb-3">AI defers to your domain knowledge when it matters</div>

<ChatConversation :compact="true" :messages="phase3bMessages" :step="$clicks + 1" />

<div class="grid grid-cols-2 gap-4 mt-3" v-click="3">
  <div class="bg-[#1a2332] rounded-lg p-3 text-xs">
    <div class="text-red-400 font-bold mb-1">AI got things wrong:</div>
    <div class="opacity-70">
      • Wrong CLI syntax (<code>kpi_visualizer</code>, <code>cool-start</code> vs <code>cool-start-latency</code>)<br>
      • First degraded example was unrealistic (filtering 2000 items on every focus event)<br>
      • Used touch coordinates instead of D-pad key events for test scripts<br>
      • Generated code that did not produce the expected test results
    </div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-3 text-xs">
    <div class="text-green-400 font-bold mb-1">We debugged together:</div>
    <div class="opacity-70">
      • I pushed back: "Are these realistic for real 3P developers?"<br>
      • I provided correct CLI commands or AI checked <code>--help</code> for correct syntax<br>
      • I pointed out Vega uses D-pad, not touch — AI rewrote the test<br>
      • Iterated on blocking durations until measurable
    </div>
  </div>
</div>

<script setup>
const phase3bMessages = [
  { role: 'ai', text: 'I recommend <strong>FlashList</strong> over Carousel. It aligns with the official best practices doc, is system-bundled, and has a simpler API.<br><br>A) Change to FlashList &nbsp; B) Keep Carousel 3.0.0 &nbsp; C) Show both' },
  { role: 'user', text: 'Keep Carousel with 3.0.0 API. It has native-level recycling and built-in D-pad focus management that matters for TV.' },
  { role: 'ai', text: 'Good call. Carousel is the right choice for TV content rows. Updating to 3.0.0 API...' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 5
---

# Phase 4a: <span class="orange">Creating Degraded Examples</span>

<div class="text-sm opacity-70 mb-3">The back-and-forth of building realistic anti-pattern code</div>

<ChatConversation :compact="true" :messages="phase4aMessages" :step="$clicks + 1" />

<div class="mt-3 text-xs opacity-50" v-click="5">
  💡 AI read the best practices docs via MCP to find real anti-patterns, then we iterated until the examples were realistic but measurable.
</div>

<script setup>
const phase4aMessages = [
  { role: 'user', text: 'Help create a degraded example in the app. We will measure the KPIs, then apply the fix and re-measure. Here are a few internal doc links on common anti-patterns. Use ReadInternalWebsites.' },
  { role: 'tool', label: 'ReadInternalWebsites', text: '📖 Read: faq.html, js-thread-perf.html, monitor-cpu-usage.html, react-devtools.html, investigate-component-re-render.html' },
  { role: 'ai', text: 'Created <code>HomeScreenDegraded.tsx</code>: FlatList without optimization, 50ms blocking in focus handlers, non-native animations, missing React.memo' },
  { role: 'user', text: 'Are these realistic examples that real 3P developers would experience? If any anti-patterns are not realistic, remove or replace them.' },
  { role: 'ai', text: 'Example 1 (UI Fluidity) is realistic — FlatList without optimization is very common. The 50ms blocking loop is artificial but illustrates the concept. Keeping them as-is since they effectively demonstrate the impact.' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 4
---

# Phase 4b: <span class="orange">Testing on Real Hardware</span>

<div class="text-sm opacity-70 mb-2">Running KPI Visualizer on a Fire TV device and iterating on results</div>

<ChatConversation :compact="true" :messages="phase4bMessages" :step="$clicks + 1" />

<div class="mt-1 bg-[#1a2332] rounded-lg p-2" v-click="4">
  <table class="text-xs w-full">
    <thead>
    <tr class="border-b border-gray-700">
      <th class="text-left py-0.5 pr-4">Metric</th>
      <th class="text-right py-0.5 pr-4 text-red-400">Degraded</th>
      <th class="text-right py-0.5 pr-4 text-green-400">Optimized</th>
      <th class="text-right py-0.5">Improvement</th>
    </tr>
    </thead>
    <tbody>
    <tr class="border-b border-gray-800"><td class="py-0.5 pr-4">Max event duration</td><td class="text-right pr-4 text-red-400">52.66ms</td><td class="text-right pr-4 text-green-400">6.76ms</td><td class="text-right text-orange">87% faster</td></tr>
    <tr class="border-b border-gray-800"><td class="py-0.5 pr-4">Avg event duration</td><td class="text-right pr-4 text-red-400">17.39ms</td><td class="text-right pr-4 text-green-400">0.61ms</td><td class="text-right text-orange">96% faster</td></tr>
    <tr class="border-b border-gray-800"><td class="py-0.5 pr-4">Fluidity %</td><td class="text-right pr-4 text-red-400">97%</td><td class="text-right pr-4 text-green-400">100%</td><td class="text-right text-orange">✓</td></tr>
    <tr><td class="py-0.5 pr-4">Max frame duration</td><td class="text-right pr-4 text-red-400">62.94ms</td><td class="text-right pr-4 text-green-400">7.54ms</td><td class="text-right text-orange">88% faster</td></tr>
    </tbody>
  </table>
</div>

<script setup>
const phase4bMessages = [
  { role: 'user', text: 'Built and deployed the degraded version to Fire TV. Ready for the test.' },
  { role: 'tool', label: 'Kiro CLI', text: '$ vega exec perf kpi-visualizer --kpi ui-fluidity --iterations 3' },
  { role: 'user', text: 'Results were not as expected. Rebuilt with stronger degradation. Ready to go.' },
  { role: 'ai', text: '<strong>Now we see it.</strong> Degraded: 97% fluidity, 41.4ms max focus response, ~50 fps. Optimized: 100% fluidity, 0.61ms avg — <strong>96% faster</strong>' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.text-orange { color: #FC4C02; }
</style>

---
clicks: 5
---

# Phase 4c: <span class="orange">Perfetto Trace Analysis</span>

<div class="text-sm opacity-70 mb-3">AI used MCP tools to query actual Perfetto trace data</div>

<ChatConversation :compact="true" :messages="phase4cMessages" :step="$clicks + 1" />

<div class="mt-3 text-xs opacity-50" v-click="5">
  💡 AI correlated specific code (simulateBlockingWork(50)) to exact trace slices (UIManagerBinding::dispatchEvent at 52.66ms).
</div>

<script setup>
const phase4cMessages = [
  { role: 'user', text: 'Perfetto traces are in the output directory. Analyze them and update the articles with what you find.' },
  { role: 'tool', label: 'analyze_perfetto_traces', text: '🔬 Queried UIManagerBinding::dispatchEvent slices across 3 iterations' },
  { role: 'ai', text: '21 focus events at ~50ms = <code>simulateBlockingWork(50)</code>. 4 blur events at ~22ms = <code>simulateBlockingWork(20)</code>. Max frame: 62.94ms ≈ 4 dropped frames.' },
  { role: 'user', text: 'Can you explain the frame drop math? And also add step-by-step instructions on what to look for in Perfetto.' },
  { role: 'ai', text: 'Added: "62.94ms / 16.67ms ≈ 4 dropped frames." Also added a "How to find this in Perfetto" section with specific slice names and what to look for.' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 5
---

# Phase 4d: <span class="orange">Perfetto Deep Dive</span>

<div class="text-sm opacity-70 mb-3">What AI found in the traces and wrote into the articles</div>

<div class="grid grid-cols-2 gap-4">
  <div class="bg-[#1a2332] rounded-lg p-4">
    <div class="text-red-400 font-bold text-xs mb-2">Degraded Trace Analysis</div>
    <div class="text-xs opacity-80 space-y-1">
      <div v-click="1"><code>UIManagerBinding::dispatchEvent</code></div>
      <div v-click="1">• Max: <span class="text-red-400">52.66ms</span> · Avg: <span class="text-red-400">17.39ms</span></div>
      <div v-click="2">• 21 focus events at ~50ms</div>
      <div v-click="2">• 4 blur events at ~22ms</div>
      <div v-click="3">Frame timing:</div>
      <div v-click="3">• Max frame: <span class="text-red-400">62.94ms</span> (≈ 4 dropped)</div>
      <div v-click="3">• 6 frames over 16ms</div>
    </div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-4">
    <div class="text-green-400 font-bold text-xs mb-2">Optimized Trace Analysis</div>
    <div class="text-xs opacity-80 space-y-1">
      <div v-click="4"><code>UIManagerBinding::dispatchEvent</code></div>
      <div v-click="4">• Max: <span class="text-green-400">6.76ms</span> · Avg: <span class="text-green-400">0.61ms</span></div>
      <div v-click="4">• All events under 7ms</div>
      <div v-click="5">Frame timing:</div>
      <div v-click="5">• Max frame: <span class="text-green-400">7.54ms</span></div>
      <div v-click="5">• 0 frames over 16ms</div>
    </div>
  </div>
</div>

<div class="mt-3 text-xs opacity-50" v-click="5">
  💡 This level of detail went straight into the published articles — readers can reproduce the exact same analysis.
</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 4
---

# Phase 5: <span class="orange">AI Reviews Its Own Work</span>

<div class="text-sm opacity-70 mb-3">7 trace analysis calls to verify every claim in the articles</div>

<ChatConversation :compact="true" :messages="phase5Messages" :step="$clicks + 1" />

<div class="mt-3 text-xs opacity-50" v-click="4">
  💡 AI caught its own inaccuracies. The human-AI collaboration kept the content honest.
</div>

<script setup>
const phase5Messages = [
  { role: 'user', text: 'Do a comprehensive review. Check all 3 articles for consistency and accuracy against the actual test data.' },
  { role: 'tool', label: 'analyze_perfetto_traces', text: '🔬 × 7 calls — re-reading KPI reports and re-querying trace data for every claim' },
  { role: 'ai', text: '<strong>Issues found:</strong><br>• Part 3 claims "0 dropped frames" but data shows 18<br>• Max focus response mismatch between KPI report and trace<br>• Need to acknowledge remaining dropped frames honestly' },
  { role: 'user', text: 'Good catch. Fix the claims to match reality.' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---

# Tips for <span class="orange">VibeWriting</span>

<div class="grid grid-cols-2 gap-4 mt-4">
  <div class="space-y-3">
    <div class="bg-[#1a2332] rounded-lg p-3" v-click>
      <div class="text-orange font-bold mb-1 text-sm">1. Start with what you have</div>
      <div class="text-xs opacity-80">Notes, docs, data, outlines. Feed AI your existing artifacts.</div>
    </div>
    <div class="bg-[#1a2332] rounded-lg p-3" v-click>
      <div class="text-orange font-bold mb-1 text-sm">2. Use MCP for domain knowledge</div>
      <div class="text-xs opacity-80">Give AI access to internal docs, APIs, and tools. It reads and factors them in directly.</div>
    </div>
    <div class="bg-[#1a2332] rounded-lg p-3" v-click>
      <div class="text-orange font-bold mb-1 text-sm">3. Iterate, don't one-shot</div>
      <div class="text-xs opacity-80">Treat AI like a writing partner. Multiple rounds beat a single prompt.</div>
    </div>
  </div>
  <div class="space-y-3">
    <div class="bg-[#1a2332] rounded-lg p-3" v-click>
      <div class="text-orange font-bold mb-1 text-sm">4. Insist on real data</div>
      <div class="text-xs opacity-80">"Don't create anything fake" — AI can run tools, take measurements, and verify claims.</div>
    </div>
    <div class="bg-[#1a2332] rounded-lg p-3" v-click>
      <div class="text-orange font-bold mb-1 text-sm">5. Let AI review its own work</div>
      <div class="text-xs opacity-80">Ask for a comprehensive review. AI caught its own inaccuracies by re-analyzing test data.</div>
    </div>
    <div class="bg-[#1a2332] rounded-lg p-3" v-click>
      <div class="text-orange font-bold mb-1 text-sm">6. Use steering docs</div>
      <div class="text-xs opacity-80">AGENTS.md and steering files give AI persistent context across sessions. No re-explaining needed.</div>
    </div>
  </div>
</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.text-orange { color: #FC4C02; }
</style>

---

# What Can <span class="orange">You</span> VibeWrite?

<div class="grid grid-cols-3 gap-4 mt-8">
  <div class="bg-[#1a2332] rounded-lg p-5 text-center" v-click>
    <div class="text-3xl mb-2">📄</div>
    <div class="font-bold mb-1">Technical Articles</div>
    <div class="text-xs opacity-60">Blog posts, community guides, best practices</div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-5 text-center" v-click>
    <div class="text-3xl mb-2">📋</div>
    <div class="font-bold mb-1">Partner Docs</div>
    <div class="text-xs opacity-60">Integration guides, migration docs, FAQs</div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-5 text-center" v-click>
    <div class="text-3xl mb-2">📊</div>
    <div class="font-bold mb-1">Internal Write-ups</div>
    <div class="text-xs opacity-60">Strategy docs, design docs, retrospectives</div>
  </div>
</div>

<div class="mt-8 text-center opacity-70" v-click>

The pattern is the same: start with your notes, give AI your context, iterate in conversation.

</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
layout: center
class: text-center
---

<img src="/assets/amazon-developer-logo.png" class="absolute top-6 left-6 h-8" />

# Questions?

<div class="text-lg mt-6 opacity-80">

Published articles: [Vega App Performance Series](https://community.amazondeveloper.com/t/vega-app-performance-series-part-1-understanding-fluidity-and-responsiveness-metrics/25135)

</div>

<div class="mt-8 text-sm opacity-50">

This presentation was also VibeWritten and VibeCoded 🤙

</div>

<style>
h1 { border-bottom: none !important; }
</style>
