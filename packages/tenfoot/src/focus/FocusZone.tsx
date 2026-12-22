import { useEffect, type ReactNode } from 'react';
import { ZoneContext, useZoneApi } from './context.js';

export interface FocusZoneProps {
  /** Zone identity — registry entries inside belong to this zone. */
  id: string;
  /** While true, navigation is trapped to this zone's elements. */
  active?: boolean;
  children: ReactNode;
}

/**
 * FocusZone — a modal/trapping boundary (docs/01). While active, only
 * descendants of this zone can receive arrow-key focus; activation moves
 * focus to the first registered element inside, and deactivation restores
 * the previous footprint (or the new top zone's first element).
 */
export function FocusZone({ id, active = true, children }: FocusZoneProps) {
  const zoneApi = useZoneApi();

  useEffect(() => {
    if (!active) return;
    zoneApi.pushZone(id);
    return () => zoneApi.popZone(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, id]);

  return <ZoneContext.Provider value={id}>{children}</ZoneContext.Provider>;
}
