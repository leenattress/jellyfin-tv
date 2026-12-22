# 03 — EPG patterns: guides that survive real schedules

*Question: what do production electronic program guides do about the time axis, the
channel axis, focus while scrolling, long programmes, missing data, and day boundaries?*


## Distilled guidance — do / don't

**Do**
- Model the guide as channels × time, with current/past/future programme states visually distinct.
- Keep tile identity readable when clipped by the window edge (long programmes), and design for missing, very short, very long, and off-air schedules as normal cases.
- Give long-range travel a first-class path (day/time jump or search), not just stepping.
- Choose one scrolling doctrine — window follows focus, or focus stays while content scrolls — and document it.

**Don't**
- Don't let selection semantics surprise: decide what selecting past/current/future programmes does, and keep it consistent.
- Don't conflate missing data ("no data") with scheduled dead air ("off air").
- Don't preserve density by shrinking targets or text below legibility floors; reduce visible rows/hours instead.
- Don't auto-load unbounded future data while scrolling; bound the data window explicitly.

**Assumptions & limits**
- Assumes a linear, schedule-shaped catalogue (channels with start/duration); on-demand libraries without schedules need different organisation (doc 09).
- Explicit day/page controls trade smoothness for predictable performance — right for weak hardware and generated schedules, less so for fully server-paged guides.
- Selection semantics in sources vary (play vs details for future items); there is no universal rule — pick one and label it.

## The shared mental model

- Every multi-platform EPG study lands on the same stable model: channels, a time-based
  schedule, programme cards, and explicit current/past/future states — shared logic,
  platform-specifics only in interaction/presentation
  (https://alex-cozma.com/case-studies/3ss — 3SS EPG shipped for Elisa/Allente/TCC across
  iOS, Android, web, Smart TV, Android TV, Apple TV, set-top box).
- Directional roles are fixed: ←/→ traverse *time within a channel*, ↑/↓ traverse
  *channels*, focus follows the active element (visual priority moves with focus —
  there is no permanently “primary” styled button on TV)
  (https://alex-cozma.com/case-studies/3ss).
- Selection semantics by temporal state: selecting a *currently available* programme
  starts playback; selecting a **past or future** programme opens its details instead
  of playing (same source). (Some guides instead tune future programmes from their start — a chosen semantic, see below.)
- Airtel Xstream's EPG redesign (practitioner case study) converged on the same
  choreography from the other direction: keep the focus area stationary while the
  schedule content changes around it; hide information areas the user doesn't need for
  the current decision; details live behind the remote's Menu button, Back returns —
  no on-screen CTA needed because remote actions *are* the affordance
  (https://abhinavagr.medium.com/reimagining-epg-for-modern-televisions-19b0dd6830ee —
  secondary case-study account, treat interaction claims as practitioner report, not platform spec).
- That case also iterated minimal → information-heavy → hybrid: the shipped compromise
  surfaces only essential info upfront and reveals detail on demand
  (https://abhinavagr.medium.com/reimagining-epg-for-modern-televisions-19b0dd6830ee).

## Designing for unreliable schedule data

- Real programmes are not uniform blocks: minutes-long, hours-long, off-air overnight,
  missing, or locked. The 3SS design treats this as *core component behaviour*: long
  programmes must not lose their title as they scroll out of the viewport (identity must
  survive clipping), hands-off-current vs past/future vs locked vs missing states are
  distinct, and channels without overnight broadcasts must remain understandable
  (https://alex-cozma.com/case-studies/3ss).
  - Our title-only tiles recompute on every render, but a tile wider than the window
    shows its start-clipped title fine; a tile *narrower* than its `min-width` can
    overflow its true duration — the inverse failure, worth a look.
- Day boundaries are a deliberate performance decision, not an accident: 3SS rejected
  continuous auto-loading across days (smoother, but data-expensive on low-end) in
  favour of explicit Previous/Next Day controls, accepting the extra press
  (https://alex-cozma.com/case-studies/3ss). Our equivalent: fixed window + paging is
  the same trade, made implicitly.
- Density is a platform variable, not a constant: the mobile variant *reduced visible
  channels* rather than shrinking touch targets below accessibility floors
  (https://alex-cozma.com/case-studies/3ss). TV density is bounded by legibility
  (doc 02), not by how much schedule theoretically fits.
- Their process note is itself a lesson: design QA was done on physical TVs with a
  capture card and remote at living-room distance; desktop mockups missed focus
  visibility and scale problems (https://alex-cozma.com/case-studies/3ss).

## Roku TimeGrid patterns (from the combined research)

See the sources below for the full treatment: programme cells sized by
start+duration with title-only contents, a now bar with auto-scroll
(`minimumNowBarOffset`), past-time screen, gap/no-data placeholders, loading feedback,
jump/animate-to-channel/time. Two transferable ideas from it:
titles-in-cells + details-on-focus, and gap/no-data placeholders.

## Applying this

1. **Pin down selection semantics by temporal state.** Decide explicitly what
   selecting a past, current, and future programme does (play from start, play live,
   open details) and keep it consistent; platform guides typically play only current
   programmes and open details for the rest.
2. **Protect programme identity at the edges.** Long programmes clipped by the window
   must keep a visible title; short programmes must not overflow their true duration.
   Test both extremes.
3. **Keep missing-data and dead-air visually distinct.** “No data” (source has no
   schedule) and “off air” (schedule gap) are different facts; conflating them misleads.
4. **Provide long-range travel.** Window paging handles minutes; day-level jumps,
   jump-to-time, or search handle evenings. Pure stepping does not scale.
5. **Choose one scrolling doctrine.** Either the window follows focus, or focus stays
   stationary while content scrolls beneath it. Both are legitimate; mixing them
   accidentally is not. Document the choice where maintainers will find it.

## Sources

- Alex Cozma — *3SS: Designing an EPG across seven platform types* (case study):
  https://alex-cozma.com/case-studies/3ss
- Abhinav Agrawal — *Reimagining EPG for modern televisions* (Medium, practitioner case study, secondary):
  https://abhinavagr.medium.com/reimagining-epg-for-modern-televisions-19b0dd6830ee
- Roku TimeGrid documentation (multiple variants) and synthesis: the sources below,
  https://developer.roku.com/dev/docs/rsg-sdk-timegrid
- Smashing Magazine — *Designing For TV (Part 2)* (shelves/grid layouts):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
