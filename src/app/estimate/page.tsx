import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHead } from '@/components/blocks';
import { EstimateForm } from '@/components/EstimateForm';
import { Icon } from '@/components/Icon';
import { site } from '@/content/site';
import { getServices } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Request an estimate',
  description: 'Describe your electrical engineering project and receive a written scope and fixed quote, usually within three business days.',
};

export default async function EstimatePage() {
  const services = (await getServices()).map(({ slug, title, code }) => ({ slug, title, code }));
  return (
    <div className="board">
      <PageHead
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Request an estimate' }]}
        title="Request an estimate"
        lede="One short form. You get a written scope and a fixed quote, usually within three business days, and there is no obligation."
      />

      <div className="form-layout" style={{ paddingTop: 64 }}>
        <div className="sheet form-card">
          <Suspense fallback={<div className="form-step"><p className="label">Loading form…</p></div>}>
            <EstimateForm services={services} />
          </Suspense>
        </div>

        <aside className="aside" aria-label="What happens next">
          <div className="sheet">
            <p className="kicker">After you send it</p>
            <h3 style={{ marginTop: 12 }}>What happens next</h3>
            <ol>
              <li><b>01</b> I read everything and reply within one business day.</li>
              <li><b>02</b> A short call, if needed, to fill any gaps.</li>
              <li><b>03</b> A written scope with a fixed price per milestone.</li>
              <li><b>04</b> You decide. No pressure, no follow-up spam.</li>
            </ol>
          </div>
          <div className="sheet">
            <p className="kicker">Prefer to talk?</p>
            <div className="contact-lines">
              <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer"><Icon name="calendar" /> Book a 20-minute call</a>
              <a href={`mailto:${site.email}`}><Icon name="mail" /> {site.email}</a>
              <a href={site.phoneHref}><Icon name="phone" /> {site.phone}</a>
            </div>
          </div>
          <div className="sheet">
            <ul className="promise-list" style={{ marginTop: 0 }}>
              <li><Icon name="check" /> Your files stay private and are used only to quote.</li>
              <li><Icon name="check" /> NDA available before you share details.</li>
              <li><Icon name="check" /> You own the design once the project is paid.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
