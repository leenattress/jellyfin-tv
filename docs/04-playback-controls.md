# 04 - Playback controls: transport, HUDs, and options in fullscreen

*Question: when video is actually playing on a TV, what controls must exist, which
buttons do what, and where do audio/subtitle options live?*


## Distilled guidance - do / don't

**Do**
- Provide on-screen transport whenever video plays: play/pause, seek/skip, progress with time readout, and prev/next where a list exists.
- Put audio-track and subtitle choices in the fullscreen options/HUD surface (auto-dismissing, ~5 s), defaulting from remembered language preferences.
- Let any remote input recall the HUD, focused on the corresponding control; pressing a transport key while controls are hidden shows them.
- Offer instant-replay/skip-back (~10–25 s) and honour global caption/audio preferences.

**Don't**
- Don't leave fullscreen without pause/seek - a remote with only a play/pause key still needs on-screen everything else.
- Don't hide track selection only on a browse screen; playback is where it's needed.
- Don't trap the user: any keypress on an idle HUD returns to clean playback.
- Don't offer scrubbing for live content that cannot actually be seeked.

**Assumptions & limits**
- Skip/seek magnitudes (±10 s etc.) are conventions, not laws; live vs on-demand changes what's legal to offer.
- OK-button meaning conflicts across platforms (HUD vs play/pause) - pick per target remotes and label it on the HUD (doc 10).
- Autoplay previews must respect platform autoplay-off settings; muted-only is the safe browser subset.

## Platform-mandated basics (Samsung's checklist is the strictest public spec)

