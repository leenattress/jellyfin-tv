import { CHANNELS, generalMovieGenres } from './channels.js'
import { fallbackMovieSec, fallbackEpisodeSec, minRealRuntimeSec } from './programming.js'
import { pad } from '../format.js'

function runtimeSec(item, fallback) {
  const sec = item.RunTimeTicks ? item.RunTimeTicks / 1e7 : 0
  // Some episode items carry junk runtimes (seconds-long previews);
  // anything under minRealRuntimeSec is treated as missing metadata.
  return sec > minRealRuntimeSec ? sec : fallback
}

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
// Returns { pools, allEpisodes } — allEpisodes lets slots pull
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
