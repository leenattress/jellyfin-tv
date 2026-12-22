import type { CSSProperties } from 'react';
import { Focusable } from '../focus/Focusable.js';
import type { FocusNeighbourOverrides } from '../focus/context.js';

export type CardRatio = 'poster' | 'landscape';
export type CardTitlePlacement = 'below' | 'in-art' | 'none';

export interface CardProps {
  /** Stable focus identity within the focus path (unique among focusables). */
  focusKey: string;
  /** Title text. Rendered below the art, baked into art (in-art), or omitted. */
  title?: string;
  /** Secondary line below the title (year, genre). Only with titlePlacement 'below'. */
  meta?: string;
  /** Artwork URL, sized to the display box by the consumer/source pipeline. */
  artworkSrc?: string;
  /** Alt text override. Defaults: title when in-art, decorative otherwise. */
  artworkAlt?: string;
  /** 'poster' = 2:3 (titles baked into art), 'landscape' = 16:9. Default 'poster'. */
  ratio?: CardRatio;
  /** Where the title lives. Never both baked-in and below. Default 'below'. */
  titlePlacement?: CardTitlePlacement;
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
 * One geometry per shelf: pick a ratio and a title placement per row and
 * keep them consistent (research docs 06 and 11). Title is either baked
 * into the artwork (`in-art`, the 2:3 poster convention) or consistently
 * below it ('below', the 16:9 convention) - never both. Focus arrives from
 * the focus engine: thick token ring plus a modest scale, never colour
 * alone. Badges sit in fixed corners (badge top-left, duration
 * bottom-right, selected top-right, progress along the bottom edge).
 */
export function Card({
  focusKey,
  title,
  meta,
  artworkSrc,
  artworkAlt,
  ratio = 'poster',
  titlePlacement = 'below',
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
  const label = [title, meta, selected ? 'selected' : undefined]
    .filter(Boolean)
    .join(', ');

  const inner = (
    <>
      <div className={`tf-card-art tf-card-art--${ratio}`}>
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
        {badge && <span className="tf-card-badge">{badge}</span>}
        {duration && <span className="tf-card-duration">{duration}</span>}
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
          {title && <div className="tf-card-title">{title}</div>}
          {meta && <div className="tf-card-meta">{meta}</div>}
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
      <div className={classes} style={style} aria-disabled="true" aria-label={label || undefined}>
        {inner}
      </div>
    );
  }

  return (
    <Focusable
      focusKey={focusKey}
      className={classes}
      style={style}
      role="button"
      aria-label={label || undefined}
      onActivate={onActivate}
      neighbours={neighbours}
    >
      {inner}
    </Focusable>
  );
}
