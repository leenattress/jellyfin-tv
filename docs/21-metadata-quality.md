# 21 — Metadata quality: identity, duplicates, and missing-data honesty

*Question: guides are only as good as their data — how do production systems handle
same-title collisions, missing artwork/ratings, stale listings, and wrong mappings?*

## Distilled guidance — do / don't

**Do**

- Disambiguate by stable identity, not title string: year + episode code + runtime
  in the focused surface; search/jump results labelled the same way.
- Treat missing fields as states with fallbacks (placeholder art, "unrated"
  policy, no-data tiles) — never blank or guessed values presented as fact.
- Keep one canonical artwork per title across sessions (recognition, doc 06) and
  degrade to text/metadata when art is absent.
- Surface freshness: last-updated state and a refetch path; stale guides must look
  stale, not confident.
- Make lineup/mapping errors user-repairable where the data model allows
  (uncheck channels, remap, disable sources).

**Don't**

- Don't dedupe or match entities by title alone — remakes, translations, and
  same-name episodes collide constantly.
- Don't invent metadata to fill gaps (fake logos, guessed ratings, placeholder
  synopses presented as real).
- Don't let duplicate entities from multiple sources double-list in a guide.
- Don't hide "unrated/unknown" behind a default rating — missing is a policy
  decision (block vs allow), made explicitly.

**Assumptions & limits**

- Self-hosted/generated catalogues control their metadata pipeline end-to-end;
  broadcast EPG data is vendor-supplied and wrong in ways you can't fully fix —
  mapping/repair UX matters more there.
- Canonical IDs (provider/external IDs) may be absent; fall back to composite
  keys (title+year+type), never title alone.

## Identity collisions are the norm

- Two different films sharing a title is not an edge case — it's Tuesday. In a
  title-only tile grid (doc 12), identity must come from the focused surface:
  year, episode/season code, runtime, and genres are the working disambiguators
  (https://alex-cozma.com/case-studies/3ss — design for unreliable content shapes
  as core component behaviour).
- Long programmes add the clipping variant: identity must survive partial
  visibility at window edges (doc 12; same source).

## Mapping is a user-facing feature

- Plex's DVR setup is explicit: scan, then *map* tuner channels to guide lineups,
  uncheck channels you don't want, adjust mappings, and expect program-guide data
  to still be downloading afterwards — with a manual refresh available
  (https://support.plex.tv/articles/225877347-live-tv-dvr/).
- Jellyfin's model is the same shape: configure a guide source (Schedules Direct
  or XMLTV), map guide data to channels, refresh manually when problems occur;
  the data itself is refreshed periodically by the server
  (https://jellyfin.org/docs/general/server/live-tv/).
- XMLTV is the interchange format underneath most of this: “an XML based file
  format for describing TV listings” that IPTV providers extend internally
  (https://jellyfin.org/docs/general/server/live-tv/, citing the XMLTV definition).
  Lesson: treat lineup mapping as a first-class maintenance surface, not setup trivia.

## Missing fields: policies, not accidents

- Ratings: "block items with no or unrecognized rating information" is a distinct
  knob from the maximum allowed rating — unknown must be a chosen policy, not a
  silent default (Jellyfin parental-control model,
  https://jellyfin.org/docs/general/server/users/adding-managing-users/).
- Artwork: missing posters/backdrops need designed fallbacks (typographic tiles,
  title-led placeholders) inside the image budget (docs 05–06;
  https://developer.roku.com/dev/docs/best-practices — graphics for every item,
  where available).
- Schedules: missing programmes inside a day are placeholders ("No Data
  Available"), missing *channels* are no-data rows — two different states, two
  different treatments (doc 03; https://developer.roku.com/dev/docs/timegrid).

## Freshness and sync

- Guide data refreshes on a cadence (Plex: daily via scheduled tasks; Jellyfin:
  periodic server refresh plus manual refresh) — and users must be able to tell
  whether what they see is current
  (https://support.plex.tv/articles/226463767-frequently-asked-questions-dvr-live-tv/;
  https://jellyfin.org/docs/general/server/live-tv/).
- Cross-screen sync is a trust feature: guide, preview, and fullscreen now/next
  disagreeing about what's on destroys confidence faster than any layout flaw
  (https://developer.roku.com/dev/docs/best-practices — push timely updates;
  see doc 08).

## Applying this

1. Entity keys: composite (title + year + type/episode) minimum; external IDs where available.
2. Focused surface always carries disambiguators (year, SxxExx, runtime, genres).
3. Missing rating/artwork/schedule each get an explicit, labelled fallback state.
4. Duplicate sources (same channel from two lineups) merge by canonical identity,
   with a user-visible mapping/repair path.
5. Freshness is UI: last-updated + refresh affordance; stale guides look stale.

## Sources

- Plex Support — *Live TV & DVR setup* (mapping, refresh, still-downloading):
  https://support.plex.tv/articles/225877347-live-tv-dvr/
- Plex Support — *DVR & Live TV FAQ* (daily guide refresh):
  https://support.plex.tv/articles/226463767-frequently-asked-questions-dvr-live-tv/
- Plex Support — *Using XMLTV for guide data*:
  https://support.plex.tv/articles/using-an-xmltv-guide/
- Jellyfin — *Live Broadcast* (tuners, guide sources, mapping, refresh):
  https://jellyfin.org/docs/general/server/live-tv/
- Jellyfin — *Managing Users* (unrated-item policy as explicit knob):
  https://jellyfin.org/docs/general/server/users/adding-managing-users/
- Alex Cozma — *3SS EPG case study* (unreliable shapes as core behaviour):
  https://alex-cozma.com/case-studies/3ss
- Roku — *Best practices* (sync, graphics coverage):
  https://developer.roku.com/dev/docs/best-practices
- Related docs: [03](03-epg-patterns.md) · [06](06-artwork-and-content-presentation.md) ·
  [12](12-epg-design.md) · [14](14-time-dst-and-data-quality.md)
