import type { GuideChannel, ProgrammePhase, ProgrammeState } from '../epg/types.js';
import type { FocusNeighbourOverrides } from '../focus/context.js';
import { ChannelInfo } from '../molecules/ChannelInfo.js';
import { ProgrammeTile } from '../molecules/ProgrammeTile.js';

export interface GuideRowTileData {
  focusKey: string;
  title?: string;
  state?: ProgrammeState;
  phase?: ProgrammePhase;
  locked?: boolean;
  repaired?: boolean;
  playing?: boolean;
  leftPct: number;
  widthPct: number;
  timeLabel?: string;
  ariaLabel?: string;
  onActivate?: () => void;
  neighbours?: FocusNeighbourOverrides;
}

export interface GuideRowProps {
  /** Channel identity for the passive channel column cell. */
  channel: GuideChannel;
  /** True for the one currently playing/tuned channel (primary highlight). */
  current?: boolean;
  /** Positioned, focusable programme/gap tiles for this row. */
  tiles: GuideRowTileData[];
}

/**
 * GuideRow (organism) - one channel row of the EPG: a ChannelInfo on the
 * passive channel axis plus a relative time track containing ProgrammeTile
 * molecules. Geometry, gap building, time anchoring, and state derivation
 * stay in the Guide organism; this row only composes one channel's identity
 * with its tiles (docs/12).
 */
export function GuideRow({ channel, current = false, tiles }: GuideRowProps) {
  return (
    <div className="tf-guide-row">
      <ChannelInfo
        number={channel.number}
        name={channel.name}
        logoUrl={channel.logoUrl}
        current={current}
      />
      <div className="tf-guide-track">
        {tiles.map(tile => (
          <ProgrammeTile key={tile.focusKey} {...tile} />
        ))}
      </div>
    </div>
  );
}