/**
 * EPG data contract for the TenFoot guide components.
 *
 * Instants are epoch milliseconds in UTC; conversion to local wall-clock
 * happens only at render through `Intl` formatters (docs/14).
 */
export type ProgrammeState = 'scheduled' | 'off-air' | 'no-data';

export type ProgrammePhase = 'past' | 'now' | 'future';

export type ChannelScheduleState = 'ok' | 'no-data';

export interface GuideProgramme {
  /** Stable identity within the channel; the guide focus key uses it. */
  id: string;
  /** Title shown title-led in the tile and fully in the focused surface. */
  title?: string;
  /** Start instant, epoch milliseconds UTC. */
  startMs: number;
  /** End instant, epoch milliseconds UTC; must be after startMs. */
  endMs: number;
  /** Default 'scheduled'. Explicit off-air/no-data entries keep their own state. */
  state?: ProgrammeState;
  /** Locked content stays inspectable but is labelled locked. */
  locked?: boolean;
  /** Optional metadata shown in the focused-programme surface only (docs/12). */
  description?: string;
  /** Artwork URL shown in the focused-programme surface (docs/06, docs/12). */
  artworkSrc?: string;
  artworkAlt?: string;
  /** Pick the artwork box shape that matches the supplied still: poster 2:3 or banner 16:9. */
  artworkAspect?: 'poster' | 'banner';
  /** Artwork box size: sm, md (default), or lg. */
  artworkSize?: 'sm' | 'md' | 'lg';
  year?: number;
  rating?: string;
  episodeCode?: string;
  genre?: string;
  runtime?: string;
}

export interface GuideChannel {
  id: string;
  /** Display number (channel rail). */
  number?: number | string;
  /** Display name (channel rail and accessible labels). */
  name: string;
  /** Optional small channel logo URL; text identity stays present. */
  logoUrl?: string;
  /** Programmes for this channel, within the consumer's bounded data window. */
  programmes: GuideProgramme[];
  /**
   * 'no-data' marks a source gap for the whole row, distinct from
   * scheduled dead air between programmes (docs/03, docs/12).
   * An empty `programmes` list is treated the same way.
   */
  scheduleState?: ChannelScheduleState;
}

/** The current focus in the guide, reported to consumers for preview sync. */
export interface GuideFocusedItem {
  channel: GuideChannel;
  /** Absent for generated off-air/no-data placeholders. */
  programme?: GuideProgramme;
  state: ProgrammeState;
  startMs: number;
  endMs: number;
  phase: ProgrammePhase;
  locked: boolean;
  /** True when overlapping schedule data was trimmed to keep tracks contiguous. */
  repaired?: boolean;
}