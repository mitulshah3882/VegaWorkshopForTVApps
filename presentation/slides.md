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
.vibe {
  color: #FC4C02 !important;
  -webkit-text-fill-color: #FC4C02 !important;
}
.white-text {
  color: #FFFFFF !important;
  -webkit-text-fill-color: #FFFFFF !important;
  opacity: 1 !important;
}
.slidev-layout h1 {
  border-bottom: none !important;
}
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
.screenshot {
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(252, 76, 2, 0.3);
  transition: transform 0.3s ease;
}
.screenshot:hover {
  transform: scale(1.05) rotate(0deg) !important;
  z-index: 10 !important;
}
</style>

---

# What is <span class="orange">VibeWriting</span>?

<div class="mt-8 text-lg leading-relaxed">

A play on <span class="orange">VibeCoding</span> — using conversational AI to produce written content.

</div>

<div class="grid grid-cols-2 gap-8 mt-8">
  <div class="bg-[#1a2332] rounded-lg p-6">
    <div class="text-lg mb-3">📝 Traditional Writing</div>
    <ul class="space-y-2 text-sm opacity-80">
      <li>Research → Outline → Draft → Edit → Publish</li>
      <li>Solo effort, linear process</li>
      <li>Context switching between docs, code, tools</li>
      <li>Days to weeks for technical content</li>
    </ul>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-6" v-click>
    <div class="text-lg mb-3">🤖 <span class="orange">VibeWriting</span></div>
    <ul class="space-y-2 text-sm opacity-80">
      <li>Conversational iteration with AI</li>
      <li>AI reads your docs, code, and data</li>
      <li>Runs tools, takes measurements, writes prose</li>
      <li>You steer, AI accelerates</li>
    </ul>
  </div>
</div>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 5
---

# Phase 1: <span class="orange">Setting Direction</span>

<div class="text-sm opacity-70 mb-3">Give AI a mission brief, not just "write an article"</div>

<ChatConversation :messages="phase1Messages" :step="$clicks + 1" />

<div class="mt-3 text-xs opacity-50" v-click="5">
  💡 "Do not create anything fake" set the tone for the entire series.
</div>

