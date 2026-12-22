# 22 - Failure and offline behaviour in streaming playback

*Question: when the network drops, the token expires, or the stream stalls -
what should the viewer experience, and what do mature players actually do?*

## Distilled guidance - do / don't

**Do**

- Classify before you react: transient network (retry with backoff + fallback
  rendition/location), auth/session expiry (re-login preserving position), and
  source-gone (offer next programme/channel) are different failures with
  different surfaces.
- Keep playing from buffer while retrying; only surface UI when the buffer is
  actually exhausted.
- Preserve position across every recovery path (retry, re-auth, rendition switch)
  - resuming at the right moment is the whole point of recovery.
- Show a determinate, plain-language state ("Reconnecting…", "Session expired -
  sign in again") with a working action, never a silent black frame.
- Auto-retry bounded counts with backoff, then fail loud and offer the next step.

**Don't**

- Don't treat every playback error as fatal, and don't retry forever silently.
- Don't lose the viewer's place (channel, programme, offset) to an error handler.
- Don't surface raw exception text, HTTP codes, or stack-derived messages.
- Don't let a background failure (guide data, metadata) kill foreground playback.

**Assumptions & limits**

- Player-library specifics (state names, retry counts) are Media3/ExoPlayer's;
  the *policy shape* (buffer → retry → fallback → fail-with-action) transfers.
- Live-linear has no "buffer drain" luxury beyond its latency window; treat live
  and on-demand failure budgets separately.
- Auth expiry handling depends on the identity model (doc 18); token refresh
  mechanics are platform-specific, the UX (preserve position, prompt once) isn't.

## How mature players behave (Media3/ExoPlayer as the documented model)

From Android's Media3 documentation
(https://developer.android.com/media/media3/exoplayer/listening-to-player-events):

- Playback states are explicit: `IDLE` (initial/stopped/failed), `BUFFERING`,
  `READY`, `ENDED`, plus a separate `playWhenReady` intent flag - UI should render
  *state*, not guess it from spinner presence.
- Errors arrive via `onPlayerError` immediately before transitioning to `IDLE`;
  failed/stopped playbacks are retried by re-calling `prepare()` - recovery is a
  deliberate app action, not automatic.
- Load errors can **fall back** first: another location (same data, different URL)
  preferred over another track (different rendition), with the failing resource
  excluded for a duration (location 300 s / track 60 s defaults in
  `DefaultLoadErrorHandlingPolicy`,
  https://developer.android.com/reference/androidx/media3/exoplayer/upstream/DefaultLoadErrorHandlingPolicy).
- Retries are bounded and backed off: minimum loadable retry count (default 3;
  6 for progressive live), retry delay `min((errorCount−1)×1000, 5000)` ms; errors
  marked non-retryable (parse, not-found, cleartext, read-position) fail fast
  (same source).
- Network-restore is *not* auto-detected by the player (it doesn't know the source
  is network at all): the app must listen for connectivity and re-`prepare()`
  itself (maintainer guidance, https://github.com/androidx/media/issues/1140 -
  practitioner/maintainer thread, secondary).
- Error taxonomy matters for messaging: source vs renderer vs remote vs unexpected
  types, with HTTP causes (response code, timeouts) inspectable - enough structure
  to map to human causes without leaking internals
  (https://developer.android.com/reference/androidx/media3/exoplayer/ExoPlaybackException).

## Session/token expiry

- Jellyfin's user model includes lockout after failed attempts (defaults 3
  non-admin / 5 admin), disable-immediately semantics, and password reset paths -
  an expired/locked session is a *server-side state* the client must surface
  honestly rather than retrying credentials blindly
  (https://jellyfin.org/docs/general/server/users/adding-managing-users/).
- Roku certification treats login/user-selection dialogs as measured moments
  (doc 17) and forbids *forcing re-login on update*
  (https://developer.roku.com/dev/docs/certification, summarised in
  `../RESEARCH.md` §12) - the principle: auth friction caused by the app (vs the
  user) is a defect; preserve position across re-auth when it does happen.

## Offline and stall surfaces

- Samsung requires progress indicators for ongoing tasks and error messages that
  explain why + how to solve (https://developer.samsung.com/smarttv/design/ux-checklist.html).
- LG requires a visual cue while content loads - a bare black screen reads as a hang
  (https://webostv.developer.lge.com/distribute/app-self-checklist).
- For stalls specifically: keep the last frame visible, show a determinate
  reconnecting state with elapsed position preserved, and only escalate to an
  error dialog when retries are exhausted (doc 04 HUD conventions).

## Applying this

Failure-handling checklist for any streaming player:

1. State machine first (idle/buffering/ready/ended + intent), UI driven by state.
2. Retry policy: bounded count, exponential-ish backoff, rendition/location
   fallback before failure, position preserved across all of it.
3. Auth errors branch to re-login *with resume* (position + channel/programme kept).
4. Network-loss port: detect connectivity change at app level; re-prepare on restore.
5. Every terminal failure offers a next step (retry, next programme/channel, back
   to guide) in plain language - never a dead black screen.

## Sources

- Android Developers - *Player events* (states, `onPlayerError`, retry via `prepare()`):
  https://developer.android.com/media/media3/exoplayer/listening-to-player-events
- Android Developers - *LoadErrorHandlingPolicy* (fallback + retry policy):
  https://developer.android.com/reference/androidx/media3/exoplayer/upstream/LoadErrorHandlingPolicy
- Android Developers - *DefaultLoadErrorHandlingPolicy* (defaults: retries, exclusions):
  https://developer.android.com/reference/kotlin/androidx/media3/exoplayer/upstream/DefaultLoadErrorHandlingPolicy
- AndroidX Media issue #1140 (network-restore requires app re-prepare; secondary):
  https://github.com/androidx/media/issues/1140
- Jellyfin - *Managing Users* (lockout/disable semantics):
  https://jellyfin.org/docs/general/server/users/adding-managing-users/
- Samsung Developer - *UX Checklist* (progress + error items):
  https://developer.samsung.com/smarttv/design/ux-checklist.html
- LG webOS TV - *App Self Checklist* (loading cue):
  https://webostv.developer.lge.com/distribute/app-self-checklist
- Related docs: [04](04-playback-controls.md) · [08](08-errors-loading-sign-in-settings.md) ·
  [17](17-evaluating-tv-ux.md) · [18](18-multi-user-profiles-and-kids.md)
