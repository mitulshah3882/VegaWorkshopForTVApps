# Vega Apps Performance 

## Definitions

|Term	|Definition 	|
|---	|---	|
|Fluidity	|Fluidity is a bit subjective term, but majority agree that an app should be responsive and smooth to be fluid.  So, for the purpose of this document, fluidity means the app is responsive + smooth, and it includes both UI and Video. See [designing fluid interfaces](https://developer.apple.com/videos/play/wwdc2018/803/) by Apple more details.  	|
|Responsive/Snappy	|For the purpose of this document, responsive means the app responds immediately when a user taps, selects, scrolls, or navigates. Snappy is an alternative word used in this document to indicate responsiveness, they are one and the same.	|
|Smooth	|For the purpose of this document, smooth means the app is free of frame drops (sometimes also called as janks or hitch), and the motions and animations feel silky, consistent, and natural.	|

## 1. Executive summary

App performance requirements for FOS apps testing and certification have been historically limited. For example, less than 5% of the listed apps (40 out of 1000+apps) are tested for performance KPIs (5 KPIs) during app certification. These few apps are not even evaluated for smoothness KPIs. For Vega, we have increased the performance bar by requiring all apps (74 apps tested so far) to meet the performance KPIs (6 KPIs in total) including one new KPI for smoothness (UI Fluidity). 

However, the Vega fluidity measurement has a critical limitation. It solely relies on delayed frame rate, so it fails to accurately reflect the user-perceived fluidity. For example, apps that were certified/passed with high fluidity scores (e.g., ABC News at 98.3% and Paramount at 98.5%) felt sluggish, refer to videos in Appendix B to visually see the sluggish behavior. The fluidity tests disregarding consecutive frame drops and app’s responsiveness after it launches leads to such situation. Furthermore, our developer tools provide KPI failure notifications without giving actionable insights on how to resolve, leading to higher debugging time, sometimes requiring deep dive workshops with Amazon staff’s to fix issues. There are no published baseline guidelines for test conditions and scripts, leading to inconsistent test results. Additionally, lack of CI/CD pipeline integration prevents continuous performance testing, leading to discovery of performance issues at a later stage, leaving little time to improve performance. 

To empower developers in building more performant Vega apps that deliver better end-user experience, we recommend improvements across five key categories: (1) introducing **new KPIs** such as synthetic event + input key latency, consecutive frame drop count, and playback KPIs, enabling developers to test their apps more thoroughly for app performance (2) implementing **AI-assisted diagnostics,** enabling developers get actionable insights and prompts to fix issues on their own, (3) publishing **standardized test conditions** with built-in validations, enabling developers to test in a consistent manner (4) Opening APIs for internal teams for **consistent tool usage**, and (5) enabling **continuous performance testing** through open APIs and CI/CD plugins. **For Callie launch,** we will maintain the status-quo for app certification while hardening new KPIs and AI-assisted features, based on 1P/2P, ASQS, and select 3P feedback. See table below for summary of next steps.

|Item #	|Category 	|Planned action	|Why	|Before public launch?	|Status	|
|---	|---	|---	|---	|---	|---	|
|1	|New KPIs	|Introduce KPI for consecutive UI frame drops	|To detect and fix issues such as sluggish behavior during the UI Scroll 	|Yes	|Complete (v0.21)	|
|2	|Introduce KPIs for synthetic events and input key latency to measure overall latency	|To detect and fix issues such as sluggish behavior on start/stop and to avoid manual testing during app certification	|Yes	|Complete (v0.21)	|
|3	|Introduce KPI for consecutive  Video frame drops	|To detect and fix issues such as sluggish behavior during the streaming	|Yes	|Complete (v0.21)	|
|4	|Introduce additional  Playback KPIs	|Majority of the Fire TV apps are video streaming heavy. So having metrics for playback is super critical. Apps such as Netflix measure for these playback KPIs. See the competitive study in Appendix E for reference.	|No	|In Progress (v0.22)	|
|5	|AI-assisted diagnostics	|POC (early access) for solving TTFF and TTFD issues	|Enables us to know if the insights that we are providing are accurate and helpful to fix app TTFF and TTFD issues before opening to a broader developer audience.	|Yes	|Complete (v0.21)	|
|6	|Launch AI-assisted diagnostics to provide insights for latency, fluidity and memory issues	|Enables developers to get concrete code level insights to fix fluidity and memory issues	|No	|In progress 
(Q1 2026)	|
|7	|Extend AI-assisted diagnostics to cover LMKs, ANRs, and others	|Enables developers to get concrete code level insights to fix other app performance issues such as LMKs, ANRs, input key latency etc.	|No	|To be started
(Q1 2026)	|
|8	|Standardized test conditions	|Author and publish standardize test scenarios, conditions, and test scripts	|Ensures tests and results are reliable and consistent 	|No	|To be started	|
|9	|Introduce validations within tooling for the pre-requisite test conditions 	|Ensures tests and results are reliable and consistent 	|No	|To be started	|
|10	|Consistent tool usage	|Open APIs for internal teams such as Appstore	|Ensures all teams within Amazon including Appstore use the same tooling for 3P App performance testing	|Yes	|Completed	|
|11	|Continuous performance testing	|Open APIs for 3Ps	|Enables developers to use our tooling within their automation workflows and IDEs.	|No	|To be started	|
|12	|Provide CI/CD documentation and plugins	|Developers will be able to test for app performance in a continuous manner and discover regressions early in their development cycle	|No	|To be started	|
|13	|Education and awareness	|Educate developers on new KPIs and app performance standards	|To create awareness and influence building of higher performant apps 	|Ongoing	|In Progress	|

## 2. Tenets (unless you know better ones)

We will use the below tenets to guide our decision making:

1. **Performance is a key differentiator:** We will over index on driving value proposition of Vega devices by prioritizing app performance. 
2. **Table stake first:** We want to move fast to fix the critical gaps, so we will prioritize fixing the glaring gaps first. For example, we will prioritize rolling out mechanisms for developers to be able to measure and debug input-key response latency issues v/s seek latency issues. 
3. **Reliable and Repeatable:** For app performance, it is critical that our capabilities are reliable. In the sense, developers should be able to repeat their tests and consistently get the same results. To enable that outcome, we will work with our 1P/2P developers and a limited set of 3P developers to harden our mechanisms before rolling it out broadly. We will prioritize hardening, even if it means that rolling out lesser features in each time frame.  

## 3. Details of the gaps and next steps

The following sub-sections detail the problems and recommended solutions highlighted in the executive summary. Each subsection addresses a specific problem area and provides corresponding solution(s). 

### 3.1 KPIs

Today, developers can measure and test their app’s performance by using the following 7 KPIs: Time to First Frame (TTFF), Time to Fully Drawn (TTFD), Foreground Memory, Background Memory, UI Fluidity, and Video Fluidity. ** The current KPIs provide good coverage to test an app’s launch latency and memory usage but miss providing coverage for scenarios such as frames getting dropped in groups, as a result apps that score close to 99% in UI Fluidity can feel sluggish. 

To address this gap, we propose introducing new KPIs such as UI/Video Frame Drop Count, Input Latency, and Playback Control KPIs. In addition, we also propose introducing micro KPIs such as JS Bundle Load time, network time, Synthetic Events Latency for enabling developers to debug app performance issues faster. Furthermore, in-order to stay grounded we will collect feedback from the Appstore certification team on an ongoing basis and keep up with the findings from infield data on end user’s perceived fluidity. See the table below for more details on the KPIs including new and existing KPIs. 

|KPI No	|Category of metric	|KPIs	|Definition	|Why important?	|New KPI?	|Part of Callie App Certification today?	|Formula	|Start trace marker	|End trace marker	|Sample benchmarks (TBD)	|
|---	|---	|---	|---	|---	|---	|---	|---	|---	|---	|---	|
|1 and 2	|Responsiveness	|TTFF cold and warm start
(Time to First Frame) 	|Measures the time from app launch to the time when first frame was rendered. 
The first frame in most cases is the frame from the native splash screen.	|Ensures the app feels responsive and not "stuck" during startup. 	|No	|Yes	|End trace time - Start trace time	|**Component**: LCM

**Trace:** `LAUNCH`

**Trace Start/End:** *Start*	|**Component:** graphics

**Trace:
**
 `gwsi_firstFrame` 

*from SplashServce pid if App uses SlashscreenManager, else App pid*

**Trace Start/End:** *End*
	|1.5s for cold start
0.5s for warm start

	|
|3 and 4	|TTFD cold and warm start
(Time to Fully Drawn) 	|Measures the time from launch to when fully drawn marker is emitted by the app.	|Users want to see something that is actionable at the earliest. This metric helps in measuring for it.	|No	|Yes	|End trace time - Start trace time	|**Component**: LCM

**Trace:** `LAUNCH`

**Trace Start/End:** *Start*	|**Component:** KeplerApp

**Trace:** `fully_drawn `

**Trace Start/End:** *End*	|8s for cold start
1.5s for warm start

	|
|5	|TTFVF
(Time to First Video Frame)	|Measures the time from user pressing the play button to the time when first frame of the video stream is rendered. For apps that start video playback without a click of play button, we might have to monitor the time from fully drawn to the time when first video frame is rendered (or a better alternative).	|If there's a considerable delay between when user pressed Play and the first frame appearing on the screen, the users will feel the app is slow or unresponsive. 
This metric will confirm if there is a nearly instant visual feedback to the user on their action (e.g., pressing Play).	|No	|No	|End trace time - Start trace time	|**Component**: Inputd

**Trace:** `Key_Event_Up`

**Trace Start/End:** *Marker event*	|**Component:** graphics

**Trace:** `gwsi_mediaUpdate`

**Trace Start/End:** *End*
	|2.7s	|
|6	|Overall latency (Synthetic event + Input key)	|The time a user input signal is received by the device to the time the first frame update is initiated. This should also include the delay between when the app was handed a focus event and when the scroll animation happened.
Two KPIs will cover this: Synthetic event latency and Input key latency	|Users expect key press to provide an response in near real-time. This metric will help us confirm if the app is responding to the inputs in a responsive manner. 	|Yes	|No	|End trace time - Start trace time	|**For Synthetic event latency:
Component:** KeplerScript

**Trace**: `EventEmitter::dispatchUniqueEvent`

**Trace Start/End:** *Start

**For Input key latency:
**Component**: Inputd

**Trace:** `Key_Event_Up`**
*	|****For Synthetic event latency:**
Component:** KeplerScript

**Trace***:* `UIManagerBinding::dispatchEvent`

**Trace Start/End:** *End

***For Input key latency: TBD***
*	|200ms	|
|7	|Playback focused KPIs	|We need additional metrics to determine responsiveness of app for the following scenarios:
•Key Press to Playback Start
•Key Press to Playback Stop
•Key Press to Buffering Complete
•Play to pause 
•Resume to play 	|Majority of the apps are video streaming heavy. So having metrics for playback is super critical. Apps such as Netflix measure for these playback KPIs. See the competitive study in Appendix E for reference.	|Yes	|No	|End trace time - Start trace time	|**Component**: Inputd

**Trace:** `Key_Event_Up`

**Trace Start/End:** *Marker event*	|TBD	|TBD	|
|8	|Smoothness	|UI frame success rate	|The percentage of frames the app successfully renders during on-screen UI interactions, basically it is 100 - % of dropped frames. 
See FAQ3 for more details.	|One of the table stake factors to determine the smooothness of an app.	|No	|Yes	|100-100*(total_frames_dropped/total_frames)	|	|	|>99%	|
|9	|UI Consecutive frame drop count 	|Number of instances where consecutive frame drops are >x  (FTV PE has recommended the x=5).	|Helps us to determine the amount of jarriness due to frames dropped. Example, if 5 frames are dropped consecutively they create more jarry experience than 5 frames being dropped over 5 instances.	|Yes	|No	|frameTime / vsync_duration	|	|	|0 (we expect zero instances where >5 frames are consecutively dropped)	|
|10	|Video frame rate	|Measures the percentage of time the video plays when compared to the expected frame rate. Basically, it is measured as video_surface_presented_per_sec/configured_fps_video_content.	|One of the table stake factors to determine the smooothness of an app.	|No	|No	|100*(gwsi_video_surface_presented_per_second/video_content_fps)	|	|	|99%	|
|11	|Video Consecutive frame drop count 	|Number of instances where consecutive frame drops are >x  	|Helps us to determine the amount of jarriness due to frames dropped. 	|Yes	|No	|frameTime / vsync_duration	|	|	|0 (we expect zero instances where >5 frames are consecutively dropped)	|
|12	|Memory Usage	|Foreground memory	|The app's Proportional Set Size (PSS) when active (launch, foreground transition, and memory-intensive actions).	|Helps to ensure the foreground memory consumed is less than 400 MiB.	|No	|Yes	|PSS memory	|	|	|400 Mib	|
|13	|Background memory	|The app's PSS when it moves to the background. 	|Helps to ensure the background memory consumed is less than 150 MiB.	|No	|Yes	|PSS memory	|	|	|150 Mib	|

### 3.2 App Certification 

Today, Vega apps are certified for the following 6 performance KPIs: Foreground memory usage, Time to First Frame (TTFF, cold and warm start), Time to Fully Drawn (TTFD, cold and warm start), and UI Fluidity (frame rate based). As a result, certification ensures that the end users get a decent experience when it comes to app’s launch and memory usage but not for other scenarios. For example, the certification cannot guarantee that user will not see jankiness because factors such as frames getting dropped in groups are not tested or used as gating factors for app certification. 

To address this gap, we recommend making two new KPIs mandatory for app certification: overall latency (KPI #6) and UI consecutive frame drop count (KPI #9) from the table above. Given that we are close to Callie launch, we recommend implementing these as must-haves after the launch. The exact timing to be decided closer to Callie street date, after we are confident in the reliability of KPIs, expected values, and testing mechanisms. Meanwhile, we are working with Appstore (ASQS) to include them in their testing and plan to use their feedback to harden the KPIs before making them mandatory.

### 3.3 AI assisted diagnostics and insights 

Today, developers have to go through a multi-step manual process to diagnose an issue after finding that their app is not meeting the performance bar. Developers need to read our docs to learn about available diagnostic tools & best practices, in many cases reach out to Amazon SAs/CAPE for additional guidance before implementing the necessary fixes. Furthermore, implementing some of the general best practices within their app is not always trivial. Hence, the current diagnosis process is cumbersome, and it takes developers outside of their context window (e.g. IDE). For example, if a developer notices that their app is not meeting KPIs such as TTFF or TTFD, they would need to follow the steps listed in our [App Performance FAQ](https://developer.integ.amazon.com/docs/kepler-tv/ks-faq.html#app-launch) that includes several steps such as inspecting perfetto traces to diagnose the root cause.

To address this gap, we plan to include AI assisted diagnostic actions within app performance reports for developers to easily diagnose performance issues within the context window. The diagnostic actions will invoke a pre-installed AI agent with curated diagnostic steps to root cause the performance issue. For example, the diagnostic action for a failing TTFF KPI, will inspect if the App has implemented a Native SplashScreen by looking for `useHideSplashScreenCallback``()` API call in App’s main component. If Native SplashScreen is not implemented, with the developers permission, the AI Agent will implement it in the App project by following instructions in the diagnostic action. *See* Appendix-C & Appendix-D for more information*.* Additionally, we will keep extending our linter tool ([KeplerESLintPlugin](https://developer.integ.amazon.com/docs/kepler-tv/ks-eslint-plugin.html)) to add more coverage. KeplerESLintPlugin runs in the IDE & CLI and provides proactive insights about of anti-patterns it detects in the App’s code at the time of development. For a quick visual, **** see the video snippet from an AI Assisted diagnostics POC.
[Image: AI-Assisted-Diagnostics.mp4]
### 3.4 Test environment and conditions

Today, there are no baseline guidelines published on the standard test conditions or test scripts to use. The lack of standard mechanisms leads to inconsistent tests and results. Most notably, there are differences in the following configurations when running performance tests: (a) UI Automation Scripts, (b) Device/App build and version, (c) Wi-Fi - VPN v/s not, (d) State of the device during testing, (e) User - root v/s non-root, (f) Test Duration, (g) Number of iterations and (h) Metric statistic e.g. p50/p90 *(App Store uses p50).*

To address this gap, we plan to author and publish standard test conditions. We will also introduce validations in our performance tooling such as KPI Visualizer to determine if these conditions are being used. Lastly, we plan to publish reference test scripts that developers can choose to use by default or customize as per their app’s need while running performance testing. See Appendix F to learn more on standardized test scripts. 

### 3.5 Inconsistent tool usage 

There are instances where the tools used by the app developers to measure performance are different from the tools used by Appstore certification team. App developers use Vega Performance tooling for performance testing, whereas Appstore uses it’s own custom tool. This divergence leads to inconsistent results and makes it harder for 3P developers to reproduce the results that Appstore sees. In some other cases, the testing is done manually, for example the tests to determine if an app is responsive for an input or UI interactions is performed manually by the Appstore functional testing team. But the manual tests are unable to accurately measure for latencies that occur in 100 milliseconds. In-addition, manual testing also leads to inconsistent results as it is subjective and includes human error. In-addition to manual testing, 

To promote consistent tool usage, we have exposed our APIs so that teams such as Appstore can easily integrate with our tooling within their workflows. And introduction of new capabilities such as ability to measure for input key response within our tooling will reduce the need for manual testing. See Appendix G to learn more on we plan to make the testing more programmatic and objective. 

### 3.6 Continuous (CI/CD based) performance testing

Today, all app developers need to run app performance testing on demand and in their local environments. But developers such as Plex, Joyn, and Pluto have expressed in testing their apps in a continuous fashion using CI/CD pipelines. Not running tests on a continuous basis is often leading discovery of performance issues at a later stage in the development cycle, leaving little time to fix app performance issues. Developers are unable to test using CI/CD due to lack of documentation and proper support of configuring performance tests in CI/CD environments. 

To address this gap, we plan to author and publish documentation and CI/CD plugins that make it easier for developers to run performance tests in CI/CD pipelines. See Appendix H to learn more about performance testing in CI/CD pipelines.

## 4. FAQs

**Q1. What does Fluidity mean?**
Fluidity is a bit subjective; a lot of people describe it differently. But majority agree that an app should be **responsive** (snappy) **and smooth** to be considered as fluid. Responsive meaning, the app responds immediately when a user taps, scrolls, or navigates. And Smooth meaning, an app is free of frame drops (sometimes also called as janks or hitch), and motions and animations are silky, consistent, and natural. In-addition, both UI and Video are considered by the users when they evaluate if an app is fluid v/s not. So, the KPIs that we use for fluidity certification should use a combination of metrics for both UI and Video that can confirm if an app is both responsive and smooth. 

**Q2. How is UI fluidity (UI frame success rate) measured today?**
Today, UI Fluidity KPI validates if an app draws/renders frame at device refresh rate (60fps). It measured by monitoring % of frames dropped during vertical or horizontal scroll on FTV screens. Technically, we are measuring 100 - % of dropped frames by using the following formula based on traces

```
100-100*(total_frames_dropped/total_frames_rendered)
```

This computation is susceptible distribution of frame drop issue, e.g. a sequence of frame drops followed by no frame drops feels perceptibly bad but can have high fluidity percentage. See the next FAQ for more details on the known limitations of our current UI frame success rate measurement.  

**Q3. Does UI fluidity (UI frame success rate) as measured today at-least provide reliable results for jankiness?**
No, it does not give us a complete picture even for jankiness.  For example, let’s say an app renders 1000 frames in a session, there are 3 different scenarios that can happen. By measuring only % of dropped frames, it feels like scenario 1 is the worst but scenario 3 is most annoying to users. Hence, we recommend updating the jank metric measurement as per the recommendation in the [User Perceived Smoothness](https://quip-amazon.com/wo69ACdsqhBw/Towards-a-Better-Fluidity-KPI) doc. 

|Scenarios	|Dropped Frames	|Drop %	|User Experience	|
|---	|---	|---	|---	|
|Small jank	|100 small (1 frame each) spread uniformly	|10%	|Barely noticeable	|
|---	|---	|---	|---	|
|Medium jank	|5 medium (10 frames dropped each time)	|5%	|More noticeable	|
|Big jank	|1 massive (30 frames dropped in a row)	|3%	|Super jarring	|

Another example is if an App is delayed in input handling, it will block the main thread which will cause a jank to the user experience. Once the app is unblocked, it will submit its mutation that produces new frames to graphics. Once new frames are received, graphics pipeline will try to present them at 60FPS or drop frames if it’s not possible. Since Fluidity % is only measuring against the graphics stack, it is blind slighted by the jank caused in the main thread and will only show efficient the graphics pipeline is once it receives frames from the upper stack. 

**Q4. How are we ensuring the KPIs, calculations, testing methodologies, and AI based insights are reliable and useful?**
We have done the following in-order make our updates reliable and useful :

1. Reviewed the proposed design teams such as Launcher and Prime Video teams including PEs, ensuring the approach we take for measuring performance is correct and works for our 1P/2Ps developers. 
2. Exposed the new KPIs and tooling updates to 1P/2Ps developers first, fix inconsistencies before exposing it to 3Ps. 
3. Introduced the new KPIs and tooling updates to a limited set of 3Ps to test and debug their apps. For example, we have a few KPIs to Bitmovin and collected feedback from them. 
4. Working with App certification (ASQS) teams to test apps using the new KPIs and tooling updates as an optional requirement.  This is work in progress. 
5. Used the POC of AI assisted tools to debug TTFF issues for apps such as Plex to find issues such app using more than 50 images with native app splash screen and confirmed if the recommendation that AI assisted tool provided was correct with developer such as Plex.   

**Q5. How do we plan to measure the success?**
We plan to use below key metrics to measure the success of actions that we are taking:

1. Percentage of apps that get rejected due to performance issues in their first submission: We expect the percentage of apps that get rejected during app certification to decrease from the current x% to less than 5% within 12 months of launching AI assisted diagnostics and improve thereafter.
2. Percentage of apps that require Amazon Staff’s help (SAs or SDEs) to debug and fix issues. We expect less than 10% of the total number of new apps to require such dedicated workshops or deep dives. 
3. Percentage of tooling issues that get reported by app developers w.r.t to reliability of measurements: Within the same period, we expect less than 5% of tooling issues to be reported for reliability of measurements. 
4. Percentage of apps that get reported for performance or fluidity issues by end-users: Within the same period, we expect less than 1% of apps that make up 95% of app time to be reported by end-users for performance issues. 

**Q6. Are these updates applicable for TV developers only?**
The KPI and tooling updates including AI assisted diagnostics are applicable for all Vega app developers (TV or MM). There will be a few KPIs such [this](https://quip-amazon.com/ClCwArrbWsPw/User-Perceived-Smoothness#temp:C:CIT37c1b2e8f8a14005b68522b2b) for internal Alexa MM app developers. But those KPIs are not included in the KPI table of section 3.1 because we wanted to highlight the KPIs that we plan to expose to 3Ps. 

**Q7. How do some of the companies such as Netflix, Apple, Google, and Roku measure performance?** 
Netflix uses 10+ KPIs to measure performance and fluidity of their app. Android uses 8+ KPIs whereas Youtube uses 6+ KPIs. Roku expects apps to comply for 6+ KPIs. FOS uses least number of KPIs (5) to measure performance. See competitive benchmarks in Appendix E for details. 

**Q8. How do we plan to educate developers on the new app performance KPIs and standards?**
We plan to do the following to educate our developers:

1. Author and publish developer guides, KBs, and best practices articles. These articles will provide clarity to developers on why, when, and how to use the new KPIs. 
2. Host demos and hands-on workshops for CAPE/SAs. We expect it to create a fly wheel in educating our developers.
3. Run a campaign on how to build more performant apps by leveraging help from CAPE/SAs. 
4. Host dedicated app performance sessions during the developer and partner meets/conferences.    
5. Educate our developer advocates, developer support, and triage teams on the new capabilities so that they can share them as and when developers reach out to us on app performance issues. 
6. Share the docs/KBs to 3Ps during App certification process. For example, Appstore certification team will share the articles related to input latency if they come across an app that has responsiveness issues during their testing.

**Q9. Why AI assisted diagnostics to solve app perfomance issues?**
AI assisted diagnostics fits well for debugging app performance issues because:

1. Developers currently rely on Amazon staff (SAs and SDEs) for debugging app performance issues. And we expect AI assisted diagnostics to enable us to scale our support capabilities while enabling developers to get solutions to common patterns in a self-service manner. 
2. >80% of developers are using or planning to use AI based tools during development as per the stack-overflow survey [here](https://survey.stackoverflow.co/2025/). Hence, we expect AI assisted diagnostics to have more acceptance in the developer community. 
3. App performance issues are complex and ambiguous in nature spanning across multiple inter-related factors.  And AI can help in identifying common issues and suggest solutions. App developers in turn can interpret based on the context and decide on applicability, creating an effective human and AI collaboration.  
4. Performance debugging is a multi-step manual process and today's LLMs are good at following step-by-step instructions, running tools as required to automate manual steps and we expect the LLMs to get better at it. 
5. Developers want to focus on their app feature development and have performance work out-of-the-box. AI assisted tools can enable this by acting as a "Performance Expert" that developers have access to ALWAYS.

**Q10. How can the developers access AI assisted tools?** 
There are two ways to access AI-assisted tools: 1/the tools are also accessible through VS Code and its supported extensions such as GitHub Copilot, along with compatible tools like Claude, Cursor, and Kiro and 2/they will be integrated into diagnostic and debugging workflows of Kepler, enabling developers to receive prompts to fix issues within their context window. We are authoring a PR FAQ for AI assisted tools and that doc will provided more clarity on it. 

## 5. Appendix

### _Appendix A:  Additional FAQs_ 

**Q11. Do we recommend continuation of UI Fluidity as a KPI/metric?**
No, instead, we recommend re-naming the current UI fluidity KPI as UI-frame-success-rate and introducing a new KPI for Consecutive-frame-drop-count. We do not recommend using UI Fluidity as a KPI because it is very broad and subjective. In-addition, none of the leading industry players including Google, Apple, Netflix use UI Fluidity as a KPI for the same reason. See benchmarks considered in Appendix E for details. 

**Q12. Is video fluidity (video frame rate) considered as a gating factor for app certification?**
No, video fluidity is not considered as a must-have KPI for app certification. But it is important to include it because for an end-user fluidity of both UI and Video are important. 

**Q13. Why is measuring video fluidity (video frame rate) critical?**
Even if the UI is snappy a bad video playback will ruin the experience. Let us say an app launches fast and fully draws quickly but the first video frame is rendered 5s after the play button is pressed and video stutters or buffers during play then the end user will be frustrated. Hence it is important to measure video frame rate. 

**Q14. Do we recommend continuation of video fluidity as a KPI/metric?**
No, instead, we recommend re-naming the current Video Fluidity KPI as Video-framerate KPI. We do not recommend using Video Fluidity as a KPI because it is very broad and subjective. In-addition, none of the leading industry players including Google, Apple, Netflix use UI Fluidity as a KPI for the same reason. See benchmarks considered in Appendix E for details. 

**Q15. Why is measuring input key response critical?**
Let us say an app launches fast, fully draws quickly, but it takes 4-5s to respond for any input key action then the end user will be frustrated. Hence it is important to measure input key latency as a gating factor. In-addition, all leading industry players including Google, Apple, Netflix use input latency within their KPIs. See benchmarks considered in Appendix E for more details. 

**Q16. Why not have only 1-2 composite scores (App Performance or Fluidity) for developers to certify?**
We could launch a few composite KPIs at a future stage. For example, we can ask devs to comply for 2 composite KPIs as shown below rather than asking to comply for 9 KPIs. We can do the necessary heavy lifting to tie the secondary and micro KPIs to the composite KPIs. We can also provide visibility into secondary and micro KPIs to our app developers for troubleshooting purposes. 

1. **Smoothness score** = (UI frame rate * x) + (Video frame rate *z) + ......
2. **Snappiness score** = (Input key latency score * x) + (Time to first frame * y) + (Time to fully drawn * z) ......

But the challenge is tying the individual metrics to create composite metrics and deciding on weights (x,y,z..) for each of the component. We will have to do quite a few experiments to arrive at reliable composite metrics. In the interest of time, we recommend starting with individual KPIs and investing time on creating composite scores at a later stage.  

**Q17. Do any of leading competitors provide composite scores (App Performance or Fluidity)?** 
Yes, Google offers composite scores for apps. Android and Chrome provide weighted average performance scores that consider a combination of responsive and smoothness factors. See the links in the reference sections for more details.

**Q18. Are there additional metrics that we could provide for debugging (not as app certification gating KPI)?**
Yes, we can provide additional metrics/micro KPIs such as below for the developers to troubleshoot their apps. But we don’t recommend using them as app certification gating KPIs. 

1. TTFFA (Time to First Frame App) - Measures the time from app launch to the time when the first app-specific frame from the was rendered.  Ensures the actual app frame is rendered quickly after native splash screen and the user is not kept waiting at splash screen.
2. Background memory used - Measures the app's RSS when it launches and moves to the background. This metric captures the app's memory footprint when it's inactive but ready for quick resumption.
3. Crashes when in foreground - Measure the number of app crashes when in foreground within the given session. We expect zero app crashes. This is a new KPI that we want to introduce. 

### _Appendix B:  Sample apps with high fluidity % but sluggish behavior_ 

#### **Test configuration:**

* Callie DSN: G4N33M023387001D 
* Build: Callie-user OS 1.1 (VegaMainlineTvIntegration/401034960)
* Date of testing: 06/11/2025
* Test type: Scrolling
* Duration: 30 seconds 

#### ABC news app

Fluidity: 98.3% 
Observations: 

* A bit of jankyness observed during scrolling.
* onBlur events were not seen.
* Trace loss detected.
* Video playback during scrolling (PIP on LHS).

[Image: 20250611_121201.mp4]
```
Performance analyzer Performance KPIs Report

Firmware version: callie-user OS 1.1 (VegaMainlineTvIntegration/401034960), serial number: G4N33M023387001D
Date: 06/11/2025, test: scrolling, iterations requested: 1, iterations completed: 1, duration: 30 seconds


                                 Fluidity                                 |     n     |       min       |       mean      |       max       |      stdev      |     ci (+/-)   
3+ Consecutive Dropped Frames, frame                                      |         1 |              25 |              25 |              25 |               0 |               0
5+ Consecutive Dropped Frames, frame                                      |         1 |              25 |              25 |              25 |               0 |               0
Fluidity %, %                                                             |         1 |            98.6 |            98.6 |            98.6 |               0 |               0
focus_uievents_latency_experimental, ms                                   |        14
```

#### Paramount App

Fluidity: 98.5%
Observations: 

* A bit of jankyness
* Focus issues seen intermittently during scrolling

[Image: 20250611_102411.mp4]
```
Performance analyzer Performance KPIs Report

Firmware version: callie-user OS 1.1 (VegaMainlineTvIntegration/5051), serial number: G4N33M023387001D
Date: 05/15/2025, test: scrolling, iterations requested: 1, iterations completed: 1, duration: 30 seconds


                                 Fluidity                                 |     n     |       min       |       mean      |       max       |      stdev      |     ci (+/-)   
3+ Consecutive Dropped Frames, frame                                      |         1 |              35 |              35 |              35 |               0 |               0
5+ Consecutive Dropped Frames, frame                                      |         1 |               8 |               8 |               8 |               0 |               0
Fluidity %, %                                                             |         1 |            96.3 |            96.3 |            96.3 |               0 |               0
focus_uievents_latency_experimental, ms                                   |        84 |             1.0 |           193.2 |          1441.8 |           319.5 |            58.0 √ 
```

### _Appendix C: DevEX for AI assisted diagnostics_ 

Developer opens a Vega project in the IDE with pre-installed AI Agent. They start by typing a prompt such as *“Can you test performance of my Vega App?”* to a AI Agent Chatbot. The AI Agent runs a performance test for the app, by executing the standard Vega performance tool i.e. [KPI Visualizer](https://developer.integ.amazon.com/docs/kepler-tv/ks-measure-app-kpis.html) via. the registered LM Tool / VegaMCPServer.
The performance test report (KPI report) is shown to the developer in the IDE, highlighting the KPIs that did not meet the target in *RED* with an accompanied “*Diagnose with AI*” (final name TBD) button.
Developer clicks the “*Diagnose with AI*” to diagnose the root cause of the failing KPI. The *“Diagnose with AI”* button invokes the AI agent with a system prompt containing context about Vega, performance, common performance anti-patterns and instructions on how to detect & fix them. AI Agent executes the prompt, identifies issues in the App code based on the context & constraints and suggests code fixes to the developer. After applying the fixes, developer re-runs performance test to verify if the issue is fixed.

In this workflow, developers are able to start and finish their performance improvement journey without leaving the IDE.

### _Appendix D: Diagnose TTFF Example_

_Demo:_ https://broadcast.amazon.com/videos/1641342
_Try it yourself:_ [Vega AI Assisted Diagnostics - Try it yourself!](https://quip-amazon.com/bBM9AnVNPppY)

In this example, we are able to diagnose and fix a high TTFF issue in App. When user clicks the “Diagnose With AI” button in KPI report, the following prompt is automatically executed on behalf of the developer : [*diagnoseSlowAppLaunch.md*](https://code.amazon.com/packages/KeplerStudioPerformanceExtension/blobs/agenticDiagnosis-LMAPI/--/src/agent/performanceDiagnostics/systemPrompts/DiagnoseSlowAppLaunch.md). 

The prompt contains [context](https://code.amazon.com/packages/KeplerStudioPerformanceExtension/blobs/76ab4f5a999617878db60edef6d1a8f9122d9af0/--/src/agent/performanceDiagnostics/systemPrompts/DiagnoseSlowAppLaunch.md#L14), [constraints](https://code.amazon.com/packages/KeplerStudioPerformanceExtension/blobs/76ab4f5a999617878db60edef6d1a8f9122d9af0/--/src/agent/performanceDiagnostics/systemPrompts/DiagnoseSlowAppLaunch.md#L244) and [common causes](https://code.amazon.com/packages/KeplerStudioPerformanceExtension/blobs/76ab4f5a999617878db60edef6d1a8f9122d9af0/--/src/agent/performanceDiagnostics/systemPrompts/DiagnoseSlowAppLaunch.md#L275-L279) of high TTFF along with specific instructions for how to detect the common causes as well as fix them.  As an example, one common cause for high TTFF is the absence of Native Splash Screen - we instruct the LLM with steps to detect absence of Native Splash Screen as well as [instructions to add a Native Splash Screen](https://code.amazon.com/packages/KeplerStudioPerformanceExtension/blobs/76ab4f5a999617878db60edef6d1a8f9122d9af0/--/src/agent/performanceDiagnostics/systemPrompts/DiagnoseSlowAppLaunch.md#L275) in the App code.

The LLM is able to follow this prompt to fix a high TTFF issue by adding a Native Splash Screen - [*see Cline log for reference*](https://drive.corp.amazon.com/documents/hrishid@/Embeddings/Demo/Kepler%20Agentic%20Workflows%20/clineSonnet31DiagnoseSlowAppLaunch-Log.md). 
Code changes done by AI Agent in KVA to fix high TTFF: 

### _Appendix E: Competitive benchmarks considered_ 

|Sl No	|App/Platform Name	|Smoothness KPIs used 	|Responsiveness KPIs used 	|
|---	|---	|---	|---	|
|1	|Roku	|•Do not explicty provide but say "playback of content should be at reasonable speed and be free of frequent crashes, rebuffering.	|•Fully rendered 
•Screen-to-screen (scene-to-scene) transitions
•Remote button presses 
•Scross and navigation KPIs
•Playback KPIs	|
|2	|Netflix	|•Frame rate
•Max render time
•Std Deviation for Render Time
	|•Input key latency
•Key Press to PlaybackStart
•Key Press to PlaybackStop
•Key Press to Buffering Complete
•Play to pause 
•Resume to play 	|
|3	|You Tube	|•Row to Row FPS
•Tile to tile FPS	|•Input Key Latency
•App launch time
•Browse to Watch	|
|4	|Prime Video	|•Frame rate
•Hitch Count, 
•Max Hitch Time, 
•Avearge Hitch Time,  
•Hitch Ratio, 
•Avearge Hitch Time, 
•Total Hitch Time	|None	|
|5	|FTV 1P/2P Apps such as Launcher 	|•Frame rate, and 
•% of dropped frames	|•TTFF
•TTFFA
•TTFD
•TTFI	|
|6	|Android Platform	|•Smoothness during transitions
•Scroll Jank
•Percentage of slow and frozen frames for scrolling, animating and full screen renders.	|•Application startup TTFF - cold and warm
•Application startup TTFD - cold and warm




	|
|7	|Apple Platform	|•Hitch Rate 
•Hang rate 
	|•Launch time - cold and warm	|
|8	|Chrome Dev Tools Lighthouse	|•Cumulative layout shift	|•First Contentful Paint
•Time to Interactive
•Largest Contentful Paint
•Speed Index
•Total Blocking Time	|
|9	|FOS	|•None	|•Time to display First Frame - cold and warm
•Time for Ready to Use - cold and warm	|

### _Appendix F: Standard test  scripts_

Certain performance tests (memory, fluidity) require UI automation in the App. For example, to programmatically measure UI Fluidity the tools needs to perform scrolling/navigation in the app during testing. KPI Visualizer uses Appium UI Automation toolkit to run UI Automation during testing. It also provides default UI automation scripts for all KPIs. Developers can override this by providing custom scripts that are closer App’s use case. Appium supports record & replay which makes it easier to get started. Sample UI Automation scripts are also included in [KeplerVideoApp](https://code.amazon.com/packages/KeplerVideoApp/trees/mainline/--/samples), that developers can copy & extend in their projects. 

To fortify the UI Automation scripts, the proposal is to document and enforce a standard guideline for what UI Automation script is expected to do for measuring the respective KPI. More details about the standard guideline for UI automations will follow post a low-level design (*[PROJVEGA-297861](https://issues.labcollab.net/browse/PROJVEGA-297861)*)

The UI automation script guideline will be enforced at runtime by KPI Visualizer to ensure the script is executing intended automation. Performance CLI will also provide a validation tool to independently validate the UI automation script.  Validations will be two fold: (a) _behavioral validation_ - *whether the UI automation script updates the UI as expected* and 
(b) _performance test spec validation_ - *whether the UI automation script executes recommended number of clicks, time between clicks and type of clicks (e.g. D-Pad Center / D-Pad Right)*. The UI automation script validations will be built using Appium constructs, more details will follow post low level design (*[PROJVEGA-297852](https://issues.labcollab.net/browse/PROJVEGA-297852)*). 

### _Appendix G: Standard Performance Testing Tool_

To ensure consistency & reproducibility of performance testing results, it is imperative to use the same tool across the board for performance testing. The recommendation is to use [KPI Visualizer](https://developer.integ.amazon.com/docs/kepler-tv/ks-measure-app-kpis.html#measure-kpis-with-cli-commands) which is a tool within Vega Performance CLI that is shipped with Vega SDK. Vega App developers have been using KPI Visualizer to do their app performance tests *(for example, in the month of April’25 KPI Visualizer was executed 343 times by 3P devs, [see dashboard](https://g-1e113be029.grafana-workspace.us-east-1.amazonaws.com/d/0b02bb7364/keplerstudioperformancedashboard-prod?orgId=1&viewPanel=3&from=1743490800000&to=1746169199000&var-os_name=All&var-os_version_number=All&var-os_codename=All&var-cpu_name=All&var-customer_type=3P&var-architecture=All&var-component_version=All&var-additional_properties_kepler_sdk_version=All&var-percentile=90)**)*. Internally, App Store ASQS team, has been using a custom tool for performance testing of Vega Apps submitted in App Store, which tests the apps against the same KPIs that KPI Visualizer measures. 

The work to integrate KPI Visualizer in ASQS workflow is [ongoing](https://issues.labcollab.net/browse/PROJVEGA-255217), wherein Vega Performance CLI will open up APIs to programmatically run performance tests and parse the performance results. ASQS is in parallel working to integrate Vega Performance Tools API within the certification workflow. Once complete, we will be in a state wherein the same tool will be used by developers and App store teams to measure App performance. 

Furthermore, during App certification developers would be required to submit Performance Testing results (KPI Report) from their own tests. The KPI report submitted by developers would be cross-verified with KPI report from App store certification tests and shared with the developers in case there is a delta. This will enable developers to quantifiably compare the data, find regressions and take corrective actions.

### _Appendix H: CI/CD based app performance testing_ 

Developers should run performance tests in their CI/CD pipelines to catch performance regressions earlier in the development process. Currently most developers run performance tests on demand using the KPI Visualizer tool in their local environment and not in a continuous fashion in CI/CD pipelines. Although, KPI Visualizer CLI tool can be executed in CI/CD, it is not documented so it makes it unintuitive for developers to set this up themselves.

To promote early & continuous testing, this doc proposes to create documentation, bootstrap scripts & plugins for popular CI/CD solutions such as Github Actions, Jenkins, CircleCI, to help developers onboard performance tests within their CI/CD pipelines. The ‘Vega Performance CI’ step in CI/CD pipeline would test latest changes in the app code against the previous baseline and alarm in case there is a regression. 

To setup CI/CD perf tests, developers can simply install the ‘Vega Performance CI’ plugin that automatically installs/updates the Vega SDK on CI hosts including the tools required for performance testing i.e. Vega Performance CLI (KPI Visualizer), Appium, VDA, Simulator etc. Developers can also manually set it up by following the published documentation and bootstrap scripts.

### _Appendix I: References_

1. Designing fluid interfaces by Apple https://developer.apple.com/videos/play/wwdc2018/803/ 
2. Android Scroll Jank Definition https://developer.android.com/topic/performance/measuring-performance 
3. Apple Hitch Definition https://developer.apple.com/documentation/xcode/understanding-hitches-in-your-app 
4. Netflix, Youtube, and other app performance metrics [Netflix, Youtube, and other apps performance metrics](https://quip-amazon.com/6APMAsnPJNcI) 
5. Prime Video UI Fluidity https://quip-amazon.com/r1ejAQhV58PF 
6. Towards better User Perceived Smoothness **** KPI https://quip-amazon.com/r1ejAQhV58PF 
7. Vega UI Fluidity measurement [UI Fluidity KPI Implementation on Vega Devices](https://quip-amazon.com/jTgaAuPJaXgG) 
8. [Callie Performance BRD](https://quip-amazon.com/63peADIMEw21) 
9. [Fluidity Strategy Alignment](https://quip-amazon.com/PXFqABsN43Ic) 
10. UI Fluidity Metrics https://quip-amazon.com/n780AmCNMpvn 
11. Unified Fluidity metrics [Unified Fluidity Metrics (WIP)](https://quip-amazon.com/n780AmCNMpvn)
12. 3P App Performance Requirements https://quip-amazon.com/6lYgAOgSsV5G
13. App performance on other devices https://quip-amazon.com/oaE3Abfbuc4P 
14. Callie App Performance Result Dashboard https://us-east-1.quicksight.aws.amazon.com/sn/account/amazonbi/dashboards/88deb312-d855-409e-ba87-8483a8aef544
15. Android https://developer.android.com/topic/performance/app-score 
16. Apple https://developer.apple.com/documentation/xcode/performance-and-metrics 
17. Apple https://developer.apple.com/documentation/xcode/understanding-user-interface-responsiveness 
18. React Native https://reactnative.dev/docs/performance
19. Chrome https://developer.chrome.com/docs/lighthouse/performance/performance-scoring 
20. FOS Apps KPIs https://developer.amazon.com/docs/app-testing/test-criteria.html#test-criteria-group-2-key-app-performance-indicators 
21. Vega Apps KPIs https://developer.amazon.com/docs/kepler-tv/ks-measure-app-kpis.html 

