import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  FocusContext,
  ZoneApiContext,
  type FocusDirection,
  type RegistryEntry,
  type ZoneRecord,
} from './context.js';

/**
 * TenFoot focus engine - one central owner of "what has focus".
 *
 * Model (distilled in docs/01-focus-and-navigation.md):
 * - A single `focusedKey` in provider state is the only focus. DOM focus is
 *   synced to it, never the other way around.
 * - `Focusable` elements register themselves (key, element, zone, explicit
 *   neighbours, activate callback). Rects are measured fresh at keypress
 *   time, so scroll/layout changes never stale the registry.
 * - Arrow keys move by spatial nearest-neighbour within the active zone
 *   (frustum filter in the pressed direction, then shortest Minkowski-gap
 *   vector), unless an explicit neighbour override is declared.
 * - Zones (FocusZone) trap navigation: while active, only that zone's
 *   elements are candidates; closing restores the previous footprint.
 * - If the focused element unregisters, focus falls back deterministically
 *   to the first remaining element in its zone - never to nothing while
 *   candidates exist.
 */

export interface FocusProviderProps {
  children: ReactNode;
  /** Focus this key on mount (after first registrations). */
  initialFocusKey?: string;
  /** Wrap around at edges instead of stopping. Default false. */
  wrap?: boolean;
  /** Set false to suspend global key handling (e.g. while typing elsewhere). */
  enabled?: boolean;
  /**
   * Tween an overlay focus ring between focused rects instead of painting
   * the ring on each element. Additive and opt-in (default false):
   * components keep working unchanged - with this on, per-element
   * `[data-focused]` rings are suppressed by CSS and the single overlay
   * takes over. Respects prefers-reduced-motion (ring snaps, no tween).
   */
  animateFocus?: boolean;
}

