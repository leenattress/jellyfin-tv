/**
 * TenFoot design tokens - the themable foundation of the system.
 *
 * Tokens are plain typed values (no CSS-in-JS runtime). Components consume
 * them directly or via CSS custom properties (see tenfoot.css and
 * `themeStyleVars`). A theme is a colour palette plus semantic choices
 * (which palette swatch is border, danger, accent, etc.) and non-colour
 * tokens. Swapping themes never touches component code. See MANIFESTO.md
 * for the principles these values encode (10-foot legibility floors,
 * safe-area insets, luminance-step elevation, thick focus rings).
 */

/**
 * Bare-essentials TV palette: six neutral surface/text steps plus seven
 * chromatic swatches covering primary, secondary, danger, warning, success,
 * and information roles (one spare for alternate themes).
 */
export interface TenfootPalette {
  /** Page background (near-black, never pure #000 - OLED banding/burn-in). */
  ink: string;
  /** Raised surface (panels, bars). */
  slate: string;
  /** Card/cell surface. */
  charcoal: string;
  /** Hairline borders/dividers. */
  steel: string;
  /** Primary text. */
  paper: string;
  /** Secondary/muted text. */
  smoke: string;
  blue: string;
  teal: string;
  green: string;
  yellow: string;
  orange: string;
  red: string;
  violet: string;
}

export type TenfootPaletteKey = keyof TenfootPalette;

/**
 * Semantic colour roles. Each role points at a palette swatch; components
 * consume the role, never a raw palette hue or hex value.
 */
export interface TenfootColorRoles {
  bg: TenfootPaletteKey;
  panel: TenfootPaletteKey;
  cell: TenfootPaletteKey;
  border: TenfootPaletteKey;
  text: TenfootPaletteKey;
  muted: TenfootPaletteKey;
  /** Primary interactive accent: focus ring, current channel/show, selection. */
  accent: TenfootPaletteKey;
  /** Secondary accent: now-line/live marker and companion highlight. */
  secondary: TenfootPaletteKey;
  /** Error/destructive state. */
  danger: TenfootPaletteKey;
  /** Warning/repaired/stale state. */
  warning: TenfootPaletteKey;
  /** Success/restored state. */
  success: TenfootPaletteKey;
  /** Non-fatal informational state. */
  info: TenfootPaletteKey;
}

export type TenfootColorRole = keyof TenfootColorRoles;

export interface TenfootTheme {
  palette: TenfootPalette;
  color: TenfootColorRoles;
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

/** Resolve a semantic colour role through the theme's palette. */
export function resolveThemeColor(theme: TenfootTheme, role: TenfootColorRole): string {
  return theme.palette[theme.color[role]];
}

function makeTheme(
  paletteOverrides: Partial<TenfootPalette>,
  colorOverrides: Partial<TenfootColorRoles>,
): TenfootTheme {
  return {
    ...tenfootTheme,
    palette: { ...tenfootTheme.palette, ...paletteOverrides },
    color: { ...tenfootTheme.color, ...colorOverrides },
  };
}

/** Midnight Blue: neutral dark surfaces, blue primary, orange secondary, red danger. */
export const tenfootTheme: TenfootTheme = {
  palette: {
    ink: '#0b0e13',
    slate: '#14181f',
    charcoal: '#1d232e',
    steel: '#39424f',
    paper: '#f2f4f7',
    smoke: '#a7b0bd',
    blue: '#5ea8ff',
    teal: '#2dd4bf',
    green: '#7ee08a',
    yellow: '#f5d76e',
    orange: '#ffa657',
    red: '#ff7070',
    violet: '#b197fc',
  },
  color: {
    bg: 'ink',
    panel: 'slate',
    cell: 'charcoal',
    border: 'steel',
    text: 'paper',
    muted: 'smoke',
    accent: 'blue',
    secondary: 'orange',
    danger: 'red',
    warning: 'yellow',
    success: 'green',
    info: 'teal',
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
  },
  motion: {
    fast: '120ms',
  },
};

/** Warm Ember: amber primary, violet secondary, red danger, yellow warning. */
export const tenfootWarmTheme: TenfootTheme = makeTheme(
  {
    blue: '#7bb7ff',
    teal: '#2dd4bf',
    green: '#8ddc8d',
    yellow: '#ffd166',
    orange: '#ffb454',
    red: '#ff6b6b',
    violet: '#c4a5ff',
  },
  {
    accent: 'orange',
    secondary: 'violet',
    danger: 'red',
    warning: 'yellow',
    success: 'green',
    info: 'blue',
  },
);

export interface TenfootThemePreset {
  id: string;
  label: string;
  theme: TenfootTheme;
}

/** Common colour themes built from palettes plus semantic colour choices. */
export const tenfootThemePresets: TenfootThemePreset[] = [
  { id: 'midnight', label: 'Midnight Blue', theme: tenfootTheme },
  { id: 'ember', label: 'Warm Ember', theme: tenfootWarmTheme },
  {
    id: 'ocean',
    label: 'Ocean Teal',
    theme: makeTheme({ teal: '#2dd4bf', orange: '#fb923c' }, { accent: 'teal', info: 'blue' }),
  },
  {
    id: 'forest',
    label: 'Forest',
    theme: makeTheme(
      { green: '#7ed957', yellow: '#facc15', orange: '#fb923c', teal: '#2dd4bf' },
      { accent: 'green', secondary: 'yellow', warning: 'orange', success: 'teal', info: 'blue' },
    ),
  },
  {
    id: 'berry',
    label: 'Berry',
    theme: makeTheme(
      { violet: '#f472b6', blue: '#60a5fa', teal: '#2dd4bf' },
      { accent: 'violet', secondary: 'blue', info: 'teal' },
    ),
  },
  {
    id: 'mono',
    label: 'Mono',
    theme: makeTheme(
      {
        blue: '#f2f4f7',
        violet: '#d6dbe1',
        orange: '#a7b0bd',
        yellow: '#e5e9ef',
        green: '#c7d0da',
        teal: '#b8c2ce',
        red: '#ff7070',
      },
      { accent: 'blue', secondary: 'violet', danger: 'red', warning: 'yellow', success: 'green', info: 'teal' },
    ),
  },
];

/** Flatten a theme to CSS custom properties for `style` or a stylesheet. */
export function themeStyleVars(theme: TenfootTheme = tenfootTheme): Record<string, string> {
  return {
    '--tf-bg': resolveThemeColor(theme, 'bg'),
    '--tf-panel': resolveThemeColor(theme, 'panel'),
    '--tf-cell': resolveThemeColor(theme, 'cell'),
    '--tf-border': resolveThemeColor(theme, 'border'),
    '--tf-text': resolveThemeColor(theme, 'text'),
    '--tf-muted': resolveThemeColor(theme, 'muted'),
    '--tf-accent': resolveThemeColor(theme, 'accent'),
    '--tf-secondary': resolveThemeColor(theme, 'secondary'),
    '--tf-danger': resolveThemeColor(theme, 'danger'),
    '--tf-warning': resolveThemeColor(theme, 'warning'),
    '--tf-success': resolveThemeColor(theme, 'success'),
    '--tf-info': resolveThemeColor(theme, 'info'),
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
    '--tf-focus-ring-color': resolveThemeColor(theme, 'accent'),
    '--tf-motion-fast': theme.motion.fast,
  };
}
