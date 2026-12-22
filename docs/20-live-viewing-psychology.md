# 20 — Live-viewing psychology: zapping, grazing, and background TV

*Question: how do people actually behave with a remote in their hand — how fast do
they switch, why, and what does that imply for channel-change speed, banners, and
preview design?*

Evidence base is older broadcast-era research (pre-streaming remotes) plus
platform guidance from the research set. Numbers below are study results, not
universal constants — methods differ and that variance is itself a finding.

## Distilled guidance — do / don't

**Do**

- Optimise channel change as a first-class metric: tune→first-frame fast, instant
  feedback (static/tuning state) while the stream catches up.
- Assume a large share of switching is *sampling*: viewers judge a channel in the
  first seconds. The first frame and first audio must be immediate and correct.
- Support the two real switching styles: rapid grazing (many sub-5-second samples)
  and deliberate punching (direct channel entry) — both exist in the same population.
- Keep playback running underneath browsing (mini/preview player); let users sample
  the guide without losing their place.
- Preserve last-channel recall and instant return-to-live: viewers expect "back to
  where I was" to be one action.

**Don't**

- Don't design for the mythical loyal viewer: electronically measured behaviour
  shows far more switching than self-report admits.
- Don't bury the channel banner/now-next info behind extra presses during zapping.
- Don't punish grazing with slow re-tunes, hydration flashes, or lost positions.
- Don't trust survey answers about switching — observe behaviour (doc 17).

**Assumptions & limits**

- Core studies are 1990s broadcast-era (ad-driven switching); motives (ad avoidance)
  transfer imperfectly to ad-free generated channels, but sampling/grazing mechanics do.
- "Rapid-fire grazers" were ~an audience segment, not everyone — design for both
  grazers and deliberate punchers.
- Modern equivalents (preview-autoplay while surfing a grid) are platform-sanctioned
  (doc 04 autoplay guidance); zapping research informs *speed*, not permission.

## What the measurements say

- **Switching is relentless.** Electronically monitored in-home use (44 participants,
  ~374 hours) recorded 13,680 channel switches — an average of 36.6 changes/hour,
  i.e. a switch every ~98 seconds. 80% of switches happened after the channel had
  been on for **under five seconds** — a distinct "rapid-fire grazer" pattern hiding
  inside the average (Kaye & Sapolsky, 1997,
  https://doi.org/10.1080/08838159709364402).
- **Most switching is avoidance, not attraction.** In-home observational work found
  channel changing stimulated more by commercials than by programmes, with ~90% of
  changers switching during commercial breaks (Moriarty & Everett, 1994,
  https://doi.org/10.1177/107769909407100208).
- **But grazing is not universal.** Cheaper observational work (Eastman & Newton,
  1995) found most viewers made barely one or two remote operations per half-hour,
  activity clustered at hour/half-hour boundaries, and the single most common act
  was *punching a specific channel number* — direct access, not surfing
  (https://doi.org/10.1111/j.1460-2466.1995.tb00715.x).
- **Motives are mostly avoidance**: survey work on remote-control gratifications
  puts avoiding unwanted material (ads first) ahead of seeking, with political-content
  avoidance a measurable secondary motive (https://doi.org/10.1177/107769909106800313).
- **Methods disagree because behaviour does.** Self-report, observation, and
  people-meter studies produce materially different zapping estimates; later work
  combining hidden observation with surveys still finds remote *availability* itself
  drives switching (https://doi.org/10.2501/JAR-2017-010). Design implication:
  instrument your own app (doc 17) rather than importing a single magic number.

## Implications for zapping design

- **Speed budget:** a grazer samples for ~5 s. Tune→first-frame must be well under
  that, with immediate feedback (tuning static, channel banner) inside ~250 ms
  (doc 05 budgets). Slow channel changes don't just annoy grazers — they get
  sampled-and-rejected before content even arrives.
- **Banner economics:** during surfing, identification *is* the interface. Channel
  number/name, programme title, progress, and what's next must be readable at a
  glance, first frame, every time — the fuller-screen banner patterns in doc 04
  exist for exactly this.
- **Last-channel recall is a feature, not a nicety:** punching/direct entry and
  instant-return behaviours are how deliberate viewers navigate; losing place on
  every switch breaks both styles.
- **Preview-while-browsing** (muted always-on preview, doc 11) is the modern,
  sanctioned form of grazing: sampling without committing. It works because
  platforms permit browsing previews (doc 04) — but it must be pausable/stoppable
  and must not fight screen readers (doc 15).

## Background/companion viewing

- Keep content playing while viewers read programme info elsewhere in the UI
  (BBC social/lean-back guidance, synthesised in `../RESEARCH.md` §8,
  https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
  The guide is a companion surface, not a modal takeover.
- Communal viewing means switching is often *negotiated* (one remote, several
  people) — instant return to the previous channel and clear "who/what is on"
  identification matter more than deep personalisation here (docs 09, 18).

## Applying this

1. Measure channel-change latency (key→first-frame) as a named performance moment
   (doc 17) and budget it against the ~5 s graze sample, not against patience.
2. First-frame correctness: right channel, right programme, audible/visible
   identification immediately — no black frames, no wrong-channel flashes.
3. Support both styles natively: ↑/↓ surf *and* direct entry/jump (number entry,
   search-jump) without either being second-class.
4. Preserve place: last channel, focus anchor, and in-progress programme survive
   every switch away and back.
5. Instrument switching behaviour in your own app before debating it — the
   literature's main lesson is that self-report misleads.

## Sources

- Kaye & Sapolsky (1997), *Electronic monitoring of in-home television RCD usage*:
  https://doi.org/10.1080/08838159709364402
- Moriarty & Everett (1994), *Commercial Breaks: A Viewing Behavior Study*:
  https://doi.org/10.1177/107769909407100208
- Eastman & Newton (1995), *Delineating Grazing: Observations of Remote Control Use*:
  https://doi.org/10.1111/j.1460-2466.1995.tb00715.x
- *Gratifications of Grazing* (1991): https://doi.org/10.1177/107769909106800313
- Dix & Phau (2017), *Predictors of Commercial Zapping During Live Prime-Time
  Television*: https://doi.org/10.2501/JAR-2017-010
- BBC GEL — *How to design for interactive TV experiences* (background playback):
  https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences
- Streaming-era budgets and preview rules: docs 04–05; platform synthesis in
  `../RESEARCH.md` §§6, 8.
