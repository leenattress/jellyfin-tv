import type { ReactNode } from 'react';

export interface StatusNoticeProps {
  /** `loading` uses info solid border; `stale` uses warning dashed; `neutral` uses border dashed. */
  kind?: 'loading' | 'stale' | 'neutral';
  /** Message content. */
  children: ReactNode;
}

/**
 * StatusNotice (molecule) - a one-line visible state notice for data that
 * is loading, stale, or otherwise qualified. Announced via role="status"
 * so unloaded or old data never silently masquerades as live schedule
 * (docs/08, docs/12, docs/14).
 */
export function StatusNotice({ kind = 'neutral', children }: StatusNoticeProps) {
  return (
    <div className="tf-guide-banner" data-kind={kind} role="status">
      {children}
    </div>
  );
}