- On-screen playback controls **must** be provided, and every on-screen button must be
  selectable with the 4-way pad + SELECT; all remote playback buttons must work
  (checklist Player items 3.1–3.3, https://developer.samsung.com/smarttv/design/ux-checklist.html).
- Behavioural contract (https://developer.samsung.com/smarttv/design/media-player.html):
  - PLAY/PAUSE toggles play/pause; pressing it shows the controls and *focuses the
    play/pause button*.
  - With controls hidden: LEFT/RIGHT skip ∓10s and simultaneously show controls with
    **focus on the progress bar**; SELECT or ↑/↓ shows controls focused on play/pause.
  - With controls shown: LEFT/RIGHT move between control items, SELECT activates.
  - Controls **disappear 5 seconds** after interaction stops; any remote input re-shows
    them with the corresponding button focused.
  - Prev/next-video buttons are dimmed (visibly unavailable) when no previous/next exists.
- LG's mandatory/recommended rules converge: selectable UI must work via 4-way keys
  *and* screen cursor; every selectable object must always show a selection effect;
  playback must be controllable by d-pad, cursor, **and** on-screen menu; play and
  pause buttons should each do one thing if both exist
  (https://webostv.developer.lge.com/distribute/app-self-checklist).

## Survey of conventions (Roku remote guidance)

From Roku's remote-control documentation (synthesised in the sources below; primary:
https://developer.roku.com/dev/docs/remote-control-buttons):

- **OK during playback** should reveal a HUD with video-relevant info/actions that
  dismisses on timeout or Back (alternative accepted convention: OK toggles play/pause
  - pick one, don't drift).
- **Star/Options during fullscreen** reveals the system-style options menu - closed
  captions and **audio tracks live there**, i.e. track choice is a fullscreen,
  in-playback surface, not a browse-screen surface.
- **←/→ during playback** = trick-mode scrubbing (single press = step, hold = scroll
  through keyframes, OK/Play resumes from the scrub position).
- **Instant replay** rewinds 10–25s, with captions forced on for the replay segment -
  the design acknowledges users reach for the remote *after* missing the line.
- **↑/↓ during playback** in playlist apps = previous/next item (fullscreen
  channel-surfing is this pattern, applied to channels).
- **Back during playback** exits to the referring screen; from home, Back must always
  offer an exit path.

## Scrubbers, progress, and live exceptions

- The progress bar's interactive element is the *scrubber knob*, not the bar; play/pause
  glyphs (▶/❚❚) remain the universal transport vocabulary across players
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- Live content without DVR gets **no scrubber** - seek affordances are VOD-only
  (same source). Our generated "live" programmes are effectively DVR-less linear TV
  with seekable VOD under the hood; decide per-mode whether seeking is offered.
- Netflix's TV player is the minimalist pole (pause, back, subtitles, skip, progress);
  YouTube TV's is maximalist (speed, quality, reactions, related content in-player)
  (same source). The pattern: in-player surface stays sparse; depth lives behind
  focus/engagement, not permanently visible controls.
- Long-press is a second channel on every button: hold ←/→ to accelerate seeking,
  hold OK for a contextual menu
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- YouTube's scrubbing state is the elegant example of contextual remapping: while
  scrubbing, everything else fades and ↑ exits scrubbing into chapter browsing -
  *more UI only when necessary*
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- BBC GEL's video-controls component standard (from its component index,
  https://bbc.github.io/gel/): custom HTML5 video must be accessible and intuitive -
  controls keyboard-operable, states announced; their focus guidance (doc 01) applies
  to the control bar as to any UI.

## Autoplay, bookmarks, captions: the fine print

- **Autoplay previews are legitimate but conditional.** Roku permits autoplay in app
  launch, browsing/EPG previews, and details screens - but apps must honour the OS
  autoplay-off accessibility switch: if the user disabled autoplay video, never start
  playback until they navigate to and explicitly start it (cert-effective Oct 2024)
  (https://developer.roku.com/dev/docs/autoplay). Browser analogue: muted-only autoplay
  is the safe subset; unmuted autoplay before a user gesture is unreliable
  (doc 10 below).
- **Bookmarks/resume are mandated at scale, principled at ours.** Roku cert §4.10: VOD
  >15 min must save playback position ≥30 days, server-side every ~30 s (so resume works
  cross-device) or locally if single-device
  (https://developer.roku.com/dev/docs/bookmarking). Instant Resume guidance: live
  resumes at the current live point (~1 s); for VOD prefer landing on a details screen
  offering resume-at-bookmark *or* play-from-start - blindly resuming mid-video “may
  lack context” (https://developer.roku.com/dev/docs/instant-resume). State persistence
  is also cert §4.1: updates must not force re-login/re-link (doc 08).
- **Trick play needs a visual.** Scene thumbnails during trick play are required for
  VOD >15 min (cert §4.7); without thumbnails, fall back to progress bar + numeric
  timestamp (https://developer.roku.com/dev/docs/trick-mode).
- **Captions modes (Roku TVs):** On / Off / On-instant-replay / On-mute; captions must
  sync with audio for VOD and follow global user preferences - apps need not build
  their own caption-settings UI if they honour global state; track descriptions must
  at minimum name the language, since menus show language when description is omitted
  (https://developer.roku.com/dev/docs/closed-caption).
- **Keys beyond the D-pad:** dedicated MediaPlayPause/Play/Pause keys are distinct from
  Enter/OK on many remotes and browsers (`MediaPlayPause` media-key events); treat them
  as first-class transport input, not as Select (see doc 10 backlog item 8).
- Microsoft's transport note: prefer **double-row** transport controls (slider row
  separate from buttons row) over a compact single row for gamepad navigation
  (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv,
  summarised in the sources below).

## Applying this

Recommended fullscreen key contract (adapt symbols to the remote):

- **OK/Enter:** toggle the HUD (progress, time remaining, audio/subtitle selection,
  programme info); HUD auto-dismisses after ~5 s of no input to clean video, any key
  press recalls it.
- **Play/Pause (and media keys):** toggle pause; showing the HUD is optional, pausing
  is the primary meaning.
- **←/→:** seek ∓10 s (hold to accelerate scrubbing, with a visible position/time
  readout); on live.linear content without recording, seek must be clamped or absent.
- **↑/↓:** previous/next channel or item where a playlist/channel list exists.
- **Back/Esc:** exit fullscreen to the guide; close HUD/panels first if open.
- **Audio/subtitle selection lives in the fullscreen HUD** (the Star/options-menu
  convention), defaulting from remembered language preferences - a browse-screen-only
  selector is unreachable exactly when it matters.

Keep the on-screen surface sparse: one progress row + transport cluster + track
selectors, everything else behind focus.

## Sources

- Samsung Developer - *Media Player* (control behaviour spec):
  https://developer.samsung.com/smarttv/design/media-player.html
- Samsung Developer - *UX Checklist* (Player items 3.1–3.3):
  https://developer.samsung.com/smarttv/design/ux-checklist.html
- LG webOS TV - *App Self Checklist* (mandatory navigation/selection-effect items;
  playback OSD recommendations):
  https://webostv.developer.lge.com/distribute/app-self-checklist
- Roku - *Remote control buttons* (OK/HUD, Star options, trick play, instant replay):
  https://developer.roku.com/dev/docs/remote-control-buttons
- Smashing Magazine - *Designing For TV (Part 2)* (progress bars, scrubber focus,
  long-press, context remapping):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
- BBC GEL - component index (Video controls): https://bbc.github.io/gel/
- Fullscreen-gap synthesis: the sources below.
