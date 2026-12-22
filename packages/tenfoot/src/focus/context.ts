import { createContext, useContext } from 'react';

/**
 * Focus-engine contexts and hooks, kept separate from FocusProvider so
 * component files export only components (fast-refresh friendly) and
 * consumers can import hooks without pulling the provider.
 */

export type FocusDirection = 'up' | 'down' | 'left' | 'right';

export interface FocusNeighbourOverrides {
  up?: string;
  down?: string;
  left?: string;
  right?: string;
}

export interface RegistryEntry {
  key: string;
  el: HTMLElement;
  zoneId: string;
  neighbours?: FocusNeighbourOverrides;
  onActivate?: () => void;
  order: number;
}

export interface ZoneRecord {
  id: string;
  previousKey: string | null;
}

export interface FocusContextValue {
  focusedKey: string | null;
  zoneId: string;
  register: (entry: Omit<RegistryEntry, 'order'>) => void;
  unregister: (key: string) => void;
  focusKey: (key: string) => void;
}

export interface ZoneApi {
  pushZone: (id: string) => string | null;
  popZone: (id: string) => void;
}

export const FocusContext = createContext<FocusContextValue | null>(null);
export const ZoneContext = createContext<string>('root');
export const ZoneApiContext = createContext<{ current: ZoneApi } | null>(null);

export function useFocusContext(): FocusContextValue {
  const ctx = useContext(FocusContext);
  if (!ctx) throw new Error('TenFoot focus components must be inside <FocusProvider>.');
  return ctx;
}

export function useZoneId(): string {
  return useContext(ZoneContext);
}

export function useZoneApi(): ZoneApi {
  const api = useContext(ZoneApiContext);
  if (!api) throw new Error('<FocusZone> must be inside <FocusProvider>.');
  return api.current;
}
