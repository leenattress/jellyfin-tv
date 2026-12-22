import { CHANNELS } from './channels.js'
import { ratingLevel, suitableAt, WATERSHED_HOUR } from './programming.js'
import { makeRng, seededShuffle, seedSalt, seedOffset, getScheduleSeed } from './rng.js'
import { pad } from '../format.js'

// Fixed daily slots: same channel, same time, every day —
// real-TV predictable habits. Episode rotates deterministically by date
// (day-number mod episode count, seasons/episodes in order).
// No hardcoded shows: slots are user-configured in the UI and
// persisted to localStorage ({ channelId, at: "HH:MM", seriesName }).
export const DEFAULT_SLOTS = []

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

function pickSlotEpisode(pool, seriesName, midnight) {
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
// Fixed slots are pinned at their time; filler programs that fit
// entirely before each boundary are laid around them (short gaps possible
// when nothing fits — dead air, like real TV between blocks).
export function scheduleForDay(channelId, pool, date, slots = DEFAULT_SLOTS) {
  const dayKey = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  const channelDef = CHANNELS.find(c => c.id === channelId)
  const channelSlots = slots.filter(a => a.channelId === channelId)
  const apptKey = channelSlots.map(a => `${a.at}=${a.seriesName}`).join(',')
  const key = `${getScheduleSeed()}|${channelId}|${channelDef?.salt || ''}|${dayKey}|${pool.length}|${apptKey}`
  if (scheduleCache.has(key)) return scheduleCache.get(key)

  const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const dayEnd = midnight + 24 * 3600 * 1000
  const resolvedSlots = channelSlots.map(a => {
    const [hh, mm] = a.at.split(':').map(Number)
    const startMs = midnight + (hh * 3600 + mm * 60) * 1000
    return { ...a, startMs, episode: pickSlotEpisode(pool, a.seriesName, midnight) }
  })
  const excluded = new Set(resolvedSlots.map(a => a.episode?.id).filter(Boolean))

  // Built-in nightly film slot (generalist channels): pinned like an
  // slot, merged chronologically with user slots.
  const filmItem = channelDef?.filmAt ? pickFilm(pool, midnight, channelDef) : null
  if (filmItem) excluded.add(filmItem.id)
  const pinned = [...resolvedSlots]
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
    // slots stay exempt, like suitableAt itself). Per-channel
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
      programs.push({ item: appt.episode, startMs: appt.startMs, endMs, slot: true, film: !!appt.film })
      cursor = endMs
    }
  }
  fillUntil(dayEnd)

  scheduleCache.set(key, programs)
  return programs
}

// All programs overlapping [windowStart, windowEnd), merging adjacent days.
export function programsInWindow(channelId, pool, windowStart, windowEnd, slots = DEFAULT_SLOTS) {
  const out = []
  const seen = new Set()
  for (const offsetDays of [-1, 0, 1]) {
    const day = new Date(windowStart)
    day.setDate(day.getDate() + offsetDays)
    for (const p of scheduleForDay(channelId, pool, day, slots)) {
      if (p.endMs <= windowStart || p.startMs >= windowEnd) continue
      const k = `${p.item.id}|${p.startMs}`
      if (seen.has(k)) continue
      seen.add(k)
      out.push(p)
    }
  }
  return out.sort((a, b) => a.startMs - b.startMs)
}
