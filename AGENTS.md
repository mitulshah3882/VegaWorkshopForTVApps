# AGENTS.md — Project Context for AI Assistants

## What This Workspace Is

This is Mitul Shah's workspace for a **VibeWriting presentation and article project**. It contains two main things:

1. **A published 3-part article series** about building fluid and responsive Vega (Fire TV) apps
2. **A Slidev presentation** about the process of VibeWriting those articles using AI (Kiro)

## The Story

Mitul is a Solutions Architect (SA) who manages Fire TV app partners (Netflix, Paramount, etc.). He used Kiro (AI assistant) conversationally across ~10 sessions to turn rough internal notes into a published 3-part developer article series on Vega app performance. The articles were published on the Amazon Developer Community in December 2025.

He is now giving a 30-minute presentation to fellow SAs in a knowledge-sharing series about how he used AI to produce this content — a process he calls **VibeWriting** (a play on VibeCoding).

## Key Files

### Articles (the output of the VibeWriting process)
- `building-fluid-responsive-vega-apps-part1.md` — Part 1: Understanding Fluidity & Responsiveness Metrics
- `building-fluid-responsive-vega-apps-part2.md` — Part 2: Investigating Performance Issues
- `building-fluid-responsive-vega-apps-part3.md` — Part 3: Optimizing for Fluidity & Responsiveness

### Published URLs
- Part 1: https://community.amazondeveloper.com/t/vega-app-performance-series-part-1-understanding-fluidity-and-responsiveness-metrics/25135
- Part 2: https://community.amazondeveloper.com/t/vega-app-performance-series-part-2-investigate-performance-issues/25136
- Part 3: https://community.amazondeveloper.com/t/vega-app-performance-series-part-3-optimizing-for-fluidity-and-responsiveness/25137

### Original context doc
- `Vega Apps Performance.md` — The internal strategy doc that informed the articles (not the direct starting point, but provided KPI definitions, competitive benchmarks, and roadmap context)

### Presentation
- `presentation/` — A Slidev (sli.dev) web app forked from the VibeSlides template (https://code.amazon.com/packages/VibeSlides/trees/main)
- `presentation/slides.md` — The main slide deck (~16 slides)
- `presentation/components/ChatConversation.vue` — Custom chat bubble UI component that visualizes AI conversation exchanges
- `presentation/components/BeforeAfter.vue` — Before/after comparison component
- `presentation/components/ParticleBackground.vue` — Animated particle background (FireTV orange theme)
- `presentation/style.css` — FireTV dark theme with Ember Modern Display fonts

### Video evidence
- `Perf Article Kiro Conversation.mov` — Full screen recording of the Kiro conversation sessions
- `segments/segment_000.mov` through `segment_010.mov` — The recording split into smaller clips
- `segments/frames/` — Extracted still frames from each segment (used for analysis)

### Transcription
- `/Users/mithshah/Desktop/test video/transcription.md` — Full transcription of the Kiro conversation (created by another agent). Contains the actual prompts, responses, CLI commands, and iteration details. This is the most detailed record of the VibeWriting process.

## Presentation Structure (30 min talk)

1. **Opening** — What is VibeWriting, the before/after
2. **Phase 1: Setting Direction** — AI asked clarifying questions, user set "don't create anything fake" tone
3. **Phase 2: AI Reads Your Docs** — MCP tools (ReadInternalWebsites, fetch) pulled real Vega docs and external references (Apple WWDC) directly into the articles
4. **Phase 3: Structure Through Conversation** — PM feedback drove restructuring from 1 article → 2 → 3-part series (measure → investigate → optimize)
5. **Phase 3b: You Are the Expert** — Carousel vs FlashList debate (AI recommended FlashList, user chose Carousel for TV-specific reasons). Also covers debugging together (wrong CLI syntax, trace failures, iterating on blocking durations)
6. **Phase 4: Real Code, Real Data** — AI created degraded code examples (HomeScreenDegraded.tsx), ran KPI Visualizer on a real Fire TV device, analyzed Perfetto traces via MCP tools, got actual before/after metrics (97% → 100% fluidity, 52ms → 6.76ms event duration)
6. **Phase 5: Verify & Polish** — AI reviewed its own work against real trace data, caught inaccuracies (claimed "0 dropped frames" when data showed 18), fixed claims to match reality
7. **Tips & Takeaways** — 6 practical tips for SAs to VibeWrite their own content
8. **Q&A**

## Audience

Fellow Solutions Architects in a knowledge-sharing series. Focus is on inspiring them to use AI for their own writing tasks — not deeply technical about Vega internals.

## Tech Stack

- **Presentation**: Slidev v52+ (Vue 3, Markdown-based slides)
- **Theme**: FireTV dark (custom CSS with Ember Modern Display fonts, orange accent #FC4C02)
- **App in workspace**: React Native for Vega (Fire TV) sample app used for the article examples
- **Key tools used during VibeWriting**: Kiro, MCP tools (ReadInternalWebsites, fetch, analyze_perfetto_traces), kepler CLI (KPI Visualizer)

## Commands

```bash
# Run presentation locally
cd presentation && npm run dev

# Build presentation for deployment
cd presentation && npm run build

# Export to PDF
cd presentation && npm run export
```

## Important Context for Future Sessions

- The starting doc for the articles is no longer in this workspace. Mitul may recreate something similar later. The `Vega Apps Performance.md` file is the internal strategy doc that provided context but was NOT the direct starting point.
- The video segments contain the actual Kiro conversation. Frames were extracted to `segments/frames/` for analysis. Each segment is ~20-25MB, ~10 seconds of content per extracted frame.
- The ChatConversation component messages must use `<script setup>` blocks (not inline template literals) to avoid Vue parser issues with quotes in Slidev markdown.
- The presentation uses the same VibeSlides template/theme from code.amazon.com/packages/VibeSlides — keep styling consistent if modifying.
