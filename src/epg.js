import { useState, useEffect } from 'react'

// Channel lineup: config.json (or the in-app Channels editor) can
// override it, but a built-in default lineup ships in code so a fresh
// install works with zero config. Genre names differ between movies
// and TV in Jellyfin metadata, so channels list both.
// Names reflect each pool's contents. Ids are stable slugs (saved
// appointments and last-channel memory key on them) — rename freely,
// never change an id. Ch.11 films are Fantasy-only so it doesn't
// duplicate Ch.1's sci-fi films; series overlap is unavoidable since
// Jellyfin tags series with the combined "Sci-Fi & Fantasy" genre.
export const DEFAULT_CHANNELS = [
  { id: 'scifi', num: 1, name: 'DEEP SPACE', movieGenres: ['Science Fiction'], seriesGenres: ['Sci-Fi & Fantasy'] },
  { id: 'action', num: 2, name: 'FULL THROTTLE', movieGenres: ['Action'], seriesGenres: ['Action & Adventure'] },
  { id: 'thriller', num: 3, name: 'SHADOW PLAY', movieGenres: ['Thriller', 'Mystery'], seriesGenres: ['Mystery'] },
  { id: 'horror', num: 4, name: 'CREATURE FEATURE', movieGenres: ['Horror'], seriesGenres: [] },
  { id: 'comedy', num: 5, name: 'LAFF CITY', movieGenres: ['Comedy'], seriesGenres: ['Comedy'] },
  { id: 'drama', num: 6, name: 'CLOSE UP', movieGenres: ['Drama'], seriesGenres: ['Drama'] },
  { id: 'family', num: 7, name: 'KIDZ ZONE', nightName: 'MOONLIGHT MATINEE', movieGenres: ['Family', 'Animation'], seriesGenres: ['Animation', 'Kids'] },
  { id: 'retro', num: 8, name: 'REELTIME CLASSICS', movieGenres: [], seriesGenres: [], beforeYear: 2000 },
  { id: 'skyline', num: 9, name: 'THE MARQUEE', movieGenres: [], seriesGenres: [], all: true, filmAt: '21:00' },
  { id: 'networktwo', num: 10, name: 'OVERFLOW', movieGenres: [], seriesGenres: [], general: true, filmAt: '22:30' },
  { id: 'scififantasy', num: 11, name: 'SPELLBOUND', movieGenres: ['Fantasy'], seriesGenres: ['Sci-Fi & Fantasy', 'Fantasy'] },
]
export const DEFAULT_GENERAL_MOVIE_GENRES = ['Drama', 'Comedy', 'Mystery', 'Crime', 'History', 'Documentary', 'Romance']

// CHANNELS = channels shown in the guide (enabled !== false).
// CONFIGURED_CHANNELS = everything configured, including disabled
// channels, so the editor can list and re-enable them.
export let CHANNELS = []
export let CONFIGURED_CHANNELS = []

let generalMovieGenres = [...DEFAULT_GENERAL_MOVIE_GENRES]

// Runtime config (loaded from config.json before first login, then any
// in-app editor override): sets the channel lineup and the generalist-
// channel movie genres. Missing/empty channels fall back to the
// built-in default lineup. A channels entry needs at least { id, name };
// num defaults to its position, movieGenres/seriesGenres default to [].
export function configureChannels(channels, generalGenres) {
  if (Array.isArray(generalGenres)) generalMovieGenres = generalGenres
  const list = Array.isArray(channels) && channels.length ? channels : DEFAULT_CHANNELS
  const valid = list.filter(ch => ch && ch.id && ch.name)
  const finalList = valid.length ? valid : DEFAULT_CHANNELS
  CONFIGURED_CHANNELS = finalList.map((ch, i) => ({
    movieGenres: [],
    seriesGenres: [],
    ...ch,
    num: ch.num ?? i + 1,
  }))
  const enabled = CONFIGURED_CHANNELS.filter(ch => ch.enabled !== false)
  CHANNELS = enabled.length ? enabled : CONFIGURED_CHANNELS
}

