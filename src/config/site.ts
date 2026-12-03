export interface NavItem {
  id: string;
  label: string;
  href: string;
}

/** 主导航 6 项：关于、空间、活动、产业方向、参观预约、申请入会。 */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'about', label: '关于', href: '/about' },
  { id: 'space', label: '空间', href: '/space' },
  { id: 'events', label: '活动', href: '/events' },
  { id: 'industry', label: '产业方向', href: '/industry' },
  { id: 'visit', label: '参观预约', href: '/visit' },
  { id: 'apply', label: '申请入会', href: '/apply' },
];

export const SITE = {
  brandName: '会员空间平台',
  brandShort: 'MS',
  privacyHref: '/privacy',
  icp: '',
  police: '',
} as const;
