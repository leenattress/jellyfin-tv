import { useEffect } from 'react'
import Hls from 'hls.js'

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
    // Direct-play URLs are plain files — only feed Hls.js actual playlists.
    const isHlsStream = /\.m3u8(\?|$)/.test(nowPlaying.url)
    if (Hls.isSupported() && isHlsStream) {
      const hls = new Hls()
      hlsRef.current = hls
      hls.loadSource(nowPlaying.url)
      hls.attachMedia(video)
      let seeked = false
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.muted = !document.fullscreenElement
        if (!video.muted) video.volume = 1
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
      return () => { hls.destroy(); hlsRef.current = null }
    }
    video.src = nowPlaying.url
    video.play().catch(() => {})
  }, [nowPlaying, videoRef, hlsRef, onError])
}
