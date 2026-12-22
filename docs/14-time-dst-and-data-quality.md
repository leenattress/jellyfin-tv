# 14 — Time, DST, and EPG data quality

*Question: what breaks in a programme guide when clocks change, zones differ, or the
schedule data itself is wrong — and how do production systems defend against it?*

## Distilled guidance — do / don't

**Do**

- Store and transmit instants in UTC (epoch); convert to local wall-clock only for
  display, with the zone explicit.
- Decide, document, and test a disambiguation policy for the two DST edge cases:
  nonexistent local times (spring-forward gap) and ambiguous local times
  (fall-back fold, the repeated hour).
- Anchor schedules by instant, not by wall-clock arithmetic: adding "24 hours" to a
  local midnight is wrong on transition days; adding 86400 s to an instant is right.
- Label the zone/date context in the UI whenever a guide crosses midnight or a zone
  boundary (date headers, offset shown at transitions).
- Treat data quality as a UI state: missing, stale, duplicated, and contradictory
  schedule entries get intentional placeholders (docs 03, 08), never blanks or crashes.

**Don't**

- Don't format times with hardcoded patterns (`HH:mm`, month-first dates) — use
  locale-aware formatters (doc 13).
- Don't assume a local date has 24 equal hours, that "tomorrow 01:30" exists once,
  or that a zone offset is whole hours (30- and 45-minute offsets exist).
- Don't trust a single metadata field for identity: same-titled programmes
  (remakes, translations) need year/episode disambiguation in the focused surface.
- Don't silently render stale schedules: show freshness or refetch visibly.

**Assumptions & limits**

- DST rules are political data (the IANA tz database tracks history and predicted
  futures, and is explicitly not authoritative —
  https://data.iana.org/time-zones/theory.html). Devices carry tzdata versions;
  old TVs may be wrong after rule changes.
- Policies for ambiguous/nonexistent times vary by library (earlier/later/raise);
  there is no universal correct answer — consistency and documentation are the goal.
- Generated schedules (computed locally) dodge network-data problems but not
  wall-clock ones: the same fold/gap logic applies to display and day boundaries.

## The two hard cases (DST fold and gap)

- **Spring-forward gap:** clocks jump 02:00 → 03:00; 02:30 that day does not exist.
  Systems must choose: shift forward, interpret in the pre-transition offset, or
  reject (https://www.postgresql.org/docs/current/datetime-invalid-input.html —
  worked example: `2018-03-11 02:30` in America/New_York renders as 03:30 EDT).
- **Fall-back fold:** clocks return 02:00 → 01:00; 01:30 occurs *twice*, once in
  daylight time and once in standard time. A bare local timestamp cannot identify
  which one is meant — disambiguation needs an explicit fold/standard-vs-daylight
  flag (https://peps.python.org/pep-0495/; IANA tz list guidance:
  https://lists.iana.org/hyperkitty/list/tz@iana.org/thread/DCAOZKDZK7HVEKQPJ3RZYD7CIIPUDQY7/).
- The tz database itself resolves transition-column ambiguity by specifying the
  first occurrence of the instant — a reminder that even the reference data needs
  a stated policy (https://www.iana.org/time-zones/tz-how-to).
- PostgreSQL's documented policy is a useful template: invalid (gap) timestamps take
  the pre-transition offset; ambiguous (fold) timestamps take the post-transition
  offset — i.e. standard-time interpretation preferred when in doubt — and offsets
  can always be specified explicitly
  (https://www.postgresql.org/docs/current/datetime-invalid-input.html).
- Transitions are not always ±1 hour: 30-minute DST (Lord Howe), +12:45/+13:45
  offsets (Chatham), and midnight transitions (Havana) all occur in current tzdata
  (test-vector catalogue summarising IANA data:
  https://github.com/plainfoldhq/tz-transitions — secondary, generated from IANA).

## What this does to a guide

- **Repeated hour:** on fall-back day the 01:00–02:00 slot exists twice. A guide
  that buckets programmes by local hour-label will merge or drop an hour of
  schedule. Bucket by instant; label the fold explicitly (e.g. "1:30" twice with
  DST suffixes) or viewers cannot tell the two 1:30s apart.
- **Skipped hour:** on spring-forward day, programmes scheduled in the gap either
  don't exist or must be shifted by policy — decide and show the result honestly
  rather than overlapping tiles.
- **Day boundaries move:** "tonight" and "tomorrow's grid" are zone-relative.
  Programme dates computed in UTC and displayed in local time routinely shift by
  one calendar day across zones (the MDN example: one instant is Dec 20 in UTC,
  Dec 19 in Los Angeles — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat).
- **Now-line honesty:** after a transition, elapsed/remaining calculations based on
  wall-clock subtraction drift by the offset change. Compute durations in epoch
  seconds end-to-end (doc 12).

## Data quality is a UI problem

- Schedules arrive imperfect: too-short/long items, overnight gaps, locked or
  unavailable content, missing entries — production EPGs treat these as core
  component states, not edge-case exceptions
  (https://alex-cozma.com/case-studies/3ss; doc 03).
- Identity collisions are common in real catalogues: same title, different
  productions (remakes, translations, episodes vs films). Title-only cells
  (doc 12) therefore *require* the focused surface to disambiguate (year, episode
  code, runtime) — and search/jump to prefer disambiguated labels.
- Freshness: a guide rendered from stale data is worse than a loading state,
  because it confidently displays the wrong "now". Timestamp the data, refetch
  visibly, and never let guide/preview/fullscreen disagree (doc 08).
- The tz database is explicitly not authoritative and carries errors; national
  bodies own civil time (https://data.iana.org/time-zones/theory.html). Devices
  with old tzdata will be wrong after rule changes — another reason to surface
  offsets/dates rather than assuming.

## Applying this

For any guide or schedule UI:

1. Instants in UTC internally; local-wall-clock only at render, via locale formatters.
2. Written fold/gap policy (earlier vs later instant; shift-forward vs reject),
   tested with vectors for: spring gap, fall fold, 30-min DST, +45-min offset zone,
   midnight transition.
3. Day bucketing by instant with explicit date headers; fold hours labelled, gap
   hours absent by construction.
4. Disambiguation in the focused surface: year + episode code + runtime/season for
   same-title items; search results labelled the same way.
5. Visible freshness: last-updated state and refetch affordance; stale data gets a
   stale indicator, never silent confidence.

## Sources

- IANA — *How to Read the tz Database* (transition semantics):
  https://www.iana.org/time-zones/tz-how-to
- IANA — *Theory and pragmatics of the tz code and data* (scope/accuracy):
  https://data.iana.org/time-zones/theory.html
- PEP 495 — *Local Time Disambiguation* (fold/gap terminology and policy):
  https://peps.python.org/pep-0495/
- PostgreSQL — *Handling of Invalid or Ambiguous Timestamps* (worked policy):
  https://www.postgresql.org/docs/current/datetime-invalid-input.html
- MDN — *Intl.DateTimeFormat* (locale/zone formatting):
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat
- Related docs: [02](02-legibility-layout-colour.md) ·
  [03](03-epg-patterns.md) · [12](12-epg-design.md) · [13](13-localisation-and-rtl.md)
