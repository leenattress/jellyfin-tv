import { useState } from 'react'
import Section from './Section.jsx'

export default function PlaybackSection({ config, onSave }) {
  const pb = config.playback || {}
  const [draft, setDraft] = useState(() => ({
    mode: pb.mode || 'auto',
    maxStreamingBitrate: pb.maxStreamingBitrate ?? 140000000,
    allowVideoStreamCopy: pb.allowVideoStreamCopy ?? false,
    allowAudioStreamCopy: pb.allowAudioStreamCopy ?? false,
    direct: pb.directPlayProfiles ? JSON.stringify(pb.directPlayProfiles, null, 2) : '',
    transcoding: pb.transcodingProfiles ? JSON.stringify(pb.transcodingProfiles, null, 2) : '',
  }))
  const [error, setError] = useState('')
  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }))

  function parseProfiles(text, label) {
    const trimmed = String(text).trim()
    if (!trimmed) return null
    const parsed = JSON.parse(trimmed)
    if (!Array.isArray(parsed)) throw new Error(`${label} must be a JSON array (or blank for built-in defaults)`)
    return parsed
  }

  function handleSave() {
    try {
      onSave({
        playback: {
          mode: draft.mode,
          maxStreamingBitrate: Number(draft.maxStreamingBitrate),
          allowVideoStreamCopy: draft.allowVideoStreamCopy,
          allowAudioStreamCopy: draft.allowAudioStreamCopy,
          directPlayProfiles: parseProfiles(draft.direct, 'Direct-play profiles'),
          transcodingProfiles: parseProfiles(draft.transcoding, 'Transcoding profiles'),
        },
      })
      setError('')
    } catch (err) {
      setError(`Not saved: ${err.message}`)
    }
  }

  return (
    <Section title="Playback">
      <label>Mode:{' '}
        <select value={draft.mode} onChange={e => set('mode', e.target.value)}>
          <option value="auto">Auto — direct-play when supported, else transcode</option>
          <option value="transcode">Always transcode (HLS)</option>
          <option value="direct">Direct only (errors if unsupported)</option>
        </select>
      </label>
      <label>Max streaming bitrate (bits/sec, 0 = unlimited):{' '}
        <input type="number" value={draft.maxStreamingBitrate} onChange={e => set('maxStreamingBitrate', e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={draft.allowVideoStreamCopy} onChange={e => set('allowVideoStreamCopy', e.target.checked)} /> Allow video stream copy when transcoding
      </label>
      <label>
        <input type="checkbox" checked={draft.allowAudioStreamCopy} onChange={e => set('allowAudioStreamCopy', e.target.checked)} /> Allow audio stream copy when transcoding
      </label>
      <label>Direct-play profiles (JSON array, blank = built-in defaults):
        <textarea rows="4" style={{ width: 'min(40em, 95%)' }} value={draft.direct} onChange={e => set('direct', e.target.value)} />
      </label>
      <label>Transcoding profiles (JSON array, blank = built-in defaults):
        <textarea rows="4" style={{ width: 'min(40em, 95%)' }} value={draft.transcoding} onChange={e => set('transcoding', e.target.value)} />
      </label>
      {error && <p className="channel-editor-warn">{error}</p>}
      <div><button type="button" onClick={handleSave}>Save playback settings</button></div>
    </Section>
  )
}
