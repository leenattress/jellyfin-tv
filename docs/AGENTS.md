# docs/ — table of contents for agents

Start here when a task needs TV/10-foot UX knowledge. This folder is the
research library for **human interaction with television interfaces**,
built from the curated sources in [`../LINKS.md`](../LINKS.md) plus the
platform documentation gathered for the original combined report. That
report (`RESEARCH.md`, Roku-first with Apple/Android/Amazon/Microsoft/
BBC/NNg) was fully absorbed into this docs set and then deleted; it
remains recoverable from git history at commit `d39dbc5` — inline
“combined report” references in these documents mean that file at
`d39dbc5`. These documents expand individual threads with sources that
report did not cover in depth (Netflix engineering, BBC GEL technical
guides, LG/Samsung platform rules, Xbox focus engagement, EPG case
studies, and pattern literature).

Each document is self-contained, carries inline source URLs for every
claim, and ends with “so what for jellyfin-tv” implications for this
codebase. Read the relevant document(s) *before* designing or changing
that area — do not work from memory of these topics.

How to read these:

- Every factual claim carries an inline source URL. Paraphrased unless
  quoted; short quotations are attributed.
- “So what for jellyfin-tv” sections map findings onto this codebase
  (static Vite/React SPA, nginx, TV browsers) — including where platform
  guidance **does not transfer** (no remote-control events of its own,
  no store certification, mouse/keyboard also present).
- Access notes: Apple HIG page bodies returned blank via fetch in this
  environment (see the combined report at `d39dbc5` §15); where a claim
  rests on a source summary rather than the fetched page itself, the
  document says so.

| Document | Covers | Consult when… |
|---|---|---|
| [01-focus-and-navigation.md](01-focus-and-navigation.md) | D-pad focus engines (Netflix declarative/spatial, Xbox XY navigation + focus engagement, BBC GEL focus, LG hybrid pointer, Samsung grid rules), focus states/memory/footprints, axis roles, long-press, least-clicks paths | Changing keyboard/remote handling, focus visuals, grid navigation, modal/panel behaviour |
| [02-legibility-layout-colour.md](02-legibility-layout-colour.md) | 10-foot text/target floors, overscan safe areas, dark-room colour/contrast, near-black elevation, colour-only-indicator bans | Sizing any text or control, moving chrome near screen edges, choosing colours/focus rings |
| [03-epg-patterns.md](03-epg-patterns.md) | Production EPG behaviour: time-vs-channel axes, focus while scrolling, current/past/future selection semantics, long/missing/locked programmes, day boundaries, density-vs-legibility | Changing the guide grid, window paging, gap/no-data tiles, programme selection |
| [04-playback-controls.md](04-playback-controls.md) | Transport mandates (Samsung/LG/Roku): play/pause, ±10s skip, prev/next, HUD/options surfaces, auto-dismiss timing, trick play, autoplay/bookmark/caption rules, audio+subtitle placement | Touching preview/fullscreen playback, stream selectors, seek/pause/skip behaviour |
| [05-performance-low-end-devices.md](05-performance-low-end-devices.md) | Weak-TV-hardware budgets: Netflix surface-cache accounting and designed fallbacks, Roku response/frame budgets, measurement beacon points, compositor-only animation, image sizing | Adding artwork/animation/video surfaces, changing fetch strategy, performance work |
| [06-artwork-and-content-presentation.md](06-artwork-and-content-presentation.md) | Why imagery matters (Netflix artwork evidence), poster ratios/cards/spotlights, BBC GEL metadata components, title-only EPG cells vs rich focused panel | Adding thumbnails/posters/backdrops, focused-panel or MoreInfo presentation |
| [07-philosophy-and-cognitive-load.md](07-philosophy-and-cognitive-load.md) | Invisible-UI doctrine, fewest-always-true-rules learnability, flow, one-purpose screens, spatial memory and landmarks, recognition over recall | Judging any new UI pattern/feature; deciding what to simplify or remove |
| [08-errors-loading-sign-in-settings.md](08-errors-loading-sign-in-settings.md) | Feedback thresholds, forgiving plain-language foreground errors, empty states, sign-in friction + session persistence, second-screen/QR escape hatches, settings placement | Touching login, error/status surfaces, loading states, Settings structure |
| [09-content-organisation-and-discovery.md](09-content-organisation-and-discovery.md) | Editorial vs taxonomy organisation, broad/shallow structure, tagging substrate, incremental search, continue-watching/new-arrivals, communal-device privacy | Designing channels/pools, search/jump features, watch-state features |
| [10-conflicts-and-recommendations.md](10-conflicts-and-recommendations.md) | Source conflicts with adopted resolutions, Roku-only mechanisms that don't transfer to a browser SPA, consolidated P0–P2 backlog with current status per item | Planning TV UX work; checking what is already decided vs still open |

## Related repo documents

- [`../LINKS.md`](../LINKS.md) — curated source directory (platform docs,
  Netflix/BBC engineering, EPG case studies) these documents were mined from.
- Combined synthesis report: deleted from HEAD, preserved in git history at
  commit `d39dbc5` (`RESEARCH.md`). Its section references in these docs
  point there.
- [`../README.md`](../README.md) — user-facing status (vibe-coded experiment),
  configuration, channels, development flow.

## Sources

Primary platform documentation and first-party engineering writing,
accessed 2026-12-22. Full URL lists are at the foot of each document.
Curated starting point: [`../LINKS.md`](../LINKS.md).

## Working rules for these docs

- Attribute every factual claim with a source URL, inline (house style).
- Prefer primary platform documentation over secondary write-ups; label
  secondary/practitioner sources as such.
- When code changes make a claim here stale, update the document in the
  same commit.
