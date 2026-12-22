# 10 — Conflicts, transfers, and the prioritised backlog

*Question: where do the sources disagree (or not apply to a browser SPA), and what —
in what order — should this app actually do about everything in `the combined report (git history d39dbc5)`
and docs 01–09?*

Synthesis of `the combined report (git history d39dbc5)` §§12–14, re-checked against the code on 2026-12-22
(several items have since been implemented; statuses updated accordingly).

## Known conflicts and adopted resolutions

1. **Video-start budget:** Roku philosophy ≤5 s vs certification ≤8 s
   (https://developer.roku.com/dev/docs/general-tv-ui-philosophy,
   https://developer.roku.com/dev/docs/certification). *Adopted:* 5 s target, 8 s floor.
2. **Animation:** ≥30 fps floor (philosophy) vs 60 fps / 16 ms render-thread budget
   (optimisation docs, via `the combined report (git history d39dbc5)` §12). *Adopted:* 60 fps engineering target,
   30 fps floor.
3. **OK in playback:** Roku prefers HUD reveal (play/pause acceptable alternative);
   Android TV uses Center = play/pause with ↑/↓ peek
   (https://developer.roku.com/dev/docs/remote-control-buttons,
   https://developer.android.com/training/tv/playback/controls). *Unresolved here —
   pick per target remotes and label the HUD accordingly* (doc 04).
4. **←/→ in playback:** Roku = thumbnail scrub; Android = ∓N s seek / hold-to-scrub.
   *Unresolved here* — our fullscreen ←/→ currently do nothing, which conflicts with both.
5. **Exit confirmation:** Roku permits one confirmation before exiting home;
   Android TV forbids exit gating. *Adopted for this SPA:* Android model — no
   confirmation gates anywhere; Back/Esc always has an immediate, predictable effect.
6. **Overscan absolutism:** strict 5% everywhere vs modern panels largely complying
   (Android/Microsoft notes, `the combined report (git history d39dbc5)` §5). *Adopted:* full-bleed
   media/backgrounds, safe-inset interactive/text regions (doc 02).
7. **Scale-on-focus vs dense grids:** Apple/Android scale focused items; in a fixed EPG
   grid that overlaps neighbours (Apple's own crowding warning). *Adopted:* outline/fill
   emphasis for tiles, scale only for chrome buttons (doc 01).

## Roku mechanisms that do not transfer literally

SceneGraph focus chains/`setFocus`, signal beacons, reserved Star-in-fullscreen,
system Options menus, voice keyboards, suspend-RAM instant resume, package-size limits,
the Express (Littlefield) device floor, and the 1920-unit design space are Roku-platform specifics
(https://developer.roku.com/dev/docs/remote-control-buttons;
https://developer.roku.com/dev/docs/certification). Transferable analogues used here:
virtual-focus zones with bubbling keys, self-measured timings, an app-owned fullscreen
HUD, minimise-typing sign-in, persist-and-restore state, bundle budgets, and
relative (vmin/%/clamp) sizing. Certification thresholds gated on streaming-hours
(bookmarking/voice/continue-watching mandates) don't apply to a self-hosted SPA; the
underlying principles (persist position, restore context, don't re-ask credentials) do.

## Consolidated backlog (status as of 2026-12-22)

### P0 — must fix for TV operation

| # | Item | Status |
|---|---|---|
| 1 | One keyboard owner with focus zones + modal trapping; sync virtual/DOM focus; initial focus on most useful element | **Open** — guide still captures arrows app-wide; Settings/Slots leak to grid behind |
| 2 | Back/Escape contract (fullscreen→guide, overlay→close+restore focus, guide→exit, no gates) | **Open** — only MoreInfo handles Escape |
| 3 | Persist session (token+user+serverUrl) so TV restart lands in guide | **Open** — verified: only `serverUrl` persists (`src/App.jsx`) |
| 4 | Focus visibility at 3 m (thicker ring, pressed state, distinct from live/playing states) | **Open** — focused tile outline still 2px |
| 5 | Text floors toward ~24–28px @1080p (trim content first), re-test at 720p | **Open** |
| 6 | Safe-area chrome (~5% sides / ~3% top-bottom for interactive/text) | **Open** — shell padding still `clamp(6px,1.2vmin,14px)` |

### P1 — important TV-quality gaps

| # | Item | Status |
|---|---|---|
| 7 | Travel keys (FF/REW/PageUpDown paging, Now jump) + decide wrap-vs-stop at ends | **Partial** — ←/→ programme stepping + window paging exist; no FF/REW mapping, footer paging still mouse-only |
| 8 | Fullscreen transport + options (play/pause, seek, instant-replay, audio/subs in HUD) | **Open** — selectors still preview-only |
| 9 | Measure (key→paint, tune→first-frame, EPG-ready), then de-tick the 1s full-tree render | **Open** |
| 10 | Foreground plain-language errors with retry/fix; surface empty pools in guide | **Partial** — editor-side empty-pool warnings exist; errors still footer-whispered |
| 11 | Restore context on relaunch (focus anchor, window shift, resume positions) | **Partial** — last channel persists; anchor/window/positions don't |
| 12 | One focus story for mouse+remote (hover = footprint preview only) | **Partial** — panel falls back to keyboard focus, DOM/virtual focus can still diverge |

### P2 — polish and escape hatches

| # | Item | Status |
|---|---|---|
| 13 | Phone-companion path for login/settings/slots (QR/deep-link) | Open |
| 14 | Artwork landmark in focused panel (doc 06) | Open |
| 15 | Reduced-motion + low-power fallbacks | Open (`prefers-reduced-motion` unreliable on TVs — default to calm) |
| 16 | Accelerators: channel-number entry, colour/menu-key shortcuts (always with visible equivalents) | Open |

### Done since the original report

Cell-level focus model with anchor-time row movement, rail zone, window paging,
now-line auto-page, past screen, title-only cells + focused panel, off-air/no-data
placeholders, lazy chunks, `no-store` entry point — see `the combined report (git history d39dbc5)` §13
“Already aligned” and git history.

## Sources

- Roku — *UI philosophy*: https://developer.roku.com/dev/docs/general-tv-ui-philosophy
- Roku — *Remote control buttons*: https://developer.roku.com/dev/docs/remote-control-buttons
- Roku — *Certification* (thresholds summarised in `the combined report (git history d39dbc5)` §12):
  https://developer.roku.com/dev/docs/certification
- Roku — *Optimisation techniques* (60fps budget, via `the combined report (git history d39dbc5)` §12):
  https://developer.roku.com/dev/docs/optimization-techniques
- Android TV — *Playback controls* (Center=play/pause convention):
  https://developer.android.com/training/tv/playback/controls
- Android TV — *Navigation on TV* (no exit gating):
  https://developer.android.com/design/ui/tv/guides/foundations/navigation-on-tv
- Synthesis base: `the combined report (git history d39dbc5)` §§12–14 (statuses re-verified 2026-12-22).
