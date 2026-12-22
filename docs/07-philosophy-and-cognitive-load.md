# 07 — Philosophy and cognitive load: the UI must disappear

*Question: what does decades of TV UX research say about how little a TV interface
should ask of the viewer — and how memory actually works at 10 feet?*

Synthesis of Roku, Amazon, Microsoft, BBC, and NN/g guidance.


## Distilled guidance — do / don't

**Do**
- Design for lean-back, distracted, glancing attention: fewest actions and decisions to reach something watchable.
- Describe your UI in a few always-true rules; count and minimise exceptions.
- Keep layouts stable and landmark-rich (rails, now lines, playing indicators) so spatial memory can work.
- Prefer visible options (recognition) over remembered chords and hidden menus.
- Make errors forgiving: plain language, easy back-out, always a way forward.

**Don't**
- Don't add features whose cost is explanation; if it needs a legend, redesign it.
- Don't overload one screen with multiple purposes or disconnected panels that force gaze-jumping.
- Don't differentiate on navigation novelty; differentiate on content and capability.
- Don't rearrange chrome casually — stability is a feature users have already paid to learn.

**Assumptions & limits**
- "Invisible UI" assumes the primary goal is consumption (watching), not configuration; admin/settings surfaces legitimately need more visible controls (doc 08).
- Spatial-memory benefits require repeated use of the same layout; first-run users still need obvious affordances.
- Simplicity trumps speed: shortcuts are welcome only when they don't add rules for everyone else.

## Lean-back is the constraint everything else follows from

- TV viewing is lean-back and communal, unlike lean-forward phone/computer use: viewers
  “lean back and relax… don't expect anything complicated requiring training or mental
  acrobatics”, so a TV UI should be *invisible* — focused on content, not itself
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy).
  Android TV makes the same point: at 3 m/10 ft, complex layouts and controls are not
  ideal — size text up or cut text down
  (https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv).
- Amazon Fire TV's principles converge: low information density, big well-spaced
  elements, minimal text, reasonable defaults, important content first, “focus on
  consumption” — the goal is “give me something to watch… right now”
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines).
- Microsoft's 10-foot principles: **simple** (information comparable to a phone, not a
  desktop), **coherent** (focus “clear and unmistakable”, consistent/predictable
  movement, shortest path), **captivating** (edge-to-edge, bold)
  (https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv).
- LG's design principles compress it to a rule: “no more than two ideas on screen at a
  time”, larger objects, less clutter, flatter hierarchy
  (https://webostv.developer.lge.com/develop/guides/design-principles).

## Roku's key questions, operationalized

From Roku's Key Design Principles
(https://developer.roku.com/dev/docs/key-design-principles):

- *Is it getting in the way?* Beer in one hand, remote in the other, fewest
  actions/decisions before something entertaining plays.
- *Is it easy to use?* Micro-usability (operate each element) **and** macro-usability
  (achieve the goal); “simplicity trumps speed” — reducing complexity beats reducing
  step count.
- *Is it easy to learn?* Describe the UI with the fewest “always true, simple rules”.
  Every exception costs learning; instructions in the UI are a sign of weak design.
- *Is there too much?* Start with less; eliminate features; add only on evidence.
- *Is it focused?* One screen, one purpose; everything on it serves that purpose.
- *Is it forgiving?* Easy back-up/resume, no dead ends, errors as teachable moments
  without blame or technical language.
- *Is it seamless?* Carry a relevant element across transitions for continuity; never
  make interaction wait on animation.
- *Does it flow?* Single top-down/left-to-right pass; hierarchy (size/colour/contrast/
  placement) plus blank space reduces anxiety and gaze-jumping. Android TV layout
  guidance agrees: don't bounce attention between panels; align the focus path with
  reading order (https://developer.android.com/design/ui/tv/guides/styles/layouts,
  via the sources below).

## Consistency and screen types

- Minimise screen types/templates; the home screen is the one deliberate exception and
  must be instantly recognisable when backing out to it
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy).
- Leverage platform conventions instead of differentiating on UI novelty — familiarity
  shifts attention from *how* to content
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy,
  https://developer.roku.com/dev/docs/best-practices).
- Samsung's checklist states the same as requirements: consistent patterns with the
  platform and within the app, grouped similar information, clear interaction metaphor,
  reduced visual workload (items 1.6–1.9,
  https://developer.samsung.com/smarttv/design/ux-checklist.html).

## Spatial memory: why stability is a feature

- Spatial memory lets repeat users find controls without visual search, but only when
  (a) the UI is stable (elements don't move) and (b) with repeated practice. Memory is
  anchored to boundaries and landmarks and is fuzzy — “neighbourhood”, not “street
  address” — so salient labels/thumbnails must supplement position
  (https://www.nngroup.com/articles/spatial-memory).
- Recognition over recall: make actions/options visible rather than remembered
  (https://www.nngroup.com/articles/ten-usability-heuristics).
- Broad-and-shallow structure beats narrow-and-deep for repeat retrieval; deep
  hierarchies hide the information space and slow mechanical navigation (NN/g synthesis,
  via the sources below).

## Applying this

1. **Keep an exceptions list.** Every behaviour that needs a footnote (“except in
   fullscreen…”, “← past the first item goes to the rail…”) is a learnability debt.
   Count your exceptions; when the list grows, simplify a rule instead of adding
   another.
2. **Exploit spatial memory deliberately.** Stable layout, stable order, and strong
   landmarks (rails, now lines, playing indicators) are features — rearranging chrome
   casually destroys users' muscle memory. Pair position with visible labels.
3. **Recognition over recall.** Visible buttons, labelled actions, and consistent
   placement beat remembered key chords and hidden menus.
4. **One purpose per screen.** If a screen needs a legend to explain itself, split it
   or cut it.
5. **Forgiving beats clever.** Every state — especially errors and empty results —
   needs a visible way forward in plain language (doc 08).

## Sources

- Roku — *UI philosophy*: https://developer.roku.com/dev/docs/general-tv-ui-philosophy
- Roku — *Key Design Principles*: https://developer.roku.com/dev/docs/key-design-principles
- Roku — *Best practices*: https://developer.roku.com/dev/docs/best-practices
- Amazon — *Fire TV Design and UX Guidelines*:
  https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines
- Microsoft — *Designing for Xbox and TV* (10-foot principles):
  https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv
- Android TV — *Design for TV*: https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv
- LG webOS TV — *Design Principles*: https://webostv.developer.lge.com/develop/guides/design-principles
- Samsung Developer — *UX Checklist*: https://developer.samsung.com/smarttv/design/ux-checklist.html
- Nielsen Norman Group — *Spatial Memory*: https://www.nngroup.com/articles/spatial-memory;
  *10 Usability Heuristics*: https://www.nngroup.com/articles/ten-usability-heuristics
- Synthesis base: the sources above.