export function FocusProvider({ children, initialFocusKey, wrap = false, enabled = true, animateFocus = false }: FocusProviderProps) {
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const focusedRef = useRef<string | null>(null);
  const registryRef = useRef(new Map<string, RegistryEntry>());
  const orderRef = useRef(0);
  const zonesRef = useRef<ZoneRecord[]>([]);
  const [zones, setZones] = useState<ZoneRecord[]>([]);

  const activeZoneId = () => zonesRef.current[zonesRef.current.length - 1]?.id ?? 'root';
  const setZonesBoth = (next: ZoneRecord[]) => {
    zonesRef.current = next;
    setZones(next);
  };

  // Animated focus ring overlay state (animateFocus only). The overlay is a
  // single fixed element whose rect tweens between focused elements, so
  // the ring itself never distorts (border width stays constant).
  const [ringRect, setRingRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [ringAnimated, setRingAnimated] = useState(false);
  const ringInitRef = useRef(false);
  const ringRafRef = useRef(0);
  const ringSettleRef = useRef(0);
  const revealRafRef = useRef(0);

  // Cancel any pending ring measurement on unmount.
  useEffect(() => () => {
    cancelAnimationFrame(ringRafRef.current);
    cancelAnimationFrame(revealRafRef.current);
    clearTimeout(ringSettleRef.current);
  }, []);

  const animateRef = useRef(animateFocus);
  useEffect(() => { animateRef.current = animateFocus; }, [animateFocus]);

  const measureEl = useCallback((el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    // Resolve cadence and ring width to px via a probe inheriting the
    // element's custom properties (calc/clamp token strings cannot be
    // parsed directly). Expansion = ring width + outline offset, both
    // cadence-derived, matching the static rings exactly.
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--cadence, var(--tf-cadence, 4px));' +
      'outline-style:solid;outline-width:var(--tf-focus-ring-width, 4px);';
    // Append to the parent (out of flow), never inside el itself: el may
    // be ResizeObserver-watched, and mutating its children would loop.
    (el.parentElement ?? el).appendChild(probe);
    const cadencePx = probe.getBoundingClientRect().width || 4;
    const ringPx = parseFloat(getComputedStyle(probe).outlineWidth) || cadencePx;
    probe.remove();
    const ex = ringPx + cadencePx * 0.5;
    return { x: r.left - ex, y: r.top - ex, w: r.width + ex * 2, h: r.height + ex * 2 };
  }, []);

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll the window (nearest) so the focused element is visible.
  // Shelf cards are excluded: Shelf owns its track + vertical reveal
  // for its elements; everything else (hero actions, rail, plain
  // focusables) is revealed here. Margin derives from the ring
  // expansion (1.5 cadence) x4 = 6 cadence breathing room.
  const revealInWindow = useCallback((el: HTMLElement) => {
    if (el.closest('.tf-shelf-viewport, .tf-guide-rows')) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    const expanded = measureEl(el);
    const margin = expanded ? ((expanded.w - r.width) / 2) * 4 : 0;
    const behavior: ScrollBehavior = reducedMotion() ? 'auto' : 'smooth';
    // Region-top reveal (Hero): when focus lands inside a region marked
    // data-tf-reveal="top", align the whole region top into view, not
    // just the focused control - the hero billboard must read as one
    // surface when its CTA takes focus.
    const region = el.closest('[data-tf-reveal="top"]');
    if (region) {
      const rr = region.getBoundingClientRect();
      if (rr.top < margin || rr.bottom > window.innerHeight - margin) {
        window.scrollBy({ top: rr.top - margin, behavior });
      }
      return;
    }
    if (r.top < margin) {
      window.scrollBy({ top: r.top - margin, behavior });
    } else if (r.bottom > window.innerHeight - margin) {
      window.scrollBy({ top: r.bottom - window.innerHeight + margin, behavior });
    }
    if (r.left < margin) {
      window.scrollBy({ left: r.left - margin, behavior });
    } else if (r.right > window.innerWidth - margin) {
      window.scrollBy({ left: r.right - window.innerWidth + margin, behavior });
    }
  }, [measureEl]);

  // Keep the ring glued to the focused element across scroll/resize
  // without tweening (snap), then re-enable tweening next frame.
  useEffect(() => {
    if (!animateFocus) return;
    let raf = 0;
    const retarget = () => {
      cancelAnimationFrame(raf);
      setRingAnimated(false);
      const key = focusedRef.current;
      const el = key ? registryRef.current.get(key)?.el : undefined;
      setRingRect(el ? measureEl(el) : null);
      raf = requestAnimationFrame(() => { if (!reducedMotion()) setRingAnimated(true); });
    };
    window.addEventListener('scroll', retarget, true);
    window.addEventListener('resize', retarget);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', retarget, true);
      window.removeEventListener('resize', retarget);
    };
  }, [animateFocus, measureEl]);

  // Follow focused-element size changes (e.g. rail item expanding from
  // collapsed 19x to labelled 66x cadence): re-measure while it resizes so
  // the ring never ends up around only the icon.
  useEffect(() => {
    if (!animateFocus || !focusedKey) return;
    const el = registryRef.current.get(focusedKey)?.el;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let last = '';
    let raf = 0;
    const ro = new ResizeObserver(() => {
      // Coalesce through rAF: setState directly in an RO callback loops
      // ("ResizeObserver loop completed...") during size transitions.
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = measureEl(el);
        if (!rect) return;
        const key = `${rect.x}|${rect.y}|${rect.w}|${rect.h}`;
        if (key === last) return; // unchanged: avoid render churn
        last = key;
        setRingRect(rect);
      });
    });
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [animateFocus, focusedKey, measureEl]);

  const applyFocus = useCallback((key: string | null) => {
    focusedRef.current = key;
    setFocusedKey(key);
    if (key) {
      const el = registryRef.current.get(key)?.el;
      try { el?.focus({ preventScroll: true }); } catch { /* element may be detached */ }
      // Reveal in window next frame (post-commit layout), coalesced so
      // rapid arrow runs scroll once to the settled target. Guarded by
      // focusedRef so a stale frame never scrolls back to old focus.
      cancelAnimationFrame(revealRafRef.current);
      revealRafRef.current = requestAnimationFrame(() => {
        if (focusedRef.current !== key) return;
        const target = registryRef.current.get(key)?.el;
        if (target) revealInWindow(target);
      });
      // Animated ring follows focus, measured next frame (post-commit):
      // focus changes can trigger layout shifts (rail expansion, shelf
      // scrolling) that a synchronous measure would miss. First placement
      // snaps, later moves tween, reduced-motion always snaps. A settle
      // re-measure after transitions finish catches the final rect.
      if (animateRef.current && el) {
        cancelAnimationFrame(ringRafRef.current);
        clearTimeout(ringSettleRef.current);
        const measureFor = (key: string) => {
          const target = registryRef.current.get(key)?.el;
          if (!target) return;
          const rect = measureEl(target);
          if (!rect) { setRingRect(null); return; }
          if (!ringInitRef.current) {
            ringInitRef.current = true;
            setRingAnimated(false);
            requestAnimationFrame(() => { if (!reducedMotion()) setRingAnimated(true); });
          } else if (reducedMotion()) {
            setRingAnimated(false);
          } else {
            setRingAnimated(true);
          }
          setRingRect(rect);
        };
        ringRafRef.current = requestAnimationFrame(() => measureFor(key));
        ringSettleRef.current = setTimeout(() => measureFor(key), 260);
      }
    }
  }, [measureEl, revealInWindow]);

  const focusKey = useCallback((key: string) => {
    if (registryRef.current.has(key)) applyFocus(key);
  }, [applyFocus]);

  const register = useCallback((entry: Omit<RegistryEntry, 'order'>) => {
    const existing = registryRef.current.get(entry.key);
    registryRef.current.set(entry.key, { ...entry, order: existing?.order ?? orderRef.current++ });
  }, []);

  const unregister = useCallback((key: string) => {
    const entry = registryRef.current.get(key);
    if (!entry) return;
    registryRef.current.delete(key);
    if (focusedRef.current === key) {
      const fallback = [...registryRef.current.values()]
        .filter(e => e.zoneId === entry.zoneId)
        .sort((a, b) => a.order - b.order)[0];
      applyFocus(fallback?.key ?? null);
    }
  }, [applyFocus]);

  const pushZone = useCallback((id: string) => {
    const previousKey = focusedRef.current;
    setZonesBoth([...zonesRef.current, { id, previousKey }]);
    const first = [...registryRef.current.values()]
      .filter(e => e.zoneId === id)
      .sort((a, b) => a.order - b.order)[0];
    if (first) applyFocus(first.key);
    return previousKey;
  }, [applyFocus]);

  const popZone = useCallback((id: string) => {
    const idx = zonesRef.current.map(z => z.id).lastIndexOf(id);
    if (idx < 0) return;
    const next = [...zonesRef.current];
    const [record] = next.splice(idx, 1);
    setZonesBoth(next);
    if (record && registryRef.current.has(record.previousKey ?? '')) {
      applyFocus(record.previousKey);
    } else {
      const zone = activeZoneId();
      const first = [...registryRef.current.values()]
        .filter(e => e.zoneId === zone)
        .sort((a, b) => a.order - b.order)[0];
      applyFocus(first?.key ?? null);
    }
  }, [applyFocus]);

  // Zone push/pop exposed to FocusZone through a separate internal context
  // channel. pushZone/popZone are stable callbacks, so the initial ref
  // value stays valid for the provider's lifetime.
  const zoneApiRef = useRef({ pushZone, popZone });

  // Initial focus once registrations have landed (child effects run first).
  useEffect(() => {
    if (initialFocusKey && registryRef.current.has(initialFocusKey)) {
      applyFocus(initialFocusKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const currentKey = focusedRef.current;
      if (!currentKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;
      if (target?.isContentEditable) return;

      if (e.key === 'Enter' || e.key === ' ') {
        const entry = registryRef.current.get(currentKey);
        if (!entry) return;
        e.preventDefault();
        if (entry.onActivate) entry.onActivate();
        else entry.el.click();
        return;
      }

      const dir: FocusDirection | null =
        e.key === 'ArrowUp' ? 'up'
        : e.key === 'ArrowDown' ? 'down'
        : e.key === 'ArrowLeft' ? 'left'
        : e.key === 'ArrowRight' ? 'right'
        : null;
      if (!dir) return;
      e.preventDefault();

      const from = registryRef.current.get(currentKey);
      if (!from) return;

      const explicit = from.neighbours?.[dir];
      if (explicit && registryRef.current.has(explicit)) {
        applyFocus(explicit);
        return;
      }

      const zone = activeZoneId();
      const fromRect = from.el.getBoundingClientRect();
      const cx = fromRect.left + fromRect.width / 2;
      const cy = fromRect.top + fromRect.height / 2;

      let best: RegistryEntry | null = null;
      let bestScore = Infinity;
      for (const cand of registryRef.current.values()) {
        if (cand.key === currentKey || cand.zoneId !== zone) continue;
        const r = cand.el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        const ccx = r.left + r.width / 2;
        const ccy = r.top + r.height / 2;
        // Frustum: candidate centre must lie in the pressed direction.
        if (dir === 'right' && !(ccx > cx)) continue;
        if (dir === 'left' && !(ccx < cx)) continue;
        if (dir === 'down' && !(ccy > cy)) continue;
        if (dir === 'up' && !(ccy < cy)) continue;
        // Minkowski gap vector between the rects.
        const gapX = Math.max(r.left - fromRect.right, fromRect.left - r.right, 0);
        const gapY = Math.max(r.top - fromRect.bottom, fromRect.top - r.bottom, 0);
        const score = Math.hypot(gapX, gapY) + (gapX + gapY) * 0.001;
        if (score < bestScore) { bestScore = score; best = cand; }
      }
      if (best) {
        applyFocus(best.key);
      } else if (wrap) {
        const first = [...registryRef.current.values()]
          .filter(en => en.zoneId === zone)
          .sort((a, b) => a.order - b.order)[0];
        if (first && first.key !== currentKey) applyFocus(first.key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, applyFocus, wrap]);

  const value = useMemo(() => ({
    focusedKey,
    zoneId: zones[zones.length - 1]?.id ?? 'root',
    register,
    unregister,
    focusKey,
  }), [focusedKey, register, unregister, focusKey, zones]);

  const overlay = animateFocus && ringRect ? (
    <div
      className="tf-focus-ring-overlay"
      aria-hidden="true"
      style={{
        left: ringRect.x,
        top: ringRect.y,
        width: ringRect.w,
        height: ringRect.h,
        transition: ringAnimated
          ? 'left 160ms ease, top 160ms ease, width 160ms ease, height 160ms ease'
          : 'none',
      }}
    />
  ) : null;

  // display:contents wrapper: children lay out exactly as without it, but
  // CSS can suppress per-element rings while the overlay ring is active.
  const content = animateFocus ? (
    <div data-tf-animated-focus="true" style={{ display: 'contents' }}>
      {children}
    </div>
  ) : (
    <>{children}</>
  );

  return (
    <FocusContext.Provider value={value}>
      <ZoneApiContext.Provider value={zoneApiRef}>
        {overlay}
        {content}
      </ZoneApiContext.Provider>
    </FocusContext.Provider>
  );
}

