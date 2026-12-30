import type { CSSProperties } from 'react';

export interface ChannelInfoProps {
  /** Channel number shown before the brand; omitted when unknown. */
  number?: number | string;
  /** Channel name; always the accessible identity (docs/12). */
  name: string;
  /** Optional channel logo; when supplied it becomes the visible identity. */
  logoUrl?: string;
  /**
   * Marks this channel as the one currently playing/tuned. At most one row
   * should be current in a guide; the Guide organism enforces it via
   * `currentChannelId`. Highlight uses primary fill plus opposite text, never
   * a decorative border (docs 01, 02, 12).
   */
  current?: boolean;
  /**
   * Force showing the name text next to the logo. Default auto: show the
   * name only when there is no logo, matching "logos where the data model
   * has them, text where it doesn't" (docs/12).
   */
  showName?: boolean;
  style?: CSSProperties;
}

/**
 * ChannelInfo (molecule) - one channel's identity cell in the guide's
 * passive channel axis: left-aligned tabular channel number (supports
 * hundreds/thousands) plus a centred logo area or, when no logo exists,
 * the channel name as text fallback. The channel name is always exposed
 * to assistive tech even when a logo is shown visually; non-square logos
 * keep their aspect ratio inside a contained box (docs/06, docs/12).
 */
export function ChannelInfo({
  number,
  name,
  logoUrl,
  current = false,
  showName,
  style,
}: ChannelInfoProps) {
  const nameVisible = showName ?? !logoUrl;
  return (
    <div
      className="tf-guide-channel"
      style={style}
      data-current={current || undefined}
      aria-current={current ? 'true' : undefined}
    >
      {number !== undefined && (
        <span className="tf-guide-channel-number">{number}</span>
      )}
      <span className="tf-guide-channel-main">
        {logoUrl && (
          <img
            className="tf-guide-channel-logo"
            src={logoUrl}
            alt=""
            loading="lazy"
            decoding="async"
          />
        )}
        {nameVisible ? (
          <span className="tf-guide-channel-name" title={name}>{name}</span>
        ) : (
          <span className="tf-sr-only">{name}</span>
        )}
        {current && <span className="tf-sr-only">, currently playing</span>}
      </span>
    </div>
  );
}