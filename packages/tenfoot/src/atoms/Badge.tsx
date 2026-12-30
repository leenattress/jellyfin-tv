import type { HTMLAttributes, ReactNode } from 'react';
// Variants intentionally exclude dashed borders: research calls for a
// non-colour cue, which labels/icons/fill/outline already provide; dashed pill
// outlines read as avoidable visual noise (docs 02, 07, 12).

export type BadgeTone = 'accent' | 'neutral' | 'warning';
export type BadgeVariant = 'solid' | 'soft' | 'outlined';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic tone: accent (primary), neutral, or warning. */
  tone?: BadgeTone;
  /** Visual treatment: solid fill, soft fill, or outlined. */
  variant?: BadgeVariant;
  /** `sm` uses the dense card-subtitle token; `md` uses the meta floor. */
  size?: BadgeSize;
  children?: ReactNode;
}

/**
 * Badge (atom) - the system's one pill-like tag for badges, chips, duration
 * labels, and status markers. Tokens only; pairs tone with shape/border/label
 * so state is never colour alone (docs 02, 13).
 */
export function Badge({
  tone = 'neutral',
  variant = 'soft',
  size = 'md',
  children,
  className,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={`tf-badge${className ? ` ${className}` : ''}`}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
    >
      {children}
    </span>
  );
}