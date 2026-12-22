// Left rail cell: channel number + name for one row. Clicking selects
// the row (the same selection the keyboard ↑/↓ moves).
export default function ChannelRailCell({ channel, displayName, channelIndex, isRailFocused, onSelectChannel }) {
  return (
    <div
      className={['guide-rail-cell', isRailFocused && 'guide-rail-cell-focused'].filter(Boolean).join(' ')}
      onClick={() => onSelectChannel(channelIndex)}
      title={`Select ${displayName}`}
    >
      <span className="guide-rail-num">{channel.num}</span>
      <span className="guide-rail-name">{displayName}</span>
    </div>
  )
}
