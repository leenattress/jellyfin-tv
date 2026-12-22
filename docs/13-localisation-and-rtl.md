# 13 — Localisation and right-to-left layout

*Question: what actually has to mirror, translate, or merely reformat when the same
TV interface ships into another language or a right-to-left (RTL) locale?*

## Distilled guidance — do / don't

**Do**

- Externalise every user-visible string (including image-baked text) into localisable
  resources, with a complete default set that covers every string — a missing default
  is a crash in unsupported locales, not a fallback.
- Mirror the *layout direction* in RTL: navigation origin, alignment, progression
  arrows, and reading order flip; media timelines are the exception (below).
- Align paragraphs by their own language, and keep list alignment consistent across
  all items including foreign-script ones.
- Let platform/locale formatters handle dates, times, numbers, and currencies —
  number systems (Western vs Eastern Arabic digits) vary by country and even within
  a country; don't hardcode digit shapes.
- Design for untested locales: assume the device locale may be one you can't test,
  and fail gracefully to the default set.

**Don't**

- Don't hardcode strings in code, or bake text into images you will later need to re-render per locale.
- Don't mirror things that shouldn't mirror: media playback direction, clocks, and
  timelines stay left-to-right in virtually all locales.
- Don't mix alignment conventions inside one list (some items left, some right) —
  scanning breaks (Apple's ✗ example, below).
- Don't assume the default language's strings fit: translated strings expand; buttons
  and cells must tolerate growth (see also doc 02).

**Assumptions & limits**

- Assumes the platform/browser supplies locale detection and formatting (BCP-47 tags,
  system formatters). Where it doesn't, the app must bring its own — and own the gaps.
- RTL mirroring assumes the underlying platform supports layout-direction flipping;
  where it doesn't, mirroring must be done manually and tested per component.
- Number-system choice is locale policy, not preference: the same language uses
  different numerals in different countries (Apple, below).

## Text alignment and reading order

Apple's RTL guidance (rendered and screenshotted, 2026-12-22) makes the core rules
visual:

- Adjust text alignment to match interface direction when the system doesn't do it
  automatically: left-aligned in LTR becomes right-aligned in RTL, with the alignment
  edge mirroring (https://developer.apple.com/design/human-interface-guidelines/right-to-left).
- Align a paragraph by *its language*, not the container's context: a right-aligned
  LTR paragraph makes line beginnings hard to find; one-/two-line blocks should follow
  the reading direction of the current context, longer blocks their own language
  (same source, diagrammed with Arabic/Latin examples).
- Keep list alignment consistent: reverse alignment of *all* items in an RTL list —
  including items in a different script — or scanning breaks (diagrammed ✓/✗ pair:
  uniformly right-aligned vs mixed alignment) (same source).

## Numbers, dates, and formats are locale data

- Different RTL languages use different numeral systems: Hebrew text uses Western
  Arabic numerals; Arabic text may use Western or Eastern Arabic numerals depending on
  country and region — even within one country. Number-centric apps must choose
  deliberately per locale; others should rely on system-provided representations
  (https://developer.apple.com/design/human-interface-guidelines/right-to-left).
- Format dates/times with locale-aware formatters, specifying locale (with fallbacks),
  time zone, calendar, and numbering system explicitly where they matter: the same
  instant renders as `12/19/2012` (en-US), `19/12/2012` (en-GB), `2012. 12. 19.`
  (ko-KR), Arabic-Indic digits (ar-EG), or a Japanese-era year (ja-JP) — and a UTC
  instant can be the previous local date in another zone
  (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat).
- For guides specifically: the *date* an item belongs to is locale- and zone-dependent
  (doc 14) — formatting is the visible tip of that.

## Resources, defaults, and fallback

- Android's model generalises: put UI contents in externalised resources, keep a
  **complete default set**, add locale-specific alternatives only where they differ;
  a default file missing one string crashes the app in unsupported locales rather
  than falling back (https://developer.android.com/guide/topics/resources/localization).
- Locale usually outranks other qualifiers in resource selection, and partial
  translations fall back per-string to defaults (same source) — mirroring is allowed,
  mixing is expected; design so mixed-language states still read coherently.
- Provide translator context (where the string appears, length constraints) and mark
  non-translatable placeholders explicitly (same source). Android TV additionally
  requires localised home-screen banners with text rendered per language
  (https://developer.android.com/training/tv/get-started/create, via search-indexed
  Android TV docs).

## Distribution is localisation too

- Roku's model: one package distributed to many regions, with localised store
  listings (name, description, poster, screenshots), per-region content/product
  availability, localised search feeds (e.g. Spanish feeds surface in Spanish queries
  and Spanish-majority stores), and prices displayed in the store's currency
  (https://developer.roku.com/dev/docs/channel-localization).
  Transferable lesson: localisation is a *distribution* surface (listing, search,
  pricing, availability), not only in-app strings.

## Things that should not mirror

- Media timelines and playback direction (progress always left→right).
- Clocks and time-of-day displays (numerals may localise; direction doesn't flip).
- Logos and universal playback glyphs (▶/❚❚) — mirroring media控件 would invert meaning.
- (General principle behind these: mirror *layout and reading order*, not *semantics*.)

## Applying this

For any TV interface:

1. String resources complete by default + per-locale overrides; test in an
   *unsupported* locale to prove the default path never crashes.
2. Direction-aware layout primitives (logical start/end properties, auto-mirroring
   containers) from the start — retrofitting RTL into absolute-positioned grids is
   the expensive path.
3. Locale formatters for every date/time/number/currency the UI shows; explicit
   time-zone handling for schedule data (doc 14).
4. Test in at least one RTL locale and one long-expansion locale (e.g. German)
   before calling layout done.
5. Localise the *listing* too (name, description, screenshots, banner text) — most
   users meet the app there first (Roku distribution guidance above).

## Sources

- Apple — *Right to left* (HIG; rendered/screenshotted):
  https://developer.apple.com/design/human-interface-guidelines/right-to-left
- Android Developers — *Localization* (defaults, fallback, testing):
  https://developer.android.com/guide/topics/resources/localization
- Android Developers — *Create and run a TV app* (localised banners):
  https://developer.android.com/training/tv/get-started/create
- MDN — *Intl.DateTimeFormat* (locale/timezone/calendar formatting):
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat
- Roku — *App localization* (distribution, search feeds, regional availability):
  https://developer.roku.com/dev/docs/channel-localization
- Related docs: [02](02-legibility-layout-colour.md) (text expansion),
  [14](14-time-dst-and-data-quality.md) (time semantics).
