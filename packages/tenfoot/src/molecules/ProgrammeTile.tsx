import type { CSSProperties } from 'react';
import { Focusable } from '../focus/Focusable.js';
import type { FocusNeighbourOverrides } from '../focus/context.js';
import type { ProgrammePhase, ProgrammeState } from '../epg/types.js';

export interface ProgrammeTileProps {
  /** Stable focus identity within the focus path. */
  focusKey: string;
  /** Title-led cell text. Off-air/no-data tiles default their own label. */
  title?: string;
  /** Default 'scheduled'. */
  state?: ProgrammeState;
  /** Temporal state relative to now: past demotes, now marks the live edge. */
  phase?: ProgrammePhase;
  /** Locked content: icon plus accessible label, never colour alone. */
  locked?: boolean;
  /** Schedule overlap repaired by the guide: warning icon plus label. */
  repaired?: boolean;
  /**
   * True for the currently playing programme on the selected channel:
   * primary accent fill with opposite colour text. Only one channel/programme
   * can be playing at a time; focus cursor remains separate.
   */
  playing?: boolean;
  /** Horizontal position in percent of the visible guide window. */
  leftPct: number;
  /** Width in percent of the visible guide window; proportional to duration. */
  widthPct: number;
  /**
   * Optional locale-formatted start - end line shown under the title in a
   * lighter weight (3SS case-study pattern). Omit for title-only density.
   */
  timeLabel?: string;
  /** Full accessible label; consumers include times/channel/state here. */
  ariaLabel?: string;
  /** Called on Enter/Space or click. Placeholders normally omit this. */
  onActivate?: () => void;
  neighbours?: FocusNeighbourOverrides;
  className?: string;
  style?: CSSProperties;
}

const STATE_LABEL: Record<ProgrammeState, string> = {
  scheduled: 'scheduled',
  'off-air': 'off air',
  'no-data': 'no data available',
};

/**
 * ProgrammeTile (molecule) - one title-led cell in a guide track.
 *
 * Width is proportional to the programme duration; position and width are
 * percentages of the visible time window so the grid never hardcodes pixels
 * (docs/12). Cells carry title identity only: times, year/rating/episode and
 * description live in the FocusedProgramme surface. State is never colour
 * alone - past carries a hatch, off-air and no-data are surface/hatch and labelled,
 * and focus is the thick token ring plus fill (no scale in dense grids).
 */
export function ProgrammeTile({
  focusKey,
  title,
  state = 'scheduled',
  phase = 'future',
  locked = false,
  repaired = false,
  playing = false,
  leftPct,
  widthPct,
  timeLabel,
  ariaLabel,
  onActivate,
  neighbours,
  className,
  style,
}: ProgrammeTileProps) {
  const fallbackTitle =
    state === 'off-air' ? 'Off air' : state === 'no-data' ? 'No data available' : 'Untitled programme';
  const displayTitle = title?.trim() ? title : fallbackTitle;
  const label =
    ariaLabel ??
    [
      displayTitle,
      STATE_LABEL[state],
      phase,
      timeLabel,
      locked ? 'locked' : undefined,
      repaired ? 'schedule overlap trimmed' : undefined,
      playing ? 'currently playing' : undefined,
    ]
      .filter(Boolean)
      .join(', ');

  const tileGap = 'var(--tf-guide-tile-gap-x, calc(var(--cadence, var(--tf-cadence, 4px)) * 0.5))';
  const customStyle = {
    ...style,
    left: `calc(${leftPct}% + ${tileGap})`,
    width: `max(calc(${widthPct}% - ${tileGap} - ${tileGap}), 0%)`,
  } as CSSProperties;

  return (
    <Focusable
      focusKey={focusKey}
      className={`tf-guide-tile tf-focusable${className ? ` ${className}` : ''}`}
      style={customStyle}
      role={state === 'scheduled' ? 'button' : 'gridcell'}
      aria-label={label}
      data-state={state}
      data-phase={state === 'scheduled' ? phase : undefined}
      data-locked={locked || undefined}
      data-repaired={repaired || undefined}
      data-playing={playing || undefined}
      onActivate={onActivate}
      neighbours={neighbours}
    >
      <span className="tf-guide-tile-body">
        <span className="tf-guide-tile-title">{displayTitle}</span>
        {timeLabel && <span className="tf-guide-tile-times">{timeLabel}</span>}
      </span>
      {repaired && (
        <span className="tf-guide-tile-badge tf-guide-tile-repaired" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3 2.5 20.5h19L12 3Z" />
            <path d="M12 9v5M12 17h.01" />
          </svg>
        </span>
      )}
      {locked && (
        <span className="tf-guide-tile-badge tf-guide-tile-lock" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
      )}
    </Focusable>
  );
}