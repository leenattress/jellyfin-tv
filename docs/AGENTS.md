# docs/ — table of contents for agents

Start here when a task needs TV/10-foot UX knowledge. Each document is
self-contained, carries inline source URLs for every claim, and ends with
“so what for jellyfin-tv” implications for this codebase. Read the
relevant document(s) *before* designing or changing that area — do not
work from memory of these topics.

| Document | Covers | Consult when… |
|---|---|---|
| [README.md](README.md) | Index of the library, how to read it, attribution/access notes | First visit; orienting in the docs set |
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

## Working rules for these docs

- Attribute every factual claim with a source URL, inline (house style).
- Prefer primary platform documentation over secondary write-ups; label
  secondary/practitioner sources as such.
- When code changes make a claim here stale, update the document in the
  same commit.
