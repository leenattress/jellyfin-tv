// Playback resolution: device profile, PlaybackInfo requests with
// audio/subtitle stream selection, and stream-list helpers.
// Playback config state itself lives in jellyfin.js
// (configureJellyfin sets it; getPlaybackConfig reads it).
import { authHeader, getPlaybackConfig } from './jellyfin.js'

const DEFAULT_DIRECT_PLAY_PROFILES = [
  { Container: 'mkv,mp4,mov,webm,avi,ts,m4v', Type: 'Video' },
  { Container: 'mp3,aac,m4a,flac,ogg', Type: 'Audio' },
]

function buildDeviceProfile(mode) {
  if (mode === 'direct') {
    return {
      Name: 'web',
      MaxStreamingBitrate: getPlaybackConfig().maxStreamingBitrate,
      MusicStreamingTranscodingBitrate: 1280000,
      DirectPlayProfiles: getPlaybackConfig().directPlayProfiles ?? DEFAULT_DIRECT_PLAY_PROFILES,
      TranscodingProfiles: [],
      ContainerProfiles: [],
      AudioProfiles: [],
      SubtitleProfiles: [],
    }
  }
  return {
    Name: 'web',
    MaxStreamingBitrate: getPlaybackConfig().maxStreamingBitrate,
    MusicStreamingTranscodingBitrate: 1280000,
    DirectPlayProfiles: getPlaybackConfig().directPlayProfiles ?? [],
    TranscodingProfiles: getPlaybackConfig().transcodingProfiles ?? [{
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
// EMBEDDED only (IsExternal falsy) - external subtitle files are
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
// direct. Video follows config getPlaybackConfig().mode: direct-play URLs are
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
  const mode = getPlaybackConfig().mode === 'direct' || getPlaybackConfig().mode === 'transcode' ? getPlaybackConfig().mode : 'auto'
  async function requestInfo(audioStreamIndex, subtitleStreamIndex) {
    const body = {
      UserId: userId,
      DeviceProfile: buildDeviceProfile(mode),
      MaxStreamingBitrate: getPlaybackConfig().maxStreamingBitrate,
      EnableTranscoding: mode !== 'direct',
      AllowVideoStreamCopy: mode === 'direct' ? true : getPlaybackConfig().allowVideoStreamCopy,
      AllowAudioStreamCopy: mode === 'direct' ? true : getPlaybackConfig().allowAudioStreamCopy,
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
