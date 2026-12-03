export const NAV_BREAKPOINT = 992;

/** 视口是否窄于 992px（窄视口折叠为汉堡菜单）。 */
export function isNarrowViewport(width: number, breakpoint: number = NAV_BREAKPOINT): boolean {
  return width < breakpoint;
}
