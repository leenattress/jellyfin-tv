import type { GuideChannel, GuideProgramme, ProgrammeState } from './types.js';

export interface GuideRowItem {
  key: string;
  channel: GuideChannel;
  channelId: string;
  programme?: GuideProgramme;
  title?: string;
  state: ProgrammeState;
  startMs: number;
  endMs: number;
  locked: boolean;
  /** True when an overlap with an earlier programme was trimmed. */
  repaired?: boolean;
}

export interface GuideRow {
  channel: GuideChannel;
  items: GuideRowItem[];
}

export function floorToSlot(ms: number, slotMs: number): number {
  return Math.floor(ms / slotMs) * slotMs;
}

export function buildRows(
  channels: GuideChannel[],
  windowStartMs: number,
  windowEndMs: number,
): GuideRow[] {
  return channels.map(channel => {
    const valid = channel.programmes
      .filter(p => Number.isFinite(p.startMs) && Number.isFinite(p.endMs) && p.endMs > p.startMs)
      .slice()
      .sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);

    const isNoData = channel.scheduleState === 'no-data' || valid.length === 0;
    if (isNoData) {
      return {
        channel,
        items: [{
          key: `no-data:${channel.id}`,
          channel,
          channelId: channel.id,
          state: 'no-data',
          startMs: windowStartMs,
          endMs: windowEndMs,
          locked: false,
        }],
      };
    }

    const items: GuideRowItem[] = [];
    const firstStart = valid[0].startMs;
    const lastEnd = valid.reduce((max, p) => Math.max(max, p.endMs), firstStart);
    const scopeStart = Math.min(windowStartMs, firstStart);
    const scopeEnd = Math.max(windowEndMs, lastEnd);
    let cursor = scopeStart;
    let gapIndex = 0;

    for (const programme of valid) {
      const overlapped = programme.startMs < cursor;
      const layoutStart = Math.max(programme.startMs, cursor);
      if (programme.endMs <= layoutStart) {
        cursor = Math.max(cursor, programme.endMs);
        continue;
      }
      if (layoutStart > cursor) {
        items.push({
          key: `gap:${channel.id}:${cursor}:${gapIndex++}`,
          channel,
          channelId: channel.id,
          state: 'off-air',
          startMs: cursor,
          endMs: layoutStart,
          locked: false,
        });
      }
      items.push({
        key: `prog:${channel.id}:${programme.id}`,
        channel,
        channelId: channel.id,
        programme,
        title: programme.title,
        state: programme.state ?? 'scheduled',
        startMs: layoutStart,
        endMs: programme.endMs,
        locked: Boolean(programme.locked),
        repaired: overlapped || undefined,
      });
      cursor = Math.max(cursor, programme.endMs);
    }

    if (cursor < scopeEnd) {
      items.push({
        key: `gap:${channel.id}:${cursor}:${gapIndex++}`,
        channel,
        channelId: channel.id,
        state: 'off-air',
        startMs: cursor,
        endMs: scopeEnd,
        locked: false,
      });
    }

    return { channel, items };
  });
}

export function itemAtTime(row: GuideRow, timeMs: number): GuideRowItem | undefined {
  let nearest: GuideRowItem | undefined;
  let nearestDistance = Infinity;
  for (const item of row.items) {
    if (item.startMs <= timeMs && timeMs < item.endMs) return item;
    const distance =
      timeMs < item.startMs
        ? item.startMs - timeMs
        : timeMs >= item.endMs
          ? timeMs - item.endMs
          : 0;
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = item;
    }
  }
  return nearest ?? row.items[0];
}

export function pickInitialFocusKey(
  rows: GuideRow[],
  requested: string | undefined,
  nowMs: number,
  windowStartMs: number,
  windowEndMs: number,
  fallbackFocusKeys: string[] = [],
): string {
  if (requested && rows.some(row => row.items.some(item => item.key === requested))) {
    return requested;
  }
  const firstRow = rows[0];
  if (firstRow) {
    const nowItem = firstRow.items.find(
      item =>
        item.startMs <= nowMs &&
        nowMs < item.endMs &&
        item.endMs > windowStartMs &&
        item.startMs < windowEndMs,
    );
    if (nowItem) return nowItem.key;
    const visible = firstRow.items.find(
      item => item.startMs < windowEndMs && item.endMs > windowStartMs,
    );
    if (visible) return visible.key;
    if (firstRow.items[0]) return firstRow.items[0].key;
  }
  return fallbackFocusKeys.find(Boolean) ?? '';
}