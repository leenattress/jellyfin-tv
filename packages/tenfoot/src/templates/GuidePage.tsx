import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import { FocusProvider } from '../focus/FocusProvider.js';
import { SafeArea } from '../atoms/SafeArea.js';
import { Rail, type RailItem } from '../organisms/Rail.js';
import { Guide, type GuideProps } from '../organisms/Guide.js';
import { FocusedProgramme } from '../organisms/FocusedProgramme.js';
import type { GuideFocusedItem } from '../epg/types.js';
import { buildRows, floorToSlot, pickInitialFocusKey } from '../epg/schedule.js';

export interface GuidePageProps extends GuideProps {
  /** Persistent navigation items (left edge rail). */
  railItems: RailItem[];
  onRailSelect?: (key: string) => void;
  railExpanded?: boolean;
  railLabel?: string;
  /** Initial focus key; defaults to the first channel's programme at now. */
  initialFocusKey?: string;
  /** Tween the focus ring between rects (default false, see FocusProvider). */
  animateFocus?: boolean;
  /** Render the focused-programme panel above the EPG (default true). */
  showFocusedProgramme?: boolean;
  style?: CSSProperties;
}

/**
 * GuidePage (template) - example page-level composition for a guide screen:
 * persistent Rail + reusable Guide EPG organism + separate FocusedProgramme
 * organism inside one FocusProvider and SafeArea. Pure composition: data,
 * locale/zone, loading/stale flags, and callbacks arrive via props.
 *
 * The EPG itself stays separate and reusable in `Guide`; this template is
 * how a page uses it, not a final component.
 */
export function GuidePage({
  railItems,
  onRailSelect,
  railExpanded,
  railLabel,
  initialFocusKey,
  animateFocus = false,
  showFocusedProgramme = true,
  onFocusedItemChange,
  style,
  ...guideProps
}: GuidePageProps) {
  const {
    channels,
    nowMs,
    initialWindowStartMs,
    windowStartMs: controlledWindowStartMs,
    windowHours = 3,
    slotMinutes = 30,
  } = guideProps;
  const [focusedItem, setFocusedItem] = useState<GuideFocusedItem | null>(null);

  const resolvedInitialFocusKey = useMemo(() => {
    const safeSlotMinutes = slotMinutes > 0 ? slotMinutes : 30;
    const safeWindowHours = windowHours > 0 ? windowHours : 3;
    const start = controlledWindowStartMs ??
      floorToSlot(initialWindowStartMs ?? nowMs, safeSlotMinutes * 60_000);
    const end = start + safeWindowHours * 60 * 60_000;
    const rows = buildRows(channels, start, end);
    const fallbackKeys = railItems
      .filter(item => !item.disabled)
      .map(item => `rail-${item.key}`);
    return pickInitialFocusKey(rows, initialFocusKey, nowMs, start, end, fallbackKeys);
    // Resolve once for the provider's mount focus, like FocusProvider itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFocusedItemChange = useCallback((item: GuideFocusedItem | null) => {
    setFocusedItem(item);
    onFocusedItemChange?.(item);
  }, [onFocusedItemChange]);

  return (
    <FocusProvider initialFocusKey={resolvedInitialFocusKey} animateFocus={animateFocus}>
      <div className="tf-guide-page" style={style}>
        <Rail items={railItems} onSelect={onRailSelect} expanded={railExpanded} label={railLabel} />
        <main className="tf-guide-page-main">
          <SafeArea>
            {showFocusedProgramme && (
              <FocusedProgramme
                channelNumber={focusedItem?.channel.number}
                channelName={focusedItem?.channel.name}
                title={focusedItem?.programme?.title}
                state={focusedItem?.state ?? 'scheduled'}
                phase={focusedItem?.phase}
                startMs={focusedItem?.startMs}
                endMs={focusedItem?.endMs}
                locked={focusedItem?.locked}
                description={focusedItem?.programme?.description}
                artworkSrc={focusedItem?.programme?.artworkSrc}
                artworkAlt={focusedItem?.programme?.artworkAlt}
                artworkAspect={focusedItem?.programme?.artworkAspect}
                artworkSize={focusedItem?.programme?.artworkSize}
                dataQualityNote={focusedItem?.repaired ? 'Schedule overlap trimmed' : undefined}
                year={focusedItem?.programme?.year}
                rating={focusedItem?.programme?.rating}
                episodeCode={focusedItem?.programme?.episodeCode}
                genre={focusedItem?.programme?.genre}
                runtime={focusedItem?.programme?.runtime}
                locale={guideProps.locale}
                timeZone={guideProps.timeZone}
              />
            )}
            <Guide {...guideProps} onFocusedItemChange={handleFocusedItemChange} />
          </SafeArea>
        </main>
      </div>
    </FocusProvider>
  );
}