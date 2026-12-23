# docs/ - table of contents for agents

Start here when a task needs TV/10-foot UX knowledge. This folder is a
portable research library on **human interaction with television
interfaces**, built from curated platform documentation, first-party
engineering writing, and UX case studies (see Sources at the foot of
each document). It is deliberately technology-agnostic: findings are
stated in terms of interfaces and users, not any particular framework,
product, or codebase, so the set can be reused outside this repo.

## Goal

Collect what major platforms and services have learned - at their
research expense - about designing for people watching TV, and distill
it into direction a designer or AI can act on without re-deriving it:
each document opens with **Distilled guidance** (do / don't, plus the
assumptions and limits the guidance rests on), followed by the
evidence, and closes with “Applying this” for TV interfaces in general.
If the distilled block and the evidence ever seem to disagree, trust
the evidence sections and fix the distillation.

## Shared assumptions (where they hold, and where they stop)

These premises run through the whole set; each document notes where its
own advice stops applying:

- **Lean-back at ~3 m.** Viewing is relaxed, intermittent, and at a
  distance - complexity and small text fail first (docs 02, 07).
- **Directional input is primary, not exclusive.** D-pad/remote
  navigation is the baseline; pointer, touchpad, voice, keyboard, and
  touch may coexist and must not create a second competing cursor
  (doc 01).
- **The screen is communal.** Personal state is visible to the room;
  privacy and multi-viewer use are design inputs, not afterthoughts
  (docs 08–09).
- **Hardware and panels vary enormously.** Design for the weakest
  target (old browsers, small memory, overscan-capable panels), then
  enhance (docs 02, 05).
- **Content is the goal; UI is overhead.** Minimum clicks to watching,
  invisible chrome, and forgiveness of errors outrank feature
  discoverability (docs 07–08).
- **Live-linear and on-demand are different products.** Seek, resume,
  and schedule semantics change with the model (docs 03–04); several
  conflicts in doc 10 exist precisely because sources assume different
  models than your app.

How to read these:

- Every factual claim carries an inline source URL. Paraphrased unless
  quoted; short quotations are attributed.
- “Applying this” sections map findings onto TV interfaces in general -
  including where platform guidance **does not transfer** (no native
  remote-control event system, no store certification, mouse/keyboard
  also present).
