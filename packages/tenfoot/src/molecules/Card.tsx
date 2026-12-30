import type { CSSProperties } from 'react';
import { Focusable } from '../focus/Focusable.js';
import type { FocusNeighbourOverrides } from '../focus/context.js';
import { Badge } from '../atoms/Badge.js';

export type CardTitlePlacement = 'below' | 'in-art' | 'none';

/**
 * Artwork orientation. Deliberately two token-backed row types (docs/06):
 * - `poster`: 2:3 vertical artwork, title usually baked in (in-art) or below.
 * - `banner`: 16:9 horizontal still/thumbnail, video-centric rows such as
 *   Continue watching, title below or baked in.
 * One aspect per shelf row, never mixed (docs/11).
 */
export type CardAspect = 'poster' | 'banner';

export interface CardProps {
  /** Stable focus identity within the focus path (unique among focusables). */
  focusKey: string;
  /** Title text. Rendered below the art, baked into art (in-art), or omitted. */
  title?: string;
  /** Second line below the title (free text, e.g. the year). Dimmer than the title. Only with titlePlacement 'below'. */
  subtitle?: string;
  /** Artwork URL, sized to the display box by the consumer/source pipeline. */
  artworkSrc?: string;
  /** Alt text override. Defaults: title when in-art, decorative otherwise. */
  artworkAlt?: string;
  /** Where the title lives. Never both baked-in and below. Default 'below'. */
  titlePlacement?: CardTitlePlacement;
  /**
   * Token-backed artwork orientation: 'poster' (2:3, default) or
   * 'banner' (16:9 horizontal). Keep one aspect per shelf row (docs/11).
   */
  aspect?: CardAspect;
  /** Small badge in the fixed top-left corner, e.g. 'NEW'. */
  badge?: string;
  /** Duration chip in the fixed bottom-right corner, e.g. '1h 42m'. */
  duration?: string;
  /** Playback progress 0-1 (continue-watching rows). Clamped. */
  progress?: number;
  /** Selected state: check indicator plus screen-reader suffix, never colour alone. */
  selected?: boolean;
  /** Disabled cards do not register with the focus engine (arrows skip them). */
  disabled?: boolean;
  /** Called on Enter/Space or pointer click. */
  onActivate?: () => void;
  /** Explicit spatial overrides when geometry alone would pick wrong. */
  neighbours?: FocusNeighbourOverrides;
  className?: string;
  style?: CSSProperties;
}

/**
 * Card (molecule) - the artwork cell every browse surface is built from.
 *
 * Two deliberate token-backed geometries, never arbitrary per-card ratios
 * (docs/06, docs/11): `poster` uses `--tf-tile-ratio` (2:3 vertical case,
 * default width 64 cadence) and `banner` uses `--tf-banner-ratio` (16:9
 * horizontal thumbnail, default width 112 cadence). Keep one aspect per
 * shelf row. Title is either baked into the artwork (`in-art`) or
 * consistently below it ('below') - never both. Title and subtitle are
 * single-line ellipsis-truncated so long strings can never change card
 * height; the full text lives in the accessible label. Focus arrives from
 * the focus engine: thick token ring plus a modest scale, never colour
 * alone. Badges sit in fixed corners (badge top-left, duration
 * bottom-right, selected top-right, progress along the bottom edge).
 */
export function Card({
  focusKey,
  title,
  subtitle,
  artworkSrc,
  artworkAlt,
  titlePlacement = 'below',
  aspect = 'poster',
  badge,
  duration,
  progress,
  selected = false,
  disabled = false,
  onActivate,
  neighbours,
  className,
  style,
}: CardProps) {
  const clampedProgress = progress === undefined ? undefined : Math.min(1, Math.max(0, progress));
  const initial = title?.trim().charAt(0).toUpperCase() || '?';
  const alt = artworkAlt ?? (titlePlacement === 'in-art' ? title ?? '' : '');
  const label = [title, subtitle, selected ? 'selected' : undefined]
    .filter(Boolean)
    .join(', ');

  const inner = (
    <>
      <div className="tf-card-art">
        {artworkSrc ? (
          <img
            className="tf-card-img"
            src={artworkSrc}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : (
          <span className="tf-card-placeholder" aria-hidden="true">{initial}</span>
        )}
        {badge && <Badge tone="accent" variant="solid" size="sm" className="tf-card-badge">{badge}</Badge>}
        {duration && <Badge tone="neutral" variant="soft" size="sm" className="tf-card-duration">{duration}</Badge>}
        {selected && (
          <span className="tf-card-selected" aria-hidden="true">{'\u2713'}</span>
        )}
        {clampedProgress !== undefined && (
          <span className="tf-card-progress" aria-hidden="true">
            <span style={{ width: `${clampedProgress * 100}%` }} />
          </span>
        )}
      </div>
      {titlePlacement === 'below' && (
        <div className="tf-card-text">
          {title && <div className="tf-card-title" title={title}>{title}</div>}
          {subtitle && <div className="tf-card-subtitle" title={subtitle}>{subtitle}</div>}
        </div>
      )}
      {titlePlacement === 'in-art' && title && (
        <span className="tf-sr-only">{title}</span>
      )}
    </>
  );

  const classes = `tf-card${disabled ? ' tf-card--disabled' : ''}${className ? ` ${className}` : ''}`;

  if (disabled) {
    return (
      <div className={classes} style={style} data-aspect={aspect} aria-disabled="true" aria-label={label || undefined}>
        {inner}
      </div>
    );
  }

  return (
    <Focusable
      focusKey={focusKey}
      className={classes}
      style={style}
      data-aspect={aspect}
      role="button"
      aria-label={label || undefined}
      onActivate={onActivate}
      neighbours={neighbours}
    >
      {inner}
    </Focusable>
  );
}
