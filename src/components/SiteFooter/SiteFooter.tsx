import type { NavItem } from '../../config/site';
import { NAV_ITEMS, SITE } from '../../config/site';
import { getCopyrightYear } from '../../lib/currentYear';
import './site-footer.css';

export interface SiteFooterProps {
  /** 站内导航项 */
  items?: readonly NavItem[];
  brandName?: string;
  brandShort?: string;
  /** ICP 备案号，未配置时显示待配置 */
  icp?: string;
  /** 公安备案号，未配置时显示待配置 */
  police?: string;
  privacyHref?: string;
  privacyLabel?: string;
}

export function SiteFooter({
  items = NAV_ITEMS,
  brandName = SITE.brandName,
  brandShort = SITE.brandShort,
  icp = SITE.icp,
  police = SITE.police,
  privacyHref = SITE.privacyHref,
  privacyLabel = '隐私政策',
}: SiteFooterProps) {
  const year = getCopyrightYear();

  return (
    <footer className="ch-footer">
      <div className="ch-footer__inner">
        <div className="ch-footer__brand">
          <span className="ch-footer__mark" aria-hidden="true">{brandShort}</span>
          <span className="ch-footer__name">{brandName}</span>
          <p className="ch-footer__tagline">会员空间 · 产业资源连接</p>
        </div>
        <nav className="ch-footer__nav" aria-label="页脚导航">
          <ul className="ch-footer__list">
            {items.map((item) => (
              <li key={item.id}>
                <a className="ch-footer__link" href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ch-footer__meta">
          <a className="ch-footer__privacy" href={privacyHref}>{privacyLabel}</a>
          <p className="ch-footer__filing">
            <span data-slot="icp-filing">备案号：{icp || '待配置'}</span>
            <span data-slot="police-filing">公网安备：{police || '待配置'}</span>
          </p>
          <p className="ch-footer__copyright">
            <span aria-hidden="true">© </span>
            <span data-testid="copyright-year">{year}</span>
            <span> {brandName} 保留所有权利</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
