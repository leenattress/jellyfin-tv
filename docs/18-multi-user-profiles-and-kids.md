# 18 - Multi-user, profiles, and kids on a communal screen

*Question: a living-room TV is shared - how should profiles, age bands, and
restricted modes work without turning switching into a login ritual?*

## Distilled guidance - do / don't

**Do**

- Resolve profile at launch (never cache it): fast-path to the single/last-used
  profile, picker only when needed; re-read profile type on every launch because
  it can change mid-session from the OS side.
- Treat "who is watching" as launch context, not a settings page: continue-watching,
  preferences, parental limits, and watch-state scoping all key off it.
- Gate *exiting* a restricted (kids) mode behind a PIN; routine switching between
  named profiles should be frictionless (picker + optional PIN per profile).
- Persist authenticated sessions per profile on trusted home devices so switching
  is selection, not re-typing; offer the opt-out for shared/untrusted screens.
- Scope parental controls orthogonally: max rating, block-unrated, tag allow/block
  lists, and access *schedules* are independent knobs (Jellyfin's model, below).

**Don't**

- Don't make password re-entry the switching mechanism on a TV.
- Don't expose the account list (usernames, hidden accounts) to unauthenticated
  viewers by default.
- Don't let one viewer's watch state pollute another's (scrobbling, resume, history).
- Don't weaken a kids/restricted mode because the underlying app has no profile
  concept - the OS mode alone must still constrain what's reachable.

**Assumptions & limits**

- Profile models differ: server-account models (per-user libraries/ratings on the
  server) vs device-profile models (per-person, on-device). Pick the model your
  backend actually has; don't fake the other in UI polish.
- Passwordless switching is only defensible with server-side mitigations
  (e.g. blocking remote connections for passwordless accounts); the pattern is
  documented for Jellyfin below, not universal advice.
- Age bands are policy, not biology: Roku's bands (kid 0–12 in its US example)
  are platform definitions, and ratings mappings differ by country (doc 23).

## Platform profile models

- **Roku Kid & Teen Mode:** account owner selects allowed apps, input switching, and
  a PIN-protected exit; the child can only launch selected apps and reach a limited
  settings subset. Apps receive a `profileType` launch parameter (`kids`/`teen`/
  `adult`/`none`) plus age-band and verification-status APIs - and must **not cache**
  them, querying on every launch instead. Launch behaviour by profile state is
  specified: single kids profile → straight in; multiple → last-used or kids-only
  picker; no kids profile → picker; no kids option in a profiled app → last used;
  no profiles at all → standard flow. The publisher owns child-appropriateness of the
  in-app experience and data handling once `kids` is signalled
  (https://developer.roku.com/dev/docs/kid-teen-mode).
- **Apple tvOS multiuser:** platform best practice is to embrace multiuser support -
  make sign-in easy and infrequent, handle shared sign-in, auto-switch profiles when
  the viewer changes (https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos,
  rendered/screenshotted; see also `../RESEARCH.md` §10).
- **Android TV:** system TalkBack/captions/AD preferences are per-device-user; apps
  honour them (doc 15) rather than re-asking (https://developer.android.com/training/tv/accessibility).

## Server-account models (Jellyfin as the worked example)

Jellyfin's user system is the most fully documented self-hosted model
(https://jellyfin.org/docs/general/server/users/):

- Per-user library access (all-libraries vs per-library rights; new libraries don't
  retro-grant), per-device access approval, enable/disable accounts, hide-from-login
  (manual username+password entry) for private/admin accounts, and lockout after
  configurable failed attempts (defaults 3 non-admin / 5 admin) with manual unlock.
- **Parental control** is four independent knobs: maximum allowed parental rating,
  block items with no/unrecognised ratings, tag block/allow lists, and access
  schedules (login windows; playback stops past the window)
  (https://jellyfin.org/docs/general/server/users/adding-managing-users/).
  This is a good decomposition to copy: rating cap ≠ metadata policy ≠ schedule.
- Remote-connection gating per user (`Allow remote connections`) is the mitigation
  that makes passwordless local profiles viable: community guidance for TV profile
  switching is (a) accounts shown on the login screen with no passwords for
  frictionless switching, (b) disable remote connections for those accounts so the
  passwordless convenience doesn't apply off-LAN
  (https://forum.jellyfin.org/t-user-profiles - practitioner report, secondary).
- Official clients differ: Android TV supports switching between previously
  authenticated users without re-login, while other clients historically have not -
  profile switching is a *client* feature built on server accounts, and its absence
  is the top user complaint in Jellyfin's own forums/feature tracker
  (https://features.jellyfin.org/posts/2348/multiple-account-switch - user reports,
  secondary).

## Communal-screen privacy

- TV is a shared household device; apps showing personal information need privacy
  settings/customisation for that fact (Android TV design guidance, via
  `../RESEARCH.md` §11, https://developer.android.com/design/ui/tv/guides/foundations/design-for-tv).
- Concrete corollaries: watch history, resume positions, and recommendations are
  identity-scoped data; a profile picker is a privacy surface (who is listed, who is
  hidden); "currently watching" banners can leak another profile's activity if the
  model is per-browser instead of per-user (doc 10, item 12).

## Applying this

For any multi-user TV app:

1. Resolve identity at launch from the strongest signal available (OS profile →
   server session → picker); never cache the *type* of context, re-read it.
2. Fast paths first: single profile → straight in; multiple → last-used or picker;
   switching must never require typing a full password on a remote.
3. Restricted modes constrain the *exit* (PIN), not the entry; routine profile
   switching stays frictionless.
4. Keep parental controls decomposed (rating cap / unrated policy / tags / schedule)
   and enforced server-side where the backend supports it - client-only hiding is
   trivially bypassed.
5. Scope every personal surface (continue watching, prefs, stream preferences,
   slots/bookmarks) to the resolved profile, and say so in the UI.

## Sources

- Roku - *Kid & Teen Mode* (profileType, age bands, launch behaviour):
  https://developer.roku.com/dev/docs/kid-teen-mode
- Apple - *Designing for tvOS* (multiuser support expectation):
  https://developer.apple.com/design/human-interface-guidelines/designing-for-tvos
- Jellyfin - *Users* (account model, lockout, hiding):
  https://jellyfin.org/docs/general/server/users/
- Jellyfin - *Managing Users* (library access, parental control knobs, schedules):
  https://jellyfin.org/docs/general/server/users/adding-managing-users/
- Jellyfin Forum - *User Profiles* (passwordless local switching pattern; secondary):
  https://forum.jellyfin.org/t-user-profiles
- Jellyfin Feature Requests - *Multiple account switch* (client switching gap; secondary):
  https://features.jellyfin.org/posts/2348/multiple-account-switch
- Related docs: [08](08-errors-loading-sign-in-settings.md) ·
  [09](09-content-organisation-and-discovery.md) · [15](15-accessibility-beyond-focus.md)
