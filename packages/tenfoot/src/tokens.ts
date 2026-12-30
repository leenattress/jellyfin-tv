/**
 * TenFoot design tokens - the themable foundation of the system.
 *
 * Tokens are plain typed values (no CSS-in-JS runtime). Components consume
 * them directly or via CSS custom properties (see tenfoot.css and
 * `themeStyleVars`). A theme is a token object with the same shape; swapping
 * themes never touches component code. See MANIFESTO.md in the host repo
 * for the principles these values encode (10-foot legibility floors,
 * safe-area insets, luminance-step elevation, thick focus rings).
 */

export interface TenfootTheme {
  color: {
    /** Page background (near-black, never pure #000 - OLED banding/burn-in). */
    bg: string;
    /** Raised surface (panels, bars). */
    panel: string;
    /** Card/cell surface. */
    cell: string;
    /** Live/selected cell surface (inverted). */
    cellLive: string;
    /** Hairline borders. */
    border: string;
    /** Primary text. */
    text: string;
    /** Secondary text. */
    muted: string;
    /** Brand accent used as primary: focus ring, current channel/show, selection. */
    accent: string;
    /** Brand secondary: now-line/live marker and companion accent. */
    secondary: string;
    /** Destructive/error/repaired-data warning accent. */
    danger: string;
  };
  font: {
    /**
     * Font family stack (docs 24). The library never loads font files
     * itself (consumer controls hosting/CSP/budget); ship one family and
     * set its stack here via `fontStacks` or a custom stack.
     */
    family: string;
  };
  type: {
    /** Body text (docs 02/24: ~34px at 1080p, scaling with viewport - no hard caps that block 4K doubling). */
    body: string;
    /** Secondary/meta text - never below the ~28px-at-1080p floor (docs 02/24). */
    meta: string;
    /** Section/rail headings. */
    heading: string;
    /** Focused-panel / hero titles. */
    title: string;
    /** Tile/card title - deliberately below body size: tiles are dense (owner-tuned, docs 02/24 floors are for full-screen text). */
    cardTitle: string;
    /** Tile/card subtitle and chips - dimmer companion to cardTitle. */
    cardSubtitle: string;
  };
  space: {
    /**
     * Cadence - the single base measurement unit every length derives
     * from (padding, gaps, radii, ring, type sizes). Fluid by design:
     * 4px at a 1080p reference, scaling with the viewport so angular
     * size survives 720p-4K. Nothing in the system is a static length;
     * everything is calc(var(--cadence) * N).
     */
    cadence: string;
    /** Horizontal safe-area inset for interactive/text regions (~5%). */
    safeInline: string;
    /** Vertical safe-area inset (~3%). */
    safeBlock: string;
    /** Control padding. */
    controlPadY: string;
    controlPadX: string;
    /**
     * Fat-finger friendly padding and gap for dense interactive cells and
     * controls (guide tiles, channel cells, toolbar buttons). Cadence
     * multiples so the hit target scales with viewport (docs 02, docs 01).
     */
    touchPadY: string;
    touchPadX: string;
    touchGap: string;
    /** Gap between cards in a row/shelf. */
    gap: string;
  };
  radius: {
    /** Corner roundedness for every element - one value system-wide (1 cadence). */
    corner: string;
  };
  media: {
    /**
     * Aspect ratio for vertical poster cards in shelf rows - 2:3, the
     * vertical DVD case, changed in one place. Use the banner ratio for
     * landscape rows; keep one orientation per shelf (docs/06, docs/11).
     */
    tileRatio: string;
    /**
     * Aspect ratio for horizontal banner cards (16:9 streaming-style
     * thumbnails) used by `Card aspect="banner"` and banner shelves.
     */
    bannerRatio: string;
  };
  focus: {
    /** Focus ring width - thick enough to find at 3 m (4px+ class)). */
    ringWidth: string;
    /** Focus ring colour token (usually the accent). */
    ringColor: string;
  };
  motion: {
    /** Fast, non-blocking transitions only; never gate interaction on them. */
    fast: string;
  };
}

/**
 * Curated free/open-source 10-foot font stacks (all SIL OFL / Apache via
 * Google Fonts). Pick one per deployment; do not load all three.
 * - inter (TenFoot default): variable weights incl. 600, tabular figures
 *   via font-feature-settings, distinct I/l/1 and O/0 glyphs, wide script
 *   coverage.
 * - roboto: Android TV/Google TV native feel (doc 24), 400/500/700.
 * - atkinsonHyperlegible: low-vision legibility, but only 400/700 - no
 *   true semibold, so 600 component weights synthesise badly; use
 *   where accessibility outranks weight nuance and verify script coverage.
 */
export const fontStacks = {
  inter: "'Inter', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  roboto: "'Roboto', system-ui, 'Segoe UI', Arial, sans-serif",
  atkinsonHyperlegible:
    "'Atkinson Hyperlegible', 'Inter', system-ui, 'Segoe UI', Roboto, Arial, sans-serif",
} as const;

export type TenfootFontName = keyof typeof fontStacks;

