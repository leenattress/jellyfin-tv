# 12 — EPG design: building a programme guide people can steer

*Question: what should an electronic program guide actually contain, how should focus
and time behave inside it, and what breaks when schedule data is imperfect?*

This is the focused design manual for EPGs specifically. For the broader
pattern evidence across platforms/apps see [03](03-epg-patterns.md) and
[11](11-layout-anatomy-across-platforms.md); for focus mechanics in general
see [01](01-focus-and-navigation.md).

## Distilled guidance — do / don't

**Do**

- Model the guide as a matrix with two honest axes: channels (vertical) × time
  (horizontal). Programme width ∝ duration; programmes are contiguous (each starts
  when the previous ends) unless a gap is being shown on purpose.
- Anchor focus by **time**: moving between channels keeps the focus time, so the
  programme at that time in the new row gains focus; moving within a row steps
  programme by programme. Focus should always be findable and always exist.
- Show the now line, demote the past (screen/tint behind aired programmes), and
  auto-page when now approaches the edge — time keeps moving under the user.
- Keep cells title-led; put times, year/rating, episode codes, genres, and artwork
  in the focused-programme surface.
- Treat missing data, gaps, very short and very long programmes as designed states
  with their own placeholders — never blank accidents.
- Bound the data window explicitly (page by day/window on demand) instead of
  loading/ent lasting schedules up front.

**Don't**

- Don't shrink text/targets to fit more schedule; reduce visible channels/hours.
- Don't let a programme lose its title when clipped by the window edge, and don't
  let short programmes overflow their true duration width.
- Don't conflate "no data" (source missing) with "off air" (schedule gap).
- Don't make selection semantics ambiguous: decide what selecting past/current/future
  programmes does, and make it consistent everywhere.
- Don't let the guide, preview, and fullscreen disagree about what is on now.

**Assumptions & limits**

- Assumes a linear schedule (start + duration per programme). On-demand catalogues
  without schedules need shelf/row patterns instead (docs 06, 09).
- "Play future programme from its start" vs "open details" is a product choice, not
  settled by sources — production guides differ (see Selection semantics).
- Window/paging numbers (2.5–4 h visible, 7-day extent) are platform defaults, not
  laws; the transferable part is bounding data and paging deliberately.

## Anatomy of a guide

