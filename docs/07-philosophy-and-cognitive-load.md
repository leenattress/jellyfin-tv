# 07 — Philosophy and cognitive load: the UI must disappear

*Question: what does decades of TV UX research say about how little a TV interface
should ask of the viewer — and how memory actually works at 10 feet?*

Source synthesis from `the combined report (git history d39dbc5)` §1 (Roku, Amazon, Microsoft, BBC, NN/g),
re-verified against this codebase on 2026-12-22.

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
  via `the combined report (git history d39dbc5)` §1).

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
  via `the combined report (git history d39dbc5)` §11).

## So what for jellyfin-tv

**Already aligned:** stable channel order (landmarks users can learn: rail, now line,
watershed, playing row), one-purpose guide screen, conventions borrowed from Roku
(cell focus, anchor-time rows — doc 03).

**Exceptions we currently ask users to learn** (each is a small violation of “fewest
always-true rules”):

1. ← past the first programme silently enters rail-zone focus (no visible label change
   beyond an accent bar).
2. ↑/↓ in fullscreen surf channels live; ↑/↓ in the guide only highlights. Same keys,
   context-dependent meaning — defensible, but it *is* an exception to teach.
3. Hover drives the focused panel for mouse users; keyboard focus drives it otherwise —
   two footprint sources that can disagree (doc 01).
4. Footer/settings controls are mouse/Tab-only while arrows are captured by the guide
   (the P0 gap in doc 10).

The design test to apply to new features: *can this be described in one always-true
sentence?* If it needs a footnote in the footer hints, redesign it.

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
- Synthesis base: `the combined report (git history d39dbc5)` §1.
