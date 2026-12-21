import { useEffect, useState } from 'react'
import StaticNoise from './StaticNoise.jsx'
import { fmtTime } from '../epg.js'

// Sub-header right: always-on small preview screen. Plays the last
// tuned channel (muted, live offset). Watch expands it to fullscreen
// with sound; More info opens the full-screen description. While a
// channel is tuning the screen shows static instead of the old frame.
// In fullscreen an EPG bar sits at the bottom (see index.css).
function streamLabel(s) {
  const full = s.title || [s.language, s.codec].filter(Boolean).join(' · ') || `Track ${s.index}`
  // Cap display length so long server titles can't stretch the
  // controls column; full text remains in the option's title attr.
  return full.length > 32 ? `${full.slice(0, 31)}…` : full
}

function streamFullLabel(s) {
  return s.title || [s.language, s.codec].filter(Boolean).join(' · ') || `Track ${s.index}`
}

export default function PreviewPlayer({ nowPlaying, videoRef, playerWrapRef, onWatch, onMoreInfo, tuning, onPlaying, channelNum, channelName, nowTitle, nextInfo, nowMs, onStreamChange }) {
  const [barEpoch, setBarEpoch] = useState(0)

  // Enter while fullscreen brings the EPG bar back (restart its cycle).
  useEffect(() => {
    const onKey = (e) => {
      if (document.fullscreenElement && e.key === 'Enter') {
        e.preventDefault()
        setBarEpoch(n => n + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const dateLabel = new Date(nowMs).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  return (
    <aside className="preview-panel">
      <div className="player-wrap" ref={playerWrapRef}>
        <div className="preview-screen">
          {nowPlaying?.isAudio ? (
            <div className="preview-placeholder">♪ {nowPlaying.item.Name}</div>
          ) : (
            <>
              <video ref={videoRef} muted playsInline onPlaying={onPlaying} onCanPlay={onPlaying} />
              {!nowPlaying && !tuning && <div className="preview-placeholder">No channel tuned</div>}
            </>
          )}
          {tuning && <StaticNoise />}
          {tuning && <div className="tuning-caption">Tuning…</div>}
        </div>
        {/* Key remounts on channel/tune change, restarting the CSS hide animation */}
        <div key={`${channelNum}-${tuning ? 'tuning' : 'playing'}-${nowPlaying?.item?.Id ?? ''}-${barEpoch}`} className="fullscreen-epg">
          <div className="fullscreen-epg-row">
            <span className="fullscreen-epg-channel">{channelNum}. {channelName}</span>
            <span className="fullscreen-epg-clock">{fmtTime(nowMs)} · {dateLabel}</span>
          </div>
          <div className="fullscreen-epg-row">
            <span className="fullscreen-epg-now-label">NOW</span>
            <span className="fullscreen-epg-now-title">{nowTitle}</span>
          </div>
          {nextInfo && <div className="fullscreen-epg-next">{nextInfo}</div>}
          <div className="fullscreen-epg-hint">
            <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M7 4l5-3 5 3M7 20l5 3 5-3M12 1v22" />
            </svg>
            Channel
          </div>
        </div>
      </div>
      <div className="preview-controls">
        <button type="button" onClick={onWatch} disabled={!nowPlaying || nowPlaying.isAudio}>Watch</button>
        <button type="button" onClick={onMoreInfo} disabled={!nowPlaying}>More info</button>
        {nowPlaying && !nowPlaying.isAudio && (nowPlaying.audioStreams?.length > 1 || nowPlaying.subtitleStreams?.length > 0) && (
          <div className="stream-selectors">
            {nowPlaying.audioStreams?.length > 1 && (
              <label>Audio:{' '}
                <select
                  value={nowPlaying.audioStreamIndex ?? ''}
                  onChange={e => onStreamChange?.('audio', e.target.value)}
                >
                  {nowPlaying.audioStreams.map(s => (
                    <option key={s.index} value={s.index} title={streamFullLabel(s)}>{streamLabel(s)}{s.isDefault ? ' ★' : ''}</option>
                  ))}
                </select>
              </label>
            )}
            {nowPlaying.subtitleStreams?.length > 0 && (
              <label>Subtitles:{' '}
                <select
                  value={nowPlaying.subtitleStreamIndex ?? -1}
                  onChange={e => onStreamChange?.('subtitle', e.target.value)}
                >
                  <option value="">Off</option>
                  {nowPlaying.subtitleStreams.map(s => (
                    <option key={s.index} value={s.index} title={streamFullLabel(s)}>{streamLabel(s)}{s.isDefault ? ' ★' : ''}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
