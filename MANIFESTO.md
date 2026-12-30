# MANIFESTO - A design system for television interfaces

> Working name: **TenFoot** - a reusable, themable design system for building
> strong television interfaces: focus-first components and layouts for lean-back,
> 10-foot interaction, distilled from the public research of the platforms and
> services that have spent the most money learning how humans use TVs.

This document declares what we are building and why. The evidence lives in
[`docs/`](docs/AGENTS.md) (numbered 01–23, plus the layout anatomy in
doc 11 and the focused EPG manual in doc 12); this manifesto is the
distillation a builder should be able to act on without re-reading all of it.

## Why

Television interaction is not desktop interaction on a bigger screen. The viewer
is metres away, reclined, often distracted, sharing the screen communally,
holding a remote with six meaningful buttons, on hardware that may be a decade
old. Every major platform - Apple, Google/Android TV, Amazon Fire TV, Roku,
Samsung, LG - converged on the same answers to these constraints through
millions of living rooms of testing. That research is public. This system
exists to encode it once, as reusable components, instead of re-learning it
per project.

## What we are building

A **design system**, not an app:

- **Reusable** - components and patterns that compose into browse surfaces,
  programme guides, playback, search, settings, and dialogs, in any content
  product.
- **Themable** - every visual decision is a token (colour, type scale, spacing,
  radius, focus treatment, card ratio); a brand re-skins the system without
  touching behaviour.
- **Focus-first** - because on TV the focus indicator *is* the cursor, the
  accessibility surface, and the primary visual hierarchy. It is engineered
  before any layout.
- **Portable** - principles stated in terms of interfaces and people, not one
  framework or vendor; implementations may target React first, but nothing in
  the design depends on it.

We are not building: a content backend, a recommendation engine, a copy of any
vendor's proprietary UI assets, or platform-specific API integrations. We are
building the interaction layer those things sit on.

## First principles

1. **Content first; UI invisible.** The viewer's goal is to watch something.
   Every element that draws attention to itself instead of the content is a cost
   charged against that goal (doc 07).
2. **Focus is the cursor.** Exactly one element has focus, owned centrally,
   always findable from the couch. Losing focus reads as "the app froze" -
   there is no clicking your way out (doc 01).
3. **Minimum clicks to consumption.** Home → watching in a few presses; previews
   and auto-tune where lawful; no hidden menus guarding critical functions.
4. **Legible at 10 feet, safe on every panel.** Text floors by angular size,
   high contrast, safe-area insets for anything interactive; artwork may bleed,
   chrome may not (doc 02).
5. **Predictable keys.** Few always-true rules: arrows move focus, Enter selects,
   Back always goes somewhere sensible immediately. Exceptions are design debt.
6. **Forgiving by default.** Plain-language errors with a way forward, honest
   empty/loading states, no dead ends, no confirmation gates on safe actions.
7. **Performance is UX.** Named moments (launch, guide-ready, tune→first frame,
   channel change) have budgets; the weakest target device defines the design,
   and degraded variants are designed up front, not bolted on (doc 05).
8. **Accessible by construction.** Screen-reader announcements, captions and
   audio-description as first-class tracks, text scaling, colour-independent
   state - checked eyes-free, not audited as an afterthought (docs 15–16).
9. **Time and locale are data, not formatting afterthoughts.** Instants in UTC,
   wall-clock only at render; DST fold/gap policies explicit; dates, numbers,
   and layout direction come from locale machinery (docs 13–14).
10. **Honest data.** Missing, stale, or duplicated metadata gets labelled states
    and repair paths - never blank confidence (doc 21).

## Architecture - five layers

```
Surfaces        Browse · Details · Guide (EPG) · Player HUD · Search · Settings/Dialog
Primitives      Rail · TopBar · Hero · Shelf · Card · Grid · Panel · Button
States          Skeleton · Empty · Error · NoData · OffAir · Loading · Progress
Focus engine    Provider · Spatial nav · Zones/boundaries · Memory · Footprints
Foundations     Tokens: colour · type · space · safe-area · motion · focus ring
```

- **Foundations** - design tokens only: luminance-stepped near-black surfaces,
  saturated state accents, a 5–6-step type scale with hard floors, safe-area
  insets, fast compositor-only motion, and the focus-ring treatment. Every
  length derives from one unit, cadence (`--cadence`, 4px at a 1080p
  reference, fluid with viewport): nothing is a static measurement.
  Themes swap tokens; components never hardcode values.
- **Focus engine** - the single source of truth for where focus is: a focus
  path/state, spatial navigation over focusable elements only, explicit neighbour
  overrides for grotesque layouts, zones with modal trapping, per-region focus
  memory, and a footprint shown where focus will return. Validated in dev:
  exactly one focused, at least one focused.