/** Default theme: neutral near-black surfaces, blue accent, Inter (host app's current look). */
export const tenfootTheme: TenfootTheme = {
  color: {
    bg: '#0b0e13',
    panel: '#14181f',
    cell: '#1d232e',
    cellLive: '#e8ecf1',
    border: '#39424f',
    text: '#f2f4f7',
    muted: '#a7b0bd',
    accent: '#5ea8ff',
    secondary: '#ff7070',
    danger: '#ff7070',
  },
  font: {
    family: fontStacks.inter,
  },
  type: {
    // Cadence multiples (cadence = ~4px at 1920 wide): meta 7x=28, body 8x=32,
    // heading 10x=40, title 12x=48 at the reference; fluid cadence carries
    // the scale to 720p/4K without hard caps.
    body: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 8)',
    meta: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 7)',
    heading: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 10)',
    title: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 12)',
    cardTitle: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 5)',
    cardSubtitle: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)',
  },
  space: {
    cadence: 'clamp(2px, 0.21vw, 6px)',
    safeInline: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 24)',
    safeBlock: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 13)',
    controlPadY: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)',
    controlPadX: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 6)',
    touchPadY: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)',
    touchPadX: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 5)',
    touchGap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2)',
    gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 5)',
  },
  radius: {
    corner: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 1)',
  },
  media: {
    tileRatio: '2 / 3',
    bannerRatio: '16 / 9',
  },
  focus: {
    ringWidth: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 1)',
    ringColor: '#5ea8ff',
  },
  motion: {
    fast: '120ms',
  },
};

/** Example alternate theme (warm accent) proving theming is token-only. */
export const tenfootWarmTheme: TenfootTheme = {
  ...tenfootTheme,
  color: {
    ...tenfootTheme.color,
    accent: '#ffb454',
    secondary: '#ff6b6b',
    danger: '#ff7070',
  },
  focus: {
    ...tenfootTheme.focus,
    ringColor: '#ffb454',
  },
};

export interface TenfootThemePreset {
  id: string;
  label: string;
  /** Short description of the mood for pickers/docs. */
  description: string;
  theme: TenfootTheme;
}

function presetTheme(primary: string, secondary: string, danger: string = '#ff7070'): TenfootTheme {
  return {
    ...tenfootTheme,
    color: {
      ...tenfootTheme.color,
      accent: primary,
      secondary,
      danger,
    },
    focus: {
      ...tenfootTheme.focus,
      ringColor: primary,
    },
  };
}

/** Common colour themes for the primary and secondary brand accents. */
export const tenfootThemePresets: TenfootThemePreset[] = [
  {
    id: 'midnight',
    label: 'Midnight Blue',
    description: 'Neutral dark surfaces with blue primary and coral secondary.',
    theme: tenfootTheme,
  },
  {
    id: 'ember',
    label: 'Warm Ember',
    description: 'Warm amber primary with coral secondary.',
    theme: tenfootWarmTheme,
  },
  {
    id: 'ocean',
    label: 'Ocean Teal',
    description: 'Teal primary with orange secondary for cool, bright guides.',
    theme: presetTheme('#2dd4bf', '#fb923c'),
  },
  {
    id: 'forest',
    label: 'Forest',
    description: 'Leaf green primary with gold secondary.',
    theme: presetTheme('#7ed957', '#facc15'),
  },
  {
    id: 'berry',
    label: 'Berry',
    description: 'Berry pink primary with sky blue secondary.',
    theme: presetTheme('#f472b6', '#60a5fa'),
  },
  {
    id: 'mono',
    label: 'Mono',
    description: 'High-contrast neutral primary with muted secondary.',
    theme: presetTheme('#f2f4f7', '#a7b0bd'),
  },
];

/** Flatten a theme to CSS custom properties for `style` or a stylesheet. */
export function themeStyleVars(theme: TenfootTheme = tenfootTheme): Record<string, string> {
  return {
    '--tf-bg': theme.color.bg,
    '--tf-panel': theme.color.panel,
    '--tf-cell': theme.color.cell,
    '--tf-cell-live': theme.color.cellLive,
    '--tf-border': theme.color.border,
    '--tf-text': theme.color.text,
    '--tf-muted': theme.color.muted,
    '--tf-accent': theme.color.accent,
    '--tf-secondary': theme.color.secondary,
    '--tf-danger': theme.color.danger,
    '--tf-cadence': theme.space.cadence,
    '--cadence': theme.space.cadence,
    '--tf-font-family': theme.font.family,
    '--tf-font-body': theme.type.body,
    '--tf-font-meta': theme.type.meta,
    '--tf-font-heading': theme.type.heading,
    '--tf-font-title': theme.type.title,
    '--tf-font-card-title': theme.type.cardTitle,
    '--tf-font-card-subtitle': theme.type.cardSubtitle,
    '--tf-safe-inline': theme.space.safeInline,
    '--tf-safe-block': theme.space.safeBlock,
    '--tf-control-pad-y': theme.space.controlPadY,
    '--tf-control-pad-x': theme.space.controlPadX,
    '--tf-touch-pad-y': theme.space.touchPadY,
    '--tf-touch-pad-x': theme.space.touchPadX,
    '--tf-touch-gap': theme.space.touchGap,
    '--tf-space-gap': theme.space.gap,
    '--tf-radius-corner': theme.radius.corner,
    // Legacy aliases: all three names resolve to the one corner token.
    '--tf-radius-control': theme.radius.corner,
    '--tf-radius-card': theme.radius.corner,
    '--tf-radius-panel': theme.radius.corner,
    '--tf-tile-ratio': theme.media.tileRatio,
    '--tf-banner-ratio': theme.media.bannerRatio,
    '--tf-focus-ring-width': theme.focus.ringWidth,
    '--tf-focus-ring-color': theme.focus.ringColor,
    '--tf-motion-fast': theme.motion.fast,
  };
}
