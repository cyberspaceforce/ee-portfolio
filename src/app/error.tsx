'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Icon } from '@/components/Icon';
import { site } from '@/content/site';

/** Shown inside the normal header and footer when a page fails while rendering. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="board">
      <section className="lost">
        <p className="kicker">Error</p>
        <h1>Something went wrong.</h1>
        <p className="lede" style={{ maxWidth: 560 }}>
          This page could not load just now. Please try again. If it keeps happening, email{' '}
          <a href={`mailto:${site.email}`}>{site.email}</a> and I will look into it.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn" onClick={() => reset()}>
            Try again <Icon name="arrow" />
          </button>
          <Link href="/" className="text-btn">
            Back to the home page <Icon name="arrow" />
          </Link>
        </div>
        {error.digest ? <p className="error-ref">Reference: {error.digest}</p> : null}
      </section>
    </div>
  );
}
