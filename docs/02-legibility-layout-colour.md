# 02 — Legibility, layout and colour at 10 feet

*Question: how big must text and targets be at 3 metres, where on screen is it safe to
put them, and what colour/contrast survives dim rooms and cheap panels?*

## Text size is angular, not nominal

- The governing variable is visual angle at ~3 m: a 32px label on a 1920×1080 TV looks
  about half as large as the same label on a laptop at arm's length — so mobile-era
  pixel wisdom (44px targets, 16px body) is the wrong reference
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Practical floors converge across sources: **no text below ~28px at 1080p** including
  metadata/timestamps (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/);
  body 34–36px, secondary 28–30px at 1080p, roughly doubling at 4K on the same panel
  (same source). Smashing's practitioner guidance: 24px is the *starting* point for TV
  type (vs 16–18px web baseline), with a deliberately small 5–6 step scale
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- Platform minimums: LG recommends ≥20px text and ≥75×75px buttons at 1920×1080
  (14px / 50×50 at 720p) (https://webostv.developer.lge.com/distribute/app-self-checklist).
  Samsung's checklist requires reducing total visual information and limiting font-style
  variety per screen (items 1.5, 1.7, https://developer.samsung.com/smarttv/design/ux-checklist.html).
- “When in doubt, go larger” — and let the large minimum force concision: bigger text
  physically caps information density, which is the point
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/;
  Roku's legibility principle, `the combined report (git history d39dbc5)` §4).
- Avoid thin weights (100–300) at body sizes; strokes vanish at distance, especially on
  VA panels with backlight bleed (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
  Line lengths under ~60–65 characters for multi-line text (same source).

## Overscan and safe areas

- The consensus safe zone is a **5% inset on all sides** (≈96px left/right, 54px
  top/bottom at 1080p); backgrounds may bleed, interactive/text content may not
  (https://developer.roku.com/dev/docs/key-design-principles;
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Platform numbers vary slightly, which is itself the lesson: Apple advises 60pt
  top/bottom and 80pt sides at 1920×1080 canvas (via Smashing's summary of Apple's
  layout guidance,
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/);
  Microsoft's TV-safe guidance (curated in the originating `LINKS.md`) is 48px
  horizontal / 27px vertical — note this is *less* conservative than the 5% rule, so
  designing to 5% covers the strictest case.
- Amazon's Fire TV layout guidance adds the sizing system: design in density-independent
  units against the *UI canvas* (960×540dp at both 1080p and 720p), never hardcode panel
  pixels, and request/decode images at displayed size including the focus-zoom factor
  (https://developer.amazon.com/docs/fire-tv/display-and-layout.html).
- Roblox's console guidelines make the same point for TVs that crop edges: keep UI in
  TV-safe areas, scale everything relatively (percentages of viewport), design at lower
  resolutions first (https://create.roblox.com/docs/production/publishing/console-guidelines).

## Colour, contrast, dark rooms

- TVs are watched in dim rooms; pure white (`#ffffff`) UI surfaces are glare
  (“bam — blinded”), so palettes should be muted/dark with brand tint rather than
  maximum luminance (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- Target **7:1 contrast for body text** (WCAG AAA) — the 4.5:1 AA floor is often not
  enough at distance in a lit living room
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
  Samsung similarly requires sufficient contrast for sunny environments and clear
  feedback states (https://developer.samsung.com/smarttv/design/ux-checklist.html).
- Pure `#000000` backgrounds band aggressively on OLED and risk burn-in from static UI;
  use near-black (Atlas suggests e.g. `oklch(8% 0.01 260)`) and build elevation from
  luminance steps instead of drop shadows, which vanish on dark surfaces
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Accents should be saturated/high-chroma for interactive states (focus rings, CTAs);
  OKLCH keeps perceived brightness consistent across hues
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Never encode state by colour alone — pair colour with border/shape/scale change
  (4.1 Use of Color; ~8% of men have red-green deficiency) (same source; BBC GEL focus
  guidance likewise requires a thick outline in a colour contrasting *every* background
  it crosses, https://bbc.github.io/gel/foundations/focus/).
- Amazon's Fire TV guidelines (via the originating `LINKS.md` curation) warn that
  oversaturated reds/oranges bleed on consumer panels — treat the most saturated
  accents as focus/state signals only, not large fills.

## So what for jellyfin-tv

**Already aligned:** dark theme, near-black greys, tabular numerals, viewport-relative
`clamp()` sizing, elevation-by-luminance (panel/cell/border steps) instead of shadows.

**Gaps:**

1. **Smallest text is well below every platform floor.** Ruler labels, gap/no-data
   captions, footer hints/status, focused-panel meta, and cast lists render ≈11–20px
   at 1080p. Per Atlas/LG/Smashing floors, secondary text should be ≥28px at 1080p —
   meaning either the chrome gets bigger or the text gets cut (the Roku move: let the
   minimum force concision). *Trim text before shrinking type.*
2. **Shell padding ≈1.2vmin** puts footer/status text inside the overscan danger zone;
   interactive chrome (focus rings included) belongs inside ~5% / 60–80px-class insets.
   Backgrounds/video can bleed; text and rings cannot.
3. **Focus indication:** our 2px inset tile outline is below the 4–8px guidance and
   competes with live-inversion + playing-row fill (see doc 01). A thicker ring +
   fill change, colour-independent, is the documented pattern.
4. **vmin scaling downside:** at 720p every `clamp(...,vmin,...)` floor shrinks
   proportionally — floors must be checked at 720p, not just 1080p (Atlas: design at
   1080p first, verify 4K; the same logic applies downward).

## Sources

- UI/UX Atlas — *TV & 10-Foot UI Design*:
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/
- LG webOS TV — *App Self Checklist* (minimum button/text recommendations):
  https://webostv.developer.lge.com/distribute/app-self-checklist
- Samsung Developer — *UX Checklist* (items 1.5, 1.7, 4.x):
  https://developer.samsung.com/smarttv/design/ux-checklist.html
- Amazon Developer — *Display and Layout (Fire TV)*:
  https://developer.amazon.com/docs/fire-tv/display-and-layout.html
- Roblox Creator Hub — *Console development guidelines* (TV-safe areas, relative sizing):
  https://create.roblox.com/docs/production/publishing/console-guidelines
- Smashing Magazine — *Designing For TV (Part 2)* (type scale, colour restraint):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
- BBC GEL — *Focus* (outline thickness/contrast, colour-alone):
  https://bbc.github.io/gel/foundations/focus/
- Roku safe-area/legibility pointers: see `the combined report (git history d39dbc5)` §§4–5.