let fallbackMovieSec = 5400
let fallbackEpisodeSec = 2580
let minRealRuntimeSec = 600

function runtimeSec(item, fallback) {
  const sec = item.RunTimeTicks ? item.RunTimeTicks / 1e7 : 0
  // Some episode items carry junk runtimes (seconds-long previews);
  // anything under minRealRuntimeSec is treated as missing metadata.
  return sec > minRealRuntimeSec ? sec : fallback
}

function pad(n) { return String(n ?? 0).padStart(2, '0') }

// Normalize a library item into a schedulable program.
function toProgram(item, fallbackRuntime, label) {
  return {
    id: item.Id,
    name: item.Name,
    label: label || item.Name,
    type: item.Type,
    genres: item.Genres || [],
    rating: item.OfficialRating || null,
    year: item.ProductionYear || null,
    runtimeSec: runtimeSec(item, fallbackRuntime),
    raw: item,
  }
}

// Build per-channel pools from raw Movies / Series / Episodes lists.
// Returns { pools, allEpisodes } — allEpisodes lets appointments pull
// episodes from any series regardless of channel genre matching.
export function buildPools(movies, series, episodes) {
  const seriesById = new Map(series.map(s => [s.Id, s]))
  const moviePrograms = movies.map(m => toProgram(m, fallbackMovieSec))
  const episodePrograms = episodes.map(ep => {
    const s = seriesById.get(ep.SeriesId)
    const seriesName = ep.SeriesName || s?.Name || 'Unknown series'
    const label = ep.IndexNumber != null
      ? `${seriesName} S${pad(ep.ParentIndexNumber)}E${pad(ep.IndexNumber)} · ${ep.Name}`
      : `${seriesName} · ${ep.Name}`
    const p = toProgram(ep, fallbackEpisodeSec, label)
    p.genres = s?.Genres || ep.Genres || []
    // Episodes carry no OfficialRating in Jellyfin — inherit the series'.
    p.rating = s?.OfficialRating || ep.OfficialRating || null
    p.seriesName = seriesName
    return p
  })

  const pools = {}
  for (const ch of CHANNELS) {
    const pool = []
    if (ch.beforeYear || ch.fromYear) {
      pool.push(...moviePrograms.filter(m => m.year
        && (!ch.beforeYear || m.year < ch.beforeYear)
        && (!ch.fromYear || m.year >= ch.fromYear)))
    } else if (ch.all) {
      pool.push(...moviePrograms, ...episodePrograms)
    } else if (ch.general) {
      const genres = ch.movieGenres?.length ? ch.movieGenres : generalMovieGenres
      pool.push(...moviePrograms.filter(m => m.genres.some(g => genres.includes(g))))
      pool.push(...episodePrograms)
    } else {
      // content: 'movies' | 'episodes' restricts the genre pool to one
      // kind (default both). Empty genre list already implied "none".
      if (ch.content !== 'episodes') {
        pool.push(...moviePrograms.filter(m => m.genres.some(g => ch.movieGenres.includes(g))))
      }
      if (ch.content !== 'movies') {
        pool.push(...episodePrograms.filter(e => e.genres.some(g => ch.seriesGenres.includes(g))))
      }
    }
    // excludeGenres applies to every pool type.
    pools[ch.id] = ch.excludeGenres?.length
      ? pool.filter(p => !p.genres.some(g => ch.excludeGenres.includes(g)))
      : pool
  }
  return { pools, allEpisodes: episodePrograms }
}

// Fixed daily appointments: same channel, same time, every day —
// real-TV predictable habits. Episode rotates deterministically by date
// (day-number mod episode count, seasons/episodes in order).
// No hardcoded shows: appointments are user-configured in the UI and
// persisted to localStorage ({ channelId, at: "HH:MM", seriesName }).
export const DEFAULT_APPOINTMENTS = []

