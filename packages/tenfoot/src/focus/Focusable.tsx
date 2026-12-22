import { useEffect, useRef, type HTMLAttributes } from 'react';
import { useFocusContext, useZoneId, type FocusNeighbourOverrides } from './context.js';

export interface FocusableProps extends HTMLAttributes<HTMLDivElement> {
  /** Stable identity within the focus path (unique among focusables). */
  focusKey: string;
  /** Called on Enter/Space activation. Falls back to DOM click. */
  onActivate?: () => void;
  /** Explicit spatial overrides when geometry alone would pick wrong. */
  neighbours?: FocusNeighbourOverrides;
}

/**
 * Focusable - registers one element with the focus engine.
 *
 * Renders a plain <div> (tabIndex -1 - focus is virtual-first, synced to
 * the DOM element for AT consistency). Pointer hover previews focus;
 * arrows move it; Enter/Space activates. Consumers style `[data-focused]`
 * (see tenfoot.css `.tf-focusable`) or read their own state via props.
 */
export function Focusable({ focusKey, onActivate, neighbours, onFocus, onMouseEnter, onClick, ...rest }: FocusableProps) {
  const { focusedKey, register, unregister, focusKey: moveFocus } = useFocusContext();
  const zoneId = useZoneId();
  const ref = useRef<HTMLDivElement>(null);
  const focused = focusedKey === focusKey;

  // Keep the registry's activate callback current without re-registering.
  const activateRef = useRef(onActivate);
  useEffect(() => { activateRef.current = onActivate; });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    register({
      key: focusKey,
      el,
      zoneId,
      neighbours,
      // Only register an activate callback when the consumer provided one;
      // otherwise the provider falls back to DOM click() (consumer onClick).
      onActivate: onActivate ? () => activateRef.current?.() : undefined,
    });
    return () => unregister(focusKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, zoneId]);

  // Neighbour overrides can change without losing focus/registration order.
  const neighboursJson = neighbours ? JSON.stringify(neighbours) : '';
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    register({
      key: focusKey,
      el,
      zoneId,
      neighbours: neighboursJson ? (JSON.parse(neighboursJson) as FocusNeighbourOverrides) : undefined,
      onActivate: onActivate ? () => activateRef.current?.() : undefined,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neighboursJson]);

  return (
    <div
      {...rest}
      ref={ref}
      tabIndex={-1}
      data-focus-key={focusKey}
      data-focused={focused || undefined}
      onFocus={e => { moveFocus(focusKey); onFocus?.(e); }}
      onMouseEnter={e => { moveFocus(focusKey); onMouseEnter?.(e); }}
      onClick={e => {
        // Mouse/pointer activation converges with keyboard activation:
        // focus + onActivate (if any) + consumer's own onClick.
        moveFocus(focusKey);
        onActivate?.();
        onClick?.(e);
      }}
    />
  );
}
