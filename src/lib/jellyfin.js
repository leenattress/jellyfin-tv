import { buildPools } from './epg/pools.js'

let CLIENT = 'jellyfin-channels'
let VERSION = '1.0.0'
let DEVICE_ID_PREFIX = 'jellyfin-channels'
let fetchLimits = { movies: 0, series: 0, episodes: 0 }

// Playback (group D): "auto" = direct-play when the server says the
// browser supports it, else transcode; "transcode" = always transcode;
// "direct" = never transcode (fails if direct playback unsupported).
let playback = {
  mode: 'auto',
  maxStreamingBitrate: 140000000,
  allowVideoStreamCopy: false,
  allowAudioStreamCopy: false,
  directPlayProfiles: null,
  transcodingProfiles: null,
}

// Runtime config (config.json): client identity + fetch limits + playback.
// A limit of 0 (or missing) means unlimited.
export function configureJellyfin(cfg = {}) {
  if (cfg.clientName) CLIENT = cfg.clientName
  if (cfg.version) VERSION = cfg.version
  if (cfg.deviceIdPrefix) DEVICE_ID_PREFIX = cfg.deviceIdPrefix
  if (cfg.fetchLimits) {
    fetchLimits = {
      movies: cfg.fetchLimits.movies ?? 0,
      series: cfg.fetchLimits.series ?? 0,
      episodes: cfg.fetchLimits.episodes ?? 0,
    }
  }
  if (cfg.playback) playback = { ...playback, ...cfg.playback }
}

export function getPlaybackConfig() { return playback }

export function cleanBase(serverUrl) {
  return serverUrl.replace(/\/$/, '')
}

export function authHeader(username, token) {
  const deviceId = `${DEVICE_ID_PREFIX}-${username.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}`
  const parts = [
    `Client="${CLIENT}"`,
    'Device="Browser"',
    `DeviceId="${deviceId}"`,
    `Version="${VERSION}"`,
  ]
  if (token) parts.push(`Token="${token}"`)
  return `MediaBrowser ${parts.join(', ')}`
}

export async function authenticate(base, username, password) {
  const res = await fetch(`${base}/Users/AuthenticateByName`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader(username, ''),
    },
    body: JSON.stringify({ Username: username, Pw: password }),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`Login rejected (${res.status}): ${text || 'empty response'}`)
  return JSON.parse(text)
}

export async function fetchViews(base, username, tokenValue, userId) {
  const res = await fetch(`${base}/Users/${userId}/Views`, {
    headers: { Authorization: authHeader(username, tokenValue) },
  })
  if (!res.ok) throw new Error(`Views failed (${res.status}): ${await res.text()}`)
  return (await res.json()).Items || []
}