<script setup>
const phase1Messages = [
  { role: 'user', text: 'I need to write an article for 3P Fire TV developers. Here is the directive from my lead: "a blog about building fluid and responsive apps using Vega Developer Tools" covering input latency, frame drops, TTFVF, Perfetto integration. Here are 5 doc URLs for context. Ask me any questions.' },
  { role: 'ai', text: 'Before I start, a few questions:<br>1. Use the sample app in this workspace or reference GitHub?<br>2. Audience technical level?<br>3. Article length preference?<br>4. Playback KPIs are "In Progress" — include them?<br>5. Start fresh or build on existing doc?' },
  { role: 'user', text: '200-300 level. Start fresh. Skip playback KPIs — <strong>do not create anything fake</strong>. I also want examples where we intentionally degrade KPIs and then fix them.' },
  { role: 'tool', label: 'Kiro', text: '🔍 Searched workspace — exploring sample app structure, components, screens...' },
  { role: 'ai', text: 'Got it. I will structure around measure → investigate → optimize with real degraded vs optimized examples using the sample app.' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 6
---

# Phase 2: <span class="orange">AI Reads Your Docs</span>

<div class="text-sm opacity-70 mb-3">MCP tools give AI access to internal and external documentation</div>

<ChatConversation :messages="phase2Messages" :step="$clicks + 1" />

<div class="mt-3 text-xs opacity-50" v-click="6">
  💡 AI pulled from internal Vega docs, external Apple content, and cross-referenced accuracy — all in conversation.
</div>

<script setup>
const phase2Messages = [
  { role: 'user', text: 'Check the official Vega docs for the correct KPI definitions and guidelines. Use the ReadInternalWebsites tool.' },
  { role: 'tool', label: 'MCP Tool', text: '📖 ReadInternalWebsites → developer.amazon.com/docs/vega/.../measure-app-kpis.html' },
  { role: 'ai', text: 'Found the official metrics. Two different guidelines:<br>• <strong>App Event Response Time - Focus</strong>: &lt; 200ms<br>• <strong>Key Pressed/Released Latency</strong>: &lt; 100ms<br><br>Verified all references in the article match.' },
  { role: 'user', text: 'PM recommended framing the intro based on the Apple WWDC 2018 talk on Designing Fluid Interfaces.' },
  { role: 'tool', label: 'MCP Tool', text: '🌐 fetch → developer.apple.com/videos/play/wwdc2018/803/ (transcript)' },
  { role: 'ai', text: 'Key insight: interfaces should feel like an extension of your mind. Here are 3 intro options incorporating that framing...' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---
clicks: 4
---

# Phase 3: <span class="orange">Structure Through Conversation</span>

<div class="text-sm opacity-70 mb-3">Iterating on structure based on feedback</div>

<div class="grid grid-cols-2 gap-6">
  <div>
    <ChatConversation :compact="true" :messages="phase3Messages" :step="$clicks + 1" />
  </div>
  <div>
    <div class="bg-[#1a2332] rounded-lg p-5 text-sm">
      <div class="text-orange mb-3 font-bold">Evolution of Structure</div>
      <div class="space-y-3">
        <div class="flex items-center gap-2">
          <span class="text-red-400">v1</span>
          <span class="opacity-70">Single long article</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-yellow-400">v2</span>
          <span class="opacity-70">Split into 2 parts</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-green-400">v3</span>
          <span class="opacity-70">3-part series: measure → investigate → optimize</span>
        </div>
      </div>
      <div class="mt-4 text-xs opacity-50">
        Final: 945 lines across 3 articles
      </div>
    </div>
  </div>
</div>

<script setup>
const phase3Messages = [
  { role: 'user', text: 'PM feedback: "Building performant apps has three steps — measure, debug, and fix. Part 1 covers measure, Part 2 covers debug and fix."' },
  { role: 'ai', text: 'Updated the intro to frame the series around that 3-step process.' },
  { role: 'user', text: 'Actually, let us split into 3 articles. I have created the files:<br>• part1.md (measure)<br>• part2.md (investigate)<br>• part3.md (optimize)' },
  { role: 'ai', text: 'Moving hands-on examples to Part 2, optimization to Part 3. Keeping Part 1 focused on metrics and tooling.' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.text-orange { color: #FC4C02; }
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
      • Wrong CLI syntax (<code>cool-start</code> vs <code>cool-start-latency</code>)<br>
      • Tests timed out, trace daemons failed<br>
      • Blocking work showed 13ms not 50ms
    </div>
  </div>
  <div class="bg-[#1a2332] rounded-lg p-3 text-xs">
    <div class="text-green-400 font-bold mb-1">We debugged together:</div>
    <div class="opacity-70">
      • I fixed device connectivity, AI retried<br>
      • AI checked <code>--help</code> for correct syntax<br>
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
clicks: 4
---

# Phase 4: <span class="orange">Real Code, Real Data</span>

<div class="text-sm opacity-70 mb-3">AI created degraded examples, ran tests on a real device, measured the impact</div>

<ChatConversation :compact="true" :messages="phase4Messages" :step="$clicks + 1" />

<div class="mt-2 bg-[#1a2332] rounded-lg p-3" v-click="4">
  <table class="text-xs w-full">
    <thead>
    <tr class="border-b border-gray-700">
      <th class="text-left py-1 pr-4">Metric</th>
      <th class="text-right py-1 pr-4 text-red-400">Degraded</th>
      <th class="text-right py-1 pr-4 text-green-400">Optimized</th>
      <th class="text-right py-1">Improvement</th>
    </tr>
    </thead>
    <tbody>
    <tr class="border-b border-gray-800"><td class="py-1 pr-4">Max event duration</td><td class="text-right pr-4 text-red-400">52.66ms</td><td class="text-right pr-4 text-green-400">6.76ms</td><td class="text-right text-orange">87% faster</td></tr>
    <tr class="border-b border-gray-800"><td class="py-1 pr-4">Avg event duration</td><td class="text-right pr-4 text-red-400">17.39ms</td><td class="text-right pr-4 text-green-400">0.61ms</td><td class="text-right text-orange">96% faster</td></tr>
    <tr class="border-b border-gray-800"><td class="py-1 pr-4">Fluidity %</td><td class="text-right pr-4 text-red-400">97%</td><td class="text-right pr-4 text-green-400">100%</td><td class="text-right text-orange">✓</td></tr>
    <tr><td class="py-1 pr-4">Max frame duration</td><td class="text-right pr-4 text-red-400">62.94ms</td><td class="text-right pr-4 text-green-400">7.54ms</td><td class="text-right text-orange">88% faster</td></tr>
    </tbody>
  </table>
</div>

<script setup>
const phase4Messages = [
  { role: 'ai', text: 'Created <code>HomeScreenDegraded.tsx</code>: FlatList without optimization, 50ms blocking in focus handlers, non-native animations, missing React.memo' },
  { role: 'user', text: 'Built and deployed the degraded version to Fire TV. Ready for the test.' },
  { role: 'tool', label: 'Kiro CLI', text: '$ kepler exec perf kpi-visualizer --kpi ui-fluidity --iterations 3' },
  { role: 'ai', text: '<strong>Degraded:</strong> 97% fluidity, 41.4ms max focus response, ~50 fps<br><strong>Optimized:</strong> 100% fluidity, 0.61ms avg event — <strong>96% faster</strong>' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.text-orange { color: #FC4C02; }
</style>

---
clicks: 4
---

# Phase 4b: <span class="orange">Perfetto Trace Analysis</span>

<div class="text-sm opacity-70 mb-3">AI analyzed traces using MCP tools to verify claims matched real data</div>

<ChatConversation :compact="true" :messages="phase4bMessages" :step="$clicks + 1" />

<div class="mt-2 bg-[#1a2332] rounded-lg p-3 text-sm" v-click="4">
  <div class="text-orange font-bold mb-1 text-xs">What AI added to the article:</div>
  <div class="grid grid-cols-2 gap-2 text-xs opacity-80">
    <div>📊 <code>UIManagerBinding::dispatchEvent</code> duration tables</div>
    <div>🎯 Correlation: blocking work → trace events</div>
    <div>🖼️ Frame timing analysis with drop count math</div>
    <div>📝 "How to find this in Perfetto" instructions</div>
  </div>
</div>

<script setup>
const phase4bMessages = [
  { role: 'user', text: 'Perfetto traces are in output/2025-12-09_11-43-11/. Analyze them and update the articles.' },
  { role: 'tool', label: 'MCP Tool', text: '🔬 analyze_perfetto_traces → iter_1_vs_trace, iter_2_vs_trace, iter_3_vs_trace' },
  { role: 'ai', text: 'Trace confirms: 21 focus events at ~50ms = <code>simulateBlockingWork(50)</code>. 4 blur events at ~22ms. Max frame: 62.94ms ≈ 4 dropped frames.' },
  { role: 'user', text: 'Can you explain the frame drop math for readers?' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
.text-orange { color: #FC4C02; }
</style>

---
clicks: 5
---

# Phase 5: <span class="orange">Verify & Polish</span>

<div class="text-sm opacity-70 mb-3">AI reviewed its own work against real data and caught inconsistencies</div>

<ChatConversation :compact="true" :messages="phase5Messages" :step="$clicks + 1" />

<div class="mt-3 text-xs opacity-50" v-click="5">
  💡 The quality loop — AI caught its own inaccuracies by re-analyzing the source data.
</div>

<script setup>
const phase5Messages = [
  { role: 'user', text: 'Do a comprehensive review. Check all 3 articles for consistency and accuracy against the actual test data.' },
  { role: 'tool', label: 'MCP Tool', text: '🔬 analyze_perfetto_traces × 7 calls — verifying all claims against trace data' },
  { role: 'ai', text: '<strong>Issues found:</strong><br>• Part 3 claims "0 dropped frames" but data shows 18<br>• Max focus response mismatch between KPI report and trace<br>• Need to acknowledge remaining dropped frames honestly' },
  { role: 'user', text: 'Good catch. Fix the claims to match reality.' },
  { role: 'ai', text: 'Updated Part 3 with actual data. Added section explaining why consecutive dropped frames metric is not a user-visible issue for discrete focus navigation.' }
]
</script>

<style>
.orange { color: #FC4C02 !important; -webkit-text-fill-color: #FC4C02 !important; }
</style>

---

# The <span class="orange">Full Journey</span>

<div class="mt-4">

```mermaid {scale: 0.65}
graph LR
    A["📝 Notes"] --> B["🤖 Set Direction"]
    B --> C["📖 AI Reads Docs"]
    C --> D["🏗️ Structure"]
    D --> E["⚡ Code & Data"]
    E --> F["✅ Verify"]
    F --> G["🚀 Published"]

    style A fill:#1a2332,stroke:#ef4444,color:#fff
    style G fill:#1a2332,stroke:#22c55e,color:#fff
    style B fill:#1a2332,stroke:#FC4C02,color:#fff
    style C fill:#1a2332,stroke:#FC4C02,color:#fff
    style D fill:#1a2332,stroke:#FC4C02,color:#fff
    style E fill:#1a2332,stroke:#FC4C02,color:#fff
    style F fill:#1a2332,stroke:#FC4C02,color:#fff
```

</div>

<div class="grid grid-cols-3 gap-4 mt-4 text-xs">
  <div class="bg-[#1a2332] rounded p-3 text-center">
    <div class="text-2xl mb-1">~10</div>
    <div class="opacity-60">Kiro sessions</div>
  </div>
  <div class="bg-[#1a2332] rounded p-3 text-center">
    <div class="text-2xl mb-1">945</div>
    <div class="opacity-60">lines across 3 articles</div>
  </div>
  <div class="bg-[#1a2332] rounded p-3 text-center">
    <div class="text-2xl mb-1">3</div>
    <div class="opacity-60">MCP tool types used</div>
  </div>
</div>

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
      <div class="text-orange font-bold mb-1 text-sm">6. Use context transfers</div>
      <div class="text-xs opacity-80">I asked: "Give me a prompt I can take to a new context window." AI generated a structured handoff with all state.</div>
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
