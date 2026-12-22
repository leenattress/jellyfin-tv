# 08 — Errors, loading, sign-in, and settings friction

*Question: what happens on a TV when things go wrong, take long, or need typing —
and what do platforms mandate about it?*

Synthesis of Roku, BBC, and platform certification guidance, checked 2026-12-22.


## Distilled guidance — do / don't

**Do**
- Give feedback within ~1 s and determinate progress beyond ~3 s; show structure (skeletons/partial content) before complete data.
- Surface failures in the foreground, in plain language, with cause + fix + retry — never raw internal error strings in a footnote.
- Persist the session so restart lands in content; handle expiry with a gentle re-login prompt.
- Minimise remote typing at sign-in (prefill everything knowable, remember the endpoint, offer a phone/second-screen path as an addition, never the only way).
- Place settings behind one predictable entry point, flat and one-click to sub-screens; trap focus modally while open.

**Don't**
- Don't leave silent black/blank screens while loading — users read them as hangs.
- Don't blame or confuse in errors; don't strand users in dead ends.
- Don't ask for information at sign-in that can be collected later (or never).
- Don't duplicate platform settings (captions, language) when the OS/browser already owns them — honour global state instead.

**Assumptions & limits**
- Session persistence on a communal TV trades convenience against privacy and account-sharing appropriateness; make the tradeoff explicit and revocable.
- Second-screen/QR paths assume a phone nearby; they must remain optional additions.
- Feedback thresholds assume network-backed media; fully local content may legitimately be instant.

## Loading: feedback thresholds are specified, not vibes

- Show progress for anything visibly taking >3 s (Roku certification §3.4); give
  feedback during >1 s operations (Roku best practices)
  (https://developer.roku.com/dev/docs/best-practices; certification summarised in
  the sources below).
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
  the access caveat in Sources).
- The escape hatch for unavoidable typing is a second screen: BBC recommends
  phone/voice input as *additions* for text-heavy tasks, never the only path
  (https://www.bbc.co.uk/gel/features/how-to-design-for-interactive-tv-experiences).
  Smashing quantifies why: “hey there” is ~9 keystrokes on mobile but ~38 moves+selects
  on a TV grid keyboard
  (https://www.smashingmagazine.com/2025/09/designing-tv-principles-patterns-practical-guidance/).
- Roku certification's mechanisms (voice keyboards, on-device auth — no external
  webpages) don't transfer literally to a browser SPA; the *principle* (minimise remote
  typing, persist the session) does (see doc 10).

## Settings placement

- Roku best practice: settings get **one entry point** (in the Home screen's Options
  dialog), presented as a flat screen with one-click access to sub-screens; settings
  are rarely used and “do not belong in primary UI”
  (https://developer.roku.com/dev/docs/best-practices).
- Query and honour platform settings (captions, language) instead of duplicating them
  (Roku Master UI guidance, via the sources below,
  https://developer.roku.com/dev/docs/masterui). Our per-browser stream prefs are the
  browser-SPA analogue.

## Applying this

1. **Persist the session.** Store the credential/token + user + server/endpoint so a
   restart lands directly in the content, tuned to the last channel. Handle expiry
   with a plain-language re-login prompt. Document the shared-device privacy tradeoff
   where the setting lives.
2. **Foreground errors, plain language.** Map raw failures to human causes
   (unreachable server, wrong password, expired session) in a centred dialog with a
   retry/fix action. Reserve quiet status text for non-fatal information only.
3. **Progressive loading.** Show structure (skeleton, partial guide) immediately and
   fill in progressively; determinate progress for long fetches, feedback within 1 s
   for anything slower.
4. **Settings: one entry point, flat structure, modal trapping.** Rarely-used settings
   shouldn't compete with primary UI; panels must capture arrow keys while open and
   close with Back/Esc, restoring prior focus.
5. **Typing is the enemy.** Minimise remote-typed fields at sign-in; provide a phone
   companion path (QR/deep link to the same forms) as an addition, never the only way.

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
- Apple tvOS HIG (indexed text, see Sources access note):
  https://developer.apple.com/design/human-interface-guidelines/tvos
- Synthesis base: the sources below.
