import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useFocusContext } from '../focus/context.js';
import { Card, type CardAspect } from '../molecules/Card.js';

export interface ShelfProps {
  /** Section label above the row. Every row carries one (docs/11). */
  title?: string;
  /**
   * Row artwork geometry: all poster (2:3) or all banner (16:9). When
   * set, direct Card children inherit it so a row never mixes orientations
   * (docs/06, docs/11).
   */
  aspect?: CardAspect;
  /** Rendered instead of the track when there are no children. */
  emptyLabel?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Shelf (organism) - a labelled horizontal row of cards.
 *
 * One card geometry per shelf: all posters (2:3) or all landscape banners
 * (16:9). The `aspect` prop applies the row geometry to direct Card
 * children so orientations cannot accidentally mix (docs/06, docs/11).
 * The track scrolls horizontally and follows focus: when the focused
 * card is inside this shelf it is scrolled into view (nearest edge), so
 * the last card peeks at the edge and signals "more this way". Must sit
 * inside a FocusProvider - it reads the engine's focused key to scroll.
 * Empty shelves render `emptyLabel` instead of a blank track.
 */
export function Shelf({
  title,
  aspect,
  emptyLabel = 'Nothing here yet.',
  children,
  className,
  style,
}: ShelfProps) {
  const { focusedKey } = useFocusContext();
  const viewportRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const isEmpty = !children || (Array.isArray(children) && children.length === 0);
  const trackChildren = aspect
    ? Children.map(children, child =>
        isValidElement<{ aspect?: CardAspect }>(child) && child.type === Card
          ? cloneElement(child, { aspect })
          : child,
      )
    : children;

  useEffect(() => {
    if (!focusedKey || isEmpty) return;
    const viewport = viewportRef.current;
    const el = viewport?.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(focusedKey)}"]`);
    if (!el || !viewport) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    // Scroll only this shelf's track horizontally. scrollIntoView would
    // also scroll the window sideways when the focused card sits near
    // the viewport edge, widening/shifting the whole page.
    const vr = viewport.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const targetLeft = Math.max(0, viewport.scrollLeft + (er.left - vr.left) - (viewport.clientWidth - er.width) / 2);
    viewport.scrollTo({ left: targetLeft, behavior });
    // Reveal vertically in the window only when the card is off-screen.
    if (er.top < 0) {
      window.scrollBy({ top: er.top - 24, behavior });
    } else if (er.bottom > window.innerHeight) {
      window.scrollBy({ top: er.bottom - window.innerHeight + 24, behavior });
    }
  }, [focusedKey, isEmpty]);

  return (
    <section
      className={`tf-shelf${className ? ` ${className}` : ''}`}
      style={style}
      data-aspect={aspect}
      aria-labelledby={title ? headingId : undefined}
    >
      {title && (
        <h2 id={headingId} className="tf-shelf-title">{title}</h2>
      )}
      {isEmpty ? (
        <div className="tf-shelf-empty" role="status">{emptyLabel}</div>
      ) : (
        <div ref={viewportRef} className="tf-shelf-viewport">
          <div className="tf-shelf-track">{trackChildren}</div>
        </div>
      )}
    </section>
  );
}
