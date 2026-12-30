/**
 * TenFoot design tokens - the themable foundation of the system.
 *
 * Tokens are plain typed values (no CSS-in-JS runtime). A theme defines
 * semantic colour tokens directly (bg, panel, cell, border, text, muted,
 * accent, secondary, danger, warning, success, info) plus type, space,
 * radius, media, focus, and motion tokens. Components consume semantic
 * tokens only; swapping a theme never touches component code. See
 * MANIFESTO.md for the principles these values encode (10-foot legibility
 * floors, safe-area insets, luminance-step elevation, thick focus rings).
 */

export interface TenfootTheme {
  color: {
    /** Page background (near-black, tinted toward the primary; never pure #000). */
    bg: string;
    /** Raised surface (panels, bars). */
    panel: string;
    /** Card/cell surface. */
    cell: string;
    /** Hairline borders/dividers. */
    border: string;
    /** Primary text. */
    text: string;
    /** Secondary/muted text. */
    muted: string;
    /** Primary interactive accent: focus ring, current channel/show, selection. */
    accent: string;
    /** Secondary accent: now-line/live marker and companion highlight. */
    secondary: string;
    /** Error/destructive state. */
    danger: string;
    /** Warning/repaired/stale state. */
    warning: string;
    /** Success/restored state. */
    success: string;
    /** Non-fatal informational state. */
    info: string;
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

const baseTokens = {
  font: { family: fontStacks.inter },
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
  },
  motion: {
    fast: '120ms',
  },
} as const;

function themeWithColors(colors: TenfootTheme['color']): TenfootTheme {
  return {
    color: colors,
    ...baseTokens,
    font: { ...baseTokens.font },
    type: { ...baseTokens.type },
    space: { ...baseTokens.space },
    radius: { ...baseTokens.radius },
    media: { ...baseTokens.media },
    focus: { ...baseTokens.focus },
    motion: { ...baseTokens.motion },
  };
}

/** Midnight Blue: blue primary, orange secondary; cool blue-tinted neutrals. */
export const tenfootTheme: TenfootTheme = themeWithColors({
  bg: '#0a0f18',
  panel: '#121a26',
  cell: '#1b2636',
  border: '#36465b',
  text: '#f2f5fa',
  muted: '#a6b5c9',
  accent: '#5ea8ff',
  secondary: '#ffa657',
  danger: '#ff7070',
  warning: '#f5d76e',
  success: '#7ee08a',
  info: '#2dd4bf',
});

/** Warm Ember: amber primary, violet secondary; warm amber-tinted neutrals. */
export const tenfootWarmTheme: TenfootTheme = themeWithColors({
  bg: '#110d0a',
  panel: '#1b1510',
  cell: '#261d16',
  border: '#4a3a2c',
  text: '#f8f1e8',
  muted: '#bfa98f',
  accent: '#ffb454',
  secondary: '#c4a5ff',
  danger: '#ff6b6b',
  warning: '#ffd166',
  success: '#8ddc8d',
  info: '#7bb7ff',
});

export interface TenfootThemePreset {
  id: string;
  label: string;
  theme: TenfootTheme;
}

/** Common colour themes: semantic token sets with neutrals tinted toward the primary. */
export const tenfootThemePresets: TenfootThemePreset[] = [
  { id: 'midnight', label: 'Midnight Blue', theme: tenfootTheme },
  { id: 'ember', label: 'Warm Ember', theme: tenfootWarmTheme },
  {
    id: 'ocean',
    label: 'Ocean Teal',
    theme: themeWithColors({
      bg: '#071311',
      panel: '#0f1e1c',
      cell: '#172b28',
      border: '#2f4a46',
      text: '#eef8f7',
      muted: '#9fbab5',
      accent: '#2dd4bf',
      secondary: '#fb923c',
      danger: '#ff7070',
      warning: '#f5d76e',
      success: '#7ee08a',
      info: '#5ea8ff',
    }),
  },
  {
    id: 'forest',
    label: 'Forest',
    theme: themeWithColors({
      bg: '#0a120b',
      panel: '#121d14',
      cell: '#1b2a1d',
      border: '#344a37',
      text: '#f0f7f0',
      muted: '#a8bda9',
      accent: '#7ed957',
      secondary: '#facc15',
      danger: '#ff7070',
      warning: '#fb923c',
      success: '#2dd4bf',
      info: '#5ea8ff',
    }),
  },
  {
    id: 'berry',
    label: 'Berry',
    theme: themeWithColors({
      bg: '#130b14',
      panel: '#1d121f',
      cell: '#291a2c',
      border: '#4b3350',
      text: '#f8f1f9',
      muted: '#bda6c2',
      accent: '#f472b6',
      secondary: '#60a5fa',
      danger: '#ff7070',
      warning: '#f5d76e',
      success: '#7ee08a',
      info: '#2dd4bf',
    }),
  },
  {
    id: 'mono',
    label: 'Mono',
    theme: themeWithColors({
      bg: '#0b0d11',
      panel: '#13161c',
      cell: '#1c2027',
      border: '#3a4049',
      text: '#f2f4f7',
      muted: '#a7afbb',
      accent: '#f2f4f7',
      secondary: '#d6dbe1',
      danger: '#ff7070',
      warning: '#e5e9ef',
      success: '#c7d0da',
      info: '#b8c2ce',
    }),
  },
];

/** Flatten a theme to CSS custom properties for `style` or a stylesheet. */
export function themeStyleVars(theme: TenfootTheme = tenfootTheme): Record<string, string> {
  return {
    '--tf-bg': theme.color.bg,
    '--tf-panel': theme.color.panel,
    '--tf-cell': theme.color.cell,
    '--tf-border': theme.color.border,
    '--tf-text': theme.color.text,
    '--tf-muted': theme.color.muted,
    '--tf-accent': theme.color.accent,
    '--tf-secondary': theme.color.secondary,
    '--tf-danger': theme.color.danger,
    '--tf-warning': theme.color.warning,
    '--tf-success': theme.color.success,
    '--tf-info': theme.color.info,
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
    '--tf-focus-ring-color': theme.color.accent,
    '--tf-motion-fast': theme.motion.fast,
  };
}
