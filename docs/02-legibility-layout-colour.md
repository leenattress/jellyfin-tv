# 02 — Legibility, layout and colour at 10 feet

*Question: how big must text and targets be at 3 metres, where on screen is it safe to
put them, and what colour/contrast survives dim rooms and cheap panels?*


## Distilled guidance — do / don't

**Do**
- Size text by angular size at viewing distance: no secondary text below ~28px at a 1080p reference; start body type around 24px+ on TV.
- Keep interactive/text content inside safe insets (~5% sides, ~3% top–bottom); let only backgrounds and video bleed to the edge.
- Use near-black surfaces with luminance-step elevation, high-chroma accents only for interactive state, and ≥7:1 body-text contrast where feasible.
- Pair colour changes with border/shape changes; never encode state by colour alone.

**Don't**
- Don't shrink type to fit more content — trim content instead.
- Don't put critical text or focus rings in the outer overscan zone.
- Don't use pure white large surfaces or pure black backgrounds (glare, banding, burn-in risk).
- Don't use thin font weights at small sizes, or red/green as the only distinction.

**Assumptions & limits**
- Floors assume ~3 m viewing distance on a typical TV; closer/desktop use relaxes them, larger screens at the same distance relax pixel floors (angular size governs).
- The 5% safe-area rule is a precaution for overscan-capable panels/set-top chains; many modern displays don't crop, but the inset costs little.
- Contrast advice assumes dim living-room viewing; bright rooms demand even more headroom.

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
  Roku's legibility principle, https://developer.roku.com/dev/docs/key-design-principles).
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

## Applying this

1. **Enforce text floors, then trim content to fit them.** Secondary text (rulers,
   captions, hints, metadata) below ~28px at a 1080p reference will be unreadable at
   3 m; the fix is fewer words, not smaller type. Check the smallest size at the
   lowest target resolution (e.g. 720p), where proportional scaling bites hardest.
2. **Keep chrome inside safe insets.** Interactive elements and their focus rings
   belong inside ~5% side / ~3% top-bottom margins; backgrounds and video may bleed.
3. **Focus must survive distance and glance-away.** Use a thick (4–8px-class),
   high-contrast ring paired with a fill change — never colour alone — and make sure
   focused, live/playing, and selected states remain distinguishable when they coincide.
4. **Design dark, elevate by luminance.** Near-black surfaces with stepwise lightness
   tiers; reserve saturated colour for interactive signals.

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
- Roku safe-area/legibility pointers: see the sources below.
