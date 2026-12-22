import type { CSSProperties, ReactNode } from 'react';
import { tenfootTheme, type TenfootTheme } from '../tokens.js';

export interface SafeAreaProps {
  children: ReactNode;
  /** Theme tokens to read insets from (defaults to the default theme). */
  theme?: TenfootTheme;
  style?: CSSProperties;
}

/**
 * SafeArea — the overscan-safe content inset every TenFoot surface sits
 * inside. Interactive/text regions belong inside (~5% sides, ~3% top/bottom);
 * backgrounds and video may bleed outside it (wrap those around SafeArea
 * instead of inside it).
 */
export function SafeArea({ children, theme = tenfootTheme, style }: SafeAreaProps) {
  return (
    <div
      style={{
        paddingInline: theme.space.safeInline,
        paddingBlock: theme.space.safeBlock,
        minWidth: 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
