import { buildPools } from '../epg.js'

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

const DEFAULT_DIRECT_PLAY_PROFILES = [
  { Container: 'mkv,mp4,mov,webm,avi,ts,m4v', Type: 'Video' },
  { Container: 'mp3,aac,m4a,flac,ogg', Type: 'Audio' },
]

function buildDeviceProfile(mode) {
  if (mode === 'direct') {
    return {
      Name: 'web',
      MaxStreamingBitrate: playback.maxStreamingBitrate,
      MusicStreamingTranscodingBitrate: 1280000,
      DirectPlayProfiles: playback.directPlayProfiles ?? DEFAULT_DIRECT_PLAY_PROFILES,
      TranscodingProfiles: [],
      ContainerProfiles: [],
      AudioProfiles: [],
      SubtitleProfiles: [],
    }
  }
  return {
    Name: 'web',
    MaxStreamingBitrate: playback.maxStreamingBitrate,
    MusicStreamingTranscodingBitrate: 1280000,
    DirectPlayProfiles: playback.directPlayProfiles ?? [],
    TranscodingProfiles: playback.transcodingProfiles ?? [{
    Container: 'ts',
    Type: 'Video',
    AudioCodec: 'aac',
    VideoCodec: 'h264',
    Protocol: 'hls',
    EstimateContentLength: false,
    EnableMpegtsInContainer: false,
    EnableSubtitlesInManifest: true,
    MaxAudioChannels: '2',
    MinSegments: 2,
    SegmentLength: '3',
    BreakOnNonKeyFrames: true,
  }],
    ContainerProfiles: [],
    AudioProfiles: [],
    SubtitleProfiles: [],
  }
}

// Stream lists from a PlaybackInfo MediaSource. Subtitles are
// EMBEDDED only (IsExternal falsy) — external subtitle files are
// ignored for now. Entries keep the server stream Index (what
// PlaybackInfo expects back) plus display metadata.
export function streamLists(mediaSource) {
  const streams = mediaSource?.MediaStreams || []
  const map = (s) => ({
    index: s.Index,
    language: s.Language || null,
    title: s.DisplayTitle || null,
    codec: s.Codec || null,
    isDefault: !!s.IsDefault,
  })
  return {
    audioStreams: streams.filter(s => s.Type === 'Audio').map(map),
    subtitleStreams: streams.filter(s => s.Type === 'Subtitle' && !s.IsExternal).map(map),
  }
}

// Pick a stream Index by preferred language (case-insensitive exact
// match, then substring either way). No preference / no match falls
// back to the server default index, then the stream flagged default,
// then the first stream. Returns null when there are no streams.
export function pickStreamIndex(streams, preferredLanguage, fallbackIndex) {
  if (!streams?.length) return null
  const pref = String(preferredLanguage || '').trim().toLowerCase()
  if (pref) {
    const byLang = streams.find(s => (s.language || '').toLowerCase() === pref)
      || streams.find(s => (s.language || '').toLowerCase().includes(pref) || pref.includes((s.language || '').toLowerCase()))
      || streams.find(s => (s.title || '').toLowerCase().includes(pref))
    if (byLang) return byLang.index
  }
  if (fallbackIndex != null && streams.some(s => s.index === fallbackIndex)) return fallbackIndex
  const flagged = streams.find(s => s.isDefault)
  return (flagged || streams[0]).index
}

function serverDefaultSubIndex(mediaSource, subtitleStreams) {
  const idx = mediaSource?.DefaultSubtitleStreamIndex
  if (idx != null && idx >= 0 && subtitleStreams.some(s => s.index === idx)) return idx
  if (idx != null && idx < 0) return -1
  const flagged = subtitleStreams.find(s => s.isDefault)
  return flagged ? flagged.index : (subtitleStreams.length ? -1 : null)
}

