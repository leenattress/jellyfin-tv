# 19 — Competitor EPG teardowns

*Question: stripped of branding, how do the guides people actually use — YouTube TV,
Plex, Jellyfin's Live TV, IPTV players — structure channels, time, focus, and details?*

Method note: text specifications and vendor documentation were read directly;
where screenshots were published they were inspected as images (see doc 11 for
home/player layouts). TiviMate-class IPTV players have no public design
documentation and no screenshot was obtained in this pass — claims about them
are deliberately absent rather than inferred.

## Distilled guidance — do / don't

**Do**

- Show *what's on now* without making users open the guide (recommended/now rows,
  previews) — most viewing decisions are made before the grid opens.
- Keep a focused-item header (title, time left, actions) visible while navigating
  the grid, so selection never requires a click to *learn* what is focused.
- Let playback continue (mini-player) while the guide is open; selecting a channel
  restores fullscreen.
- Offer both paths: a traditional grid for orientation *and* editorial rows
  (starting soon / on now / new tonight) for lean-back discovery.
- Make favourites/reordering a first-class guide feature — channel order is personal.

**Don't**

- Don't bury programme details behind a click when focus alone can show them.
- Don't force a single view: grid-only fails scanners, rows-only fails schedulers.
- Don't hide the guide behind playback teardown — opening the guide should not
  stop the show.
- Don't let guide data and playback disagree about what's on (doc 08 sync rule).

**Assumptions & limits**

- Competitor guides serve *real* broadcast/FAST catalogues with recordings and
  tuneable latency; a generated-schedule guide (ours) can skip recording/reminder
  machinery but inherits the navigation expectations.
- Several teardowns below are from vendor support documentation (behavioural
  spec), not screenshots — layout *behaviour* is asserted, pixel layout is not.

## YouTube TV Live Guide

From YouTube's own redesign announcement and its coverage
(https://blog.youtube/news-and-events/youtube-tv-live-guide-and-library/):

- **Compact grid** replacing the older spacious list: titles and times for what's
  playing now *and* upcoming shows visible together, so fewer scrolls are needed
  to take in the schedule.
- **Highlighted state at the top**: as you scroll, a highlighted detail area at the
  top of the live guide confirms the selected programme plus more info and
  duration — details on *focus*, not on click (the same separation as Roku's
  `programInfoComponentName`, doc 12).
- **Curated recommendations row at the top of Live** (suggested shows above the grid).
- **Side-panel shortcuts** (Add to Library, later Set Reminder) that act without
  navigating away from the guide — context actions beside focus, not a separate page.
- Later mobile redesigns (documented in coverage, secondary) keep channel icons on
  the left, programme time markers showing runtime/remaining, a prominent
  “Jump to live” button while browsing future times, and long-press preview with
  description + rating + slot
  (https://9to5google.com/2026/01/11/youtube-tv-live-guide-redesign-2/ — secondary;
  mobile variant, treat TV specifics cautiously).
- Design process note: changes were run as explicit hypotheses with iteration
  rounds and measured before rollout
  (https://blog.youtube/news-and-events/youtube-tv-live-guide-and-library/).

## Plex Live TV guide

From Plex's support documentation
(https://support.plex.tv/articles/225877387-program-guide/;
https://support.plex.tv/articles/navigating-the-big-screen-apps/):

- **Two views over the same data:** a traditional scrollable channel *grid*
  (timeline you can scroll forward/back, filter by day/time-of-day and HD-only,
  click a programme to expand details, then Watch or Record) **and** a
  *Recommended* view of editorial rows: Starting Soon, On Right Now, New Episodes
  Tonight, My Upcoming Shows, Upcoming Movies/Sports/News.
- **Guide doesn't stop playback:** opening the guide while watching continues
  playback in a mini-player (top-right on supported platforms); selecting any
  channel restores fullscreen.
- **Favourites with custom order** consolidated into one favourited-channels view.
- **Data plumbing is part of the UX:** tuner scan + lineup matching per postal code,
  manual channel mapping/unchecking, daily EPG refresh, XMLTV as a bring-your-own
  data source, and the explicit caveat that guide data may still be downloading
  while you browse — Plex normalises the loading state instead of hiding it.
- Search integrates guide items both in-guide (quick search scoped to guide
  content) and globally.

## Jellyfin Live TV (data model, not layout)

Jellyfin's own guide is a thin client over server-configured data — useful as the
data-quality reference implementation
(https://jellyfin.org/docs/general/server/live-tv/):

- Tuners: HDHomeRun (auto-detected) and M3U/IPTV playlists, plus plugins.
- Guide sources: Schedules Direct (paid, US/Canada) or XMLTV files/URLs; guide
  data must be **mapped** channel-by-channel to tuner channels.
- Operational status surface: per-tuner status, manual refresh buttons, periodic
  automatic refresh — the guide's correctness is an admin-visible, user-repairable
  property, not a silent assumption.

## IPTV players (TiviMate class)

No public design documentation or screenshot was verified in this pass, so no
layout claims are made here. Known only from the category's general shape in
secondary coverage: dense grids, group rails, multi-view — treat any specific
claim about these apps as **unresearched** until a screenshot pass is done.

## Cross-teardown synthesis

| Concern | Roku TimeGrid | YouTube TV | Plex |
|---|---|---|---|
| Primary view | Grid only | Grid + recommendations | Grid **and** Recommended rows |
| Details on focus | Dedicated info component | Highlighted header at top | Expanding detail on select + preplay |
| Playback while browsing | Overlay dismisses guide | Picture-in-picture test variants (secondary reports) | Mini-player continues; select channel → fullscreen |
| Past/unloaded | Past screen + loading feedback | Jump-to-live affordance | Still-downloading state is normal |
| Personalisation | (platform profiles, doc 18) | Recommendations, library | Favourites order, my-shows rows |

The convergence: **grid for orientation, editorial rows for decisions, details on
focus, playback never stops for browsing.** Every mature guide inspected keeps
all four.

## Sources

- YouTube Blog — *How we redesigned YouTube TV's Live Guide and Library* (2023):
  https://blog.youtube/news-and-events/youtube-tv-live-guide-and-library/
- 9to5Google — *YouTube TV rolls out Live Guide redesign* (2026, secondary):
  https://9to5google.com/2026/01/11/youtube-tv-live-guide-redesign-2/
- Plex Support — *Program Guide*: https://support.plex.tv/articles/225877387-program-guide/
- Plex Support — *Navigating the Big Screen Apps* (mini-player behaviour):
  https://support.plex.tv/articles/navigating-the-big-screen-apps/
- Plex Support — *Live TV & DVR setup* (mapping, refresh):
  https://support.plex.tv/articles/225877347-live-tv-dvr/
- Plex Support — *Using XMLTV for guide data*:
  https://support.plex.tv/articles/using-an-xmltv-guide/
- Jellyfin — *Live Broadcast* (tuners, guide sources, mapping, refresh):
  https://jellyfin.org/docs/general/server/live-tv/
- Related docs: [03](03-epg-patterns.md) · [11](11-layout-anatomy-across-platforms.md) ·
  [12](12-epg-design.md)
