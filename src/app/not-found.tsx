import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="board">
      <section className="lost">
        <p className="kicker">Error 404</p>
        <h1>Page not found.</h1>
        <p className="lede" style={{ maxWidth: 520 }}>
          This page may have moved, or the link may be wrong. Try one of these instead.
        </p>
        <div className="hero-actions">
          <Link href="/" className="btn">
            Back to the home page <Icon name="arrow" />
          </Link>
          <Link href="/services" className="text-btn">
            Services <Icon name="arrow" />
          </Link>
          <Link href="/case-studies" className="text-btn">
            Case studies <Icon name="arrow" />
          </Link>
          <Link href="/contact" className="text-btn">
            Contact <Icon name="arrow" />
          </Link>
        </div>
      </section>
    </div>
  );
}
