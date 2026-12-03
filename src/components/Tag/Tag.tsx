import type { ReactNode } from 'react';
import './tag.css';

export type TagTone = 'neutral' | 'accent' | 'outline';
export type TagSize = 'sm' | 'md';

export interface TagProps {
  tone?: TagTone;
  size?: TagSize;
  /** 提供后渲染关闭按钮 */
  onDismiss?: () => void;
  /** 关闭按钮的无障碍名称 */
  dismissLabel?: string;
  children?: ReactNode;
}

export function Tag({
  tone = 'neutral',
  size = 'md',
  onDismiss,
  dismissLabel = '移除该标签',
  children,
}: TagProps) {
  const classes = ['ch-tag', 'ch-tag--' + tone, 'ch-tag--' + size].join(' ');

  return (
    <span className={classes} data-tone={tone}>
      <span className="ch-tag__label">{children}</span>
      {onDismiss ? (
        <button
          type="button"
          className="ch-tag__dismiss"
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </span>
  );
}