export async function fetchEpgData(base, username, tokenValue, viewsList, onProgress) {
  const headers = { Authorization: authHeader(username, tokenValue) }
  // Paginated fetch: one unbounded response would be a single giant
  // JSON parse (and a single point of timeout) on large libraries.
  // Batches of PAGE_SIZE via StartIndex until TotalRecordCount covered
  // (or the configured cap reached; limit 0 = unlimited). First pages
  // discover every job's total up front so progress is a true % of
  // the whole library load. Every movies/tvshows library contributes
  // (not just the first).
  const PAGE_SIZE = 1000
  const fetchPage = async (view, type, fields, startIndex, pageLimit) => {
    const url = `${base}/Items?ParentId=${view.Id}&Recursive=true&StartIndex=${startIndex}&Limit=${pageLimit}&IncludeItemTypes=${type}&Fields=${fields}`
    const res = await fetch(url, { headers })
    if (!res.ok) throw new Error(`EPG fetch ${type} failed (${res.status})`)
    return res.json()
  }
  // Classify views, tolerating servers that omit CollectionType
  // (fall back to the view name) and users with e.g. two movie
  // libraries or no TV library at all (either list may be empty).
  const classify = (v) => {
    if (v.CollectionType === 'movies' || v.CollectionType === 'tvshows') return v.CollectionType
    const name = String(v.Name || '').toLowerCase()
    if (/\bmovies?\b|\bfilms?\b/.test(name)) return 'movies'
    if (/\btv\b|\bshows?\b|\bseries\b/.test(name)) return 'tvshows'
    return null
  }
  const moviesViews = viewsList.filter(v => classify(v) === 'movies')
  const showsViews = viewsList.filter(v => classify(v) === 'tvshows')
  const jobs = []
  for (const v of moviesViews) {
    jobs.push({ key: 'movies', view: v, type: 'Movie', limit: fetchLimits.movies, fields: 'Genres,ProductionYear,RunTimeTicks' })
  }
  for (const v of showsViews) {
    jobs.push({ key: 'series', view: v, type: 'Series', limit: fetchLimits.series, fields: 'Genres,ProductionYear,RunTimeTicks' })
    jobs.push({ key: 'episodes', view: v, type: 'Episode', limit: fetchLimits.episodes, fields: 'RunTimeTicks,SeriesId,IndexNumber,ParentIndexNumber' })
  }
  await Promise.all(jobs.map(async (job) => {
    const firstLimit = job.limit > 0 ? Math.min(job.limit, PAGE_SIZE) : PAGE_SIZE
    const first = await fetchPage(job.view, job.type, job.fields, 0, firstLimit)
    job.items = [...(first.Items || [])]
    job.target = job.limit > 0
      ? Math.min(job.limit, first.TotalRecordCount ?? job.items.length)
      : (first.TotalRecordCount ?? job.items.length)
  }))
  const grandTotal = jobs.reduce((s, j) => s + j.target, 0)
  const report = () => {
    if (!onProgress) return
    const loaded = jobs.reduce((s, j) => s + j.items.length, 0)
    onProgress(grandTotal > 0 ? loaded / grandTotal : 1)
  }
  report()
  await Promise.all(jobs.map(async (job) => {
    while (job.items.length < job.target) {
      const page = await fetchPage(job.view, job.type, job.fields, job.items.length, Math.min(PAGE_SIZE, job.target - job.items.length))
      const pageItems = page.Items || []
      if (!pageItems.length) break
      job.items.push(...pageItems)
      report()
    }
  }))
  // Dedupe by Id: overlapping libraries must not double-schedule items.
  const byKey = (key) => {
    const seen = new Set()
    return jobs.filter(j => j.key === key).flatMap(j => j.items)
      .filter(item => { if (seen.has(item.Id)) return false; seen.add(item.Id); return true })
  }
  const movies = byKey('movies')
  const series = byKey('series')
  const episodes = byKey('episodes')
  const { pools, allEpisodes } = buildPools(movies, series, episodes)
  // Unique genre lists from the actual library, for the Channels editor
  // pickers (genre names must match Jellyfin metadata exactly).
  const uniqueGenres = (items) => [...new Set(items.flatMap(i => i.Genres || []))].sort()
  return {
    pools, allEpisodes,
    seriesNames: [...new Set(series.map(s => s.Name))].sort(),
    movieGenres: uniqueGenres(movies),
    seriesGenres: uniqueGenres(series),
  }
}

// Full item detail for the More Info screen: overview, ratings,
// people, studios, images. Fetched on demand, not in the bulk EPG load.
export async function fetchItemDetails(base, username, tokenValue, userId, itemId) {
  const fields = 'Genres,ProductionYear,RunTimeTicks,OfficialRating,CommunityRating,CriticRating,Studios,People,ExternalUrls,BackdropImageTags,ImageTags'
  const headers = { Authorization: authHeader(username, tokenValue) }
  const attempts = [
    `${base}/Users/${userId}/Items/${itemId}?Fields=${fields}`,
    `${base}/Items/${itemId}?userId=${userId}&Fields=${fields}`,
  ]
  let lastError = null
  for (const url of attempts) {
    try {
      const res = await fetch(url, { headers })
      if (!res.ok) throw new Error(`Item fetch failed (${res.status})`)
      return await res.json()
    } catch (err) { lastError = err }
  }
  throw lastError
}

export function imageUrl(base, tokenValue, itemId, type, { index = 0, maxWidth = 800 } = {}) {
  return `${base}/Items/${itemId}/Images/${type}/${index}?maxWidth=${maxWidth}&api_key=${tokenValue}`
}

// Best available backdrop: episode parent (series) backdrop first,
// then the item's own backdrop, then its series backdrop.
export function backdropUrl(base, tokenValue, item) {
  if (!item) return null
  if (item.ParentBackdropItemId && item.ParentBackdropImageTags?.length) {
    return imageUrl(base, tokenValue, item.ParentBackdropItemId, 'Backdrop', { maxWidth: 1920 })
  }
  if (item.BackdropImageTags?.length) {
    return imageUrl(base, tokenValue, item.Id, 'Backdrop', { maxWidth: 1920 })
  }
  if (item.SeriesId && item.Type === 'Episode') {
    return imageUrl(base, tokenValue, item.SeriesId, 'Backdrop', { maxWidth: 1920 })
  }
  return null
}
