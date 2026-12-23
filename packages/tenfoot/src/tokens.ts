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
    /** Brand accent: focus ring, live edge, selection. */
    accent: string;
    /** Destructive/now-line accent. */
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
  };
  space: {
    /** Horizontal safe-area inset for interactive/text regions (~5%). */
    safeInline: string;
    /** Vertical safe-area inset (~3%). */
    safeBlock: string;
    /** Control padding. */
    controlPadY: string;
    controlPadX: string;
    /** Gap between cards in a row/shelf. */
    gap: string;
  };
  radius: {
    control: string;
    card: string;
    panel: string;
  };
  focus: {
    /** Focus ring width - thick enough to find at 3 m (4px+ class). */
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
    danger: '#ff7070',
  },
  font: {
    family: fontStacks.inter,
  },
  type: {
    body: 'clamp(20px, 3.2vmin, 72px)',
    meta: 'clamp(18px, 2.6vmin, 60px)',
    heading: 'clamp(24px, 4.2vmin, 96px)',
    title: 'clamp(28px, 5vmin, 112px)',
  },
  space: {
    safeInline: 'clamp(24px, 5vw, 96px)',
    safeBlock: 'clamp(16px, 3vh, 54px)',
    controlPadY: '0.55em',
    controlPadX: '1.1em',
    gap: 'clamp(8px, 1.2vw, 20px)',
  },
  radius: {
    control: '6px',
    card: '4px',
    panel: '8px',
  },
  focus: {
    ringWidth: '4px',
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
  },
  focus: {
    ...tenfootTheme.focus,
    ringColor: '#ffb454',
  },
};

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
    '--tf-danger': theme.color.danger,
    '--tf-font-family': theme.font.family,
    '--tf-font-body': theme.type.body,
    '--tf-font-meta': theme.type.meta,
    '--tf-font-heading': theme.type.heading,
    '--tf-font-title': theme.type.title,
    '--tf-safe-inline': theme.space.safeInline,
    '--tf-safe-block': theme.space.safeBlock,
    '--tf-control-pad-y': theme.space.controlPadY,
    '--tf-control-pad-x': theme.space.controlPadX,
    '--tf-space-gap': theme.space.gap,
    '--tf-radius-control': theme.radius.control,
    '--tf-radius-card': theme.radius.card,
    '--tf-radius-panel': theme.radius.panel,
    '--tf-focus-ring-width': theme.focus.ringWidth,
    '--tf-focus-ring-color': theme.focus.ringColor,
    '--tf-motion-fast': theme.motion.fast,
  };
}