- **Primitives** - `SafeArea`, `Rail`/`TopBar`, `Hero`, `Shelf`, `Card`
  (2:3 poster / 16:9 landscape variants), `Grid`, `Panel`, `Button` - each with
  focused/hovered/selected/disabled/pressed states, never colour alone.
- **Surfaces** - composed screens: browse (rail + hero + shelves), details,
  the programme guide (rail + time ruler + rows + now line + past screen +
  focused panel, doc 12), player (sparse chrome, timed HUD, options surface),
  search (grid keyboard + incremental results), settings/dialog (one trapped
  pattern, reused).
- **States** - skeleton, empty, error-with-retry, no-data, off-air as shared
  components, so every surface handles bad days identically (doc 08).

## Theming rules

- Themes are token sets: surface luminance steps, semantic colours (accent,
  secondary, danger, warning, success, info), type family/scale, corner
  radius, card ratio defaults, focus treatment.
- Contrast is a themed invariant, not a hope: body text targets ≥7:1 at 10 feet;
  state always pairs colour with shape/border/fill change.
- Dark-first: television is watched in dim rooms; light themes, if offered, are
  full token sets designed for bright rooms - not inversions.
- Reduced motion and low-power variants are theme-level switches, designed in
  from the start (docs 02, 05).

## Visual restraint: fewer lines, quieter surfaces

Keep interfaces visually quiet. The viewer should see content, focus, and
state, not the chrome that draws boxes around them.

- Separate regions with surface luminance steps, spacing, and alignment first.
  Borders are not decoration.
- Reserve borders and outlines for jobs the research gives them: the thick
  focus ring; colour-independent state cues such as off-air/no-data patterns,
  loading/stale notices, empty states, and repaired-data warnings; a control
  affordance where fill alone is not enough; and chips over variable artwork
  for legibility (docs 01, 02, 11, 12).
- Never frame every cell, row, column, panel, and card with lines. Stacked
  decorative borders read as grid noise and compete with the one focus ring
  ([doc 07](docs/07-philosophy-and-cognitive-load.md),
  [doc 11](docs/11-layout-anatomy-across-platforms.md),
  [doc 12](docs/12-epg-design.md)).
- When removing a border, replace its job with spacing, surface contrast,
  pattern, or an explicit label; do not substitute another line
  ([doc 02](docs/02-legibility-layout-colour.md),
  [doc 12](docs/12-epg-design.md)).
- A single divider is acceptable where an axis genuinely needs it, such as
  between passive channel identities; it should stay scoped to that axis
  rather than sweeping across the whole grid.

## Quality gates (how we know it's working)

- **Stopwatch test:** first-time user, remote only, home → playing a specific item
  in under ~10 s; 30 s+ means the architecture is wrong (doc 17).
- **Eyes-free pass:** screen-reader evaluation with the screen ignored - every
  control reachable, labelled, announced (doc 15).
- **Focus audit:** exactly one visible focus at all times, including inside
  modals; previous footprint restored on close.
- **Weakest-device pass:** low-end TV/browser, measured moments within budget,
  degraded variants exercised (doc 05).
- **Legibility check at distance:** smallest text at floor size, focus ring
  unmissable at 3 m, nothing critical in the outer safe-area margins (doc 02).

## How decisions are made

Evidence hierarchy: platform certification > platform guidelines > first-party
engineering (Netflix, BBC, platform teams) > practitioner case studies >
secondary commentary - labelled as such wherever used. Where sources conflict
(OK-button semantics, scrub conventions, exit confirmation, budget numbers),
doc 10 records the conflict and the adopted resolution; resolutions are
revisited when target hardware changes, not by taste. Principles transfer;
mechanisms (a vendor's focus chains, beacons, reserved buttons) do not -
translate, don't transplant.

## What success looks like

A builder opens this repo, reads this manifesto and the relevant numbered doc,
and ships a TV surface whose focus behaviour, legibility, loading/error states,
playback chrome, and time/locale handling are correct by construction - in
minutes, in a new theme, without re-deriving a decade of platform research.
That is the system working as intended.

## Further reading within this repo

- [`docs/AGENTS.md`](docs/AGENTS.md) - table of contents for the full
  research library (docs 01–12, then 13–16 gap-fills, 17–23 follow-ups):
  focus, legibility, EPGs, playback, performance, artwork, philosophy,
  errors/sign-in, discovery, conflicts, accessibility, audio description,
  localisation, time, evaluation, profiles, competitor guides, live-viewing
  psychology, metadata quality, failure states, and rating systems.
- [`LINKS.md`](LINKS.md) - the curated source directory these documents
  were mined from.
