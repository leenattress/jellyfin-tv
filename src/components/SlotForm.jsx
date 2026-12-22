import { useState } from 'react'
import { CHANNELS } from '../lib/epg/channels.js'

// User-configured daily slots (persisted by App to
// localStorage as { channelId, at: "HH:MM", seriesName }).
export default function SlotForm({ seriesNames, slots, onAdd, onRemove }) {
  const [series, setSeries] = useState('')
  const [channelId, setChannelId] = useState(CHANNELS[0].id)
  const [time, setTime] = useState('17:00')

  function handleSubmit(e) {
    e.preventDefault()
    if (series && time) onAdd({ channelId, at: time, seriesName: series })
  }

  return (
    <section className="slots-bar">
      <form onSubmit={handleSubmit}>
        <label>Daily slot:{' '}
          <select value={series} onChange={e => setSeries(e.target.value)}>
            <option value="">Select a show…</option>
            {seriesNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>{' '}
          <select value={channelId} onChange={e => setChannelId(e.target.value)}>
            {CHANNELS.map(ch => <option key={ch.id} value={ch.id}>{ch.num}. {ch.name}</option>)}
          </select>{' '}
          <input type="time" value={time} onChange={e => setTime(e.target.value)} />{' '}
          <button type="submit">Add slot</button>
        </label>
      </form>
      {slots.length > 0 && (
        <ul>
          {slots.map((a, i) => (
            <li key={i}>
              {a.at} - {a.seriesName} on {CHANNELS.find(c => c.id === a.channelId)?.name || a.channelId}{' '}
              <button type="button" onClick={() => onRemove(i)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
