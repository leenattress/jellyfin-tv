# Jellyfin Channels

Fake linear TV channels + EPG from your Jellyfin library. See `Dockerfile`
(two-stage: pnpm build → nginx serving on port 7777).

## Configuration (`config.json`)

Runtime config is fetched at startup from `/config.json` — no rebuild needed
to change it. In Docker, mount your own over the shipped default:

```bash
docker run -d -p 7777:7777 -v "$PWD/my-config.json:/usr/share/nginx/html/config.json:ro" jellyfin-channels
```

## Unraid (Community Apps)

Unraid metadata lives at the repo root, following the
[unraid-community-apps-starter](https://github.com/unraid/unraid-community-apps-starter)
layout:

- `ca_profile.xml` — repository profile shown in Community Apps.
- `templates/jellyfin-channels.xml` — Docker template (port `7777`, and a
  read-only `/usr/share/nginx/html/config.json` path mount defaulting to
  `/mnt/user/appdata/jellyfin-channels/config.json`). The image is a static
  nginx build, so no `PUID`/`PGID` variables are offered.
- `icon.svg` — app/repository icon referenced by both files above.

URLs point at `github.com/leenattress/jellyfin-tv`. Support is GitHub
Issues (no Unraid forum topic yet; add `<Forum>` to `ca_profile.xml` and
point `<Support>` at it if one is created later). The image referenced by
`Repository` (`ghcr.io/leenattress/jellyfin-tv`) is published by
`.github/workflows/docker-publish.yml` on every push to `main`. Licensed
MIT — see `LICENSE`.

Defaults live in `public/config.json`:

| Key | Meaning |
|---|---|
| `theme` | `{background, accent}` CSS colours. `background` = screen background; `accent` (main colour) = focus rings, playing-row outline, selected channel number, Ends time, fullscreen NOW badge |
| `seed` | Schedule seed (any string, default `""`). Salts all scheduling randomness — movie shuffles, filler picks, nightly film rotation, appointment episode rotation, series queue start. Change it to reshuffle every channel; same seed = identical guide for everyone |
| `serverUrl` | Pre-filled Jellyfin URL on the login screen (empty = user types it) |
| `clientName` / `version` / `deviceIdPrefix` | Identity sent to Jellyfin. Change `deviceIdPrefix` if the same user logs in from another Jellyfin client (one token per DeviceId) |
| `fetchLimits` | `{movies, series, episodes}` per library; `0` = unlimited |
| `channels` | The channel lineup: **required**, every field lives here (see “Building your own channels” below) |
| `generalMovieGenres` | Movie genres used by `general: true` channels without their own `movieGenres` |
| `watershedHour` | Hour (0–23) after which adult-rated filler may start; also when `nightName` channels rebrand |
| `ratingLevels` | Map of severity `0`–`4` → rating strings (BBFC/US by default). Partial overrides merge over defaults |
| `watershedSafeMaxLevel` / `unratedLevel` | Highest severity allowed before watershed / severity assumed when rating missing |
| `fallbackMovieSec` / `fallbackEpisodeSec` / `minRealRuntimeSec` | Assumed runtimes when metadata missing/junk |
| `windowHours` / `slotMinutes` / `windowStartOffsetMinutes` | Guide window size, time-slot size, and where the window anchors relative to the current slot (default −30m) |
| `guideStepHours` / `guideJumpHours` | ←/→ and footer ± step / jump sizes |
| `playback` | `{mode, maxStreamingBitrate, allowVideoStreamCopy, allowAudioStreamCopy, directPlayProfiles, transcodingProfiles}`. `mode`: `auto` = direct-play when server says browser supports it, else transcode; `transcode` = always HLS transcode; `direct` = never transcode (errors if unsupported). Profiles `null` = built-in defaults, or supply Jellyfin DeviceProfile arrays |

All Movies/TVShows libraries on the account are merged.

## Building your own channels

The lineup is entirely `channels` in `config.json` — names, numbers,
genres, years, everything. There is no built-in lineup in the code; if
`channels` is missing/empty the app shows a config error.

Each entry:

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Unique slug (used for pools, appointments, last-channel memory) |
| `name` | yes | Display name in the guide |
| `num` | no | Channel number shown. Defaults to position in the list (first = 1) |
| `movieGenres` | no | Jellyfin **movie** genres feeding this channel |
| `seriesGenres` | no | Jellyfin **series** genres whose episodes feed this channel |
| `beforeYear` | no | Pool = movies with `ProductionYear < beforeYear` (overrides genres) |
| `all` | no | Pool = every movie + every episode |
| `general` | no | Pool = all episodes + movies matching `movieGenres` (or top-level `generalMovieGenres` if none set) |
| `filmAt` | no | `"HH:MM"` nightly film pinned at that time, rotating daily by date |
| `nightName` | no | Alternative name shown after `watershedHour` (same schedule, new identity) |

Pool rules are checked in that order: `beforeYear` → `all` → `general` → genre match.

**Genre names must match your Jellyfin metadata exactly — and movies and
TV use different names** (e.g. movies: `"Science Fiction"`, series:
`"Sci-Fi & Fantasy"`; movies: `"Action"`, series: `"Action & Adventure"`).
Find yours in the Jellyfin web UI on any item's page (genre tags), or via
the API: `GET /Items/{id}` returns a `Genres` array. A channel with wrong
genre names simply gets an **empty pool** — check the browser console for
`[EPG] pools:` sizes after login to debug.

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
{ "id": "skyline", "name": "SKYLINE ONE", "all": true, "filmAt": "21:00" }
```

Kids by day, adult block after the watershed:

```json
{ "id": "family", "name": "KIDZ ZONE", "nightName": "RED ZONE",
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
