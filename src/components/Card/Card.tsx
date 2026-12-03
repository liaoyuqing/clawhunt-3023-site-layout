import type { HTMLAttributes, ReactNode } from 'react';
import './card.css';

export type CardTone = 'surface' | 'muted';
export type CardElement = 'article' | 'div' | 'li';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** surface 为卡片底色，muted 为浅底强调块 */
  tone?: CardTone;
  /** 可点击/可聚焦的卡片：加入悬停与键盘聚焦反馈 */
  interactive?: boolean;
  /** 顶部媒体区（图片、图形或自定义节点） */
  media?: ReactNode;
  /** 底部操作区 */
  footer?: ReactNode;
  /** 根元素标签，列表场景用 li */
  as?: CardElement;
  children?: ReactNode;
}

export function Card({
  tone = 'surface',
  interactive = false,
  media,
  footer,
  as = 'article',
  className,
  children,
  ...rest
}: CardProps) {
  const Root = as as 'article';
  const classes = [
    'ch-card',
    'ch-card--' + tone,
    interactive ? 'ch-card--interactive' : '',
    media ? 'ch-card--with-media' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Root
      {...rest}
      className={classes}
      data-tone={tone}
      data-interactive={interactive ? 'true' : undefined}
      tabIndex={interactive ? 0 : undefined}
    >
      {media ? <div className="ch-card__media">{media}</div> : null}
      <div className="ch-card__body">{children}</div>
      {footer ? <div className="ch-card__footer">{footer}</div> : null}
    </Root>
  );
}
