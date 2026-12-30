import type { CSSProperties } from 'react';
import type { ProgrammePhase, ProgrammeState } from '../epg/types.js';
import { formatTime, formatTimeRange } from '../epg/time.js';
import { Badge } from '../atoms/Badge.js';

export interface FocusedProgrammeProps {
  /** Channel identity (number and/or name) for context. */
  channelNumber?: number | string;
  channelName?: string;
  /** Programme title; title-led in the grid, full here. */
  title?: string;
  /** Default 'scheduled'. Off-air/no-data render explicit placeholder states. */
  state?: ProgrammeState;
  /** Temporal state relative to now (used for scheduled programmes). */
  phase?: ProgrammePhase;
  startMs?: number;
  endMs?: number;
  locked?: boolean;
  description?: string;
  /** Artwork URL for the focused-programme surface (docs/06, docs/12). */
  artworkSrc?: string;
  /** Alt text override; decorative by default because the title sits beside it. */
  artworkAlt?: string;
  /** Shape of the artwork box: poster (2:3, default) or horizontal banner (16:9). */
  artworkAspect?: 'poster' | 'banner';
  /** Artwork box size: sm, md (default), or lg. */
  artworkSize?: 'sm' | 'md' | 'lg';
  /** Visible data-quality note, e.g. 'Schedule overlap trimmed' (docs/14, docs/21). */
  dataQualityNote?: string;
  year?: number;
  rating?: string;
  episodeCode?: string;
  genre?: string;
  runtime?: string;
  locale?: string;
  timeZone?: string;
  style?: CSSProperties;
}

const STATE_FALLBACK: Record<ProgrammeState, string> = {
  scheduled: 'Untitled programme',
  'off-air': 'Off air',
  'no-data': 'No data available',
};

/**
 * FocusedProgramme (organism) - the focused-programme surface of a guide.
 *
 * Cells in the grid are title-only; everything else (full title, channel,
 * locale-aware times, status, description, year/rating/episode/genres)
 * belongs here (docs/12). The status line states the consequence of
 * activating the programme: "On now / Ends 21:44", "Starts 21:00" or
 * "Ended 20:30". Missing metadata is omitted, never invented (docs/21).
 * Off-air and no-data have labelled, shaped states distinct from each
 * other and from a scheduled programme (docs/03, docs/12).
 */
export function FocusedProgramme({
  channelNumber,
  channelName,
  title,
  state = 'scheduled',
  phase = 'future',
  startMs,
  endMs,
  locked = false,
  description,
  artworkSrc,
  artworkAlt = '',
  artworkAspect = 'poster',
  artworkSize = 'md',
  dataQualityNote,
  year,
  rating,
  episodeCode,
  genre,
  runtime,
  locale,
  timeZone,
  style,
}: FocusedProgrammeProps) {
  const hasIdentity = Boolean(title || channelName || channelNumber) || state !== 'scheduled';
  if (!hasIdentity) {
    return (
      <section className="tf-focused-programme tf-focused-programme--empty" style={style} aria-label="Focused programme" aria-live="polite">
        <p className="tf-fp-empty">No programme focused.</p>
      </section>
    );
  }

  const displayTitle = title?.trim() ? title : STATE_FALLBACK[state];
  const formatOptions = { locale, timeZone };
  const hasTimes = startMs !== undefined && endMs !== undefined;

  let statusChip: string;
  let timingLine: string | undefined;
  if (state === 'no-data') {
    statusChip = 'No data';
    timingLine = hasTimes ? formatTimeRange(startMs, endMs, formatOptions) : undefined;
  } else if (state === 'off-air') {
    statusChip = 'Off air';
    timingLine = hasTimes ? formatTimeRange(startMs, endMs, formatOptions) : undefined;
  } else if (phase === 'now') {
    statusChip = 'On now';
    timingLine = hasTimes
      ? `Ends ${formatTime(endMs, formatOptions)}`
      : undefined;
  } else if (phase === 'past') {
    statusChip = 'Ended';
    timingLine = hasTimes
      ? `${formatTimeRange(startMs, endMs, formatOptions)}`
      : undefined;
  } else {
    statusChip = 'Upcoming';
    timingLine = hasTimes
      ? `Starts ${formatTime(startMs, formatOptions)}`
      : undefined;
  }

  const channelLabel = [
    channelNumber !== undefined ? String(channelNumber) : undefined,
    channelName,
  ]
    .filter(Boolean)
    .join(' · ');

  const chips: Array<{ text: string; kind?: 'warning' }> = [
    locked ? { text: 'Locked' } : undefined,
    dataQualityNote ? { text: dataQualityNote, kind: 'warning' } : undefined,
    year !== undefined ? { text: String(year) } : undefined,
    rating ? { text: rating } : undefined,
    episodeCode ? { text: episodeCode } : undefined,
    genre ? { text: genre } : undefined,
    runtime ? { text: runtime } : undefined,
  ].filter((chip): chip is { text: string; kind?: 'warning' } => Boolean(chip));

  return (
    <section
      className="tf-focused-programme"
      style={style}
      aria-label="Focused programme"
      aria-live="polite"
      data-state={state}
      data-phase={state === 'scheduled' ? phase : undefined}
    >
      <div className="tf-fp-top">
        {channelLabel && <span className="tf-fp-channel">{channelLabel}</span>}
        <Badge
          tone={state === 'scheduled' && phase === 'now' ? 'accent' : state === 'no-data' ? 'warning' : 'neutral'}
          variant={state === 'scheduled' && phase === 'now' ? 'solid' : state === 'no-data' ? 'outlined' : 'soft'}
          data-phase={state === 'scheduled' ? phase : undefined}
          data-state={state}
        >
          {statusChip}
        </Badge>
        {hasTimes && phase === 'now' && state === 'scheduled' && (
          <span className="tf-fp-range">{formatTimeRange(startMs, endMs, formatOptions)}</span>
        )}
      </div>
      <div className="tf-fp-body">
        {artworkSrc && (
          <div className="tf-fp-art" data-artwork-aspect={artworkAspect} data-artwork-size={artworkSize}>
            <img
              className="tf-fp-art-img"
              src={artworkSrc}
              alt={artworkAlt}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
        )}
        <div className="tf-fp-copy">
          <h2 className="tf-fp-title">{displayTitle}</h2>
          {timingLine && <p className="tf-fp-timing">{timingLine}</p>}
          {chips.length > 0 && (
            <div className="tf-fp-meta">
              {chips.map(chip => (
                <Badge
                  key={chip.text}
                  tone={chip.kind === 'warning' ? 'warning' : 'neutral'}
                  variant={chip.kind === 'warning' ? 'outlined' : 'soft'}
                >
                  {chip.text}
                </Badge>
              ))}
            </div>
          )}
          {description && <p className="tf-fp-desc">{description}</p>}
        </div>
      </div>
    </section>
  );
}