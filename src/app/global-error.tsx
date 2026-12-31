'use client';

import { useEffect } from 'react';
import './globals.css';

/** Last-resort page, used when the root layout itself fails. It replaces the whole document. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="board">
          <section className="lost">
            <p className="kicker">Error</p>
            <h1>Something went wrong.</h1>
            <p className="lede" style={{ maxWidth: 560 }}>
              The site could not load just now. Please try again in a moment.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn" onClick={() => reset()}>
                Try again
              </button>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the router may be unavailable here */}
              <a href="/" className="text-btn">
                Back to the home page
              </a>
            </div>
            {error.digest ? <p className="error-ref">Reference: {error.digest}</p> : null}
          </section>
        </div>
      </body>
    </html>
  );
}
