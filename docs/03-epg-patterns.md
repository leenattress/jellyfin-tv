# 03 — EPG patterns: guides that survive real schedules

*Question: what do production electronic program guides do about the time axis, the
channel axis, focus while scrolling, long programmes, missing data, and day boundaries?*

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
  of playing (same source). (Our current behaviour tunes future programmes from their
  start — a deliberate divergence to revisit, see below.)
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

See `the combined report (git history d39dbc5)` §7 for the full treatment: programme cells sized by
start+duration with title-only contents, a now bar with auto-scroll
(`minimumNowBarOffset`), past-time screen, gap/no-data placeholders, loading feedback,
jump/animate-to-channel/time. The two ideas this app already adopted from it:
titles-in-cells + details-on-focus, and gap/no-data placeholders.

## So what for jellyfin-tv

**Already aligned:** channel × time matrix, anchor-time vertical movement, title-only
tiles, off-air/no-data placeholders, explicit window paging instead of infinite scroll.

**Gaps exposed by these sources:**

1. **Future-programme selection:** 3SS opens details for past/future, plays only current.
   Ours tunes future programmes from their start (catch-up behaviour). Either is
   defensible for our generated schedule, but it should be a *chosen*, documented
   semantic — and the FocusedPanel already provides the details view, so Enter-on-future
   = play-from-start vs details-first is a real product decision to pin down.
2. **Long-programme identity:** with title-only tiles clipped at window edges, a
   programme spanning the whole window shows only its title start — fine — but a
   programme whose tile is partially scrolled keeps its title anchored at its clipped
   left edge in ours; verify no tile loses its label when window-shifted mid-programme.
3. **Off-air semantics conflation:** our “off air” gap tiles mean *schedule dead air in
   our generated lineup*, while platforms use no-data placeholders for *missing EPG
   data*. Empty-pool rows show “No data”. Keeping the two concepts visually distinct is
   correct; keeping both texts at legible sizes (doc 02) is the remaining work.
4. **Day-scale travel:** paging is ±30min auto / ±1h·±3h footer buttons. Long-range
   travel (“tomorrow evening”) is many presses — 3SS's explicit day controls and Roku's
   jump-to-time both suggest a deliberate long-range mechanism (day jump, time jump, or
   search) rather than more stepping.
5. **Focus stays, content moves:** Airtel's “keep focus area the same while information
   changes” is the opposite of our window-paging-to-follow-focus. Both are legitimate;
   mixing them unintentionally is not. Ours currently pages the window under a stationary
   focus anchor — document that as the chosen model.

## Sources

- Alex Cozma — *3SS: Designing an EPG across seven platform types* (case study):
  https://alex-cozma.com/case-studies/3ss
- Abhinav Agrawal — *Reimagining EPG for modern televisions* (Medium, practitioner case study, secondary):
  https://abhinavagr.medium.com/reimagining-epg-for-modern-televisions-19b0dd6830ee
- Roku TimeGrid documentation (multiple variants) and synthesis: `the combined report (git history d39dbc5)` §7,
  https://developer.roku.com/dev/docs/rsg-sdk-timegrid
- Smashing Magazine — *Designing For TV (Part 2)* (shelves/grid layouts):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
