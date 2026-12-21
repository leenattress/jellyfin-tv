# Jellyfin Channels

Fake linear TV channels + EPG from your Jellyfin library. See `Dockerfile`
(two-stage: pnpm build → nginx serving on port 7777).

## Screenshots

![EPG guide with channel list, programme grid, watershed marker, and live preview](screenshots/epg-ui.webp)

*The guide: channels built from your library, a live preview tuned to the
highlighted channel, and the 21:00 watershed line.*

![Fullscreen playback with channel name, now/next, and clock](screenshots/full-screen.webp)

*Fullscreen viewing: just the programme, with a cable-style now/next caption.*

## Status: vibe-coded experiment

Honest labelling: this is vibe-coded slop. It was built with AI assistance
purely to see whether such a thing was even possible — fake linear channels
and a full EPG generated from a Jellyfin library, in a browser, with no
backend. It is **full of bugs**: rough edges, half-finished ideas, behaviour
that only holds together on the author's own server, and config shapes that
may change without notice.

It works well enough to be a daily driver at home, which is how the bugs
get found, but treat it as an experiment, not production software. Use it
at your own risk, expect weirdness, and don't be surprised when something
breaks. If it breaks in an interesting way, an issue is welcome.

## Configuration (`config.json`)

**Zero config needed.** A default channel lineup and sensible schedule
defaults are built into the code, so a plain `docker run` (or Unraid
install) works straight away. Runtime config is only an *override*
layer, fetched at startup from `/config.json`; any omitted key falls
back to its in-code default (`public/config.json` now ships just
`seed`, `serverUrl`, `watershedHour`, `tuningNoise`).

Precedence, highest first:

1. **In-app Settings page** (footer “Settings…” button, after login) —
   channels editor plus every other config key below; saved per-browser
   in `localStorage`, merged over `config.json`.
2. **`config.json`** in the config folder (see below).
3. **Env vars** `SEED` / `SERVER_URL` / `WATERSHED_HOUR` /
   `TUNING_NOISE_ENABLED` / `TUNING_NOISE_VOLUME` — used by the
   container entrypoint to generate that `config.json` when none exists.
4. **Built-in defaults** in code.

