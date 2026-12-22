Here is a curated directory of official platform documentation, engineering blogs, and UX case studies covering **10-foot UI design**, **D-pad/controller focus navigation**, **media playback controls**, **EPGs (Electronic Program Guides)**, and **media presentation** across major smart TV platforms, streaming services, and game consoles.

---

### 1. Smart TV OS & Hardware Manufacturers

* **Apple tvOS (Human Interface Guidelines)**
  * **Link:** [Designing for tvOS — Apple Developer](https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos)
  * **Focus:** Apple's foundational guide to the 10-foot experience, covering the focus engine, Siri Remote gestures, parallax artwork layers, Top Shelf extensions, TV-safe margins, and system media transport controls.
* **Google TV & Android TV (Material / Android Developers)**
  * **Link:** [Design for TV — Android Developers](https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv)
  * **Focus:** Official guidance on "lean-back" ergonomics, D-pad spatial navigation, typography scales for 10-foot legibility, color contrast on varied TV panels, and TV-specific UI components (browse rows, detail views, and playback overlays).
* **LG webOS TV**
  * **Link:** [Design Principles — webOS TV Developer](https://webostv.developer.lge.com/develop/guides/design-principles)
  * **Link:** [App Self Checklist (UI/UX Requirements) — LG](https://webostv.developer.lge.com/distribute/app-self-checklist)
  * **Focus:** Covers hybrid navigation (supporting both traditional 4-way D-pad navigation and LG’s Magic Remote point-and-wheel cursor simultaneously), safe zones, on-screen playback control requirements, and minimum target sizes.
* **Samsung Tizen Smart TV**
  * **Link:** [UX Checklist — Samsung Developer](https://developer.samsung.com/smarttv/design/ux-checklist.html)
  * **Focus:** Strict grid alignment rules for focusable objects, scroll indicators, media player control expectations, remote key mappings, and error/loading feedback states.
* **Amazon Fire TV**
  * **Link:** [Design and User Experience Guidelines — Amazon Fire TV](https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines)
  * **Link:** [Display and Layout — Amazon Fire TV](https://developer.amazon.com/docs/fire-tv/display-and-layout.html)
  * **Focus:** Covers the 90% inner safe zone (overscan), TV color gamut constraints (avoiding oversaturated reds/oranges that bleed on consumer TVs), 1D list views, and D-pad/game controller parity.
* **Roku**
  * **Link:** [Key Design Principles — Roku Developer](https://developer.roku.com/dev/docs/key-design-principles)
  * **Focus:** Designing for low-power hardware constraints, strict 5% overscan margins, flat navigation hierarchies, and instant-feedback remote interactions.

---

### 2. Game Consoles (Media & App Interfaces)

* **Microsoft Xbox (10-Foot & Gamepad UX)**
  * **Link:** [Gamepad and Remote Control Interactions — Microsoft Learn](https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions)
  * **Link:** [Xbox Media Application Architecture — Microsoft Learn](https://learn.microsoft.com/en-us/windows/uwp/apps-for-xbox/application-architecture)
  * **Focus:** Covers XY spatial focus navigation, *Focus Engagement* (locking focus inside complex controls like scrubbers/sliders before releasing with `B`), TV-safe areas (48px horizontal / 27px vertical), disabling default cursor/mouse mode in favor of directional navigation, and integrating with System Media Transport Controls.
* **PlayStation & Console 10-Foot Standards**
  * *(Note: Sony keeps official PS4/PS5 media app HIGs behind partner NDA portals, so public console-specific 10-foot UI principles are best referenced via cross-console platform guides like Roblox’s Console Guidelines and Microsoft's Xbox docs).*
  * **Link:** [Console Development Guidelines — Roblox Creator Hub](https://create.roblox.com/docs/production/publishing/console-guidelines)
  * **Focus:** Practical rules for PlayStation and Xbox controller navigation, relative viewport scaling across 1080p/4K screens, and avoiding tiny HUD/menu targets at 8–10 feet.

---

### 3. Major Streaming Services & Broadcasters (Engineering & Design Systems)

* **Netflix Technology Blog**
  * **Link:** [Pass the Remote: User Input on TV Devices — Netflix TechBlog](https://netflixtechblog.com/pass-the-remote-user-input-on-tv-devices-923f6920c9a8)
  * **Link:** [Bringing Rich Experiences to Memory-Constrained TV Devices — Netflix TechBlog](https://netflixtechblog.com/bringing-rich-experiences-to-memory-constrained-tv-devices-6de771eabb16)
  * **Link:** [Artwork Personalization at Netflix — Netflix TechBlog](https://netflixtechblog.com/artwork-personalization-c589f074ad76)
  * **Focus:** Deep dives into building a declarative focus tree, spatial navigation algorithms (using frustum filtering and Minkowski difference boxes to determine D-pad targets), managing GPU surface-cache memory limits on smart TVs, and dynamically tailoring media thumbnails/artwork.
* **BBC GEL (Global Experience Language — iPlayer & Broadcast Standards)**
  * **Link:** [BBC GEL Technical Documentation — BBC Open Source](https://bbc.github.io/gel/)
  * **Focus:** The BBC’s public design framework used across iPlayer and broadcast products, detailing focus management, grid layouts, metadata strips, iconography, and accessibility standards for multi-platform media consumption.

---

### 4. Electronic Program Guides (EPGs) & 10-Foot Pattern Deep Dives

* **Smashing Magazine (2-Part Comprehensive TV UX Series)**
  * **Link:** [Designing For TV: The Evergreen Pattern That Shapes TV Experiences (Part 1)](https://www.smashingmagazine.com/2025/08/designing-tv-evergreen-pattern-shapes-tv-experiences/)
  * **Link:** [Designing For TV: Principles, Patterns And Practical Guidance (Part 2)](https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/)
  * **Focus:** An exhaustive breakdown of TV interaction history, the "six core remote buttons" pattern, poster aspect ratios (`2:3` vs `16:9` vs `1:1`), two-axis navigation choreography, and comparing media player scrubber UX (such as YouTube TV vs. Netflix).
* **EPG (Electronic Program Guide) UX Case Studies**
  * **Link:** [3SS: Designing an EPG Across Seven Platform Types — Case Study](https://alex-cozma.com/case-studies/3ss)
  * **Link:** [Reimagining EPG for Modern Televisions — UX Case Study](https://abhinavagr.medium.com/reimagining-epg-for-modern-televisions-19b0dd6830ee)
  * **Focus:** Specific UX patterns for live TV schedules—handling time-axis vs. channel-axis D-pad traversal, "Now & Next" overlays, keeping focus stationary while scrolling schedule grids, and triggering context actions without cluttering the grid.
* **UI/UX Atlas — TV & 10-Foot UI Design**
  * **Link:** [TV & 10-Foot UI Design — UI/UX Atlas](https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/)
  * **Focus:** Practical specifications for focus rings (4px–8px), scale transforms (`1.05x–1.1x`), near-black surface elevation (avoiding pure `#000000` OLED smearing/banding), and persistent left-rail navigation vs. hidden menus.