// Watershed: unsuitable content only from watershedHour (default UK 21:00).
// Filler programmes above watershedSafeMaxLevel may only START at/after it.
// Pinned appointments/films are exempt (broadcaster responsibility).
// Runtime-configurable via config.json (configureProgramming).
export let WATERSHED_HOUR = 21
let watershedSafeMaxLevel = 2

// BBFC/US ratings mapped to severity 0 (all) .. 4 (adult) by default.
// Missing/unrated treated as unratedLevel (default 1, suitable).
let ratingLevels = {
  0: ['U', 'G', 'TV-Y', 'TV-G'],
  1: ['PG', 'TV-PG', 'NR', 'NOT RATED'],
  2: ['12', '12A', 'PG-13', 'TV-14'],
  3: ['15', 'R'],
  4: ['18', 'NC-17', 'X', 'TV-MA'],
}
let unratedLevel = 1
let ratingLookup = null

function rebuildRatingLookup() {
  ratingLookup = new Map()
  for (const [level, ratings] of Object.entries(ratingLevels)) {
    for (const r of ratings) ratingLookup.set(String(r).toUpperCase(), Number(level))
  }
}
rebuildRatingLookup()

export function ratingLevel(rating) {
  if (!rating) return unratedLevel
  const r = String(rating).toUpperCase().replace(/^(GB|US|EU|UK)-/, '')
  return ratingLookup.get(r) ?? unratedLevel
}

// Guide geometry (group C), runtime-configurable via config.json.
// windowStart anchors to the current slot boundary plus the offset.
export let WINDOW_MS = 4 * 3600 * 1000
export let SLOT_MS = 30 * 60 * 1000
export let WINDOW_START_OFFSET_MS = -30 * 60000
export let GUIDE_STEP_MS = 3600000
export let GUIDE_JUMP_MS = 3 * 3600000

// Schedule seed (config "seed"): salts every deterministic RNG below.
// Empty = original behaviour. Any change reshuffles every channel.
let scheduleSeed = ''
const seedSalt = () => (scheduleSeed ? `${scheduleSeed}|` : '')
const seedOffset = (scope = '') => (scheduleSeed ? hashString(`${scheduleSeed}|${scope}`) : 0)

export function configureGuide(cfg = {}) {
  if (cfg.seed !== undefined && cfg.seed !== null) scheduleSeed = String(cfg.seed)
  if (cfg.windowHours > 0) WINDOW_MS = cfg.windowHours * 3600000
  if (cfg.slotMinutes > 0) SLOT_MS = cfg.slotMinutes * 60000
  if (Number.isFinite(cfg.windowStartOffsetMinutes)) WINDOW_START_OFFSET_MS = cfg.windowStartOffsetMinutes * 60000
  if (cfg.guideStepHours > 0) GUIDE_STEP_MS = cfg.guideStepHours * 3600000
  if (cfg.guideJumpHours > 0) GUIDE_JUMP_MS = cfg.guideJumpHours * 3600000
}

// Runtime config for group-B programming choices. Partial merge:
// any omitted field keeps its current value.
export function configureProgramming(cfg = {}) {
  if (Number.isInteger(cfg.watershedHour) && cfg.watershedHour >= 0 && cfg.watershedHour <= 23) {
    WATERSHED_HOUR = cfg.watershedHour
  }
  if (Number.isInteger(cfg.watershedSafeMaxLevel)) watershedSafeMaxLevel = cfg.watershedSafeMaxLevel
  if (Number.isInteger(cfg.unratedLevel)) unratedLevel = cfg.unratedLevel
  if (cfg.ratingLevels && typeof cfg.ratingLevels === 'object') {
    for (const [level, ratings] of Object.entries(cfg.ratingLevels)) {
      if (Array.isArray(ratings)) ratingLevels[level] = ratings.map(r => String(r).toUpperCase())
    }
    rebuildRatingLookup()
  }
  if (cfg.fallbackMovieSec > 0) fallbackMovieSec = cfg.fallbackMovieSec
  if (cfg.fallbackEpisodeSec > 0) fallbackEpisodeSec = cfg.fallbackEpisodeSec
  if (cfg.minRealRuntimeSec > 0) minRealRuntimeSec = cfg.minRealRuntimeSec
}

