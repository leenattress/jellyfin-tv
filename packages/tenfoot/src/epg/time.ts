import type { ProgrammePhase } from './types.js';

export interface FormatOptions {
  /** BCP 47 locale tag. Undefined uses the host locale. */
  locale?: string;
  /** IANA time zone, e.g. 'Europe/London'. Undefined uses the host zone. */
  timeZone?: string;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatter(
  options: FormatOptions,
  dateTime: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${options.locale ?? ''}|${options.timeZone ?? ''}|${JSON.stringify(dateTime)}`;
  let dtf = formatterCache.get(key);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat(options.locale, {
      ...dateTime,
      timeZone: options.timeZone,
    });
    formatterCache.set(key, dtf);
  }
  return dtf;
}

/** Locale-aware clock time (seconds omitted). */
export function formatTime(ms: number, options: FormatOptions = {}): string {
  return formatter(options, { hour: 'numeric', minute: '2-digit' }).format(ms);
}

/** Clock-time range in the locale's convention; dates added when it crosses midnight. */
export function formatTimeRange(
  startMs: number,
  endMs: number,
  options: FormatOptions = {},
): string {
  const start = formatTime(startMs, options);
  const end = formatTime(endMs, options);
  if (localDateKey(startMs, options) !== localDateKey(endMs, options)) {
    return `${formatDayLabel(startMs, options)} ${start} - ${formatDayLabel(endMs, options)} ${end}`;
  }
  return `${start} - ${end}`;
}

/** Weekday + day + month label for a single instant. */
export function formatDayLabel(ms: number, options: FormatOptions = {}): string {
  return formatter(options, { weekday: 'short', day: 'numeric', month: 'short' }).format(ms);
}

/** Local calendar date key (YYYY-MM-DD) in the target zone, for comparisons. */
export function localDateKey(ms: number, options: FormatOptions = {}): string {
  const parts = formatter(options, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(ms);
  const lookup = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(p => p.type === type)?.value ?? '';
  return `${lookup('year')}-${lookup('month')}-${lookup('day')}`;
}

/** Date context for the visible window; two dates when it crosses midnight. */
export function formatDayRange(
  startMs: number,
  endMs: number,
  options: FormatOptions = {},
): string {
  const first = formatDayLabel(startMs, options);
  if (localDateKey(startMs, options) === localDateKey(endMs - 1, options)) {
    return first;
  }
  return `${first} - ${formatDayLabel(endMs - 1, options)}`;
}

/** Short zone name (GMT/BST/CET...) for the date context label (docs/14). */
export function formatZoneLabel(ms: number, options: FormatOptions = {}): string {
  const parts = formatter(options, { timeZoneName: 'short' }).formatToParts(ms);
  return parts.find(p => p.type === 'timeZoneName')?.value ?? '';
}

function wallClockKey(ms: number, options: FormatOptions): string {
  if (options.timeZone) {
    const p = zoneParts(ms, options.timeZone);
    return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
  }
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${d.getMinutes()}`;
}

/**
 * True when a local wall-clock time occurs more than once in the target zone
 * (DST fall-back fold). Slots at folds get a zone suffix in the ruler so the
 * repeated hour is identifiable (docs/14).
 */
export function isAmbiguousLocalTime(ms: number, options: FormatOptions = {}): boolean {
  const key = wallClockKey(ms, options);
  for (const deltaMinutes of [-60, -45, -30, 30, 45, 60]) {
    if (wallClockKey(ms + deltaMinutes * 60_000, options) === key) return true;
  }
  return false;
}

export function phaseOf(startMs: number, endMs: number, nowMs: number): ProgrammePhase {
  if (endMs <= nowMs) return 'past';
  if (startMs <= nowMs && nowMs < endMs) return 'now';
  return 'future';
}

function zoneParts(ms: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(ms);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find(p => p.type === type)?.value ?? 0);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

/**
 * Shift by local calendar days while keeping the local wall-clock time.
 * Without an explicit zone, uses the host Date setters (which follow the
 * host DST rules). With a zone, converts through `Intl` parts and resolves
 * the target offset with two passes; fold/gap ambiguity follows the tz data
 * for that wall time (docs/14: policy is explicit and documented in Guide).
 */
export function addLocalDays(ms: number, days: number, timeZone?: string): number {
  if (!timeZone) {
    const d = new Date(ms);
    d.setDate(d.getDate() + days);
    return d.getTime();
  }
  const p = zoneParts(ms, timeZone);
  const targetDate = new Date(Date.UTC(p.year, p.month - 1, p.day + days));
  const guess = Date.UTC(
    targetDate.getUTCFullYear(),
    targetDate.getUTCMonth(),
    targetDate.getUTCDate(),
    p.hour,
    p.minute,
    p.second,
  );
  let result = guess;
  for (let i = 0; i < 2; i++) {
    const rp = zoneParts(result, timeZone);
    const localAsUtc = Date.UTC(
      rp.year,
      rp.month - 1,
      rp.day,
      rp.hour,
      rp.minute,
      rp.second,
    );
    result = guess - (localAsUtc - result);
  }
  return result;
}