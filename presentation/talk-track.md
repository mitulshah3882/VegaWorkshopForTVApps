# VibeWriting Talk Track

## Slide 1: Title
- "Today I want to share how I used AI to write a 3-part technical series on Vega App Performance that was published with v0.22 in January using a process called VibeWriting."

## Slide 2: What I VibeWrote
- "Before I explain the process, let me show you the end result."
- Click through screenshots: "This is the intro... anti-pattern tables... real performance measurements... before/after results... explanation of why the fixes work."
- "3 published articles, all with real code, real data from a Fire TV device, and real Perfetto trace analysis."

## Slide 3: What is VibeWriting?
- "So what is VibeWriting? VibeCoding, but for written content. You steer, AI writes."
- "You might be thinking — I already use AI to help me write. What makes this different? It's giving your agent tools or "superpowers" to enhance the quality of your writing."
- Click 1: "It reads your docs. Not just what's on the internet. Your internal wikis, your unpublished API docs, your strategy docs. Via MCP, it has the same access you do."
- Click 2: "It runs your tools. It's not just writing prose. It ran CLI commands on a real Fire TV device, executed performance tests, generated test scripts."
- Click 3: "It writes with real data. Every number in my articles came from actual test runs. No hypothetical examples, no made-up benchmarks."
- Click 4: "It reviews its own work. This one surprised me. I asked it to verify every claim against the actual trace data, and it caught its own mistakes."
- Click 5: "It learns your standards. Steering docs and AGENTS.md mean you don't re-explain your project every session. It picks up where you left off."
- "VibeWriting isn't AI writes for you. It's AI becomes a collaborator with access to your tools, your docs, and your standards."

## Slide 4: My VibeWriting Journey (section divider)
- "Let me walk you through how this actually played out across about 10 Kiro sessions."

## Slide 5: My Toolkit
- "Quick prereqs. I used Kiro with Opus 4.5, three MCP servers for reading internal docs, fetching external URLs, and analyzing Perfetto traces."
- "On the dev side: Vega Dev Tools for KPI measurement, a Fire TV device, and Appium for UI automation."
- "And critically — a steering doc that taught AI about Vega architecture, plus an AGENTS.md for project context."

## Slide 6: Phase 1 — Setting Direction
- Mention how these are real prompts (paraphrased)
- Click 1 (user prompt): "I didn't just say 'write an article.' I pasted my lead's exact directive, shared internal doc URLs that weren't even public yet, and an internal strategy doc. Then I said: do not make up fake data."
- Click 2 (tool): "AI immediately used ReadInternalWebsites to pull in the KPI definitions and best practices."
- Click 3 (AI questions): "Then it asked clarifying questions — audience level, scope, what to include."
- Click 4 (user answers): "I set the ground rules: 200-300 level, start fresh, and I want degraded vs optimized examples with real data."
- Click 5 (tool + footnote): "Key takeaway: feed AI everything upfront. The more context, the better the first draft."

## Slide 7: Phase 1b — AI Pulls in References
- Click 1 (user): "My PM suggested framing the intro around Apple's WWDC talk on Designing Fluid Interfaces."
- Click 2 (fetch tool): "AI fetched the transcript using the fetch MCP tool."
- Click 3 (AI response): "Gave me 3 intro options incorporating that framing."
- Click 4 (user + footnote): "I also had AI verify the 200ms vs 100ms guidelines were correct everywhere. MCP tools let AI cross-check accuracy without me copy-pasting anything."

## Slide 8: Phase 2 — Iterating Together
- Click through each exchange: "PM said categorize under responsiveness and smoothness — AI reorganized. I said mark hypothetical numbers as TODO — AI tagged them all. PM clarified playback KPIs aren't separate — AI removed the placeholder. PM said use measure/debug/fix framing — I split into 3 articles."
- Final click (footnote): "Iterate, don't one-shot. The final 3-part structure wasn't planned. It evolved through conversation."

## Slide 9: Phase 2b — You Are the Expert
- Click 1 (AI recommends FlashList): "AI recommended FlashList over Carousel based on the docs."
- Click 2 (user overrides): "I said no — Carousel has native D-pad focus management that matters for TV. AI deferred."
- Click 3 (error cards): "And AI got plenty of things wrong along the way. Wrong CLI syntax, unrealistic examples, touch instead of D-pad. But we debugged together — I pushed back, AI adapted."

## Slide 10: Phase 3a — Creating Degraded Examples
- Click 1 (user prompt): "I asked AI to create intentionally degraded code so we could measure the impact."
- Click 2 (tool): "It read 5 internal docs on common anti-patterns via MCP."
- Click 3 (AI creates code): "Created a degraded HomeScreen with real anti-patterns — unoptimized FlatList, blocking focus handlers, non-native animations."
- Click 4 (user pushback): "I asked: are these realistic? Would a real 3P developer actually do this?"
- Click 5 (AI response + footnote): "AI confirmed the patterns were common. We iterated until the examples were both realistic and measurable."

## Slide 11: Phase 3b — Testing on Real Hardware
- Click 1 (user): "I built and deployed to a real Fire TV device."
- Click 2 (tool): "AI ran the KPI Visualizer."
- Click 3 (user): "First results weren't dramatic enough. Rebuilt with stronger degradation."
- Click 4 (AI + table): "Now we see it. 97% vs 100% fluidity. 52ms vs 6.76ms event duration. 88% faster frame times."

## Slide 12: Phase 3c — Perfetto Trace Analysis
- Click 1 (user): "I pointed AI at the Perfetto trace files."
- Click 2 (tool): "It queried UIManagerBinding::dispatchEvent slices across 3 iterations."
- Click 3 (AI findings): "Found 21 focus events at 50ms — exactly matching the blocking work in the code."
- Click 4 (user): "I asked it to explain the math for readers and add step-by-step Perfetto instructions."
- Click 5 (AI + footnote): "AI correlated specific code to exact trace slices. That level of detail went into the published articles."

## Slide 13: Phase 3d — Perfetto Deep Dive
- Click through degraded vs optimized side by side
- "Degraded: 52ms max events, 62ms max frames, 6 frames over 16ms."
- "Optimized: 6.76ms max events, 7.54ms max frames, zero frames over 16ms."
- "Readers can reproduce this exact analysis themselves."

## Slide 14: Phase 4 — AI Reviews Its Own Work
- Click 1 (user): "I asked for a comprehensive review — check all 3 articles against the actual test data."
- Click 2 (tool): "AI made 7 separate trace analysis calls."
- Click 3 (AI findings): "It caught its own mistakes. Part 3 claimed zero dropped frames but data showed 18."
- Click 4 (user + footnote): "I said fix it. This is the quality loop — AI checking its own work keeps the content honest."

## Slide 15: Tips for VibeWriting
- Click through each tip. These are the practical takeaways.
- "Start with what you have. Use MCP for domain knowledge. Iterate, don't one-shot. Insist on real data. Let AI review its own work. Use steering docs."

## Slide 16: What Can You VibeWrite?
- "Technical articles, partner docs, internal write-ups — anything you're already writing."
- "The pattern is always the same: start with your notes, give AI your context, iterate in conversation."

## Slide 17: Questions
- "The articles are published if you want to see the end result. And yes, this presentation was also VibeWritten and VibeCoded."
