import type { CSSProperties, ReactNode } from 'react';
import { Badge } from '../atoms/Badge.js';

export interface HeroProps {
  /** Hero title (the one heading/CTA focus of the surface). */
  title: string;
  /** Meta chips, e.g. ['2025', 'Drama', '1h 42m']. Rendered as a row. */
  meta?: string[];
  /** One or two-line synopsis. Cream of the crop text only. */
  description?: string;
  /** Full-bleed backdrop artwork URL. Omit for the designed fallback panel. */
  artworkSrc?: string;
  /** Alt text for the artwork (decorative by default: '' ). */
  artworkAlt?: string;
  /** NEW / featured badge chip above the title. */
  badge?: string;
  /** Action row. Contents must be Focusable (buttons styled via tf-button
      classes or Button inside a Focusable) so arrows reach them. */
  actions?: ReactNode;
  /** Carousel page count. When > 1, dots render (non-interactive). */
  pages?: number;
  /** Active carousel page, 0-based. */
  activePage?: number;
  /** Heading element for the title. Default 'h1'. */
  titleAs?: 'h1' | 'h2' | 'p';
  style?: CSSProperties;
}

/**
 * Hero (organism) - full-bleed billboard: artwork edge to edge, title,
 * meta chips, description, and one primary action row over a scrim,
 * kept inside safe insets (docs/11). Shelves overlap its bottom
 * gradient rather than starting below a hard edge. The hero itself is
 * not focusable; its actions are (consumer supplies Focusables).
 */
export function Hero({
  title,
  meta,
  description,
  artworkSrc,
  artworkAlt = '',
  badge,
  actions,
  pages = 1,
  activePage = 0,
  titleAs = 'h1',
  style,
}: HeroProps) {
  const TitleTag = titleAs;
  return (
    <section className="tf-hero" style={style} aria-label={title} data-tf-reveal="top">
      {artworkSrc ? (
        <img className="tf-hero-art" src={artworkSrc} alt={artworkAlt} loading="eager" decoding="async" draggable={false} />
      ) : (
        <div className="tf-hero-art tf-hero-art--fallback" aria-hidden="true">
          <span>{title.trim().charAt(0).toUpperCase() || '?'}</span>
        </div>
      )}
      <div className="tf-hero-scrim" aria-hidden="true" />
      <div className="tf-hero-content">
        {badge && <Badge tone="accent" variant="solid">{badge}</Badge>}
        <TitleTag className="tf-hero-title">{title}</TitleTag>
        {meta && meta.length > 0 && (
          <div className="tf-hero-meta">
            {meta.map(m => (
              <Badge key={m} tone="neutral" variant="outlined">{m}</Badge>
            ))}
          </div>
        )}
        {description && <p className="tf-hero-desc">{description}</p>}
        {actions && <div className="tf-hero-actions">{actions}</div>}
      </div>
      {pages > 1 && (
        <div className="tf-hero-dots" role="img" aria-label={`Page ${activePage + 1} of ${pages}`}>
          {Array.from({ length: pages }, (_, i) => (
            <span key={i} className={`tf-hero-dot${i === activePage ? ' tf-hero-dot--active' : ''}`} aria-hidden="true" />
          ))}
        </div>
      )}
    </section>
  );
}
