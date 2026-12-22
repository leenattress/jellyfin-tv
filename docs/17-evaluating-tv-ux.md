# 17 - Evaluating TV UX: measuring your own app

*Question: how do you know a TV interface is fast, findable, and learnable -
what moments get measured, and what tests actually predict real living-room use?*

## Distilled guidance - do / don't

**Do**

- Instrument named moments, not general "performance": launch-to-rendered, login/dialog
  time (measured separately), guide-ready, key→first-frame on tune, channel change.
- Test remote-only, from couch distance, on the weakest target hardware/browser -
  and time the journey: home→playing a specific item in under ~10 s is healthy;
  30 s+ means the information architecture or focus routing is broken.
- Watch behaviour, not opinion: instrument/electronically observe what users do
  (switches, retries, abandonment) rather than trusting self-report.
- Run hypotheses in rounds (change → measure → keep/revert), as YouTube TV's guide
  redesign did, instead of one-shot redesigns.
- Do design QA on physical TVs with a remote (capture-card/Figma overlay workflows
  work) - desktop mockups miss focus visibility and scale problems.

**Don't**

- Don't certify from emulator/desktop numbers; emulators don't reproduce input
  latency, colour, or memory behaviour.
- Don't measure launch including forced login time as if it were render time -
  separate dialog time from render time.
- Don't add telemetry that itself janks the render path (doc 05 frame budget).
- Don't ask users what they want instead of observing what they do.

**Assumptions & limits**

- Budgets vary by platform certification vs guidance (5 s vs 8 s video start) -
  pick the strictest applicable as target (doc 10).
- Stopwatch thresholds are heuristics for consumer TV apps; admin/configuration
  surfaces legitimately take longer (doc 08) and should be measured separately.
- Small/self-hosted apps can self-instrument with the same beacon points; they
  usually cannot replicate lab panels - lean on task timing + field behaviour.

## The measurement points that matter

Roku's beacon taxonomy is the most completely published version of this list
(https://developer.roku.com/dev/docs/measuring-channel-performance):

| Moment | Start | Stop |
|---|---|---|
| App launch | OK press on home tile | First UI fully rendered and operable |
| Dialog launch | Login/user/EULA dialog shown | Dialog dismissed (subtracted from launch) |
| EPG launch | Keypress invoking the guide | Guide fully rendered **and navigable** |
| Video start | Keypress to play (VOD or live) | First frame presented |
| Channel change | Keypress between two live plays | New channel's first frame |

Transferable rule: **define these five moments for your own app** (launch, sign-in
dialog, guide-ready, tune→first-frame, channel-change), log durations in a debug
surface, and trend them per build. The mechanism (OS beacons) is platform-specific;
the moments are universal (doc 10).

## Task-based benchmarks

- The stopwatch test: time a first-time user from home screen to playing a specific
  piece of content using only the remote. Under ~10 s is well-designed; 30 s+ signals
  an information-architecture or focus-routing problem
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Every actionable element reachable and activatable by remote alone is also the
  cheapest automated audit: enumerate focusables per screen and drive them (Samsung
  checklist Player/Input items, doc 01;
  https://developer.samsung.com/smarttv/design/ux-checklist.html).
- Eyes-free screen-reader evaluation is a complete test protocol in its own right
  (doc 15; https://developer.android.com/training/tv/accessibility/talkback).

## Hypotheses, rounds, and observing behaviour

- YouTube TV's guide/library redesign was run as explicit hypotheses with iteration
  rounds (better organisation → described guide; clear actions → side-panel shortcuts),
  measuring against the previous experience rather than redesigning by taste
  (https://blog.youtube/news-and-events/youtube-tv-live-guide-and-library/).
- Platform philosophy says the same thing in general form: pay more attention to what
  users *do* than what they say, test on actual TVs at living-room distance in a
  moderately dark room, and keep collecting data (via `../RESEARCH.md` §1,
  https://developer.roku.com/dev/docs/general-tv-ui-philosophy). The zapping studies
  in doc 20 are the cautionary tale: self-reported and observed remote use diverge
  sharply.

## Applying this

Minimal viable measurement for any TV app:

1. Log the five moments above with timestamps + memory/build identifiers.
2. Script three remote-only tasks: cold start → guide; find-and-play a *specific*
   future programme; change channel in fullscreen. Time each on the weakest device.
3. Run the eyes-free pass (doc 15) before every release that touches navigation.
4. Trend per build; treat regressions in key→paint as launch blockers, not polish.

## Sources

- Roku - *Measuring app performance* (beacon taxonomy):
  https://developer.roku.com/dev/docs/measuring-channel-performance
- UI/UX Atlas - *TV & 10-Foot UI Design* (stopwatch test, real-hardware testing):
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/
- YouTube Blog - *How we redesigned YouTube TV's Live Guide and Library* (hypothesis rounds):
  https://blog.youtube/news-and-events/youtube-tv-live-guide-and-library/
- Android Developers - *TalkBack evaluation examples for TV apps*:
  https://developer.android.com/training/tv/accessibility/talkback
- Alex Cozma - *3SS EPG case study* (physical-TV design QA via capture card):
  https://alex-cozma.com/case-studies/3ss
- Related docs: [05](05-performance-low-end-devices.md) ·
  [10](10-conflicts-and-recommendations.md) · [15](15-accessibility-beyond-focus.md)
