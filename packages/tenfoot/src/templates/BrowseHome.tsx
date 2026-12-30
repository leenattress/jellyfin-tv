import type { CSSProperties } from 'react';
import { FocusProvider } from '../focus/FocusProvider.js';
import { SafeArea } from '../atoms/SafeArea.js';
import { Rail, type RailItem } from '../organisms/Rail.js';
import { Hero, type HeroProps } from '../organisms/Hero.js';
import { Shelf } from '../organisms/Shelf.js';
import { Card, type CardAspect, type CardProps } from '../molecules/Card.js';

export interface BrowseShelfData {
  /** Section label above the row. */
  title: string;
  /** Row artwork geometry (docs/06, docs/11): one aspect per shelf. */
  aspect?: CardAspect;
  /** Cards in the row. One geometry per shelf (docs/11). */
  cards: CardProps[];
  /** Empty-state message when cards is empty. Default: 'Nothing here yet.' */
  emptyLabel?: string;
}

export interface BrowseHomeProps {
  /** Persistent navigation items (left edge rail). */
  railItems: RailItem[];
  /** Called when a rail item is activated. */
  onRailSelect?: (key: string) => void;
  /** Controlled rail expansion (default: expands while focus/hover inside). */
  railExpanded?: boolean;
  /** Accessible name for the rail. Default 'Primary'. */
  railLabel?: string;
  /** Billboard hero. Omit for a shelves-only surface. Actions must be Focusables. */
  hero?: HeroProps;
  /** Shelf rows under the hero. */
  shelves: BrowseShelfData[];
  /** Focus key to land on at mount (e.g. the hero's primary action). */
  initialFocusKey: string;
  /** Tween the focus ring between rects (default false, see FocusProvider). */
  animateFocus?: boolean;
  style?: CSSProperties;
}

/**
 * BrowseHome (template) - the standard TV home/browse layout assembled
 * from the whole system: persistent Rail, full-bleed Hero, then labelled
 * Shelves of Cards inside SafeArea, all inside one FocusProvider
 * (docs/11 anatomy: rail + hero + shelves). Pure layout: data arrives
 * via props, no fetching, no routing. Focus keys in `shelves` cards and
 * hero actions are consumer-owned and must be unique and stable.
 */
export function BrowseHome({
  railItems,
  onRailSelect,
  railExpanded,
  railLabel,
  hero,
  shelves,
  initialFocusKey,
  animateFocus = false,
  style,
}: BrowseHomeProps) {
  return (
    <FocusProvider initialFocusKey={initialFocusKey} animateFocus={animateFocus}>
      <div className="tf-browse-home" style={style}>
        <Rail items={railItems} onSelect={onRailSelect} expanded={railExpanded} label={railLabel} />
        <main className="tf-browse-main">
          {/* Hero sits OUTSIDE SafeArea: its artwork bleeds to the main
              column edges and its own safe-inset padding aligns its
              text/actions with the shelf content below. Nesting it in
              SafeArea would double the inline padding and misalign
              the buttons against shelf titles/cards. */}
          {hero && <Hero {...hero} />}
          <SafeArea style={{ paddingBlockStart: 0 }}>
            <div className="tf-browse-shelves">
              {shelves.map(shelf => (
                <Shelf key={shelf.title} title={shelf.title} aspect={shelf.aspect} emptyLabel={shelf.emptyLabel}>
                  {shelf.cards.map(card => (
                    <Card key={card.focusKey} {...card} aspect={shelf.aspect ?? card.aspect} />
                  ))}
                </Shelf>
              ))}
            </div>
          </SafeArea>
        </main>
      </div>
    </FocusProvider>
  );
}
