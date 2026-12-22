import { useEffect } from 'react'

// hls.js is loaded dynamically (bundle-conditional): it's the largest
// dependency and only needed for transcoded HLS streams, not direct play.

// Attaches/destroys the HLS instance for the current nowPlaying item in
// the always-on preview screen (right panel). Preview plays MUTED so
// auto-tune on load is autoplay-safe; sound comes from the explicit
// Watch (fullscreen) action. Seeks in-player on MANIFEST_PARSED:
// appending StartTimeTicks to the TranscodingUrl breaks segment
// requests on Jellyfin 12 (see docs/epg-plan.md).
export function useHlsPlayback({ nowPlaying, videoRef, hlsRef, onError }) {
  // Preview is muted; fullscreen is not. Re-checked on every tune so
  // channel-switching inside fullscreen keeps sound.
  useEffect(() => {
    const onFsChange = () => {
      const video = videoRef.current
      if (video && !document.fullscreenElement) video.muted = true
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [videoRef])

  useEffect(() => {
    if (!nowPlaying || nowPlaying.isAudio) return
    const video = videoRef.current
    if (!video) return
    video.muted = !document.fullscreenElement
    if (!video.muted) video.volume = 1
    // Direct-play URLs are plain files - only feed Hls.js actual playlists.
    const isHlsStream = /\.m3u8(\?|$)/.test(nowPlaying.url)
    if (isHlsStream) {
      let cancelled = false
      let hls = null
      let seeked = false
      import('hls.js').then(({ default: Hls }) => {
        if (cancelled) return
        if (!Hls.isSupported()) {
          // Native HLS (Safari): plain src assignment plays the playlist.
          video.src = nowPlaying.url
          video.play().catch(() => {})
          return
        }
        hls = new Hls()
        hlsRef.current = hls
        hls.loadSource(nowPlaying.url)
        hls.attachMedia(video)
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.muted = !document.fullscreenElement
        if (!video.muted) video.volume = 1
        // Best-effort rendition selection matching the PlaybackInfo
        // stream order (server already honoured the indexes when
        // transcoding; this aligns multi-rendition manifests too).
        try {
          if (hls.audioTracks?.length && nowPlaying.audioStreamIndex != null) {
            const pos = (nowPlaying.audioStreams || []).findIndex(s => s.index === nowPlaying.audioStreamIndex)
            if (pos >= 0 && pos < hls.audioTracks.length) hls.audioTrack = pos
          }
          if (hls.subtitleTracks?.length) {
            const si = nowPlaying.subtitleStreamIndex
            if (si == null || si < 0) hls.subtitleTrack = -1
            else {
              const pos = (nowPlaying.subtitleStreams || []).findIndex(s => s.index === si)
              if (pos >= 0 && pos < hls.subtitleTracks.length) hls.subtitleTrack = pos
            }
          }
        } catch { /* track selection is best-effort */ }
        // Seek once only: MANIFEST_PARSED can refire on level switches,
        // and re-seeking would replay from the tune point forever.
        if (!seeked && nowPlaying.startOffsetSec > 5) {
          seeked = true
          try { video.currentTime = nowPlaying.startOffsetSec } catch { /* not ready */ }
        }
        video.play().catch(() => {})
      })
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) onError(`HLS error: ${data.details}`)
        })
      }).catch(() => {
        // Chunk load failed: fall back to native playback attempt.
        if (!cancelled) {
          video.src = nowPlaying.url
          video.play().catch(() => {})
        }
      })
      return () => {
        cancelled = true
        hls?.destroy()
        if (hlsRef.current === hls) hlsRef.current = null
      }
    }
    // Direct play: the file carries all tracks; select via the
    // browser's text/audio track APIs where exposed (embedded subs).
    const applyDirectTracks = () => {
      try {
        const audioPos = (nowPlaying.audioStreams || []).findIndex(s => s.index === nowPlaying.audioStreamIndex)
        if (audioPos >= 0 && video.audioTracks?.length) {
          [...video.audioTracks].forEach((t, i) => { t.enabled = i === audioPos })
        }
        const si = nowPlaying.subtitleStreamIndex
        if (video.textTracks) {
          const subPos = (nowPlaying.subtitleStreams || []).findIndex(s => s.index === si)
          ;[...video.textTracks].forEach((t, i) => {
            try { t.mode = (si != null && si >= 0 && i === subPos) ? 'showing' : 'hidden' } catch { /* unsupported track */ }
          })
        }
      } catch { /* track selection is best-effort */ }
    }
    video.addEventListener('loadedmetadata', applyDirectTracks, { once: true })
    video.src = nowPlaying.url
    video.play().catch(() => {})
    return () => video.removeEventListener('loadedmetadata', applyDirectTracks)
  }, [nowPlaying, videoRef, hlsRef, onError])
}
