# 24 - Typography of TV: type that survives 3 metres

*Question: beyond raw size floors (doc 02), what makes TV text readable at a
glance from across the room - typeface, weight, casing, spacing, numerals,
scaling, scripts - and where do close-viewing rules stop transferring?*


## Distilled guidance - do / don't

**Do**
- Design at a 1080p reference (body ~34-36px, secondary ~28-30px), then verify 4K, where the same angular size needs roughly double the pixels (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Use a small role-based scale (5-6 sizes: display/title, heading, body, meta/label) and limit font-style variety per screen (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/; https://developer.samsung.com/smarttv/design/ux-checklist.html).
- Choose typefaces for distance: large counters, optical sizing, distinguishable letters, sans-serif for body and labels; expressive faces only at large display sizes (https://developer.android.com/design/ui/tv/guides/styles/typography).
- Set sizes in relative units honouring the user's chosen font size, line lengths around 60-70 characters, and unitless line-height (BBC GEL, https://bbc.github.io/gel/foundations/typography/).
- Use tabular (equal-width) numerals for clocks, durations, countdowns, and time rulers so digits stop jittering as values change (https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric).
- Prefer one variable font file over many static weights: fewer requests, no loading jitter (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).

**Don't**
- Don't use thin weights (100-300) at body sizes or below; strokes vanish at distance (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Don't set text in all caps for effect: all-caps is harder to read, and screen readers may spell it out as an acronym (https://bbc.github.io/gel/foundations/typography/).
- Don't set sizes, measure, or line-height in fixed pixels where user scaling must be honoured; px sizing ignores the user's font-size preference (https://bbc.github.io/gel/foundations/typography/).
- Don't justify text, and don't put body text over busy artwork without a scrim, even at passing contrast ratios (https://bbc.github.io/gel/foundations/typography/).
- Don't use decorative/handwriting faces for UI text at any size, and don't use icon fonts or exotic unicode for interface glyphs (https://developer.android.com/design/ui/tv/guides/styles/typography; https://bbc.github.io/gel/foundations/typography/).

**Assumptions & limits**
- Floors and distances inherit doc 02 (1080p reference, ~3 m, normal or corrected vision); this document adds choice and typesetting, not new size floors.
- BBC GEL's numeric sizes (15-18px body) are close-viewing web/broadcast numbers: transfer the principles (relative units, measure, leading, casing), recalibrate the numbers to doc 02 floors.
- Evidence is Latin-script first (Android TV, BBC, Atlas, Smashing). Script coverage rules below are the transferable part; per-script type engineering is out of scope - see doc 13.
- Platform type scales differ in step count (Android TV ships 15 styles, Smashing practises 5-6). The adopted resolution here: many role names, few sizes - roles for semantics, restraint for legibility.

## Size floors (summary - evidence in doc 02)

- The governing variable is angular size at ~3 m; mobile pixel wisdom is the wrong reference (doc 02).
- Converged floors: no text below ~28px at 1080p including metadata and timestamps; body 34-36px, secondary 28-30px; roughly double at 4K on the same panel; design at 1080p first, verify 4K (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Smashing's practitioner floor is lower as a *starting point* (24px where web uses 16-18px) with the rest of the scale rising proportionally; treat 24px as a minimum body size on any viewport, not the TV target (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- "When in doubt, go larger" - large minimums force concision and cap information density, which is the point (doc 02).
- Platform minimums beneath these floors exist (LG >=20px at 1080p - doc 02); certification minimums are floors for acceptance, not design targets.

## Choosing a typeface for distance

- Android TV's guidance is the most direct TV-specific statement: prefer typefaces with large counters and apt optical sizing, ensure letters are distinguishable from one another, keep a legible width (thinner lines are not instantly recognisable at a glance), pair fonts with sans-serif for body text and labels, and avoid decorative fonts entirely for UI text (https://developer.android.com/design/ui/tv/guides/styles/typography).
- Platform defaults exist because they are engineered for this: Android TV's system typeface Roboto is described by Google as optimised for legibility and clarity, and is the right default for unbranded/native-feeling UI; a distinctive brand face must still pass the same legibility tests (https://developer.android.com/design/ui/tv/guides/styles/typography).
- More personable/expressive faces belong at large sizes only (display type), with optical sizing set for the usage (https://developer.android.com/design/ui/tv/guides/styles/typography). The BBC makes the same point from the other direction: Reith was purpose-designed to improve reading for everyone regardless of ability, context, or canvas - typeface selection *is* legibility engineering, not decoration (https://bbc.github.io/gel/foundations/typography/).
- One family, several weights, beats several families: Samsung's checklist requires limiting font-style variety per screen (doc 02), and every extra family is another download on weak hardware (doc 05).

## Scale shape and roles

- Android TV organises type by role - Display, Headline, Title, Body, Label - across 15 styles, each with an intended application (https://developer.android.com/design/ui/tv/guides/styles/typography). Role names are the transferable idea: components ask for a role, not a pixel size.
- Smashing's practitioner counterpoint: reduce the platform scales (his example reduces Google's and Apple's) to a deliberate 5-6 step scale that does the heavy lifting for a whole TV interface (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- Working resolution for TV interfaces: keep the role vocabulary (display/headline/title/body/meta-label maps cleanly onto product surfaces), but implement it as 5-6 sizes, differentiating adjacent roles with weight and luminance where size cannot shrink below floors. A 15-size scale invites sub-floor sizes to sneak in at the small end.
- Sizes below body role are for supplementary information only and used sparingly (BBC GEL's rule for its own scale, principle transfers) (https://bbc.github.io/gel/foundations/typography/). On TV that means meta-labels still respect the doc 02 floor - "supplementary" never means "tiny".

## Weight, casing, and spacing

- Avoid thin weights (100-300) at body size or smaller: strokes vanish at distance, especially on VA panels with backlight bleed (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/). Android TV's glanceability rule says the same thing from the width side: thinner lines are not instantly recognisable (https://developer.android.com/design/ui/tv/guides/styles/typography).
- All caps reads worse: characters become similarly square and harder to differentiate, and many screen readers interpret all-caps text as acronyms, reading it letter by letter. Avoid almost everywhere outside genuine acronyms/initialisms (https://bbc.github.io/gel/foundations/typography/). TV UI's habit of UPPERCASE SECTION LABELS is therefore a cost, paid on every glance.
- Tracking: increase letter-spacing by roughly 10% only for genuine all-caps/abbreviations; do not add tracking to sentence-case text, whose letterforms are already designed for legibility (https://bbc.github.io/gel/foundations/typography/).
- Hierarchy inside the floors: when adjacent roles cannot differ much in size (floors compress the scale), differentiate with weight (regular body vs semibold emphasis/active) and luminance steps, not by shrinking the smaller role. The BBC differentiates links by weight plus underline rather than colour alone - the TV analogue is focused/selected text gaining weight or a filled treatment alongside the focus ring (https://bbc.github.io/gel/foundations/typography/; doc 01, doc 02).

## Measure, leading, and alignment

- Measure: WCAG 2.1 1.4.8 recommends no more than 80 characters, 60-70 better; TV practitioner guidance tightens multi-line text to under ~60-65 characters (https://bbc.github.io/gel/foundations/typography/; https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/). Set measure in `ch` units with a max-width so it shrinks with the container and with user font size - a pixel measure lengthens exactly when the user makes text bigger (https://bbc.github.io/gel/foundations/typography/).
- Leading: WCAG recommends at least 1.5 for body-passage text as a baseline, then tuned to the font's metrics (BBC GEL uses 1.375 for its serif body face as a comfortable value); headings want less, around 1.125. Always unitless multipliers, never px line-height, so leading follows the user's size (https://bbc.github.io/gel/foundations/typography/). Applied to TV: descriptions and synopses get generous leading; titles/headings tight.
- Alignment: left (start) aligned, never justified - justified text varies word spacing, disrupts layout regularity, and increases cognitive strain, with dyslexic readers benefiting most from the discipline (https://bbc.github.io/gel/foundations/typography/). In RTL, start alignment follows the mirrored layout (doc 13).
- White space rhythm: separate related elements less than unrelated ones; space paragraphs by whole lines (https://bbc.github.io/gel/foundations/typography/). On TV this is also the cheap hierarchy tool that costs no type size at all.

## Relative units and user scaling

- Pixel font sizes do not honour the user's browser/OS font-size setting; relative units (rem/em off a root set to the user's 100%) do. A non-trivial share of users change that setting (https://bbc.github.io/gel/foundations/typography/).
- TV platforms expose text-size settings too (Apple's Dynamic Type expectations for tvOS are summarised in doc 15); the contract is the same: layouts must reflow and still fit at larger scales rather than clip or overlap. Verify at 1.3x-2x text (doc 15).
- Practical consequence for token scales: sizes must be *relative-and-scaled* (a scale multiplied by viewport/angular factor and by user preference), never a fixed pixel table. Fixed px at 720p, 1080p, and 4K cannot all be right at once (doc 02), and fixed px also defeats user scaling.

## Numerals, clocks, and tabular figures

- Proportional figures change width per digit; tabular figures are all the same size so numbers align like a table (MDN, https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric). On TV they are the difference between a clock/ruler that sits still and one that breathes as digits change (20:10 becoming 20:11 is invisible; 11:11 becoming 11:12 shifts every following element if proportional).
- Apply tabular figures to: EPG time rulers and programme start/end times, durations and remaining time, countdowns, progress time labels, channel numbers, and any live-updating readout (application of the MDN mechanism to doc 03/12/14 surfaces).
- Prefer lining figures for UI times (all figures on the baseline, per MDN's definitions); oldstyle figures with descenders are a text-face feature, not a clock feature (https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric).
- Numeral *systems* are locale data, not typography taste: use locale formatters and expect non-Latin digits where the locale uses them (doc 13, doc 14). Tabular lining figures only help where the locale's digits have tabular forms in the chosen font - a font-coverage check, not an assumption.

## Text over artwork

- Contrast ratios computed against average image colour are not sufficient: character intersections with complex shapes and lines impede legibility even at passing ratios (https://bbc.github.io/gel/foundations/typography/).
- TV form of the rule: hero and focused-panel text sits on a scrim/gradient anchored to the surface colour, verified against the brightest/most detailed artwork area the text actually crosses (docs 02, 11). Badges and chips over posters get solid fills, not bare text on art.

## Scripts, glyphs, and icons

- Unicode support varies wildly by platform; unsupported code points fall back to a tofu box that can resemble a checkbox. Prefer SVG icons over icon fonts and exotic unicode glyphs: icon fonts map to esoteric code points and disintegrate into missing-glyph boxes under user font overrides (https://bbc.github.io/gel/foundations/typography/).
- Screen readers announce some unicode unexpectedly (a multiplication sign read as "times"); silence decorative symbols from the accessibility tree and keep the text label (https://bbc.github.io/gel/foundations/typography/). Emoji, where used at all, present as images with text alternatives, not bare code points (same source).
- Script coverage is a font-selection constraint, not a fallback afterthought: a brand face covering only Latin will silently substitute other faces (metrics, weight, and colour shift mid-line) for CJK, Arabic, Hebrew, Devanagari, and other scripts. Verify coverage per shipped locale, or accept and design the substitution (doc 13). This evidentiary gap is real: the TV sources above are Latin-first, so treat per-script claims as requirements to test, not settled guidance.

## Loading type on weak hardware

- One variable font file covering weight (and width) axes replaces multiple static files: fewer requests and no font-loading jitter shifting layouts on slow connections/CPUs (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- Loading type is still a budget item: fonts compete with artwork and video for decode time and memory on the weakest target (docs 05, 06). Subset aggressively to shipped scripts/roles, preload only the primary face/weight, and design the fallback stack so first paint in the fallback face does not reflow the layout when the real face lands (application of doc 05 budgets; verify on real hardware per doc 17).
- A system-font stack is a legitimate zero-download answer where brand allows: platform faces are already present, already legible at distance, and carry the platform's script coverage (Android TV's Roboto default is the documented example).

## Truncation and overflow

- Floors are non-negotiable, so overflow is solved by editing, not shrinking (doc 02). In dense surfaces the pattern is truncation in the cell plus full text in the focused-details surface (docs 06, 11, 12) - the focused moment is where long titles earn their space.
- Ellipsise over scrolling marquees for anything the user must read calmly; marquees are a glance pattern from broadcast tickers and fight the lean-back posture (application of docs 02, 07; no primary source claims marquee legibility - treat as derived guidance).
- Long-string locales (German compounds, etc.) expand 30-40% is a text-layout planning factor in doc 13; type that only fits English will clip in market. Reserve truncation behaviour for every text slot, not just titles.

## Applying this

1. Encode floors in the type scale itself (tokens), not per-component sizes: a scale whose smallest step can resolve below ~28px at the 1080p reference (or its angular equivalent) will eventually be used below floor. Scale must grow with viewport (4K doubling) and with user text-scale preference - hard pixel caps break both.
2. Name roles, implement few sizes: display/headline/title/body/meta-label semantics over 5-6 sizes, weight and luminance doing adjacent-role differentiation.
3. Default face: system sans or a verified distance-legible family; large counters, optical sizing, distinguishable glyphs; expressive faces only at display sizes. One family, subsetted, variable if downloadable.
4. Typeset like BBC GEL at web scale, recalibrated: relative units, measure in ch (60-70), unitless leading (body generous, headings tight), start-aligned, no all-caps labels (tracked abbreviations excepted), no justified text.
5. Tabular lining numerals for every clock, duration, ruler, and live counter; locale digits via formatters (docs 13-14).
6. Text over imagery always on a scrim or solid chip; test against worst-case artwork regions.
7. SVG icons and real text labels; no icon fonts, no bare exotic unicode, emoji labelled as images if used at all.
8. Overflow plan per text slot: truncate in place, full text at the focused/decision moment; never solve by shrinking under floor.
9. Verify on the weakest target at 720p and 4K, at 1.3x-2x text scale, in the shipped scripts (docs 05, 13, 15, 17).

## Sources

- UI/UX Atlas - *TV & 10-Foot UI Design* (typography checklist, 4K doubling, variable fonts, thin weights):
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/
- Smashing Magazine - *Designing For TV (Part 2)* (24px starting point, 5-6 step scale reduced from Google/Android TV and Apple scales):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
- Android Developers - *Typography* (TV Design type scale and roles, Roboto default, large counters/optical sizing/glanceability, avoid decorative fonts):
  https://developer.android.com/design/ui/tv/guides/styles/typography
- BBC GEL - *Typography* (relative units, measure in ch, unitless leading, alignment, all-caps and tracking, contrast over images, unicode/emoji):
  https://bbc.github.io/gel/foundations/typography/
- MDN - *font-variant-numeric* (tabular-nums, lining vs oldstyle figures):
  https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric
- Samsung Smart TV Design Checklist (limit font-style variety per screen; via doc 02):
  https://developer.samsung.com/smarttv/design/ux-checklist.html
- LG webOS TV App Self-Checklist (text minimums; via doc 02):
  https://webostv.developer.lge.com/distribute/app-self-checklist
- Apple Human Interface Guidelines - *Typography* (Dynamic Type expectations; indexed HIG text via doc 15, page body not fetched in this environment):
  https://developer.apple.com/design/human-interface-guidelines/typography