Every production guide inspected decomposes into the same parts
(https://developer.roku.com/dev/docs/timegrid;
https://alex-cozma.com/case-studies/3ss):

| Part | Job | Notes |
|---|---|---|
| Channel rail | Channel identity column (number/name/logo), the vertical axis's anchor | Optionally focusable as its own zone (doc 01); logos where the data model has them, text otherwise |
| Time ruler | Slot labels across the top; the horizontal axis's scale | Label every slot (e.g. 30 min); keep labels inside safe insets (doc 02) |
| Programme tracks | One row per channel; tiles positioned by start time, sized by duration | Contiguity is the default expectation: `start + duration ≤ next start` |
| Now line | Single vertical marker at current time across all rows | Optional caret; hides when outside the window |
| Past screen | Demoted background behind already-aired programmes | Past stays inspectable, just visually secondary |
| Focused-programme surface | Details for the focused tile (the `programInfoComponentName` idea) | Description, times, year/rating/episode, genres — everything cells don't carry |
| Gap / no-data tiles | Intentional placeholders inside tracks | Distinct styles for dead air vs missing data |

## The time axis

- **Visible window is a budget, not a suggestion.** Roku's TimeGrid default is
  9000 s (2.5 h) visible with a 7-day scrollable extent from `contentStartTime`
  (https://developer.roku.com/dev/docs/timegrid). 3SS chose explicit
  Previous/Next Day controls over continuous auto-loading across day boundaries,
  explicitly trading smoothness for predictable performance on low-end devices
  (https://alex-cozma.com/case-studies/3ss).
- **Paging beats infinite scroll on weak hardware.** Bound the loaded window,
  page by a defined step (e.g. half-window), and show loading feedback when the
  user pages into unloaded time instead of rendering blanks
  (https://developer.roku.com/dev/docs/timegrid — `automaticLoadingDataFeedback`).
- **The now line moves; the window must follow.** Roku auto-scrolls +30 min when
  the now bar passes a minimum offset from the left edge
  (https://developer.roku.com/dev/docs/timegrid). Without this, a guide left open
  quietly becomes a guide to the past.
- **Slot labels are scale, not decoration.** Regularly spaced labels (30 min in
  many guides) let viewers estimate starts without reading every tile; keep their
  spacing tied to the time scale, not to programme boundaries.
- **Long-range travel needs a mechanism.** Stepping programme-by-programme across
  an evening is dozens of presses. Day jumps, jump-to-time, and search (docs 01,
  09) are the documented answers; pure stepping is not
  (https://alex-cozma.com/case-studies/3ss;
  https://developer.roku.com/dev/docs/timegrid — `jumpToTime`).

## The channel axis

- **Rail is a zone, not just a label.** Roku makes the channel-info column focusable
  only when explicitly enabled, with separate focused/selected/unfocused states for
  rail vs cells (https://developer.roku.com/dev/docs/timegrid). If a rail exists,
  decide: focusable zone with its own key behaviour, or passive label — and make
  the choice visible.
- **Logos where the data model has them, text where it doesn't.** Roku channel
  nodes carry an optional small icon with title fallback
  (https://developer.roku.com/dev/docs/timegrid). Invented channel branding is
  decoration pretending to be data (doc 06).
- **Density is the channel-axis budget.** Showing more channels means shorter rows
  or more scrolling; reducing visible channels beat shrinking targets in the 3SS
  mobile adaptation (https://alex-cozma.com/case-studies/3ss) — the same trade
  applies at TV legibility floors (doc 02).

## Focus model

- **Anchor time, not just indices.** The strongest documented behaviour: vertical
  moves preserve focus *time* — the programme at that time in the new row gains
  focus (`jumpToChannel` semantics,
  https://developer.roku.com/dev/docs/timegrid). Index-only focus lands on
  arbitrary programmes after vertical moves and feels random.
- **Horizontal moves step programmes; window follows focus.** Paging the window
  to keep the focused programme visible (Roku `leftEdgeTargetTime` animated
  scrolling, https://developer.roku.com/dev/docs/timegrid) beats letting focus
  leave the viewport. Guard the paging so it follows *focus movement*, never
  fights manual window shifts.
- **Focus must always exist and be findable.** One highlight (doc 01); when the
  focused item is removed (refetch, window change), fall back deterministically
  to a neighbour. Roku's EPG launch is measured keypress-to-navigable — focus
  arriving late or nowhere is a launch defect
  (https://developer.roku.com/dev/docs/measuring-channel-performance).
- **Mouse/pointer and D-pad focus must converge** on one footprint (doc 01);
  hover is a preview of focus, not a second cursor.

## Selection semantics — decide, don't drift

Sources disagree by design intent, so this must be an explicit product choice:

| Focused programme is… | Common production behaviour | Source |
|---|---|---|
| Currently airing | Play it (from live point or start, per model) | https://alex-cozma.com/case-studies/3ss |
| In the past | Open details (catch-up may be unavailable) | same |
| In the future | Open details | same |
| In the future (catch-up/VOD model) | Play from its start | our current behaviour; legitimate where every programme is playable |

Whichever you choose: make Enter/click do the same thing, show the consequence in
the focused surface (“Starts 21:00” vs “Ends 21:44”), and never let the guide,
preview, and fullscreen disagree about what's on (doc 08).

## Gaps, no-data, and pathological programmes

- **Fill gaps deliberately.** Roku can insert “No Data Available” placeholder cells
  between programmes (`fillProgramGaps`) and per-row no-data text
  (`channelNoDataText`) (https://developer.roku.com/dev/docs/timegrid).
  Distinguish *missing EPG data* from *scheduled dead air* — different facts,
  different tiles (doc 03).
- **Long programmes:** a tile wider than the window must keep its title visible
  when clipped; identify it by its clipped portion, not by losing the label off
  the edge (https://alex-cozma.com/case-studies/3ss).
- **Short programmes:** a tile narrower than legible must not overflow its true
  duration width or overlap its neighbour; if it can't be labelled, the focused
  surface carries the identity (doc 01 focus visibility).
- **Empty channels** (no programmes in window) need an intentional row state, not
  a blank track that reads as a rendering bug.

## Loading and data boundaries

- Treat the guide window as a data contract: fetch bounded by the visible range
  (plus a look-ahead margin), page explicitly at boundaries, and show loading
  feedback when entering unloaded time
  (https://developer.roku.com/dev/docs/timegrid;
  https://alex-cozma.com/case-studies/3ss).
- Measure EPG launch as its own moment (keypress → navigable guide), separate
  from app launch and video start (doc 05;
  https://developer.roku.com/dev/docs/measuring-channel-performance).
- Generated schedules (like ours) invert the problem: data is local and infinite,
  so the bound is a *performance* bound (schedule computation per window), not a
  network one. The paging discipline is identical.

## Density vs legibility

- An EPG's whole appeal is density — more channels × more hours visible. Every
  production source treats legibility floors as the hard constraint and density
  as the variable: fewer visible channels, shorter visible window, or scrolling
  (docs 02–03). Title-only cells (doc 06) are what make density affordable at all.

## Anti-patterns seen in the wild

- **Focus that can't be found** from 10 feet, or two competing highlights
  (focused cell + playing row + selected row all outlined at once).
- **Silent blank rows/tracks** for missing data — reads as a crash.
- **Window shifts that yank focus** or, conversely, focus that scrolls off-screen
  with no paging — both break the anchor-time contract.
- **Metadata-stuffed cells** (times+year+rating+episode in every tile) that make
  the grid unreadable and the focused surface redundant.
- **Guide/preview/fullscreen disagreement** about the current programme — the
  single fastest way to destroy trust in a guide (doc 08).

## Sources

- Roku — *TimeGrid* (classic): https://developer.roku.com/dev/docs/timegrid
- Roku — *TimeGrid (RSG SDK)*: https://developer.roku.com/dev/docs/rsg-sdk-timegrid
- Roku — *Measuring channel performance* (EPG launch beacons):
  https://developer.roku.com/dev/docs/measuring-channel-performance
- Alex Cozma — *3SS: Designing an EPG across seven platform types*:
  https://alex-cozma.com/case-studies/3ss
- Abhinav Agrawal — *Reimagining EPG for modern televisions* (practitioner case
  study, secondary): https://abhinavagr.medium.com/reimagining-epg-for-modern-televisions-19b0dd6830ee
- Related docs in this set: [01](01-focus-and-navigation.md) ·
  [02](02-legibility-layout-colour.md) · [03](03-epg-patterns.md) ·
  [04](04-playback-controls.md) · [05](05-performance-low-end-devices.md) ·
  [06](06-artwork-and-content-presentation.md) ·
  [11](11-layout-anatomy-across-platforms.md)
