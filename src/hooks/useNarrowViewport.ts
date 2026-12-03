import { useEffect, useState } from 'react';
import { isNarrowViewport, NAV_BREAKPOINT } from '../lib/viewport';

function readNarrow(breakpoint: number): boolean {
  if (typeof window === 'undefined') return false;
  return isNarrowViewport(window.innerWidth, breakpoint);
}

/**
 * 视口宽度驱动的折叠判定。以 window.innerWidth 为准（resize 与媒体查询变化都触发重算），
 * 不依赖 matchMedia 的初始 matches 值，便于在测试环境里直接设定宽度。
 */
export function useNarrowViewport(breakpoint: number = NAV_BREAKPOINT): boolean {
  const [narrow, setNarrow] = useState<boolean>(() => readNarrow(breakpoint));

  useEffect(() => {
    const update = () => setNarrow(readNarrow(breakpoint));
    update();
    window.addEventListener('resize', update);
    const query = '(max-width: ' + (breakpoint - 1) + 'px)';
    const media = typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
    if (media && typeof media.addEventListener === 'function') {
      media.addEventListener('change', update);
    }
    return () => {
      window.removeEventListener('resize', update);
      if (media && typeof media.removeEventListener === 'function') {
        media.removeEventListener('change', update);
      }
    };
  }, [breakpoint]);

  return narrow;
}