In Docker, mount a config *folder* (a single-file mount breaks if the
file doesn't exist on the host yet — Docker creates a directory):

```bash
docker run -d -p 7777:7777 -v "$PWD/config:/config" jellyfin-channels
# or skip the folder entirely and use env vars:
docker run -d -p 7777:7777 -e SEED=myseed -e SERVER_URL=http://jellyfin:8096 jellyfin-channels
# legacy single-file mounts over /usr/share/nginx/html/config.json still work
```

On first start the entrypoint writes a minimal generated `config.json`
into the config folder if one isn't there; edit it on the host and
restart to change those three values. For channels, use the in-app
editor instead of hand-editing JSON (see below).

## Unraid (Community Apps)

Unraid metadata lives at the repo root, following the
[unraid-community-apps-starter](https://github.com/unraid/unraid-community-apps-starter)
layout:

- `ca_profile.xml` — repository profile shown in Community Apps.
- `templates/jellyfin-channels.xml` — Docker template (port `7777`, a
  `/config` folder mount defaulting to
  `/mnt/user/appdata/jellyfin-channels/config`, plus `SEED` / `SERVER_URL`
  / `WATERSHED_HOUR` variables used only when no `config.json` exists in
  that folder). Channel lineups are edited in-app (footer “Settings…”
  button), not via files. The image is a static nginx build, so no
  `PUID`/`PGID` variables are offered.
- `icon.svg` — app/repository icon referenced by both files above.

URLs point at `github.com/leenattress/jellyfin-tv`. Support is GitHub
Issues (no Unraid forum topic yet; add `<Forum>` to `ca_profile.xml` and
point `<Support>` at it if one is created later). The image referenced by
`Repository` (`ghcr.io/leenattress/jellyfin-tv`) is published by
`.github/workflows/docker-publish.yml` on every push to `main`. Licensed
MIT — see `LICENSE`.

All keys are optional overrides over in-code defaults (`DEFAULT_CHANNELS`
in `src/epg.js` for the lineup):

| Key | Meaning |
|---|---|
| `theme` | `{background, accent}` CSS colours. `background` = screen background; `accent` (main colour) = focus rings, playing-row outline, selected channel number, Ends time, fullscreen NOW badge |
| `seed` | Schedule seed (any string, default `""`). Salts all scheduling randomness — movie shuffles, filler picks, nightly film rotation, slot episode rotation, series queue start. Change it to reshuffle every channel; same seed = identical guide for everyone |
| `serverUrl` | Pre-filled Jellyfin URL on the login screen (empty = user types it) |
| `clientName` / `version` / `deviceIdPrefix` | Identity sent to Jellyfin. Change `deviceIdPrefix` if the same user logs in from another Jellyfin client (one token per DeviceId) |
| `fetchLimits` | `{movies, series, episodes}` per library; `0` = unlimited |
| `channels` | Channel lineup override. Omit for the built-in default lineup; prefer the in-app Channels editor over hand-editing (see “Building your own channels” below) |
| `generalMovieGenres` | Movie genres used by `general: true` channels without their own `movieGenres` |
| `watershedHour` | Hour (0–23) after which adult-rated filler may start; also when `nightName` channels rebrand |
| `ratingLevels` | Map of severity `0`–`4` → rating strings (BBFC/US by default). Partial overrides merge over defaults |
| `watershedSafeMaxLevel` / `unratedLevel` | Highest severity allowed before watershed / severity assumed when rating missing |
| `fallbackMovieSec` / `fallbackEpisodeSec` / `minRealRuntimeSec` | Assumed runtimes when metadata missing/junk |
| `windowHours` / `slotMinutes` / `windowStartOffsetMinutes` | Guide window size, time-slot size, and where the window anchors relative to the current slot (default −30m) |
| `guideStepHours` / `guideJumpHours` | ←/→ and footer ± step / jump sizes |
| `playback` | `{mode, maxStreamingBitrate, allowVideoStreamCopy, allowAudioStreamCopy, directPlayProfiles, transcodingProfiles}`. `mode`: `auto` = direct-play when server says browser supports it, else transcode; `transcode` = always HLS transcode; `direct` = never transcode (errors if unsupported). Profiles `null` = built-in defaults, or supply Jellyfin DeviceProfile arrays |
| `tuningNoise` | `{enabled, volume}` — channel hiss sound while tuning. **`enabled` defaults to `false`** (visual static still shows); `volume` is gain 0–0.5, default `0.035` |

**Audio & subtitle selection:** under the preview, **Audio** and **Subtitles** selectors appear whenever the current item has multiple audio tracks or embedded subtitle tracks (★ = server default). Changing either re-tunes the same programme at the same position with the chosen stream indexes (honoured server-side when transcoding; best-effort via the browser's track APIs on direct play). Chosen languages are remembered per browser (`localStorage`, also editable under Settings → Audio & subtitle defaults) and applied to future items. **Embedded subtitles only** — external subtitle files are ignored for now, and selectors live in the preview controls (not inside fullscreen).

All Movies/TVShows libraries on the account are merged.

## Building your own channels

**Use the in-app editor:** after login, the footer **Settings…** button
opens the settings page — its Channels section edits the lineup
(add/remove channels, pick contents by genre; movie and series genre
lists are populated from your actual Jellyfin
libraries, so names always match), before-year, all/general pools,
nightly film time, night name, plus schedule seed and watershed hour.
It shows each channel's pool size from the last EPG load and warns on
empty pools. Save applies immediately in that browser (localStorage
override over `config.json`, EPG rebuilt); **Export config.json** downloads
the effective config for backup or for mounting on the host, **Import**
loads one back, and **Reset to config.json** discards browser changes.

Hand-editing `channels` in `config.json` still works as an alternative
(and is what the editor exports/imports). If `channels` is
missing/empty/invalid there, the built-in default lineup in
`src/epg.js` (`DEFAULT_CHANNELS`) is used.

Each entry:

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Unique slug (used for pools, slots, last-channel memory) |
| `name` | yes | Display name in the guide |
| `num` | no | Channel number shown. Defaults to position in the list (first = 1) |
| `movieGenres` | no | Jellyfin **movie** genres feeding this channel |
| `seriesGenres` | no | Jellyfin **series** genres whose episodes feed this channel |
| `beforeYear` | no | Pool = movies with `ProductionYear < beforeYear` (overrides genres) |
| `all` | no | Pool = every movie + every episode |
| `general` | no | Pool = all episodes + movies matching `movieGenres` (or top-level `generalMovieGenres` if none set) |
| `filmAt` | no | `"HH:MM"` nightly film pinned at that time, rotating daily by date |
| `nightName` | no | Alternative name shown after `watershedHour` (same schedule, new identity) |
| `content` | no | Genre pools only: `"movies"` or `"episodes"` restricts the pool to one kind (default both) |
| `fromYear` | no | With `beforeYear`: pool = films with `fromYear ≤ ProductionYear < beforeYear` (decade channels) |
| `excludeGenres` | no | Genres removed from the pool, any pool type |
| `maxRatingLevel` | no | Hard rating cap (0–4, see `ratingLevels`) on filler for this channel; pinned films/slots exempt |
| `watershedHour` | no | Per-channel watershed override (0–23); default is the global top-level `watershedHour` |
| `includeSpecials` | no | `false` drops Season 0 episodes from filler queues (default true) |
| `movieOrder` | no | Film fill order: `"shuffle"` (default), `"oldest"`, `"newest"`, `"az"` |
| `salt` | no | Per-channel reshuffle string: change it (editor has a ↻ button) to reshuffle only this channel |
| `enabled` | no | `false` hides the channel from the guide (still listed in the editor) |

Pool rules are checked in that order: `beforeYear`/`fromYear` → `all` → `general` → genre match; `excludeGenres` then filters every pool. All of the above are exposed in the in-app Channels editor.

**Genre names must match your Jellyfin metadata exactly — and movies and
TV use different names** (e.g. movies: `"Science Fiction"`, series:
`"Sci-Fi & Fantasy"`; movies: `"Action"`, series: `"Action & Adventure"`).
Find yours in the Jellyfin web UI on any item's page (genre tags), or via
the API: `GET /Items/{id}` returns a `Genres` array. A channel with wrong
genre names simply gets an **empty pool** — the Channels editor's genre
pickers (populated from your library) and its per-channel pool-size
warnings exist precisely to avoid this; the browser console `[EPG] pools:`
sizes after login also help when hand-editing JSON.

Aim for >24h of runtime per channel pool or programmes repeat within a day.

### Examples

Minimal genre channel:

```json
{ "id": "horror", "name": "CREATURE FEATURE", "movieGenres": ["Horror"], "seriesGenres": [] }
```

Retro (pre-2000 films only):

```json
{ "id": "retro", "name": "REELTIME CLASSICS", "beforeYear": 2000 }
```

Generalist with a nightly film at 21:00:

```json
{ "id": "skyline", "name": "THE MARQUEE", "all": true, "filmAt": "21:00" }
```

Kids by day, evening rebrand after the watershed:

```json
{ "id": "family", "name": "KIDZ ZONE", "nightName": "MOONLIGHT MATINEE",
  "movieGenres": ["Family", "Animation"], "seriesGenres": ["Animation", "Kids"] }
```

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
