# 01 — Focus and navigation: the cursor is the interface

*Question: on a TV there is no pointer — how do successful platforms decide what has
focus, how arrow keys move it, and how apps avoid losing it entirely?*


## Distilled guidance — do / don't

**Do**
- Keep exactly one focused element, owned centrally, and validate it (never zero, never two).
- Make arrows move focus predictably: one axis within a group, the other between groups; preserve anchor (time/position) when changing rows.
- Trap input inside modals/panels, restore the previous footprint on close, and always leave a working focusable element on screen.
- Remember last focus per region; when the focused item disappears, fall back to a neighbour.
- Make the focus indicator thick, high-contrast, and paired with a fill change — visible at a glance from the couch.

**Don't**
- Don't let hidden background UI receive arrows while a panel is open.
- Don't create inaccessible elements that spatial navigation can never reach (middle-of-four layouts, controls buried after long lists).
- Don't rely on hover to reveal essential actions or information.
- Don't let pointer and D-pad focus diverge into two competing cursors.

**Assumptions & limits**
- Assumes directional (D-pad/keyboard) input is primary; pointer-first surfaces (touchpad/mouse remotes) need the modality rule: last focus wins when switching modes.
- Neighbour-graph and scale-on-focus techniques assume a grid layout; in dense guides, outline/fill beats scaling (crowding).
- Focus-memory benefits assume layouts are stable between visits.

## The focus engine is the product

