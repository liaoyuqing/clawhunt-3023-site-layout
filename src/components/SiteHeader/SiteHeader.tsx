import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavItem } from '../../config/site';
import { NAV_ITEMS, SITE } from '../../config/site';
import { useNarrowViewport } from '../../hooks/useNarrowViewport';
import './site-header.css';

export interface SiteHeaderProps {
  /** 主导航项，默认取站点配置的 6 项 */
  items?: readonly NavItem[];
  /** 当前页对应的导航 id，命中即高亮 */
  currentId?: string;
  brandName?: string;
  /** 品牌字标（ASCII 短名），显示在色块内 */
  brandShort?: string;
  /** 是否吸顶 */
  sticky?: boolean;
  /** 初始展开状态，仅用于窄视口的展示与测试 */
  defaultOpen?: boolean;
  onNavigate?: (item: NavItem) => void;
}

export function SiteHeader({
  items = NAV_ITEMS,
  currentId,
  brandName = SITE.brandName,
  brandShort = SITE.brandShort,
  sticky = true,
  defaultOpen = false,
  onNavigate,
}: SiteHeaderProps) {
  const narrow = useNarrowViewport();
  const [open, setOpen] = useState(defaultOpen);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // 展开时按 Esc 收起，并把焦点交还汉堡按钮
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  // 视口变宽后折叠面板不应保持打开
  useEffect(() => {
    if (!narrow && open) setOpen(false);
  }, [narrow, open]);

  // 窄视口展开时锁定页面滚动，收起或卸载时还原
  useEffect(() => {
    if (!narrow || !open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [narrow, open]);

  return (
    <header
      className="ch-header"
      data-sticky={sticky ? 'true' : undefined}
      data-narrow={narrow ? 'true' : 'false'}
      data-open={open ? 'true' : 'false'}
    >
      <a className="ch-skip-link" href="#main-content">跳到主内容</a>
      <div className="ch-header__inner">
        <a className="ch-header__brand" href="/" aria-label={brandName + ' 首页'}>
          <span className="ch-header__mark" aria-hidden="true">{brandShort}</span>
          <span className="ch-header__name">{brandName}</span>
        </a>
        <nav
          id="site-nav-panel"
          className="ch-header__nav"
          aria-label="主导航"
          hidden={narrow && !open}
        >
          <ul className="ch-header__list">
            {items.map((item) => {
              const active = item.id === currentId;
              return (
                <li key={item.id} className="ch-header__item">
                  <a
                    className="ch-header__link"
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    data-active={active ? 'true' : 'false'}
                    onClick={() => {
                      onNavigate?.(item);
                      if (narrow) close(false);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <button
          ref={toggleRef}
          type="button"
          className="ch-header__toggle"
          data-testid="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav-panel"
          aria-label={open ? '关闭主导航' : '打开主导航'}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="ch-header__bars" aria-hidden="true" data-open={open ? 'true' : 'false'} />
        </button>
      </div>
      {narrow && open ? (
        <div className="ch-header__scrim" aria-hidden="true" onClick={() => close(true)} />
      ) : null}
    </header>
  );
}
