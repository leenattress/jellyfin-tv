import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant. `primary` = accent fill (the one main action). */
  variant?: 'default' | 'primary';
  /**
   * Force the focused visual (stories, TV focus engines that paint their
   * own focus instead of relying on DOM focus).
   */
  focused?: boolean;
}

/**
 * Button - the system's one button. Focus is a thick token ring
 * (`:focus-visible` or `focused`), never colour alone; sizing comes from
 * type/space tokens via tenfoot.css custom properties.
 */
export function Button({ variant = 'default', focused, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className="tf-button"
      data-variant={variant === 'default' ? undefined : variant}
      data-focused={focused || undefined}
      {...rest}
    />
  );
}
