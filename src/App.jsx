import { useState, useEffect, useRef, useCallback } from 'react'
import { CHANNELS, CONFIGURED_CHANNELS, configureChannels, configureProgramming, configureGuide, clearScheduleCache, WATERSHED_HOUR, WINDOW_MS, SLOT_MS, WINDOW_START_OFFSET_MS, GUIDE_STEP_MS, GUIDE_JUMP_MS, programsInWindow, useNowMs, fmtTime, channelDisplayName } from './epg.js'
import {
  cleanBase,
  authenticate,
  fetchViews,
  fetchEpgData,
  fetchPlaybackUrl,
  configureJellyfin,
} from './lib/jellyfin.js'
import { useHlsPlayback } from './hooks/useHlsPlayback.js'
import { useChannelKeys } from './hooks/useChannelKeys.js'
import LoginForm from './components/LoginForm.jsx'
import ChannelInfo from './components/ChannelInfo.jsx'
import PreviewPlayer from './components/PreviewPlayer.jsx'
import MoreInfo from './components/MoreInfo.jsx'
import { startWhiteNoise, stopWhiteNoise, configureWhiteNoise } from './lib/whiteNoise.js'
import SlotForm from './components/SlotForm.jsx'
import SettingsPage from './components/SettingsPage.jsx'
import EpgGrid from './components/EpgGrid.jsx'

const CONFIG_OVERRIDE_KEY = 'jellyfin_channels_config_override'

function readConfigOverride() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CONFIG_OVERRIDE_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch { return {} }
}

function applyRuntimeConfig(cfg) {
  configureChannels(cfg.channels, cfg.generalMovieGenres)
  configureProgramming(cfg)
  configureGuide(cfg)
  configureJellyfin(cfg)
  configureWhiteNoise(cfg)
  if (cfg.theme?.background) document.documentElement.style.setProperty('--bg', cfg.theme.background)
  if (cfg.theme?.accent) document.documentElement.style.setProperty('--accent', cfg.theme.accent)
}

function loadLastChannel() {
  // Range-clamped after config loads (lineup comes from config.json).
  try {
    const n = Number(localStorage.getItem('epg_last_channel'))
    return Number.isInteger(n) && n >= 0 ? n : 0
  } catch { return 0 }
}