// Resolves a playable URL for a raw Jellyfin item. Audio items stream
// direct. Video follows config playback.mode: direct-play URLs are
// preferred in auto/direct modes when the server reports support
// (with a #t= fragment seek for browser-playable containers);
// otherwise the HLS transcoding URL is used (in-player seek).
// selection: { audioStreamIndex, subtitleStreamIndex } explicit indexes
// (from the stream selectors), or prefs: { audioLanguage,
// subtitleLanguage } ('off' = no subtitles) applied via a second
// PlaybackInfo request when they differ from the server defaults.
export async function fetchPlaybackUrl(base, username, tokenValue, userId, raw, offsetSec, selection = null, prefs = null) {
  if (raw.Type === 'Audio') {
    return { url: `${base}/Audio/${raw.Id}/stream.mp3?static=true&ApiKey=${tokenValue}`, isAudio: true, audioStreams: [], subtitleStreams: [], audioStreamIndex: null, subtitleStreamIndex: null }
  }
  const mode = playback.mode === 'direct' || playback.mode === 'transcode' ? playback.mode : 'auto'
  async function requestInfo(audioStreamIndex, subtitleStreamIndex) {
    const body = {
      UserId: userId,
      DeviceProfile: buildDeviceProfile(mode),
      MaxStreamingBitrate: playback.maxStreamingBitrate,
      EnableTranscoding: mode !== 'direct',
      AllowVideoStreamCopy: mode === 'direct' ? true : playback.allowVideoStreamCopy,
      AllowAudioStreamCopy: mode === 'direct' ? true : playback.allowAudioStreamCopy,
      StartPositionTicks: Math.round(offsetSec * 1e7),
    }
    if (audioStreamIndex != null) body.AudioStreamIndex = audioStreamIndex
    if (subtitleStreamIndex != null) body.SubtitleStreamIndex = subtitleStreamIndex
    const res = await fetch(`${base}/Items/${raw.Id}/PlaybackInfo?UserId=${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader(username, tokenValue),
      },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`PlaybackInfo failed (${res.status}): ${await res.text()}`)
    return res.json()
  }

  let info = await requestInfo(selection?.audioStreamIndex ?? null, selection?.subtitleStreamIndex ?? null)
  let mediaSource = (info.MediaSources || [])[0] || {}
  let lists = streamLists(mediaSource)
  let defaultAudio = mediaSource.DefaultAudioStreamIndex ?? pickStreamIndex(lists.audioStreams, null, null)
  let defaultSub = serverDefaultSubIndex(mediaSource, lists.subtitleStreams)
  let audioStreamIndex = selection?.audioStreamIndex ?? defaultAudio
  let subtitleStreamIndex = selection?.subtitleStreamIndex ?? defaultSub

  if (!selection && prefs) {
    const desiredAudio = pickStreamIndex(lists.audioStreams, prefs.audioLanguage, defaultAudio)
    const desiredSub = prefs.subtitleLanguage === 'off'
      ? -1
      : pickStreamIndex(lists.subtitleStreams, prefs.subtitleLanguage, defaultSub)
    if (desiredAudio !== defaultAudio || desiredSub !== defaultSub) {
      info = await requestInfo(desiredAudio, desiredSub)
      mediaSource = (info.MediaSources || [])[0] || {}
      lists = streamLists(mediaSource)
      audioStreamIndex = desiredAudio
      subtitleStreamIndex = desiredSub
    }
  }
  const seekFragment = offsetSec > 5 ? `#t=${Math.round(offsetSec)}` : ''
  let url
  if (mode !== 'transcode' && mediaSource.SupportsDirectPlay) {
    const container = String(mediaSource.Container || 'mp4').split(',')[0]
    const playable = ['mp4', 'mov', 'm4v', 'webm'].includes(container.toLowerCase())
    url = `${base}/Videos/${raw.Id}/stream.${container}?static=true&ApiKey=${tokenValue}${playable ? seekFragment : ''}`
  } else if (mode === 'direct' && mediaSource.SupportsDirectStream) {
    url = `${base}/Videos/${raw.Id}/stream?static=true&ApiKey=${tokenValue}${seekFragment}`
  } else if (mediaSource.TranscodingUrl) {
    url = base + mediaSource.TranscodingUrl
  } else if (mode === 'direct') {
    throw new Error('Direct playback not supported for this item by the server')
  } else {
    url = `${base}/Videos/${raw.Id}/stream.mp4?static=true&ApiKey=${tokenValue}`
  }
  return {
    url, isAudio: false,
    audioStreams: lists.audioStreams,
    subtitleStreams: lists.subtitleStreams,
    audioStreamIndex,
    subtitleStreamIndex,
  }
}