- On LRUD (left/right/up/down) devices there is no platform-default tab order: navigation
  order is defined by the UI developer, as if every element had to specify its own
  `tabindex`. Losing focus is unrecoverable by clicking around, so “the user will think
  the app has frozen” (https://netflixtechblog.com/pass-the-remote-user-input-on-tv-devices-923f6920c9a8).
- Netflix's recurring failure modes from per-view custom focus code: (1) multiple items
  focused at once with undefined key routing, (2) something behind the top view steals
  focus, (3) pointer/LRUD mode switches causing dual or no focus, (4) a focused element
  is removed and nothing claims focus (https://netflixtechblog.com/pass-the-remote-user-input-on-tv-devices-923f6920c9a8).
  Their fix was centralisation: declarative `focused`/`focusKey` props, validation that
  exactly one element is focused and at least one is focused, a single `focusPath` owned
  by app state, and spatial navigation over a culled *focusable tree* rather than the
  whole widget tree (same source).
- Their spatial algorithm: frustum-filter candidates in the keypress direction, compute
  Minkowski-difference boxes to the focused element, pick the shortest vector; recurse
  to the parent container when nothing is found in the current group
  (https://netflixtechblog.com/pass-the-remote-user-input-on-tv-devices-923f6920c9a8).
  Structural containers can override pure geometry (“always focus `menu` first, then let
  it drive down to children”) — structure beats raw nearest-neighbour (same source).
- Pointer remotes add a modality problem: pointer motion and LRUD keys must not fight.
  Netflix treats input as modal — switching to LRUD hides the pointer and restores the
  last-focused (or a default) element; pointer-only affordances (scroll wheels) are
  hidden in LRUD mode (https://netflixtechblog.com/pass-the-remote-user-input-on-tv-devices-923f6920c9a8).
  LG's platform rule is the same shape from the other side: selectable UI must work by
  4-way keys **and** by screen cursor + OK simultaneously (mandatory items 1–2,
  https://webostv.developer.lge.com/distribute/app-self-checklist).

## Predictability beats cleverness

- Microsoft's XY-navigation guidance: layouts can make elements *inaccessible* — an
  element in the middle of four surrounding elements may never win spatial priority —
  and the fix is explicit per-control overrides (`XYFocusLeft/Right/Up/Down`), including
  self-reference to block movement in a direction
  (https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions).
- “Path of least clicks”: don't park a non-interactive element between two priority
  actions; moving it *above* the Play button removes a wasted step
  (https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions).
- Elements after a long scrolling list are effectively hidden: either place global
  actions *before* the list, against the scroll direction, or use a context menu
  (Menu button) instead of a bottom command bar requiring 50 presses
  (https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions).
- Samsung's checklist codifies the geometry version: focusable objects must be aligned
  in grids, not diagonally; selectable areas must not sit at the far edges of scrollable
  lists; only one object focused at a time, clearly recognisable, with a consistent
  focus pattern (items 1.3, 1.4, 4.2–4.4,
  https://developer.samsung.com/smarttv/design/ux-checklist.html).
- Xbox **focus engagement** solves trapping inside complex controls (scrubbers, lists):
  engage with A/Select to interact inside, B/Back to disengage and regain travel
  (https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions).
  The web analogue: when a region captures arrows (a guide grid), an explicit
  engage/disengage key contract is needed — see “So what” below.
- Roblox's console guidelines state the baseline plainly: baseline navigation (four
  directions + select + back) must reach *every* interactive element; because console
  input is sequential, key actions must be only a few moves away; add supplemental
  buttons/shortcuts to speed traversal (https://create.roblox.com/docs/production/publishing/console-guidelines).

## Focus must be visible, singular, and remembered

- BBC GEL's focus guidance (web/keyboard, but the principles transfer): only interactive
  elements belong in focus order; focus order must match visual order (avoid positive
  `tabindex` and CSS reordering of interactive content); provide your own thick,
  high-contrast `:focus` outline instead of browser defaults; suppress it for mouse
  users with `:focus-visible`; never trap focus — use `inert` on background content
  behind dialogs instead of confining tab order (https://bbc.github.io/gel/foundations/focus/).
- UI/UX Atlas quantifies the TV version: minimum 4px focus ring (many platforms 6–8px),
  paired with 1.05–1.1× scale and a background shift — and never colour alone
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- **Focus memory**: returning to a section should restore the last focused item, not
  reset to the first; otherwise re-finding item 15 costs 15 presses every time
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Focus *engagement* visuals: Apple/Microsoft both require a momentary pressed/selected
  state distinct from focused (see the sources below for the five-state model);
  Xbox “Reveal focus” animates a glow so users can *predict* where focus is going
  (https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions).

## Axis roles and efficient movement

- The most efficient TV movement model: one axis moves *within* a group, the other
  switches *between* groups — either orientation works if consistent (horizontal shelves:
  ←/→ within, ↑/↓ between). Every step costs a press, so group switches must never
  require traversing the group (Smashing Magazine, Part 2,
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- Long-press multiplies buttons: hold to accelerate scrolling/seeking, hold OK for a
  contextual menu (same source). Context remapping is the other multiplier: the same
  buttons do different, location-appropriate things (Prime Video's ↑-for-X-Ray during
  playback is their example) (same source).
- On-screen keyboards are the worst case of sequential movement: typing “hey there” is
  ~9 keystrokes on mobile but ~38 moves+selects on a TV grid keyboard (same source) —
  which is why search/login flows must minimise typing (see the sources below).

## Focus states, memory, and footprints

- Focus is not binary. Apple tvOS defines up to five visually distinct states —
  unfocused (less prominent), focused (elevated, larger, illuminated), chosen/pressed
  (instant feedback), selected, and unavailable (inactive, no shadow)
  (https://developer.apple.com/design/human-interface-guidelines/focus-and-selection).
  Android TV's focus system expresses default/focused/pressed (+enabled/disabled/
  selected) via scale (1.025×/1.05×/1.1×), border/outline, glow, and colour
  (https://developer.android.com/design/ui/tv/guides/styles/focus-system).
  Scale caveat in dense grids: enlarged items must not crowd neighbours — outline/fill
  is the safer emphasis for EPG tiles (doc 02, doc 10 conflict 7).
- Roku's modern focus model names the mechanisms: boundaries support
  **`rememberLastFocus`** (restore last child on re-entry), `initialFocus`, grid/linear
  strategies or explicit neighbour maps, skipping items that can't receive focus, and
  falling back to previous/next neighbour when the focused item is removed; inactive
  regions show a dimmed “footprint” of where focus was/will return (`hasFootprint` vs
  `hasReturnFootprint`)
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focus-boundary).
  Modal boundaries record the invoker's focus, transfer it in, restore it on close in
  the same batched update, and give even childless dialogs a hidden dummy focusable so
  dismiss keys have an owner
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-modal-boundary).
- Neighbour selection order in Roku's `FocusableGroup` is preferred → remembered →
  first, declared via `nextFocusUp/Down/Left/Right`; recreating components with a
  reactive `gainFocus` makes focus jump back to the initial item — a warning that
  applies directly to framework re-mounts of grid rows
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focusable-group).
- Hold/release correctness: a press and its release can land on different handlers if
  focus moves during a hold; handlers spanning both edges need key-capture pinning
  (https://developer.roku.com/dev/docs/rsg-sdk-standing-docs-guides-focus-management-focus-boundary).
- Fitts/Hick translation for D-pads: movement time grows with distance and shrinks with
  target size; choice time grows with information load — big, close, few targets win,
  crowded small targets invite overshoot
  (https://www.nngroup.com/articles/fitts-law, see Sources).

## Applying this

Portable checklist for any TV interface:

1. **One focus owner.** Exactly one element is focused at a time, owned centrally
   (a focus path/state at the root), never several components competing. Validate:
   never zero focused, never two focused.
2. **Modal trapping.** Opening a panel/dialog transfers exclusive key ownership into
   it, dims/inerts the content behind, and restores the previous footprint on close
   (`rememberLastFocus`). Arrows must never move hidden UI.
3. **Focus memory per region.** Returning to a section restores its last focused item;
   when the focused item is removed, fall back to a neighbour — never to nothing.
4. **Hover is a footprint preview, not focus.** Pointer position may preview details,
   but committed focus (and the details it drives) must be one thing, convergent
   between pointer and D-pad.
5. **Make zone changes visible.** Entering a rail/sidebar zone, engaging a control, or
   switching input modality should be obvious without instructions.

## Sources

- Netflix TechBlog — *Pass the Remote: User Input on TV Devices* (2017):
  https://netflixtechblog.com/pass-the-remote-user-input-on-tv-devices-923f6920c9a8
- Microsoft Learn — *Gamepad and remote control interactions*:
  https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions
- BBC GEL — *Focus* (foundations): https://bbc.github.io/gel/foundations/focus/
- Samsung Developer — *UX Checklist*: https://developer.samsung.com/smarttv/design/ux-checklist.html
- LG webOS TV — *App Self Checklist* (UX mandatory/recommended items):
  https://webostv.developer.lge.com/distribute/app-self-checklist
- Roblox Creator Hub — *Console development guidelines*:
  https://create.roblox.com/docs/production/publishing/console-guidelines
- Smashing Magazine — *Designing For TV (Part 2)*, Milan Balać (2025):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
- UI/UX Atlas — *TV & 10-Foot UI Design*:
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/
- Plus Roku focus-boundary/modal material and Apple focus states in the sources below.