export default function App() {
  const [serverUrl, setServerUrl] = useState(() => {
    try { return localStorage.getItem('jellyfin_channels_server_url') || '' } catch { return '' }
  })
  const [configReady, setConfigReady] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [nowPlaying, setNowPlaying] = useState(null)
  const [showInfo, setShowInfo] = useState(false)
  const [tuning, setTuning] = useState(false)
  const videoRef = useRef(null)
  const hlsRef = useRef(null)
  const playerWrapRef = useRef(null)

  const [selectedChannel, setSelectedChannel] = useState(() => loadLastChannel())
  const [lastChannel, setLastChannel] = useState(() => loadLastChannel())
  const autoTuneRef = useRef(null)
  const [pools, setPools] = useState(null)
  const [allEpisodes, setAllEpisodes] = useState([])
  const [seriesNames, setSeriesNames] = useState([])
  const [slots, setSlots] = useState(() => {
    // epg_slots supersedes epg_appointments (pre-rename key); the
    // effect below re-saves under the new key, migrating saved slots.
    try { return JSON.parse(localStorage.getItem('epg_slots') || localStorage.getItem('epg_appointments') || '[]') } catch { return [] }
  })
  const [showSlots, setShowSlots] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [baseConfig, setBaseConfig] = useState(null)
  const [effectiveConfig, setEffectiveConfig] = useState(null)
  const [cfgSeed, setCfgSeed] = useState('')
  const [cfgWatershed, setCfgWatershed] = useState(21)
  const [movieGenres, setMovieGenres] = useState([])
  const [seriesGenres, setSeriesGenres] = useState([])
  const [fetchProgress, setFetchProgress] = useState(null)
  const [viewsList, setViewsList] = useState([])
  const [windowShiftMs, setWindowShiftMs] = useState(0)
  const nowMs = useNowMs(!!user)

  // Runtime config: fetched before anything renders for real, so a
  // mounted config.json (Docker volume) applies without a rebuild.
  useEffect(() => {
    let cancelled = false
    fetch('config.json', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : {}))
      .catch(() => ({}))
      .then((fetchedCfg) => {
        if (cancelled) return
        setBaseConfig(fetchedCfg)
        // In-app editor overrides (localStorage) win over config.json.
        const effective = { ...fetchedCfg, ...readConfigOverride() }
        // A previously connected server (localStorage) beats the config default.
        let storedServer = null
        try { storedServer = localStorage.getItem('jellyfin_channels_server_url') } catch { /* private mode */ }
        if (effective.serverUrl && !storedServer) setServerUrl(effective.serverUrl)
        applyRuntimeConfig(effective)
        setEffectiveConfig(effective)
        setCfgSeed(effective.seed ?? '')
        setCfgWatershed(effective.watershedHour ?? 21)
        // Clamp indexes to the configured lineup length.
        if (CHANNELS.length) {
          setSelectedChannel(s => Math.min(s, CHANNELS.length - 1))
          setLastChannel(s => Math.min(s, CHANNELS.length - 1))
        }
        setConfigReady(true)
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    try { localStorage.setItem('epg_slots', JSON.stringify(slots)) } catch { /* private mode */ }
  }, [slots])

  useEffect(() => {
    try { localStorage.setItem('epg_last_channel', String(lastChannel)) } catch { /* private mode */ }
  }, [lastChannel])

  // Stable callback: useHlsPlayback lists onError in its effect deps,
  // so an inline arrow here would tear down + restart HLS every render.
  const handlePlaybackError = useCallback((msg) => {
    setError(msg)
    setTuning(false)
    stopWhiteNoise()
  }, [])

  useHlsPlayback({ nowPlaying, videoRef, hlsRef, onError: handlePlaybackError })

  // Slots may reference a series outside the channel's genre pool;
  // pull those episodes in so scheduleForDay can resolve the slot.
  function resolvePool(channelId) {
    const pool = pools?.[channelId] || []
    const names = new Set(slots.filter(a => a.channelId === channelId).map(a => a.seriesName))
    if (!names.size) return pool
    const ids = new Set(pool.map(p => p.id))
    return [...pool, ...allEpisodes.filter(e => names.has(e.seriesName) && !ids.has(e.id))]
  }

  // Per-browser audio/subtitle language preferences (stream indexes
  // vary per title, languages don't). subtitleLanguage 'off' = none.
  function readStreamPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem('jellyfin_channels_stream_prefs') || '{}')
      return { audioLanguage: p.audioLanguage ?? null, subtitleLanguage: p.subtitleLanguage ?? null }
    } catch { return { audioLanguage: null, subtitleLanguage: null } }
  }

  function writeStreamPrefs(prefs) {
    try { localStorage.setItem('jellyfin_channels_stream_prefs', JSON.stringify(prefs)) } catch { /* private mode */ }
  }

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
      const result = await fetchPlaybackUrl(base, username, token, user.Id, raw, offsetSec, selection, selection ? null : readStreamPrefs())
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

  // Re-tune the current item with an explicit stream selection from the
  // preview selectors, preserving playback position, and remember the
  // chosen languages as preferences for future items.
  function handleStreamChange(kind, value) {
    if (!nowPlaying || nowPlaying.isAudio) return
    const audioStreams = nowPlaying.audioStreams || []
    const subtitleStreams = nowPlaying.subtitleStreams || []
    let audioStreamIndex = nowPlaying.audioStreamIndex
    let subtitleStreamIndex = nowPlaying.subtitleStreamIndex
    const prefs = readStreamPrefs()
    if (kind === 'audio') {
      audioStreamIndex = Number(value)
      const s = audioStreams.find(x => x.index === audioStreamIndex)
      prefs.audioLanguage = s ? (s.language || s.title) : null
    } else {
      subtitleStreamIndex = value === '' ? -1 : Number(value)
      const s = subtitleStreams.find(x => x.index === subtitleStreamIndex)
      prefs.subtitleLanguage = subtitleStreamIndex < 0 ? 'off' : (s ? (s.language || s.title) : null)
    }
    writeStreamPrefs(prefs)
    const offsetSec = (nowPlaying.live && nowPlaying.startMs != null)
      ? Math.max(0, (Date.now() - nowPlaying.startMs) / 1000)
      : (videoRef.current?.currentTime ?? nowPlaying.startOffsetSec ?? 0)
    const program = nowPlaying.live && nowPlaying.startMs != null
      ? { item: nowPlaying.item, startMs: nowPlaying.startMs, endMs: nowPlaying.endMs }
      : null
    playItem(nowPlaying.item, offsetSec, nowPlaying.channelIndex, program, nowPlaying.live,
      { audioStreamIndex, subtitleStreamIndex })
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
  }, [user, pools, allEpisodes, slots, lastChannel, nowPlaying, nowMs]) // eslint-disable-line react-hooks/exhaustive-deps

  useChannelKeys({
    enabled: !!user && !!pools,
    nowPlaying,
    selectedChannel,
    onPlayLive: playLive,
    onSelectChannel: setSelectedChannel,
    onShiftWindow: (deltaMs) => setWindowShiftMs(s => s + deltaMs),
  })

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

  function watchFullscreen() {
    const video = videoRef.current
    if (!video) return
    const unmute = () => {
      video.muted = false
      video.volume = 1
      video.play().catch(() => {})
    }
    unmute()
    try {
      playerWrapRef.current?.requestFullscreen?.()
        .then(unmute)
        .catch(() => {})
    } catch { /* not allowed */ }
  }

  async function loadEpg(base, tokenValue, viewsList) {
    try {
      setStatus('Loading EPG data…')
      setFetchProgress(0)
      clearScheduleCache()
      const data = await fetchEpgData(base, username, tokenValue, viewsList, (p) => {
        setFetchProgress(p)
        setStatus(`Loading EPG data… ${Math.round(p * 100)}%`)
      })
      console.log('[EPG] pools:', Object.fromEntries(Object.entries(data.pools).map(([id, pool]) => [id, pool.length])))
      setPools(data.pools)
      setAllEpisodes(data.allEpisodes)
      setSeriesNames(data.seriesNames)
      setMovieGenres(data.movieGenres || [])
      setSeriesGenres(data.seriesGenres || [])
      setStatus(`Logged in as ${username} — EPG ready`)
    } catch (err) {
      setError(err.message)
    } finally {
      setFetchProgress(null)
    }
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    const base = cleanBase(serverUrl)
    try {
      setStatus('Logging in…')
      const auth = await authenticate(base, username, password)
      try { localStorage.setItem('jellyfin_channels_server_url', base) } catch { /* private mode */ }
      setToken(auth.AccessToken)
      setUser(auth.User)
      setStatus('Fetching libraries…')
      const viewsList = await fetchViews(base, username, auth.AccessToken, auth.User.Id)
      setViewsList(viewsList)
      setStatus(`Logged in as ${auth.User.Name}`)
      await loadEpg(base, auth.AccessToken, viewsList)
    } catch (err) {
      setError(err.message)
      setStatus('')
      setUser(null)
    }
  }

  function handleLogout() {
    stopPlayer()
    setUser(null)
    setToken('')
    setError('')
    setStatus('')
    setPassword('')
    setPools(null)
    setAllEpisodes([])
    setSeriesNames([])
    setViewsList([])
    setWindowShiftMs(0)
    setShowSlots(false)
    setShowSettings(false)
    setMovieGenres([])
    setSeriesGenres([])
  }

  function handleRefetch() {
    if (!user || !token || !viewsList.length) return
    loadEpg(cleanBase(serverUrl), token, viewsList)
  }

  // Persist editor changes as a localStorage override over config.json,
  // re-apply runtime config, and rebuild pools from the library.
  function applyConfigOverride(partial, { close = true } = {}) {
    const next = { ...readConfigOverride(), ...partial }
    try { localStorage.setItem(CONFIG_OVERRIDE_KEY, JSON.stringify(next)) } catch { /* private mode */ }
    const effective = { ...(baseConfig || {}), ...next }
    applyRuntimeConfig(effective)
    setEffectiveConfig(effective)
    setCfgSeed(effective.seed ?? '')
    setCfgWatershed(effective.watershedHour ?? 21)
    if ('serverUrl' in partial) setServerUrl(partial.serverUrl || '')
    if (CHANNELS.length) {
      setSelectedChannel(s => Math.min(s, CHANNELS.length - 1))
      setLastChannel(s => Math.min(s, CHANNELS.length - 1))
    }
    if (close) setShowSettings(false)
    setStatus('Saved in this browser — rebuilding EPG…')
    if (user && token && viewsList.length) loadEpg(cleanBase(serverUrl), token, viewsList)
  }

  function handleResetConfig() {
    try { localStorage.removeItem(CONFIG_OVERRIDE_KEY) } catch { /* private mode */ }
    const effective = baseConfig || {}
    applyRuntimeConfig(effective)
    setEffectiveConfig(effective)
    setCfgSeed(effective.seed ?? '')
    setCfgWatershed(effective.watershedHour ?? 21)
    if (CHANNELS.length) {
      setSelectedChannel(s => Math.min(s, CHANNELS.length - 1))
      setLastChannel(s => Math.min(s, CHANNELS.length - 1))
    }
    setShowSettings(false)
    setStatus('Reset to config.json — rebuilding EPG…')
    if (user && token && viewsList.length) loadEpg(cleanBase(serverUrl), token, viewsList)
  }

  function handleExportConfig() {
    const effective = {
      ...(effectiveConfig || baseConfig || {}),
      ...readConfigOverride(),
      channels: JSON.parse(JSON.stringify(CONFIGURED_CHANNELS.length ? CONFIGURED_CHANNELS : CHANNELS)),
      seed: cfgSeed,
      watershedHour: cfgWatershed,
    }
    const blob = new Blob([JSON.stringify(effective, null, 2) + '\n'], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'config.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleImportConfig(file) {
    try {
      const parsed = JSON.parse(await file.text())
      const picked = {}
      for (const key of ['channels', 'generalMovieGenres', 'seed', 'watershedHour', 'serverUrl', 'theme', 'tuningNoise', 'playback', 'fetchLimits', 'clientName', 'version', 'deviceIdPrefix', 'ratingLevels', 'watershedSafeMaxLevel', 'unratedLevel', 'fallbackMovieSec', 'fallbackEpisodeSec', 'minRealRuntimeSec', 'windowHours', 'slotMinutes', 'windowStartOffsetMinutes', 'guideStepHours', 'guideJumpHours']) {
        if (parsed && key in parsed) picked[key] = parsed[key]
      }
      if (!Object.keys(picked).length) throw new Error('No recognisable config keys in file')
      applyConfigOverride(picked)
    } catch (err) {
      setError(`Import failed: ${err.message}`)
    }
  }

  function handleProgramClick(program, channelIndex) {
    setSelectedChannel(channelIndex)
    const isLiveNow = nowMs >= program.startMs && nowMs < program.endMs
    const offsetSec = isLiveNow ? (nowMs - program.startMs) / 1000 : 0
    if (isLiveNow) setLastChannel(channelIndex)
    playItem(program.item, offsetSec, channelIndex, program, isLiveNow)
  }

  function channelPrograms(channelIndex, fromMs, toMs) {
    const ch = CHANNELS[channelIndex]
    if (!ch) return []
    return programsInWindow(ch.id, resolvePool(ch.id), fromMs, toMs, slots)
  }

  const highlightedLive = channelPrograms(selectedChannel, nowMs - 3600000, nowMs + 3600000)
    .find(p => nowMs >= p.startMs && nowMs < p.endMs) || null
  const playingChannelIndex = nowPlaying?.channelIndex ?? lastChannel
  const playingChannel = CHANNELS[playingChannelIndex]
  const playingNext = channelPrograms(playingChannelIndex, nowMs, nowMs + 7200000)
    .find(p => p.startMs > nowMs) || null
  const nowTitle = nowPlaying
    ? (nowPlaying.item.Type === 'Episode' ? (nowPlaying.item.SeriesName || nowPlaying.item.Name) : nowPlaying.item.Name)
    : ''
  const nextTitle = playingNext
    ? (playingNext.item.type === 'Episode' ? (playingNext.item.seriesName || playingNext.item.name) : playingNext.item.name)
    : ''
  const nextInfo = playingNext ? `${fmtTime(playingNext.startMs)} ${nextTitle}` : ''


  const windowStart = Math.floor(nowMs / SLOT_MS) * SLOT_MS + WINDOW_START_OFFSET_MS + windowShiftMs
  const windowEnd = windowStart + WINDOW_MS

  if (!configReady) {
    return (
      <main className="app-shell">
        <div className="loading-screen">Loading…</div>
      </main>
    )
  }

  if (!CHANNELS.length) {
    return (
      <main className="app-shell">
        <div className="loading-screen">No channels configured — check config.json</div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="app-shell">
        <section className="login-screen">
          <div className="login-card">
            <h1>Jellyfin Channels</h1>
            <LoginForm
              serverUrl={serverUrl}
              onServerUrlChange={setServerUrl}
              username={username}
              onUsernameChange={setUsername}
              password={password}
              onPasswordChange={setPassword}
              onSubmit={handleLogin}
            />
            <div className="login-status">{status}</div>
            {error && <div className="login-error">{error}</div>}
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell">
      {pools && (
        <div className="sub-header">
          <ChannelInfo
            highlightedChannel={CHANNELS[selectedChannel]}
            highlightedLive={highlightedLive}
            nowMs={nowMs}
          />
          <PreviewPlayer
            nowPlaying={nowPlaying}
            videoRef={videoRef}
            playerWrapRef={playerWrapRef}
            onWatch={watchFullscreen}
            onMoreInfo={() => setShowInfo(true)}
            tuning={tuning}
            channelNum={playingChannel?.num}
            channelName={playingChannel ? channelDisplayName(playingChannel, nowMs) : ''}
            nowTitle={nowTitle}
            nextInfo={nextInfo}
            nowMs={nowMs}
            onStreamChange={handleStreamChange}
            onPlaying={() => {
              setTuning(false)
              stopWhiteNoise()
              if (nowPlaying) setStatus(`Playing: ${nowPlaying.item.Name}`)
            }}
          />
        </div>
      )}

      <section className="app-main">
        {!pools ? (
          <div className="loading-screen">
            <div>{status || error || 'Loading EPG…'}</div>
            {fetchProgress != null && (
              <div className="loading-bar">
                <div className="loading-bar-fill" style={{ width: `${Math.round(fetchProgress * 100)}%` }} />
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="epg-column">
              {showSettings && (
                <SettingsPage
                  channels={CONFIGURED_CHANNELS.length ? CONFIGURED_CHANNELS : CHANNELS}
                  movieGenres={movieGenres}
                  seriesGenres={seriesGenres}
                  effectiveConfig={effectiveConfig}
                  serverUrl={serverUrl}
                  poolSizes={pools ? Object.fromEntries(Object.entries(pools).map(([id, pool]) => [id, pool.length])) : null}
                  streamPrefs={readStreamPrefs()}
                  onSaveStreamPrefs={p => { writeStreamPrefs({ ...readStreamPrefs(), ...p }); setStatus('Audio/subtitle defaults saved in this browser') }}
                  onSaveChannels={applyConfigOverride}
                  onSaveSettings={partial => applyConfigOverride(partial, { close: false })}
                  onReset={handleResetConfig}
                  onExport={handleExportConfig}
                  onImportFile={handleImportConfig}
                  onClose={() => setShowSettings(false)}
                />
              )}
              {showSlots && (
                <SlotForm
                  seriesNames={seriesNames}
                  slots={slots}
                  onAdd={a => setSlots(prev => [...prev, a])}
                  onRemove={index => setSlots(prev => prev.filter((_, n) => n !== index))}
                />
              )}
              <EpgGrid
                slots={slots}
                nowMs={nowMs}
                windowStart={windowStart}
                windowEnd={windowEnd}
                selectedChannel={selectedChannel}
                playingChannel={playingChannelIndex}
                resolvePool={resolvePool}
                onProgramClick={handleProgramClick}
                onSelectChannel={setSelectedChannel}
              />
            </div>
          </>
        )}
      </section>

      <footer className="app-footer">
        <button type="button" onClick={() => setWindowShiftMs(s => s - GUIDE_STEP_MS)}>◀ {GUIDE_STEP_MS / 3600000}h</button>
        <button type="button" onClick={() => setWindowShiftMs(s => s + GUIDE_STEP_MS)}>+{GUIDE_STEP_MS / 3600000}h ▶</button>
        <button type="button" onClick={() => setWindowShiftMs(s => s + GUIDE_JUMP_MS)}>+{GUIDE_JUMP_MS / 3600000}h ▶▶</button>
        <button type="button" onClick={() => setWindowShiftMs(0)}>Now</button>
        <span className="footer-range">
          {fmtTime(windowStart)}–{fmtTime(windowEnd)}
          {windowShiftMs !== 0 ? ` (${windowShiftMs > 0 ? '+' : ''}${windowShiftMs / 3600000}h)` : ''}
        </span>
        <button type="button" onClick={() => setShowSlots(v => !v)} aria-expanded={showSlots}>
          {showSlots ? 'Hide slots' : 'Slots'}
        </button>
        <button type="button" onClick={() => setShowSettings(v => !v)} aria-expanded={showSettings} disabled={!pools}>
          {showSettings ? 'Hide settings' : 'Settings…'}
        </button>
        <span className="footer-status" style={error ? { color: 'var(--danger)' } : undefined}>
          {error || status}
        </span>
        <span className="footer-hints">
          ↑↓ highlight · Enter tune preview · ←/→ guide · {new Date(nowMs).toLocaleTimeString()} · dashed {String(WATERSHED_HOUR).padStart(2, '0')}:00 watershed
        </span>
        <button type="button" onClick={handleRefetch} disabled={!pools}>Refetch</button>
        <button type="button" className="logout-link" onClick={handleLogout}>Logout</button>
      </footer>

      {showInfo && nowPlaying && (
        <MoreInfo
          item={nowPlaying.item}
          base={cleanBase(serverUrl)}
          username={username}
          token={token}
          userId={user.Id}
          onClose={() => setShowInfo(false)}
        />
      )}
    </main>
  )
}
