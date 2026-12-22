# 06 — Artwork and content presentation

*Question: how much does the image representing a title matter, what formats/patterns
do TV UIs use, and what can a text-first EPG borrow without becoming a poster wall?*


## Distilled guidance — do / don't

**Do**
- Put imagery at the decision moment: rich artwork in the focused/details surface, title-led cells in dense grids.
- Keep one stable image per title across sessions so recognition (spatial/visual memory) works.
- Size images to their display box, crop waste, and budget decode/memory for the weakest target.
- Use poster/card aspect ratios deliberately (2:3 posters, 16:9 cards, 1:1 tiles) and spotlights sparingly to break monotony.

**Don't**
- Don't change a title's artwork casually between sessions — recognisability is the point of the image.
- Don't fill every cell with imagery: density and legibility collapse, and decode memory explodes.
- Don't use imagery that misrepresents the content (clickbait wins starts, loses satisfaction).
- Don't personalise artwork selection without engagement data to learn from.

**Assumptions & limits**
- Assumes rights-cleared, representative artwork exists in the catalogue metadata; text-only guides are a legitimate fallback where it doesn't.
- Personalisation benefits (Netflix) were measured at catalogue scale with bandit infrastructure — small/self-hosted apps should take the principles (stable, representative, budgeted), not the machinery.
- Artwork value varies by genre/title familiarity: unfamiliar titles benefit most.

## Artwork is evidence, not decoration

- Netflix's finding: artwork is “visual evidence” for why a title might be worth
  watching — a recognised actor, an exciting moment, a dramatic scene can act as proof
  for an unfamiliar title in a way synopsis text cannot
  (https://netflixtechblog.com/artwork-personalization-c589f074ad76).
- The same post's cautionary results: changing a title's artwork between sessions can
  *reduce recognisability* (user can't re-find the title they meant to watch), and
  effects are page-relative — a bold close-up works because neighbours differ; uniform
  boldness everywhere cancels out. Artwork selection also interacts with other evidence
  on screen (synopsis, trailer), so diversity across a page matters, not just per-title
  optimality (same source).
- Their personalization machinery (contextual bandits over artwork pools) is far beyond
  this research, but two transferable lessons survive: (1) different *users/audiences*
  respond to different facets of the same title (genre taste, cast recognition) —
  signals typically available are genres and cast; (2) optimise for *quality engagement*,
  not starts — their anti-clickbait labelling exists because misleading-but-attractive
  images win clicks and lose satisfaction (same source).
- Roku's best-practices table says the same thing in checklist form: provide graphics
  for every thumbnail/preview — content graphics help users decide faster and make
  browsing enjoyable (https://developer.roku.com/dev/docs/best-practices).

## Formats and patterns (Smashing Magazine's TV series)

- Three poster ratios dominate shelves: **2:3** (cinematic portrait, titles baked into
  art, dense rows), **16:9** (landscape stills/thumbnails, usually paired with text
  labels → cards), **1:1** (square, music/channel/profile tiles)
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
  All three can coexist in one app to break monotony.
- **Spotlights**: full-width (or half-width) hero treatments that interrupt uniform
  shelves to promote one item; focusable as a whole, usually with an explicit action
  label so the affordance is obvious (same source).
- PNG transparency is a deliberate tool: overlays that adapt to focused-state colour
  changes keep contrast readable without hard-edged backgrounds (same source, Part 2
  closing section).
- BBC GEL's component library formalises the smaller pieces used in prose documentation:
  metadata strips (compact key metadata for an item), cards/promos (preview without
  leaving the page), info panels (supplementary popup) — index at
  https://bbc.github.io/gel/ (component list; see also Focus doc in
  [01](01-focus-and-navigation.md)).

## The EPG exception

- Roku's TimeGrid cells themselves are title-text (+ optional small icon) — artwork
  belongs to the *focused* programme surface, not every cell
  (https://developer.roku.com/dev/docs/timegrid and SDK variant summarised in
  the sources below). The density of a guide forbids per-cell art; the moment of
  decision (focus) is where imagery earns its cost.
- The 3SS EPG case makes the same separation in production: shared component model with
  programme cards in the grid, details on selection, branding/artwork layers per
  provider applied outside the core logic (https://alex-cozma.com/case-studies/3ss —
  note: that case reports shipment/reuse, *not* measured engagement improvement, so
  treat EPG-artwork claims there as design rationale, not outcomes data).

## Applying this

1. **Artwork at the decision moment only.** In dense guides, keep cells title-led and
   put imagery in the focused-details surface (one backdrop/poster for the focused
   programme), sized to its display box and stable per title across sessions.
2. **Respect the image budget** (doc 05): displayed-size requests, cropped assets, no
   speculative preloads. If the budget can't carry art, degrade to text gracefully —
   by design, not by accident.
3. **Don't fake data with decoration.** Channel logos or per-cell art that doesn't
   correspond to real metadata (e.g. invented channel branding) misleads faster than
   honest text. Use imagery only where the source data actually provides it.
4. **Personalisation needs evidence.** Artwork selection by taste signals (genres,
   cast, history) is only defensible with engagement data to learn from; without it,
   a fixed, recognisable image per title beats algorithmic churn.

## Sources

- Netflix TechBlog — *Artwork Personalization at Netflix* (2017):
  https://netflixtechblog.com/artwork-personalization-c589f074ad76
- Roku Developer — *Best practices* (graphics for every thumbnail):
  https://developer.roku.com/dev/docs/best-practices
- Roku Developer — *TimeGrid* (cell content fields):
  https://developer.roku.com/dev/docs/timegrid;
  https://developer.roku.com/dev/docs/rsg-sdk-timegrid
- Smashing Magazine — *Designing For TV (Part 2)* (poster ratios, spotlights, PNG
  transparency):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
- BBC GEL — component index (metadata strips, cards, promos, info panels):
  https://bbc.github.io/gel/
- Alex Cozma — *3SS: Designing an EPG across seven platform types*:
  https://alex-cozma.com/case-studies/3ss
- Image-budget constraints: [05 — Performance on low-end TV hardware](05-performance-low-end-devices.md);
  Netflix surface-cache accounting:
  https://netflixtechblog.com/bringing-rich-experiences-to-memory-constrained-tv-devices-6de771eabb16
