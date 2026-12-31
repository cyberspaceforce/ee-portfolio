import Link from 'next/link';
import { Icon } from '@/components/Icon';

export default function NotFound() {
  return (
    <div className="board">
      <section className="lost">
        <p className="kicker">Error 404</p>
        <h1>Page not found.</h1>
        <p className="lede" style={{ maxWidth: 520 }}>
          This page may have moved, or the link may be wrong.
        </p>
        <div className="hero-actions">
          <Link href="/" className="btn">
            Back to the start <Icon name="arrow" />
          </Link>
          <Link href="/case-studies" className="text-btn">
            Browse case studies <Icon name="arrow" />
          </Link>
        </div>
      </section>
    </div>
  );
}
