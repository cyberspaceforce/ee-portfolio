'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Marks [data-observe] elements with data-live="true" once they scroll into view. */
export function LiveObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-observe]:not([data-live])'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => (el.dataset.live = 'true'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.live = 'true';
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -15% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
