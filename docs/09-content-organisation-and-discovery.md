# 09 — Content organisation and discovery

*Question: how should content be organised for someone leaning back with a remote —
by taxonomy, by goal, by time, or by person?*

Source synthesis from `the combined report (git history d39dbc5)` §11 plus the LINKS.md sources, 2026-12-22.

## Organise the audience's way, flat and shallow

- Roku best practices: provide audience-focused editorial categories — automated
  (Top Stories, New This Week…) and curated (Critics' Picks, Classics…) — on or directly
  under Home; don't force-fit web/mobile information architecture onto TV
  (https://developer.roku.com/dev/docs/best-practices).
- BBC GEL: promote the most relevant content upfront, blend curated + personalised;
  overlong search makes people leave (via `the combined report (git history d39dbc5)` §11,
  https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
- Broad-and-shallow beats narrow-and-deep for repeat retrieval and spatial memory;
  hierarchies hide the information space and slow mechanical navigation (NN/g synthesis
  of HCI studies, https://www.nngroup.com/articles/spatial-memory).
- Minimum clicks to consumption: “make it trivial for users to find and watch what they
  want” (https://developer.roku.com/dev/docs/best-practices); Microsoft's six-clicks
  ceiling for reaching content (via `the combined report (git history d39dbc5)` §3,
  https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- Incremental search is becoming the de facto standard — results refresh as characters
  are input — with one consistent entry point (Home, optionally global options):
  (https://developer.roku.com/dev/docs/best-practices, Search section).

## Tagging is the substrate

- Tag content so it surfaces correctly in search, discovery, deep linking, and
  recommendations; accurate tags are what make “users who liked X” work
  (https://developer.roku.com/dev/docs/best-practices, Content organisation).
- Our equivalent substrate already exists: Jellyfin genres/years/ratings drive channel
  pools. The untapped tags are *temporal and personal*: date added, play state,
  playback position (`UserData`), series progress.

## Graphics aid decisions — with EPG counterweights

- "Provide graphics for every thumbnail/preview; users decide faster and browsing is
  more fun" (https://developer.roku.com/dev/docs/best-practices); make artwork big
  (https://developer.roku.com/dev/docs/key-design-principles).
- Counterweight for guides specifically: cells stay title-led, richness lives in the
  focused-details surface, and image decode/overdraw is budgeted (doc 05/06;
  `the combined report (git history d39dbc5)` §11).

## Communal viewing

- TV is a shared household screen: personal information needs privacy consideration
  (profiles, per-user state, what's visible to everyone in the room)
  (https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv).
- Design for multiple simultaneous viewers rather than a single operator (BBC,
  via `the combined report (git history d39dbc5)` §11).

## So what for jellyfin-tv

**Already aligned:** channels *are* editorial categories (genre/era pools a viewer
chooses by mood, not by metadata tree); stable order supports spatial memory; nightly
film slots are curated moments.

**Opportunities this material points at, in order:**

1. **Temporal/editorial channels from existing Jellyfin data** — “New this week”
   (added-date pool), “Classics” already partially exists (pre-2000), “Because it's
   Saturday” (weekend slot/film). Organising by *occasion* is the Roku editorial move
   applied to a generated schedule; all computable from fields we fetch (add
   `DateCreated`/`PremiereDate` to the field list).
2. **Continue Watching as a slot flavour** — Jellyfin `UserData.PlaybackPositionTicks`
   + `Played` would let slots/panel surface “resume” instead of restarting; this is
   also the restore-context gap in `the combined report (git history d39dbc5)` §14 (item 11). Needs the fetch
   fields added in `src/lib/jellyfin.js`.
3. **Search/jump as first-class travel** — programme-title search and channel-number
   jump beat paging for long-range travel (doc 01/03). Incremental results, one entry
   point, focus lands on the found programme (our anchor model already supports this).
4. **Privacy posture for persisted sessions** (doc 08): if tokens persist (P0
   recommendation there), the communal-screen tradeoff must be explicit in Settings —
   Android's shared-device guidance is the citation.

## Sources

- Roku — *Best practices* (organisation, tagging, incremental search, clicks-to-content):
  https://developer.roku.com/dev/docs/best-practices
- Roku — *Key Design Principles* (artwork prominence):
  https://developer.roku.com/dev/docs/key-design-principles
- BBC GEL — *How to design for interactive TV experiences* (promote relevance, blended
  curated/personal): https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences
- Microsoft — *Designing for Xbox and TV* (six-click ceiling, via synthesis):
  https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv
- Android TV — *Design for TV* (communal/privacy):
  https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv
- Nielsen Norman Group — *Spatial Memory* (broad/shallow, landmarks):
  https://www.nngroup.com/articles/spatial-memory
- Synthesis base: `the combined report (git history d39dbc5)` §11.
