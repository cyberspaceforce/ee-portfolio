'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/content/site';
import { Icon } from './Icon';

export const NAV = [
  { href: '/services', label: 'Services' },
  { href: '/case-studies', label: 'Case studies' },
  { href: '/#process', label: 'Process' },
  { href: '/idea-lab', label: 'Idea Lab' },
  { href: '/about', label: 'About' },
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label={`${site.brand}, home`}>
      <span className="brand-mark">
        <Icon name="bolt" />
      </span>
      <span>
        {site.name}
        <small>{site.shortBrand}</small>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu after navigating.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  // While the full-screen menu is open: stop the page behind it from scrolling, close on Escape.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isCurrent = (href: string) =>
    !href.includes('#') && (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="site-header">
      <div className="board">
        <nav className="nav" aria-label="Main">
          <Brand />
          <div className="nav-links">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? 'page' : undefined}>
                {n.label}
              </Link>
            ))}
          </div>
          <div className="nav-end">
            <Link href="/estimate" className="btn btn--sm">
              Get an estimate <Icon name="arrow" />
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              <span />
            </button>
          </div>
        </nav>
      </div>
      <div id="mobile-menu" className="mobile-panel" hidden={!open}>
        <div className="board">
          <ol className="mobile-nav">
            {NAV.map((n, i) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={isCurrent(n.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  {n.label}
                </Link>
              </li>
            ))}
          </ol>
          <div className="mobile-foot">
            <Link href="/estimate" className="btn btn--blue" onClick={() => setOpen(false)}>
              Get an estimate <Icon name="arrow" />
            </Link>
            <div className="mobile-contact">
              <a href={site.phoneHref}>
                <Icon name="phone" /> {site.phone}
              </a>
              <a href={`mailto:${site.email}`}>
                <Icon name="mail" /> {site.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
