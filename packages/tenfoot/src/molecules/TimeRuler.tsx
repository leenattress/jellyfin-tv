import type { CSSProperties } from 'react';

export interface TimeRulerSlot {
  ms: number;
  label: string;
  leftPct: number;
}

export interface TimeRulerProps {
  /** Regularly spaced slots across the visible window (docs/12). */
  slots: TimeRulerSlot[];
  style?: CSSProperties;
}

/**
 * TimeRuler (molecule) - the horizontal time scale above programme tracks.
 *
 * Renders every slot label plus its tick at percentage positions across the
 * visible window. Purely the scale: times are decorative to assistive tech
 * because the programme tiles and focused-programme surface carry the
 * accessible times; keep labels tied to the time scale, never to programme
 * boundaries (docs/12).
 */
export function TimeRuler({ slots, style }: TimeRulerProps) {
  return (
    <div className="tf-guide-ruler" style={style} aria-hidden="true">
      {slots.map(slot => (
        <span
          key={`slot-${slot.ms}`}
          className="tf-guide-ruler-label"
          style={{ left: `${slot.leftPct}%` }}
        >
          {slot.label}
        </span>
      ))}
      {slots.map(slot => (
        <span
          key={`tick-${slot.ms}`}
          className="tf-guide-ruler-tick"
          style={{ left: `${slot.leftPct}%` }}
        />
      ))}
    </div>
  );
}