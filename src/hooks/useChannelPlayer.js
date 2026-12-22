import { useState, useEffect, useRef, useCallback } from 'react'
import { CHANNELS, channelDisplayName } from '../lib/epg/channels.js'
import { programsInWindow } from '../lib/epg/schedule.js'
import { cleanBase } from '../lib/jellyfin.js'
import { fetchPlaybackUrl } from '../lib/playback.js'
import { startWhiteNoise, stopWhiteNoise } from '../lib/whiteNoise.js'
import { useHlsPlayback } from './useHlsPlayback.js'

// Preview player orchestration: tuning to items (live offsets,
// explicit stream selections, remembered language preferences),
// slot-aware pools, and the always-on auto-tune that rolls the
// preview to the next programme when the current one ends.
export function useChannelPlayer({ username, token, user, serverUrl, streamPrefs, updateStreamPrefs, nowMs, lastChannel, setLastChannel, pools, allEpisodes, slots, resolvePool, setStatus, setError }) {
  const [nowPlaying, setNowPlaying] = useState(null)
  const [tuning, setTuning] = useState(false)
  const videoRef = useRef(null)
  const hlsRef = useRef(null)
  const autoTuneRef = useRef(null)

  // Stable callback: useHlsPlayback lists onError in its effect deps,
  // so an inline arrow here would tear down + restart HLS every render.
  const handlePlaybackError = useCallback((msg) => {
    setError(msg)
    setTuning(false)
    stopWhiteNoise()
  }, [setError])

  useHlsPlayback({ nowPlaying, videoRef, hlsRef, onError: handlePlaybackError })

  async function playItem(item, offsetSec = 0, channelIndex = null, program = null, live = false, selection = null) {
    const raw = item.raw || item
    const base = cleanBase(serverUrl)
    setError('')
    setTuning(true)
    startWhiteNoise()
    const tuneLabel = channelIndex != null && CHANNELS[channelIndex]
      ? channelDisplayName(CHANNELS[channelIndex], nowMs)
      : raw.Name
    if (raw.Type !== 'Audio') setStatus(`Tuning to ${tuneLabel}…`)
    try {
      const result = await fetchPlaybackUrl(base, username, token, user.Id, raw, offsetSec, selection, selection ? null : streamPrefs)
      const { url, isAudio } = result
      setNowPlaying({
        item: raw, url, isAudio, startOffsetSec: offsetSec, channelIndex, live,
        startMs: program?.startMs ?? null, endMs: program?.endMs ?? null,
        audioStreams: result.audioStreams || [],
        subtitleStreams: result.subtitleStreams || [],
        audioStreamIndex: result.audioStreamIndex ?? null,
        subtitleStreamIndex: result.subtitleStreamIndex ?? null,
      })
      if (isAudio) { setTuning(false); stopWhiteNoise() }
      setStatus(isAudio ? `Playing: ${raw.Name}` : `Tuning to ${tuneLabel}…`)
    } catch (err) {
      setError(err.message)
      setStatus('')
      setTuning(false)
      stopWhiteNoise()
    }
  }

  function liveProgram(channelIndex) {
    const ch = CHANNELS[channelIndex]
    if (!ch) return null
    return programsInWindow(ch.id, resolvePool(ch.id), nowMs - 3600000, nowMs + 3600000, slots)
      .find(p => nowMs >= p.startMs && nowMs < p.endMs) || null
  }

  function playLive(channelIndex) {
    const program = liveProgram(channelIndex)
    if (!program) {
      setStatus(`Nothing live on ${CHANNELS[channelIndex]?.name} right now`)
      return
    }
    setLastChannel(channelIndex)
    playItem(program.item, (nowMs - program.startMs) / 1000, channelIndex, program, true)
  }

  // Always-on preview: tune to the last channel's live program on load
  // and roll to the next program when the current one ends. Guarded by
  // autoTuneRef so Stop/manual tunes are not overridden every tick.
  useEffect(() => {
    if (!user || !pools) return
    const previewExpired = nowPlaying && nowPlaying.live && nowPlaying.channelIndex === lastChannel
      && nowPlaying.endMs && nowMs >= nowPlaying.endMs
    if (nowPlaying && !previewExpired) return
    const program = liveProgram(lastChannel)
    if (!program) return
    const key = `${lastChannel}|${program.startMs}`
    if (autoTuneRef.current === key) return
    autoTuneRef.current = key
    playItem(program.item, (nowMs - program.startMs) / 1000, lastChannel, program, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, pools, allEpisodes, slots, lastChannel, nowPlaying, nowMs])

  // Re-tune the current item with an explicit stream selection from the
  // preview selectors, preserving playback position, and remember the
  // chosen languages as preferences for future items.
  function handleStreamChange(kind, value) {
    if (!nowPlaying || nowPlaying.isAudio) return
    const audioStreams = nowPlaying.audioStreams || []
    const subtitleStreams = nowPlaying.subtitleStreams || []
    let audioStreamIndex = nowPlaying.audioStreamIndex
    let subtitleStreamIndex = nowPlaying.subtitleStreamIndex
    const prefsUpdate = {}
    if (kind === 'audio') {
      audioStreamIndex = Number(value)
      const s = audioStreams.find(x => x.index === audioStreamIndex)
      prefsUpdate.audioLanguage = s ? (s.language || s.title) : null
    } else {
      subtitleStreamIndex = value === '' ? -1 : Number(value)
      const s = subtitleStreams.find(x => x.index === subtitleStreamIndex)
      prefsUpdate.subtitleLanguage = subtitleStreamIndex < 0 ? 'off' : (s ? (s.language || s.title) : null)
    }
    updateStreamPrefs(prefsUpdate)
    const offsetSec = (nowPlaying.live && nowPlaying.startMs != null)
      ? Math.max(0, (Date.now() - nowPlaying.startMs) / 1000)
      : (videoRef.current?.currentTime ?? nowPlaying.startOffsetSec ?? 0)
    const program = nowPlaying.live && nowPlaying.startMs != null
      ? { item: nowPlaying.item, startMs: nowPlaying.startMs, endMs: nowPlaying.endMs }
      : null
    playItem(nowPlaying.item, offsetSec, nowPlaying.channelIndex, program, nowPlaying.live,
      { audioStreamIndex, subtitleStreamIndex })
  }

  function handlePlaying() {
    setTuning(false)
    stopWhiteNoise()
    if (nowPlaying) setStatus(`Playing: ${nowPlaying.item.Name}`)
  }

  function stopPlayer() {
    if (nowPlaying) autoTuneRef.current = `${nowPlaying.channelIndex}|${nowPlaying.startMs}`
    try { videoRef.current?.pause() } catch { /* already gone */ }
    hlsRef.current?.destroy()
    hlsRef.current = null
    try { if (document.fullscreenElement) document.exitFullscreen() } catch { /* ignore */ }
    setNowPlaying(null)
    setTuning(false)
    stopWhiteNoise()
    setStatus('Stopped')
  }

  return {
    nowPlaying, tuning, videoRef, hlsRef,
    playItem, playLive, stopPlayer, handleStreamChange, handlePlaying,
  }
}
