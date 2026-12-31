import type { Metadata } from 'next';
import Link from 'next/link';
import { CircuitSection, Cta, formatPrice, PageHead } from '@/components/blocks';
import { Icon } from '@/components/Icon';
import { getServices } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Services & pricing',
  description: 'Power distribution, PCB and electronics, firmware, solar and storage, industrial controls and design review, with starting prices and turnaround.',
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <div className="board">
      <PageHead
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Services' }]}
        title="Services & pricing"
        lede="Fixed-fee engineering for owners, contractors and product teams. Starting prices are typical: every project gets its own written quote before work begins."
      >
        <div className="hero-actions" style={{ marginTop: 26 }}>
          <Link href="/estimate" className="btn">
            Request an estimate <Icon name="arrow" />
          </Link>
        </div>
      </PageHead>

      {services.map((s, i) => (
        <CircuitSection
          key={s.slug}
          icon={s.icon}
          kicker={`Typical timeline: ${s.turnaround}`}
          title={s.title}
          intro={s.description}
          link={{ href: `/services/${s.slug}`, label: 'Details and related work' }}
          trace={i}
        >
          <div className="split-2">
            <div className="sheet">
              <div className="sheet-head">
                <Icon name="file" />
                <strong>Deliverables</strong>
              </div>
              <ul className="rows">
                {s.deliverables.map((d, j) => (
                  <li key={d}>
                    <b>{String(j + 1).padStart(2, '0')}</b>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
              <div className="sheet price-panel">
                <p className="label">Typical starting price</p>
                <p className="big">{formatPrice(s.startingPrice)}</p>
                <dl>
                  <div>
                    <dt>Basis</dt>
                    <dd>{s.priceNote}</dd>
                  </div>
                  <div>
                    <dt>Turnaround</dt>
                    <dd>{s.turnaround}</dd>
                  </div>
                </dl>
                <Link href={`/estimate?service=${s.slug}`} className="btn btn--blue">
                  Get a quote for this <Icon name="arrow" />
                </Link>
              </div>
              <div className="sheet">
                <div className="sheet-head">
                  <Icon name="check" />
                  <strong>Ideal for</strong>
                </div>
                <ul className="rows">
                  {s.idealFor.map((d) => (
                    <li key={d}>
                      <Icon name="check" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </CircuitSection>
      ))}

      <Cta kicker="Not sure which service?" title={<>Describe the problem. <em>I will scope it.</em></>} />
    </div>
  );
}
