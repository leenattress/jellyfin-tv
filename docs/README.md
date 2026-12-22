# TV UX research library

Themed deep-dives on **human interaction with television interfaces**, built from the
curated sources in [`../LINKS.md`](../LINKS.md) plus the platform documentation gathered
for the original combined report. That report (`RESEARCH.md`, Roku-first with
Apple/Android/Amazon/Microsoft/BBC/NNg) was fully absorbed into this docs set and
then deleted; it remains recoverable from git history at commit `d39dbc5`. These
documents expand individual threads with sources that report did not cover in depth
(Netflix engineering, BBC GEL technical guides, LG/Samsung platform rules, Xbox focus
engagement, EPG case studies, and pattern literature). Inline references below to
“the combined report” mean that deleted file at `d39dbc5`.

| Document | Question it answers |
|---|---|
| [01 — Focus and navigation](01-focus-and-navigation.md) | How does D-pad focus actually work — engines, spatial algorithms, focus memory, trapping, modal boundaries, pointer/keyboard hybrid remotes? |
| [02 — Legibility, layout and colour at 10 feet](02-legibility-layout-colour.md) | How big must text/targets be, where is it safe to put them (overscan), and what colours survive distance, dim rooms, and cheap panels? |
| [03 — EPG patterns](03-epg-patterns.md) | How do real electronic program guides handle time-vs-channel axes, focus while scrolling, long programmes, missing data, and day boundaries? |
| [04 — Playback controls](04-playback-controls.md) | What transport behaviour do platform guidelines mandate (play/pause, seek, skip, prev/next, HUD/options menus, captions/audio in fullscreen)? |
| [05 — Performance on low-end TV hardware](05-performance-low-end-devices.md) | What breaks first on cheap TVs/sticks, and how do Netflix/Roku-class teams budget memory, images, animation, and data? |
| [06 — Artwork and content presentation](06-artwork-and-content-presentation.md) | Why artwork choice matters as much as recommendation, poster/cards/spotlights patterns, and what personalised imagery teaches a text-first guide. |
| [07 — Philosophy and cognitive load](07-philosophy-and-cognitive-load.md) | The invisible-UI doctrine, fewest-rules learnability, flow, and spatial memory (why stability and landmarks matter). |
| [08 — Errors, loading, sign-in, settings](08-errors-loading-sign-in-settings.md) | Feedback thresholds, forgiving plain-language errors, sign-in friction and session persistence, settings placement. |
| [09 — Content organisation and discovery](09-content-organisation-and-discovery.md) | Editorial vs taxonomy organisation, broad/shallow structure, tagging, search, continue-watching, communal privacy. |
| [10 — Conflicts and recommendations](10-conflicts-and-recommendations.md) | Where sources disagree, what doesn't transfer from Roku to a browser SPA, and the consolidated P0–P2 backlog with current status. |

## How to read these

- Every factual claim carries an inline source URL. Paraphrased unless quoted; short
  quotations are attributed.
- “So what for jellyfin-tv” sections map findings onto this codebase (static Vite/React
  SPA, nginx, TV browsers) — including where platform guidance **does not transfer**
  (no remote-control events of its own, no store certification, mouse/keyboard also present).
- Access notes: Apple HIG page bodies returned blank via fetch in this environment
  (see `the combined report (git history d39dbc5)` §15); where a claim rests on a source summary rather than the
  fetched page itself, the document says so.

## Sources

Primary platform documentation and first-party engineering writing, accessed
2026-12-22. Full URL lists are at the foot of each document. Curated starting point:
[`../LINKS.md`](../LINKS.md).
