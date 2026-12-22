# 09 - Content organisation and discovery

*Question: how should content be organised for someone leaning back with a remote -
by taxonomy, by goal, by time, or by person?*

Synthesis of Roku/BBC/NN/g organisation guidance plus the curated sources in `../LINKS.md`, 2026-12-22.


## Distilled guidance - do / don't

**Do**
- Organise by audience goal or occasion (editorial rows: new, classics, tonight's film) on or directly under Home, not only by metadata taxonomy.
- Keep structure broad and shallow with stable order and landmarks; deep hierarchies tax D-pad travel and hide the space.
- Invest in the tagging substrate (genres, dates, play state, positions) - discovery features are only as good as their metadata.
- Make search incremental with one consistent entry point; make long-range travel (jump to channel/time/title) first-class.

**Don't**
- Don't force-fit web/mobile information architecture onto a lean-back surface.
- Don't make users step through long lists to reach common destinations - provide jumps.
- Don't change organisation/order casually; spatial memory is built on stability.
- Don't expose personal watch data on a communal screen without profile/privacy consideration.

**Assumptions & limits**
- Editorial/continue-watching rows require per-user data (play state, dates); in anonymous/shared setups they degrade to curated-only.
- Incremental search assumes cheap local filtering; on huge catalogues it needs server-side ranking.
- Broad/shallow advice assumes repeat use; one-off kiosk-style use tolerates more depth.

## Organise the audience's way, flat and shallow

- Roku best practices: provide audience-focused editorial categories - automated
  (Top Stories, New This Week…) and curated (Critics' Picks, Classics…) - on or directly
  under Home; don't force-fit web/mobile information architecture onto TV
  (https://developer.roku.com/dev/docs/best-practices).
- BBC GEL: promote the most relevant content upfront, blend curated + personalised;
  overlong search makes people leave (via the sources below,
  https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
- Broad-and-shallow beats narrow-and-deep for repeat retrieval and spatial memory;
  hierarchies hide the information space and slow mechanical navigation (NN/g synthesis
  of HCI studies, https://www.nngroup.com/articles/spatial-memory).
- Minimum clicks to consumption: “make it trivial for users to find and watch what they
  want” (https://developer.roku.com/dev/docs/best-practices); Microsoft's six-clicks
  ceiling for reaching content (via the sources below,
  https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- Incremental search is becoming the de facto standard - results refresh as characters
  are input - with one consistent entry point (Home, optionally global options):
  (https://developer.roku.com/dev/docs/best-practices, Search section).

## Tagging is the substrate

- Tag content so it surfaces correctly in search, discovery, deep linking, and
  recommendations; accurate tags are what make “users who liked X” work
  (https://developer.roku.com/dev/docs/best-practices, Content organisation).
- The substrate typically already exists: standard content metadata (genres, years,
  ratings) can drive such organisation. The untapped tags are *temporal and personal*:
  date added, play state, playback position, series progress.

## Graphics aid decisions - with EPG counterweights

- "Provide graphics for every thumbnail/preview; users decide faster and browsing is
  more fun" (https://developer.roku.com/dev/docs/best-practices); make artwork big
  (https://developer.roku.com/dev/docs/key-design-principles).
- Counterweight for guides specifically: cells stay title-led, richness lives in the
  focused-details surface, and image decode/overdraw is budgeted (doc 05/06;
  the sources below).

## Communal viewing

- TV is a shared household screen: personal information needs privacy consideration
  (profiles, per-user state, what's visible to everyone in the room)
  (https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv).
- Design for multiple simultaneous viewers rather than a single operator (BBC,
  via the sources below).

## Applying this

1. **Organise by occasion and goal, not only taxonomy.** Editorial rows/channels
   (“new this week”, “classics”, weekend/slot programming) sit alongside genre pools;
   both are computable from ordinary metadata (genres, years, added dates).
2. **Add the temporal/personal tags.** Watch state (played, resume position, added
   date) turns a static schedule into continue-watching and new-arrival surfaces -
   it requires fetching per-user data fields most EPG samples skip.
3. **Make long-range travel first-class:** incremental programme search and
   channel-number/time jump, with focus landing on the found item. Paging is for
   browsing, not finding.
4. **Broad and shallow, stable and labelled.** Flat category sets with stable order
   support spatial memory; deep nesting hides the space and slows D-pad travel.
5. **Design for the shared screen.** Per-user state (watch progress, preferences)
   must be profile-scoped or clearly cancellable; never assume a single viewer.

## Sources

- Roku - *Best practices* (organisation, tagging, incremental search, clicks-to-content):
  https://developer.roku.com/dev/docs/best-practices
- Roku - *Key Design Principles* (artwork prominence):
  https://developer.roku.com/dev/docs/key-design-principles
- BBC GEL - *How to design for interactive TV experiences* (promote relevance, blended
  curated/personal): https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences
- Microsoft - *Designing for Xbox and TV* (six-click ceiling, via synthesis):
  https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv
- Android TV - *Design for TV* (communal/privacy):
  https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv
- Nielsen Norman Group - *Spatial Memory* (broad/shallow, landmarks):
  https://www.nngroup.com/articles/spatial-memory
- Synthesis base: the sources above.
