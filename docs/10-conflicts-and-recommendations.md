# 10 — Conflicts, transfers, and the prioritised backlog

*Question: where do the sources disagree (or not apply to a browser/web app), and in
what order should anyone address the recommendations in docs 01–09?*


## Distilled guidance — do / don't

**Do**
- Resolve conflicts below explicitly for your target remotes/devices and write the choice down where builders will find it.
- Treat the strictest applicable budget as the target and the loosest as the floor.
- Prefer no-gate exits (Back/Esc always works immediately) over confirmation dialogs, except beside destructive actions.
- Transfer principles, not mechanisms: zones/bubbling/focus-memory, self-measured timings, app-owned HUDs, minimised typing, persist-and-restore, relative sizing.

**Don't**
- Don't copy platform-specific machinery verbatim (focus chains, signal beacons, reserved buttons, suspend-RAM resume, device floors, fixed design spaces) into a different runtime.
- Don't let the same key mean different things on adjacent screens without an on-screen cue.
- Don't gate progress on animation or dialogs; interaction must never wait for choreography.
- Don't treat certification thresholds written for streaming-scale services as requirements for small/local apps — extract the principle, not the mandate.

**Assumptions & limits**
- "Adopted" resolutions in this document are recommendations for browser/web TV apps; native platform apps should follow their own platform's binding rule where sources conflict.
- Fullscreen key conventions (OK=HUD vs play/pause, ←/→ scrub vs seek) have no universal answer — the correct choice depends on the remotes actually in users' hands.
- Overscan and scale-on-focus guidance is precautionary for legacy/dense contexts; verify on the worst target display rather than assuming modern panels comply.

## Known conflicts and adopted resolutions

1. **Video-start budget:** Roku philosophy ≤5 s vs certification ≤8 s
   (https://developer.roku.com/dev/docs/general-tv-ui-philosophy,
   https://developer.roku.com/dev/docs/certification). *Adopted:* 5 s target, 8 s floor.
2. **Animation:** ≥30 fps floor (philosophy) vs 60 fps / 16 ms render-thread budget
   (optimisation docs, https://developer.roku.com/dev/docs/optimization-techniques). *Adopted:* 60 fps engineering target,
   30 fps floor.
3. **OK in playback:** Roku prefers HUD reveal (play/pause acceptable alternative);
   Android TV uses Center = play/pause with ↑/↓ peek
   (https://developer.roku.com/dev/docs/remote-control-buttons,
   https://developer.android.com/training/tv/playback/controls). *Unresolved here —
   pick per target remotes and label the HUD accordingly* (doc 04).
4. **←/→ in playback:** Roku = thumbnail scrub; Android = ∓N s seek / hold-to-scrub.
   *Unresolved generically* — fullscreen ←/→ doing nothing conflicts with both.
5. **Exit confirmation:** Roku permits one confirmation before exiting home;
   Android TV forbids exit gating. *Adopted for browser apps:* Android model — no
   confirmation gates anywhere; Back/Esc always has an immediate, predictable effect.
6. **Overscan absolutism:** strict 5% everywhere vs modern panels largely complying
   (Android/Microsoft notes, see doc 02). *Adopted:* full-bleed
   media/backgrounds, safe-inset interactive/text regions (doc 02).
7. **Scale-on-focus vs dense grids:** Apple/Android scale focused items; in a fixed EPG
   grid that overlaps neighbours (Apple's own crowding warning). *Adopted:* outline/fill
   emphasis for tiles, scale only for chrome buttons (doc 01).

## Roku mechanisms that do not transfer literally

SceneGraph focus chains/`setFocus`, signal beacons, reserved Star-in-fullscreen,
system Options menus, voice keyboards, suspend-RAM instant resume, package-size limits,
the Express (Littlefield) device floor, and the 1920-unit design space are Roku-platform specifics
(https://developer.roku.com/dev/docs/remote-control-buttons;
https://developer.roku.com/dev/docs/certification). Transferable analogues:
virtual-focus zones with bubbling keys, self-measured timings, an app-owned fullscreen
HUD, minimise-typing sign-in, persist-and-restore state, bundle budgets, and
relative (vmin/%/clamp) sizing. Certification thresholds gated on streaming-hours
(bookmarking/voice/continue-watching mandates) don't apply to a self-hosted SPA; the
underlying principles (persist position, restore context, don't re-ask credentials) do.

## Consolidated backlog

### P0 — must fix for TV operation

| # | Item |
|---|---|
| 1 | One keyboard owner with focus zones + modal trapping; sync virtual/DOM focus; initial focus on most useful element |
| 2 | Back/Escape contract (fullscreen→guide, overlay→close+restore focus, guide→exit, no gates) |
| 3 | Persist session (token+user+serverUrl) so TV restart lands in guide |
| 4 | Focus visibility at 3 m (thicker ring, pressed state, distinct from live/playing states) |
| 5 | Text floors toward ~24–28px @1080p (trim content first), re-test at 720p |
| 6 | Safe-area chrome (~5% sides / ~3% top-bottom for interactive/text) |

### P1 — important TV-quality gaps

| # | Item |
|---|---|
| 7 | Travel keys (FF/REW/PageUpDown paging, Now jump) + decide wrap-vs-stop at ends |
| 8 | Fullscreen transport + options (play/pause, seek, instant-replay, audio/subs in HUD) |
| 9 | Measure (key→paint, tune→first-frame, EPG-ready), then de-tick the 1s full-tree render |
| 10 | Foreground plain-language errors with retry/fix; surface empty pools in guide |
| 11 | Restore context on relaunch (focus anchor, window shift, resume positions) |
| 12 | One focus story for mouse+remote (hover = footprint preview only) |

### P2 — polish and escape hatches

| # | Item |
|---|---|
| 13 | Phone-companion path for login/settings/slots (QR/deep-link) |
| 14 | Artwork landmark in focused panel (doc 06) |
| 15 | Reduced-motion + low-power fallbacks |
| 16 | Accelerators: channel-number entry, colour/menu-key shortcuts (always with visible equivalents) |

## Sources

- Roku — *UI philosophy*: https://developer.roku.com/dev/docs/general-tv-ui-philosophy
- Roku — *Remote control buttons*: https://developer.roku.com/dev/docs/remote-control-buttons
- Roku — *Certification* (thresholds):
  https://developer.roku.com/dev/docs/certification
- Roku — *Optimisation techniques* (60fps budget):
  https://developer.roku.com/dev/docs/optimization-techniques
- Android TV — *Playback controls* (Center=play/pause convention):
  https://developer.android.com/training/tv/playback/controls
- Android TV — *Navigation on TV* (no exit gating):
  https://developer.android.com/design/ui/tv/guides/foundations/navigation-on-tv