- Access notes: Apple HIG page bodies returned blank via fetch in this
  environment (see Sources below); where a claim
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
| [10-conflicts-and-recommendations.md](10-conflicts-and-recommendations.md) | Source conflicts with adopted resolutions, Roku-only mechanisms that don't transfer to a browser SPA, consolidated P0–P2 backlog | Planning TV UX work; checking what is already decided vs still open |
| [11-layout-anatomy-across-platforms.md](11-layout-anatomy-across-platforms.md) | Visual anatomy of major TV platforms and top apps (Apple/Android/Samsung/LG/Fire/Roku, Netflix/Prime/YouTube) from inspected screenshots: rail, hero, shelves, cards, focus rings, badges, player chrome - shared grammar and divergences | Designing any TV screen layout; deciding chrome, hero, row and card patterns |
| [12-epg-design.md](12-epg-design.md) | Focused EPG manual: guide anatomy, time/channel axes, anchor-time focus model, selection semantics, now/past overlays, gaps/no-data/long programmes, data-window paging, density-vs-legibility | Building or changing an electronic program guide of any kind |
| [13-localisation-and-rtl.md](13-localisation-and-rtl.md) | Localisation and right-to-left layout: resource defaults/fallback, mirrored alignment and lists, numeral systems, locale formatters, distribution-level localisation | Shipping in other languages/locales; RTL or long-string layout work |
| [14-time-dst-and-data-quality.md](14-time-dst-and-data-quality.md) | Time semantics: UTC instants vs local wall-clock, DST fold/gap disambiguation policies, day boundaries, tzdata limits, and schedule-data quality (staleness, disambiguation) | Anything computing, bucketing, or displaying dates/times; metadata quality work |
| [15-accessibility-beyond-focus.md](15-accessibility-beyond-focus.md) | Screen-reader evaluation protocol, text scaling/reflow, system caption adoption, focus order/visibility foundations (BBC GEL/WCAG) | Accessibility work beyond focus rings; TalkBack/VoiceOver testing |
| [16-audio-description-and-feedback.md](16-audio-description-and-feedback.md) | Audio description as a track (pass-through, preferences, availability), caption modes, and restrained sound/haptic UI feedback | Track selection surfaces; AD/caption preference handling; UI sound cues |
| [17-evaluating-tv-ux.md](17-evaluating-tv-ux.md) | Measuring your own TV app: named performance moments/beacons, remote-only task timing (stopwatch test), eyes-free evaluation, real-hardware QA, hypothesis rounds | Setting up quality gates; diagnosing "feels slow/bad" reports |
| [18-multi-user-profiles-and-kids.md](18-multi-user-profiles-and-kids.md) | Profile models (Roku Kid & Teen Mode, Apple multiuser, Jellyfin accounts/parental knobs), launch-time profile resolution, PIN-gated restricted modes, communal-screen privacy | Anything identity-, profile-, or child-safety-related |
| [19-competitor-epg-teardowns.md](19-competitor-epg-teardowns.md) | Visual/behavioural teardowns of YouTube TV Live Guide, Plex guide (+Recommended rows, mini-player), Jellyfin Live TV data model; IPTV players noted as unresearched | Designing a guide by comparison; deciding grid vs editorial rows |
| [20-live-viewing-psychology.md](20-live-viewing-psychology.md) | Zapping/grazing evidence (switch rates, rapid-fire samplers, punching vs surfing), avoidance motives, channel-change speed budgets, background/companion behaviour | Channel surfing, zapping, previews, last-channel recall, tune latency |
| [21-metadata-quality.md](21-metadata-quality.md) | Identity collisions, missing-field policies (ratings/artwork/schedules), lineup mapping/repair, duplicate merging, freshness and cross-screen sync | Metadata pipelines, guide-data sourcing, duplicate handling |
| [22-failure-and-offline-playback.md](22-failure-and-offline-playback.md) | Streaming failure taxonomy (transient network vs auth expiry vs source-gone), retry/backoff/fallback policy, network-restore recovery, stall surfaces | Playback robustness, error handling, offline behaviour |
| [23-ratings-and-watersheds.md](23-ratings-and-watersheds.md) | BBFC vs US TV Parental Guidelines categories/descriptors, episode-level application, V-chip hierarchy, Ofcom watershed scheduling rules and public acceptance | Any age-rating display, gating, or scheduling-protection feature |
| [24-typography-of-tv.md](24-typography-of-tv.md) | TV typography beyond size floors: typeface choice for distance (counters, optical sizing), role scales (Android TV roles vs 5-6 step practice), weight/casing/tracking, measure and leading in relative units, user text scaling, tabular numerals for clocks/rulers, text over artwork, script/glyph coverage, font loading on weak hardware | Choosing fonts or type scales; any text styling, truncation, clock/time labels, or localisation of text |

## Related repo documents

- [`../LINKS.md`](../LINKS.md) - curated source directory (platform docs,
  Netflix/BBC engineering, EPG case studies) these documents were mined from.

## Sources

Primary platform documentation and first-party engineering writing,
accessed 2026-12-22. Full URL lists are at the foot of each document.
Curated starting point: [`../LINKS.md`](../LINKS.md).

## Working rules for these docs

- Attribute every factual claim with a source URL, inline (house style).
- Prefer primary platform documentation over secondary write-ups; label
  secondary/practitioner sources as such.
- When implementations change make a claim here stale, update the
  document in the same commit.
- Keep each document's **Distilled guidance** block in sync with its
  evidence: if the evidence changes the advice, update the do/don't
  lists and assumptions in the same change.
