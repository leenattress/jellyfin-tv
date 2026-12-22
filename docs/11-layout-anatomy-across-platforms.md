# 11 — Layout anatomy: shared patterns across TV platforms and top apps

*Question: stripped of branding, what layout grammar do major TV platforms
(Apple tvOS, Android/Google TV, Samsung Tizen, LG webOS, Amazon Fire TV, Roku)
and flagship apps (Netflix, Prime Video, YouTube TV, Apple TV) actually share —
and where do they diverge?*

## How this was “seen” (method and honesty about images)

No live-TV capture was available. Layouts were inspected from **published
screenshots and guideline diagrams**, rendered and read as images:

- App screenshots hosted with Smashing Magazine's TV design series — Netflix home and
  expanded menu, Fire TV home, YouTube TV home and players, Prime Video X-Ray,
  Roku search (source URLs in Sources).
- Vendor guideline pages rendered in a browser and screenshotted: Apple HIG
  (Designing for tvOS, Focus and selection, Layout), Android TV Layouts,
  Amazon Fire TV Design Guidelines, Roku Master UI. Samsung's design pages were
  cookie-walled in the browser; its layout rules below come from its published
  checklist text, not screenshots. LG's pages likewise yielded text rules, not
  usable layout imagery.

Consequences: the Netflix expanded-menu and Fire TV home shots are
**period examples** (older UI generations); treat measurements as pattern
evidence, not current-pixel truth. Where a platform section says “not observed,”
that gap is stated rather than filled from memory.

## Distilled guidance — do / don't

**Do**

- Give the screen a stable anatomy: persistent navigation on one edge, a hero/spotlight
  zone, horizontal shelves/rows, a focused-details surface, and a status/footer zone.
- Let the last item in a horizontal row peek/clip at the right edge — it signals
  “more this way” without instructions.
- Make the focused cell unmissable: thick contrasting border around the artwork cell
  (white/colored ring), never colour alone.
- Keep cells consistent within a surface: one aspect ratio per shelf type, title
  either baked into art (posters) or consistently below the thumb (cards), badges in
  consistent corners (duration, new/recently-added).
- Let hero artwork bleed edge-to-edge while keeping text/CTAs inside safe insets.
- Keep playback chrome sparse and timed: progress + times always in the same places,
  options (audio/subtitles) discoverable in the fullscreen surface (doc 04).

**Don't**

- Don't hide primary navigation behind a menu button users must discover; persist nav
  on an edge (icon rail) or a visible bar.
- Don't put competing highlights on screen at once (row + cell + playing states) —
  one focus indicator wins (doc 01).
- Don't cram metadata into every cell when the focused-details surface exists
  (title-only cells, doc 03).
- Don't use icon-only control rows without labels at the point of focus — crypic
  circles were the weakest element in the richest player observed (YouTube, below).
- Don't let overlays (menus, info cards) render over text they make illegible.

**Assumptions & limits**

- Screenshots span multiple UI generations and regions; patterns below are the
  *stable* grammar across them, not any one version's pixels.
- Vendor home screens (Fire TV, Google TV, webOS, Tizen, Roku) are launchers, not
  apps; their anatomy informs chrome/nav/hero conventions, not app-internal layout.
