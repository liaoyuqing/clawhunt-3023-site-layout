import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** primary / secondary / ghost 三种样式 */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 加载中：按钮不可点，保留原有文案宽度，aria-busy 置位 */
  loading?: boolean;
  /** 占满容器宽度 */
  block?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  block = false,
  disabled = false,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    'ch-button',
    'ch-button--' + variant,
    'ch-button--' + size,
    block ? 'ch-button--block' : '',
    loading ? 'ch-button--loading' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      data-variant={variant}
      disabled={disabled || loading}
      aria-busy={loading ? true : undefined}
    >
      {loading ? <span className="ch-button__spinner" aria-hidden="true" /> : null}
      <span className="ch-button__label">{children}</span>
    </button>
  );
}
