# How humans interact with TVs: 10-foot UI research for jellyfin-tv

**Date:** 2026-12-22 · **Accessed:** all web sources below accessed 2026-12-22 unless noted.
**Scope:** evidence for designing/operating this app — a static Vite/React SPA (nginx, port 7777,
Unraid Docker) that turns a Jellyfin library into fake linear TV channels with an EPG guide
(channels × programmes grid), always-on preview, fullscreen playback, slots (daily pinned series),
and a settings/channel editor. Runs in TV browsers, watched on TVs. **Out of scope by brief:** Roku
Now/Next mode; any Roku SceneGraph/BrightScript API detail except where it encodes an interaction
principle; code changes (this file is research only).

## Method and sources note

Primary sources were fetched directly and followed to the claim: Roku developer docs (UI philosophy,
key design principles, best practices, remote buttons, device capabilities,
performance/optimization/measuring, Master UI, TimeGrid (SG + RSG-SDK variants), focus-management
suite, trick mode, closed captions, autoplay, instant resume, bookmarking, certification); Apple
tvOS HIG (focus/selection, designing for tvOS, typography, motion — see access note); Google/Android
TV design (foundations, navigation, focus system, layouts, playback controls); Amazon Fire TV / Vega
UX guidelines + focus management; Microsoft Xbox/TV (designing for Xbox and TV, gamepad/remote
interactions); BBC GEL interactive-TV guidance; Nielsen Norman Group (spatial memory, Fitts's law).
Every factual claim below carries an inline source URL. Claims about *this app* cite `path:line` in
the repo. Where Roku guidance is certification-specific to Roku devices it is flagged as
non-transferable; §12 collects conflicts.

App snapshot used for mapping (verified in repo, 2026-12-22): 11 default genre channels
(`src/lib/epg/channels.js:12-24`); 4 h guide window, 30 min slots, −30 min start offset, ±1 h step /
±3 h jump (`src/lib/epg/guide.js`); virtual guide focus = (channel, programme-start anchor), ↑/↓
keeps anchor time, ←/→ moves programme, ← past first programme enters rail zone, Enter tunes
(`src/components/guide/GuideGrid.jsx:11-19,107-156`); muted always-on preview with tuning static,
"Watch" goes fullscreen+unmute (`src/components/PreviewPlayer.jsx`, `src/hooks/useHlsPlayback.js`);
fullscreen ↑/↓ channel-surfing with wrap (`src/hooks/useChannelKeys.js`); fullscreen EPG bar
auto-hides after ~4.5 s, Enter recalls it (`src/index.css:337-355`,
`src/components/PreviewPlayer.jsx:15-25`); footer mouse buttons for
paging/slots/settings/refetch/logout (`src/App.jsx:312-335`); login form with server
URL/username/password, only server URL persisted (`src/App.jsx:31-33,108-128`,
`src/components/LoginForm.jsx`).

---

## 1. Philosophy and cognitive load: the UI must disappear

- TV is lean-back and communal, not lean-forward: viewers "lean back and relax… don't expect
  anything complicated requiring training or mental acrobatics", so a TV UI should be "invisible" —
  focused on content, not on itself (https://developer.roku.com/dev/docs/general-tv-ui-philosophy).
  Android TV makes the same point: average distance 3 m / 10 ft, complex layouts and controls are
  not ideal, size text up or cut text down
  (https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv).
- Roku's key-design questions operationalize this: *Is it getting in the way?* (beer in one hand,
  remote in the other, fewest actions/decisions); *easy to use* — micro- and macro-usability, and
  "simplicity trumps speed", reducing complexity matters more than reducing steps; *easy to learn* —
  describe the UI with the fewest "always true, simple rules", every exception costs learning; *too
  much?* — start with less, eliminate features; *focused* — one screen, one purpose; *forgiving* —
  easy back-up/resume, no dead ends, errors as teachable moments without blame or technical
  language; *seamless* — carry a relevant element across transitions for continuity and never make
  interaction wait on animation (https://developer.roku.com/dev/docs/key-design-principles).
- Minimize screen types/templates; the home screen is the one deliberate exception and must be
  instantly recognisable when backing out to it
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy). Leverage platform conventions
  instead of differentiating on UI novelty — consistency shifts attention from "how" to content
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy,
  https://developer.roku.com/dev/docs/best-practices).
- Amazon Fire TV's general principles converge: low information density, big/well-spaced elements,
  minimal text, reasonable defaults, important content first, and "focus on consumption" — the
  user's goal is "give me something to watch… right now", not to operate the UI
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines).
- Microsoft's 10-foot principles: **simple** (information amount comparable to a phone, not a
  desktop), **coherent** (focus "clear and unmistakable", consistent/predictable movement, shortest
  path), **captivating** (edge-to-edge, bold)
  (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- Flow on a screen should be a single top-down/left-to-right pass; avoid designs forcing gaze to
  jump around; hierarchy via size/colour/contrast/ placement, with blank space as an anxiety reducer
  (https://developer.roku.com/dev/docs/key-design-principles). Android TV layout guidance agrees:
  don't bounce attention between panels, align the focus path with hierarchy/reading order, avoid
  panel overload (https://developer.android.com/design/ui/tv/guides/styles/layouts).
- Human-factors basis: spatial memory lets repeat users locate controls without visual search, but
  only with (a) stable UIs whose elements don't move and (b) repeated practice; memory is anchored
  to boundaries and landmarks and is fuzzy ("neighbourhood", not "street address"), so salient text
  labels/thumbnails must supplement position (https://www.nngroup.com/articles/spatial-memory).
  Recognition over recall (make actions/options visible rather than remembered) is the matching
  usability heuristic (https://www.nngroup.com/articles/ten-usability-heuristics).

## 2. Focus and navigation model: one focus, predictable movement, recoverable

- Exactly one item has focus at a time; directional input moves it to the nearest suitable item in
  that direction; if none exists, focus stays put (Apple: "movement Did Fail" leaves the focused
  item in focus) (https://developer.apple.com/design/human-interface-guidelines/focus-and-selection,
  https://developer.apple.com/documentation/uikit/about-focus-interactions-for-apple-tv). Android TV
  states the same constraint and test: every visible control must be reachable, switching must be
  "straightforward and predictable", and there must always be something actionable in focus at
  startup/idle (https://developer.android.com/training/tv/start/navigation).
- Focus must be findable from 10 ft and after a glance away: Roku asks "can people easily tell where
  the focus highlight is and where it can go?"
  (https://developer.roku.com/dev/docs/key-design-principles); Amazon requires that on returning
  gaze "it should remain clear what options they have"
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines); Microsoft warns
  the user may not be paying full attention to the whole screen, so the focused element must be
  unmistakable (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- Focus *states* (not just on/off): Apple tvOS defines up to five visually distinct states —
  unfocused (less prominent), focused (elevated, larger, illuminated, animated), chosen/pressed
  (instant feedback, e.g. brief colour invert), selected, and unavailable (inactive, no shadow)
  (https://developer.apple.com/design/human-interface-guidelines/focus-and-selection). Android TV's
  focus system uses default/focused/pressed (+enabled/disabled/ selected) expressed via scale
  (default 1.025×/1.05×/1.1×), border/outline, glow, and colour changes
  (https://developer.android.com/design/ui/tv/guides/styles/focus-system). Amazon likewise expects a
  momentary selected-state change on Select press
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines).
- Scale-on-focus has a crowding caveat: Apple requires assets for the larger focused size and warns
  the enlarged item must not crowd neighbours
  (https://developer.apple.com/design/human-interface-guidelines/focus-and-selection); Android's
  grid guidance says to pad for the focused size increase
  (https://developer.android.com/design/ui/tv/guides/styles/layouts). In a dense EPG,
  outline+fill+elevation is safer than scaling tiles (§12).
- **Focus boundaries / zones.** Roku's modern model: one node holds real focus while TypeScript
  routes virtual focus in its subtree; boundaries nest, a parent delegates to the active child
  boundary, and an unhandled key bubbles up
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focus-boundary).
  Key dispatch order is: focused child's handler → directional navigation → boundary fallback
  (`onUnhandledKey`, e.g. Back) → bubble to parent; a handler that claimed a key but did nothing
  must explicitly decline (`bubble`) or it swallows the key
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focus-boundary).
  Boundaries support `rememberLastFocus` (restore last child on re-entry), `initialFocus`,
  "grid"/linear strategies or an explicit neighbour map, skipping items whose `canReceiveFocus` is
  false, and falling back to the previous/next neighbour when the focused item is removed
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focus-boundary).
  Inactive regions show a dimmed "footprint" where focus was/will return — `hasFootprint` (own
  boundary) vs `hasReturnFootprint` (only items focus will actually land on)
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focus-boundary).
- **Modal boundaries.** Roku packages the dialog pattern: opening records the invoker's focus and
  transfers it into the modal; closing restores it in the same batched update; `dismissKeys`
  (default Back) are handled after focused-child and directional handling decline; the scrim/dim is
  visual only and does not itself block input — trapping must be explicit; content under the modal
  should use `rememberLastFocus` so the cursor returns to its prior position; dialogs with no
  focusable children still get a hidden dummy focusable so dismissal keys have an owner
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-modal-boundary).
- **Explicit neighbour graphs.** SceneGraph-native `FocusableGroup` declares
  `nextFocusUp/Down/Left/Right` per item (or per group, with selection by preferred → remembered →
  first), keeping navigation declarative and on the render thread; it warns that recreating
  components with a reactive `gainFocus` makes focus jump back to the initial item
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focusable-group).
  Amazon Vega's Cartesian management moves focus to the closest candidate in the pressed direction
  (distance along the axis weighted less), with `TVFocusGuide` providing autofocus + remember-last +
  trapping/redirection (https://developer.amazon.com/docs/vega/latest/focus-management,
  https://developer.amazon.com/docs/vega-api/latest/tvfocusguideview.html). Microsoft XY navigation
  is the same idea: D-pad/stick in four directions, overridable per element with `XYFocus*`
  properties when the geometric default is wrong
  (https://learn.microsoft.com/en-us/windows/apps/develop/input/gamepad-and-remote-interactions).
- **Scoped key handlers.** Roku `KeyHandler` nests innermost-first: an inner handler that doesn't
  claim a key propagates it outward; `keys` can change at runtime (modal states), and
  `bubbleUnhandledKeys=false` traps everything else
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-key-handler).
  The classic model is identical in shape: key events start at the focused node and walk the focus
  chain to the root until handled (https://developer.roku.com/dev/docs/remote-control-events).
- **Hold/release correctness.** A press and its release can land on different handlers if focus
  moves during a hold; Roku warns handlers spanning both edges need key-capture pinning, and a
  closed conditional gate suppresses the release too
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focus-boundary).
  Practical translation: don't arm timers/state on key-down that only a matching key-up can clear
  unless focus is trapped for the gesture.
- **Nested controls need engagement.** Microsoft's focus engagement (press Select to engage a
  control like a slider/list, direction now edits it, Back disengages) prevents accidental
  activation while merely traversing
  (https://learn.microsoft.com/en-us/windows/apps/develop/input/gamepad-and-remote-interactions);
  its Xbox guidance adds: disable mouse/pointer mode on TV, watch for focus traps and inaccessible
  UI, and draw a focus rectangle sized for 10 ft
  (https://learn.microsoft.com/en-us/windows/uwp/xbox-apps/tailoring-for-xbox).
- **Axes should mean something.** Android TV: give each direction a function (e.g. vertical =
  categories, horizontal = items in the category); if there is no straight D-pad path to a control,
  relocate the control
  (https://developer.android.com/design/ui/tv/guides/foundations/navigation-on-tv). BBC makes the
  geometric version: grid layouts are natural for arrows, but never strand a control in a
  hard-to-reach spot (their "centre of a dice")
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
- Fitts/Hick translation for D-pads: movement time grows with distance and shrinks with target size,
  and choice time grows with information load; big, close, few targets win, and crowded small
  targets invite overshoot errors (https://www.nngroup.com/articles/fitts-law). For sequential
  (one-at-a-time) focus this means: short paths, large tiles, page/jump keys for long lists, and
  shallow structure (§11).

## 3. Remote and keyboard patterns: six keys are the contract

- BBC: six keys exist on essentially every remote — Up, Down, Left, Right, Select, Back (labels
  vary) — design for those first; colour keys and trick-play keys (play/pause/ff/rew) are useful
  accelerators but "not on every remote, so don't rely on them" for anything essential; aim for home
  reachable in ≤2 presses
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences). Roku agrees
  users have eyes-free muscle memory for D-pad/OK/Back/Home and all critical functions must work
  without hidden menus or undiscoverable button combos
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy).
- Roku's expected button semantics (transferable as *conventions*, not keys): D-pad moves focus (or,
  in fixed-focus models, moves content under a fixed highlight); OK activates, and during playback
  preferably reveals a timeout HUD (alternative: play/pause toggle); Back goes to the previous
  screen — users understand the *historical* model (previously viewed screen) more easily than the
  hierarchical one — exits playback to the referring screen, and from the app home must exit or
  offer an explicit exit (https://developer.roku.com/dev/docs/remote-control-buttons). Play/Pause in
  UI screens is a shortcut to directly play the focused item (vs OK opening details); Rewind/FF in
  list screens page the list up/down or left/right
  (https://developer.roku.com/dev/docs/remote-control-buttons).
- During playback Roku expects: ←/→ pause and scrub through keyframe thumbnails (single press = one
  keyframe, hold = scroll, OK/Play resumes); ↑/↓ next/previous item in playlists; FF/REW cycle
  1×→2×→3× speeds (hold = fastest); Instant Replay rewinds 10–25 s (sized for reaction time to reach
  for the remote) and can auto-enable captions for the replayed span
  (https://developer.roku.com/dev/docs/remote-control-buttons,
  https://developer.roku.com/dev/docs/trick-mode).
- Options/Star: context popup on UI screens; during *fullscreen* playback Roku reserves it for
  system options (captions/audio) and says apps must not design around it there — certification §4.4
  repeats the reservation (https://developer.roku.com/dev/docs/masterui,
  https://developer.roku.com/dev/docs/certification). Browser analogue: treat any "menu/options"
  remote key as an optional accelerator only.
- Android TV playback uses a *different* convention: Center = play/pause (showing controls), ←/→
  single press = ∓N seconds, hold = scrub, ↑/↓ = peek info without pausing
  (https://developer.android.com/training/tv/playback/controls). Conflict with Roku's OK=HUD /
  thumbnails (§12) — a browser app must pick one primary mapping for its actual remotes and document
  it on-screen.
- Back-button architecture (Android TV): Back always returns to the previous destination and
  repeated presses ultimately reach the launcher; never gate exit behind confirmation screens or
  navigation loops; splash screens are not in the back stack; don't draw a soft on-screen Back
  button (the remote has one), but *do* show Cancel when the only actions are
  confirm/destructive/purchase
  (https://developer.android.com/design/ui/tv/guides/foundations/navigation-on-tv,
  https://developer.android.com/training/tv/start/navigation). Roku gives apps a single optional
  exit-confirmation at home (cert §4.6) — see conflict note §12. Deep links should simulate manual
  navigation so Back retraces into the app's start destination
  (https://developer.android.com/design/ui/tv/guides/foundations/navigation-on-tv).
- Microsoft mapping (useful because TV browsers expose keyboards): arrows = D-pad/stick, Enter/Space
  = Select, Esc = Back; don't rely on buttons only one device class has for critical paths; no more
  than ~six clicks across the screen edge-to-edge
  (https://learn.microsoft.com/en-us/windows/apps/develop/input/gamepad-and-remote-interactions,
  https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- Test rule from Roku: review/test designs "on actual TV screens, viewed from 10 feet away in a
  moderately dark room", and watch what users do rather than what they say
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy). BBC echoes: always check on a TV,
  sit well back (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).

## 4. Legibility and 10-foot distance

- Why: at 3 m a TV subtends less visual angle than a phone at 1 ft, so text must be
  large/high-contrast and information density must drop
  (https://developer.roku.com/dev/docs/key-design-principles,
  https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines). Distance alone
  doesn't determine legibility — screen size does too; what matters is visual angle (character
  height ≈ distance × tan(angle)), which is why standards express minimums as angles/percentages of
  frame height rather than absolute points (ISO 24509 gives a method varying distance, luminance and
  contrast (https://www.iso.org/obp/ui?_escaped_fragment_=iso%3Astd%3Aiso%3A24509%3Aed-1%3Av1%3Aen);
  vision-science conversions relate print size to visual angle
  (https://jov.arvojournals.org/article.aspx?articleid=2191906)). Illustrative arithmetic (this
  report): at 3.0 m, a 0.33° (≈20 arcmin) character subtends ≈17 mm; on a 55″ 16:9 panel (≈68 cm
  high) that is ≈2.5% of frame height ≈27 px cap-height at 1080p, i.e. roughly a 38 px font-size
  (cap height ≈0.7 em). Bigger TVs at the same distance need proportionally larger pixels for the
  same angle — px minimums only make sense pinned to a reference resolution/panel.
- Platform minimums (units differ; treat as floors for *body* text): - Apple tvOS: default 29 pt,
  minimum 23 pt; built-in Body 29/36 pt, Caption 2 (smallest) 23/30 pt
  (https://developer.apple.com/design/human-interface-guidelines/typography). - Amazon Fire TV: body
  text ≥14 sp ≈ 19 px at 720p / 28 px at 1080p, larger line spacing, short chunks
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines). - Microsoft
  Xbox/TV: reading text ≥15 epx, non-critical ≥12 epx; on Xbox XAML scales 200% (HTML 150%), so ≈30
  px / 24 px actual at 1080p, and interactive controls ≥32 epx (≈64 px actual) tall
  (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv). - Android TV:
  large text/controls visible at 10 ft, small scannable chunks, light text on dark background,
  sans-serif + anti-aliasing, avoid lightweight/variable-stroke fonts, relative (dp/sp) sizing
  (https://developer.android.com/training/tv/playback/compose/layouts,
  https://developer.android.com/design/ui/tv/guides/styles/layouts).
- Heavier weight and larger size both help from the couch; Apple explicitly advises large point
  sizes *and* heavier weights for tvOS legibility, with generous spacing around focusable elements
  (https://developer.apple.com/design/human-interface-guidelines/tvos, via search-indexed HIG text;
  direct fetch returned blank — see Sources).
- Contrast must survive sunny rooms and poorly calibrated TVs: ensure all active UI has sufficient
  contrast (https://developer.roku.com/dev/docs/best-practices); don't rely on subtle colour
  differences, which blend on TVs
  (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv); Amazon notes TVs
  saturate colour more and have smaller gamut — prefer less saturated/cool colours
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines). Dark theme is
  the Xbox/TV default expectation
  (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- Focus indication is a legibility feature, not decoration: obvious from ≥10 ft
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences), uniform scheme
  app-wide, padded so the highlight is visible
  (https://developer.android.com/training/tv/start/navigation).

## 5. Overscan, safe areas, and layout

- Consensus: keep interactive/textual content out of an outer ~5% frame; let only non-essential
  backgrounds bleed to the edge. Roku: ≥5% margin, i.e. 90 px left/right and 60 px top/bottom at
  1920×1080 (https://developer.roku.com/dev/docs/key-design-principles). Amazon: avoid UI in the
  outer 5% of any edge; focused item and on-screen text especially within the inner 90%
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines). Android: 5% =
  48 dp sides / 27 dp top-bottom in a 960×540 design space (58/28 dp in the newer layout guide),
  backgrounds unclipped (https://developer.android.com/training/tv/playback/compose/layouts,
  https://developer.android.com/design/ui/tv/guides/styles/layouts). Microsoft: avoid essential UI
  within 48 epx sides / 27 epx top-bottom (at 200% Xbox scale) while extending
  panes/scrollers/backgrounds to the edge for immersion, keeping the focus visual itself inside the
  safe area (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- Caveat from Android's newer guide: "most modern TVs no longer have overscan issues" — the margin
  is now mostly insurance for projector/ underscan/edge-cropping modes
  (https://developer.android.com/design/ui/tv/guides/styles/layouts).
- Layout grammar that recurs: landscape-first; navigation on the left/right edge, content in the
  middle; enough margin/padding to avoid clutter
  (https://developer.android.com/training/tv/playback/compose/layouts). Design for both 4:3 and 16:9
  where legacy sets exist, expecting some cropping when scaling HD→SD
  (https://developer.roku.com/dev/docs/best-practices); BBC designs one layout for all sizes (same
  display on a 24″ kitchen TV and a 75″/4K set) because distance, not pixels, is the constraint
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences). Scale UI with
  relative units so it behaves at 720p/1080p/4K
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines).

## 6. Performance budgets: snappy is a feature

Roku publishes the strictest numbers; certification (binding on Roku) vs philosophy guidance
(recommended) differ slightly — see §12.

| Budget | Roku philosophy (recommended) | Roku certification §3 |
|---|---|---|
| Launch to fully rendered home | 15 s recommended / 20 s required (Express) | 15 s (§3.2) |
| Remote press response / tile-to-tile | ≤250 ms | ≤250 ms (§3.5) |
| Scene-to-scene transition | ≤3 s | ≤3 s (§3.3) |
| Video start | ≤5 s | ≤8 s playing (§3.6) |
| Animation | ≥30 fps | — (see optimization: 60 fps / 16 ms) |

Sources: philosophy values (https://developer.roku.com/dev/docs/general-tv-ui-philosophy);
certification §3.2–3.7 (https://developer.roku.com/dev/docs/certification): display a loading
indicator for any user-visible process >3 s and respond within 10 s (§3.4); package ≤4 MB (§3.7,
Roku-only analogue: bundle budget).

- Perceived latency counts: give active feedback during anything >1 s (Roku best practices),
  including buffering/loading; jerky transitions read as "broken"
  (https://developer.roku.com/dev/docs/best-practices). Background work >3 s needs a
  loading/retrieving screen (https://developer.roku.com/dev/docs/general-tv-ui-philosophy), and a
  splash/facade should appear immediately so launch *feels* instant
  (https://developer.roku.com/dev/docs/optimization-techniques).
- Frame budget: to sustain 60 fps, all render-thread code must execute within 16 ms; avoid code
  (incl. analytics) on the render path during scrolling/animation
  (https://developer.roku.com/dev/docs/optimization-techniques). Animations must never throttle
  interaction — users shouldn't wait for them
  (https://developer.roku.com/dev/docs/key-design-principles). Apple: motion must be purposeful,
  brief/precise, and never the only channel for important information (offer alternatives; respect
  people who opt out) (https://developer.apple.com/design/human-interface-guidelines/motion —
  indexed HIG text; see Sources note).
- Data: don't fetch/parse large amounts — use server-side filtering, optimization, paging; prune
  responses to only fields the current view needs; copies of large structures on the render path can
  cost hundreds of ms and drop frames (https://developer.roku.com/dev/docs/optimization-techniques).
  Be strategic per screen and degrade gracefully on low-end hardware: fewer items, limited
  animations, limited overdraw, even lower video resolution
  (https://developer.roku.com/dev/docs/designing-for-device-capabilities).
- Rendering: minimize image count/size, don't scale images on-device, minimize overdraw (hide the
  screen below after a transition; share backgrounds), and keep list/grid item components' scripting
  minimal because they re-bind on every scroll/focus
  (https://developer.roku.com/dev/docs/optimization-techniques).
- Weakest-device rule: "Always test on the low end platforms… it will then run great on a high end
  platform" (https://developer.roku.com/dev/docs/general-tv-ui-philosophy). BBC's browser version: a
  pricey TV can have a poor browser that "can stream in 4K but struggle to animate a GIF";
  transparency over video adds overhead; design low-fidelity and let capability add motion
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
- Measure the moments that matter. Roku requires signal beacons for app launch, dialog
  (login-before-home) launch, EPG launch (key-to-navigable), video/live start (key-to-first-frame),
  and channel change (https://developer.roku.com/dev/docs/measuring-channel-performance). The
  *beacon mechanism* is Roku-only; the *measurement points* transfer to any platform as
  self-instrumentation (§13, P1-9).

## 7. EPG / guide-specific learnings (Roku TimeGrid)

Roku's TimeGrid is the closest platform analogue to this app's guide. Its interaction model, not its
API, is the evidence:

- Structure: one row per channel, channel name/logo column on the left, programme cells sized by
  duration (width ∝ `playDuration`), contiguous programmes (start+duration ≤ next start), time bar
  above, one remote focus highlight movable in the grid while the grid has focus
  (https://developer.roku.com/dev/docs/timegrid). Default visible window 9000 s (2.5 h), scrollable
  extent 7 days from `contentStartTime` (https://developer.roku.com/dev/docs/timegrid).
- Focus semantics worth copying: moving to another row retains the *focus time* —
  `jumpToChannel`/`animateToChannel` put the programme at the current focus time in the new row into
  focus; `jumpToTime` likewise keeps the focused channel
  (https://developer.roku.com/dev/docs/timegrid). The channel-info (rail) column is focusable only
  if explicitly enabled (`channelInfoFocusable`, default false), with separate focused/selected/
  unfocused states for rail vs programme cells (https://developer.roku.com/dev/docs/timegrid).
- Scrolling: horizontal scrolling is animated to a target left edge (`leftEdgeTargetTime`), also
  driven by firmware key presses; FF/REW page the grid vertically and Instant Replay jumps back to
  the current time (unless trick-play keys are ignored)
  (https://developer.roku.com/dev/docs/timegrid,
  https://developer.roku.com/dev/docs/rsg-sdk-timegrid). A guide overlay can auto-dismiss after a
  timeout (`autoDismissTime`) (https://developer.roku.com/dev/docs/timegrid).
- Now bar: thin vertical bar at current time; by default the grid auto-scrolls right 30 min when the
  now bar passes `minimumNowBarOffset` (default 300 s) + 30 min from the left edge
  (https://developer.roku.com/dev/docs/timegrid).
- Past screen: a solid/tinted rectangle behind programmes that already aired, on by default
  (`showPastTimeScreen`) (https://developer.roku.com/dev/docs/timegrid) — past programmes remain
  visible/inspectable but visually demoted.
- Details separate from cells: cells show title (with focused/unfocused title colours/fonts and
  horizontal margins); richer focused-programme details are a distinct component
  (`programInfoComponentName`) (https://developer.roku.com/dev/docs/timegrid). This is the
  titles-in-cells + details-on-focus pattern.
- Empty/loading states are first-class: gaps can be filled with a "No Data Available" placeholder
  (`fillProgramGaps`); per-row no-data text (`channelNoDataText`); and an automatic loading
  replacement ("Loading Data…") whenever content is unset or the user scrolls to unloaded time
  (`automaticLoadingDataFeedback`, default true) (https://developer.roku.com/dev/docs/timegrid).
- EPG launch is a measured moment: keypress-to-display → fully rendered and navigable, beacons
  `EPGLaunchInitiate/Complete` (https://developer.roku.com/dev/docs/measuring-channel-performance).
- Entry/exit framing (Master UI): not every pathway lands on the app home (ads/search/deep links can
  land deep), so navigation must work from any landing layer; after sign-in, honour the originally
  requested content; save state (playback resume, recently watched) because accidental exits are
  common (https://developer.roku.com/dev/docs/masterui). Now/Next mode exists in TimeGrid but is
  explicitly out of scope here (https://developer.roku.com/dev/docs/timegrid).

## 8. Media playback interactions

- Keep playback clean, controls on demand: hide UI shortly after playback starts; offer onward
  journeys beside controls (lower third) without leaving playback; autoplay-countdown onward
  journeys must be cancellable and related
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences). Roku's OK/HUD
  pattern matches: HUD appears on OK and dismisses on timeout or Back
  (https://developer.roku.com/dev/docs/remote-control-buttons).
- Social/lean-back: keep content playing while someone reads programme info in the background
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences) — the
  always-on-preview pattern (§13).
- Trick play needs a visual: thumbnails during trick play are required for VOD >15 min (Roku cert
  §4.7); without scene thumbnails, fall back to a progress bar + numeric timestamp
  (https://developer.roku.com/dev/docs/trick-mode). Instant Replay = 10–25 s back (cert §4.9)
  (https://developer.roku.com/dev/docs/certification).
- Bookmarks/resume: VOD >15 min must save playback position ≥30 days (cert §4.10); store server-side
  (every ~30 s) so resume works cross-device, or locally if single-device
  (https://developer.roku.com/dev/docs/bookmarking). Instant Resume guidance: live resumes at the
  current live point (~1 s); for VOD prefer landing on a details screen offering resume-at-bookmark
  or play-from-start — blindly resuming mid-video "may lack context" for a returning viewer
  (https://developer.roku.com/dev/docs/instant-resume). State persistence is also a certification
  rule: updates must not force re-login/re-link (cert §4.1)
  (https://developer.roku.com/dev/docs/certification).
- Autoplay previews while browsing are legitimate (app launch, browsing/ EPG previews, details
  screens) **but** must respect the platform accessibility switch: if the user disabled autoplay
  video, never start playback until they navigate to/explicitly start it (cert-effective Oct 2024)
  (https://developer.roku.com/dev/docs/autoplay). Browser analogue: muted-only autoplay is the safe
  transferable subset (§12).
- Captions/audio (interaction only): during fullscreen playback the system Options surface offers
  captions + audio tracks; required modes are On / Off / On-instant-replay / On-mute (Roku TVs);
  captions must sync with audio for VOD and follow global user preferences — apps need not build
  their own caption-settings UI if they honour the global state
  (https://developer.roku.com/dev/docs/closed-caption,
  https://developer.roku.com/dev/docs/certification §4.8). Track descriptions must at minimum name
  the language, since the menu shows language when description is omitted
  (https://developer.roku.com/dev/docs/closed-caption).
- Microsoft transport note: for gamepad navigation prefer double-row transport controls (slider row
  separate from buttons row) over compact single-row
  (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv). Keep this short:
  no authoritative subtitle-*selection* UX source beyond the above was found quickly; not padded
  further per brief.

## 9. Error, empty, and loading states

- Loading: show progress for anything >3 s visible to the user (cert §3.4); feedback during >1 s
  operations (best practices) (https://developer.roku.com/dev/docs/certification,
  https://developer.roku.com/dev/docs/best-practices). In-guide loading and no-data placeholders are
  specified behaviour, not decoration (§7, https://developer.roku.com/dev/docs/timegrid).
- Errors: forgiving, blame-free, teachable, no dead ends — "always provide a way forward", avoid
  technical language (Roku key principles)
  (https://developer.roku.com/dev/docs/key-design-principles). A login/ network-error dialog the
  user must dismiss is a measured "dialog launch" moment in Roku's model
  (https://developer.roku.com/dev/docs/measuring-channel-performance).
- Empty content should still look intentional: gap placeholders ("No Data Available") and row-level
  no-data text (§7). Editor-side warnings about empty pools prevent silently broken channels — a
  pattern this app already uses in its channel editor (§13).
- Keep data in sync across screens (watch/history updates pushed promptly) or users lose trust
  (https://developer.roku.com/dev/docs/best-practices) — in EPG terms: the guide, preview, and
  fullscreen now/next must never disagree about what's on.

## 10. Settings and sign-in friction

- Sign-in is the highest-dropout TV flow: keep it as short as possible, ask nothing beyond what's
  needed at sign-up (collect extras later), and avoid on-screen-keyboard-heavy or extra screens
  because they cause "significant user drop-out"
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy). Roku cert requires platform voice
  keyboards for email/PIN/password entry (§4.12) and on-device auth (no external webpages) (§2.2)
  (https://developer.roku.com/dev/docs/certification) — mechanism Roku-only, principle (minimize
  remote typing) universal.
- Apple tvOS: "making sign-in easy and infrequent, handling shared sign-in, and automatically
  switching profiles" is a headline platform expectation
  (https://developer.apple.com/design/human-interface-guidelines/tvos — indexed HIG text, see
  Sources).
- Second-screen escape hatch: BBC recommends phone/voice input as *additions* for text-heavy tasks
  because remote text entry is painful, while never making phone/voice the only path
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences). Amazon Fire TV
  (native) auto-shows a system keyboard with suggestions when a text field gains focus
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines); in a
  browser/truffle-TV context that system keyboard may not exist.
- Settings placement: single entry point (Roku: in the Home screen's Options dialog), flat settings
  screen with one-click access to sub-screens; settings are rarely used and "do not belong in
  primary UI" (https://developer.roku.com/dev/docs/best-practices). Query and honour platform
  settings (captions, language) instead of duplicating them
  (https://developer.roku.com/dev/docs/masterui).

## 11. Content organisation and discovery

- Minimum clicks to consumption: "make it trivial for users to find and watch what they want"
  (https://developer.roku.com/dev/docs/best-practices); six-clicks-across-the-screen ceiling
  (Microsoft, §3).
- Organize the audience's way on/under home: editorial categories, both automated (Top Stories, New
  This Week) and curated (Critics' Picks, Classics); don't force-fit web/mobile information
  architecture onto TV (https://developer.roku.com/dev/docs/best-practices). BBC: promote the most
  relevant content upfront, blend curated + personalised; overlong search makes people leave
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
- Graphics aid decisions: provide artwork for thumbnails/previews — users decide faster and browsing
  is more fun (https://developer.roku.com/dev/docs/best-practices); make artwork big
  (https://developer.roku.com/dev/docs/key-design-principles). Counterweight for EPGs specifically:
  cells stay title-led, details carry the richness (§7), and image decode/overdraw budgets apply
  (§6).
- Broad and shallow beats narrow and deep for repeat retrieval and spatial memory; hierarchies hide
  the information space and slow mechanical navigation (NN/g synthesis of HCI studies)
  (https://www.nngroup.com/articles/spatial-memory). Stable channel order/ positions are therefore a
  feature: landmarks (now line, playing-row highlight, watershed) and boundaries (rail, panels) are
  what users learn.
- TV is communal/shared: consider privacy for personal info on the shared screen (Android TV)
  (https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv); design for multiple
  simultaneous viewers (§8, BBC).

## 12. Conflicts and where Roku guidance does not transfer to a browser SPA

1. **Video-start budget:** philosophy ≤5 s vs certification ≤8 s
   (https://developer.roku.com/dev/docs/general-tv-ui-philosophy,
   https://developer.roku.com/dev/docs/certification). Resolution adopted here: treat 5 s as target,
   8 s as floor. Launch similarly: 20 s "required" (philosophy) vs 15 s (cert §3.2) — cert wins on
   Roku; for this app both are loose ceilings next to tile/video budgets.
2. **Animation fps:** ≥30 fps floor (philosophy) vs 60 fps / 16 ms render-thread budget
   (optimization) — floor vs engineering target
   (https://developer.roku.com/dev/docs/optimization-techniques).
3. **OK in playback:** Roku prefers HUD (alternative play/pause) vs Android Center = play/pause with
   ↑/↓ peek (https://developer.roku.com/dev/docs/remote-control-buttons,
   https://developer.android.com/training/tv/playback/controls). No universal answer; pick per
   target remotes, show the mapping on the HUD.
4. **FF/REW & arrows in playback:** Roku ←/→ = thumbnail scrub, FF/REW = speed steps vs Android ←/→
   = ∓N s / hold-to-scrub (§8). Pick one; currently this app uses ↑/↓ for channel-surf in
   fullscreen, leaving ←/→ free — but ←/→ must not mean two things across guide/fullscreen without
   an on-screen cue.
5. **Exit confirmation:** Roku permits one confirmation dialog before exit from home (cert §4.6;
   Master UI "exit opportunity") (https://developer.roku.com/dev/docs/certification,
   https://developer.roku.com/dev/docs/masterui); Android TV forbids exit gating
   (https://developer.android.com/design/ui/tv/guides/foundations/navigation-on-tv). For a browser
   SPA (no app-home exit semantics; Back/Escape are browser keys) follow Android: no confirmation
   gates anywhere.
6. **Overscan absolutism:** all platforms say ~5% safe margin, but Android notes modern TVs mostly
   lack overscan and Microsoft wants backgrounds edge-to-edge (§5). Resolution: full-bleed
   media/backgrounds, safe-inset interactive/text regions.
7. **Scale-on-focus vs dense grids:** Apple/Android scale focused items; in a fixed EPG grid scaling
   overlaps neighbours (Apple's own crowding warning). Transfer as emphasis
   (outline/fill/elevation), not literal scaling, for tiles (§2).
8. **Roku-only mechanisms (do not copy literally):** SceneGraph focus chains/`setFocus`, signal
   beacons, Star-button reservation in fullscreen, system Options menu, voice keyboards,
   instant-resume suspend RAM, 4 MB package limit, Express (=Littlefield) device floor, 1920-unit
   design space. Transferable analogues: virtual-focus zones with bubbling keys; self-measured
   launch/tune timings; an app-owned fullscreen options/HUD surface; minimize-typing sign-in;
   persist-and-restore state; bundle/initial-load budget; oldest-target-TV-browser as floor;
   relative (vmin/%/clamp) sizing already used here.
9. **Autoplay:** Roku permits browsing previews but mandates honouring the OS autoplay-off switch
   (§8). TV browsers add their own muted-autoplay policies; unmuted autoplay (e.g. tuning hiss
   before user gesture) is not reliably available and not transferred.
10. **Certification thresholds:** bookmarking/voice/continue-watching/ instant-resume mandates kick
in at streaming-hour scales (cert §§4.10–4.14) that don't apply to a self-hosted SPA; the underlying
principles (persist position, restore context, don't re-ask credentials) do.

## 13. Mapping onto this app

### Already aligned (keep)

- **Anchor-time row movement** — ↑/↓ preserves anchor time and focuses the programme at that time in
  the new row (`GuideGrid.jsx:107-113`), exactly TimeGrid `jumpToChannel` semantics (§7). ←/→
  programme stepping with window paging to follow focus (`GuideGrid.jsx:83-105`) matches
  `leftEdgeTargetTime` behaviour in spirit.
- **Focusable rail zone** — ← past the first programme enters the rail, → returns
  (`GuideGrid.jsx:115-129`): an explicit `channelInfoFocusable` analogue, with distinct rail-focused
  styling (`index.css:637`).
- **Now line, past screen, auto-page** — red now line + caret, dimmed past (`NowLine.jsx`,
  `index.css:533-645`), and window auto-pages when now is within one slot of the right edge
  (`GuideGrid.jsx:100-105`) vs TimeGrid's `minimumNowBarOffset`+30 min rule (§7). Watershed dashed
  line is a useful extra landmark (§11 spatial memory).
- **Titles in cells, details on focus** — tiles show title+type icon only;
  times/code/genre/slot-film metadata live in `FocusedPanel` (`ProgramTile.jsx`, `FocusedPanel.jsx`)
  = TimeGrid's `programInfoComponentName` split (§7).
- **Gap/no-data placeholders** — hatched "off air" gaps >1 min and dashed "No data" rows
  (`ProgramRow.jsx`, `index.css:646-686`) = `fillProgramGaps`/ `channelNoDataText` (§7), though text
  is small (§4).
- **Always-on muted preview + Watch-to-fullscreen** — previews while browsing are sanctioned (§8),
  muted keeps browser autoplay legal, content keeps playing while others browse info (BBC social
  rule, §8); unmute only on explicit Watch (`useHlsPlayback.js`, `App.jsx:92-106`).
- **Immediate tuning feedback** — static noise + "Tuning…" caption + footer status on every tune
  (`PreviewPlayer.jsx:40-41`, `useChannelPlayer.js`) serves the >1 s feedback rule (§6) and makes
  channel change feel instant even when video start is slower.
- **Fullscreen EPG bar** — bottom overlay, auto-hides ~4.5 s, Enter recalls (`index.css:337-355`):
  BBC "hide UI shortly after playback starts", lower-third controls (§8), and TimeGrid
  `autoDismissTime` (§7). Fullscreen ↑/↓ channel-surf with wrap (`useChannelKeys.js`) is the
  TV-native channel-change gesture.
- **Last-channel memory + live auto-tune** — reload/preview-expiry retunes the last channel's live
  programme (`useChannelPlayer.js` auto-tune effect): a partial Instant-Resume-live analogue (§8).
- **Remembered stream preferences** — audio/subtitle language choices persist per browser with ★
  server defaults shown (`StreamSelectors.jsx`, `useStreamPrefs.js`): a local analogue of honouring
  global caption/audio prefs (§8), albeit preview-only (gap below).
- **Content organisation** — 11 genre channels = audience categories (§11), stable order aids
  spatial memory; editor pool-size warnings + empty-pool warnings (`SettingsPage.jsx`,
  `ChannelEditor.jsx`) operationalize §9.
- **Data-fetch discipline** — field-pruned, paged Jellyfin fetches (`jellyfin.js:106-110`:
  Genres/ProductionYear/RunTimeTicks etc., `PAGE_SIZE` paging, configurable `fetchLimits`) matches
  "request only what the view needs / server-side paging" (§6). Lazy Settings/MoreInfo + dynamic
  `hls.js` import (`App.jsx:23-24`, `useHlsPlayback.js`) serve the launch/facade budget (§6).
- **10-foot basics** — dark theme, light-on-dark text, system sans stack, tabular numerals,
  viewport-relative clamps (`index.css:6-28,117-141`), `:focus-visible` 3 px accent ring for DOM
  controls (`index.css:136-140`).

### Missing or opposed (evidence-backed gaps)

- **D-pad cannot reach most controls.** Guide arrows/Enter are captured app-wide and
  `preventDefault`-ed (`GuideGrid.jsx:141-156`), so footer buttons (paging, Slots, Settings,
  Refetch, Logout), preview controls (Watch, More info, stream `<select>`s) and editor buttons are
  mouse/Tab-only. Violates "every actionable element reachable with D-pad" (Amazon, §2), "clear path
  to all focusables" (Android, §2), six-key contract (§3). The virtual guide focus also never moves
  DOM focus, so browser spatial navigation and screen readers see a different focus than the user
  (§2 boundaries/footprints).
- **No modal trapping.** Settings/Slots render *above a still-mounted* GuideGrid whose key handler
  stays live (`App.jsx:264-306`); arrows move the hidden guide behind Settings. MoreInfo handles
  Escape only (`MoreInfo.jsx:41-45`) with the same leak underneath. Directly opposed to
  ModalBoundary (§2) and Microsoft's focus-trap warning (§2).
- **Back is almost unhandled.** Only MoreInfo listens for Escape; no Back/Escape semantics for
  fullscreen (exit vs stop), Settings/Slots close, or guide→exit; browser Back may navigate away
  from the SPA unpredictably. Opposed to predictable-Back architecture (§3).
- **Re-login on every reload.** Only `serverUrl` persists (`App.jsx:31-33`); token/user/password are
  memory-only, so a TV-browser restart = full login with URL+password typed by remote. Opposed to
  "sign-in easy and infrequent" (§10), cert §4.1 persist-don't-relink (§12.10), and cert §4.12
  minimize-typing (§10). Server URL pre-fills from config (good) but the field remains the worst
  remote-typing task in the app.
- **Smallest text below platform floors.** At 1920×1080 (vmin≈10.8 px): ruler/nodata/gaps ≈18/14 px,
  footer/hints ≈13–20 px, cast names 11–17 px (`index.css:511,646-686,109-115,805`) vs Amazon ≥28 px
  body, Microsoft ≈30/24 px floors, Apple 23 pt minimum (§4). At 720p the vmin scaling makes them
  smaller still. Focused tile outline is 2 px inset (`index.css:631-635`) — likely sub-visible at 3
  m vs §4 focus-legibility rules, and confusable with live-inversion + playing-row outline when
  states overlap.
- **Edge-hugging chrome.** Shell padding ≈1.2 vmin (`index.css:53-56`) with footer/status/hints at
  the very bottom edge: inside the overscan-danger zone all platforms warn about (§5), focus rings
  included.
- **Fullscreen transport/captions incomplete.** No play/pause, seek/trick, instant-replay, or
  MediaPlayPause handling; Enter recalls the EPG bar (HUD-like ✓) but OK-as-play/pause vs HUD choice
  is implicit; audio/ subtitle selectors exist only in the preview (README: "not inside
  fullscreen"), opposed to fullscreen-options expectation (§8). ←/→ do nothing in fullscreen while
  mean paging in the guide (§12.4).
- **Paging/jump keys are mouse-only.** Footer ±1 h/+3 h/Now buttons (`App.jsx:313-316`) have no
  D-pad equivalents (FF/REW/page keys), and there's no channel-number entry or "jump to now" key —
  long-range travel is many ←/→ presses (§§2–3, Fitts/Hick).
- **1 s full-tree tick.** `useNowMs` re-renders App every second (`useNowMs.js`), re-running
  `programsInWindow` per row per tick in GuideGrid render. On a weak TV browser this threatens the
  250 ms tile-response budget and 16 ms frame budget (§6); smooth-scroll on every off-screen row
  move (`GuideGrid.jsx:69-81`) can also queue animations.
- **Errors whisper.** EPG/playback errors land in a one-line ellipsis footer span
  (`App.jsx:327-329`, `index.css:100-108`); login shows raw `err.message` (`App.jsx:123-127`).
  Opposed to forgiving/plain-language/ foreground-error guidance (§9) and invisible at 10 ft (§4).
- **Dense lean-forward screens on a lean-back surface.** Settings channel editor (many
  selects/inputs/time fields, import/export file) and SlotForm (`SlotForm.jsx`) assume
  keyboard/mouse; no trapped D-pad flow, no phone-companion path (§10). Slot add silently no-ops
  when series empty.
- **State not restored beyond last channel.** Window shift, focus anchor, slots-form state, and
  non-live playback positions aren't persisted; tuning a future programme starts at its start with
  no bookmark/resume (§8) — acceptable for linear TV, a gap when used as catch-up.

## 14. Prioritised recommendations (no code changed by this report)

### P0 — must fix for TV operation

1. **One keyboard owner with zones + modal trapping (login, guide, preview, fullscreen, settings,
   slots, more-info).** Implement FocusBoundary-style zones (Roku §2): guide grid owns arrows/Enter
   only when active; activating chrome (footer/preview) or opening Settings/Slots/MoreInfo transfers
   a single focus owner into that region, traps arrows/Enter/Escape there, and restores the previous
   footprint on close (`rememberLastFocus`). Initial focus on every screen lands on the most useful
   element (guide: live programme on last channel; login: username, or Login if credentials
   remembered). Sync virtual guide focus with DOM focus so TV-browser spatial navigation/screen
   readers agree (§2, §13 gaps).
2. **Back/Escape contract everywhere.** Fullscreen Back → exit fullscreen to guide (keep playing
   muted in preview); overlay Back/Escape → close & restore focus; guide Back → browser exit/home
   without confirmation (Android model, §12.5). Show Cancel only beside destructive actions (Reset
   config, Remove slot, Logout).
3. **Persist the session.** Store token+user+serverUrl (localStorage, already used for serverUrl) so
   reload/TV restart lands directly in the guide tuned to last channel; keep config `serverUrl`
   prefill; add a phone-friendly sign-in path later (P2-13) instead of more remote typing (§10).
   Document the shared-TV tradeoff in Settings → Identity.
4. **Focus visibility at 3 m.** Thicken virtual focus (multi-px outline + fill contrast, distinct
   from live-invert and playing-row states when all three coincide), add a momentary pressed state
   on Enter, and verify at 10 ft on a real TV (§4). Keep scale off tiles (§12.7); scale is fine for
   footer/preview buttons.
5. **Text floors.** Raise ruler, gap/no-data, footer hints/status, focused panel meta, and
   cast/person text toward the Amazon/Microsoft floors (≈24–28 px at 1080p reference) by trimming
   content before shrinking type; re-test 720p so vmin clamps don't reintroduce sub-floor sizes
   (§4).
6. **Safe-area chrome.** Increase shell insets for interactive/text regions toward ~5% sides / ~3%
   top-bottom (backgrounds/video stay full-bleed); ensure focus rings never sit in the outer 5%
   (§5).

### P1 — important TV-quality gaps

7. **Guide travel keys.** Map FF/REW (and PageUp/PageDown where present) to ∓1 h/±3 h paging and a
   dedicated "Now" jump in guide focus (TimeGrid FF/REW + instant-replay-to-now, §7); keep footer
   buttons as accelerators, not the only path (§3). Decide wrap-vs-stop for ↑/↓ at list ends and
   test (spatial memory, §11); fullscreen surf wrap is conventional, guide wrap is surprising.
8. **Fullscreen transport + options.** Formalise Enter=HUD toggle (already recalls bar), add
   Play/Pause/MediaPlayPause, ←/→ seek ±10/30 s with on-screen position/time (clamped to programme
   bounds for live), and an instant-replay action (10–25 s, captions-on-replay optional per §8);
   move audio/subtitle controls into the fullscreen HUD, honouring remembered prefs (§8,
   §12.3–12.4). Never trap the user: any keypress after idle-HUD timeout returns to clean playback
   (BBC §8).
9. **Measure, then de-tick.** Instrument key→focus-paint, tune→first-frame, and EPG-ready timings
   (Roku beacon points, §6) in console/footer diagnostics; memoise rows/schedules so the 1 s clock
   updates only time-sensitive leaves (now line, remaining, clock) instead of re-laying the grid;
   make row scrolling instant when repeatedly paging (§6, §13).
10. **Foreground errors, plain language.** Centred dialog with retry/fix action for
login/network/playback failures (map raw server errors to human causes: unreachable server, wrong
password, expired session → re-login); keep footer status for non-fatal info only (§9). Surface
empty-pool channels in the guide itself, not just the editor (§9).
11. **Restore context on relaunch.** Persist last channel (exists) plus focus anchor, window shift,
and (for non-live tunes) playback position per item; on return offer resume-vs-restart for VOD-like
tunes per Instant Resume guidance (§8). Live stays "current live point".
12. **One focus story for mouse+remote.** Hover sets a footprint only; the details panel already
falls back to keyboard focus on mouse-leave — keep that, but ensure Tab/DOM focus and virtual focus
can't diverge after P0-1 (§2).

### P2 — polish and escape hatches

13. **Lean-forward companion path for login/settings/slots.** QR/deep-link from the TV
login/settings screens to the same SPA's form on a phone (BBC second-screen, §10), or at minimum
copyable/exportable config summary; keep remote-only paths complete but acknowledge in hints that
keyboard/phone is easier for typing-heavy editing (§10).
14. **Artwork landmark in focused panel.** Test a small poster/backdrop in `FocusedPanel`/MoreInfo
header as a spatial landmark (§11), gated by decode/overdraw budget on the weakest target browser
(§6); keep tiles title-only (§7).
15. **Respect reduced motion + weak browsers.** Gate smooth-scroll, static noise animation, and
fullscreen-bar slide behind `prefers-reduced-motion` and a low-power fallback (BBC non-anim devices,
§6; Apple motion §6).
16. **Accelerators (never essential).** Channel-number entry in fullscreen, colour/menu-key
shortcuts for Guide/Settings where remotes provide them (§3) — always with visible button
equivalents.

## 15. Sources consulted (accessed 2026-12-22)

Roku (developer.roku.com/dev/docs/…): general-tv-ui-philosophy · key-design-principles ·
best-practices · remote-control-buttons · designing-for-device-capabilities · performance-guide ·
optimization-techniques · measuring-channel-performance · masterui · timegrid · rsg-sdk-timegrid ·
rsg-sdk-standing-docs-guides-focus-management (+ focus-boundary, modal-boundary, focusable-group,
key-handler) · remote-control-events · trick-mode · closed-caption · autoplay · instant-resume ·
bookmarking · certification. Short-form URLs /focus-boundary, /modal-boundary, /focusable-group
returned 404; the canonical rsg-sdk-standing-docs… URLs above were used.

Apple (developer.apple.com): HIG focus-and-selection, designing-for-tvos, typography, motion, and
UIKit focus docs. Direct `webfetch` of HIG pages returned empty/blank in this environment; claims
were cross-checked against Apple's indexed HIG/API text via search results (URLs cited inline) —
treat Apple wording as search-index snapshots, re-verify before quoting verbatim in external
material.

Amazon: Fire TV Design and UX Guidelines + Vega focus management / TVFocusGuide / WebView best
practices (developer.amazon.com). Microsoft: Designing for Xbox and TV; Gamepad and remote control
interactions; Xbox best practices (learn.microsoft.com). Google/Android TV: design-for-tv
foundations, navigation-on-tv, focus-system, layouts (design + training variants), playback
controls, TV navigation checklists (developer.android.com). BBC GEL: How to design for interactive
TV experiences (bbc.co.uk/gel). Nielsen Norman Group: Spatial Memory; Fitts's Law; Ten Usability
Heuristics (nngroup.com). Vision/legibility: ISO 24509 scope page (iso.org); JOV review of print
size/visual angle (jov.arvojournals.org).

**Could not access / not used:** Apple HIG full-page bodies (blank fetch; indexed snippets used,
flagged above); Amazon Vega pages beyond the indexable guideline/focus pages; Microsoft Fluent
*TV-specific* design system pages (current guidance found is the Xbox/WinUI 10-foot set above); no
authoritative subtitle-selection-specific UX guideline found quickly (closed-caption interaction
facts only, §8). No paywalled NN/g course material was used.

*End of report. No code was modified in producing this file; the only artifact is this RESEARCH.md.*
