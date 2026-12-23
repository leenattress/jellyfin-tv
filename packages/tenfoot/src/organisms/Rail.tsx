import { useState, type ReactNode } from 'react';
import { Focusable } from '../focus/Focusable.js';
import { useFocusContext } from '../focus/context.js';

export interface RailItem {
  /** Stable item identity; focus key is `rail-<key>`. */
  key: string;
  /** Visible label when expanded; always the accessible name. */
  label: string;
  /** Icon node (6x-cadence box). Decorative: the label carries the name. */
  icon?: ReactNode;
  /** Current section: left accent bar plus aria-current, never colour alone. */
  active?: boolean;
  /** Disabled items render static and never enter the focus path. */
  disabled?: boolean;
}

export interface RailProps {
  items: RailItem[];
  /** Called on Enter/Space or click of an item. */
  onSelect?: (key: string) => void;
  /** Controlled expansion. Uncontrolled: expands while focus/hover is inside. */
  expanded?: boolean;
  /** Accessible name for the navigation region. Default 'Primary'. */
  label?: string;
}

/**
 * Rail (organism) - persistent edge navigation, collapsed to icons and
 * expanding to labelled items while focus or hover is inside (the Netflix
 * grammar, docs/11). The active item carries a left accent bar and
 * aria-current. Must sit inside a FocusProvider; item activation is
 * onSelect. Disabled items are static and arrows skip them.
 */
export function Rail({ items, onSelect, expanded, label = 'Primary' }: RailProps) {
  const { focusedKey } = useFocusContext();
  const [hovered, setHovered] = useState(false);
  const focusInside = items.some(i => !i.disabled && focusedKey === `rail-${i.key}`);
  const isExpanded = expanded ?? (hovered || focusInside);

  return (
    <nav
      className="tf-rail"
      data-expanded={isExpanded || undefined}
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {items.map(item => {
        const inner = (
          <>
            {item.active && <span className="tf-rail-active-bar" aria-hidden="true" />}
            {item.icon && <span className="tf-rail-icon" aria-hidden="true">{item.icon}</span>}
            <span className="tf-rail-label">{item.label}</span>
          </>
        );
        if (item.disabled) {
          return (
            <div key={item.key} className="tf-rail-item tf-rail-item--disabled" aria-disabled="true">
              {inner}
            </div>
          );
        }
        return (
          <Focusable
            key={item.key}
            focusKey={`rail-${item.key}`}
            className={`tf-rail-item tf-focusable${item.active ? ' tf-rail-item--active' : ''}`}
            role="button"
            aria-label={item.label}
            aria-current={item.active ? 'page' : undefined}
            onActivate={() => onSelect?.(item.key)}
          >
            {inner}
          </Focusable>
        );
      })}
    </nav>
  );
}
