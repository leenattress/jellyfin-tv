// Programming runtime config: watershed, rating levels, and the
// runtime fallbacks used when item metadata is missing/junk.
// configureProgramming() partial-merges over in-code defaults.

export let fallbackMovieSec = 5400
export let fallbackEpisodeSec = 2580
export let minRealRuntimeSec = 600

// Watershed: unsuitable content only from watershedHour (default UK 21:00).
// Filler programmes above watershedSafeMaxLevel may only START at/after it.
// Pinned slots/films are exempt (broadcaster responsibility).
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

export function suitableAt(program, startMs, midnight, watershedHour = WATERSHED_HOUR) {
  if (startMs >= midnight + watershedHour * 3600 * 1000) return true
  return ratingLevel(program.rating) <= watershedSafeMaxLevel
}
