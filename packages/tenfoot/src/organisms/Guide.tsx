import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { Focusable } from '../focus/Focusable.js';
import {
  useFocusContext,
  type FocusNeighbourOverrides,
} from '../focus/context.js';
import type {
  GuideChannel,
  GuideFocusedItem,
  GuideProgramme,
  ProgrammePhase,
} from '../epg/types.js';
import {
  addLocalDays,
  formatDayRange,
  formatTime,
  formatTimeRange,
  formatZoneLabel,
  isAmbiguousLocalTime,
  phaseOf,
} from '../epg/time.js';
import {
  buildRows,
  floorToSlot,
  itemAtTime,
  type GuideRow,
  type GuideRowItem,
} from '../epg/schedule.js';
import { TimeRuler } from '../molecules/TimeRuler.js';
import { NowLine } from '../molecules/NowLine.js';
import { StatusNotice } from '../molecules/StatusNotice.js';
import { GuideRow as GuideRowView } from './GuideRow.js';

export interface GuideProps {
  /** Channels and their bounded schedule data. */
  channels: GuideChannel[];
  /** Current instant (epoch ms UTC); drives past/now/future and the now line. */
  nowMs: number;
  /**
   * Channel id currently playing/tuned. Exactly one channel should be
   * highlighted with primary fill and opposite text; the focus cursor moves
   * independently to pick another channel (docs 01, 02, 12).
   */
  currentChannelId?: string;
  /** Visible guide heading / accessible region label. Default 'Programme guide'. */
  title?: string;
  /** Initial window start when uncontrolled. Defaults to the current slot. */
  initialWindowStartMs?: number;
  /** Controlled window start; pair with onWindowChange for consumer paging. */
  windowStartMs?: number;
  /** Visible time window in hours. Default 3. */
  windowHours?: number;
  /** Slot label interval in minutes. Default 30. */
  slotMinutes?: number;
  /** Called when focus paging or the header controls shift the window. */
  onWindowChange?: (windowStartMs: number) => void;
  /** BCP 47 locale for times/dates; undefined uses the host locale. */
  locale?: string;
  /** IANA time zone; undefined uses the host zone. */
  timeZone?: string;
  /** Selection semantics are the consumer's; phase tells airing state. */
  onProgrammeActivate?: (
    programme: GuideProgramme,
    channel: GuideChannel,
    phase: ProgrammePhase,
  ) => void;
  /** Reports the focused item (e.g. to sync a preview/fullscreen, docs/08). */
  onFocusedItemChange?: (item: GuideFocusedItem | null) => void;
  /**
   * Auto-page the window when the now line approaches the right edge
   * (docs/12). Default true; set false for manual/controlled scheduling.
   */
  autoFollowNow?: boolean;
  /** True while bounded schedule data for the window is loading (docs/12). */
  loading?: boolean;
  /** True when schedule data may be out of date; renders a visible notice (docs/14). */
  stale?: boolean;
  /**
   * Show an optional start - end line under each programme title in a
   * lighter weight (3SS case-study pattern). Default false: title-only cells
   * are denser; enabling this uses taller rows.
   */
  showTileTimes?: boolean;
  style?: CSSProperties;
}

const tickCache = new Map<string, string>();

function formatTick(ms: number, options: { locale?: string; timeZone?: string }): string {
  const key = `${options.locale ?? ''}|${options.timeZone ?? ''}|${ms}`;
  const cached = tickCache.get(key);
  if (cached) return cached;
  const baseLabel = formatTime(ms, options);
  const label = isAmbiguousLocalTime(ms, options)
    ? `${baseLabel} ${formatZoneLabel(ms, options)}`.trim()
    : baseLabel;
  if (tickCache.size > 512) tickCache.clear();
  tickCache.set(key, label);
  return label;
}

/**
 * Guide (organism) - the reusable EPG grid: paging/date toolbar, time
 * ruler, passive channel column, one GuideRow per channel, programme tiles,
 * and the now line, all driven by one focus context (docs/12).
 *
 * It owns the bounded time window, time-anchored focus navigation, gap
 * building, now-line auto-paging, and schedule state notices. It does NOT
 * own page chrome or surrounding composition: wrap it in your own
 * `FocusProvider` with an initial focus key, and compose `Rail`,
 * `FocusedProgramme`, safe-area inside a template/page such as `GuidePage`.
 * It never renders a navigation rail or a focused-programme panel itself.
 */
