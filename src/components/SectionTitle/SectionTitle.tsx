import type { ReactNode } from 'react';
import './section-title.css';

export interface SectionTitleProps {
  /** 主标题文案 */
  title: string;
  /** 标题上方的小标签 */
  eyebrow?: string;
  /** 标题下方说明 */
  description?: string;
  /** 标题层级，影响渲染标签与字号 */
  level?: 1 | 2 | 3;
  /** 段落对齐方式 */
  align?: 'left' | 'center';
  /** 右侧操作区（按钮或链接） */
  action?: ReactNode;
  /** 标题元素 id，供 aria-labelledby 引用 */
  titleId?: string;
}

export function SectionTitle({
  title,
  eyebrow,
  description,
  level = 2,
  align = 'left',
  action,
  titleId,
}: SectionTitleProps) {
  const Heading = ('h' + level) as 'h2';
  const classes = ['ch-section-title', 'ch-section-title--' + align].join(' ');

  return (
    <div className={classes} data-level={level}>
      <div className="ch-section-title__text">
        {eyebrow ? <p className="ch-section-title__eyebrow">{eyebrow}</p> : null}
        <Heading id={titleId} className="ch-section-title__heading">
          {title}
        </Heading>
        {description ? <p className="ch-section-title__description">{description}</p> : null}
      </div>
      {action ? <div className="ch-section-title__action">{action}</div> : null}
    </div>
  );
}