// Channels with a nightName rebrand after the watershed (e.g. kids by day,
// adult block at night) — same channel, same schedule, new identity.
export function channelDisplayName(ch, nowMs) {
  if (!ch.nightName) return ch.name
  const ws = new Date(nowMs)
  ws.setHours(WATERSHED_HOUR, 0, 0, 0)
  return nowMs >= ws.getTime() ? ch.nightName : ch.name
}

export function suitableAt(program, startMs, midnight, watershedHour = WATERSHED_HOUR) {
  if (startMs >= midnight + watershedHour * 3600 * 1000) return true
  return ratingLevel(program.rating) <= watershedSafeMaxLevel
}

// Deterministic PRNG so every client builds the identical day schedule.
function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function makeRng(seedStr) {
  let state = hashString(seedStr) || 1
  return () => {
    // mulberry32
    state = (state + 0x6D2B79F5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seededShuffle(arr, seedStr) {
  const next = makeRng(seedStr)
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const scheduleCache = new Map()

// Drop cached day schedules (call before rebuilding pools on refetch,
// otherwise same-length pools would serve stale programmes).
export function clearScheduleCache() { scheduleCache.clear() }

// Nightly film for generalist channels: deterministic rotation by date
// over the channel's movies sorted by name.
function pickFilm(pool, midnight, channelDef) {
  const movies = pool.filter(p => p.type === 'Movie').sort((a, b) => a.name.localeCompare(b.name))
  if (!movies.length) return null
  const saltKey = channelDef?.salt ? `film|${channelDef.id}|${channelDef.salt}` : 'film'
  const dayIndex = Math.floor(midnight / 86400000) + seedOffset(saltKey)
  return movies[((dayIndex % movies.length) + movies.length) % movies.length]
}

function pickAppointmentEpisode(pool, seriesName, midnight) {
  const all = pool.filter(p => p.seriesName === seriesName)
  // Prefer regular seasons over Season-0 specials when available.
  const regular = all.filter(p => (p.raw.ParentIndexNumber ?? 0) >= 1)
  const eps = (regular.length ? regular : all)
    .sort((a, b) =>
      ((a.raw.ParentIndexNumber ?? 0) - (b.raw.ParentIndexNumber ?? 0)) ||
      ((a.raw.IndexNumber ?? 0) - (b.raw.IndexNumber ?? 0)))
  if (!eps.length) return null
  const dayIndex = Math.floor(midnight / 86400000) + seedOffset(seriesName)
  return eps[((dayIndex % eps.length) + eps.length) % eps.length]
}

// Programs for one channel on one local date, laid end-to-end from midnight.
// Fixed appointments are pinned at their time; filler programs that fit
// entirely before each boundary are laid around them (short gaps possible
// when nothing fits — dead air, like real TV between blocks).
export function scheduleForDay(channelId, pool, date, appointments = DEFAULT_APPOINTMENTS) {
  const dayKey = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  const channelDef = CHANNELS.find(c => c.id === channelId)
  const channelAppointments = appointments.filter(a => a.channelId === channelId)
  const apptKey = channelAppointments.map(a => `${a.at}=${a.seriesName}`).join(',')
  const key = `${scheduleSeed}|${channelId}|${channelDef?.salt || ''}|${dayKey}|${pool.length}|${apptKey}`
  if (scheduleCache.has(key)) return scheduleCache.get(key)

  const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const dayEnd = midnight + 24 * 3600 * 1000
  const resolvedAppointments = channelAppointments.map(a => {
    const [hh, mm] = a.at.split(':').map(Number)
    const startMs = midnight + (hh * 3600 + mm * 60) * 1000
    return { ...a, startMs, episode: pickAppointmentEpisode(pool, a.seriesName, midnight) }
  })
  const excluded = new Set(resolvedAppointments.map(a => a.episode?.id).filter(Boolean))

  // Built-in nightly film slot (generalist channels): pinned like an
  // appointment, merged chronologically with user appointments.
  const filmItem = channelDef?.filmAt ? pickFilm(pool, midnight, channelDef) : null
  if (filmItem) excluded.add(filmItem.id)
  const pinned = [...resolvedAppointments]
  if (filmItem && channelDef.filmAt) {
    const [fh, fm] = channelDef.filmAt.split(':').map(Number)
    pinned.push({ startMs: midnight + (fh * 3600 + fm * 60) * 1000, episode: filmItem, film: true })
  }
  pinned.sort((a, b) => a.startMs - b.startMs)

  // Filler: movies shuffle freely, but episodes of a series must air
  // IN ORDER (never S03 before S01). Each series is a queue sorted by
  // season/episode; only its head can be picked. Queue start rotates
  // by day number so the strip continues across days instead of
  // restarting at E01 daily.
  const dayNumber = Math.floor(midnight / 86400000)
  const seasonKey = p => { const s = p.raw.ParentIndexNumber ?? 0; return s === 0 ? 999 : s }
  const seriesQueues = new Map()
  for (const ep of pool.filter(p => p.type === 'Episode' && !excluded.has(p.id))) {
    const name = ep.seriesName || 'Unknown series'
    if (!seriesQueues.has(name)) seriesQueues.set(name, [])
    seriesQueues.get(name).push(ep)
  }
  for (const [name, eps] of seriesQueues) {
    const sorted = [...eps].sort((a, b) => (seasonKey(a) - seasonKey(b)) || ((a.raw.IndexNumber ?? 0) - (b.raw.IndexNumber ?? 0)))
    const regular = sorted.filter(p => (p.raw.ParentIndexNumber ?? 0) >= 1)
    const specials = channelDef?.includeSpecials === false
      ? []
      : sorted.filter(p => (p.raw.ParentIndexNumber ?? 0) === 0)
    const start = regular.length ? (((dayNumber + seedOffset(`${channelId}|${channelDef?.salt || ''}|${name}`)) % regular.length) + regular.length) % regular.length : 0
    seriesQueues.set(name, [...regular.slice(start), ...regular.slice(0, start), ...specials])
  }

  // Each step picks among fitting candidates weighted by remaining
  // runtime: every remaining movie is a candidate (weight = its runtime),
  // plus the HEAD episode of each series queue (weight = that series'
  // total remaining runtime). Taking a head advances that series to its
  // next episode — order preserved by construction — and airtime share
  // tracks the pool's runtime mix instead of starving episodes.
  const channelSalt = channelDef?.salt ? `${channelDef.salt}|` : ''
  const rng = makeRng(`${seedSalt()}${channelSalt}${channelId}|${dayKey}|fill`)
  const seriesRuntimeLeft = new Map()
  for (const [name, queue] of seriesQueues) {
    seriesRuntimeLeft.set(name, queue.reduce((sum, p) => sum + p.runtimeSec, 0))
  }
  let remainingMovies = []
  let pass = 0
  const refillMovies = () => {
    const moviesOnly = pool.filter(p => p.type === 'Movie' && !excluded.has(p.id))
    switch (channelDef?.movieOrder) {
      case 'oldest':
        remainingMovies = moviesOnly.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.name.localeCompare(b.name))
        break
      case 'newest':
        remainingMovies = moviesOnly.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.name.localeCompare(b.name))
        break
      case 'az':
        remainingMovies = moviesOnly.sort((a, b) => a.name.localeCompare(b.name))
        break
      default:
        remainingMovies = seededShuffle(moviesOnly, `${seedSalt()}${channelSalt}${channelId}|${dayKey}|${pass++}`)
    }
  }
  refillMovies()

  const takeFitting = (limitMs, cursor) => {
    // Per-channel maxRatingLevel is a hard cap on filler (pinned films /
    // appointments stay exempt, like suitableAt itself). Per-channel
    // watershedHour overrides the global watershed for this channel.
    const fits = (item) => cursor + item.runtimeSec * 1000 <= limitMs
      && suitableAt(item, cursor, midnight, channelDef?.watershedHour ?? WATERSHED_HOUR)
      && (channelDef?.maxRatingLevel === undefined || ratingLevel(item.rating) <= channelDef.maxRatingLevel)
    for (let tries = 0; tries < 3; tries++) {
      const candidates = []
      if (channelDef?.movieOrder && channelDef.movieOrder !== 'shuffle') {
        // Ordered modes: only the earliest fitting film competes, so
        // film sequence follows the chosen order (series heads still
        // compete by weight). Default shuffle: every film competes.
        const idx = remainingMovies.findIndex(fits)
        if (idx >= 0) candidates.push({ kind: 'movie', idx, item: remainingMovies[idx], weight: remainingMovies[idx].runtimeSec })
      } else {
        remainingMovies.forEach((item, idx) => { if (fits(item)) candidates.push({ kind: 'movie', idx, item, weight: item.runtimeSec }) })
      }
      for (const [name, queue] of seriesQueues) {
        if (queue.length && fits(queue[0])) candidates.push({ kind: 'series', name, item: queue[0], weight: seriesRuntimeLeft.get(name) || 0 })
      }
      if (candidates.length) {
        const total = candidates.reduce((sum, c) => sum + c.weight, 0)
        let r = rng() * total
        let pick = candidates[candidates.length - 1]
        for (const c of candidates) { r -= c.weight; if (r <= 0) { pick = c; break } }
        if (pick.kind === 'movie') {
          remainingMovies.splice(pick.idx, 1)
        } else {
          seriesQueues.get(pick.name).shift()
          seriesRuntimeLeft.set(pick.name, (seriesRuntimeLeft.get(pick.name) || 0) - pick.item.runtimeSec)
        }
        return pick.item
      }
      refillMovies()
    }
    return null
  }

  const programs = []
  let cursor = midnight
  const fillUntil = (limitMs) => {
    while (cursor < limitMs) {
      const item = takeFitting(limitMs, cursor)
      if (!item) break
      programs.push({ item, startMs: cursor, endMs: cursor + item.runtimeSec * 1000 })
      cursor += item.runtimeSec * 1000
    }
  }

  for (const appt of pinned) {
    fillUntil(appt.startMs)
    cursor = appt.startMs
    if (appt.episode) {
      const endMs = appt.startMs + appt.episode.runtimeSec * 1000
      programs.push({ item: appt.episode, startMs: appt.startMs, endMs, appointment: true, film: !!appt.film })
      cursor = endMs
    }
  }
  fillUntil(dayEnd)

  scheduleCache.set(key, programs)
  return programs
}

// All programs overlapping [windowStart, windowEnd), merging adjacent days.
export function programsInWindow(channelId, pool, windowStart, windowEnd, appointments = DEFAULT_APPOINTMENTS) {
  const out = []
  const seen = new Set()
  for (const offsetDays of [-1, 0, 1]) {
    const day = new Date(windowStart)
    day.setDate(day.getDate() + offsetDays)
    for (const p of scheduleForDay(channelId, pool, day, appointments)) {
      if (p.endMs <= windowStart || p.startMs >= windowEnd) continue
      const k = `${p.item.id}|${p.startMs}`
      if (seen.has(k)) continue
      seen.add(k)
      out.push(p)
    }
  }
  return out.sort((a, b) => a.startMs - b.startMs)
}

export function useNowMs(active) {
  const [nowMs, setNowMs] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    setNowMs(Date.now())
    const t = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(t)
  }, [active])
  return nowMs
}

export function fmtTime(ms) {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
