import type { CSSProperties } from 'react';

export interface NowLineProps {
  /** Position in percent of the visible time window. */
  leftPct: number;
  style?: CSSProperties;
}

/**
 * NowLine (molecule) - the single current-time marker across all guide
 * rows, with a caret at the top. Rendered only when now lies inside the
 * visible window (docs/12); decorative to assistive tech because the
 * focused-programme surface carries current-time status.
 */
export function NowLine({ leftPct, style }: NowLineProps) {
  return (
    <div className="tf-guide-now-layer" aria-hidden="true" style={style}>
      <div className="tf-guide-now-marker" style={{ left: `${leftPct}%` }} />
    </div>
  );
}