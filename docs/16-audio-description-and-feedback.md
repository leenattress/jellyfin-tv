# 16 - Audio description and feedback

*Question: what is audio description as a user experience (not just a compliance
checkbox), and what do non-visual feedback channels - sound cues, haptics - do to
TV navigation?*

## Distilled guidance - do / don't

**Do**

- Treat audio description (AD) as a first-class audio track: a narrated description of
  key visual elements, inserted into natural pauses in dialogue - selectable like any
  other audio track, honouring the user's system AD preference.
- Pass AD through untouched when the source provides it; never let another use of the
  secondary-audio channel silently displace it.
- Label tracks by language at minimum (menus show language when descriptions are absent).
- Use sound/haptic feedback sparingly and consistently: confirm selections, signal
  traversal, and attention events - with an off switch and intensity restraint.
- Make every sound/haptic cue redundant: it must never be the *only* carrier of
  information (pair with visible state).

**Don't**

- Don't bury AD/caption toggles behind browse-screen settings; they belong in the
  playback options surface (doc 04).
- Don't let UI sounds talk over programme audio or screen-reader announcements.
- Don't use constant/vibrating feedback for routine navigation - overuse annoys and
  desensitises.
- Don't assume AD exists: surface "no description available" honestly where the
  catalogue lacks it, rather than silence that reads as a bug.

**Assumptions & limits**

- AD availability is a content/rights property: many catalogues simply lack described
  versions. The UI obligation is pass-through, discoverability, and preference-honouring,
  not creation.
- Regulatory hour quotas (below) bind specific broadcasters/distributors in specific
  markets; they are evidence of mainstreaming, not requirements for every app.
- Haptics apply to gamepads/phone companions, not TV remotes (no actuators) - the
  transferable part is cue restraint and redundancy, not vibration itself.

## What audio description is (and isn't)

- Definition (FCC): “audio-narrated descriptions of a television program's key visual
  elements… inserted into natural pauses in the program's dialogue,” making programming
  accessible to blind and visually impaired viewers
  (https://www.fcc.gov/consumers/guides/audio-description;
  regulation text: https://www.ecfr.gov/current/title-47/chapter-I/subchapter-C/part-79/subpart-A/section-79.3).
- It is a *track*, not a mode: in Android TV (API 33+) the system exposes a single
  user preference (`isAudioDescriptionRequested()`) with a change listener, so apps
  should query at player init and react live when the user flips it
  (https://developer.android.com/training/tv/accessibility).
- Pass-through is the regulatory norm: broadcasters and distributors must pass AD
  through when provided (unless the secondary-audio technology is used for another
  programme-related purpose), and once a programme airs described, later airings on
  the same outlet must keep it
  (https://www.ecfr.gov/current/title-47/chapter-I/subchapter-C/part-79/subpart-A/section-79.3).
- Scale of the mandate (US, for context on mainstreaming): covered broadcasters and
  large distributors owe 87.5 described hours per quarter (50 prime-time/children's +
  37.5 other), expanding DMA-by-DMA through 2035
  (https://www.fcc.gov/consumers/guides/audio-description). The design takeaway is
  that AD availability will keep growing - interfaces should assume the track exists
  and make it findable, not treat it as exotic.

## Captions modes worth knowing

- Roku TVs expose caption modes **On / Off / On-instant-replay / On-mute**; captions
  must stay in sync with audio for VOD and follow global user preferences - apps need
  not build their own caption-settings UI if they honour global state
  (https://developer.roku.com/dev/docs/closed-caption, summarised in `../RESEARCH.md` §8).
- Android TV centralises the same idea: enable, preferred language, custom style, and
  an "Easy Reader" simplified-caption variant, with live change listeners apps should
  adopt (https://developer.android.com/training/tv/accessibility/system-caption-settings).

## Sound and haptic feedback in navigation

- Console guidance treats audio feedback as a navigation aid: sound effects to confirm
  selections and signal menu traversal, precisely because pointer/touch feedback is
  absent (https://create.roblox.com/docs/production/publishing/console-guidelines).
- Haptics (where hardware exists) follow the same restraint rules: use for dramatic
  events, attention signals, and UI notifications (scroll-end, disabled activation);
  vary intensity/position/radius by meaning; avoid overuse - constant vibration
  becomes unpleasant and uninformative (same source).
- Screen-reader playback testing adds the collision rule: announcements and UI sounds
  must not talk over programme audio or each other; pause/resume/seek should announce
  state and timestamps (doc 15;
  https://developer.android.com/training/tv/accessibility/talkback).

## Applying this

1. **Track selection is one system:** audio, subtitles, and AD live together in the
   fullscreen options surface (doc 04), defaulting from system/per-user preferences
   and remembering language choices (doc 08).
2. **Honour system preferences live:** if the platform/browser/user flips AD or caption
   settings mid-session, playback adopts them without restarting the stream where possible.
3. **Pass through, don't duplicate:** if the source stream carries AD/captions,
   expose them; don't build parallel caption settings that fight the global ones.
4. **UI feedback budget:** at most one subtle cue per confirmed action (select,
   focus-arrival on long moves, error), none per routine step; always paired with a
   visible state change; always honour an off switch.
5. **Honest absence:** items without AD/captions say so in the track menu
   ("No description available") instead of omitting the option silently.

## Sources

- FCC - *Consumer Guide: Audio Description*:
  https://www.fcc.gov/consumers/guides/audio-description
- eCFR - *47 CFR §79.3 Audio description of video programming*:
  https://www.ecfr.gov/current/title-47/chapter-I/subchapter-C/part-79/subpart-A/section-79.3
- Android Developers - *Accessibility best practices for Android TV* (AD preference API):
  https://developer.android.com/training/tv/accessibility
- Android Developers - *Adopt system caption settings* (incl. Easy Reader):
  https://developer.android.com/training/tv/accessibility/system-caption-settings
- Android Developers - *TalkBack evaluation* (announcement/playback interaction):
  https://developer.android.com/training/tv/accessibility/talkback
- Roku - *Closed caption* (caption modes, track descriptions):
  https://developer.roku.com/dev/docs/closed-caption
- Roblox Creator Hub - *Console development guidelines* (haptics, audio feedback):
  https://create.roblox.com/docs/production/publishing/console-guidelines
- Related docs: [04](04-playback-controls.md) · [08](08-errors-loading-sign-in-settings.md) ·
  [15](15-accessibility-beyond-focus.md)
