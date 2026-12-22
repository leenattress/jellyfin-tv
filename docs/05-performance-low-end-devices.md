# 05 — Performance on low-end TV hardware

*Question: TV browsers run on the weakest mainstream hardware in computing — how do
mature teams budget memory, images, animation, data, and startup time?*

## The constraint is real and quantified

- Netflix ships one UI to 1,900+ device types, some running chipsets comparable to an
  iPhone 3GS. Their graphics "surface cache" is a fixed pool (20–96 MB by device; 28 MB
  on legacy devices) where a texture costs `width × height × 4 bytes` — one 720p
  full-screen image ≈3.5 MB, so the *entire* pool fits ~8 of them
  (https://netflixtechblog.com/bringing-rich-experiences-to-memory-constrained-tv-devices-6de771eabb16).
- Exceeding the pool doesn't degrade gracefully: missing images, garbage frames, or
  crashes. Their Rich Collection Row initially blew the 28 MB budget at ~15 MB for one
  row's assets (same source).
- Roku's budgets set the bar for perceived speed: tile-to-tile navigation ≤250 ms,
  remote response ≤250 ms, video playing ≤5 s (philosophy guide) — certification
  documents elsewhere say 8 s; the conflict is logged in `the combined report (git history d39dbc5)` §12
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy).
- Design for the lowest-end target first, then enhance: render fewer items, lower
  image resolution, or disable video entirely on browsing screens for weak devices
  (https://developer.roku.com/dev/docs/designing-for-device-capabilities).

## What actually saved them (patterns, not the specific hacks)

- **Design fallback experiences upfront**, not as damage control: single background
  instead of parallax pair (−19%), no full-screen tint overlay (−23%), cropped
  transparent padding on character images (half the memory, zero visual difference),
  preloading one fewer off-screen image (−7%) — 67% total saving, shipped as a
  per-device-class variant (https://netflixtechblog.com/bringing-rich-experiences-to-memory-constrained-tv-devices-6de771eabb16).
- **Measure per build/SDK with automation**, including a simulated-user session, and
  surface errors in dev environments immediately — manual testing on new hardware
  missed a bug that only reproduced on 2015 SDK devices (same source).
- Their tracked metrics: animation FPS, key-input-to-render responsiveness, video
  start speed, app startup time (same source).
- Budget images by displayed size: request/decode at the size actually drawn,
  *including* the focus-zoom factor, never a fixed 1080p fetch
  (https://developer.amazon.com/docs/fire-tv/display-and-layout.html).

## Rendering discipline on web TV platforms

- Animate only `transform` and `opacity` (compositor-only); animating
  width/height/top/left forces layout reflow and stutters on low-power chipsets
  (https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- `will-change: transform` promotes layers but exhausts GPU memory if overused on
  entry-level hardware (same source). `prefers-reduced-motion` is unreliable on TV
  platforms — treat reduced motion as the base state and layer motion in
  (same source).
- Web TV engines lag: some certified targets run Chromium 85-class browsers; test on
  real hardware at the lowest engine version, because emulators don't reproduce input
  latency or memory behaviour (same source).
- Samsung's checklist makes feedback a requirement, not polish: progress indicators
  for anything ongoing, clear status feedback, error causes *and* remedies
  (items 4.1, 4.5, 4.6, https://developer.samsung.com/smarttv/design/ux-checklist.html).
  LG similarly recommends a visible loading cue — a silent black screen reads as a hang
  (https://webostv.developer.lge.com/distribute/app-self-checklist).

## Data discipline

- Lazy-load what isn't on screen: Settings/MoreInfo code-split out of the main bundle,
  `hls.js` (~578KB) fetched only when a transcode stream actually plays. (Our measured
  result: main chunk 848KB→266KB after applying the Vercel skill's conditional-loading
  rule — see git history.)
- Request fields you render: our Jellyfin fetches already prune `Fields=` and page with
  limits (`src/lib/jellyfin.js`); Netflix's surface-cache saga is the same lesson one
  layer down — decode/store only what the viewport needs, purge off-screen.

## Measurement points and the frame budget

- Roku requires signal beacons at named moments: app launch, dialog (login-before-home)
  launch, EPG launch (key-to-navigable), video/live start (key-to-first-frame), and
  channel change (https://developer.roku.com/dev/docs/measuring-channel-performance).
  The beacon *mechanism* is Roku-only; the *measurement points* transfer to any
  platform as self-instrumentation (console/footer diagnostics in our case).
- Frame budget: sustaining 60 fps means all render-thread code executes within 16 ms;
  avoid code (including analytics) on the render path during scrolling/animation
  (https://developer.roku.com/dev/docs/optimization-techniques). Animations must never
  throttle interaction (https://developer.roku.com/dev/docs/key-design-principles).
- A splash/facade should appear immediately so launch *feels* instant, and background
  work >3 s needs a loading/retrieving screen
  (https://developer.roku.com/dev/docs/optimization-techniques;
  https://developer.roku.com/dev/docs/general-tv-ui-philosophy).
- Rendering discipline: minimise image count/size, don't scale images on-device,
  minimise overdraw (hide the screen below after a transition, share backgrounds), and
  keep list/grid item components' scripting minimal because they re-bind on every
  scroll/focus (https://developer.roku.com/dev/docs/optimization-techniques).
- BBC's browser version: a pricey TV can have a poor browser that “can stream in 4K but
  struggle to animate a GIF”; transparency over video adds overhead — design
  low-fidelity and let capability add motion
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
- Always test on the low-end platform — “it will then run great on a high end platform”
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy). Roku's floor device
  is the Express (Littlefield) class; our analogue is the oldest target TV browser
  (doc 10).

## So what for jellyfin-tv

**Already aligned:** lazy chunks, field-pruned/paged fetches, deterministic schedule
cache, tuning-static immediate feedback, determinate EPG progress %.

**Gaps / risks this material exposes:**

1. **1-second full-tree tick.** `useNowMs` re-renders App every second, re-running
   per-row `programsInWindow` in the guide. On a weak TV browser that's the
   tile-response budget spent *before* the user presses anything. Roku's answer is
   measurement first (§6 of `the combined report (git history d39dbc5)`): instrument key→paint, tune→first-frame.
2. **Always-on preview video** while browsing is our deliberate ambient feature — and
   exactly the "kill video on browsing pages" knob Roku suggests for low-end. A
   settings/power-based fallback (pause preview video, show poster/static) belongs
   in the design, per Netflix's upfront-fallback lesson.
3. **Smooth row scrolling on every ↑/↓** queues animations; repeated paging should
   scroll instantly (Roku animation guidance, `the combined report (git history d39dbc5)` §§6, 14).
4. **No per-device/language variants** — one bundle, one fetch-everything EPG load.
   Progressive EPG rendering (guide interactive per-library as data arrives) is the
   documented pattern we haven't adopted.
5. **Images:** if/when artwork enters the focused panel (doc 06), budget it like
   Netflix: displayed-size requests only, cropped, one preloaded neighbour max.

## Sources

- Netflix TechBlog — *Bringing Rich Experiences to Memory-Constrained TV Devices* (2019):
  https://netflixtechblog.com/bringing-rich-experiences-to-memory-constrained-tv-devices-6de771eabb16
- Roku — *UI philosophy* (performance budgets): https://developer.roku.com/dev/docs/general-tv-ui-philosophy
- Roku — *Designing for devices* (graceful degradation):
  https://developer.roku.com/dev/docs/designing-for-device-capabilities
- Amazon Developer — *Display and Layout (Fire TV)* (image sizing by density/focus zoom):
  https://developer.amazon.com/docs/fire-tv/display-and-layout.html
- Samsung Developer — *UX Checklist* (feedback/progress/error items):
  https://developer.samsung.com/smarttv/design/ux-checklist.html
- LG webOS TV — *App Self Checklist* (loading cue recommendation):
  https://webostv.developer.lge.com/distribute/app-self-checklist
- UI/UX Atlas — *TV & 10-Foot UI Design* (compositor-only animation, will-change,
  engine lag, real-hardware testing):
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/
- Consolidated budgets/conflicts: `the combined report (git history d39dbc5)` §6.