- No Apple TV *app* screenshot was obtained (HIG pages show focus diagrams and
  system concepts, not the TV app's home layout); Apple claims below rest on HIG
  text/diagrams only.

## The shared layout grammar

Across every platform/app inspected, screens decompose into the same zones:

| Zone | Shared pattern | Evidence |
|---|---|---|
| Persistent navigation | Ablated icon rail on the left edge (expands on focus) or a top nav bar; always visible, always focusable | Netflix home (icons-only rail, red active bar), Netflix expanded menu (labels appear, background dims), YouTube TV (icon rail), Fire TV (top nav row with app tiles) |
| Hero / spotlight | Full-bleed artwork occupying the top ~½–⅔, title + meta chips + description + CTA overlaid left, gradient scrim into the page below | Netflix home (film hero over shelves), Fire TV home (billboard + carousel dots + pill CTA) |
| Shelves / rows | Horizontal rows of cards/posters; vertical movement switches rows, horizontal moves within; last item clipped at right edge = “more” signal | Netflix, Fire TV, YouTube TV screenshots; Smashing layout analysis |
| Cards | One aspect ratio per surface: 2:3 posters (film/TV libraries) or 16:9 landscape cards (video-centric); title baked into poster art **or** text block below thumb — never both styles mixed in one row | Netflix 2:3 posters; YouTube 16:9 thumbs with two-line text below; Fire TV 16:9 art with baked titles |
| Focus indicator | Thick border around the focused artwork cell (white/colored), sometimes with scale; the cell, not the row, carries focus | YouTube focused thumb (white rounded ring), Fire TV focused card (white border), Apple HIG halo-ring diagram |
| Badges on art | Small, corner-consistent chips: duration bottom-right (YouTube), “Recently Added” bottom-left ribbon (Netflix) | Screenshots above |
| Section labels | Small heading above each row (“Only on Netflix”, “Continue watching”, “Home”) | Netflix/YouTube/Fire screenshots |
| Safe margins | Artwork bleeds to edges; text, CTAs, nav, and focus rings stay inset (platform numbers vary: Roku 5%, Apple 60/80pt, Amazon inner-90% — doc 02) | Vendor guidelines + screenshots (heroes bleed, buttons/labels inset) |

## Platform anatomy

### Apple tvOS (HIG, observed via browser)

- Layout doctrine: order by importance (top/leading first), align to make scanning
  easy, use indentation for hierarchy, group related items with space/containers/
  separators, progressive disclosure for density, controls visually elevated above
  content (scroll-edge effect), backgrounds extend under chrome
  (https://developer.apple.com/design/human-interface-guidelines/layout — rendered
  and screenshotted 2026-12-22).
- Focus: system halo ring around opaque cells (photo grid example in HIG screenshots),
  highlight the whole row for lists, ring for text/search fields; directional focus on
  tvOS vs focus *groups* (Tab between groups, arrows within) on iPad
  (https://developer.apple.com/design/human-interface-guidelines/focus-and-selection —
  rendered/screenshotted).
- No Apple TV *app* home screenshot was captured; do not infer its current layout
  from other Apple surfaces.

### Android / Google TV

- Canvas doctrine from the Layouts guide diagrams (screenshotted): design at
  960×540dp, aim assets at 1080p for downscale to 720p, 5% overscan margins
  (48px left/right, 27px top/bottom in the guide's numbers), “optimize with axes” —
  each direction gets a clear purpose, illustrated with a remote + focus-rectangle
  diagram; layout patterns named Horizontal Stack, Vertical Stack, Grid; structures
  single-pane/two-pane (https://developer.android.com/design/ui/tv/guides/styles/layouts).
- YouTube TV (a Google TV app, screenshot above) is the clearest consumer example of
  the resulting grammar: icon rail, breadcrumb (`HOME / Recommended`), logo top-right,
  16:9 grid with text-below-thumb cards, duration badges, “Continue watching” row below
  the fold (source in Sources).

### Samsung Tizen (text specs; screenshots cookie-walled)

- Checklist requirements that shape layout: scroll indicators whenever content exceeds
  one page; no selectable areas at the far edges of scrollable lists; focusables
  grid-aligned, never diagonal; limit font-style variety per screen
  (https://developer.samsung.com/smarttv/design/ux-checklist.html).
- Media Player spec (also doc 04): banner overlapping video top that auto-hides,
  on-screen controls reachable by 4-way + SELECT
  (https://developer.samsung.com/smarttv/design/media-player.html).

### LG webOS (text specs)

- Design principles: “no more than two ideas on screen”, larger objects, less clutter,
  flatter hierarchy; consistency of terminology/icons/controls within the app
  (https://webostv.developer.lge.com/develop/guides/design-principles).
- Self-checklist mandates: every selectable UI operable by 4-way + OK/Back **and** by
  screen cursor (hybrid pointer remote); every object shows a selection effect;
  recommended minimums 75×75px buttons / 20px text at 1080p
  (https://webostv.developer.lge.com/distribute/app-self-checklist).
- No usable layout screenshot was obtained from LG's pages; treat webOS layout
  claims as text-rule-based only.

### Amazon Fire TV (guidelines screenshot + home screenshot)

- Guidelines text (rendered): design for a 1080p canvas (960×540dp), avoid placing UI
  elements, focused item, and on-screen text in the outer 5% — keep them in the
  inner 90% safe zone
  (https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines).
- Home screen (screenshot): full-bleed hero billboard with carousel dots and a pill
  CTA (“Learn More”) over a gradient; below it a nav bar mixing system icons
  (profile, find, search, home-filled, live, saved) with **app tiles as first-class
  nav** (Netflix, Prime Video, Freevee, YouTube, Disney+, Hulu, apps, settings gear);
  content grid of 16:9 cards begins immediately below, focused card gets a white
  border, rows peek at the bottom edge (Smashing-hosted screenshot, Sources).

### Roku

- Search screen (screenshot): full-bleed seasonal illustration background; top bar with
  brand + section title left, “✱ for Options” hint + clock right; query field and
  grid keyboard on the left; results right with the focused item's metadata *above*
  its row (title, years • rating • seasons), section labels (“TV and Movies”,
  “Channels”), position counter (“1 of 20”), and a white focus border on the focused
  2:3 poster (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
  — Roku search image hosted there).
- Master UI rules (text): exit categories, save state for easy recovery, Star/Options
  reserved for the system popup during fullscreen playback
  (https://developer.roku.com/dev/docs/masterui — rendered/screenshotted).
- TimeGrid itself: doc 03.

## Top-app anatomy

### Netflix

- **Home:** collapsed icon rail (left edge, red active indicator), full-bleed hero with
  title/meta chips/description, 2:3 poster shelves overlapping the hero's gradient,
  “Recently Added” badges, row peeking at right and bottom edges (screenshot above).
- **Expanded menu (older generation):** profile + switch-profile top-left; menu list
  (Watch Now / Browse / Search / Latest / TV Shows / Movies / My List) overlays and
  *dims* the hero — background hero text ghosts through illegibly behind the menu;
  16:9 cards row sits mid-screen; Settings/Exit are small text at bottom-left
  (screenshot above; period UI, treat as pattern evidence only).
- **Player:** near-empty chrome — back, subtitles, and prev-episode icons top-left;
  bottom-left pause glyph, elapsed time, red progress bar, total time. No title, no
  menus. The minimalist pole (screenshot above).

### Prime Video / Fire TV

- **Home (Fire TV launcher, above):** hero billboard + dots + CTA pill, icon/app nav
  bar, 16:9 content grid with baked-in titles.
- **Player + X-Ray (paused):** centred title/episode over letterbox bars, giant pause
  glyph centre-screen, contextual info cards along the bottom (book/bonus/cast with
  photos), thin progress bar, elapsed/total + quality (“HD 1080p”) bottom-left,
  “View all X-Ray” and “Options” text+icon bottom-right (screenshot above).
  Lesson: contextual metadata anchors to the *scene*, not a separate details page.

### YouTube TV

- **Home:** narrow icon rail (search, home, shorts, subscriptions, library, gaming,
  settings gear at bottom), breadcrumb top-left, logo top-right, 16:9 grid with
  duration badge on the thumb and a two-line text block below (title, channel •
  views • age); focused card = thick white rounded border around the thumbnail only;
  “Continue watching” as a labelled row below (screenshot above).
- **Player (maximalist pole):** title/channel/views/date top-left over a dim;
  a row of circular icon-only buttons (info/quality/playlist/speed/like/dislike/…) with
  the focused one filled white and labelled (“Speed”); time readout right; full-width
  thin progress; related-content thumbnails peeking along the bottom; explicit
  “Back” hint bottom-right (screenshot above). The icon row is the weakest element
  observed — ten unlabeled circles whose meaning depends on memorised glyphs.

### Apple TV app

- Not screenshot-verified in this pass (see Method). HIG concepts that *do* transfer:
  parallax artwork layers behind focus, Top Shelf extensions surfacing content on the
  home screen, and system focus effects (scale + illumination + shadow) rather than
  custom rings (https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos —
  rendered/screenshotted; focus behaviour from the Focus and selection page above).

## Strong shared patterns (the convergence)

1. **Edge rail + hero + shelves is the universal home grammar.** Every consumer surface
   inspected uses persistent left/top navigation, a billboard hero, and horizontal
   rows — in that order. (Netflix, YouTube, Fire TV screenshots; Roku search is the
   same grammar rotated into a search form.)
2. **The peek is the scroll affordance.** Last card clipped at the right/bottom edge in
   every home screenshot — no arrows, no scrollbars needed to say “more this way”.
3. **Focus lives on the artwork cell**, expressed as a thick contrasting border
   (YouTube/Fire/Apple halo), sometimes with scale. Text-below-thumb (YouTube) keeps
   the ring on the picture; baked-title posters (Netflix/Prime) put the ring around
   the whole card.
4. **Two text models, never mixed in one row:** title baked into poster art, or title
   as a text block under a 16:9 thumb with channel/meta lines under it.
5. **Badges are corner furniture:** duration bottom-right, novelty ribbons
   bottom-left — small, consistent, and never centre-screen.
6. **Players converge on the same skeleton:** thin full-width progress, elapsed/total
   times at its ends, transport glyphs bottom-left or centre, options (subtitles/
   audio) as icons at a top corner (Netflix) or text+icon at bottom-right (Prime).
   They diverge in density: Netflix ≈3 controls, Prime adds contextual cards,
   YouTube ≈10 icon buttons + related row.
7. **Metadata follows focus, not the grid.** Focused-item details live above the row
   (Roku search result header), in a bottom panel (our FocusedPanel pattern, doc 03),
   or as scene-anchored cards (Prime X-Ray) — never crammed into every cell.

## What works / what doesn't (observed)

**Works well**
- Collapsed-to-expanded rail (Netflix): one keypress shows labels, background dims to
  signal modality — but hero text ghosting behind the dim is a legibility cost to copy
  carefully.
- Carousel dots + pill CTA on Fire TV hero: progress through hero items is visible
  without text.
- Duration badge bottom-right (YouTube): readable glance information, zero layout cost.
- Prime X-Ray cards: context (cast, bonus) anchored to the paused scene; text+icon
  “Options” label is discoverable where icon-only rows are not.

**Poorly**
- YouTube player's ten icon-only circles (only the focused one labelled) — recognition
  fails; glyphs must be memorised.
- Fire TV nav bar: system icons, app tiles, and settings gear compete at equal weight;
  the current section label (“Home”) floats disconnected under the bar.
- Netflix menu overlay: hero synopsis remains faintly visible behind the scrim,
  competing with menu text at 10 feet.
- Any surface where slide-over/dimmed content remains partially readable (see doc 01
  on modal leakage in input terms; here it's purely visual noise).

## Applying this

For a television interface of your own, start from the shared grammar and diverge
deliberately, one axis at a time:

1. **Chrome:** persistent edge rail (icons, expand-on-focus) *or* top nav bar — pick
   one; everything else is content.
2. **Hero:** full-bleed art, title/meta/description left-aligned over a scrim, one CTA;
   shelves overlap its gradient rather than starting below a hard edge.
3. **Rows:** one card geometry per row type (2:3 posters for libraries, 16:9 cards with
   text below for video feeds); last item peeks; section label above every row.
4. **Focus:** thick border on the artwork cell + fill change; scale only as a secondary
   cue on sparse surfaces, never on dense grids.
5. **Details:** focused-item metadata in one anchored surface (panel above/below the
   grid, or scene cards in playback) — cells stay title-led.
6. **Playback:** sparse bottom chrome (progress + times), options in the fullscreen
   surface, related/contextual content as a peek row — not a second page.

## Sources

Screenshots (inspected as images, 2026-12-22) and their hosts:

- Netflix home, expanded menu, player; Fire TV home; Prime X-Ray; YouTube TV home
  and player; Roku search — via Smashing Magazine, *Designing For TV* Parts 1–2:
  https://www.smashingmagazine.com/2025/08/designing-tv-evergreen-pattern-shapes-tv-experiences/
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/

Guideline pages rendered in browser and screenshotted:

- Apple — *Designing for tvOS*: https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos
- Apple — *Focus and selection*: https://developer.apple.com/design/human-interface-guidelines/focus-and-selection
- Apple — *Layout* (visual hierarchy, adaptability, guides/safe areas):
  https://developer.apple.com/design/human-interface-guidelines/layout
- Android Developers — *Layouts* (design canvas, overscan, optimize-with-axes diagrams):
  https://developer.android.com/design/ui/tv/guides/styles/layouts
- Amazon — *Fire TV Design and UX Guidelines* (overscan/safe zone):
  https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines
- Roku — *Roku's master UI* (exit/settings/Star behaviour):
  https://developer.roku.com/dev/docs/masterui

Text-spec sources (screenshots unavailable or cookie-walled):

- Samsung — *UX Checklist*: https://developer.samsung.com/smarttv/design/ux-checklist.html
- Samsung — *Media Player*: https://developer.samsung.com/smarttv/design/media-player.html
- LG webOS TV — *Design Principles*: https://webostv.developer.lge.com/develop/guides/design-principles
- LG webOS TV — *App Self Checklist*: https://webostv.developer.lge.com/distribute/app-self-checklist

Related docs in this set: [01](01-focus-and-navigation.md) ·
[02](02-legibility-layout-colour.md) · [03](03-epg-patterns.md) ·
[04](04-playback-controls.md) · [06](06-artwork-and-content-presentation.md)