export function Guide({
  channels,
  nowMs,
  currentChannelId,
  title = 'Programme guide',
  initialWindowStartMs,
  windowStartMs: controlledWindowStartMs,
  windowHours = 3,
  slotMinutes = 30,
  onWindowChange,
  locale,
  timeZone,
  onProgrammeActivate,
  onFocusedItemChange,
  autoFollowNow = true,
  loading = false,
  stale = false,
  showTileTimes = false,
  style,
}: GuideProps) {
  const { focusedKey, focusKey } = useFocusContext();
  const formatOptions = useMemo(() => ({ locale, timeZone }), [locale, timeZone]);

  const safeSlotMinutes = slotMinutes > 0 ? slotMinutes : 30;
  const safeWindowHours = windowHours > 0 ? windowHours : 3;
  const slotMs = safeSlotMinutes * 60_000;
  const windowMs = safeWindowHours * 60 * 60_000;

  const [internalWindowStartMs, setInternalWindowStartMs] = useState(() =>
    floorToSlot(initialWindowStartMs ?? nowMs, safeSlotMinutes * 60_000),
  );
  const effectiveWindowStartMs = controlledWindowStartMs ?? internalWindowStartMs;
  const effectiveWindowEndMs = effectiveWindowStartMs + windowMs;

  const rows = useMemo(
    () => buildRows(channels, effectiveWindowStartMs, effectiveWindowEndMs),
    [channels, effectiveWindowStartMs, effectiveWindowEndMs],
  );

  const itemByKey = useMemo(() => {
    const map = new Map<string, GuideRowItem>();
    for (const row of rows) {
      for (const item of row.items) map.set(item.key, item);
    }
    return map;
  }, [rows]);

  const focusedItem = focusedKey ? itemByKey.get(focusedKey) : undefined;

  const [anchorMs, setAnchorMs] = useState<number | null>(null);
  const [pendingFocusKey, setPendingFocusKey] = useState<string | null>(null);
  const lastItemKeyRef = useRef<string | null>(null);
  const lastChannelIdRef = useRef<string | null>(null);
  const skipFollowRef = useRef(false);
  const firstFocusRef = useRef(true);

  const setWindowStart = useCallback((ms: number) => {
    if (controlledWindowStartMs === undefined) setInternalWindowStartMs(ms);
    onWindowChange?.(ms);
  }, [controlledWindowStartMs, onWindowChange]);

  const pageToWindow = useCallback((nextWindowStart: number, targetMs: number) => {
    if (!rows.length) return;
    const nextEnd = nextWindowStart + windowMs;
    const clamped = Math.min(nextEnd - 1, Math.max(nextWindowStart, targetMs));
    const nextRows = buildRows(channels, nextWindowStart, nextEnd);
    const preferredChannel =
      focusedItem?.channelId ?? lastChannelIdRef.current ?? nextRows[0]?.channel.id;
    const row =
      nextRows.find(r => r.channel.id === preferredChannel) ?? nextRows[0];
    const targetItem = row ? itemAtTime(row, clamped) : undefined;
    skipFollowRef.current = true;
    setWindowStart(nextWindowStart);
    if (targetItem) setPendingFocusKey(targetItem.key);
  }, [channels, focusedItem, rows.length, setWindowStart, windowMs]);

  const pageDay = useCallback((direction: -1 | 1) => {
    if (!rows.length) return;
    const nextStart = addLocalDays(effectiveWindowStartMs, direction, timeZone);
    const delta = nextStart - effectiveWindowStartMs;
    const baseTarget = anchorMs ?? focusedItem?.startMs ?? nowMs;
    pageToWindow(nextStart, baseTarget + delta);
  }, [rows.length, effectiveWindowStartMs, timeZone, anchorMs, focusedItem, nowMs, pageToWindow]);

  const pageToNow = useCallback(() => {
    if (!rows.length) return;
    const nextStart = floorToSlot(nowMs, slotMs);
    pageToWindow(nextStart, nowMs);
  }, [rows.length, nowMs, slotMs, pageToWindow]);

  // Apply a focus key queued by paging after the new window's tiles register.
  useEffect(() => {
    if (!pendingFocusKey) return;
    focusKey(pendingFocusKey);
    setPendingFocusKey(null);
  }, [pendingFocusKey, focusKey]);

  // Focus anchoring: vertical moves keep the anchor time, horizontal moves
  // step to the next programme and re-anchor at its start (docs/12).
  useEffect(() => {
    if (!focusedItem) return;
    const previous = lastItemKeyRef.current
      ? itemByKey.get(lastItemKeyRef.current)
      : undefined;
    const isVertical = Boolean(previous && previous.channelId !== focusedItem.channelId);
    if (!previous) {
      const clippedLeft =
        focusedItem.startMs < effectiveWindowStartMs &&
        focusedItem.endMs > effectiveWindowStartMs;
      setAnchorMs(clippedLeft ? effectiveWindowStartMs : focusedItem.startMs);
    } else if (previous.channelId === focusedItem.channelId) {
      if (previous.key !== focusedItem.key) setAnchorMs(focusedItem.startMs);
    } else if (anchorMs === null) {
      setAnchorMs(focusedItem.startMs);
    }
    lastItemKeyRef.current = focusedItem.key;
    lastChannelIdRef.current = focusedItem.channelId;

    const phase = phaseOf(focusedItem.startMs, focusedItem.endMs, nowMs);
    onFocusedItemChange?.({
      channel: focusedItem.channel,
      programme: focusedItem.programme,
      state: focusedItem.state,
      startMs: focusedItem.startMs,
      endMs: focusedItem.endMs,
      phase,
      locked: focusedItem.locked,
      repaired: focusedItem.repaired,
    });

    const skipFollow = skipFollowRef.current;
    skipFollowRef.current = false;
    if (firstFocusRef.current) {
      firstFocusRef.current = false;
      return;
    }
    if (skipFollow || isVertical) return;

    const duration = focusedItem.endMs - focusedItem.startMs;
    const fullyInside =
      focusedItem.startMs >= effectiveWindowStartMs &&
      focusedItem.endMs <= effectiveWindowEndMs;
    if (fullyInside) return;

    if (duration <= windowMs) {
      const rawStart =
        focusedItem.startMs < effectiveWindowStartMs
          ? focusedItem.startMs
          : focusedItem.endMs - windowMs;
      const nextStart = floorToSlot(rawStart, slotMs);
      if (nextStart !== effectiveWindowStartMs) setWindowStart(nextStart);
    } else if (
      focusedItem.endMs <= effectiveWindowStartMs ||
      focusedItem.startMs >= effectiveWindowEndMs
    ) {
      const nextStart = floorToSlot(focusedItem.startMs, slotMs);
      if (nextStart !== effectiveWindowStartMs) setWindowStart(nextStart);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedKey]);

  // Auto-page when the now line approaches the right edge so a guide left
  // open does not quietly become a guide to the past (docs/12). It only acts
  // while now sits inside the visible window, so manual paging into past or
  // future is never yanked back every tick.
  useEffect(() => {
    if (!autoFollowNow || !rows.length) return;
    if (nowMs < effectiveWindowStartMs || nowMs >= effectiveWindowEndMs) return;
    if (nowMs - effectiveWindowStartMs < windowMs * 0.8) return;
    const nextStart = floorToSlot(nowMs - windowMs * 0.15, slotMs);
    pageToWindow(nextStart, nowMs);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowMs, autoFollowNow]);

  // Time-anchored vertical neighbours (plus previous/next in the row).
  const neighboursByKey = useMemo(() => {
    const anchor = anchorMs ?? focusedItem?.startMs ?? effectiveWindowStartMs;
    const rowTargets = rows.map(row => itemAtTime(row, anchor)?.key);
    const map = new Map<string, FocusNeighbourOverrides>();
    rows.forEach((row, rowIndex) => {
      row.items.forEach((item, itemIndex) => {
        const neighbours: FocusNeighbourOverrides = {};
        if (itemIndex > 0) neighbours.left = row.items[itemIndex - 1].key;
        if (itemIndex < row.items.length - 1) neighbours.right = row.items[itemIndex + 1].key;
        const up = rowTargets[rowIndex - 1];
        if (up) neighbours.up = up;
        const down = rowTargets[rowIndex + 1];
        if (down) neighbours.down = down;
        map.set(item.key, neighbours);
      });
    });
    return map;
  }, [rows, anchorMs, focusedItem, effectiveWindowStartMs]);

  const firstSlot = Math.ceil(effectiveWindowStartMs / slotMs) * slotMs;
  const ticks: Array<{ ms: number; label: string; leftPct: number }> = [];
  for (let t = firstSlot, count = 0; t < effectiveWindowEndMs && count < 1000; t += slotMs, count++) {
    ticks.push({
      ms: t,
      label: formatTick(t, formatOptions),
      leftPct: ((t - effectiveWindowStartMs) / windowMs) * 100,
    });
  }

  const dateLabel = formatDayRange(effectiveWindowStartMs, effectiveWindowEndMs, formatOptions);
  const zoneLabel = formatZoneLabel(effectiveWindowStartMs, formatOptions);
  const nowInWindow = nowMs >= effectiveWindowStartMs && nowMs < effectiveWindowEndMs;
  const nowLeftPct = nowInWindow
    ? ((nowMs - effectiveWindowStartMs) / windowMs) * 100
    : 0;

  const buildTiles = (row: GuideRow) =>
    row.items.map(item => {
      const visibleStart = Math.max(item.startMs, effectiveWindowStartMs);
      const visibleEnd = Math.min(item.endMs, effectiveWindowEndMs);
      const intersects = visibleEnd > visibleStart;
      const layoutStart = intersects ? visibleStart : item.startMs;
      const layoutEnd = intersects ? visibleEnd : item.endMs;
      const leftPct = ((layoutStart - effectiveWindowStartMs) / windowMs) * 100;
      const widthPct = ((layoutEnd - layoutStart) / windowMs) * 100;
      const phase = phaseOf(item.startMs, item.endMs, nowMs);
      const displayTitle =
        item.title?.trim()
          ? item.title
          : item.state === 'off-air'
            ? 'Off air'
            : item.state === 'no-data'
              ? 'No data available'
              : 'Untitled programme';
      const statusLabel =
        item.state === 'no-data'
          ? 'no data available'
          : item.state === 'off-air'
            ? 'off air'
            : phase === 'now'
              ? 'on now'
              : phase === 'past'
                ? 'ended'
                : 'upcoming';
      const timeLabel = formatTimeRange(item.startMs, item.endMs, formatOptions);
      const isCurrentChannel = row.channel.id === currentChannelId;
      const playing =
        isCurrentChannel &&
        item.state === 'scheduled' &&
        item.startMs <= nowMs &&
        nowMs < item.endMs;
      const ariaLabel = [
        displayTitle,
        row.channel.name,
        statusLabel,
        timeLabel,
        item.locked ? 'locked' : undefined,
        item.repaired ? 'schedule overlap trimmed' : undefined,
        playing ? 'currently playing' : undefined,
      ]
        .filter(Boolean)
        .join(', ');
      return {
        focusKey: item.key,
        title: item.title,
        state: item.state,
        phase,
        locked: item.locked,
        repaired: item.repaired,
        playing,
        leftPct,
        widthPct,
        timeLabel: showTileTimes ? timeLabel : undefined,
        ariaLabel,
        neighbours: neighboursByKey.get(item.key),
        onActivate:
          item.state === 'scheduled' && item.programme && onProgrammeActivate
            ? () => onProgrammeActivate(item.programme!, row.channel, phase)
            : undefined,
      };
    });

  return (
    <section
      className="tf-guide"
      style={style}
      aria-label={title}
      data-tf-guide
      data-show-times={showTileTimes || undefined}
    >
      <header className="tf-guide-header">
        <div className="tf-guide-heading-group">
          <h1 className="tf-guide-title">{title}</h1>
          <div className="tf-guide-date">
            <span className="tf-guide-date-label">{dateLabel}</span>
            {zoneLabel && <span className="tf-guide-date-zone">{zoneLabel}</span>}
          </div>
        </div>
        <div className="tf-guide-controls" role="group" aria-label="Guide window">
          <Focusable
            focusKey="guide-prev-day"
            className="tf-button tf-focusable tf-guide-button"
            onActivate={() => pageDay(-1)}
          >
            Prev day
          </Focusable>
          <Focusable
            focusKey="guide-now"
            className="tf-button tf-focusable tf-guide-button"
            onActivate={pageToNow}
          >
            Now
          </Focusable>
          <Focusable
            focusKey="guide-next-day"
            className="tf-button tf-focusable tf-guide-button"
            onActivate={() => pageDay(1)}
          >
            Next day
          </Focusable>
        </div>
      </header>

      {(loading || stale) && (
        <div className="tf-guide-banners">
          {loading && <StatusNotice kind="loading">Loading guide data...</StatusNotice>}
          {stale && <StatusNotice kind="stale">Schedule data may be out of date.</StatusNotice>}
        </div>
      )}

      {rows.length === 0 ? (
        loading ? (
          <div className="tf-guide-loading" role="status" aria-busy="true">
            Loading guide data...
          </div>
        ) : (
          <div className="tf-guide-empty" role="status">
            No channels available. Add a channel with schedule data to show the guide.
          </div>
        )
      ) : (
        <div className="tf-guide-frame" aria-busy={loading || undefined} data-loading={loading || undefined}>
          <div className="tf-guide-head">
            <div className="tf-guide-channel-head">Channels</div>
            <TimeRuler slots={ticks} />
          </div>

          <div className="tf-guide-rows">
            {rows.map(row => (
              <GuideRowView
                key={row.channel.id}
                channel={row.channel}
                current={row.channel.id === currentChannelId}
                tiles={buildTiles(row)}
              />
            ))}
            {nowInWindow && <NowLine leftPct={nowLeftPct} />}
          </div>
        </div>
      )}
    </section>
  );
}