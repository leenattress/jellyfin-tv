# 15 — Accessibility beyond focus

*Question: beyond "focus must be visible", what do platform guidelines require for
people who navigate by screen reader, captions, enlarged text, or switch input —
and how do you test for it from the couch?*

## Distilled guidance — do / don't

**Do**

- Make every focused element meaningfully labelled and announced (screen readers
  announce *all* on-screen text for focused items — unlabeled nodes and raw IDs are defects).
- Honour system text scaling: layouts must rearrange and still fit at larger scales;
  never truncate with fixed-size containers that clip enlarged text.
- Honour system caption preferences (enabled, language, style, simplified "easy reader"
  variants) instead of inventing a parallel caption-settings UI.
- Pair colour with shape/border for state (colour-vision deficiency affects ~8% of men).
- Test the way Android prescribes: eyes-free evaluation with TalkBack/VoiceOver-class
  screen readers, navigating every page end-to-end and back.

**Don't**

- Don't let virtual (custom) focus and DOM/screen-reader focus diverge — the announced
  focus must be the visible focus (doc 01).
- Don't autoplay media that a screen-reader user cannot pause/stop.
- Don't use positive `tabindex`, visual reordering that contradicts source order, or
  mouse-only affordances (hover reveals, drag) for anything essential.
- Don't trap keyboard users in dialogs without an exit; make background content
  inert instead of confining tab order (BBC GEL).
- Don't treat accessibility as a settings-page checkbox — it changes navigation,
  announcements, scaling, and playback simultaneously.

**Assumptions & limits**

- Screen-reader behaviour is platform-specific (TalkBack vs VoiceOver vs TV-browser
  AT); label/announcement testing must happen on the actual target platform.
- Text scaling ranges vary (system font-scale settings, browser zoom); the
  requirement is graceful rearrangement, not pixel-identical layouts at every scale.
- Captions ≠ subtitles ≠ audio description: three distinct tracks with distinct
  conventions (docs 04, 16).

## Screen readers: evaluation is a procedure, not a vibe

Android's TalkBack evaluation guide is the most concrete public protocol
(https://developer.android.com/training/tv/accessibility/talkback):

- Do the first pass **without looking at the screen**: landing page, login (including
  code-based sign-in paths), every menu, settings.
- At every step ask: is each key element reachable and clickable by remote? Is focus
  meaningfully labelled (“unlabeled” and raw ID strings like “item 08328492qw” are
  called out as defects)? Is *all* on-screen text announced? Do interactions produce
  expected results, and does Back return to the previous screen?
- Row-specific checks: row headings announced; every item in a focused row announced
  (e.g. every movie title in a movie row).
- Playback checks: media controls labelled and operable under TalkBack; announcements
  must not collide with programme audio; pause/resume and seek produce timestamp/
  speed announcements; toggles announce current state + action ("currently on",
  "off — press to turn on").
- Autoplay warning: automatic playback (trailers/previews) is disruptive for vision-
  impaired users; it must be pausable/stoppable — echoing WCAG guidance (same source).
- Voice input interacts with screen readers (announcements being picked up as voice
  queries) — test spell/search-by-voice with TalkBack on (same source).

## Text scaling and reflow

- Respect the user's text-scale preference: use wrap-content/sizing that grows,
  rearrange components as dimensions change, ensure everything still fits on screen
  at larger scales, and check the platform font-scale value in custom views
  (https://developer.android.com/training/tv/accessibility).
- The general principle (Apple's Dynamic Type guidance, summarised in
  `../RESEARCH.md`): layouts must accommodate larger text by reflowing (stacking,
  growing rows), never by clipping — apps that don't respond are “difficult or
  impossible” for people who rely on the setting (https://developer.apple.com/design/human-interface-guidelines/typography —
  indexed HIG text, see Sources in doc 02).

## Captions as system state

- Android TV centralises caption preferences (enabled, language, style, Easy Reader
  simplified captions at ~third-grade reading level) and exposes change listeners —
  apps should adopt system caption settings and react to changes live rather than
  duplicating a settings UI
  (https://developer.android.com/training/tv/accessibility/system-caption-settings).
- Roku's caption modes (On/Off/On-instant-replay/On-mute) and the rule that track
  descriptions must at least name the language are covered in doc 04/16
  (https://developer.roku.com/dev/docs/closed-caption).

## Web/accessibility foundations (BBC GEL)

- Only interactive elements belong in focus order; use semantic elements (`<button>`,
  links, form controls) so role/activation come free
  (https://bbc.github.io/gel/foundations/focus/).
- Focus order must match visual order: no positive `tabindex`, no CSS reordering
  (float/order) of interactive content (same source).
- Provide your own thick, high-contrast `:focus` outline (colour alone can fail in
  high-contrast modes); suppress it for mouse users with `:focus-visible`
  (same source).
- Dialogs: take focus on open, mark background `inert` rather than trapping tab
  order, and guarantee a keyboard exit (WCAG 2.1.2 No Keyboard Trap) (same source).

## Applying this

For any TV interface, the testable checklist:

1. Every interactive element: reachable by arrows, labelled, announced, activatable —
   verified eyes-free with the platform screen reader where available.
2. Virtual focus (custom grid focus) and DOM/AT focus are the *same* element at all
   times; announcements describe the focused programme, not just its index.
3. Text scaling: run the UI at 1.3×–2× text and confirm nothing clips, overlaps, or
   falls off-screen.
4. Captions/audio-description preferences are read from the platform/browser, applied
   live, and never buried behind a second settings screen.
5. Autoplay (previews/trailers) is pausable/stoppable from the same input surface
   that started it.

## Sources

- Android Developers — *Accessibility best practices for Android TV* (text scaling,
  audio-description preference API):
  https://developer.android.com/training/tv/accessibility
- Android Developers — *TalkBack evaluation examples for TV apps* (eyes-free protocol):
  https://developer.android.com/training/tv/accessibility/talkback
- Android Developers — *Adopt system caption settings* (incl. Easy Reader):
  https://developer.android.com/training/tv/accessibility/system-caption-settings
- BBC GEL — *Focus* (focus order, visible focus, inert dialogs):
  https://bbc.github.io/gel/foundations/focus/
- Apple — *Typography* (Dynamic Type expectations; indexed HIG text):
  https://developer.apple.com/design/human-interface-guidelines/typography
- Roku — *Closed caption* (modes, track descriptions):
  https://developer.roku.com/dev/docs/closed-caption
- Related docs: [01](01-focus-and-navigation.md) · [02](02-legibility-layout-colour.md) ·
  [04](04-playback-controls.md) · [16](16-audio-description-and-feedback.md)
