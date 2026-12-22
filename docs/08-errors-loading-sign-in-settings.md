# 08 — Errors, loading, sign-in, and settings friction

*Question: what happens on a TV when things go wrong, take long, or need typing —
and what do platforms mandate about it?*

Source synthesis from `the combined report (git history d39dbc5)` §§9–10, re-verified against this codebase
2026-12-22.

## Loading: feedback thresholds are specified, not vibes

- Show progress for anything visibly taking >3 s (Roku certification §3.4); give
  feedback during >1 s operations (Roku best practices)
  (https://developer.roku.com/dev/docs/best-practices; certification summarised in
  `the combined report (git history d39dbc5)` §9).
- Samsung makes it a checklist requirement: progress indicators for ongoing/long tasks,
  clear feedback for interactions and TV status
  (https://developer.samsung.com/smarttv/design/ux-checklist.html).
- LG: apps should show a visual cue while content loads — a silent black screen reads
  as a hang and makes users anxious
  (https://webostv.developer.lge.com/distribute/app-self-checklist).
- Skeleton/progressive rendering beats spinners for content-heavy layouts: show
  structure immediately, make items interactive as they arrive, never a full-screen
  spinner for <3 s operations (UI/UX Atlas,
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/).
- In-guide loading/no-data placeholders are specified TimeGrid behaviour, not
  decoration (https://developer.roku.com/dev/docs/timegrid; see doc 03).

## Errors: foreground, plain, and always with a way forward

- Roku's forgiving principle: easy back-up/resume, no dead ends, errors as teachable
  moments without blame or technical language
  (https://developer.roku.com/dev/docs/key-design-principles).
- Samsung checklist item 4.6: on error, provide *why* it occurred and *how to solve it*
  (https://developer.samsung.com/smarttv/design/ux-checklist.html).
- Data must stay in sync across screens (watch/history pushed promptly) or users lose
  trust (https://developer.roku.com/dev/docs/best-practices) — in EPG terms: guide,
  preview, and fullscreen now/next must never disagree about what is on.

## Sign-in is the highest-friction TV flow

- Roku's philosophy doc: sign-in/sign-up must be as short as possible, collect nothing
  beyond what's needed at sign-up (extras later), and avoid on-screen-keyboard-heavy
  extra screens because they cause “significant user drop-out”
  (https://developer.roku.com/dev/docs/general-tv-ui-philosophy).
- Apple tvOS treats “making sign-in easy and infrequent, handling shared sign-in, and
  automatically switching profiles” as a headline platform expectation (indexed HIG
  text, https://developer.apple.com/design/human-interface-guidelines/tvos — see
  `the combined report (git history d39dbc5)` §15 access caveat).
- The escape hatch for unavoidable typing is a second screen: BBC recommends
  phone/voice input as *additions* for text-heavy tasks, never the only path
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
  Smashing quantifies why: “hey there” is ~9 keystrokes on mobile but ~38 moves+selects
  on a TV grid keyboard
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- Roku certification's mechanisms (voice keyboards, on-device auth — no external
  webpages) don't transfer literally to a browser SPA; the *principle* (minimise remote
  typing, persist the session) does (`the combined report (git history d39dbc5)` §§10, 12).

## Settings placement

- Roku best practice: settings get **one entry point** (in the Home screen's Options
  dialog), presented as a flat screen with one-click access to sub-screens; settings
  are rarely used and “do not belong in primary UI”
  (https://developer.roku.com/dev/docs/best-practices).
- Query and honour platform settings (captions, language) instead of duplicating them
  (Roku Master UI guidance, via `the combined report (git history d39dbc5)` §10,
  https://developer.roku.com/dev/docs/masterui). Our per-browser stream prefs are the
  browser-SPA analogue.

## So what for jellyfin-tv

**Current state (verified):**

- **Re-login on every reload.** Only `serverUrl` persists (localStorage
  `jellyfin_channels_server_url`, `src/App.jsx`); token/user/password are memory-only.
  A TV-browser restart therefore means typing the full Jellyfin password by remote —
  the single worst remote-typing task in the app, against every source above.
  *Fix shape:* persist token+user+serverUrl (with expiry handling → plain-language
  re-login prompt), document the shared-TV tradeoff in Settings → Identity
  (Android TV privacy guidance for communal screens, doc 02).
- **Errors whisper.** Login shows raw `err.message`; EPG/playback failures land in a
  one-line truncating footer span — invisible at 10 feet and unexplained.
  *Fix shape:* centred foreground dialog for login/network/playback failures mapping
  raw errors to causes (“Can't reach that server”, “Wrong password”, “Session expired
  — sign in again”), each with a retry/fix action; footer stays for info only.
- **Loading is all-or-nothing.** The guide waits for every library (progress % exists
  and is good), but nothing is interactive until the last page arrives. Progressive
  rendering (guide usable per-library as data lands) is the Atlas/Roku pattern.
- **Settings is primary chrome.** Justified here because channel editing *is* core
  setup for this app — but it should still trap keyboard focus modally and close with
  Back/Esc (doc 01), and typing-heavy editors need a phone-companion path (QR/deep-link
  to the same forms) rather than more on-screen keyboards.
- **SlotForm silently no-ops** when series is empty — a small specimen of the
  feedback rule: invalid submit should say why, in place.

## Sources

- Roku — *UI philosophy* (sign-up friction): https://developer.roku.com/dev/docs/general-tv-ui-philosophy
- Roku — *Best practices* (settings placement, sync, feedback):
  https://developer.roku.com/dev/docs/best-practices
- Roku — *Key Design Principles* (forgiving errors):
  https://developer.roku.com/dev/docs/key-design-principles
- Samsung Developer — *UX Checklist* (progress/error items 4.1–4.6):
  https://developer.samsung.com/smarttv/design/ux-checklist.html
- LG webOS TV — *App Self Checklist* (loading cue):
  https://webostv.developer.lge.com/distribute/app-self-checklist
- BBC GEL — *How to design for interactive TV experiences* (second-screen input):
  https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences
- Smashing Magazine — *Designing For TV (Part 2)* (TV typing cost):
  https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/
- UI/UX Atlas — *TV & 10-Foot UI Design* (skeletons/progressive loading):
  https://uiuxatlas.com/lessons/responsive/tv-and-10-foot-ui-design/
- Apple tvOS HIG (indexed text, see `the combined report (git history d39dbc5)` §15):
  https://developer.apple.com/design/human-interface-guidelines/tvos
- Synthesis base: `the combined report (git history d39dbc5)` §§9–10.
